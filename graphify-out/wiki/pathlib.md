# pathlib

> 28 nodes

## Key Concepts

- **pathlib** (30 connections)
- **sys** (27 connections)
- **validate.py** (14 connections) — `pipeline/validate.py`
- **diff_report.py** (13 connections) — `pipeline/diff_report.py`
- **sqlite3** (13 connections)
- **setup_logging()** (11 connections) — `scrapers/utils/logging_config.py`
- **logging_config.py** (10 connections) — `scrapers/utils/logging_config.py`
- **main()** (9 connections) — `pipeline/validate.py`
- **main()** (8 connections) — `pipeline/diff_report.py`
- **generate_missing_classes_report()** (6 connections) — `pipeline/validate.py`
- **diff_runs()** (5 connections) — `pipeline/diff_report.py`
- **get_snapshots_for_run()** (5 connections) — `pipeline/diff_report.py`
- **run_validation()** (4 connections) — `pipeline/validate.py`
- **print_diff_report()** (3 connections) — `pipeline/diff_report.py`
- **print_issues()** (3 connections) — `pipeline/validate.py`
- **Connection** (2 connections)
- **Connection** (2 connections)
- **diff_report.py — Compare two scrape runs and report changes. This tool helps…** (1 connections) — `pipeline/diff_report.py`
- **Print a human-readable diff report.** (1 connections) — `pipeline/diff_report.py`
- **Get all tariff snapshots for a given scrape run, keyed by tariff_id.** (1 connections) — `pipeline/diff_report.py`
- **Compare two scrape runs and return a diff report. Only utilities with snapshots…** (1 connections) — `pipeline/diff_report.py`
- **validate.py — Post-scrape validation and data quality checks. Run this after a…** (1 connections) — `pipeline/validate.py`
- **Print validation issues in a readable format.** (1 connections) — `pipeline/validate.py`
- **Generate a report of utilities missing expected customer classes. For…** (1 connections) — `pipeline/validate.py`
- **Run all validation checks and return a list of issues. Each issue is a dict…** (1 connections) — `pipeline/validate.py`
- *... and 3 more nodes in this community*

## Relationships

- [os](os.md) (14 shared connections)
- [run_scrape.py](run_scrape.py.md) (9 shared connections)
- [Any](Any.md) (6 shared connections)
- [argparse](argparse.md) (6 shared connections)
- [BaseScraper](BaseScraper.md) (4 shared connections)
- [check_db_history.py](check_db_history.py.md) (4 shared connections)
- [migrate_history.py](migrate_history.py.md) (4 shared connections)
- [archetype_costs.py](archetype_costs.py.md) (2 shared connections)
- [calc_parity.py](calc_parity.py.md) (2 shared connections)
- [export_packages.py](export_packages.py.md) (2 shared connections)
- [spark_gap.py](spark_gap.py.md) (2 shared connections)
- [archive_ontario_price.py](archive_ontario_price.py.md) (2 shared connections)

## Source Files

- `pipeline/diff_report.py`
- `pipeline/validate.py`
- `scrapers/utils/logging_config.py`

## Audit Trail

- EXTRACTED: 128 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*