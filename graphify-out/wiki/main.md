# main

> 8 nodes

## Key Concepts

- **main()** (6 connections) — `scripts/generate_market_pricing.py`
- **write_document()** (6 connections) — `scripts/generate_market_pricing.py`
- **http_get()** (5 connections) — `scripts/generate_market_pricing.py`
- **parse_args()** (4 connections) — `scripts/generate_market_pricing.py`
- **.__init__()** (3 connections) — `scripts/generate_market_pricing.py`
- **Path** (3 connections)
- **Namespace** (1 connections)
- **Write the JSON document atomically (temporary file, then os.replace), so a…** (1 connections) — `scripts/generate_market_pricing.py`

## Relationships

- [generate_market_pricing.py](generate_market_pricing.py.md) (5 shared connections)
- [archive_ontario_price.py](archive_ontario_price.py.md) (2 shared connections)
- [json](json.md) (2 shared connections)
- [pathlib](pathlib.md) (1 shared connections)
- [fetch_heating_oil.py](fetch_heating_oil.py.md) (1 shared connections)
- [os](os.md) (1 shared connections)
- [_actual_rates](_actual_rates.md) (1 shared connections)
- [parse_hoep_csv](parse_hoep_csv.md) (1 shared connections)
- [ReportSource](ReportSource.md) (1 shared connections)

## Source Files

- `scripts/generate_market_pricing.py`

## Audit Trail

- EXTRACTED: 21 (95%)
- INFERRED: 1 (5%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*