# YukonEnergyScraper

> 41 nodes

## Key Concepts

- **.mark_fallback()** (44 connections) — `scrapers/base.py`
- **YukonEnergyScraper** (20 connections) — `scrapers/utilities/yukon_energy.py`
- **._parse_residential_pdfs()** (15 connections) — `scrapers/utilities/yukon_energy.py`
- **.live_records()** (12 connections) — `scrapers/utilities/yukon_energy.py`
- **YukonElectricalScraper** (10 connections) — `scrapers/utilities/yukon_electrical.py`
- **._joint_schedule()** (9 connections) — `scrapers/utilities/yukon_energy.py`
- **._try_live_scrape()** (8 connections) — `scrapers/utilities/yukon_electrical.py`
- **._general_service_records()** (7 connections) — `scrapers/utilities/yukon_energy.py`
- **._try_live_scrape()** (7 connections) — `scrapers/utilities/yukon_energy.py`
- **.scrape()** (6 connections) — `scrapers/utilities/manitoba_hydro.py`
- **.scrape()** (6 connections) — `scrapers/utilities/newfoundland_power.py`
- **.scrape()** (6 connections) — `scrapers/utilities/nl_hydro.py`
- **.scrape()** (6 connections) — `scrapers/utilities/yukon_electrical.py`
- **._seed_data()** (6 connections) — `scrapers/utilities/yukon_electrical.py`
- **._discover_joint_schedule()** (6 connections) — `scrapers/utilities/yukon_energy.py`
- **.scrape()** (6 connections) — `scrapers/utilities/yukon_energy.py`
- **._seed_data()** (6 connections) — `scrapers/utilities/yukon_energy.py`
- **._seed_data()** (5 connections) — `scrapers/utilities/newfoundland_power.py`
- **._seed_data()** (5 connections) — `scrapers/utilities/nl_hydro.py`
- **._page_of()** (4 connections) — `scrapers/utilities/yukon_energy.py`
- **._residential_base_values()** (3 connections) — `scrapers/utilities/yukon_energy.py`
- **Label seed output conservatively and visibly. A fallback is useful historical…** (1 connections) — `scrapers/base.py`
- **Attempt to scrape live Manitoba Hydro rates. Falls back to seed data if the…** (1 connections) — `scrapers/utilities/manitoba_hydro.py`
- **Return seed/fallback data based on known published rates.** (1 connections) — `scrapers/utilities/newfoundland_power.py`
- **Attempt to scrape live Newfoundland Power rates. Falls back to seed data if the…** (1 connections) — `scrapers/utilities/newfoundland_power.py`
- *... and 16 more nodes in this community*

## Relationships

- [TariffRecord](TariffRecord.md) (23 shared connections)
- [BaseScraper](BaseScraper.md) (13 shared connections)
- [RateComponent](RateComponent.md) (10 shared connections)
- [extract_pdf_pages](extract_pdf_pages.md) (7 shared connections)
- [DocumentPage](DocumentPage.md) (6 shared connections)
- [ManitobaHydroScraper](ManitobaHydroScraper.md) (4 shared connections)
- [.now_iso](now_iso.md) (4 shared connections)
- [.__init__](__init__.md) (2 shared connections)
- [.fetch_rendered_page](fetch_rendered_page.md) (2 shared connections)
- [maritime_electric.py](maritime_electric.py.md) (2 shared connections)
- [NovaScotiaPowerScraper](NovaScotiaPowerScraper.md) (2 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (2 shared connections)

## Source Files

- `scrapers/base.py`
- `scrapers/utilities/manitoba_hydro.py`
- `scrapers/utilities/newfoundland_power.py`
- `scrapers/utilities/nl_hydro.py`
- `scrapers/utilities/yukon_electrical.py`
- `scrapers/utilities/yukon_energy.py`

## Audit Trail

- EXTRACTED: 151 (96%)
- INFERRED: 7 (4%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*