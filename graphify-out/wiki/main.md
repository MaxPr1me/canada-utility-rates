# main

> 23 nodes

## Key Concepts

- **main()** (18 connections) — `pipeline/model_monitoring.py`
- **semantic_models()** (11 connections) — `pipeline/model_monitoring.py`
- **fingerprint()** (10 connections) — `pipeline/model_monitoring.py`
- **record_refresh()** (10 connections) — `pipeline/model_monitoring.py`
- **write_json()** (10 connections) — `pipeline/model_monitoring.py`
- **_normalize()** (8 connections) — `pipeline/model_monitoring.py`
- **read_json()** (8 connections) — `pipeline/model_monitoring.py`
- **generation_receipt()** (8 connections) — `pipeline/model_monitoring.py`
- **_json()** (8 connections) — `pipeline/model_monitoring.py`
- **input_fingerprints()** (7 connections) — `pipeline/model_monitoring.py`
- **observe_previous()** (7 connections) — `pipeline/model_monitoring.py`
- **validate_history()** (7 connections) — `pipeline/model_monitoring.py`
- **Any** (7 connections)
- **run_identity()** (5 connections) — `pipeline/model_monitoring.py`
- **_check_benchmark()** (3 connections) — `pipeline/model_monitoring.py`
- **reject_constant()** (1 connections) — `pipeline/model_monitoring.py`
- **Replace only a complete JSON document; retain earlier history on failure.** (1 connections) — `pipeline/model_monitoring.py`
- **Fingerprint calculation inputs, preserving first-match rules but not synthetic…** (1 connections) — `pipeline/model_monitoring.py`
- **Project the supported export, not its timestamps, machine paths or opt-in…** (1 connections) — `pipeline/model_monitoring.py`
- **Capture the replaced generation so a missed monitoring run can be disclosed…** (1 connections) — `pipeline/model_monitoring.py`
- **Success comes from the producer, never from an unchanged output file.** (1 connections) — `pipeline/model_monitoring.py`
- **Corrupt or incompatible history cannot be silently reset or extended.** (1 connections) — `pipeline/model_monitoring.py`
- **Advance the last-reported baseline only after an explicitly successful,…** (1 connections) — `pipeline/model_monitoring.py`

## Relationships

- [model_monitoring.py](model_monitoring.py.md) (23 shared connections)
- [Path](Path.md) (8 shared connections)
- [run_scrape.py](run_scrape.py.md) (7 shared connections)
- [workflow_checks](workflow_checks.md) (6 shared connections)
- [Any](Any.md) (4 shared connections)
- [market_pricing.py](market_pricing.py.md) (1 shared connections)
- [hashlib](hashlib.md) (1 shared connections)
- [argparse](argparse.md) (1 shared connections)
- [os](os.md) (1 shared connections)
- [gas_runs](gas_runs.md) (1 shared connections)

## Source Files

- `pipeline/model_monitoring.py`

## Audit Trail

- EXTRACTED: 92 (98%)
- INFERRED: 2 (2%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*