# DocumentPage

> 26 nodes

## Key Concepts

- **DocumentPage** (241 connections) — `scrapers/utils/parsing.py`
- **parse_manual()** (11 connections) — `scrapers/utilities/summerside_electric.py`
- **FortisBCElectricScraper** (10 connections) — `scrapers/utilities/fortisbc_electric.py`
- **.scrape()** (8 connections) — `scrapers/utilities/fortisbc_electric.py`
- **._seed_data()** (7 connections) — `scrapers/utilities/fortisbc_electric.py`
- **extract_schedule_pages()** (6 connections) — `scrapers/utilities/fortisbc_electric.py`
- **manual_effective()** (6 connections) — `scrapers/utilities/summerside_electric.py`
- **normalize_document_text()** (6 connections) — `scrapers/utils/parsing.py`
- **._fetch_schedule_pages()** (5 connections) — `scrapers/utilities/fortisbc_electric.py`
- **.parse_schedule_pages()** (5 connections) — `scrapers/utilities/fortisbc_electric.py`
- **find_pdf_section()** (4 connections) — `scrapers/utils/parsing.py`
- **_iso()** (2 connections) — `scrapers/utilities/summerside_electric.py`
- **record()** (2 connections) — `scrapers/utilities/summerside_electric.py`
- **.source_detail()** (1 connections) — `scrapers/utils/parsing.py`
- **where()** (1 connections) — `scrapers/utilities/summerside_electric.py`
- **date** (1 connections)
- **Extract only the supported schedule sheets from the full Electric Tariff PDF.…** (1 connections) — `scrapers/utilities/fortisbc_electric.py`
- **Scrape FortisBC Electric building rate schedules from the official Electric…** (1 connections) — `scrapers/utilities/fortisbc_electric.py`
- **Parse each schedule independently; label seed fallbacks for failed seeded…** (1 connections) — `scrapers/utilities/fortisbc_electric.py`
- **Return the schedules that parse completely; a failing schedule is skipped and…** (1 connections) — `scrapers/utilities/fortisbc_electric.py`
- **Fallback copies of the published RS 1 and RS 20 values; never presented as live.** (1 connections) — `scrapers/utilities/fortisbc_electric.py`
- **Most recent date of the page-2 revision table (rate adjustments only).** (1 connections) — `scrapers/utilities/summerside_electric.py`
- **Build the in-scope Section N schedules; raise ValueError (fail closed) on a…** (1 connections) — `scrapers/utilities/summerside_electric.py`
- **Normalize extracted document text and reconstruct wrapped rows. By default a…** (1 connections) — `scrapers/utils/parsing.py`
- **Return pages belonging to a labelled tariff section. Merely finding a number is…** (1 connections) — `scrapers/utils/parsing.py`
- *... and 1 more nodes in this community*

## Relationships

- [DocumentPage](DocumentPage.md) (37 shared connections)
- [re](re.md) (33 shared connections)
- [BaseScraper](BaseScraper.md) (22 shared connections)
- [NovaScotiaPowerScraper](NovaScotiaPowerScraper.md) (22 shared connections)
- [epcor_distribution.py](epcor_distribution.py.md) (15 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (13 shared connections)
- [BCHydroScraper](BCHydroScraper.md) (12 shared connections)
- [EnbridgeGasScraper](EnbridgeGasScraper.md) (10 shared connections)
- [._try_live_scrape](_try_live_scrape.md) (9 shared connections)
- [TariffRecord](TariffRecord.md) (7 shared connections)
- [fortisalberta.py](fortisalberta.py.md) (7 shared connections)
- [naka_power.py](naka_power.py.md) (7 shared connections)

## Source Files

- `scrapers/utilities/fortisbc_electric.py`
- `scrapers/utilities/summerside_electric.py`
- `scrapers/utils/parsing.py`

## Audit Trail

- EXTRACTED: 184 (63%)
- INFERRED: 110 (37%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*