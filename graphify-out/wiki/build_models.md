# build_models

> 30 nodes

## Key Concepts

- **build_models()** (32 connections) — `pipeline/representative_models.py`
- **input_checks()** (15 connections) — `pipeline/model_monitoring.py`
- **.__init__()** (12 connections) — `pipeline/archetype_costs.py`
- **load_block_periods()** (9 connections) — `pipeline/representative_models.py`
- **load_percentage_riders()** (9 connections) — `pipeline/representative_models.py`
- **latest_live_records()** (8 connections) — `pipeline/representative_models.py`
- **apply_usage_bounds()** (6 connections) — `pipeline/representative_models.py`
- **compose_pairs()** (6 connections) — `pipeline/representative_models.py`
- **pair_config()** (6 connections) — `pipeline/representative_models.py`
- **_archetype_context()** (5 connections) — `pipeline/representative_models.py`
- **_archetype_summary()** (4 connections) — `pipeline/representative_models.py`
- **interim_entry()** (4 connections) — `pipeline/representative_models.py`
- **label_interim()** (4 connections) — `pipeline/representative_models.py`
- **_pair_composite()** (3 connections) — `pipeline/representative_models.py`
- **shared_rate_book_units()** (3 connections) — `pipeline/representative_models.py`
- **_model_order()** (2 connections) — `pipeline/representative_models.py`
- **Reuse coverage and observed-market validity rules; a documented missing model…** (1 connections) — `pipeline/model_monitoring.py`
- **The crosswalk interim_rates entry that labels a record interim (owner decision…** (1 connections) — `pipeline/representative_models.py`
- **Utility name -> the utility a crosswalk shared_rate_books entry counts it as…** (1 connections) — `pipeline/representative_models.py`
- **Simulated archetypes for the estimate: _DEFAULT loads the repository's BTAP…** (1 connections) — `pipeline/representative_models.py`
- **What the build read from the archetypes: counts and a fingerprint of the values…** (1 connections) — `pipeline/representative_models.py`
- **The crosswalk 'pairs' section (wires + retail units), or {}.** (1 connections) — `pipeline/representative_models.py`
- **One wires + retail (variant 'retail') or wires-only (variant 'market') record…** (1 connections) — `pipeline/representative_models.py`
- **Pair variants per paired wires record (keyed by id(record)), wires utility ->…** (1 connections) — `pipeline/representative_models.py`
- **Copy of a record with reviewed eligibility bounds from crosswalk usage_bounds;…** (1 connections) — `pipeline/representative_models.py`
- *... and 5 more nodes in this community*

## Relationships

- [representative_models.py](representative_models.py.md) (22 shared connections)
- [write_spark_gap](write_spark_gap.md) (7 shared connections)
- [Any](Any.md) (7 shared connections)
- [archetype_costs.py](archetype_costs.py.md) (4 shared connections)
- [spark_gap.py](spark_gap.py.md) (4 shared connections)
- [model_monitoring.py](model_monitoring.py.md) (4 shared connections)
- [math](math.md) (3 shared connections)
- [main](main.md) (3 shared connections)
- [_prepare](_prepare.md) (3 shared connections)
- [_build_model](_build_model.md) (3 shared connections)
- [fetch_heating_oil.py](fetch_heating_oil.py.md) (2 shared connections)
- [export_packages.py](export_packages.py.md) (2 shared connections)

## Source Files

- `pipeline/archetype_costs.py`
- `pipeline/model_monitoring.py`
- `pipeline/representative_models.py`

## Audit Trail

- EXTRACTED: 106 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*