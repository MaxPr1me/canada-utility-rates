# Store

> 24 nodes

## Key Concepts

- **Store** (17 connections) — `scripts/resource_monitor.py`
- **wait_for_admission()** (11 connections) — `scripts/resource_monitor.py`
- **.reserve()** (9 connections) — `scripts/resource_monitor.py`
- **._lock()** (7 connections) — `scripts/resource_monitor.py`
- **._read()** (7 connections) — `scripts/resource_monitor.py`
- **.reservations()** (6 connections) — `scripts/resource_monitor.py`
- **._write()** (6 connections) — `scripts/resource_monitor.py`
- **.attempt()** (5 connections) — `scripts/resource_monitor.py`
- **.release()** (5 connections) — `scripts/resource_monitor.py`
- **._retry()** (5 connections) — `scripts/resource_monitor.py`
- **.pause_file()** (4 connections) — `scripts/resource_monitor.py`
- **._live()** (4 connections) — `scripts/resource_monitor.py`
- **check()** (2 connections) — `scripts/resource_monitor.py`
- **.__init__()** (2 connections) — `scripts/resource_monitor.py`
- **.paused()** (2 connections) — `scripts/resource_monitor.py`
- **.set_paused()** (2 connections) — `scripts/resource_monitor.py`
- **Path** (2 connections)
- **The manual switch, the reservation ledger and the recovery book, shared by…** (1 connections) — `scripts/resource_monitor.py`
- **Windows briefly locks a file another program (an antivirus or the indexer) is…** (1 connections) — `scripts/resource_monitor.py`
- **An exclusive lock file; a lock older than two minutes is left by a dead holder…** (1 connections) — `scripts/resource_monitor.py`
- **Only a missing file means "nothing recorded": an unreadable ledger must never…** (1 connections) — `scripts/resource_monitor.py`
- **Re-check admission under the lock with every live reservation, then record this…** (1 connections) — `scripts/resource_monitor.py`
- **Record a recovery attempt; False once the task has used its ``limit`` attempts…** (1 connections) — `scripts/resource_monitor.py`
- **Sample until the job is admitted and reserved (its reservation token), or None…** (1 connections) — `scripts/resource_monitor.py`

## Relationships

- [resource_monitor.py](resource_monitor.py.md) (6 shared connections)
- [Gate](Gate.md) (3 shared connections)

## Source Files

- `scripts/resource_monitor.py`

## Audit Trail

- EXTRACTED: 51 (91%)
- INFERRED: 5 (9%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*