"""
resource_monitor.py — optional admission control for expensive local development work.

Project completion brief of 2026-12-08, section 6 ("heartbeat and workstation resource contract"). This is a
development-session helper only: the site, the data pipeline and CI never import or need it, and a contributor or a
smaller CI runner never has to satisfy this workstation's limits to use or test the project. It was written from
the brief's policy alone (no code was copied from the MURB tools).

It decides whether this workstation should START another expensive project job (the full test suite, a dry run of
every scraper, a model build) and reserves the job's estimated memory, so simultaneous workers cannot spend the same
headroom. It is an admission ceiling, not a cap: running jobs and other programs may exceed it.

Policy (owner defaults; every value is a ``Policy`` field):

- CPU: whole-machine use sampled every 10 s. A valid 60-second average at or above 80% pauses admission; admission
  resumes only after the average has stayed below 65% for 60 s.
- Memory: a job is admitted only when the available memory, minus every live reservation and the job's own estimated
  peak, still leaves 8 GiB. Below that headroom new work pauses, and it resumes only after 10 GiB has stayed free
  (net of reservations) for 60 s.
- Unknown or failed telemetry pauses admission; it never counts as zero use, and no job is forced through.
- A manual switch (``pause`` / ``resume``) stops new work, for example during a call. Nothing about meetings is read.

Ownership: ``run`` starts the job as its own child and reserves memory under its own process identity (PID plus the
process creation time, so a reused PID does not inherit the reservation). A reservation whose holder is gone is
released by the next reader. The tool never targets processes by name and never changes priority or affinity; on
Ctrl+C it stops only the child it started. A long job prints a progress line every 15 minutes (low CPU alone is not
a stall), and ``attempt`` limits a task to two recovery attempts before it is parked.

State lives in ``.local/resource-monitor/`` (git-ignored). Usage:

    python scripts/resource_monitor.py status
    python scripts/resource_monitor.py pause | resume
    python scripts/resource_monitor.py run --estimate-gib 6 [--wait-minutes 30] -- python -m pytest tests
    python scripts/resource_monitor.py attempt TASK_ID     # exit 0 = allowed, 3 = parked after two attempts

``run`` exits 75 when the job was not admitted within the wait, otherwise with the job's own exit code.
"""
from __future__ import annotations

import argparse
import contextlib
import ctypes
import json
import os
import subprocess
import sys
import time
import uuid
from collections import deque
from dataclasses import dataclass
from pathlib import Path
from typing import Callable, Iterable, Optional

GIB = 1024 ** 3
STATE_DIR = Path(__file__).resolve().parents[1] / ".local" / "resource-monitor"
NOT_ADMITTED = 75  # EX_TEMPFAIL
PARKED = 3


@dataclass(frozen=True)
class Policy:
    sample_seconds: float = 10.0
    window_seconds: float = 60.0
    cpu_pause_percent: float = 80.0
    cpu_resume_percent: float = 65.0
    resume_hold_seconds: float = 60.0
    memory_floor_gib: float = 8.0
    memory_resume_gib: float = 10.0
    progress_seconds: float = 15 * 60.0
    max_recovery_attempts: int = 2


@dataclass(frozen=True)
class Sample:
    at: float                       # monotonic seconds
    cpu_percent: Optional[float]    # None: unknown (first reading or failed telemetry)
    available_bytes: Optional[int]  # None: unknown


@dataclass(frozen=True)
class Decision:
    admit: bool
    reason: str
    cpu_average: Optional[float]
    headroom_bytes: Optional[int]


# ── Telemetry ─────────────────────────────────────────────────────────────────────────────────────────────────


class _FileTime(ctypes.Structure):
    _fields_ = [("low", ctypes.c_uint32), ("high", ctypes.c_uint32)]

    def value(self) -> int:
        return (self.high << 32) | self.low


class _MemoryStatus(ctypes.Structure):
    _fields_ = [("length", ctypes.c_uint32), ("load", ctypes.c_uint32), ("total_phys", ctypes.c_uint64),
                ("avail_phys", ctypes.c_uint64), ("total_page", ctypes.c_uint64), ("avail_page", ctypes.c_uint64),
                ("total_virtual", ctypes.c_uint64), ("avail_virtual", ctypes.c_uint64),
                ("avail_extended", ctypes.c_uint64)]


