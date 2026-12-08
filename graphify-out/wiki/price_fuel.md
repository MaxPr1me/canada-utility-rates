# .price_fuel

> 25 nodes

## Key Concepts

- **.price_fuel()** (20 connections) — `pipeline/archetype_costs.py`
- **price_electricity()** (15 connections) — `pipeline/archetype_costs.py`
- **_Fail** (12 connections) — `pipeline/archetype_costs.py`
- **Pricer** (12 connections) — `pipeline/archetype_costs.py`
- **toronto_class()** (9 connections) — `pipeline/archetype_costs.py`
- **.average_monthly_peak_kw()** (7 connections) — `pipeline/archetype_profiles.py`
- **_norm()** (7 connections) — `pipeline/archetype_costs.py`
- **_check_demand_wording()** (6 connections) — `pipeline/archetype_costs.py`
- **enmax_class()** (6 connections) — `pipeline/archetype_costs.py`
- **_wording()** (6 connections) — `pipeline/archetype_costs.py`
- **._check_periods()** (5 connections) — `pipeline/archetype_costs.py`
- **._parts()** (4 connections) — `pipeline/archetype_costs.py`
- **._context()** (3 connections) — `pipeline/archetype_costs.py`
- **._periods()** (2 connections) — `pipeline/archetype_costs.py`
- **.__init__()** (1 connections) — `pipeline/archetype_costs.py`
- **Exception** (1 connections)
- **A fuel that cannot be priced: its reasons are published.** (1 connections) — `pipeline/archetype_costs.py`
- **Fail closed when a priced demand charge's stored note no longer states the…** (1 connections) — `pipeline/archetype_costs.py`
- **(record, class info) of a Toronto Hydro run: the class whose stored demand…** (1 connections) — `pipeline/archetype_costs.py`
- **(record, class info) of a Calgary run by ENMAX Power's tests over its repeating…** (1 connections) — `pipeline/archetype_costs.py`
- **Shared inputs of one build: reviewed config, live records, documents, clock…** (1 connections) — `pipeline/archetype_costs.py`
- **(clock set id, hourly labels) for the record's time-period charges, checked…** (1 connections) — `pipeline/archetype_costs.py`
- **Price one fuel's record over the 12 simulated months; raises _Fail with the…** (1 connections) — `pipeline/archetype_costs.py`
- **Lower-case text with dashes as '-' and single spaces, for comparing reviewed…** (1 connections) — `pipeline/archetype_costs.py`
- **Mean of the 12 monthly highest 15-minute demands: Toronto Hydro's "monthly…** (1 connections) — `pipeline/archetype_profiles.py`

## Relationships

- [ArchetypeRun](ArchetypeRun.md) (15 shared connections)
- [archetype_costs.py](archetype_costs.py.md) (15 shared connections)
- [Any](Any.md) (4 shared connections)
- [representative_models.py](representative_models.py.md) (3 shared connections)
- [re](re.md) (2 shared connections)
- [build_archetype_costs](build_archetype_costs.md) (1 shared connections)
- [archetype_profiles.py](archetype_profiles.py.md) (1 shared connections)
- [market_pricing.py](market_pricing.py.md) (1 shared connections)
- [_build_model](_build_model.md) (1 shared connections)

## Source Files

- `pipeline/archetype_costs.py`
- `pipeline/archetype_profiles.py`

## Audit Trail

- EXTRACTED: 75 (89%)
- INFERRED: 9 (11%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*