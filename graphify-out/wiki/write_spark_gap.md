# write_spark_gap

> 37 nodes

## Key Concepts

- **write_spark_gap()** (15 connections) — `pipeline/spark_gap.py`
- **main()** (13 connections) — `pipeline/representative_models.py`
- **export_representative_models()** (12 connections) — `pipeline/export_json.py`
- **write_models()** (12 connections) — `pipeline/representative_models.py`
- **main()** (12 connections) — `pipeline/spark_gap.py`
- **load_crosswalk()** (11 connections) — `pipeline/representative_models.py`
- **load_taxes()** (11 connections) — `pipeline/representative_models.py`
- **load_usage_levels()** (11 connections) — `pipeline/representative_models.py`
- **load_rates()** (10 connections) — `pipeline/representative_models.py`
- **PathLike** (10 connections)
- **load_percentage_riders()** (9 connections) — `pipeline/representative_models.py`
- **load_json()** (8 connections) — `pipeline/spark_gap.py`
- **start_model_receipt()** (8 connections) — `pipeline/export_json.py`
- **load_subsidies()** (8 connections) — `pipeline/representative_models.py`
- **_read_config()** (7 connections) — `pipeline/representative_models.py`
- **load_config()** (6 connections) — `pipeline/spark_gap.py`
- **format_models()** (4 connections) — `pipeline/representative_models.py`
- **Path** (4 connections)
- **format_coverage()** (3 connections) — `pipeline/representative_models.py`
- **_fmt_money()** (2 connections) — `pipeline/representative_models.py`
- **format_summary()** (2 connections) — `pipeline/spark_gap.py`
- **ModuleType** (1 connections)
- **Path** (1 connections)
- **Keep optional monitoring setup out of the primary generation's failure path.** (1 connections) — `pipeline/export_json.py`
- **Build the representative models from the exported tariffs and write them as…** (1 connections) — `pipeline/export_json.py`
- *... and 12 more nodes in this community*

## Relationships

- [_build_model](_build_model.md) (13 shared connections)
- [spark_gap.py](spark_gap.py.md) (12 shared connections)
- [json](json.md) (9 shared connections)
- [argparse](argparse.md) (9 shared connections)
- [representative_models.py](representative_models.py.md) (9 shared connections)
- [archetype_costs.py](archetype_costs.py.md) (8 shared connections)
- [model_monitoring.py](model_monitoring.py.md) (5 shared connections)
- [preserve_ieso_reports.py](preserve_ieso_reports.py.md) (3 shared connections)
- [Any](Any.md) (3 shared connections)
- [BaseScraper](BaseScraper.md) (1 shared connections)

## Source Files

- `pipeline/export_json.py`
- `pipeline/representative_models.py`
- `pipeline/spark_gap.py`

## Audit Trail

- EXTRACTED: 133 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*