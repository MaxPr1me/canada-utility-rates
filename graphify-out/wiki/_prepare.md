# _prepare

> 32 nodes

## Key Concepts

- **_prepare()** (21 connections) — `pipeline/representative_models.py`
- **_fullmatch()** (15 connections) — `pipeline/representative_models.py`
- **_energy_tier_scale()** (6 connections) — `pipeline/representative_models.py`
- **_period_and_tier_checks()** (6 connections) — `pipeline/representative_models.py`
- **_tier_windows()** (6 connections) — `pipeline/representative_models.py`
- **_annual_band_groups()** (5 connections) — `pipeline/representative_models.py`
- **_block_windows()** (5 connections) — `pipeline/representative_models.py`
- **_demand_tier_factor()** (5 connections) — `pipeline/representative_models.py`
- **_demand_windows()** (5 connections) — `pipeline/representative_models.py`
- **reference_customer_match()** (5 connections) — `pipeline/representative_models.py`
- **block_period_entry()** (4 connections) — `pipeline/representative_models.py`
- **_fixed_variant_groups()** (4 connections) — `pipeline/representative_models.py`
- **_is_percentage()** (4 connections) — `pipeline/representative_models.py`
- **_note_body()** (4 connections) — `pipeline/representative_models.py`
- **percentage_entries_for()** (4 connections) — `pipeline/representative_models.py`
- **_unmarked_fixed_variants()** (3 connections) — `pipeline/representative_models.py`
- **_stem()** (2 connections) — `pipeline/representative_models.py`
- **annual()** (1 connections) — `pipeline/representative_models.py`
- **(scale 'month'|'kw'|'kva', factor to the scale, conversions, problem,…** (1 connections) — `pipeline/representative_models.py`
- **kW per threshold unit for demand blocks (kVA bounds at the power factor); None…** (1 connections) — `pipeline/representative_models.py`
- **Windows per tier number: two-block schedules share one boundary (an item may…** (1 connections) — `pipeline/representative_models.py`
- **Set tier_lower/tier_upper (kWh/month, or kWh per kW/kVA) on one season's energy…** (1 connections) — `pipeline/representative_models.py`
- **Set demand_lower/demand_upper (kW) on one season's demand block items.** (1 connections) — `pipeline/representative_models.py`
- **Attach TOU shares, block windows and demand thresholds to priced items;…** (1 connections) — `pipeline/representative_models.py`
- **Fixed-charge items named as variants of one charge ('Stem (qualifier)'), by…** (1 connections) — `pipeline/representative_models.py`
- *... and 7 more nodes in this community*

## Relationships

- [representative_models.py](representative_models.py.md) (20 shared connections)
- [Any](Any.md) (12 shared connections)
- [_select_variants](_select_variants.md) (5 shared connections)
- [re](re.md) (3 shared connections)
- [_build_model](_build_model.md) (2 shared connections)
- [spark_gap.py](spark_gap.py.md) (1 shared connections)
- [json](json.md) (1 shared connections)
- [archetype_costs.py](archetype_costs.py.md) (1 shared connections)

## Source Files

- `pipeline/representative_models.py`

## Audit Trail

- EXTRACTED: 82 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*