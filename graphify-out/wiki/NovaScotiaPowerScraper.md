# NovaScotiaPowerScraper

> 126 nodes

## Key Concepts

- **TariffRecord** (423 connections) — `scrapers/base.py`
- **.mark_fallback()** (44 connections) — `scrapers/base.py`
- **NovaScotiaPowerScraper** (40 connections) — `scrapers/utilities/nova_scotia_power.py`
- **ManitobaHydroScraper** (15 connections) — `scrapers/utilities/manitoba_hydro.py`
- **._try_live_scrape()** (15 connections) — `scrapers/utilities/manitoba_hydro.py`
- **._parse_industrial_tariff()** (11 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._order_context()** (11 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._parse_residential_tariffs()** (11 connections) — `scrapers/utilities/nova_scotia_power.py`
- **AESOScraper** (10 connections) — `scrapers/utilities/aeso.py`
- **._parse_business_tariff()** (10 connections) — `scrapers/utilities/nova_scotia_power.py`
- **EPCORGasScraper** (9 connections) — `scrapers/utilities/epcor_gas.py`
- **TorontoHydroScraper** (9 connections) — `scrapers/utilities/toronto_hydro.py`
- **._parse_business_pilot()** (9 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._parse_lubd()** (9 connections) — `scrapers/utilities/manitoba_hydro.py`
- **._business_rider_components()** (9 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._continuous_pages()** (9 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._seed_data()** (9 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._try_live_commercial()** (9 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._try_live_scrape()** (9 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._parse_rtp_tariff()** (8 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._parse_business_pilot_tariffs()** (8 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._parse_business_tariffs()** (8 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._parse_industrial_tariffs()** (8 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._parse_rtp_tariffs()** (8 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._parse_community_solar_rider()** (7 connections) — `scrapers/utilities/nova_scotia_power.py`
- *... and 101 more nodes in this community*

## Relationships

- [RateComponent](RateComponent.md) (122 shared connections)
- [re](re.md) (71 shared connections)
- [extract_pdf_pages](extract_pdf_pages.md) (62 shared connections)
- [fortisbc_electric.py](fortisbc_electric.py.md) (21 shared connections)
- [NBPowerScraper](NBPowerScraper.md) (20 shared connections)
- [.__init__](__init__.md) (17 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (16 shared connections)
- [maritime_electric.py](maritime_electric.py.md) (14 shared connections)
- [.parse_pages](parse_pages.md) (14 shared connections)
- [YukonEnergyScraper](YukonEnergyScraper.md) (14 shared connections)
- [epcor_energy_alberta.py](epcor_energy_alberta.py.md) (13 shared connections)
- [EnbridgeGasScraper](EnbridgeGasScraper.md) (12 shared connections)

## Source Files

- `scrapers/base.py`
- `scrapers/utilities/aeso.py`
- `scrapers/utilities/enbridge_gas.py`
- `scrapers/utilities/energir.py`
- `scrapers/utilities/epcor_gas.py`
- `scrapers/utilities/heritage_gas.py`
- `scrapers/utilities/hydro_quebec.py`
- `scrapers/utilities/manitoba_hydro.py`
- `scrapers/utilities/newfoundland_power.py`
- `scrapers/utilities/nova_scotia_power.py`
- `scrapers/utilities/ontario_ldc.py`
- `scrapers/utilities/saskenergy.py`
- `scrapers/utilities/toronto_hydro.py`

## Audit Trail

- EXTRACTED: 682 (89%)
- INFERRED: 84 (11%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*