# os

> 32 nodes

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
- **main()** (5 connections) — `scripts/pull_history_db.py`
- **_user_agent()** (4 connections) — `scrapers/base.py`
- **file_sha256()** (4 connections) — `scripts/pull_history_db.py`
- **Path** (4 connections)
- **backup_path()** (3 connections) — `scripts/pull_history_db.py`
- **api_url()** (3 connections) — `pipeline/repository.py`
- **download_prefix()** (3 connections) — `scripts/pull_history_db.py`
- **release_api()** (3 connections) — `scripts/pull_history_db.py`
- **Path** (3 connections)
- **ValueError** (1 connections)
- **Exception** (1 connections)
- **repository.py — the GitHub repository this checkout publishes to, without hard-…** (1 connections) — `pipeline/repository.py`
- **No usable repository identity: name the options instead of guessing one.** (1 connections) — `pipeline/repository.py`
- **OWNER/NAME by the order in the module docstring; RepositoryError when none…** (1 connections) — `pipeline/repository.py`
- *... and 7 more nodes in this community*

## Relationships

- [re](re.md) (9 shared connections)
- [fetch_heating_oil.py](fetch_heating_oil.py.md) (6 shared connections)
- [subprocess](subprocess.md) (5 shared connections)
- [os](os.md) (4 shared connections)
- [archetype_costs.py](archetype_costs.py.md) (4 shared connections)
- [build_alberta_market.py](build_alberta_market.py.md) (3 shared connections)
- [hashlib](hashlib.md) (3 shared connections)
- [pathlib](pathlib.md) (3 shared connections)
- [status](status.md) (2 shared connections)
- [json](json.md) (1 shared connections)
- [resource_monitor.py](resource_monitor.py.md) (1 shared connections)
- [main](main.md) (1 shared connections)

## Source Files

- `pipeline/repository.py`
- `scrapers/base.py`
- `scripts/pull_history_db.py`

## Audit Trail

- EXTRACTED: 104 (99%)
- INFERRED: 1 (1%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*