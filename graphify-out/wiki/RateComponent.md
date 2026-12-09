# RateComponent

> 87 nodes

## Key Concepts

- **RateComponent** (288 connections) — `scrapers/base.py`
- **.mark_fallback()** (44 connections) — `scrapers/base.py`
- **extract_effective_date()** (26 connections) — `scrapers/utils/parsing.py`
- **._try_live_scrape()** (25 connections) — `scrapers/utilities/hydro_quebec.py`
- **HydroQuebecScraper** (22 connections) — `scrapers/utilities/hydro_quebec.py`
- **.now_iso()** (19 connections) — `scrapers/base.py`
- **._parse_building_extras()** (19 connections) — `scrapers/utilities/hydro_quebec.py`
- **._try_live_scrape()** (17 connections) — `scrapers/utilities/saskpower.py`
- **SaskPowerScraper** (16 connections) — `scrapers/utilities/saskpower.py`
- **._parse_optional_domestic_rates()** (12 connections) — `scrapers/utilities/hydro_quebec.py`
- **._parse_large_power_rates()** (11 connections) — `scrapers/utilities/hydro_quebec.py`
- **._order_context()** (11 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._parse_residential_tariffs()** (11 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._parse_business_tariff()** (10 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_residential_schedules()** (9 connections) — `scrapers/utilities/saskpower.py`
- **._parse_transformation()** (9 connections) — `scrapers/utilities/saskpower.py`
- **._parse_residential_pdf()** (8 connections) — `scrapers/utilities/saskpower.py`
- **._parse_farm_rates()** (8 connections) — `scrapers/utilities/saskpower.py`
- **._parse_supplied_services()** (8 connections) — `scrapers/utilities/saskpower.py`
- **._parse_net_metering_tariff()** (7 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_dr_commitment()** (7 connections) — `scrapers/utilities/hydro_quebec.py`
- **._run_section()** (7 connections) — `scrapers/utilities/hydro_quebec.py`
- **._parse_standard_charges()** (6 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_domestic_rates()** (6 connections) — `scrapers/utilities/hydro_quebec.py`
- **._parse_dr_leeway()** (6 connections) — `scrapers/utilities/hydro_quebec.py`
- *... and 62 more nodes in this community*

## Relationships

- [TariffRecord](TariffRecord.md) (73 shared connections)
- [DocumentPage](DocumentPage.md) (59 shared connections)
- [re](re.md) (54 shared connections)
- [.fetch_page](fetch_page.md) (25 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (16 shared connections)
- [FortisBCEnergyScraper](FortisBCEnergyScraper.md) (14 shared connections)
- [fortisalberta.py](fortisalberta.py.md) (12 shared connections)
- [NBPowerScraper](NBPowerScraper.md) (11 shared connections)
- [.__init__](__init__.md) (9 shared connections)
- [SaskEnergyScraper](SaskEnergyScraper.md) (9 shared connections)
- [ManitobaHydroScraper](ManitobaHydroScraper.md) (9 shared connections)
- [maritime_electric.py](maritime_electric.py.md) (9 shared connections)

## Source Files

- `scrapers/base.py`
- `scrapers/utilities/bc_hydro.py`
- `scrapers/utilities/hydro_quebec.py`
- `scrapers/utilities/nova_scotia_power.py`
- `scrapers/utilities/ontario_ldc.py`
- `scrapers/utilities/saskpower.py`
- `scrapers/utils/parsing.py`

## Audit Trail

- EXTRACTED: 519 (91%)
- INFERRED: 52 (9%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*