# _actual_rates

> 24 nodes

## Key Concepts

- **MarketDataError** (27 connections) — `scripts/generate_market_pricing.py`
- **_actual_rates()** (10 connections) — `scripts/generate_market_pricing.py`
- **parse_ga_deferral()** (10 connections) — `scripts/generate_market_pricing.py`
- **parse_ga_recovery()** (10 connections) — `scripts/generate_market_pricing.py`
- **_cell_number()** (7 connections) — `scripts/generate_market_pricing.py`
- **_number()** (7 connections) — `scripts/generate_market_pricing.py`
- **parse_hoep_page()** (7 connections) — `scripts/generate_market_pricing.py`
- **_cell()** (6 connections) — `scripts/generate_market_pricing.py`
- **_month_columns()** (6 connections) — `scripts/generate_market_pricing.py`
- **_sheet()** (6 connections) — `scripts/generate_market_pricing.py`
- **parse_ga_kwh()** (5 connections) — `scripts/generate_market_pricing.py`
- **parse_ga_mwh()** (5 connections) — `scripts/generate_market_pricing.py`
- **_year_cell()** (5 connections) — `scripts/generate_market_pricing.py`
- **_clean()** (3 connections) — `scripts/generate_market_pricing.py`
- **Exception** (1 connections)
- **Inputs are missing, malformed or inconsistent; the run must not write output.** (1 connections) — `scripts/generate_market_pricing.py`
- **Require the retirement statement; return {"YYYY-MM": weighted HOEP in…** (1 connections) — `scripts/generate_market_pricing.py`
- **Workbook text without zero-width or non-breaking spaces (the IESO sheets…** (1 connections) — `scripts/generate_market_pricing.py`
- **Columns first..first+11, which must be headed January to December in order.** (1 connections) — `scripts/generate_market_pricing.py`
- **{"YYYY-MM": value} from the rows labelled actual_label under each year block…** (1 connections) — `scripts/generate_market_pricing.py`
- **Class B actual rates {"YYYY-MM": $/MWh} from the "Actual Rate ($/MWh)" rows.** (1 connections) — `scripts/generate_market_pricing.py`
- **Class B actual rates {"YYYY-MM": cents/kWh} from the "Actual" rows.** (1 connections) — `scripts/generate_market_pricing.py`
- **(Class B cap in $/MWh, {"2020-MM": unadjusted actual rate}) from the 2020…** (1 connections) — `scripts/generate_market_pricing.py`
- **{"2021-MM": actual Class B recovery rate in $/MWh} from the 2021 recovery sheet.** (1 connections) — `scripts/generate_market_pricing.py`

## Relationships

- [generate_market_pricing.py](generate_market_pricing.py.md) (32 shared connections)
- [parse_hoep_csv](parse_hoep_csv.md) (4 shared connections)
- [parse_hoep_averages](parse_hoep_averages.md) (3 shared connections)
- [re](re.md) (3 shared connections)
- [market_pricing.py](market_pricing.py.md) (2 shared connections)
- [main](main.md) (1 shared connections)
- [ReportSource](ReportSource.md) (1 shared connections)

## Source Files

- `scripts/generate_market_pricing.py`

## Audit Trail

- EXTRACTED: 85 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*