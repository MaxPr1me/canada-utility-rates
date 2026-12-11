# write_json

> 12 nodes

## Key Concepts

- **write_json()** (10 connections) — `pipeline/model_monitoring.py`
- **Path** (8 connections)
- **save_cost_quarterly()** (7 connections) — `pipeline/model_monitoring.py`
- **read_evidence_archive()** (6 connections) — `pipeline/model_monitoring.py`
- **_replace_text()** (6 connections) — `pipeline/model_monitoring.py`
- **save_generation_receipt()** (5 connections) — `pipeline/model_monitoring.py`
- **zipfile** (3 connections)
- **Read only named JSON receipts from a small Actions artifact; never extract…** (1 connections) — `pipeline/model_monitoring.py`
- **Replace only a complete JSON document; retain earlier history on failure.** (1 connections) — `pipeline/model_monitoring.py`
- **Replace only a complete file; retain the earlier file on failure.** (1 connections) — `pipeline/model_monitoring.py`
- **A monitoring defect must not break the primary exporter; missing receipts stay…** (1 connections) — `pipeline/model_monitoring.py`
- **Rewrite the quarter-end model costs from a recorded history; True when the file…** (1 connections) — `pipeline/model_monitoring.py`

## Relationships

- [main](main.md) (8 shared connections)
- [model_monitoring.py](model_monitoring.py.md) (7 shared connections)
- [json](json.md) (2 shared connections)
- [run_scrape.py](run_scrape.py.md) (2 shared connections)
- [os](os.md) (1 shared connections)
- [build_models](build_models.md) (1 shared connections)
- [generate_market_pricing.py](generate_market_pricing.py.md) (1 shared connections)

## Source Files

- `pipeline/model_monitoring.py`

## Audit Trail

- EXTRACTED: 36 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*