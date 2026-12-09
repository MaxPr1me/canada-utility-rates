# fetch_heating_oil.py

> 21 nodes

## Key Concepts

- **json** (88 connections)
- **fetch_heating_oil.py** (24 connections) — `scripts/fetch_heating_oil.py`
- **refresh()** (11 connections) — `scripts/fetch_heating_oil.py`
- **merge()** (6 connections) — `scripts/fetch_heating_oil.py`
- **parse()** (6 connections) — `scripts/fetch_heating_oil.py`
- **write_document()** (6 connections) — `scripts/generate_market_pricing.py`
- **download()** (5 connections) — `scripts/fetch_heating_oil.py`
- **write()** (5 connections) — `scripts/fetch_heating_oil.py`
- **RevisionError** (4 connections) — `scripts/fetch_heating_oil.py`
- **main()** (4 connections) — `scripts/fetch_heating_oil.py`
- **Any** (3 connections)
- **empty_document()** (2 connections) — `scripts/fetch_heating_oil.py`
- **Path** (2 connections)
- **ValueError** (1 connections)
- **Refresh the heating-oil prices used by the spark gap comparison (owner…** (1 connections) — `scripts/fetch_heating_oil.py`
- **(merged document, list of changes). Raises RevisionError when a stored month's…** (1 connections) — `scripts/fetch_heating_oil.py`
- **Download, merge and (unless ``dry_run``) write; returns the changes. Nothing is…** (1 connections) — `scripts/fetch_heating_oil.py`
- **A stored month changed value: stop for review instead of overwriting history.** (1 connections) — `scripts/fetch_heating_oil.py`
- **The service's answer for every series (raises on HTTP or network errors after…** (1 connections) — `scripts/fetch_heating_oil.py`
- **{region: {YYYY-MM: entry}} from the service's answer; raises ValueError when it…** (1 connections) — `scripts/fetch_heating_oil.py`
- **Write the JSON document atomically (temporary file, then os.replace), so a…** (1 connections) — `scripts/generate_market_pricing.py`

## Relationships

- [argparse](argparse.md) (13 shared connections)
- [hashlib](hashlib.md) (7 shared connections)
- [write_spark_gap](write_spark_gap.md) (7 shared connections)
- [BaseScraper](BaseScraper.md) (5 shared connections)
- [market_pricing.py](market_pricing.py.md) (5 shared connections)
- [archetype_costs.py](archetype_costs.py.md) (5 shared connections)
- [export_packages.py](export_packages.py.md) (5 shared connections)
- [main](main.md) (5 shared connections)
- [run_scrape.py](run_scrape.py.md) (5 shared connections)
- [resource_monitor.py](resource_monitor.py.md) (4 shared connections)
- [generate_market_pricing.py](generate_market_pricing.py.md) (4 shared connections)
- [check_db_history.py](check_db_history.py.md) (4 shared connections)

## Source Files

- `scripts/fetch_heating_oil.py`
- `scripts/generate_market_pricing.py`

## Audit Trail

- EXTRACTED: 141 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*