def _kernel32():
    kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)  # type: ignore[attr-defined]
    kernel32.OpenProcess.restype = ctypes.c_void_p
    kernel32.OpenProcess.argtypes = [ctypes.c_uint32, ctypes.c_int, ctypes.c_uint32]
    kernel32.CloseHandle.argtypes = [ctypes.c_void_p]
    kernel32.GetProcessTimes.argtypes = [ctypes.c_void_p] + [ctypes.POINTER(_FileTime)] * 4
    kernel32.GetExitCodeProcess.argtypes = [ctypes.c_void_p, ctypes.POINTER(ctypes.c_uint32)]
    return kernel32


def _cpu_counters() -> Optional[tuple[int, int]]:
    """(idle, total) time counters of the whole machine, or None when they cannot be read."""
    try:
        if os.name == "nt":
            idle, kernel, user = _FileTime(), _FileTime(), _FileTime()
            if not _kernel32().GetSystemTimes(ctypes.byref(idle), ctypes.byref(kernel), ctypes.byref(user)):
                return None
            return idle.value(), kernel.value() + user.value()  # kernel time includes idle time
        with open("/proc/stat", encoding="ascii") as handle:
            fields = [int(value) for value in handle.readline().split()[1:]]
        return fields[3] + fields[4], sum(fields[:8])  # idle + iowait; user..steal
    except (OSError, ValueError, IndexError, AttributeError):
        return None


def _available_memory() -> Optional[int]:
    try:
        if os.name == "nt":
            status = _MemoryStatus()
            status.length = ctypes.sizeof(_MemoryStatus)
            return int(status.avail_phys) if _kernel32().GlobalMemoryStatusEx(ctypes.byref(status)) else None
        with open("/proc/meminfo", encoding="ascii") as handle:
            for line in handle:
                if line.startswith("MemAvailable:"):
                    return int(line.split()[1]) * 1024
    except (OSError, ValueError, IndexError, AttributeError):
        return None
    return None


class Telemetry:
    """Whole-machine samples; CPU use is measured between consecutive readings."""

    def __init__(self, clock: Callable[[], float] = time.monotonic):
        self.clock = clock
        self.previous: Optional[tuple[int, int]] = None

    def sample(self) -> Sample:
        counters = _cpu_counters()
        cpu = None
        if counters and self.previous and counters[1] > self.previous[1]:
            idle, total = counters[0] - self.previous[0], counters[1] - self.previous[1]
            cpu = max(0.0, min(100.0, 100.0 * (1.0 - idle / total)))
        self.previous = counters
        return Sample(self.clock(), cpu, _available_memory())


# ── Admission policy ──────────────────────────────────────────────────────────────────────────────────────────


