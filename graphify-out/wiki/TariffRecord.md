# TariffRecord

> 106 nodes

## Key Concepts

- **TariffRecord** (425 connections) — `scrapers/base.py`
- **NBPowerScraper** (24 connections) — `scrapers/utilities/nb_power.py`
- **._try_live_scrape()** (19 connections) — `scrapers/utilities/nb_power.py`
- **._try_live_scrape()** (12 connections) — `scrapers/utilities/aeso.py`
- **_clean()** (11 connections) — `scrapers/utilities/nb_power.py`
- **AESOScraper** (10 connections) — `scrapers/utilities/aeso.py`
- **DirectEnergyRegulatedScraper** (10 connections) — `scrapers/utilities/direct_energy_regulated.py`
- **._parse_small_industrial()** (10 connections) — `scrapers/utilities/nb_power.py`
- **EPCORGasScraper** (9 connections) — `scrapers/utilities/epcor_gas.py`
- **TorontoHydroScraper** (9 connections) — `scrapers/utilities/toronto_hydro.py`
- **._try_live_scrape()** (9 connections) — `scrapers/utilities/nelson_hydro.py`
- **_component()** (8 connections) — `scrapers/utilities/nb_power.py`
- **._parse_gs1()** (8 connections) — `scrapers/utilities/nb_power.py`
- **._try_live_scrape()** (8 connections) — `scrapers/utilities/direct_energy_regulated.py`
- **._try_live_scrape()** (8 connections) — `scrapers/utilities/liberty_gas_nb.py`
- **._seed_data()** (8 connections) — `scrapers/utilities/nb_power.py`
- **.scrape()** (8 connections) — `scrapers/utilities/ontario_ldc.py`
- **clean_currency()** (8 connections) — `scrapers/utils/parsing.py`
- **NelsonHydroScraper** (7 connections) — `scrapers/utilities/nelson_hydro.py`
- **._parse_residential()** (7 connections) — `scrapers/utilities/nb_power.py`
- **_cents_total()** (7 connections) — `scrapers/utilities/nb_power.py`
- **extract_tables()** (7 connections) — `scrapers/utils/parsing.py`
- **._parse_fast_charging()** (6 connections) — `scrapers/utilities/nb_power.py`
- **._parse_large_industrial()** (6 connections) — `scrapers/utilities/nb_power.py`
- **._parse_recreational_lighting()** (6 connections) — `scrapers/utilities/nb_power.py`
- *... and 81 more nodes in this community*

## Relationships

- [RateComponent](RateComponent.md) (81 shared connections)
- [BaseScraper](BaseScraper.md) (78 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (27 shared connections)
- [.mark_live_parsed](mark_live_parsed.md) (26 shared connections)
- [DocumentPage](DocumentPage.md) (26 shared connections)
- [.__init__](__init__.md) (21 shared connections)
- [.fetch_page](fetch_page.md) (21 shared connections)
- [fortisbc_electric.py](fortisbc_electric.py.md) (17 shared connections)
- [.parse_pages](parse_pages.md) (14 shared connections)
- [NewfoundlandPowerScraper](NewfoundlandPowerScraper.md) (13 shared connections)
- [epcor_energy_alberta.py](epcor_energy_alberta.py.md) (11 shared connections)
- [EnbridgeGasScraper](EnbridgeGasScraper.md) (11 shared connections)

## Source Files

- `scrapers/base.py`
- `scrapers/utilities/aeso.py`
- `scrapers/utilities/centra_gas.py`
- `scrapers/utilities/direct_energy_regulated.py`
- `scrapers/utilities/enbridge_gas.py`
- `scrapers/utilities/energir.py`
- `scrapers/utilities/epcor_distribution.py`
- `scrapers/utilities/epcor_gas.py`
- `scrapers/utilities/fortisbc_energy.py`
- `scrapers/utilities/liberty_gas_nb.py`
- `scrapers/utilities/nb_power.py`
- `scrapers/utilities/nelson_hydro.py`
- `scrapers/utilities/ontario_ldc.py`
- `scrapers/utilities/toronto_hydro.py`
- `scrapers/utils/parsing.py`

## Audit Trail

- EXTRACTED: 617 (88%)
- INFERRED: 84 (12%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*