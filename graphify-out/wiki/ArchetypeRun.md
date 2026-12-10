# ArchetypeRun

> 29 nodes

## Key Concepts

- **.price_fuel()** (22 connections) — `pipeline/archetype_costs.py`
- **ArchetypeRun** (20 connections) — `pipeline/archetype_profiles.py`
- **price_electricity()** (17 connections) — `pipeline/archetype_costs.py`
- **price_run()** (15 connections) — `pipeline/archetype_costs.py`
- **price_gas()** (14 connections) — `pipeline/archetype_costs.py`
- **Pricer** (12 connections) — `pipeline/archetype_costs.py`
- **toronto_class()** (11 connections) — `pipeline/archetype_costs.py`
- **.average_monthly_peak_kw()** (7 connections) — `pipeline/archetype_profiles.py`
- **_not_computable()** (5 connections) — `pipeline/archetype_costs.py`
- **.annual_gas_gj()** (4 connections) — `pipeline/archetype_profiles.py`
- **.annual_kwh()** (4 connections) — `pipeline/archetype_profiles.py`
- **.kwh_per_kw()** (4 connections) — `pipeline/archetype_profiles.py`
- **_effective()** (4 connections) — `pipeline/archetype_costs.py`
- **._parts()** (4 connections) — `pipeline/archetype_costs.py`
- **.average_monthly_kwh()** (3 connections) — `pipeline/archetype_profiles.py`
- **.unmet_occupied_hours()** (3 connections) — `pipeline/archetype_profiles.py`
- **_days()** (3 connections) — `pipeline/archetype_costs.py`
- **._context()** (3 connections) — `pipeline/archetype_costs.py`
- **fail()** (3 connections) — `scrapers/utils/market_pricing.py`
- **.max_peak_kw()** (2 connections) — `pipeline/archetype_profiles.py`
- **.quality_flag()** (2 connections) — `pipeline/archetype_profiles.py`
- **._periods()** (2 connections) — `pipeline/archetype_costs.py`
- **(record, class info) of a Toronto Hydro run: the class whose stored demand…** (1 connections) — `pipeline/archetype_costs.py`
- **Shared inputs of one build: reviewed config, live records, documents, clock…** (1 connections) — `pipeline/archetype_costs.py`
- **Price one fuel's record over the 12 simulated months; raises _Fail with the…** (1 connections) — `pipeline/archetype_costs.py`
- *... and 4 more nodes in this community*

## Relationships

- [archetype_costs.py](archetype_costs.py.md) (16 shared connections)
- [_Fail](_Fail.md) (13 shared connections)
- [_EnFr](_EnFr.md) (5 shared connections)
- [math](math.md) (4 shared connections)
- [build_archetype_costs](build_archetype_costs.md) (3 shared connections)
- [market_pricing.py](market_pricing.py.md) (3 shared connections)
- [_prepare](_prepare.md) (2 shared connections)
- [_kw](_kw.md) (2 shared connections)
- [json](json.md) (1 shared connections)
- [parse_html](parse_html.md) (1 shared connections)
- [Any](Any.md) (1 shared connections)
- [_build_model](_build_model.md) (1 shared connections)

## Source Files

- `pipeline/archetype_costs.py`
- `pipeline/archetype_profiles.py`
- `scrapers/utils/market_pricing.py`

## Audit Trail

- EXTRACTED: 94 (84%)
- INFERRED: 18 (16%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*