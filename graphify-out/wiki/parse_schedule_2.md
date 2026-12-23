# parse_schedule

> 16 nodes

## Key Concepts

- **parse_schedule()** (14 connections) — `scrapers/utilities/naka_power.py`
- **_base_components()** (7 connections) — `scrapers/utilities/naka_power.py`
- **_rider_components()** (6 connections) — `scrapers/utilities/naka_power.py`
- **_communities()** (5 connections) — `scrapers/utilities/naka_power.py`
- **_rider_tables()** (5 connections) — `scrapers/utilities/naka_power.py`
- **_sections()** (5 connections) — `scrapers/utilities/naka_power.py`
- **_between()** (3 connections) — `scrapers/utilities/naka_power.py`
- **_table()** (3 connections) — `scrapers/utilities/naka_power.py`
- **date** (2 connections)
- **{rider: {zone: {value, unit, date, decision}}}; a table without exactly one row…** (1 connections) — `scrapers/utilities/naka_power.py`
- **Class schedules in page order; each reads only its own text, up to the next…** (1 connections) — `scrapers/utilities/naka_power.py`
- **Communities by zone from the schedule's cover table (descriptive only).** (1 connections) — `scrapers/utilities/naka_power.py`
- **Rows of a class's rate table: {label: {"money": [(value, unit)], "cents":…** (1 connections) — `scrapers/utilities/naka_power.py`
- **Base components of one class, reconciled with its printed Total row; ValueError…** (1 connections) — `scrapers/utilities/naka_power.py`
- **Components for every rider the class lists; ValueError fails the class.** (1 connections) — `scrapers/utilities/naka_power.py`
- **Build the in-scope records; return (records, {code: rejection reason}).…** (1 connections) — `scrapers/utilities/naka_power.py`

## Relationships

- [BaseScraper](BaseScraper.md) (15 shared connections)
- [DocumentPage](DocumentPage.md) (4 shared connections)
- [RateComponent](RateComponent.md) (2 shared connections)
- [.fetch_page](fetch_page.md) (1 shared connections)
- [TariffRecord](TariffRecord.md) (1 shared connections)

## Source Files

- `scrapers/utilities/naka_power.py`

## Audit Trail

- EXTRACTED: 36 (90%)
- INFERRED: 4 (10%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*