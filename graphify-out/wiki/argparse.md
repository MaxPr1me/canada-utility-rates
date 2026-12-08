# argparse

> 27 nodes

## Key Concepts

- **argparse** (43 connections)
- **sys** (24 connections)
- **validate.py** (14 connections) — `pipeline/validate.py`
- **diff_report.py** (13 connections) — `pipeline/diff_report.py`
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
- **logging_config.py — Set up logging for the scraper framework. Call…** (1 connections) — `scrapers/utils/logging_config.py`
- *... and 2 more nodes in this community*

## Relationships

- [run_scrape.py](run_scrape.py.md) (11 shared connections)
- [argparse](argparse.md) (9 shared connections)
- [json](json.md) (7 shared connections)
- [os](os.md) (7 shared connections)
- [build_alberta_market.py](build_alberta_market.py.md) (6 shared connections)
- [re](re.md) (4 shared connections)
- [hashlib](hashlib.md) (3 shared connections)
- [spark_gap.py](spark_gap.py.md) (3 shared connections)
- [archive_ontario_price.py](archive_ontario_price.py.md) (3 shared connections)
- [build_ontario_market.py](build_ontario_market.py.md) (3 shared connections)
- [check_db_history.py](check_db_history.py.md) (3 shared connections)
- [coverage_gate.py](coverage_gate.py.md) (3 shared connections)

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