# main

> 28 nodes

## Key Concepts

- **main()** (18 connections) — `pipeline/model_monitoring.py`
- **fingerprint()** (10 connections) — `pipeline/model_monitoring.py`
- **write_json()** (10 connections) — `pipeline/model_monitoring.py`
- **_normalize()** (8 connections) — `pipeline/model_monitoring.py`
- **read_json()** (8 connections) — `pipeline/model_monitoring.py`
- **generation_receipt()** (8 connections) — `pipeline/model_monitoring.py`
- **_json()** (8 connections) — `pipeline/model_monitoring.py`
- **Path** (8 connections)
- **input_fingerprints()** (7 connections) — `pipeline/model_monitoring.py`
- **observe_previous()** (7 connections) — `pipeline/model_monitoring.py`
- **save_cost_quarterly()** (7 connections) — `pipeline/model_monitoring.py`
- **Any** (7 connections)
- **read_evidence_archive()** (6 connections) — `pipeline/model_monitoring.py`
- **_replace_text()** (6 connections) — `pipeline/model_monitoring.py`
- **run_identity()** (5 connections) — `pipeline/model_monitoring.py`
- **save_generation_receipt()** (5 connections) — `pipeline/model_monitoring.py`
- **_model_view()** (3 connections) — `pipeline/model_monitoring.py`
- **zipfile** (3 connections)
- **reject_constant()** (1 connections) — `pipeline/model_monitoring.py`
- **Read only named JSON receipts from a small Actions artifact; never extract…** (1 connections) — `pipeline/model_monitoring.py`
- **Replace only a complete JSON document; retain earlier history on failure.** (1 connections) — `pipeline/model_monitoring.py`
- **Replace only a complete file; retain the earlier file on failure.** (1 connections) — `pipeline/model_monitoring.py`
- **Fingerprint calculation inputs, preserving first-match rules but not synthetic…** (1 connections) — `pipeline/model_monitoring.py`
- **The part of an input the models read. The heating-oil tax lines serve only the…** (1 connections) — `pipeline/model_monitoring.py`
- **Capture the replaced generation so a missed monitoring run can be disclosed…** (1 connections) — `pipeline/model_monitoring.py`
- *... and 3 more nodes in this community*

## Relationships

- [model_monitoring.py](model_monitoring.py.md) (28 shared connections)
- [json](json.md) (7 shared connections)
- [run_scrape.py](run_scrape.py.md) (5 shared connections)
- [model_cost_quarterly](model_cost_quarterly.md) (4 shared connections)
- [generate_market_pricing.py](generate_market_pricing.py.md) (2 shared connections)
- [argparse](argparse.md) (2 shared connections)
- [registry.py](registry.py.md) (2 shared connections)
- [hashlib](hashlib.md) (1 shared connections)
- [os](os.md) (1 shared connections)

## Source Files

- `pipeline/model_monitoring.py`

## Audit Trail

- EXTRACTED: 96 (98%)
- INFERRED: 2 (2%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*