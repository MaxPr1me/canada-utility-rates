# _EnFr

> 31 nodes

## Key Concepts

- **_EnFr** (32 connections) — `pipeline/representative_models.py`
- **number()** (22 connections) — `pipeline/french.py`
- **french.py** (12 connections) — `pipeline/french.py`
- **volume_bound_problem()** (11 connections) — `pipeline/representative_models.py`
- **price_basis()** (8 connections) — `pipeline/representative_models.py`
- **_tier_windows()** (8 connections) — `pipeline/representative_models.py`
- **_block_windows()** (7 connections) — `pipeline/representative_models.py`
- **_demand_windows()** (7 connections) — `pipeline/representative_models.py`
- **load_market_document()** (7 connections) — `pipeline/representative_models.py`
- **_period_and_tier_checks()** (7 connections) — `pipeline/representative_models.py`
- **_archetype_context()** (6 connections) — `pipeline/representative_models.py`
- **_bounds_text()** (5 connections) — `pipeline/representative_models.py`
- **_market_context()** (5 connections) — `pipeline/representative_models.py`
- **_stored_volume_bounds()** (4 connections) — `pipeline/representative_models.py`
- **_threshold_problem()** (4 connections) — `pipeline/representative_models.py`
- **money()** (3 connections) — `pipeline/french.py`
- **.__new__()** (1 connections) — `pipeline/representative_models.py`
- **str** (1 connections)
- **French text helpers for the texts the pipeline writes for the website…** (1 connections) — `pipeline/french.py`
- **format(value, spec) written the French way: format(10000.5, ",") "10,000.5" ->…** (1 connections) — `pipeline/french.py`
- **Dollars after the amount: "1 234,56 $", "-12,30 $"; None is "s.o." (sans objet).** (1 connections) — `pipeline/french.py`
- **Windows per tier number: two-block schedules share one boundary (an item may…** (1 connections) — `pipeline/representative_models.py`
- **Set tier_lower/tier_upper (kWh/month, or kWh per kW/kVA) on one season's energy…** (1 connections) — `pipeline/representative_models.py`
- **Set demand_lower/demand_upper (kW) on one season's demand block items.** (1 connections) — `pipeline/representative_models.py`
- **Attach TOU shares, block windows and demand thresholds to priced items;…** (1 connections) — `pipeline/representative_models.py`
- *... and 6 more nodes in this community*

## Relationships

- [representative_models.py](representative_models.py.md) (31 shared connections)
- [_prepare](_prepare.md) (9 shared connections)
- [french_of](french_of.md) (8 shared connections)
- [build_models](build_models.md) (6 shared connections)
- [.price_fuel](price_fuel.md) (6 shared connections)
- [build_ontario_market.py](build_ontario_market.py.md) (4 shared connections)
- [_build_model](_build_model.md) (3 shared connections)
- [archetype_costs.py](archetype_costs.py.md) (3 shared connections)
- [calc_parity.py](calc_parity.py.md) (2 shared connections)
- [write_spark_gap](write_spark_gap.md) (2 shared connections)
- [enmax_power.py](enmax_power.py.md) (2 shared connections)
- [market_pricing.py](market_pricing.py.md) (1 shared connections)

## Source Files

- `pipeline/french.py`
- `pipeline/representative_models.py`

## Audit Trail

- EXTRACTED: 122 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*