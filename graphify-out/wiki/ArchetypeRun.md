# ArchetypeRun

> 17 nodes

## Key Concepts

- **ArchetypeRun** (20 connections) — `pipeline/archetype_profiles.py`
- **price_run()** (15 connections) — `pipeline/archetype_costs.py`
- **.average_monthly_peak_kw()** (7 connections) — `pipeline/archetype_profiles.py`
- **.annual_gas_gj()** (4 connections) — `pipeline/archetype_profiles.py`
- **.annual_kwh()** (4 connections) — `pipeline/archetype_profiles.py`
- **.kwh_per_kw()** (4 connections) — `pipeline/archetype_profiles.py`
- **_effective()** (4 connections) — `pipeline/archetype_costs.py`
- **simulation_links()** (4 connections) — `pipeline/archetype_costs.py`
- **.average_monthly_kwh()** (3 connections) — `pipeline/archetype_profiles.py`
- **.unmet_occupied_hours()** (3 connections) — `pipeline/archetype_profiles.py`
- **.max_peak_kw()** (2 connections) — `pipeline/archetype_profiles.py`
- **.quality_flag()** (2 connections) — `pipeline/archetype_profiles.py`
- **One run's published entry: identity, load, each fuel's priced months and the…** (1 connections) — `pipeline/archetype_costs.py`
- **Links to a run's timestep.csv and the results workbook in the publishing…** (1 connections) — `pipeline/archetype_costs.py`
- **Mean of the 12 monthly highest 15-minute demands: Toronto Hydro's "monthly…** (1 connections) — `pipeline/archetype_profiles.py`
- **Average monthly kWh per kW of average monthly peak (x 100 gives the kWh of a…** (1 connections) — `pipeline/archetype_profiles.py`
- **One validated simulation run; kWh and kW are whole-building electricity, gas in…** (1 connections) — `pipeline/archetype_profiles.py`

## Relationships

- [.price_fuel](price_fuel.md) (10 shared connections)
- [archetype_costs.py](archetype_costs.py.md) (4 shared connections)
- [_Fail](_Fail.md) (3 shared connections)
- [archetype_profiles.py](archetype_profiles.py.md) (2 shared connections)
- [_build_model](_build_model.md) (1 shared connections)
- [_aeso_bin_moment](_aeso_bin_moment.md) (1 shared connections)
- [market_pricing.py](market_pricing.py.md) (1 shared connections)
- [os](os.md) (1 shared connections)

## Source Files

- `pipeline/archetype_costs.py`
- `pipeline/archetype_profiles.py`

## Audit Trail

- EXTRACTED: 39 (78%)
- INFERRED: 11 (22%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*