# BCHydroScraper

> 62 nodes

## Key Concepts

- **TariffRecord** (423 connections) — `scrapers/base.py`
- **BCHydroScraper** (25 connections) — `scrapers/utilities/bc_hydro.py`
- **._try_live_scrape()** (19 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_business_tariff()** (10 connections) — `scrapers/utilities/bc_hydro.py`
- **TorontoHydroScraper** (9 connections) — `scrapers/utilities/toronto_hydro.py`
- **._numbered_section()** (9 connections) — `scrapers/utilities/bc_hydro.py`
- **.scrape()** (8 connections) — `scrapers/utilities/fortisbc_electric.py`
- **._seed_data()** (8 connections) — `scrapers/utilities/nb_power.py`
- **._parse_freshet_energy()** (7 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_net_metering_tariff()** (7 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_residential_options()** (7 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_residential_tariff()** (7 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_transmission_pilots()** (7 connections) — `scrapers/utilities/bc_hydro.py`
- **._tariff_document()** (7 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_standard_charges()** (6 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_business()** (6 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_community_generation_tariff()** (6 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_self_generation_tariff()** (6 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_transmission_tariff()** (6 connections) — `scrapers/utilities/bc_hydro.py`
- **.scrape()** (6 connections) — `scrapers/utilities/bc_hydro.py`
- **._seed_data()** (6 connections) — `scrapers/utilities/bc_hydro.py`
- **.scrape()** (6 connections) — `scrapers/utilities/nb_power.py`
- **._seed_data_gs1()** (5 connections) — `scrapers/utilities/nb_power.py`
- **._seed_data_residential()** (5 connections) — `scrapers/utilities/nb_power.py`
- **._seed_data_small_industrial()** (5 connections) — `scrapers/utilities/nb_power.py`
- *... and 37 more nodes in this community*

## Relationships

- [._try_live_scrape](_try_live_scrape.md) (56 shared connections)
- [DocumentPage](DocumentPage.md) (51 shared connections)
- [.fetch_page](fetch_page.md) (44 shared connections)
- [BaseScraper](BaseScraper.md) (44 shared connections)
- [NovaScotiaPowerScraper](NovaScotiaPowerScraper.md) (24 shared connections)
- [NBPowerScraper](NBPowerScraper.md) (21 shared connections)
- [.__init__](__init__.md) (13 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (13 shared connections)
- [.now_iso](now_iso.md) (13 shared connections)
- [EnbridgeGasScraper](EnbridgeGasScraper.md) (12 shared connections)
- [FortisBCEnergyScraper](FortisBCEnergyScraper.md) (11 shared connections)
- [YukonEnergyScraper](YukonEnergyScraper.md) (11 shared connections)

## Source Files

- `scrapers/base.py`
- `scrapers/utilities/bc_hydro.py`
- `scrapers/utilities/enbridge_gas.py`
- `scrapers/utilities/energir.py`
- `scrapers/utilities/fortisalberta.py`
- `scrapers/utilities/fortisbc_electric.py`
- `scrapers/utilities/nb_power.py`
- `scrapers/utilities/toronto_hydro.py`

## Audit Trail

- EXTRACTED: 503 (86%)
- INFERRED: 81 (14%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*