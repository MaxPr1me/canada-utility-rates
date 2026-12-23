# parse_html

> 128 nodes

## Key Concepts

- **parse_html()** (101 connections) — `scrapers/utils/parsing.py`
- **extract_pdf_pages()** (69 connections) — `scrapers/utils/parsing.py`
- **.fetch_page()** (50 connections) — `scrapers/base.py`
- **.mark_live_parsed()** (49 connections) — `scrapers/base.py`
- **.fetch_bytes()** (44 connections) — `scrapers/base.py`
- **._try_live_scrape()** (25 connections) — `scrapers/utilities/hydro_quebec.py`
- **find_pdf_links()** (20 connections) — `scrapers/utils/parsing.py`
- **._try_live_scrape()** (17 connections) — `scrapers/utilities/saskpower.py`
- **._try_live_scrape()** (15 connections) — `scrapers/utilities/manitoba_hydro.py`
- **._parse_residential_pdfs()** (15 connections) — `scrapers/utilities/yukon_energy.py`
- **._try_live_scrape()** (14 connections) — `scrapers/utilities/maritime_electric.py`
- **._try_live_scrape()** (14 connections) — `scrapers/utilities/newfoundland_power.py`
- **._try_live_scrape()** (13 connections) — `scrapers/utilities/fortisbc_energy.py`
- **detect_js_rendered()** (13 connections) — `scrapers/utils/parsing.py`
- **._try_live_scrape()** (12 connections) — `scrapers/utilities/grand_forks.py`
- **.live_records()** (12 connections) — `scrapers/utilities/yukon_energy.py`
- **._try_live_scrape()** (11 connections) — `scrapers/utilities/enbridge_gas.py`
- **._try_live_scrape()** (11 connections) — `scrapers/utilities/energir.py`
- **.fetch_rendered_page()** (10 connections) — `scrapers/base.py`
- **.verify_official_records()** (10 connections) — `scrapers/base.py`
- **._try_live_scrape()** (10 connections) — `scrapers/utilities/enmax_power.py`
- **_norm()** (10 connections) — `scrapers/utilities/epcor_gas_ontario.py`
- **._try_live_scrape()** (10 connections) — `scrapers/utilities/heritage_gas.py`
- **._try_live_scrape()** (10 connections) — `scrapers/utilities/medicine_hat.py`
- **._try_live_scrape()** (10 connections) — `scrapers/utilities/penticton.py`
- *... and 103 more nodes in this community*

## Relationships

- [TariffRecord](TariffRecord.md) (97 shared connections)
- [BaseScraper](BaseScraper.md) (95 shared connections)
- [extract_effective_date](extract_effective_date.md) (25 shared connections)
- [enmax_power.py](enmax_power.py.md) (23 shared connections)
- [epcor_energy_alberta.py](epcor_energy_alberta.py.md) (17 shared connections)
- [EPCOROntarioGasScraper](EPCOROntarioGasScraper.md) (16 shared connections)
- [nl_hydro.py](nl_hydro.py.md) (13 shared connections)
- [._try_live_scrape](_try_live_scrape.md) (11 shared connections)
- [maritime_electric.py](maritime_electric.py.md) (11 shared connections)
- [parse_html](parse_html.md) (10 shared connections)
- [ATCOGasScraper](ATCOGasScraper.md) (9 shared connections)
- [lethbridge.py](lethbridge.py.md) (9 shared connections)

## Source Files

- `scrapers/base.py`
- `scrapers/utilities/atco_electric.py`
- `scrapers/utilities/atco_gas.py`
- `scrapers/utilities/enbridge_gas.py`
- `scrapers/utilities/energir.py`
- `scrapers/utilities/enmax_power.py`
- `scrapers/utilities/epcor_gas_ontario.py`
- `scrapers/utilities/fortisbc_energy.py`
- `scrapers/utilities/grand_forks.py`
- `scrapers/utilities/heritage_gas.py`
- `scrapers/utilities/hydro_quebec.py`
- `scrapers/utilities/liberty_gas_nb.py`
- `scrapers/utilities/manitoba_hydro.py`
- `scrapers/utilities/maritime_electric.py`
- `scrapers/utilities/medicine_hat.py`
- `scrapers/utilities/nelson_hydro.py`
- `scrapers/utilities/new_westminster.py`
- `scrapers/utilities/newfoundland_power.py`
- `scrapers/utilities/nova_scotia_power.py`
- `scrapers/utilities/penticton.py`

## Audit Trail

- EXTRACTED: 671 (99%)
- INFERRED: 6 (1%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*