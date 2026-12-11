# ENMAXPowerScraper

> 11 nodes

## Key Concepts

- **ENMAXPowerScraper** (10 connections) — `scrapers/utilities/enmax_power.py`
- **._try_live_scrape()** (10 connections) — `scrapers/utilities/enmax_power.py`
- **._discover_schedule_url()** (6 connections) — `scrapers/utilities/enmax_power.py`
- **.scrape()** (6 connections) — `scrapers/utilities/enmax_power.py`
- **._seed_data()** (5 connections) — `scrapers/utilities/enmax_power.py`
- **.__init__()** (2 connections) — `scrapers/utilities/enmax_power.py`
- **Scrape ENMAX Power electricity distribution rates for Calgary.** (1 connections) — `scrapers/utilities/enmax_power.py`
- **Attempt to scrape live ENMAX Power distribution rates. Classes the live…** (1 connections) — `scrapers/utilities/enmax_power.py`
- **Parse the current Distribution Tariff Rate Schedule; None if no class can be…** (1 connections) — `scrapers/utilities/enmax_power.py`
- **Static tariffs page first; the rendered page only if the link is absent or the…** (1 connections) — `scrapers/utilities/enmax_power.py`
- **Return seed/fallback data based on known published rates.** (1 connections) — `scrapers/utilities/enmax_power.py`

## Relationships

- [TariffRecord](TariffRecord.md) (4 shared connections)
- [enmax_power.py](enmax_power.py.md) (3 shared connections)
- [BaseScraper](BaseScraper.md) (3 shared connections)
- [.fetch_bytes](fetch_bytes.md) (2 shared connections)
- [.fetch_page](fetch_page.md) (1 shared connections)
- [re](re.md) (1 shared connections)
- [._try_live_scrape](_try_live_scrape.md) (1 shared connections)
- [.__init__](__init__.md) (1 shared connections)
- [extract_effective_date](extract_effective_date.md) (1 shared connections)
- [.mark_live_parsed](mark_live_parsed.md) (1 shared connections)

## Source Files

- `scrapers/utilities/enmax_power.py`

## Audit Trail

- EXTRACTED: 29 (94%)
- INFERRED: 2 (6%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*