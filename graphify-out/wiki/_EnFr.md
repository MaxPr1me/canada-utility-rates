# _EnFr

> 30 nodes

## Key Concepts

- **_EnFr** (31 connections) — `pipeline/representative_models.py`
- **apply_usage_bounds()** (8 connections) — `pipeline/representative_models.py`
- **_energy_tier_scale()** (8 connections) — `pipeline/representative_models.py`
- **_tier_windows()** (8 connections) — `pipeline/representative_models.py`
- **_block_windows()** (7 connections) — `pipeline/representative_models.py`
- **_demand_windows()** (7 connections) — `pipeline/representative_models.py`
- **load_market_document()** (7 connections) — `pipeline/representative_models.py`
- **_period_and_tier_checks()** (7 connections) — `pipeline/representative_models.py`
- **_note_sentences()** (6 connections) — `pipeline/representative_models.py`
- **_archetype_set()** (5 connections) — `pipeline/representative_models.py`
- **_demand_tier_factor()** (5 connections) — `pipeline/representative_models.py`
- **_market_context()** (5 connections) — `pipeline/representative_models.py`
- **_fixed_variant_groups()** (4 connections) — `pipeline/representative_models.py`
- **_threshold_problem()** (4 connections) — `pipeline/representative_models.py`
- **_unmarked_fixed_variants()** (4 connections) — `pipeline/representative_models.py`
- **_variants_blocker()** (4 connections) — `pipeline/representative_models.py`
- **.__new__()** (1 connections) — `pipeline/representative_models.py`
- **str** (1 connections)
- **(scale 'month'|'kw'|'kva', factor to the scale, conversions, problem,…** (1 connections) — `pipeline/representative_models.py`
- **kW per threshold unit for demand blocks (kVA bounds at the power factor); None…** (1 connections) — `pipeline/representative_models.py`
- **Windows per tier number: two-block schedules share one boundary (an item may…** (1 connections) — `pipeline/representative_models.py`
- **Set tier_lower/tier_upper (kWh/month, or kWh per kW/kVA) on one season's energy…** (1 connections) — `pipeline/representative_models.py`
- **Set demand_lower/demand_upper (kW) on one season's demand block items.** (1 connections) — `pipeline/representative_models.py`
- **Attach TOU shares, block windows and demand thresholds to priced items;…** (1 connections) — `pipeline/representative_models.py`
- **Fixed-charge items named as variants of one charge ('Stem (qualifier)'), by…** (1 connections) — `pipeline/representative_models.py`
- *... and 5 more nodes in this community*

## Relationships

- [_build_model](_build_model.md) (22 shared connections)
- [Any](Any.md) (21 shared connections)
- [.price_fuel](price_fuel.md) (7 shared connections)
- [build_models](build_models.md) (5 shared connections)
- [re](re.md) (3 shared connections)
- [json](json.md) (3 shared connections)
- [math](math.md) (2 shared connections)
- [market_pricing.py](market_pricing.py.md) (1 shared connections)

## Source Files

- `pipeline/representative_models.py`

## Audit Trail

- EXTRACTED: 99 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*