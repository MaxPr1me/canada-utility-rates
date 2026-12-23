# parse_pool_price_csv

> 11 nodes

## Key Concepts

- **parse_pool_price_csv()** (12 connections) — `scrapers/utilities/aeso.py`
- **AESOVerificationError** (8 connections) — `scrapers/utilities/aeso.py`
- **report_csv_url()** (7 connections) — `scrapers/utilities/aeso.py`
- **verify_recent_prices()** (5 connections) — `scrapers/utilities/aeso.py`
- **get_hours()** (4 connections) — `scripts/build_alberta_market.py`
- **date** (4 connections)
- **ValueError** (1 connections)
- **Require enough recent posted hours; returns the latest posted date.** (1 connections) — `scrapers/utilities/aeso.py`
- **An official AESO source is missing, changed shape or is out of date.** (1 connections) — `scrapers/utilities/aeso.py`
- **ETS report URL; the end date is exclusive.** (1 connections) — `scrapers/utilities/aeso.py`
- **Posted hourly prices as (date, hour-ending label, $/MWh). Hours not yet posted…** (1 connections) — `scrapers/utilities/aeso.py`

## Relationships

- [build_alberta_market.py](build_alberta_market.py.md) (9 shared connections)
- [BaseScraper](BaseScraper.md) (5 shared connections)
- [TariffRecord](TariffRecord.md) (4 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (2 shared connections)
- [market_pricing.py](market_pricing.py.md) (1 shared connections)

## Source Files

- `scrapers/utilities/aeso.py`
- `scripts/build_alberta_market.py`

## Audit Trail

- EXTRACTED: 31 (94%)
- INFERRED: 2 (6%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*