class Gate:
    """Hysteresis over whole-machine samples. Starts paused: nothing is admitted on unknown telemetry."""

    def __init__(self, policy: Policy = Policy()):
        self.policy = policy
        self.samples: deque[Sample] = deque()
        self.cpu_history: deque[tuple[float, Optional[float]]] = deque()   # (time, 60-second average)
        self.headroom_history: deque[tuple[float, Optional[int]]] = deque()
        self.cpu_paused = True
        self.memory_paused = True
        self.headroom: Optional[int] = None

    def _cpu_average(self, now: float) -> Optional[float]:
        """The mean over the last window, or None unless samples cover the whole window without gaps."""
        p = self.policy
        recent = [s for s in self.samples if now - s.at <= p.window_seconds + 1e-9]
        if not recent or any(s.cpu_percent is None for s in recent):
            return None
        times = [s.at for s in recent]
        gaps = [b - a for a, b in zip(times, times[1:])]
        if (times[0] > now - p.window_seconds + p.sample_seconds + 1e-9 or now - times[-1] > 2 * p.sample_seconds
                or any(gap > 2 * p.sample_seconds for gap in gaps)):
            return None
        return sum(s.cpu_percent for s in recent) / len(recent)  # type: ignore[misc]

    @staticmethod
    def _held(history: Iterable[tuple[float, object]], now: float, hold: float, ok: Callable[[object], bool]) -> bool:
        """True when every reading since the last one at or before ``now - hold`` is ok (the state has held that
        long). Readings never land exactly on the boundary, so the one in effect when the hold began counts."""
        start = now - hold + 1e-9
        readings = list(history)
        before = [reading for reading in readings if reading[0] <= start]
        if not before:
            return False
        return all(ok(value) for _, value in [before[-1]] + [r for r in readings if r[0] > start])

    def update(self, sample: Sample, reserved_bytes: int = 0) -> None:
        p = self.policy
        self.samples.append(sample)
        keep = p.window_seconds + p.resume_hold_seconds + 2 * p.sample_seconds
        while self.samples and sample.at - self.samples[0].at > keep:
            self.samples.popleft()
        average = self._cpu_average(sample.at)
        self.cpu_history.append((sample.at, average))
        self.headroom = None if sample.available_bytes is None else sample.available_bytes - reserved_bytes
        self.headroom_history.append((sample.at, self.headroom))
        for history in (self.cpu_history, self.headroom_history):
            while history and sample.at - history[0][0] > keep:
                history.popleft()
        if average is None or average >= p.cpu_pause_percent:
            self.cpu_paused = True
        elif self.cpu_paused and self._held(self.cpu_history, sample.at, p.resume_hold_seconds,
                                            lambda value: value is not None and value < p.cpu_resume_percent):
            self.cpu_paused = False
        floor, resume = p.memory_floor_gib * GIB, p.memory_resume_gib * GIB
        if self.headroom is None or self.headroom < floor:
            self.memory_paused = True
        elif self.memory_paused and self._held(self.headroom_history, sample.at, p.resume_hold_seconds,
                                               lambda value: value is not None and value >= resume):
            self.memory_paused = False

    def decide(self, estimate_bytes: int, manual_pause: bool = False) -> Decision:
        average = self.cpu_history[-1][1] if self.cpu_history else None
        floor = self.policy.memory_floor_gib * GIB

        def no(reason: str) -> Decision:
            return Decision(False, reason, average, self.headroom)

        if manual_pause:
            return no("paused by hand (resume with: resource_monitor.py resume)")
        if average is None:
            return no("CPU telemetry incomplete: waiting for a full 60-second average")
        if self.cpu_paused:
            return no(f"CPU average {average:.0f}%: waiting for under {self.policy.cpu_resume_percent:.0f}% "
                      f"for {self.policy.resume_hold_seconds:.0f} s")
        if self.headroom is None:
            return no("memory telemetry unavailable")
        if self.memory_paused:
            return no(f"{self.headroom / GIB:.1f} GiB free after reservations: waiting for "
                      f"{self.policy.memory_resume_gib:g} GiB for {self.policy.resume_hold_seconds:.0f} s")
        if self.headroom - estimate_bytes < floor:
            return no(f"{self.headroom / GIB:.1f} GiB free after reservations; this job's {estimate_bytes / GIB:.1f} "
                      f"GiB would leave less than {self.policy.memory_floor_gib:g} GiB")
        return Decision(True, "admitted", average, self.headroom)


# ── Shared state: manual switch, reservations, recovery attempts ─────────────────────────────────────────────


def process_identity(pid: int) -> Optional[str]:
    """A token that changes when a PID is reused (the process creation time), or None if the process is gone."""
    try:
        if os.name == "nt":
            kernel32 = _kernel32()
            handle = kernel32.OpenProcess(0x1000, False, pid)  # PROCESS_QUERY_LIMITED_INFORMATION
            if not handle:
                return None
            try:
                times = [_FileTime() for _ in range(4)]
                code = ctypes.c_uint32()
                if (not kernel32.GetProcessTimes(handle, *[ctypes.byref(t) for t in times])
                        or not kernel32.GetExitCodeProcess(handle, ctypes.byref(code)) or code.value != 259):
                    return None  # 259 = STILL_ACTIVE
                return str(times[0].value())
            finally:
                kernel32.CloseHandle(handle)
        with open(f"/proc/{pid}/stat", encoding="ascii", errors="replace") as handle:
            return handle.read().rsplit(")", 1)[1].split()[19]  # field 22, starttime
    except (OSError, ValueError, IndexError, AttributeError):
        return None


