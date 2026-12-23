# coverage_report

> 26 nodes

## Key Concepts

- **model_groups()** (10 connections) — `pipeline/calc_parity.py`
- **build_cases()** (9 connections) — `pipeline/calc_parity.py`
- **match_record()** (8 connections) — `pipeline/representative_models.py`
- **python_result()** (6 connections) — `pipeline/calc_parity.py`
- **label_interim()** (6 connections) — `pipeline/representative_models.py`
- **Any** (6 connections)
- **model_levels()** (5 connections) — `pipeline/calc_parity.py`
- **level_applies()** (5 connections) — `pipeline/representative_models.py`
- **matching_outcomes()** (5 connections) — `pipeline/representative_models.py`
- **rule_matches()** (5 connections) — `pipeline/representative_models.py`
- **crosswalk_rule_levels()** (4 connections) — `pipeline/representative_models.py`
- **interim_entry()** (4 connections) — `pipeline/representative_models.py`
- **_outcome()** (4 connections) — `pipeline/representative_models.py`
- **resolve()** (2 connections) — `pipeline/representative_models.py`
- **register()** (1 connections) — `pipeline/calc_parity.py`
- **The Python result of one case (see engine_case), or ERROR when Python raises.** (1 connections) — `pipeline/calc_parity.py`
- **Build (prepared_records, cases) covering every model level of every live record…** (1 connections) — `pipeline/calc_parity.py`
- **Model key -> [(record, zone, rule id)], built as build_models builds its groups…** (1 connections) — `pipeline/calc_parity.py`
- **(level sector, volume unit, levels) of one model key, as _build_model selects…** (1 connections) — `pipeline/calc_parity.py`
- **The crosswalk interim_rates entry that labels a record interim (owner decision…** (1 connections) — `pipeline/representative_models.py`
- **True when every criterion of ``rule`` holds for ``record`` (regexes use…** (1 connections) — `pipeline/representative_models.py`
- **Outcomes of every rule that matches ``record``, in rule order.** (1 connections) — `pipeline/representative_models.py`
- **First matching rule's outcome {'rule_id', 'model', 'exclude', 'zone'}; all None…** (1 connections) — `pipeline/representative_models.py`
- **Rule id -> the usage-level ids its optional model 'levels' list allows (rules…** (1 connections) — `pipeline/representative_models.py`
- **True when a usage level applies to a province: levels without a 'provinces'…** (1 connections) — `pipeline/representative_models.py`
- *... and 1 more nodes in this community*

## Relationships

- [Any](Any.md) (16 shared connections)
- [json](json.md) (9 shared connections)
- [_build_model](_build_model.md) (6 shared connections)
- [_EnFr](_EnFr.md) (2 shared connections)
- [export_calculator.py](export_calculator.py.md) (2 shared connections)
- [BaseScraper](BaseScraper.md) (1 shared connections)
- [_fullmatch](_fullmatch.md) (1 shared connections)

## Source Files

- `pipeline/calc_parity.py`
- `pipeline/representative_models.py`

## Audit Trail

- EXTRACTED: 64 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*