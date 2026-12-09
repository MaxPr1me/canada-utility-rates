# pathlib

> 24 nodes

## Key Concepts

- **pathlib** (26 connections)
- **sys** (24 connections)
- **main()** (23 connections) — `pipeline/run_scrape.py`
- **validate.py** (14 connections) — `pipeline/validate.py`
- **diff_report.py** (13 connections) — `pipeline/diff_report.py`
- **setup_logging()** (11 connections) — `scrapers/utils/logging_config.py`
- **sqlite3** (11 connections)
- **logging_config.py** (10 connections) — `scrapers/utils/logging_config.py`
- **main()** (9 connections) — `pipeline/validate.py`
- **main()** (8 connections) — `pipeline/diff_report.py`
- **init_db()** (4 connections) — `pipeline/run_scrape.py`
- **run_validation()** (4 connections) — `pipeline/validate.py`
- **print_diff_report()** (3 connections) — `pipeline/diff_report.py`
- **print_issues()** (3 connections) — `pipeline/validate.py`
- **Connection** (2 connections)
- **diff_report.py — Compare two scrape runs and report changes. This tool helps…** (1 connections) — `pipeline/diff_report.py`
- **Print a human-readable diff report.** (1 connections) — `pipeline/diff_report.py`
- **Create the database and all tables from the SQL schema.** (1 connections) — `pipeline/run_scrape.py`
- **validate.py — Post-scrape validation and data quality checks. Run this after a…** (1 connections) — `pipeline/validate.py`
- **Print validation issues in a readable format.** (1 connections) — `pipeline/validate.py`
- **Run all validation checks and return a list of issues. Each issue is a dict…** (1 connections) — `pipeline/validate.py`
- **logging_config.py — Set up logging for the scraper framework. Call…** (1 connections) — `scrapers/utils/logging_config.py`
- **Configure logging for the project. - Console output: INFO and above, compact…** (1 connections) — `scrapers/utils/logging_config.py`
- **logging_handlers** (1 connections)

## Relationships

- [run_scrape.py](run_scrape.py.md) (15 shared connections)
- [json](json.md) (12 shared connections)
- [export_json.py](export_json.py.md) (12 shared connections)
- [registry.py](registry.py.md) (5 shared connections)
- [re](re.md) (4 shared connections)
- [check_db_history.py](check_db_history.py.md) (4 shared connections)
- [diff_runs](diff_runs.md) (3 shared connections)
- [model_monitoring.py](model_monitoring.py.md) (3 shared connections)
- [math](math.md) (3 shared connections)
- [hashlib](hashlib.md) (3 shared connections)
- [archetype_costs.py](archetype_costs.py.md) (2 shared connections)
- [export_packages.py](export_packages.py.md) (2 shared connections)

## Source Files

- `pipeline/diff_report.py`
- `pipeline/run_scrape.py`
- `pipeline/validate.py`
- `scrapers/utils/logging_config.py`

## Audit Trail

- EXTRACTED: 131 (99%)
- INFERRED: 1 (1%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*