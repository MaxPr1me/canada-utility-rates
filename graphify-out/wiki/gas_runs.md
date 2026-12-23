# gas_runs

> 10 nodes

## Key Concepts

- **gas_runs()** (10 connections) — `pipeline/spark_gap.py`
- **copy** (8 connections)
- **electricity_levels()** (5 connections) — `pipeline/spark_gap.py`
- **gas_levels()** (4 connections) — `pipeline/spark_gap.py`
- **heating_value()** (4 connections) — `pipeline/spark_gap.py`
- **_same_number()** (4 connections) — `pipeline/spark_gap.py`
- **(MJ per m3, entry id) for a gas record billed in m3: its utility's first…** (1 connections) — `pipeline/spark_gap.py`
- **A usage_levels copy whose electricity levels are only the spark gap points,…** (1 connections) — `pipeline/spark_gap.py`
- **A usage_levels copy whose gas levels are the spark gap points in both native…** (1 connections) — `pipeline/spark_gap.py`
- **The gas builds: one per published heating value among the live m3 records, one…** (1 connections) — `pipeline/spark_gap.py`

## Relationships

- [spark_gap.py](spark_gap.py.md) (6 shared connections)
- [build_spark_gap](build_spark_gap.md) (4 shared connections)
- [coverage_report](coverage_report.md) (2 shared connections)
- [Any](Any.md) (1 shared connections)
- [spark_gap_problems](spark_gap_problems.md) (1 shared connections)
- [_build_model](_build_model.md) (1 shared connections)
- [market_pricing.py](market_pricing.py.md) (1 shared connections)
- [calendar](calendar.md) (1 shared connections)
- [io](io.md) (1 shared connections)
- [model_monitoring.py](model_monitoring.py.md) (1 shared connections)
- [BaseScraper](BaseScraper.md) (1 shared connections)
- [build_ontario_market.py](build_ontario_market.py.md) (1 shared connections)

## Source Files

- `pipeline/spark_gap.py`

## Audit Trail

- EXTRACTED: 30 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*