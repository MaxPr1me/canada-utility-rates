"""Tests for the optional development admission monitor (scripts/resource_monitor.py; brief of 2026-12-08, section 6).

Synthetic samples only: CPU readings every 10 s (each covers the 10 s before it) and fixed free memory. They check the
owner's defaults at their boundaries (pause at 80%, resume below 65% held 60 s; 8 GiB floor, 10 GiB resume), that
unknown or gappy telemetry pauses admission, that reservations are shared and die with their owner (including a
reused PID), the manual switch, the two-attempt recovery limit and that ``run`` releases what it reserved.
"""
from __future__ import annotations

import os
import sys

import pytest

from scripts import resource_monitor as rm

GIB = rm.GIB


def feed(gate, values, start, available=32 * GIB, reserved=0):
    """Feed one reading every 10 s from ``start``; returns the time of the next reading."""
    at = start
    for value in values:
        gate.update(rm.Sample(at, value, available), reserved)
        at += 10.0
    return at


def admitted_gate(cpu=50.0, available=32 * GIB):
    gate = rm.Gate()
    after = feed(gate, [cpu] * 12, 0.0, available)  # readings at 0..110 s
    assert gate.decide(0).admit
    return gate, after


def test_admission_waits_for_a_full_average_and_then_the_60_second_resume_hold():
    gate = rm.Gate()
    assert gate.decide(0).reason.startswith("CPU telemetry incomplete")
    feed(gate, [50.0] * 11, 0.0)  # 0..100 s: the average is valid from 50 s, held below 65% only since then
    assert not gate.decide(0).admit
    feed(gate, [50.0], 110.0)
    assert gate.decide(0).admit


def test_cpu_pauses_at_80_percent_and_resumes_only_below_65_held_for_60_seconds():
    gate, at = admitted_gate()
    at = feed(gate, [79.9] * 7, at)
    assert gate.decide(0).admit  # just under the pause threshold
    at = feed(gate, [80.0] * 7, at)
    decision = gate.decide(0)
    assert not decision.admit and decision.cpu_average == 80.0 and "CPU average 80%" in decision.reason
    at = feed(gate, [70.0] * 20 + [65.0] * 20, at)
    assert not gate.decide(0).admit  # between the thresholds, and exactly 65%, stay paused
    at = feed(gate, [64.9] * 6, at)  # the average is below 65% from the first reading, held for 50 s so far
    assert not gate.decide(0).admit
    feed(gate, [64.9], at)  # held for 60 s
    assert gate.decide(0).admit


def test_unknown_or_interrupted_telemetry_pauses_admission():
    gate, at = admitted_gate()
    gate.update(rm.Sample(at, None, 32 * GIB))
    assert gate.decide(0).reason.startswith("CPU telemetry incomplete")
    gate, at = admitted_gate()
    gate.update(rm.Sample(at + 20.0, 50.0, 32 * GIB))  # a 30-second gap between readings
    assert not gate.decide(0).admit
    gate, at = admitted_gate()
    gate.update(rm.Sample(at, 50.0, None))
    assert gate.decide(0).reason == "memory telemetry unavailable"


def test_memory_headroom_counts_reservations_and_resumes_at_10_gib_held_for_60_seconds():
    gate, at = admitted_gate(available=20 * GIB)
    assert gate.decide(12 * GIB).admit  # 20 - 12 leaves exactly 8 GiB
    assert not gate.decide(int(12.01 * GIB)).admit
    at = feed(gate, [50.0], at, available=20 * GIB, reserved=3 * GIB)
    assert gate.decide(9 * GIB).admit and not gate.decide(int(9.5 * GIB)).admit
    at = feed(gate, [50.0], at, available=int(7.9 * GIB))
    assert "GiB free after reservations: waiting for 10 GiB" in gate.decide(0).reason
    at = feed(gate, [50.0] * 12, at, available=int(9.9 * GIB))
    assert not gate.decide(0).admit
    at = feed(gate, [50.0] * 6, at, available=10 * GIB)
    assert not gate.decide(0).admit
    feed(gate, [50.0], at, available=10 * GIB)
    assert gate.decide(0).admit


