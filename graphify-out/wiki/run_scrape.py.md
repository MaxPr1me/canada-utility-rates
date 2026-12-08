# run_scrape.py

> 34 nodes

## Key Concepts

- **run_scrape.py** (41 connections) — `pipeline/run_scrape.py`
- **main()** (23 connections) — `pipeline/run_scrape.py`
- **sqlite3** (11 connections)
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
- **run_scrape.py — Main entry point for running utility scrapers. Usage: #…** (1 connections) — `pipeline/run_scrape.py`
- **Serialize a semantic tariff deterministically for historical hashing. Component…** (1 connections) — `pipeline/run_scrape.py`
- **Store scraped tariff records into the database. Returns the number of records…** (1 connections) — `pipeline/run_scrape.py`
- **Count records the way the site labels them: ``live`` or ``seed`` (estimated).…** (1 connections) — `pipeline/run_scrape.py`
- *... and 9 more nodes in this community*

## Relationships

- [argparse](argparse.md) (16 shared connections)
- [re](re.md) (9 shared connections)
- [registry.py](registry.py.md) (9 shared connections)
- [NovaScotiaPowerScraper](NovaScotiaPowerScraper.md) (6 shared connections)
- [main](main.md) (5 shared connections)
- [json](json.md) (3 shared connections)
- [hashlib](hashlib.md) (2 shared connections)
- [os](os.md) (2 shared connections)
- [check_db_history.py](check_db_history.py.md) (2 shared connections)
- [model_monitoring.py](model_monitoring.py.md) (1 shared connections)
- [validation.py](validation.py.md) (1 shared connections)

## Source Files

- `pipeline/model_monitoring.py`
- `pipeline/run_scrape.py`
- `scrapers/base.py`
- `scrapers/utils/validation.py`

## Audit Trail

- EXTRACTED: 99 (94%)
- INFERRED: 6 (6%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*