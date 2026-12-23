# parse_tariff_pages

> 26 nodes

## Key Concepts

- **parse_tariff_pages()** (22 connections) — `scrapers/utils/oeb_tariff.py`
- **TariffSheet** (11 connections) — `scrapers/utils/oeb_tariff.py`
- **_cover_case_number()** (8 connections) — `scrapers/utils/oeb_tariff.py`
- **parse_tariff_zones()** (8 connections) — `scrapers/utils/oeb_tariff.py`
- **_split_page()** (8 connections) — `scrapers/utils/oeb_tariff.py`
- **_approved_copies()** (7 connections) — `scrapers/utils/oeb_tariff.py`
- **_dedupe_classifications()** (6 connections) — `scrapers/utils/oeb_tariff.py`
- **numbering_gap()** (5 connections) — `scrapers/utils/oeb_tariff.py`
- **_iso()** (4 connections) — `scrapers/utils/oeb_tariff.py`
- **_today_iso()** (4 connections) — `scrapers/utils/oeb_tariff.py`
- **date** (4 connections)
- **flush_allowance()** (3 connections) — `scrapers/utils/oeb_tariff.py`
- **start_class()** (3 connections) — `scrapers/utils/oeb_tariff.py`
- **_split_footnotes()** (3 connections) — `scrapers/utils/oeb_tariff.py`
- **_complete_run()** (2 connections) — `scrapers/utils/oeb_tariff.py`
- **proposed()** (1 connections) — `scrapers/utils/oeb_tariff.py`
- **single()** (1 connections) — `scrapers/utils/oeb_tariff.py`
- **start_charges()** (1 connections) — `scrapers/utils/oeb_tariff.py`
- **Parse every rate zone in a (possibly multi-zone) tariff document.** (1 connections) — `scrapers/utils/oeb_tariff.py`
- **Why the tariff pages read are not one complete "Page 1 of N" to "Page N of N"…** (1 connections) — `scrapers/utils/oeb_tariff.py`
- **Strip the repeated OEB page header; return header facts and body lines.** (1 connections) — `scrapers/utils/oeb_tariff.py`
- **Split a numbered NOTES section ("1. ... 2. ..." or "1) ... 2) ...") into {"1":…** (1 connections) — `scrapers/utils/oeb_tariff.py`
- **Drop tariff copies printed under a "Proposed/Draft Tariff of Rates and Charges"…** (1 connections) — `scrapers/utils/oeb_tariff.py`
- **Identical repeated classes collapse to the first; differing repeats are…** (1 connections) — `scrapers/utils/oeb_tariff.py`
- **Case number from the Schedule A cover immediately before the tariff, only if…** (1 connections) — `scrapers/utils/oeb_tariff.py`
- *... and 1 more nodes in this community*

## Relationships

- [build_demand_records](build_demand_records.md) (23 shared connections)
- [extract_effective_date](extract_effective_date.md) (5 shared connections)
- [_new_charge](_new_charge.md) (4 shared connections)
- [TariffCharge](TariffCharge.md) (3 shared connections)
- [OntarioLDCScraper](OntarioLDCScraper.md) (2 shared connections)

## Source Files

- `scrapers/utils/oeb_tariff.py`

## Audit Trail

- EXTRACTED: 68 (93%)
- INFERRED: 5 (7%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*