# main

> 19 nodes

## Key Concepts

- **main()** (18 connections) — `pipeline/model_monitoring.py`
- **input_checks()** (15 connections) — `pipeline/model_monitoring.py`
- **write_json()** (10 connections) — `pipeline/model_monitoring.py`
- **read_json()** (8 connections) — `pipeline/model_monitoring.py`
- **Path** (8 connections)
- **observe_previous()** (7 connections) — `pipeline/model_monitoring.py`
- **save_cost_quarterly()** (7 connections) — `pipeline/model_monitoring.py`
- **read_evidence_archive()** (6 connections) — `pipeline/model_monitoring.py`
- **_replace_text()** (6 connections) — `pipeline/model_monitoring.py`
- **manual_update_reviews()** (5 connections) — `pipeline/model_monitoring.py`
- **zipfile** (3 connections)
- **reject_constant()** (1 connections) — `pipeline/model_monitoring.py`
- **Read only named JSON receipts from a small Actions artifact; never extract…** (1 connections) — `pipeline/model_monitoring.py`
- **Replace only a complete JSON document; retain earlier history on failure.** (1 connections) — `pipeline/model_monitoring.py`
- **Replace only a complete file; retain the earlier file on failure.** (1 connections) — `pipeline/model_monitoring.py`
- **Capture the replaced generation so a missed monitoring run can be disclosed…** (1 connections) — `pipeline/model_monitoring.py`
- **Rewrite the quarter-end model costs from a recorded history; True when the file…** (1 connections) — `pipeline/model_monitoring.py`
- **Reuse coverage and observed-market validity rules; a documented missing model…** (1 connections) — `pipeline/model_monitoring.py`
- **Review dates of the ledger's manual-update utilities; malformed decisions are…** (1 connections) — `pipeline/model_monitoring.py`

## Relationships

- [model_monitoring.py](model_monitoring.py.md) (27 shared connections)
- [run_scrape.py](run_scrape.py.md) (5 shared connections)
- [representative_models.py](representative_models.py.md) (4 shared connections)
- [json](json.md) (3 shared connections)
- [coverage_gate.py](coverage_gate.py.md) (2 shared connections)
- [argparse](argparse.md) (2 shared connections)
- [market_pricing.py](market_pricing.py.md) (1 shared connections)
- [rate_history.py](rate_history.py.md) (1 shared connections)
- [spark_gap.py](spark_gap.py.md) (1 shared connections)
- [archetype_costs.py](archetype_costs.py.md) (1 shared connections)
- [model_cost_quarterly](model_cost_quarterly.md) (1 shared connections)
- [generate_market_pricing.py](generate_market_pricing.py.md) (1 shared connections)

## Source Files

- `pipeline/model_monitoring.py`

## Audit Trail

- EXTRACTED: 74 (99%)
- INFERRED: 1 (1%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*