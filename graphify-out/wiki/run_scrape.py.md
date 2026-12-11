# run_scrape.py

> 40 nodes

## Key Concepts

- **run_scrape.py** (41 connections) — `pipeline/run_scrape.py`
- **main()** (23 connections) — `pipeline/run_scrape.py`
- **sqlite3** (13 connections)
- **monthly_price_utilities()** (8 connections) — `scrapers/registry.py`
- **get_active_utilities()** (7 connections) — `scrapers/registry.py`
- **derive_provenance()** (6 connections) — `pipeline/export_json.py`
- **canonical_snapshot()** (6 connections) — `pipeline/run_scrape.py`
- **store_results()** (6 connections) — `pipeline/run_scrape.py`
- **tally_provenance()** (6 connections) — `pipeline/run_scrape.py`
- **validate_batch()** (6 connections) — `scrapers/utils/validation.py`
- **load_scraper()** (5 connections) — `pipeline/run_scrape.py`
- **utc_now()** (4 connections) — `pipeline/model_monitoring.py`
- **emit_github_notice()** (4 connections) — `pipeline/run_scrape.py`
- **format_github_notice()** (4 connections) — `pipeline/run_scrape.py`
- **format_summary_markdown()** (4 connections) — `pipeline/run_scrape.py`
- **init_db()** (4 connections) — `pipeline/run_scrape.py`
- **summarize_run()** (4 connections) — `pipeline/run_scrape.py`
- **is_excluded_class_estimate()** (4 connections) — `scrapers/base.py`
- **append_step_summary()** (3 connections) — `pipeline/run_scrape.py`
- **importlib** (2 connections)
- **names()** (1 connections) — `pipeline/run_scrape.py`
- **cell()** (1 connections) — `pipeline/run_scrape.py`
- **names_with()** (1 connections) — `pipeline/run_scrape.py`
- **Connection** (1 connections)
- **Classify a tariff as live-sourced or seed from its provenance marker.…** (1 connections) — `pipeline/export_json.py`
- *... and 15 more nodes in this community*

## Relationships

- [registry.py](registry.py.md) (10 shared connections)
- [BaseScraper](BaseScraper.md) (9 shared connections)
- [sys](sys.md) (9 shared connections)
- [model_monitoring.py](model_monitoring.py.md) (8 shared connections)
- [export_json.py](export_json.py.md) (6 shared connections)
- [TariffRecord](TariffRecord.md) (6 shared connections)
- [check_db_history.py](check_db_history.py.md) (4 shared connections)
- [json](json.md) (3 shared connections)
- [os](os.md) (3 shared connections)
- [migrate_history.py](migrate_history.py.md) (2 shared connections)
- [validate_tariff](validate_tariff.md) (1 shared connections)
- [fetch_heating_oil.py](fetch_heating_oil.py.md) (1 shared connections)

## Source Files

- `pipeline/export_json.py`
- `pipeline/model_monitoring.py`
- `pipeline/run_scrape.py`
- `scrapers/base.py`
- `scrapers/registry.py`
- `scrapers/utils/validation.py`

## Audit Trail

- EXTRACTED: 115 (95%)
- INFERRED: 6 (5%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*