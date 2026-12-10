# build_archetype_costs

> 20 nodes

## Key Concepts

- **build_archetype_costs()** (19 connections) — `pipeline/archetype_costs.py`
- **ArchetypeSet** (9 connections) — `pipeline/archetype_profiles.py`
- **load_archetypes()** (8 connections) — `pipeline/archetype_profiles.py`
- **_without_french()** (6 connections) — `pipeline/archetype_costs.py`
- **_digest()** (6 connections) — `pipeline/archetype_costs.py`
- **runs_in_band()** (6 connections) — `pipeline/archetype_profiles.py`
- **_load()** (5 connections) — `pipeline/archetype_profiles.py`
- **hourly_fingerprint()** (5 connections) — `pipeline/archetype_costs.py`
- **load_market_documents()** (5 connections) — `pipeline/archetype_costs.py`
- **_with_french()** (4 connections) — `pipeline/archetype_costs.py`
- **_texts()** (3 connections) — `pipeline/archetype_costs.py`
- **The observed market histories the estimates price with: Ontario through the…** (1 connections) — `pipeline/archetype_costs.py`
- **The archetype costs document (method AC-1); raises ValueError on unusable…** (1 connections) — `pipeline/archetype_costs.py`
- **{key: the English texts, key_fr: their French versions, item for item} of…** (1 connections) — `pipeline/archetype_costs.py`
- **A copy without its "<key>_fr" fields: a translation never changes an input…** (1 connections) — `pipeline/archetype_costs.py`
- **SHA-256 of every run's hourly kWh and monthly gas (rounded to six decimals),…** (1 connections) — `pipeline/archetype_costs.py`
- **(English, French) pairs of a list of texts and its French list; the French is…** (1 connections) — `pipeline/archetype_costs.py`
- **Validated runs plus the reasons any run was left out.** (1 connections) — `pipeline/archetype_profiles.py`
- **All validated runs under ``root`` (default the repository's BTAP folder);…** (1 connections) — `pipeline/archetype_profiles.py`
- **Runs simulated in ``province`` whose average monthly peak is in [min_kw,…** (1 connections) — `pipeline/archetype_profiles.py`

## Relationships

- [archetype_costs.py](archetype_costs.py.md) (16 shared connections)
- [math](math.md) (7 shared connections)
- [json](json.md) (4 shared connections)
- [ArchetypeRun](ArchetypeRun.md) (3 shared connections)
- [_EnFr](_EnFr.md) (2 shared connections)
- [_build_model](_build_model.md) (2 shared connections)
- [_prepare](_prepare.md) (1 shared connections)
- [hashlib](hashlib.md) (1 shared connections)
- [number](number.md) (1 shared connections)

## Source Files

- `pipeline/archetype_costs.py`
- `pipeline/archetype_profiles.py`

## Audit Trail

- EXTRACTED: 61 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*