def test_the_manual_switch_pauses_new_work(tmp_path):
    gate, _ = admitted_gate()
    assert gate.decide(0, manual_pause=True).reason.startswith("paused by hand")
    store = rm.Store(tmp_path)
    store.set_paused(True)
    assert store.paused()
    store.set_paused(False)
    assert not store.paused()


def test_reservations_are_shared_and_die_with_their_owner_even_when_a_pid_is_reused(tmp_path):
    owners = {100: "started-a", 200: "started-b"}
    store = rm.Store(tmp_path, identity=owners.get)
    gate, _ = admitted_gate(available=26 * GIB)

    def check(estimate):
        def decide(reserved):
            gate.headroom = 26 * GIB - reserved
            return gate.decide(estimate)
        return decide

    first, _ = store.reserve(10 * GIB, "job one", check(10 * GIB), pid=100)
    second, decision = store.reserve(10 * GIB, "job two", check(10 * GIB), pid=200)
    assert first and second is None and "would leave less than 8 GiB" in decision.reason
    del owners[100]  # the first job's runner is gone
    second, _ = store.reserve(10 * GIB, "job two", check(10 * GIB), pid=200)
    assert second and [e["pid"] for e in store.reservations()] == [200]
    owners[200] = "another-process"  # the PID now belongs to a different process
    assert store.reservations() == []
    owners[300] = "started-c"
    third, _ = store.reserve(1 * GIB, "job three", check(1 * GIB), pid=300)
    store.release(third)
    assert store.reservations() == []


def test_a_task_gets_two_recovery_attempts_then_is_parked(tmp_path):
    store = rm.Store(tmp_path)
    assert [store.attempt("full-suite", 2) for _ in range(3)] == [True, True, False]
    assert store.attempt("dry-run", 2)


def test_a_briefly_locked_or_unreadable_ledger_never_loses_reservations(tmp_path, monkeypatch):
    # Windows lets another program (an antivirus, the indexer) hold a just-written file for a moment.
    store = rm.Store(tmp_path, identity=lambda pid: "runner")
    gate, _ = admitted_gate()
    store.reserve(1 * GIB, "job one", lambda reserved: gate.decide(0), pid=1)
    real_replace, refused = os.replace, []

    def busy_then_free(source, target):
        if len(refused) < 2:
            refused.append(target)
            raise PermissionError(13, "The process cannot access the file")
        return real_replace(source, target)

    monkeypatch.setattr(rm.os, "replace", busy_then_free)
    store.reserve(1 * GIB, "job two", lambda reserved: gate.decide(0), pid=2)
    monkeypatch.setattr(rm.os, "replace", real_replace)
    assert len(refused) == 2 and [e["pid"] for e in store.reservations()] == [1, 2]
    assert not list(tmp_path.glob("*.tmp"))
    (tmp_path / "reservations.json").write_text("{not json", encoding="utf-8")
    with pytest.raises(ValueError, match="not valid JSON"):  # never read as "no reservations"
        store.reservations()


class FakeTelemetry:
    def __init__(self, cpu, available):
        self.now, self.cpu, self.available = 0.0, cpu, available

    def clock(self):
        return self.now

    def sample(self):
        return rm.Sample(self.now, self.cpu, self.available)

    def advance(self, seconds):
        self.now += seconds


def test_run_reserves_runs_only_its_own_child_and_releases(tmp_path):
    store = rm.Store(tmp_path, identity=lambda pid: "this-runner" if pid == os.getpid() else None)
    telemetry, messages = FakeTelemetry(20.0, 64 * GIB), []
    token = rm.wait_for_admission(store, rm.Gate(), telemetry, 6 * GIB, "pytest", 600, sleep=telemetry.advance,
                                  report=messages.append)
    assert token and telemetry.now == 110.0 and messages[-1].startswith("[resource-monitor] admitted")
    assert [e["bytes"] for e in store.reservations()] == [6 * GIB]
    assert rm.run_owned([sys.executable, "-c", "import sys; sys.exit(3)"], rm.Policy()) == 3
    store.release(token)
    assert store.reservations() == []
    busy, messages = FakeTelemetry(95.0, 64 * GIB), []
    assert rm.wait_for_admission(store, rm.Gate(), busy, 6 * GIB, "pytest", 300, sleep=busy.advance,
                                 report=messages.append) is None
    assert "not admitted within 5 min" in messages[-1] and store.reservations() == []
