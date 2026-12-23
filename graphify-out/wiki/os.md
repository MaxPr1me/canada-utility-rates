# os

> 37 nodes

## Key Concepts

- **pull_history_db.py** (25 connections) — `scripts/pull_history_db.py`
- **repository.py** (17 connections) — `pipeline/repository.py`
- **pull()** (12 connections) — `scripts/pull_history_db.py`
- **requests** (12 connections)
- **repository_or_none()** (11 connections) — `pipeline/repository.py`
- **server_url()** (10 connections) — `pipeline/repository.py`
- **download()** (9 connections) — `scripts/pull_history_db.py`
- **resolve_repository()** (9 connections) — `pipeline/repository.py`
- **resolve_asset()** (8 connections) — `scripts/pull_history_db.py`
- **RepositoryError** (6 connections) — `pipeline/repository.py`
- **PullError** (6 connections) — `scripts/pull_history_db.py`
- **origin_repository()** (6 connections) — `pipeline/repository.py`
- **tempfile** (6 connections)
- **main()** (5 connections) — `scripts/pull_history_db.py`
- **_user_agent()** (4 connections) — `scrapers/base.py`
- **file_sha256()** (4 connections) — `scripts/pull_history_db.py`
- **Path** (4 connections)
- **backup_path()** (3 connections) — `scripts/pull_history_db.py`
- **api_url()** (3 connections) — `pipeline/repository.py`
- **parse_remote()** (3 connections) — `pipeline/repository.py`
- **download_prefix()** (3 connections) — `scripts/pull_history_db.py`
- **release_api()** (3 connections) — `scripts/pull_history_db.py`
- **Path** (3 connections)
- **ValueError** (1 connections)
- **Exception** (1 connections)
- *... and 12 more nodes in this community*

## Relationships

- [BaseScraper](BaseScraper.md) (6 shared connections)
- [migrate_history.py](migrate_history.py.md) (5 shared connections)
- [preserve_ieso_reports.py](preserve_ieso_reports.py.md) (4 shared connections)
- [export_json.py](export_json.py.md) (4 shared connections)
- [archetype_costs.py](archetype_costs.py.md) (4 shared connections)
- [json](json.md) (4 shared connections)
- [export_packages.py](export_packages.py.md) (4 shared connections)
- [enmax_power.py](enmax_power.py.md) (4 shared connections)
- [representative_models.py](representative_models.py.md) (3 shared connections)
- [build_alberta_market.py](build_alberta_market.py.md) (3 shared connections)
- [graphify_hook.py](graphify_hook.py.md) (2 shared connections)
- [write_spark_gap](write_spark_gap.md) (2 shared connections)

## Source Files

- `pipeline/repository.py`
- `scrapers/base.py`
- `scripts/pull_history_db.py`

## Audit Trail

- EXTRACTED: 117 (99%)
- INFERRED: 1 (1%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*