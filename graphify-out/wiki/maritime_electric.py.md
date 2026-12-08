# maritime_electric.py

> 32 nodes

## Key Concepts

- **.fetch_bytes()** (44 connections) — `scrapers/base.py`
- **MaritimeElectricScraper** (21 connections) — `scrapers/utilities/maritime_electric.py`
- **._try_live_scrape()** (14 connections) — `scrapers/utilities/maritime_electric.py`
- **._apply_large_industrial()** (8 connections) — `scrapers/utilities/maritime_electric.py`
- **._parse_pages()** (8 connections) — `scrapers/utilities/maritime_electric.py`
- **._try_last_known_schedule()** (8 connections) — `scrapers/utilities/maritime_electric.py`
- **._apply_small_industrial()** (7 connections) — `scrapers/utilities/maritime_electric.py`
- **._apply_wholesale()** (7 connections) — `scrapers/utilities/maritime_electric.py`
- **._build_record()** (6 connections) — `scrapers/utilities/maritime_electric.py`
- **_extract_pages()** (6 connections) — `scrapers/utilities/maritime_electric.py`
- **._apply_schedules()** (6 connections) — `scrapers/utilities/maritime_electric.py`
- **._pdf_parts()** (6 connections) — `scrapers/utilities/maritime_electric.py`
- **.scrape()** (6 connections) — `scrapers/utilities/maritime_electric.py`
- **._seed_data()** (6 connections) — `scrapers/utilities/maritime_electric.py`
- **._parse_component_line()** (5 connections) — `scrapers/utilities/maritime_electric.py`
- **_expect_amounts()** (5 connections) — `scrapers/utilities/maritime_electric.py`
- **._cross_checked()** (5 connections) — `scrapers/utilities/maritime_electric.py`
- **._page_component()** (4 connections) — `scrapers/utilities/maritime_electric.py`
- **_require()** (4 connections) — `scrapers/utilities/maritime_electric.py`
- **_section()** (4 connections) — `scrapers/utilities/maritime_electric.py`
- **component()** (2 connections) — `scrapers/utilities/maritime_electric.py`
- **record()** (2 connections) — `scrapers/utilities/maritime_electric.py`
- **GET a URL and return raw bytes (for PDFs, spreadsheets).** (1 connections) — `scrapers/base.py`
- **Raw per-page text; the shared normalizer drops repeated rows, which this…** (1 connections) — `scrapers/utilities/maritime_electric.py`
- **Scrape Maritime Electric electricity rates.** (1 connections) — `scrapers/utilities/maritime_electric.py`
- *... and 7 more nodes in this community*

## Relationships

- [TariffRecord](TariffRecord.md) (17 shared connections)
- [.fetch_page](fetch_page.md) (11 shared connections)
- [BaseScraper](BaseScraper.md) (10 shared connections)
- [RateComponent](RateComponent.md) (7 shared connections)
- [DocumentPage](DocumentPage.md) (5 shared connections)
- [re](re.md) (3 shared connections)
- [extract_effective_date](extract_effective_date.md) (3 shared connections)
- [.__init__](__init__.md) (2 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (2 shared connections)
- [ntpc.py](ntpc.py.md) (2 shared connections)
- [YukonEnergyScraper](YukonEnergyScraper.md) (2 shared connections)
- [parse_html](parse_html.md) (2 shared connections)

## Source Files

- `scrapers/base.py`
- `scrapers/utilities/maritime_electric.py`

## Audit Trail

- EXTRACTED: 136 (98%)
- INFERRED: 3 (2%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*