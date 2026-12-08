# extract_effective_date

> 34 nodes

## Key Concepts

- **extract_effective_date()** (26 connections) — `scrapers/utils/parsing.py`
- **.now_iso()** (19 connections) — `scrapers/base.py`
- **._try_live_scrape()** (17 connections) — `scrapers/utilities/saskpower.py`
- **SaskPowerScraper** (16 connections) — `scrapers/utilities/saskpower.py`
- **._parse_business_tariff()** (10 connections) — `scrapers/utilities/bc_hydro.py`
- **._parse_residential_schedules()** (9 connections) — `scrapers/utilities/saskpower.py`
- **._parse_transformation()** (9 connections) — `scrapers/utilities/saskpower.py`
- **._parse_residential_pdf()** (8 connections) — `scrapers/utilities/saskpower.py`
- **._parse_farm_rates()** (8 connections) — `scrapers/utilities/saskpower.py`
- **._parse_supplied_services()** (8 connections) — `scrapers/utilities/saskpower.py`
- **._parse_ratebook()** (7 connections) — `scrapers/utilities/newfoundland_power.py`
- **._parse_standard_charges()** (6 connections) — `scrapers/utilities/bc_hydro.py`
- **._column_values()** (6 connections) — `scrapers/utilities/saskpower.py`
- **.scrape()** (6 connections) — `scrapers/utilities/saskpower.py`
- **._seed_data()** (6 connections) — `scrapers/utilities/saskpower.py`
- **._parse_components()** (5 connections) — `scrapers/utilities/newfoundland_power.py`
- **add()** (3 connections) — `scrapers/utilities/bc_hydro.py`
- **._rate_section()** (3 connections) — `scrapers/utilities/newfoundland_power.py`
- **._slice()** (3 connections) — `scrapers/utilities/newfoundland_power.py`
- **schedule()** (2 connections) — `scrapers/utilities/bc_hydro.py`
- **schedule()** (2 connections) — `scrapers/utilities/bc_hydro.py`
- **section()** (2 connections) — `scrapers/utilities/bc_hydro.py`
- **amount()** (1 connections) — `scrapers/utilities/bc_hydro.py`
- **Current UTC time as ISO-8601 string.** (1 connections) — `scrapers/base.py`
- **Build a TariffRecord for each core rate class found in the RateBook text.** (1 connections) — `scrapers/utilities/newfoundland_power.py`
- *... and 9 more nodes in this community*

## Relationships

- [TariffRecord](TariffRecord.md) (21 shared connections)
- [BaseScraper](BaseScraper.md) (15 shared connections)
- [NovaScotiaPowerScraper](NovaScotiaPowerScraper.md) (13 shared connections)
- [DocumentPage](DocumentPage.md) (11 shared connections)
- [YukonEnergyScraper](YukonEnergyScraper.md) (5 shared connections)
- [._try_live_scrape](_try_live_scrape.md) (4 shared connections)
- [.fetch_page](fetch_page.md) (4 shared connections)
- [.__init__](__init__.md) (1 shared connections)
- [ENMAXPowerScraper](ENMAXPowerScraper.md) (1 shared connections)
- [ntpc.py](ntpc.py.md) (1 shared connections)
- [re](re.md) (1 shared connections)

## Source Files

- `scrapers/base.py`
- `scrapers/utilities/bc_hydro.py`
- `scrapers/utilities/newfoundland_power.py`
- `scrapers/utilities/saskpower.py`
- `scrapers/utils/parsing.py`

## Audit Trail

- EXTRACTED: 132 (98%)
- INFERRED: 3 (2%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*