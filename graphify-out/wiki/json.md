# json

> 20 nodes

## Key Concepts

- **fetch_heating_oil.py** (24 connections) — `scripts/fetch_heating_oil.py`
- **refresh()** (11 connections) — `scripts/fetch_heating_oil.py`
- **time** (7 connections)
- **merge()** (6 connections) — `scripts/fetch_heating_oil.py`
- **parse()** (6 connections) — `scripts/fetch_heating_oil.py`
- **download()** (5 connections) — `scripts/fetch_heating_oil.py`
- **write()** (5 connections) — `scripts/fetch_heating_oil.py`
- **http_get()** (5 connections) — `scripts/generate_market_pricing.py`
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

## Relationships

- [os](os.md) (7 shared connections)
- [BaseScraper](BaseScraper.md) (5 shared connections)
- [argparse](argparse.md) (4 shared connections)
- [write_spark_gap](write_spark_gap.md) (4 shared connections)
- [market_pricing.py](market_pricing.py.md) (3 shared connections)
- [_actual_rates](_actual_rates.md) (3 shared connections)
- [re](re.md) (2 shared connections)
- [archive_ontario_price.py](archive_ontario_price.py.md) (2 shared connections)
- [_yearly_files](_yearly_files.md) (1 shared connections)

## Source Files

- `scripts/fetch_heating_oil.py`
- `scripts/generate_market_pricing.py`

## Audit Trail

- EXTRACTED: 60 (98%)
- INFERRED: 1 (2%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*