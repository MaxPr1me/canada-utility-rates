# parse_pool_price_csv

> 11 nodes

## Key Concepts

- **parse_pool_price_csv()** (12 connections) — `scrapers/utilities/aeso.py`
- **AESOVerificationError** (8 connections) — `scrapers/utilities/aeso.py`
- **parse_metadata()** (7 connections) — `scrapers/utilities/aeso.py`
- **verify_recent_prices()** (5 connections) — `scrapers/utilities/aeso.py`
- **date** (4 connections)
- **_today()** (3 connections) — `scrapers/utilities/aeso.py`
- **ValueError** (1 connections)
- **Require enough recent posted hours; returns the latest posted date.** (1 connections) — `scrapers/utilities/aeso.py`
- **Check the metadata text still defines the pool price and return the document…** (1 connections) — `scrapers/utilities/aeso.py`
- **An official AESO source is missing, changed shape or is out of date.** (1 connections) — `scrapers/utilities/aeso.py`
- **Posted hourly prices as (date, hour-ending label, $/MWh). Hours not yet posted…** (1 connections) — `scrapers/utilities/aeso.py`

## Relationships

- [build_alberta_market.py](build_alberta_market.py.md) (9 shared connections)
- [BaseScraper](BaseScraper.md) (6 shared connections)
- [._try_live_scrape](_try_live_scrape.md) (4 shared connections)
- [re](re.md) (2 shared connections)
- [market_pricing.py](market_pricing.py.md) (1 shared connections)

## Source Files

- `scrapers/utilities/aeso.py`

## Audit Trail

- EXTRACTED: 32 (97%)
- INFERRED: 1 (3%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*