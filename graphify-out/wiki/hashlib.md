# hashlib

> 36 nodes

## Key Concepts

- **pull_history_db.py** (25 connections) — `scripts/pull_history_db.py`
- **repository.py** (16 connections) — `pipeline/repository.py`
- **pull()** (12 connections) — `scripts/pull_history_db.py`
- **requests** (12 connections)
- **download()** (9 connections) — `scripts/pull_history_db.py`
- **repository_or_none()** (9 connections) — `pipeline/repository.py`
- **resolve_repository()** (9 connections) — `pipeline/repository.py`
- **server_url()** (8 connections) — `pipeline/repository.py`
- **resolve_asset()** (8 connections) — `scripts/pull_history_db.py`
- **RepositoryError** (6 connections) — `pipeline/repository.py`
- **PullError** (6 connections) — `scripts/pull_history_db.py`
- **origin_repository()** (6 connections) — `pipeline/repository.py`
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
- **repository.py — the GitHub repository this checkout publishes to, without hard-…** (1 connections) — `pipeline/repository.py`
- *... and 11 more nodes in this community*

## Relationships

- [argparse](argparse.md) (9 shared connections)
- [BaseScraper](BaseScraper.md) (6 shared connections)
- [export_packages.py](export_packages.py.md) (4 shared connections)
- [archetype_costs.py](archetype_costs.py.md) (4 shared connections)
- [fetch_heating_oil.py](fetch_heating_oil.py.md) (4 shared connections)
- [check_db_history.py](check_db_history.py.md) (3 shared connections)
- [re](re.md) (3 shared connections)
- [HookError](HookError.md) (2 shared connections)
- [archive_ontario_price.py](archive_ontario_price.py.md) (2 shared connections)
- [generate_market_pricing.py](generate_market_pricing.py.md) (2 shared connections)
- [representative_models.py](representative_models.py.md) (1 shared connections)
- [enmax_power.py](enmax_power.py.md) (1 shared connections)

## Source Files

- `pipeline/repository.py`
- `scrapers/base.py`
- `scripts/pull_history_db.py`

## Audit Trail

- EXTRACTED: 108 (99%)
- INFERRED: 1 (1%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*