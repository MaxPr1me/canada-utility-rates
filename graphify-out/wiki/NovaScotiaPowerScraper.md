# NovaScotiaPowerScraper

> 89 nodes

## Key Concepts

- **TariffRecord** (425 connections) — `scrapers/base.py`
- **NovaScotiaPowerScraper** (40 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._parse_industrial_tariff()** (11 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._order_context()** (11 connections) — `scrapers/utilities/nova_scotia_power.py`
- **AESOScraper** (10 connections) — `scrapers/utilities/aeso.py`
- **._parse_business_tariff()** (10 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._parse_business_pilot()** (9 connections) — `scrapers/utilities/nova_scotia_power.py`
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
- **._try_live_residential()** (8 connections) — `scrapers/utilities/nova_scotia_power.py`
- **.scrape()** (8 connections) — `scrapers/utilities/ontario_ldc.py`
- **._parse_community_solar_rider()** (7 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._parse_murb_tariff()** (7 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._parse_solar_garden_rider()** (7 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._footer_effective_date()** (7 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._murb_rider_components()** (7 connections) — `scrapers/utilities/nova_scotia_power.py`
- **._rtp_rider_components()** (7 connections) — `scrapers/utilities/nova_scotia_power.py`
- *... and 64 more nodes in this community*

## Relationships

- [RateComponent](RateComponent.md) (57 shared connections)
- [extract_pdf_pages](extract_pdf_pages.md) (49 shared connections)
- [DocumentPage](DocumentPage.md) (37 shared connections)
- [BaseScraper](BaseScraper.md) (36 shared connections)
- [.mark_fallback](mark_fallback.md) (26 shared connections)
- [NBPowerScraper](NBPowerScraper.md) (25 shared connections)
- [fortisbc_electric.py](fortisbc_electric.py.md) (17 shared connections)
- [.__init__](__init__.md) (16 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (13 shared connections)
- [EnbridgeGasScraper](EnbridgeGasScraper.md) (12 shared connections)
- [MaritimeElectricScraper](MaritimeElectricScraper.md) (11 shared connections)
- [ManitobaHydroScraper](ManitobaHydroScraper.md) (11 shared connections)

## Source Files

- `scrapers/base.py`
- `scrapers/utilities/aeso.py`
- `scrapers/utilities/enbridge_gas.py`
- `scrapers/utilities/energir.py`
- `scrapers/utilities/fortisbc_energy.py`
- `scrapers/utilities/heritage_gas.py`
- `scrapers/utilities/liberty_gas_nb.py`
- `scrapers/utilities/nova_scotia_power.py`
- `scrapers/utilities/ontario_ldc.py`

## Audit Trail

- EXTRACTED: 573 (87%)
- INFERRED: 82 (13%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*