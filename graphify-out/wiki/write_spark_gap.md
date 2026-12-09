# write_spark_gap

> 25 nodes

## Key Concepts

- **write_spark_gap()** (15 connections) — `pipeline/spark_gap.py`
- **main()** (13 connections) — `pipeline/representative_models.py`
- **write_models()** (12 connections) — `pipeline/representative_models.py`
- **main()** (12 connections) — `pipeline/spark_gap.py`
- **load_taxes()** (11 connections) — `pipeline/representative_models.py`
- **load_usage_levels()** (11 connections) — `pipeline/representative_models.py`
- **load_rates()** (10 connections) — `pipeline/representative_models.py`
- **PathLike** (10 connections)
- **load_json()** (8 connections) — `pipeline/spark_gap.py`
- **load_subsidies()** (8 connections) — `pipeline/representative_models.py`
- **_read_config()** (7 connections) — `pipeline/representative_models.py`
- **load_config()** (6 connections) — `pipeline/spark_gap.py`
- **Path** (4 connections)
- **format_coverage()** (3 connections) — `pipeline/representative_models.py`
- **format_summary()** (2 connections) — `pipeline/spark_gap.py`
- **Path** (1 connections)
- **Reviewed territorial subsidies (default data/models/subsidies.json, owner…** (1 connections) — `pipeline/representative_models.py`
- **Short plain-text summary of a coverage report.** (1 connections) — `pipeline/representative_models.py`
- **Build the models (missing inputs load from their default paths) and write them…** (1 connections) — `pipeline/representative_models.py`
- **CLI: --coverage (Phase 7A) and/or --build [--output PATH] [--zone-policy ...]…** (1 connections) — `pipeline/representative_models.py`
- **Read the usage-level definitions (default data/models/usage_levels.json).** (1 connections) — `pipeline/representative_models.py`
- **Read the tax and rebate table (default data/models/taxes.json).** (1 connections) — `pipeline/representative_models.py`
- **Read an export (list of records) or a fixture ({"records": [...]}).** (1 connections) — `pipeline/representative_models.py`
- **(document, problem) of a reviewed JSON configuration; a missing, unreadable or…** (1 connections) — `pipeline/representative_models.py`
- **Build from the repository inputs (any argument overrides) and write the…** (1 connections) — `pipeline/spark_gap.py`

## Relationships

- [spark_gap.py](spark_gap.py.md) (12 shared connections)
- [representative_models.py](representative_models.py.md) (11 shared connections)
- [archetype_costs.py](archetype_costs.py.md) (11 shared connections)
- [fetch_heating_oil.py](fetch_heating_oil.py.md) (7 shared connections)
- [build_models](build_models.md) (7 shared connections)
- [argparse](argparse.md) (6 shared connections)
- [Any](Any.md) (2 shared connections)
- [hashlib](hashlib.md) (2 shared connections)
- [model_monitoring.py](model_monitoring.py.md) (1 shared connections)
- [BaseScraper](BaseScraper.md) (1 shared connections)

## Source Files

- `pipeline/representative_models.py`
- `pipeline/spark_gap.py`

## Audit Trail

- EXTRACTED: 101 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*