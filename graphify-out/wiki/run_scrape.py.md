# run_scrape.py

> 27 nodes

## Key Concepts

- **run_scrape.py** (41 connections) — `pipeline/run_scrape.py`
- **store_results()** (6 connections) — `pipeline/run_scrape.py`
- **tally_provenance()** (6 connections) — `pipeline/run_scrape.py`
- **validate_batch()** (6 connections) — `scrapers/utils/validation.py`
- **load_scraper()** (5 connections) — `pipeline/run_scrape.py`
- **emit_github_notice()** (4 connections) — `pipeline/run_scrape.py`
- **format_github_notice()** (4 connections) — `pipeline/run_scrape.py`
- **format_summary_markdown()** (4 connections) — `pipeline/run_scrape.py`
- **summarize_run()** (4 connections) — `pipeline/run_scrape.py`
- **is_excluded_class_estimate()** (4 connections) — `scrapers/base.py`
- **append_step_summary()** (3 connections) — `pipeline/run_scrape.py`
- **importlib** (2 connections)
- **names()** (1 connections) — `pipeline/run_scrape.py`
- **cell()** (1 connections) — `pipeline/run_scrape.py`
- **names_with()** (1 connections) — `pipeline/run_scrape.py`
- **Connection** (1 connections)
- **run_scrape.py — Main entry point for running utility scrapers. Usage: #…** (1 connections) — `pipeline/run_scrape.py`
- **Store scraped tariff records into the database. Returns the number of records…** (1 connections) — `pipeline/run_scrape.py`
- **Count records the way the site labels them: ``live`` or ``seed`` (estimated).…** (1 connections) — `pipeline/run_scrape.py`
- **Aggregate per-utility tallies into totals, problem lists and problems-first…** (1 connections) — `pipeline/run_scrape.py`
- **Render a run summary as a short Markdown section with problem utilities first.** (1 connections) — `pipeline/run_scrape.py`
- **Append Markdown to the GitHub Actions job summary; a write failure only logs a…** (1 connections) — `pipeline/run_scrape.py`
- **One ``::notice`` workflow command with the run totals and the problem utilities.** (1 connections) — `pipeline/run_scrape.py`
- **Print the notice on GitHub Actions only; annotations stay public when the logs…** (1 connections) — `pipeline/run_scrape.py`
- **Dynamically load a scraper class from a registry entry. The registry entry must…** (1 connections) — `pipeline/run_scrape.py`
- *... and 2 more nodes in this community*

## Relationships

- [pathlib](pathlib.md) (15 shared connections)
- [re](re.md) (9 shared connections)
- [json](json.md) (5 shared connections)
- [registry.py](registry.py.md) (5 shared connections)
- [TariffRecord](TariffRecord.md) (4 shared connections)
- [export_json.py](export_json.py.md) (3 shared connections)
- [model_monitoring.py](model_monitoring.py.md) (2 shared connections)
- [validation.py](validation.py.md) (1 shared connections)
- [export_packages.py](export_packages.py.md) (1 shared connections)
- [main](main.md) (1 shared connections)

## Source Files

- `pipeline/run_scrape.py`
- `scrapers/base.py`
- `scrapers/utils/validation.py`

## Audit Trail

- EXTRACTED: 71 (95%)
- INFERRED: 4 (5%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*