# run_scrape.py

> 62 nodes

## Key Concepts

- **run_scrape.py** (41 connections) — `pipeline/run_scrape.py`
- **pathlib** (26 connections)
- **main()** (23 connections) — `pipeline/run_scrape.py`
- **registry.py** (20 connections) — `scrapers/registry.py`
- **load_registry()** (13 connections) — `scrapers/registry.py`
- **logging_config.py** (10 connections) — `scrapers/utils/logging_config.py`
- **find_utility()** (8 connections) — `scrapers/registry.py`
- **monthly_price_utilities()** (8 connections) — `scrapers/registry.py`
- **get_active_utilities()** (7 connections) — `scrapers/registry.py`
- **suggest_names()** (7 connections) — `scrapers/registry.py`
- **derive_provenance()** (6 connections) — `pipeline/export_json.py`
- **canonical_snapshot()** (6 connections) — `pipeline/run_scrape.py`
- **store_results()** (6 connections) — `pipeline/run_scrape.py`
- **tally_provenance()** (6 connections) — `pipeline/run_scrape.py`
- **validate_batch()** (6 connections) — `scrapers/utils/validation.py`
- **load_scraper()** (5 connections) — `pipeline/run_scrape.py`
- **dispatch_input_errors()** (5 connections) — `scrapers/registry.py`
- **main()** (5 connections) — `scrapers/registry.py`
- **normalize_name()** (5 connections) — `scrapers/registry.py`
- **emit_github_notice()** (4 connections) — `pipeline/run_scrape.py`
- **format_github_notice()** (4 connections) — `pipeline/run_scrape.py`
- **format_summary_markdown()** (4 connections) — `pipeline/run_scrape.py`
- **summarize_run()** (4 connections) — `pipeline/run_scrape.py`
- **is_excluded_class_estimate()** (4 connections) — `scrapers/base.py`
- **get_utility()** (4 connections) — `scrapers/registry.py`
- *... and 37 more nodes in this community*

## Relationships

- [json](json.md) (29 shared connections)
- [re](re.md) (12 shared connections)
- [model_monitoring.py](model_monitoring.py.md) (11 shared connections)
- [TariffRecord](TariffRecord.md) (6 shared connections)
- [os](os.md) (4 shared connections)
- [enmax_power.py](enmax_power.py.md) (2 shared connections)
- [ntpc.py](ntpc.py.md) (2 shared connections)
- [validation.py](validation.py.md) (1 shared connections)
- [archetype_costs.py](archetype_costs.py.md) (1 shared connections)
- [math](math.md) (1 shared connections)
- [export_packages.py](export_packages.py.md) (1 shared connections)
- [repository.py](repository.py.md) (1 shared connections)

## Source Files

- `pipeline/export_json.py`
- `pipeline/run_scrape.py`
- `scrapers/base.py`
- `scrapers/registry.py`
- `scrapers/utils/logging_config.py`
- `scrapers/utils/validation.py`

## Audit Trail

- EXTRACTED: 178 (97%)
- INFERRED: 6 (3%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*