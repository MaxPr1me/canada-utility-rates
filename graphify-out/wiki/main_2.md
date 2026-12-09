# main

> 27 nodes

## Key Concepts

- **main()** (13 connections) — `pipeline/representative_models.py`
- **export_representative_models()** (12 connections) — `pipeline/export_json.py`
- **write_models()** (12 connections) — `pipeline/representative_models.py`
- **load_crosswalk()** (11 connections) — `pipeline/representative_models.py`
- **load_taxes()** (11 connections) — `pipeline/representative_models.py`
- **load_usage_levels()** (11 connections) — `pipeline/representative_models.py`
- **load_rates()** (10 connections) — `pipeline/representative_models.py`
- **PathLike** (10 connections)
- **load_percentage_riders()** (9 connections) — `pipeline/representative_models.py`
- **start_model_receipt()** (8 connections) — `pipeline/export_json.py`
- **load_subsidies()** (8 connections) — `pipeline/representative_models.py`
- **_read_config()** (8 connections) — `pipeline/representative_models.py`
- **format_coverage()** (3 connections) — `pipeline/representative_models.py`
- **ModuleType** (1 connections)
- **Path** (1 connections)
- **Keep optional monitoring setup out of the primary generation's failure path.** (1 connections) — `pipeline/export_json.py`
- **Build the representative models from the exported tariffs and write them as…** (1 connections) — `pipeline/export_json.py`
- **(document, problem) of a reviewed JSON configuration; a missing, unreadable or…** (1 connections) — `pipeline/representative_models.py`
- **Reviewed percentage riders (default data/models/percentage_riders.json, owner…** (1 connections) — `pipeline/representative_models.py`
- **Reviewed territorial subsidies (default data/models/subsidies.json, owner…** (1 connections) — `pipeline/representative_models.py`
- **Short plain-text summary of a coverage report.** (1 connections) — `pipeline/representative_models.py`
- **Build the models (missing inputs load from their default paths) and write them…** (1 connections) — `pipeline/representative_models.py`
- **CLI: --coverage (Phase 7A) and/or --build [--output PATH] [--zone-policy ...]…** (1 connections) — `pipeline/representative_models.py`
- **Read the tax and rebate table (default data/models/taxes.json).** (1 connections) — `pipeline/representative_models.py`
- **Read the crosswalk JSON (default data/models/crosswalk.json).** (1 connections) — `pipeline/representative_models.py`
- *... and 2 more nodes in this community*

## Relationships

- [representative_models.py](representative_models.py.md) (20 shared connections)
- [json](json.md) (10 shared connections)
- [archetype_costs.py](archetype_costs.py.md) (8 shared connections)
- [spark_gap.py](spark_gap.py.md) (8 shared connections)
- [export_json.py](export_json.py.md) (6 shared connections)
- [model_monitoring.py](model_monitoring.py.md) (3 shared connections)
- [Any](Any.md) (3 shared connections)
- [main](main.md) (2 shared connections)
- [_EnFr](_EnFr.md) (2 shared connections)

## Source Files

- `pipeline/export_json.py`
- `pipeline/representative_models.py`

## Audit Trail

- EXTRACTED: 101 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*