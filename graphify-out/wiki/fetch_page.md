# .fetch_page

> 71 nodes

## Key Concepts

- **.fetch_page()** (50 connections) — `scrapers/base.py`
- **.fetch_bytes()** (44 connections) — `scrapers/base.py`
- **YukonEnergyScraper** (20 connections) — `scrapers/utilities/yukon_energy.py`
- **._parse_residential_pdfs()** (15 connections) — `scrapers/utilities/yukon_energy.py`
- **.live_records()** (12 connections) — `scrapers/utilities/yukon_energy.py`
- **FortisAlbertaScraper** (11 connections) — `scrapers/utilities/fortisalberta.py`
- **._try_live_scrape()** (11 connections) — `scrapers/utilities/enbridge_gas.py`
- **._try_live_scrape()** (11 connections) — `scrapers/utilities/nl_hydro.py`
- **YukonElectricalScraper** (10 connections) — `scrapers/utilities/yukon_electrical.py`
- **._current_schedule()** (10 connections) — `scrapers/utilities/fortisalberta.py`
- **parse_appendix()** (10 connections) — `scrapers/utilities/penticton.py`
- **._try_live_scrape()** (10 connections) — `scrapers/utilities/penticton.py`
- **.scrape()** (9 connections) — `scrapers/utilities/fortisalberta.py`
- **._joint_schedule()** (9 connections) — `scrapers/utilities/yukon_energy.py`
- **PentictonScraper** (8 connections) — `scrapers/utilities/penticton.py`
- **._try_live_residential()** (8 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._try_live_scrape()** (8 connections) — `scrapers/utilities/yukon_electrical.py`
- **extract_handbook_pages()** (7 connections) — `scrapers/utilities/enbridge_gas.py`
- **._general_service_records()** (7 connections) — `scrapers/utilities/yukon_energy.py`
- **._try_live_scrape()** (7 connections) — `scrapers/utilities/yukon_energy.py`
- **._log_response()** (6 connections) — `scrapers/base.py`
- **._try_last_known_schedule()** (6 connections) — `scrapers/utilities/nl_hydro.py`
- **._discover_joint_schedule()** (6 connections) — `scrapers/utilities/yukon_energy.py`
- **.scrape()** (6 connections) — `scrapers/utilities/yukon_energy.py`
- **._seed_data()** (6 connections) — `scrapers/utilities/yukon_energy.py`
- *... and 46 more nodes in this community*

## Relationships

- [TariffRecord](TariffRecord.md) (54 shared connections)
- [re](re.md) (45 shared connections)
- [DocumentPage](DocumentPage.md) (32 shared connections)
- [.__init__](__init__.md) (9 shared connections)
- [fortisalberta.py](fortisalberta.py.md) (6 shared connections)
- [EnbridgeGasScraper](EnbridgeGasScraper.md) (5 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (4 shared connections)
- [EPCOROntarioGasScraper](EPCOROntarioGasScraper.md) (3 shared connections)
- [._try_live_scrape](_try_live_scrape.md) (3 shared connections)
- [maritime_electric.py](maritime_electric.py.md) (3 shared connections)
- [ntpc.py](ntpc.py.md) (3 shared connections)
- [ATCOGasScraper](ATCOGasScraper.md) (3 shared connections)

## Source Files

- `scrapers/base.py`
- `scrapers/utilities/atco_gas.py`
- `scrapers/utilities/enbridge_gas.py`
- `scrapers/utilities/fortisalberta.py`
- `scrapers/utilities/nl_hydro.py`
- `scrapers/utilities/nova_scotia_power.py`
- `scrapers/utilities/penticton.py`
- `scrapers/utilities/yukon_electrical.py`
- `scrapers/utilities/yukon_energy.py`

## Audit Trail

- EXTRACTED: 284 (95%)
- INFERRED: 14 (5%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*