class Store:
    """The manual switch, the reservation ledger and the recovery book, shared by every worker on this machine."""

    def __init__(self, folder: Path = STATE_DIR, identity: Callable[[int], Optional[str]] = process_identity):
        self.folder = Path(folder)
        self.identity = identity

    @property
    def pause_file(self) -> Path:
        return self.folder / "PAUSED"

    def paused(self) -> bool:
        return self.pause_file.exists()

    def set_paused(self, paused: bool) -> None:
        self.folder.mkdir(parents=True, exist_ok=True)
        if paused:
            self.pause_file.write_text(time.strftime("%Y-%m-%dT%H:%M:%S%z") + "\n", encoding="utf-8")
        elif self.pause_file.exists():
            self.pause_file.unlink()

    def _retry(self, action):
        """Windows briefly locks a file another program (an antivirus or the indexer) is reading: retry for 2 s."""
        for attempt in range(40):
            try:
                return action()
            except PermissionError:
                if attempt == 39:
                    raise
                time.sleep(0.05)

    @contextlib.contextmanager
    def _lock(self, timeout: float = 30.0):
        """An exclusive lock file; a lock older than two minutes is left by a dead holder and is broken."""
        self.folder.mkdir(parents=True, exist_ok=True)
        path = self.folder / "lock"
        deadline = time.monotonic() + timeout
        while True:
            try:
                os.close(os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY))
                break
            except (FileExistsError, PermissionError):  # PermissionError: a lock being deleted on Windows
                try:
                    if time.time() - path.stat().st_mtime > 120:
                        path.unlink()
                        continue
                except OSError:
                    pass
                if time.monotonic() > deadline:
                    raise TimeoutError(f"{path} is held by another worker")
                time.sleep(0.05)
        try:
            yield
        finally:
            self._retry(lambda: path.unlink(missing_ok=True))

    def _read(self, name: str, default):
        """Only a missing file means "nothing recorded": an unreadable ledger must never erase live reservations."""
        path = self.folder / name
        try:
            text = self._retry(lambda: path.read_text(encoding="utf-8"))
        except FileNotFoundError:
            return default
        try:
            return json.loads(text)
        except ValueError as exc:
            raise ValueError(f"{path} is not valid JSON; check it, then delete it to start a new ledger") from exc

    def _write(self, name: str, value) -> None:
        temp = self.folder / f"{name}.{uuid.uuid4().hex}.tmp"
        temp.write_text(json.dumps(value, indent=1), encoding="utf-8")
        try:
            self._retry(lambda: os.replace(temp, self.folder / name))
        finally:
            temp.unlink(missing_ok=True)

    def _live(self, entries: list[dict]) -> list[dict]:
        return [e for e in entries if self.identity(int(e["pid"])) == e.get("identity")]

    def reservations(self) -> list[dict]:
        with self._lock():
            live = self._live(self._read("reservations.json", []))
            self._write("reservations.json", live)
            return live

    def reserve(self, estimate_bytes: int, command: str, check: Callable[[int], Decision],
                pid: Optional[int] = None) -> tuple[Optional[str], Decision]:
        """Re-check admission under the lock with every live reservation, then record this one (or nothing)."""
        pid = os.getpid() if pid is None else pid
        with self._lock():
            live = self._live(self._read("reservations.json", []))
            decision = check(sum(int(e["bytes"]) for e in live))
            if not decision.admit:
                self._write("reservations.json", live)
                return None, decision
            token = uuid.uuid4().hex
            live.append({"id": token, "pid": pid, "identity": self.identity(pid), "bytes": int(estimate_bytes),
                         "command": command[:200], "since": time.strftime("%Y-%m-%dT%H:%M:%S%z")})
            self._write("reservations.json", live)
            return token, decision

    def release(self, token: Optional[str]) -> None:
        if not token:
            return
        with self._lock():
            entries = self._read("reservations.json", [])
            self._write("reservations.json", [e for e in self._live(entries) if e["id"] != token])

    def attempt(self, task: str, limit: int) -> bool:
        """Record a recovery attempt; False once the task has used its ``limit`` attempts (it is then parked)."""
        with self._lock():
            book = self._read("recovery.json", {})
            used = int(book.get(task, 0))
            if used >= limit:
                return False
            book[task] = used + 1
            self._write("recovery.json", book)
            return True


# ── Commands ──────────────────────────────────────────────────────────────────────────────────────────────────


