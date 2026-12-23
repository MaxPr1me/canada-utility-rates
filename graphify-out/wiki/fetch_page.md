# .fetch_page

> 50 nodes

## Key Concepts

- **.fetch_page()** (50 connections) — `scrapers/base.py`
- **YukonEnergyScraper** (20 connections) — `scrapers/utilities/yukon_energy.py`
- **._parse_residential_pdfs()** (15 connections) — `scrapers/utilities/yukon_energy.py`
- **.live_records()** (12 connections) — `scrapers/utilities/yukon_energy.py`
- **._try_live_scrape()** (11 connections) — `scrapers/utilities/enbridge_gas.py`
- **YukonElectricalScraper** (10 connections) — `scrapers/utilities/yukon_electrical.py`
- **._try_live_scrape()** (10 connections) — `scrapers/utilities/penticton.py`
- **._joint_schedule()** (9 connections) — `scrapers/utilities/yukon_energy.py`
- **PentictonScraper** (8 connections) — `scrapers/utilities/penticton.py`
- **._try_live_scrape()** (8 connections) — `scrapers/utilities/yukon_electrical.py`
- **._general_service_records()** (7 connections) — `scrapers/utilities/yukon_energy.py`
- **._try_live_scrape()** (7 connections) — `scrapers/utilities/yukon_energy.py`
- **._log_response()** (6 connections) — `scrapers/base.py`
- **.scrape()** (6 connections) — `scrapers/utilities/yukon_electrical.py`
- **._seed_data()** (6 connections) — `scrapers/utilities/yukon_electrical.py`
- **._discover_joint_schedule()** (6 connections) — `scrapers/utilities/yukon_energy.py`
- **.scrape()** (6 connections) — `scrapers/utilities/yukon_energy.py`
- **._seed_data()** (6 connections) — `scrapers/utilities/yukon_energy.py`
- **._discover_handbook()** (5 connections) — `scrapers/utilities/enbridge_gas.py`
- **parse_joint_schedules()** (5 connections) — `scrapers/utilities/yukon_energy.py`
- **rider_a_terms()** (5 connections) — `scrapers/utilities/yukon_energy.py`
- **describe_response()** (4 connections) — `scrapers/base.py`
- **._discover()** (4 connections) — `scrapers/utilities/penticton.py`
- **._page_of()** (4 connections) — `scrapers/utilities/yukon_energy.py`
- **.scrape()** (3 connections) — `scrapers/utilities/penticton.py`
- *... and 25 more nodes in this community*

## Relationships

- [BaseScraper](BaseScraper.md) (28 shared connections)
- [TariffRecord](TariffRecord.md) (21 shared connections)
- [RateComponent](RateComponent.md) (17 shared connections)
- [DocumentPage](DocumentPage.md) (8 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (8 shared connections)
- [.mark_live_parsed](mark_live_parsed.md) (7 shared connections)
- [.__init__](__init__.md) (6 shared connections)
- [EnbridgeGasScraper](EnbridgeGasScraper.md) (3 shared connections)
- [EPCOROntarioGasScraper](EPCOROntarioGasScraper.md) (2 shared connections)
- [._try_live_scrape](_try_live_scrape.md) (2 shared connections)
- [re](re.md) (1 shared connections)
- [ENMAXPowerScraper](ENMAXPowerScraper.md) (1 shared connections)

## Source Files

- `scrapers/base.py`
- `scrapers/utilities/enbridge_gas.py`
- `scrapers/utilities/penticton.py`
- `scrapers/utilities/yukon_electrical.py`
- `scrapers/utilities/yukon_energy.py`

## Audit Trail

- EXTRACTED: 181 (95%)
- INFERRED: 10 (5%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*