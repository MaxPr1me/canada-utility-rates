# workflow_checks

> 14 nodes

## Key Concepts

- **workflow_checks()** (12 connections) — `pipeline/model_monitoring.py`
- **timestamp()** (11 connections) — `pipeline/model_monitoring.py`
- **record_refresh()** (10 connections) — `pipeline/model_monitoring.py`
- **_successful_generation()** (7 connections) — `pipeline/model_monitoring.py`
- **validate_history()** (7 connections) — `pipeline/model_monitoring.py`
- **_held_until_monthly_price()** (6 connections) — `pipeline/model_monitoring.py`
- **date** (5 connections)
- **source_checks()** (4 connections) — `pipeline/model_monitoring.py`
- **Validate producer evidence before either history recording or freshness can…** (1 connections) — `pipeline/model_monitoring.py`
- **Corrupt or incompatible history cannot be silently reset or extended.** (1 connections) — `pipeline/model_monitoring.py`
- **Advance the last-reported baseline only after an explicitly successful,…** (1 connections) — `pipeline/model_monitoring.py`
- **Hold a monthly-price utility's failure seen between the full run and the next…** (1 connections) — `pipeline/model_monitoring.py`
- **Use completed-step evidence, including source provenance; a green badge alone…** (1 connections) — `pipeline/model_monitoring.py`
- **Reject ambiguous clocks instead of treating a local time as UTC.** (1 connections) — `pipeline/model_monitoring.py`

## Relationships

- [model_monitoring.py](model_monitoring.py.md) (16 shared connections)
- [main](main.md) (4 shared connections)
- [semantic_models](semantic_models.md) (4 shared connections)
- [model_cost_quarterly](model_cost_quarterly.md) (3 shared connections)
- [io](io.md) (1 shared connections)
- [compare_models](compare_models.md) (1 shared connections)
- [re](re.md) (1 shared connections)

## Source Files

- `pipeline/model_monitoring.py`

## Audit Trail

- EXTRACTED: 49 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*