# main

> 12 nodes

## Key Concepts

- **main()** (10 connections) — `scripts/build_ontario_market.py`
- **render_document()** (6 connections) — `scripts/build_ontario_market.py`
- **serialize_monthly()** (5 connections) — `scripts/build_ontario_market.py`
- **write_outputs()** (5 connections) — `scripts/build_ontario_market.py`
- **parse_args()** (4 connections) — `scripts/build_ontario_market.py`
- **serialize_hoep()** (4 connections) — `scripts/build_ontario_market.py`
- **_read()** (3 connections) — `scripts/build_ontario_market.py`
- **datetime** (3 connections)
- **Path** (3 connections)
- **Namespace** (1 connections)
- **The JSON bytes to write, or None when only generated_at would change.** (1 connections) — `scripts/build_ontario_market.py`
- **Write every file to a temporary sibling first, then move them all into place.** (1 connections) — `scripts/build_ontario_market.py`

## Relationships

- [build_ontario_market.py](build_ontario_market.py.md) (12 shared connections)
- [BaseScraper](BaseScraper.md) (2 shared connections)
- [build_alberta_market.py](build_alberta_market.py.md) (2 shared connections)
- [argparse](argparse.md) (1 shared connections)
- [fetch_heating_oil.py](fetch_heating_oil.py.md) (1 shared connections)
- [model_monitoring.py](model_monitoring.py.md) (1 shared connections)
- [hashlib](hashlib.md) (1 shared connections)

## Source Files

- `scripts/build_ontario_market.py`

## Audit Trail

- EXTRACTED: 33 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*