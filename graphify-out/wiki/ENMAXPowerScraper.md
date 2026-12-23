# ENMAXPowerScraper

> 19 nodes

## Key Concepts

- **ENMAXPowerScraper** (10 connections) — `scrapers/utilities/enmax_power.py`
- **._try_live_scrape()** (10 connections) — `scrapers/utilities/enmax_power.py`
- **extract_schedule_pages()** (8 connections) — `scrapers/utilities/enmax_power.py`
- **._discover_schedule_url()** (6 connections) — `scrapers/utilities/enmax_power.py`
- **.scrape()** (6 connections) — `scrapers/utilities/enmax_power.py`
- **current_tariff_link()** (5 connections) — `scrapers/utilities/enmax_power.py`
- **._seed_data()** (5 connections) — `scrapers/utilities/enmax_power.py`
- **render_page_words()** (4 connections) — `scrapers/utilities/enmax_power.py`
- **_cells()** (3 connections) — `scrapers/utilities/enmax_power.py`
- **.__init__()** (2 connections) — `scrapers/utilities/enmax_power.py`
- **Extract page text with column-preserving table rows; fails closed (empty list)…** (1 connections) — `scrapers/utilities/enmax_power.py`
- **Split one printed line into cells at wide gaps; dollar amounts are always their…** (1 connections) — `scrapers/utilities/enmax_power.py`
- **Render pdfplumber words as lines; rows under a COMPONENT/UNIT/PRICE header…** (1 connections) — `scrapers/utilities/enmax_power.py`
- **Return the one ENMAX link labelled as the current distribution tariff, else…** (1 connections) — `scrapers/utilities/enmax_power.py`
- **Scrape ENMAX Power electricity distribution rates for Calgary.** (1 connections) — `scrapers/utilities/enmax_power.py`
- **Attempt to scrape live ENMAX Power distribution rates. Classes the live…** (1 connections) — `scrapers/utilities/enmax_power.py`
- **Parse the current Distribution Tariff Rate Schedule; None if no class can be…** (1 connections) — `scrapers/utilities/enmax_power.py`
- **Static tariffs page first; the rendered page only if the link is absent or the…** (1 connections) — `scrapers/utilities/enmax_power.py`
- **Return seed/fallback data based on known published rates.** (1 connections) — `scrapers/utilities/enmax_power.py`

## Relationships

- [enmax_power.py](enmax_power.py.md) (7 shared connections)
- [TariffRecord](TariffRecord.md) (4 shared connections)
- [RateComponent](RateComponent.md) (4 shared connections)
- [BaseScraper](BaseScraper.md) (3 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (3 shared connections)
- [.mark_live_parsed](mark_live_parsed.md) (2 shared connections)
- [.fetch_page](fetch_page.md) (1 shared connections)
- [.__init__](__init__.md) (1 shared connections)
- [DocumentPage](DocumentPage.md) (1 shared connections)

## Source Files

- `scrapers/utilities/enmax_power.py`

## Audit Trail

- EXTRACTED: 45 (96%)
- INFERRED: 2 (4%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*