# io

> 23 nodes

## Key Concepts

- **io** (43 connections)
- **csv** (26 connections)
- **main()** (10 connections) — `scripts/build_ontario_market.py`
- **output_bytes()** (9 connections) — `scripts/build_alberta_market.py`
- **copy** (8 connections)
- **render_document()** (6 connections) — `scripts/build_ontario_market.py`
- **serialize_monthly()** (5 connections) — `scripts/build_ontario_market.py`
- **write_outputs()** (5 connections) — `scripts/build_ontario_market.py`
- **parse_args()** (4 connections) — `scripts/build_ontario_market.py`
- **rate_table_words()** (4 connections) — `scrapers/utilities/lethbridge.py`
- **read_csv_rows()** (4 connections) — `scrapers/utils/parsing.py`
- **csv_bytes()** (4 connections) — `scripts/build_alberta_market.py`
- **serialize_hoep()** (4 connections) — `scripts/build_ontario_market.py`
- **extract_pdf_tables()** (3 connections) — `scrapers/utils/parsing.py`
- **_read()** (3 connections) — `scripts/build_ontario_market.py`
- **Path** (3 connections)
- **Namespace** (1 connections)
- **Words of the rate table's first page with their positions (text, x0, x1, top).** (1 connections) — `scrapers/utilities/lethbridge.py`
- **Read an official UTF-8/UTF-8-BOM CSV into named rows.** (1 connections) — `scrapers/utils/parsing.py`
- **Extract tables from a PDF using pdfplumber. Returns the same format as…** (1 connections) — `scrapers/utils/parsing.py`
- **Every output's bytes, built only after the archived months passed review;…** (1 connections) — `scripts/build_alberta_market.py`
- **The JSON bytes to write, or None when only generated_at would change.** (1 connections) — `scripts/build_ontario_market.py`
- **Write every file to a temporary sibling first, then move them all into place.** (1 connections) — `scripts/build_ontario_market.py`

## Relationships

- [build_ontario_market.py](build_ontario_market.py.md) (18 shared connections)
- [BaseScraper](BaseScraper.md) (11 shared connections)
- [build_alberta_market.py](build_alberta_market.py.md) (9 shared connections)
- [archive_ontario_price.py](archive_ontario_price.py.md) (8 shared connections)
- [export_ontario_totals.py](export_ontario_totals.py.md) (6 shared connections)
- [export_packages.py](export_packages.py.md) (5 shared connections)
- [parse_pool_price_csv](parse_pool_price_csv.md) (5 shared connections)
- [spark_gap.py](spark_gap.py.md) (3 shared connections)
- [generate_market_pricing.py](generate_market_pricing.py.md) (3 shared connections)
- [json](json.md) (2 shared connections)
- [model_monitoring.py](model_monitoring.py.md) (2 shared connections)
- [archetype_profiles.py](archetype_profiles.py.md) (2 shared connections)

## Source Files

- `scrapers/utilities/lethbridge.py`
- `scrapers/utils/parsing.py`
- `scripts/build_alberta_market.py`
- `scripts/build_ontario_market.py`

## Audit Trail

- EXTRACTED: 119 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*