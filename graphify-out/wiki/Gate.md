# Gate

> 11 nodes

## Key Concepts

- **Gate** (9 connections) — `scripts/resource_monitor.py`
- **.update()** (5 connections) — `scripts/resource_monitor.py`
- **Decision** (4 connections) — `scripts/resource_monitor.py`
- **.decide()** (3 connections) — `scripts/resource_monitor.py`
- **._cpu_average()** (3 connections) — `scripts/resource_monitor.py`
- **._held()** (3 connections) — `scripts/resource_monitor.py`
- **no()** (2 connections) — `scripts/resource_monitor.py`
- **.__init__()** (2 connections) — `scripts/resource_monitor.py`
- **Hysteresis over whole-machine samples. Starts paused: nothing is admitted on…** (1 connections) — `scripts/resource_monitor.py`
- **The mean over the last window, or None unless samples cover the whole window…** (1 connections) — `scripts/resource_monitor.py`
- **True when every reading since the last one at or before ``now - hold`` is ok…** (1 connections) — `scripts/resource_monitor.py`

## Relationships

- [resource_monitor.py](resource_monitor.py.md) (5 shared connections)
- [Store](Store.md) (3 shared connections)

## Source Files

- `scripts/resource_monitor.py`

## Audit Trail

- EXTRACTED: 20 (95%)
- INFERRED: 1 (5%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*