def wait_for_admission(store: Store, gate: Gate, telemetry: Telemetry, estimate_bytes: int, command: str,
                       wait_seconds: float, sleep: Callable[[float], None] = time.sleep,
                       report: Callable[[str], None] = print) -> Optional[str]:
    """Sample until the job is admitted and reserved (its reservation token), or None when the wait ends."""
    deadline = telemetry.clock() + wait_seconds
    last_reason = None
    while True:
        sample = telemetry.sample()
        reserved = sum(int(e["bytes"]) for e in store.reservations())
        gate.update(sample, reserved)

        def check(reserved_now: int) -> Decision:
            gate.headroom = None if sample.available_bytes is None else sample.available_bytes - reserved_now
            return gate.decide(estimate_bytes, store.paused())

        token, decision = store.reserve(estimate_bytes, command, check)
        if token:
            report(f"[resource-monitor] admitted: CPU {decision.cpu_average:.0f}%, "
                   f"{decision.headroom_bytes / GIB:.1f} GiB free after reservations")
            return token
        if decision.reason != last_reason:
            report(f"[resource-monitor] waiting: {decision.reason}")
            last_reason = decision.reason
        if telemetry.clock() >= deadline:
            report(f"[resource-monitor] not admitted within {wait_seconds / 60:.0f} min: {decision.reason}")
            return None
        sleep(gate.policy.sample_seconds)


def run_owned(command: list[str], policy: Policy, report: Callable[[str], None] = print) -> int:
    """Run the admitted job as this process's own child, with a progress line every ``progress_seconds``."""
    started = time.monotonic()
    child = subprocess.Popen(command)
    try:
        while True:
            try:
                return child.wait(timeout=policy.progress_seconds)
            except subprocess.TimeoutExpired:
                report(f"[resource-monitor] still running after {(time.monotonic() - started) / 60:.0f} min "
                       f"(PID {child.pid}); low CPU alone is not a stall")
    except KeyboardInterrupt:
        child.terminate()
        try:
            child.wait(timeout=30)
        except subprocess.TimeoutExpired:
            child.kill()
            child.wait()
        return 130


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[1])
    sub = parser.add_subparsers(dest="action", required=True)
    sub.add_parser("status", help="sample for about 70 s and show CPU, free memory, the switch and reservations")
    sub.add_parser("pause", help="stop admitting new work until 'resume'")
    sub.add_parser("resume", help="lift the manual pause")
    run = sub.add_parser("run", help="wait for admission, reserve memory, run the command, release")
    run.add_argument("--estimate-gib", type=float, required=True, help="estimated peak memory of the job")
    run.add_argument("--wait-minutes", type=float, default=30.0)
    run.add_argument("command", nargs=argparse.REMAINDER)
    attempt = sub.add_parser("attempt", help="record a recovery attempt for a task (exit 3 once parked)")
    attempt.add_argument("task")
    args = parser.parse_args(argv)
    policy, store = Policy(), Store()

    if args.action in ("pause", "resume"):
        store.set_paused(args.action == "pause")
        print(f"[resource-monitor] new work {'paused' if args.action == 'pause' else 'may be admitted again'}")
        return 0
    if args.action == "attempt":
        allowed = store.attempt(args.task, policy.max_recovery_attempts)
        print(f"[resource-monitor] {args.task}: " + ("attempt recorded" if allowed else
                                                     f"parked after {policy.max_recovery_attempts} attempts"))
        return 0 if allowed else PARKED
    gate, telemetry = Gate(policy), Telemetry()
    if args.action == "status":
        # One more reading than the window holds: the first has no CPU delta yet. Status reports measurements; the
        # 60-second resume hold is applied by 'run', which keeps sampling until it is met.
        for index in range(int(policy.window_seconds / policy.sample_seconds) + 2):
            if index:
                time.sleep(policy.sample_seconds)
            gate.update(telemetry.sample(), sum(int(e["bytes"]) for e in store.reservations()))
        average = gate.cpu_history[-1][1] if gate.cpu_history else None
        print(json.dumps({"cpu_average_percent": None if average is None else round(average, 1),
                          "free_after_reservations_gib": None if gate.headroom is None
                          else round(gate.headroom / GIB, 1),
                          "manual_pause": store.paused(), "reservations": store.reservations(),
                          "policy": {"cpu_pause": policy.cpu_pause_percent, "cpu_resume": policy.cpu_resume_percent,
                                     "memory_floor_gib": policy.memory_floor_gib,
                                     "memory_resume_gib": policy.memory_resume_gib}}, indent=1))
        return 0
    command = args.command[1:] if args.command[:1] == ["--"] else args.command
    if not command or args.estimate_gib <= 0:
        parser.error("run needs --estimate-gib above 0 and a command after --")
    estimate = int(args.estimate_gib * GIB)
    token = wait_for_admission(store, gate, telemetry, estimate, " ".join(command), args.wait_minutes * 60)
    if not token:
        return NOT_ADMITTED
    try:
        return run_owned(command, policy)
    finally:
        store.release(token)


if __name__ == "__main__":
    sys.exit(main())
