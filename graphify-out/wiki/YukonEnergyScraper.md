# YukonEnergyScraper

> 39 nodes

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
- **.scrape()** (6 connections) — `scrapers/utilities/epcor_distribution.py`
- **.scrape()** (6 connections) — `scrapers/utilities/nl_hydro.py`
- **.scrape()** (6 connections) — `scrapers/utilities/yukon_electrical.py`
- **._seed_data()** (6 connections) — `scrapers/utilities/yukon_electrical.py`
- **._discover_joint_schedule()** (6 connections) — `scrapers/utilities/yukon_energy.py`
- **.scrape()** (6 connections) — `scrapers/utilities/yukon_energy.py`
- **._seed_data()** (6 connections) — `scrapers/utilities/yukon_energy.py`
- **._seed_data()** (5 connections) — `scrapers/utilities/epcor_distribution.py`
- **._seed_data()** (5 connections) — `scrapers/utilities/nl_hydro.py`
- **._page_of()** (4 connections) — `scrapers/utilities/yukon_energy.py`
- **._residential_base_values()** (3 connections) — `scrapers/utilities/yukon_energy.py`
- **Label seed output conservatively and visibly. A fallback is useful historical…** (1 connections) — `scrapers/base.py`
- **Return seed/fallback data based on known published rates.** (1 connections) — `scrapers/utilities/epcor_distribution.py`
- **Live records for every class that parses; labelled seed only if none can be…** (1 connections) — `scrapers/utilities/epcor_distribution.py`
- **Return seed/fallback data based on known published rates.** (1 connections) — `scrapers/utilities/nl_hydro.py`
- **Attempt to scrape live NL Hydro rates. Classes the live schedule cannot prove…** (1 connections) — `scrapers/utilities/nl_hydro.py`
- *... and 14 more nodes in this community*

## Relationships

- [TariffRecord](TariffRecord.md) (27 shared connections)
- [BaseScraper](BaseScraper.md) (10 shared connections)
- [._try_live_scrape](_try_live_scrape.md) (10 shared connections)
- [.fetch_page](fetch_page.md) (7 shared connections)
- [NovaScotiaPowerScraper](NovaScotiaPowerScraper.md) (6 shared connections)
- [extract_effective_date](extract_effective_date.md) (5 shared connections)
- [.__init__](__init__.md) (4 shared connections)
- [FortisAlbertaScraper](FortisAlbertaScraper.md) (3 shared connections)
- [epcor_distribution.py](epcor_distribution.py.md) (3 shared connections)
- [ManitobaHydroScraper](ManitobaHydroScraper.md) (2 shared connections)
- [NBPowerScraper](NBPowerScraper.md) (2 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (2 shared connections)

## Source Files

- `scrapers/base.py`
- `scrapers/utilities/epcor_distribution.py`
- `scrapers/utilities/nl_hydro.py`
- `scrapers/utilities/yukon_electrical.py`
- `scrapers/utilities/yukon_energy.py`

## Audit Trail

- EXTRACTED: 146 (95%)
- INFERRED: 7 (5%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*