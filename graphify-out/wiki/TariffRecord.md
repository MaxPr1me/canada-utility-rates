# TariffRecord

> 137 nodes

## Key Concepts

- **TariffRecord** (423 connections) — `scrapers/base.py`
- **RateComponent** (288 connections) — `scrapers/base.py`
- **.mark_fallback()** (44 connections) — `scrapers/base.py`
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
- **._parse_large_power_rates()** (11 connections) — `scrapers/utilities/hydro_quebec.py`
- **._parse_business_tariff()** (10 connections) — `scrapers/utilities/bc_hydro.py`
- **EPCORGasScraper** (9 connections) — `scrapers/utilities/epcor_gas.py`
- **TorontoHydroScraper** (9 connections) — `scrapers/utilities/toronto_hydro.py`
- **._numbered_section()** (9 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_residential_schedules()** (9 connections) — `scrapers/utilities/saskpower.py`
- **._parse_transformation()** (9 connections) — `scrapers/utilities/saskpower.py`
- **._parse_residential_pdf()** (8 connections) — `scrapers/utilities/saskpower.py`
- **._parse_farm_rates()** (8 connections) — `scrapers/utilities/saskpower.py`
- **._parse_supplied_services()** (8 connections) — `scrapers/utilities/saskpower.py`
- **._parse_freshet_energy()** (7 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_net_metering_tariff()** (7 connections) — `scrapers/utilities/bc_hydro.py`
- *... and 112 more nodes in this community*

## Relationships

- [BaseScraper](BaseScraper.md) (100 shared connections)
- [NovaScotiaPowerScraper](NovaScotiaPowerScraper.md) (75 shared connections)
- [DocumentPage](DocumentPage.md) (53 shared connections)
- [.fetch_page](fetch_page.md) (33 shared connections)
- [maritime_electric.py](maritime_electric.py.md) (28 shared connections)
- [NBPowerScraper](NBPowerScraper.md) (28 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (27 shared connections)
- [FortisBCEnergyScraper](FortisBCEnergyScraper.md) (25 shared connections)
- [YukonEnergyScraper](YukonEnergyScraper.md) (24 shared connections)
- [.__init__](__init__.md) (19 shared connections)
- [ManitobaHydroScraper](ManitobaHydroScraper.md) (19 shared connections)
- [EnbridgeGasScraper](EnbridgeGasScraper.md) (18 shared connections)

## Source Files

- `scrapers/base.py`
- `scrapers/utilities/bc_hydro.py`
- `scrapers/utilities/enbridge_gas.py`
- `scrapers/utilities/energir.py`
- `scrapers/utilities/epcor_gas.py`
- `scrapers/utilities/heritage_gas.py`
- `scrapers/utilities/hydro_quebec.py`
- `scrapers/utilities/nl_hydro.py`
- `scrapers/utilities/nova_scotia_power.py`
- `scrapers/utilities/ontario_ldc.py`
- `scrapers/utilities/saskpower.py`
- `scrapers/utilities/toronto_hydro.py`
- `scrapers/utils/parsing.py`

## Audit Trail

- EXTRACTED: 932 (88%)
- INFERRED: 128 (12%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*