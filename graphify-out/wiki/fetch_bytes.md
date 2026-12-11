# .fetch_bytes

> 47 nodes

## Key Concepts

- **.fetch_bytes()** (44 connections) — `scrapers/base.py`
- **.mark_fallback()** (44 connections) — `scrapers/base.py`
- **YukonEnergyScraper** (20 connections) — `scrapers/utilities/yukon_energy.py`
- **._try_live_scrape()** (15 connections) — `scrapers/utilities/manitoba_hydro.py`
- **._parse_residential_pdfs()** (15 connections) — `scrapers/utilities/yukon_energy.py`
- **.live_records()** (12 connections) — `scrapers/utilities/yukon_energy.py`
- **FortisBCElectricScraper** (10 connections) — `scrapers/utilities/fortisbc_electric.py`
- **YukonElectricalScraper** (10 connections) — `scrapers/utilities/yukon_electrical.py`
- **._joint_schedule()** (9 connections) — `scrapers/utilities/yukon_energy.py`
- **.scrape()** (8 connections) — `scrapers/utilities/fortisbc_electric.py`
- **._try_live_scrape()** (8 connections) — `scrapers/utilities/yukon_electrical.py`
- **._general_service_records()** (7 connections) — `scrapers/utilities/yukon_energy.py`
- **._try_live_scrape()** (7 connections) — `scrapers/utilities/yukon_energy.py`
- **.scrape()** (6 connections) — `scrapers/utilities/manitoba_hydro.py`
- **._seed_data()** (6 connections) — `scrapers/utilities/manitoba_hydro.py`
- **.scrape()** (6 connections) — `scrapers/utilities/yukon_electrical.py`
- **._seed_data()** (6 connections) — `scrapers/utilities/yukon_electrical.py`
- **._discover_joint_schedule()** (6 connections) — `scrapers/utilities/yukon_energy.py`
- **.scrape()** (6 connections) — `scrapers/utilities/yukon_energy.py`
- **._seed_data()** (6 connections) — `scrapers/utilities/yukon_energy.py`
- **._fetch_schedule_pages()** (5 connections) — `scrapers/utilities/fortisbc_electric.py`
- **.parse_schedule_pages()** (5 connections) — `scrapers/utilities/fortisbc_electric.py`
- **._page_of()** (4 connections) — `scrapers/utilities/yukon_energy.py`
- **._residential_base_values()** (3 connections) — `scrapers/utilities/yukon_energy.py`
- **.__init__()** (2 connections) — `scrapers/utilities/fortisbc_electric.py`
- *... and 22 more nodes in this community*

## Relationships

- [TariffRecord](TariffRecord.md) (28 shared connections)
- [BaseScraper](BaseScraper.md) (26 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (11 shared connections)
- [.fetch_page](fetch_page.md) (10 shared connections)
- [extract_effective_date](extract_effective_date.md) (9 shared connections)
- [._try_live_scrape](_try_live_scrape.md) (8 shared connections)
- [.__init__](__init__.md) (6 shared connections)
- [.mark_live_parsed](mark_live_parsed.md) (6 shared connections)
- [ManitobaHydroScraper](ManitobaHydroScraper.md) (4 shared connections)
- [fortisbc_electric.py](fortisbc_electric.py.md) (3 shared connections)
- [DocumentPage](DocumentPage.md) (3 shared connections)
- [ntpc.py](ntpc.py.md) (3 shared connections)

## Source Files

- `scrapers/base.py`
- `scrapers/utilities/fortisbc_electric.py`
- `scrapers/utilities/manitoba_hydro.py`
- `scrapers/utilities/yukon_electrical.py`
- `scrapers/utilities/yukon_energy.py`

## Audit Trail

- EXTRACTED: 211 (96%)
- INFERRED: 9 (4%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*