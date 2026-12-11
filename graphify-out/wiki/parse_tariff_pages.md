# parse_tariff_pages

> 28 nodes

## Key Concepts

- **parse_tariff_pages()** (22 connections) — `scrapers/utils/oeb_tariff.py`
- **TariffSheet** (11 connections) — `scrapers/utils/oeb_tariff.py`
- **_cover_case_number()** (8 connections) — `scrapers/utils/oeb_tariff.py`
- **parse_tariff_zones()** (8 connections) — `scrapers/utils/oeb_tariff.py`
- **_split_page()** (8 connections) — `scrapers/utils/oeb_tariff.py`
- **_approved_copies()** (7 connections) — `scrapers/utils/oeb_tariff.py`
- **_dedupe_classifications()** (6 connections) — `scrapers/utils/oeb_tariff.py`
- **add_line()** (5 connections) — `scrapers/utils/oeb_tariff.py`
- **_iso()** (4 connections) — `scrapers/utils/oeb_tariff.py`
- **_signature()** (4 connections) — `scrapers/utils/oeb_tariff.py`
- **.classification()** (3 connections) — `scrapers/utils/oeb_tariff.py`
- **extend_tail()** (3 connections) — `scrapers/utils/oeb_tariff.py`
- **flush_allowance()** (3 connections) — `scrapers/utils/oeb_tariff.py`
- **start_class()** (3 connections) — `scrapers/utils/oeb_tariff.py`
- **_split_footnotes()** (3 connections) — `scrapers/utils/oeb_tariff.py`
- **_tail_split()** (3 connections) — `scrapers/utils/oeb_tariff.py`
- **proposed()** (1 connections) — `scrapers/utils/oeb_tariff.py`
- **single()** (1 connections) — `scrapers/utils/oeb_tariff.py`
- **start_charges()** (1 connections) — `scrapers/utils/oeb_tariff.py`
- **Parse every rate zone in a (possibly multi-zone) tariff document.** (1 connections) — `scrapers/utils/oeb_tariff.py`
- **Strip the repeated OEB page header; return header facts and body lines.** (1 connections) — `scrapers/utils/oeb_tariff.py`
- **Split "<previous label tail>) <new label>" glued together by row joining.** (1 connections) — `scrapers/utils/oeb_tariff.py`
- **Split a numbered NOTES section ("1. ... 2. ..." or "1) ... 2) ...") into {"1":…** (1 connections) — `scrapers/utils/oeb_tariff.py`
- **Drop tariff copies printed under a "Proposed/Draft Tariff of Rates and Charges"…** (1 connections) — `scrapers/utils/oeb_tariff.py`
- **Published values only: copies may word rider labels differently (Entegrus draft…** (1 connections) — `scrapers/utils/oeb_tariff.py`
- *... and 3 more nodes in this community*

## Relationships

- [oeb_tariff.py](oeb_tariff.py.md) (20 shared connections)
- [build_demand_records](build_demand_records.md) (8 shared connections)
- [DocumentPage](DocumentPage.md) (5 shared connections)
- [OntarioLDCScraper](OntarioLDCScraper.md) (2 shared connections)
- [class_loss_factors](class_loss_factors.md) (2 shared connections)

## Source Files

- `scrapers/utils/oeb_tariff.py`

## Audit Trail

- EXTRACTED: 70 (93%)
- INFERRED: 5 (7%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*