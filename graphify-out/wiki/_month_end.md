# _month_end

> 9 nodes

## Key Concepts

- **_month_end()** (9 connections) — `scripts/build_ontario_market.py`
- **assemble()** (8 connections) — `scripts/build_ontario_market.py`
- **load_hoep_csv()** (8 connections) — `scripts/build_ontario_market.py`
- **date** (7 connections)
- **_revisable()** (5 connections) — `scripts/build_ontario_market.py`
- **_gap()** (4 connections) — `scripts/build_ontario_market.py`
- **_months_before()** (3 connections) — `scripts/build_ontario_market.py`
- **{(date, hour ending): legacy HOEP in $/MWh} from data/market/hoep_hourly.csv;…** (1 connections) — `scripts/build_ontario_market.py`
- **Every complete month (recomputed where the sources allow, else as stored),…** (1 connections) — `scripts/build_ontario_market.py`

## Relationships

- [build_ontario_market.py](build_ontario_market.py.md) (10 shared connections)
- [build](build.md) (7 shared connections)
- [hoep_energy](hoep_energy.md) (4 shared connections)
- [_method_text](_method_text.md) (1 shared connections)
- [main](main.md) (1 shared connections)
- [BaseScraper](BaseScraper.md) (1 shared connections)

## Source Files

- `scripts/build_ontario_market.py`

## Audit Trail

- EXTRACTED: 35 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*