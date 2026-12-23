# ManitobaHydroScraper

> 21 nodes

## Key Concepts

- **ManitobaHydroScraper** (15 connections) — `scrapers/utilities/manitoba_hydro.py`
- **._parse_commercial()** (11 connections) — `scrapers/utilities/manitoba_hydro.py`
- **._parse_lubd()** (9 connections) — `scrapers/utilities/manitoba_hydro.py`
- **_mb_stamp()** (6 connections) — `scrapers/utilities/manitoba_hydro.py`
- **._parse_diesel_commercial()** (6 connections) — `scrapers/utilities/manitoba_hydro.py`
- **.scrape()** (6 connections) — `scrapers/utilities/manitoba_hydro.py`
- **._seed_data()** (6 connections) — `scrapers/utilities/manitoba_hydro.py`
- **._lubd_record()** (4 connections) — `scrapers/utilities/manitoba_hydro.py`
- **_mb_assign_blocks()** (4 connections) — `scrapers/utilities/manitoba_hydro.py`
- **_mb_assign_demand_blocks()** (4 connections) — `scrapers/utilities/manitoba_hydro.py`
- **_mb_section()** (3 connections) — `scrapers/utilities/manitoba_hydro.py`
- **.__init__()** (2 connections) — `scrapers/utilities/manitoba_hydro.py`
- **Turn the parsed energy block rows into 1..n tiers with cumulative upper bounds…** (1 connections) — `scrapers/utilities/manitoba_hydro.py`
- **Pair the zero-priced first kVA block with its balance row (both carry the same…** (1 connections) — `scrapers/utilities/manitoba_hydro.py`
- **Scrape Manitoba Hydro electricity rates.** (1 connections) — `scrapers/utilities/manitoba_hydro.py`
- **Attempt to scrape live Manitoba Hydro rates. Falls back to seed data if the…** (1 connections) — `scrapers/utilities/manitoba_hydro.py`
- **Parse every general-service class from the Manitoba Hydro commercial rates…** (1 connections) — `scrapers/utilities/manitoba_hydro.py`
- **Parse the diesel-zone general service and government/First Nation education…** (1 connections) — `scrapers/utilities/manitoba_hydro.py`
- **Parse the Limited Use of Billing Demand options from the approved electricity…** (1 connections) — `scrapers/utilities/manitoba_hydro.py`
- **Return seed/fallback data based on known published rates.** (1 connections) — `scrapers/utilities/manitoba_hydro.py`
- **Map a header line to a commercial section index (see _MB_COMMERCIAL), else None.** (1 connections) — `scrapers/utilities/manitoba_hydro.py`

## Relationships

- [DocumentPage](DocumentPage.md) (10 shared connections)
- [re](re.md) (8 shared connections)
- [BaseScraper](BaseScraper.md) (6 shared connections)
- [extract_effective_date](extract_effective_date.md) (5 shared connections)
- [extract_pdf_pages](extract_pdf_pages.md) (4 shared connections)
- [.__init__](__init__.md) (1 shared connections)
- [.mark_fallback](mark_fallback.md) (1 shared connections)

## Source Files

- `scrapers/utilities/manitoba_hydro.py`

## Audit Trail

- EXTRACTED: 54 (90%)
- INFERRED: 6 (10%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*