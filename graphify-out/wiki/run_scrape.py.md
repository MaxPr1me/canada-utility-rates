# run_scrape.py

> 59 nodes

## Key Concepts

- **argparse** (43 connections)
- **run_scrape.py** (41 connections) — `pipeline/run_scrape.py`
- **main()** (23 connections) — `pipeline/run_scrape.py`
- **registry.py** (20 connections) — `scrapers/registry.py`
- **load_registry()** (13 connections) — `scrapers/registry.py`
- **sqlite3** (11 connections)
- **find_utility()** (8 connections) — `scrapers/registry.py`
- **monthly_price_utilities()** (8 connections) — `scrapers/registry.py`
- **get_active_utilities()** (7 connections) — `scrapers/registry.py`
- **suggest_names()** (7 connections) — `scrapers/registry.py`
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
- **init_db()** (4 connections) — `pipeline/run_scrape.py`
- **summarize_run()** (4 connections) — `pipeline/run_scrape.py`
- **is_excluded_class_estimate()** (4 connections) — `scrapers/base.py`
- **get_utility()** (4 connections) — `scrapers/registry.py`
- *... and 34 more nodes in this community*

## Relationships

- [argparse](argparse.md) (16 shared connections)
- [json](json.md) (11 shared connections)
- [BaseScraper](BaseScraper.md) (9 shared connections)
- [model_monitoring.py](model_monitoring.py.md) (7 shared connections)
- [BCHydroScraper](BCHydroScraper.md) (6 shared connections)
- [main](main.md) (5 shared connections)
- [preserve_ieso_reports.py](preserve_ieso_reports.py.md) (4 shared connections)
- [os](os.md) (4 shared connections)
- [check_db_history.py](check_db_history.py.md) (4 shared connections)
- [validation.py](validation.py.md) (3 shared connections)
- [ntpc.py](ntpc.py.md) (2 shared connections)
- [re](re.md) (2 shared connections)

## Source Files

- `pipeline/run_scrape.py`
- `scrapers/base.py`
- `scrapers/registry.py`
- `scrapers/utils/validation.py`

## Audit Trail

- EXTRACTED: 189 (97%)
- INFERRED: 6 (3%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*