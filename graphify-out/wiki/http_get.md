# http_get

> 8 nodes

## Key Concepts

- **http_get()** (6 connections) — `scripts/generate_market_pricing.py`
- **main()** (6 connections) — `scripts/generate_market_pricing.py`
- **write_document()** (6 connections) — `scripts/generate_market_pricing.py`
- **parse_args()** (4 connections) — `scripts/generate_market_pricing.py`
- **retry_delay()** (3 connections) — `scripts/generate_market_pricing.py`
- **Namespace** (1 connections)
- **Capped exponential backoff in seconds before retry ``attempt`` (1-indexed).** (1 connections) — `scripts/generate_market_pricing.py`
- **Write the JSON document atomically (temporary file, then os.replace), so a…** (1 connections) — `scripts/generate_market_pricing.py`

## Relationships

- [generate_market_pricing.py](generate_market_pricing.py.md) (7 shared connections)
- [os](os.md) (2 shared connections)
- [ReportSource](ReportSource.md) (2 shared connections)
- [argparse](argparse.md) (1 shared connections)
- [resource_monitor.py](resource_monitor.py.md) (1 shared connections)
- [Any](Any.md) (1 shared connections)

## Source Files

- `scripts/generate_market_pricing.py`

## Audit Trail

- EXTRACTED: 20 (95%)
- INFERRED: 1 (5%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*