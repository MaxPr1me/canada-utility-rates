# run_scrape.py

> 65 nodes

## Key Concepts

- **run_scrape.py** (41 connections) — `pipeline/run_scrape.py`
- **argparse** (41 connections)
- **pathlib** (24 connections)
- **main()** (23 connections) — `pipeline/run_scrape.py`
- **sys** (23 connections)
- **validate.py** (14 connections) — `pipeline/validate.py`
- **diff_report.py** (13 connections) — `pipeline/diff_report.py`
- **setup_logging()** (11 connections) — `scrapers/utils/logging_config.py`
- **sqlite3** (11 connections)
- **logging_config.py** (10 connections) — `scrapers/utils/logging_config.py`
- **main()** (9 connections) — `pipeline/validate.py`
- **main()** (8 connections) — `pipeline/diff_report.py`
- **monthly_price_utilities()** (8 connections) — `scrapers/registry.py`
- **get_active_utilities()** (7 connections) — `scrapers/registry.py`
- **canonical_snapshot()** (6 connections) — `pipeline/run_scrape.py`
- **store_results()** (6 connections) — `pipeline/run_scrape.py`
- **tally_provenance()** (6 connections) — `pipeline/run_scrape.py`
- **generate_missing_classes_report()** (6 connections) — `pipeline/validate.py`
- **validate_batch()** (6 connections) — `scrapers/utils/validation.py`
- **load_scraper()** (5 connections) — `pipeline/run_scrape.py`
- **diff_runs()** (5 connections) — `pipeline/diff_report.py`
- **get_snapshots_for_run()** (5 connections) — `pipeline/diff_report.py`
- **emit_github_notice()** (4 connections) — `pipeline/run_scrape.py`
- **format_github_notice()** (4 connections) — `pipeline/run_scrape.py`
- **format_summary_markdown()** (4 connections) — `pipeline/run_scrape.py`
- *... and 40 more nodes in this community*

## Relationships

- [export_json.py](export_json.py.md) (15 shared connections)
- [registry.py](registry.py.md) (13 shared connections)
- [json](json.md) (12 shared connections)
- [BaseScraper](BaseScraper.md) (11 shared connections)
- [os](os.md) (7 shared connections)
- [TariffRecord](TariffRecord.md) (6 shared connections)
- [check_db_history.py](check_db_history.py.md) (6 shared connections)
- [main](main.md) (4 shared connections)
- [semantic_models](semantic_models.md) (4 shared connections)
- [export_packages.py](export_packages.py.md) (4 shared connections)
- [archive_ontario_price.py](archive_ontario_price.py.md) (4 shared connections)
- [build_alberta_market.py](build_alberta_market.py.md) (4 shared connections)

## Source Files

- `pipeline/diff_report.py`
- `pipeline/run_scrape.py`
- `pipeline/validate.py`
- `scrapers/base.py`
- `scrapers/registry.py`
- `scrapers/utils/logging_config.py`
- `scrapers/utils/validation.py`

## Audit Trail

- EXTRACTED: 241 (98%)
- INFERRED: 6 (2%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*