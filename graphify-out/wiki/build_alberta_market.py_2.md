# build_alberta_market.py

> 29 nodes

## Key Concepts

- **build_alberta_market.py** (46 connections) — `scripts/build_alberta_market.py`
- **._try_live_scrape()** (12 connections) — `scrapers/utilities/aeso.py`
- **parse_pool_price_csv()** (12 connections) — `scrapers/utilities/aeso.py`
- **AESOScraper** (10 connections) — `scrapers/utilities/aeso.py`
- **AESOVerificationError** (8 connections) — `scrapers/utilities/aeso.py`
- **parse_metadata()** (7 connections) — `scrapers/utilities/aeso.py`
- **report_csv_url()** (7 connections) — `scrapers/utilities/aeso.py`
- **.scrape()** (5 connections) — `scrapers/utilities/aeso.py`
- **verify_recent_prices()** (5 connections) — `scrapers/utilities/aeso.py`
- **._market_reference()** (4 connections) — `scrapers/utilities/aeso.py`
- **._seed_data()** (4 connections) — `scrapers/utilities/aeso.py`
- **get_hours()** (4 connections) — `scripts/build_alberta_market.py`
- **csv_bytes()** (4 connections) — `scripts/build_alberta_market.py`
- **parse_summary()** (4 connections) — `scripts/build_alberta_market.py`
- **date** (4 connections)
- **_today()** (3 connections) — `scrapers/utilities/aeso.py`
- **.__init__()** (2 connections) — `scrapers/utilities/aeso.py`
- **_load()** (2 connections) — `scripts/build_alberta_market.py`
- **ValueError** (1 connections)
- **Require enough recent posted hours; returns the latest posted date.** (1 connections) — `scrapers/utilities/aeso.py`
- **Check the metadata text still defines the pool price and return the document…** (1 connections) — `scrapers/utilities/aeso.py`
- **AESO pool price market reference for Alberta (value-less; no customer tariff…** (1 connections) — `scrapers/utilities/aeso.py`
- **An official AESO source is missing, changed shape or is out of date.** (1 connections) — `scrapers/utilities/aeso.py`
- **ETS report URL; the end date is exclusive.** (1 connections) — `scrapers/utilities/aeso.py`
- **Posted hourly prices as (date, hour-ending label, $/MWh). Hours not yet posted…** (1 connections) — `scrapers/utilities/aeso.py`
- *... and 4 more nodes in this community*

## Relationships

- [build_alberta_market.py](build_alberta_market.py.md) (24 shared connections)
- [BaseScraper](BaseScraper.md) (17 shared connections)
- [TariffRecord](TariffRecord.md) (9 shared connections)
- [ntpc.py](ntpc.py.md) (4 shared connections)
- [main](main.md) (3 shared connections)
- [os](os.md) (3 shared connections)
- [extract_pdf_pages](extract_pdf_pages.md) (2 shared connections)
- [market_pricing.py](market_pricing.py.md) (2 shared connections)
- [pathlib](pathlib.md) (2 shared connections)
- [.__init__](__init__.md) (1 shared connections)
- [graphify_hook.py](graphify_hook.py.md) (1 shared connections)
- [preserve_ieso_reports.py](preserve_ieso_reports.py.md) (1 shared connections)

## Source Files

- `scrapers/utilities/aeso.py`
- `scripts/build_alberta_market.py`

## Audit Trail

- EXTRACTED: 110 (96%)
- INFERRED: 4 (4%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*