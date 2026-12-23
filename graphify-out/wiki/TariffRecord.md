# TariffRecord

> 240 nodes

## Key Concepts

- **TariffRecord** (425 connections) — `scrapers/base.py`
- **.fetch_page()** (50 connections) — `scrapers/base.py`
- **.mark_live_parsed()** (49 connections) — `scrapers/base.py`
- **.fetch_bytes()** (44 connections) — `scrapers/base.py`
- **.mark_fallback()** (44 connections) — `scrapers/base.py`
- **._try_live_scrape()** (25 connections) — `scrapers/utilities/hydro_quebec.py`
- **ATCOGasScraper** (23 connections) — `scrapers/utilities/atco_gas.py`
- **HydroQuebecScraper** (22 connections) — `scrapers/utilities/hydro_quebec.py`
- **SaskEnergyScraper** (20 connections) — `scrapers/utilities/saskenergy.py`
- **YukonEnergyScraper** (20 connections) — `scrapers/utilities/yukon_energy.py`
- **change_detection.py** (18 connections) — `scrapers/utils/change_detection.py`
- **ManitobaHydroScraper** (15 connections) — `scrapers/utilities/manitoba_hydro.py`
- **._try_live_scrape()** (15 connections) — `scrapers/utilities/manitoba_hydro.py`
- **._parse_residential_pdfs()** (15 connections) — `scrapers/utilities/yukon_energy.py`
- **compare_to_seed()** (14 connections) — `scrapers/utils/change_detection.py`
- **ATCOElectricScraper** (13 connections) — `scrapers/utilities/atco_electric.py`
- **._try_live_scrape()** (13 connections) — `scrapers/utilities/fortisbc_energy.py`
- **._parse_optional_domestic_rates()** (12 connections) — `scrapers/utilities/hydro_quebec.py`
- **.live_records()** (12 connections) — `scrapers/utilities/yukon_energy.py`
- **FortisAlbertaScraper** (11 connections) — `scrapers/utilities/fortisalberta.py`
- **._try_live_scrape()** (11 connections) — `scrapers/utilities/centra_gas.py`
- **._try_live_scrape()** (11 connections) — `scrapers/utilities/enbridge_gas.py`
- **._try_live_scrape()** (11 connections) — `scrapers/utilities/energir.py`
- **._parse_large_power_rates()** (11 connections) — `scrapers/utilities/hydro_quebec.py`
- **._parse_commercial()** (11 connections) — `scrapers/utilities/manitoba_hydro.py`
- *... and 215 more nodes in this community*

## Relationships

- [BaseScraper](BaseScraper.md) (134 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (82 shared connections)
- [DocumentPage](DocumentPage.md) (69 shared connections)
- [extract_effective_date](extract_effective_date.md) (46 shared connections)
- [re](re.md) (39 shared connections)
- [.__init__](__init__.md) (32 shared connections)
- [NBPowerScraper](NBPowerScraper.md) (26 shared connections)
- [epcor_energy_alberta.py](epcor_energy_alberta.py.md) (24 shared connections)
- [fortisbc_electric.py](fortisbc_electric.py.md) (23 shared connections)
- [maritime_electric.py](maritime_electric.py.md) (22 shared connections)
- [.parse_pages](parse_pages.md) (21 shared connections)
- [ATCOGasScraper](ATCOGasScraper.md) (16 shared connections)

## Source Files

- `scrapers/base.py`
- `scrapers/utilities/aeso.py`
- `scrapers/utilities/atco_electric.py`
- `scrapers/utilities/atco_gas.py`
- `scrapers/utilities/centra_gas.py`
- `scrapers/utilities/enbridge_gas.py`
- `scrapers/utilities/energir.py`
- `scrapers/utilities/enmax_power.py`
- `scrapers/utilities/epcor_distribution.py`
- `scrapers/utilities/fortisalberta.py`
- `scrapers/utilities/fortisbc_electric.py`
- `scrapers/utilities/fortisbc_energy.py`
- `scrapers/utilities/heritage_gas.py`
- `scrapers/utilities/hydro_quebec.py`
- `scrapers/utilities/liberty_gas_nb.py`
- `scrapers/utilities/manitoba_hydro.py`
- `scrapers/utilities/maritime_electric.py`
- `scrapers/utilities/nelson_hydro.py`
- `scrapers/utilities/nl_hydro.py`
- `scrapers/utilities/nova_scotia_power.py`

## Audit Trail

- EXTRACTED: 1102 (92%)
- INFERRED: 98 (8%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*