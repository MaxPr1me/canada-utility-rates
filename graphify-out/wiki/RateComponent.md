# RateComponent

> 115 nodes

## Key Concepts

- **RateComponent** (288 connections) — `scrapers/base.py`
- **extract_effective_date()** (26 connections) — `scrapers/utils/parsing.py`
- **BCHydroScraper** (25 connections) — `scrapers/utilities/bc_hydro.py`
- **._try_live_scrape()** (25 connections) — `scrapers/utilities/hydro_quebec.py`
- **HydroQuebecScraper** (22 connections) — `scrapers/utilities/hydro_quebec.py`
- **.now_iso()** (19 connections) — `scrapers/base.py`
- **._try_live_scrape()** (19 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_building_extras()** (19 connections) — `scrapers/utilities/hydro_quebec.py`
- **._try_live_scrape()** (17 connections) — `scrapers/utilities/saskpower.py`
- **SaskPowerScraper** (16 connections) — `scrapers/utilities/saskpower.py`
- **._parse_optional_domestic_rates()** (12 connections) — `scrapers/utilities/hydro_quebec.py`
- **parse_rates()** (12 connections) — `scrapers/utilities/nelson_hydro.py`
- **._parse_large_power_rates()** (11 connections) — `scrapers/utilities/hydro_quebec.py`
- **._order_context()** (11 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._parse_business_tariff()** (10 connections) — `scrapers/utilities/bc_hydro.py`
- **parse_appendix()** (10 connections) — `scrapers/utilities/penticton.py`
- **._numbered_section()** (9 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_residential_schedules()** (9 connections) — `scrapers/utilities/saskpower.py`
- **._parse_transformation()** (9 connections) — `scrapers/utilities/saskpower.py`
- **._parse_residential_pdf()** (8 connections) — `scrapers/utilities/saskpower.py`
- **._parse_farm_rates()** (8 connections) — `scrapers/utilities/saskpower.py`
- **._parse_supplied_services()** (8 connections) — `scrapers/utilities/saskpower.py`
- **._parse_freshet_energy()** (7 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_net_metering_tariff()** (7 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_residential_options()** (7 connections) — `scrapers/utilities/bc_hydro.py`
- *... and 90 more nodes in this community*

## Relationships

- [NBPowerScraper](NBPowerScraper.md) (82 shared connections)
- [re](re.md) (75 shared connections)
- [DocumentPage](DocumentPage.md) (68 shared connections)
- [.fetch_page](fetch_page.md) (25 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (14 shared connections)
- [FortisBCEnergyScraper](FortisBCEnergyScraper.md) (12 shared connections)
- [epcor_energy_alberta.py](epcor_energy_alberta.py.md) (10 shared connections)
- [fortisalberta.py](fortisalberta.py.md) (9 shared connections)
- [fortisbc_electric.py](fortisbc_electric.py.md) (8 shared connections)
- [ntpc.py](ntpc.py.md) (8 shared connections)
- [.__init__](__init__.md) (7 shared connections)
- [EnbridgeGasScraper](EnbridgeGasScraper.md) (6 shared connections)

## Source Files

- `scrapers/base.py`
- `scrapers/utilities/bc_hydro.py`
- `scrapers/utilities/hydro_quebec.py`
- `scrapers/utilities/nelson_hydro.py`
- `scrapers/utilities/nova_scotia_power.py`
- `scrapers/utilities/ontario_ldc.py`
- `scrapers/utilities/penticton.py`
- `scrapers/utilities/saskpower.py`
- `scrapers/utils/parsing.py`

## Audit Trail

- EXTRACTED: 565 (91%)
- INFERRED: 58 (9%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*