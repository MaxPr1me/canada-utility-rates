# io

> 24 nodes

## Key Concepts

- **io** (43 connections)
- **csv** (26 connections)
- **export_ontario_totals.py** (20 connections) — `scripts/export_ontario_totals.py`
- **load_hoep_csv()** (8 connections) — `scripts/build_ontario_market.py`
- **main()** (7 connections) — `scripts/export_ontario_totals.py`
- **_csv()** (5 connections) — `pipeline/export_packages.py`
- **serialize_monthly()** (5 connections) — `scripts/build_ontario_market.py`
- **build()** (5 connections) — `scripts/export_ontario_totals.py`
- **check_no_loss()** (5 connections) — `scripts/export_ontario_totals.py`
- **read_csv_rows()** (4 connections) — `scrapers/utils/parsing.py`
- **csv_bytes()** (4 connections) — `scripts/build_alberta_market.py`
- **_csv()** (4 connections) — `scripts/export_ontario_totals.py`
- **extract_pdf_tables()** (3 connections) — `scrapers/utils/parsing.py`
- **cents()** (3 connections) — `scripts/export_ontario_totals.py`
- **parse_args()** (3 connections) — `scripts/export_ontario_totals.py`
- **load_supplement()** (2 connections) — `scripts/export_ontario_totals.py`
- **Decimal** (2 connections)
- **_load_market()** (1 connections) — `scripts/export_ontario_totals.py`
- **date** (1 connections)
- **Path** (1 connections)
- **Read an official UTF-8/UTF-8-BOM CSV into named rows.** (1 connections) — `scrapers/utils/parsing.py`
- **Extract tables from a PDF using pdfplumber. Returns the same format as…** (1 connections) — `scrapers/utils/parsing.py`
- **{(date, hour ending): legacy HOEP in $/MWh} from data/market/hoep_hourly.csv;…** (1 connections) — `scripts/build_ontario_market.py`
- **Export hourly/monthly energy + Class B GA totals in CAD cents/kWh, without…** (1 connections) — `scripts/export_ontario_totals.py`

## Relationships

- [build_ontario_market.py](build_ontario_market.py.md) (14 shared connections)
- [build_alberta_market.py](build_alberta_market.py.md) (11 shared connections)
- [re](re.md) (9 shared connections)
- [archive_ontario_price.py](archive_ontario_price.py.md) (8 shared connections)
- [export_packages.py](export_packages.py.md) (7 shared connections)
- [generate_market_pricing.py](generate_market_pricing.py.md) (3 shared connections)
- [hashlib](hashlib.md) (2 shared connections)
- [json](json.md) (2 shared connections)
- [fetch_heating_oil.py](fetch_heating_oil.py.md) (2 shared connections)
- [pathlib](pathlib.md) (2 shared connections)
- [math](math.md) (2 shared connections)
- [MarketDataError](MarketDataError.md) (2 shared connections)

## Source Files

- `pipeline/export_packages.py`
- `scrapers/utils/parsing.py`
- `scripts/build_alberta_market.py`
- `scripts/build_ontario_market.py`
- `scripts/export_ontario_totals.py`

## Audit Trail

- EXTRACTED: 117 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*