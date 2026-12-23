# _build_model

> 23 nodes

## Key Concepts

- **statistics** (12 connections)
- **_market_energy_level()** (9 connections) — `pipeline/representative_models.py`
- **summary_stats()** (9 connections) — `pipeline/representative_models.py`
- **_energy_block()** (8 connections) — `pipeline/representative_models.py`
- **_after_subsidy_level()** (7 connections) — `pipeline/representative_models.py`
- **_clean()** (5 connections) — `pipeline/representative_models.py`
- **_benchmark()** (5 connections) — `pipeline/representative_models.py`
- **_bucket_stats()** (5 connections) — `pipeline/representative_models.py`
- **closest_to_median()** (5 connections) — `pipeline/representative_models.py`
- **find_outliers()** (5 connections) — `pipeline/representative_models.py`
- **_loss_factor_summary()** (4 connections) — `pipeline/representative_models.py`
- **_money()** (4 connections) — `pipeline/representative_models.py`
- **_record_buckets()** (4 connections) — `pipeline/representative_models.py`
- **_period_label()** (3 connections) — `pipeline/representative_models.py`
- **_rate()** (3 connections) — `pipeline/representative_models.py`
- **median, n, min, p25, p75, max (statistics.quantiles 'inclusive'); None values…** (1 connections) — `pipeline/representative_models.py`
- **Utilities > 30% from the median or outside 1.5 x IQR, with signed deviation %…** (1 connections) — `pipeline/representative_models.py`
- **Utility whose cost is nearest the median; ties resolved alphabetically.** (1 connections) — `pipeline/representative_models.py`
- **Normalized rates per (bucket, unit, period): $/month, $/kWh, $/kW-month;…** (1 connections) — `pipeline/representative_models.py`
- **TOU or tier summary of the contributing records' energy prices; None when the…** (1 connections) — `pipeline/representative_models.py`
- **Add market energy before taxes and zone/utility aggregation, never to a rounded…** (1 connections) — `pipeline/representative_models.py`
- **The contributing Ontario records' published total loss factors for a secondary-…** (1 connections) — `pipeline/representative_models.py`
- **A level's cost after automatic subsidies, before tax only (owner decision 74,…** (1 connections) — `pipeline/representative_models.py`

## Relationships

- [_build_model](_build_model.md) (15 shared connections)
- [representative_models.py](representative_models.py.md) (15 shared connections)
- [spark_gap.py](spark_gap.py.md) (4 shared connections)
- [market_pricing.py](market_pricing.py.md) (2 shared connections)
- [export_calculator.py](export_calculator.py.md) (2 shared connections)

## Source Files

- `pipeline/representative_models.py`

## Audit Trail

- EXTRACTED: 67 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*