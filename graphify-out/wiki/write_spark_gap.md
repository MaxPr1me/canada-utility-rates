# write_spark_gap

> 35 nodes

## Key Concepts

- **write_archetype_costs()** (15 connections) — `pipeline/archetype_costs.py`
- **write_spark_gap()** (15 connections) — `pipeline/spark_gap.py`
- **main()** (13 connections) — `pipeline/representative_models.py`
- **main()** (12 connections) — `pipeline/archetype_costs.py`
- **write_models()** (12 connections) — `pipeline/representative_models.py`
- **main()** (12 connections) — `pipeline/spark_gap.py`
- **load_crosswalk()** (11 connections) — `pipeline/representative_models.py`
- **load_taxes()** (11 connections) — `pipeline/representative_models.py`
- **load_usage_levels()** (11 connections) — `pipeline/representative_models.py`
- **load_rates()** (10 connections) — `pipeline/representative_models.py`
- **PathLike** (10 connections)
- **load_json()** (9 connections) — `pipeline/archetype_costs.py`
- **load_json()** (8 connections) — `pipeline/spark_gap.py`
- **load_subsidies()** (8 connections) — `pipeline/representative_models.py`
- **load_config()** (7 connections) — `pipeline/archetype_costs.py`
- **_read_config()** (7 connections) — `pipeline/representative_models.py`
- **load_config()** (6 connections) — `pipeline/spark_gap.py`
- **Path** (4 connections)
- **format_coverage()** (3 connections) — `pipeline/representative_models.py`
- **format_summary()** (2 connections) — `pipeline/archetype_costs.py`
- **format_summary()** (2 connections) — `pipeline/spark_gap.py`
- **_PathLike** (2 connections)
- **Path** (1 connections)
- **The reviewed inputs; raises ValueError when they are unusable.** (1 connections) — `pipeline/archetype_costs.py`
- **Build from the repository inputs (keyword arguments override them) and write…** (1 connections) — `pipeline/archetype_costs.py`
- *... and 10 more nodes in this community*

## Relationships

- [representative_models.py](representative_models.py.md) (18 shared connections)
- [spark_gap.py](spark_gap.py.md) (12 shared connections)
- [archetype_costs.py](archetype_costs.py.md) (10 shared connections)
- [json](json.md) (10 shared connections)
- [export_json.py](export_json.py.md) (6 shared connections)
- [build_archetype_costs](build_archetype_costs.md) (3 shared connections)
- [run_scrape.py](run_scrape.py.md) (3 shared connections)
- [os](os.md) (3 shared connections)
- [BaseScraper](BaseScraper.md) (2 shared connections)
- [Any](Any.md) (2 shared connections)
- [main](main.md) (1 shared connections)
- [model_monitoring.py](model_monitoring.py.md) (1 shared connections)

## Source Files

- `pipeline/archetype_costs.py`
- `pipeline/representative_models.py`
- `pipeline/spark_gap.py`

## Audit Trail

- EXTRACTED: 137 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*