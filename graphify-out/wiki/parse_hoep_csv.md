# parse_hoep_csv

> 6 nodes

## Key Concepts

- **parse_hoep_csv()** (9 connections) — `scripts/generate_market_pricing.py`
- **load_hoep()** (8 connections) — `scripts/generate_market_pricing.py`
- **date** (6 connections)
- **_parse_date()** (4 connections) — `scripts/generate_market_pricing.py`
- **_text()** (4 connections) — `scripts/generate_market_pricing.py`
- **Return {delivery date: {IESO hour-ending 1-24: HOEP in $/MWh}} from a yearly…** (1 connections) — `scripts/generate_market_pricing.py`

## Relationships

- [generate_market_pricing.py](generate_market_pricing.py.md) (8 shared connections)
- [_actual_rates](_actual_rates.md) (4 shared connections)
- [ReportSource](ReportSource.md) (2 shared connections)
- [archive_ontario_price.py](archive_ontario_price.py.md) (1 shared connections)
- [build_alberta_market.py](build_alberta_market.py.md) (1 shared connections)
- [re](re.md) (1 shared connections)
- [main](main.md) (1 shared connections)

## Source Files

- `scripts/generate_market_pricing.py`

## Audit Trail

- EXTRACTED: 24 (96%)
- INFERRED: 1 (4%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*