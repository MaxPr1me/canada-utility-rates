# .price_fuel

> 18 nodes

## Key Concepts

- **.price_fuel()** (20 connections) — `pipeline/archetype_costs.py`
- **price_electricity()** (15 connections) — `pipeline/archetype_costs.py`
- **Pricer** (12 connections) — `pipeline/archetype_costs.py`
- **price_gas()** (12 connections) — `pipeline/archetype_costs.py`
- **_fuel_out()** (6 connections) — `pipeline/archetype_costs.py`
- **._check_periods()** (5 connections) — `pipeline/archetype_costs.py`
- **_loss_factor()** (4 connections) — `pipeline/archetype_costs.py`
- **._parts()** (4 connections) — `pipeline/archetype_costs.py`
- **_band()** (3 connections) — `pipeline/archetype_costs.py`
- **_brief()** (3 connections) — `pipeline/archetype_costs.py`
- **_days()** (3 connections) — `pipeline/archetype_costs.py`
- **._context()** (3 connections) — `pipeline/archetype_costs.py`
- **._periods()** (2 connections) — `pipeline/archetype_costs.py`
- **_round_months()** (2 connections) — `pipeline/archetype_costs.py`
- **The record's published total loss factor whose label matches (the scraper's…** (1 connections) — `pipeline/archetype_costs.py`
- **Shared inputs of one build: reviewed config, live records, documents, clock…** (1 connections) — `pipeline/archetype_costs.py`
- **(clock set id, hourly labels) for the record's time-period charges, checked…** (1 connections) — `pipeline/archetype_costs.py`
- **Price one fuel's record over the 12 simulated months; raises _Fail with the…** (1 connections) — `pipeline/archetype_costs.py`

## Relationships

- [archetype_costs.py](archetype_costs.py.md) (12 shared connections)
- [ArchetypeRun](ArchetypeRun.md) (10 shared connections)
- [_Fail](_Fail.md) (9 shared connections)
- [_prepare](_prepare.md) (3 shared connections)
- [_build_model](_build_model.md) (2 shared connections)
- [market_pricing.py](market_pricing.py.md) (2 shared connections)
- [representative_models.py](representative_models.py.md) (1 shared connections)
- [model_monitoring.py](model_monitoring.py.md) (1 shared connections)
- [re](re.md) (1 shared connections)
- [_price](_price.md) (1 shared connections)
- [Any](Any.md) (1 shared connections)
- [_aeso_bin_moment](_aeso_bin_moment.md) (1 shared connections)

## Source Files

- `pipeline/archetype_costs.py`

## Audit Trail

- EXTRACTED: 63 (89%)
- INFERRED: 8 (11%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*