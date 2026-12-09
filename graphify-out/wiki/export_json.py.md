# export_json.py

> 28 nodes

## Key Concepts

- **export_json.py** (33 connections) — `pipeline/export_json.py`
- **export_all()** (13 connections) — `pipeline/export_json.py`
- **build_revisions()** (9 connections) — `pipeline/export_json.py`
- **export_rate_history_revisions()** (9 connections) — `pipeline/export_json.py`
- **Path** (7 connections)
- **derive_provenance()** (6 connections) — `pipeline/export_json.py`
- **write_json()** (6 connections) — `pipeline/export_json.py`
- **generate_missing_classes_report()** (6 connections) — `pipeline/validate.py`
- **export_archetype_costs()** (5 connections) — `pipeline/export_json.py`
- **export_spark_gap()** (5 connections) — `pipeline/export_json.py`
- **contextlib** (5 connections)
- **_number_or_none()** (4 connections) — `pipeline/export_json.py`
- **_same_value()** (4 connections) — `pipeline/export_json.py`
- **_none_first()** (3 connections) — `pipeline/export_json.py`
- **Connection** (2 connections)
- **export_json.py — Export database contents to JSON for the static site. The…** (1 connections) — `pipeline/export_json.py`
- **A value the revisions file can carry: a finite number, or None for a value-less…** (1 connections) — `pipeline/export_json.py`
- **Equal stored values, ignoring floating-point noise such as 0.10859999999999999…** (1 connections) — `pipeline/export_json.py`
- **Sort key that puts None first and never compares a number with text.** (1 connections) — `pipeline/export_json.py`
- **Find the same-date price corrections in the database snapshots (owner decision…** (1 connections) — `pipeline/export_json.py`
- **Write the same-date corrections for the Rate History tab (owner decision 55,…** (1 connections) — `pipeline/export_json.py`
- **Build the spark gap comparison (pipeline.spark_gap, method SG-1) right after…** (1 connections) — `pipeline/export_json.py`
- **Price the simulated building archetypes (pipeline.archetype_costs, method AC-1)…** (1 connections) — `pipeline/export_json.py`
- **Write data to a JSON file with nice formatting.** (1 connections) — `pipeline/export_json.py`
- **Classify a tariff as live-sourced or seed from its provenance marker.…** (1 connections) — `pipeline/export_json.py`
- *... and 3 more nodes in this community*

## Relationships

- [pathlib](pathlib.md) (12 shared connections)
- [json](json.md) (6 shared connections)
- [main](main.md) (6 shared connections)
- [run_scrape.py](run_scrape.py.md) (3 shared connections)
- [math](math.md) (3 shared connections)
- [archetype_costs.py](archetype_costs.py.md) (2 shared connections)
- [spark_gap.py](spark_gap.py.md) (2 shared connections)
- [re](re.md) (2 shared connections)
- [model_monitoring.py](model_monitoring.py.md) (1 shared connections)
- [representative_models.py](representative_models.py.md) (1 shared connections)
- [resource_monitor.py](resource_monitor.py.md) (1 shared connections)
- [check_db_history.py](check_db_history.py.md) (1 shared connections)

## Source Files

- `pipeline/export_json.py`
- `pipeline/validate.py`

## Audit Trail

- EXTRACTED: 85 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*