# extract_effective_date

> 70 nodes

## Key Concepts

- **RateComponent** (288 connections) — `scrapers/base.py`
- **extract_effective_date()** (26 connections) — `scrapers/utils/parsing.py`
- **BCHydroScraper** (25 connections) — `scrapers/utilities/bc_hydro.py`
- **.now_iso()** (19 connections) — `scrapers/base.py`
- **._try_live_scrape()** (19 connections) — `scrapers/utilities/bc_hydro.py`
- **._try_live_scrape()** (17 connections) — `scrapers/utilities/saskpower.py`
- **SaskPowerScraper** (16 connections) — `scrapers/utilities/saskpower.py`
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
- **._parse_residential_tariff()** (7 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_transmission_pilots()** (7 connections) — `scrapers/utilities/bc_hydro.py`
- **._tariff_document()** (7 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_standard_charges()** (6 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_business()** (6 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_community_generation_tariff()** (6 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_self_generation_tariff()** (6 connections) — `scrapers/utilities/bc_hydro.py`
- *... and 45 more nodes in this community*

## Relationships

- [DocumentPage](DocumentPage.md) (87 shared connections)
- [BaseScraper](BaseScraper.md) (47 shared connections)
- [.mark_fallback](mark_fallback.md) (27 shared connections)
- [re](re.md) (18 shared connections)
- [extract_pdf_pages](extract_pdf_pages.md) (17 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (14 shared connections)
- [FortisBCEnergyScraper](FortisBCEnergyScraper.md) (13 shared connections)
- [fortisalberta.py](fortisalberta.py.md) (9 shared connections)
- [YukonEnergyScraper](YukonEnergyScraper.md) (9 shared connections)
- [.__init__](__init__.md) (8 shared connections)
- [epcor_energy_alberta.py](epcor_energy_alberta.py.md) (8 shared connections)
- [fortisbc_electric.py](fortisbc_electric.py.md) (8 shared connections)

## Source Files

- `scrapers/base.py`
- `scrapers/utilities/bc_hydro.py`
- `scrapers/utilities/fortisbc_energy.py`
- `scrapers/utilities/grand_forks.py`
- `scrapers/utilities/nova_scotia_power.py`
- `scrapers/utilities/penticton.py`
- `scrapers/utilities/saint_john_energy.py`
- `scrapers/utilities/saskpower.py`
- `scrapers/utils/parsing.py`

## Audit Trail

- EXTRACTED: 449 (89%)
- INFERRED: 54 (11%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*