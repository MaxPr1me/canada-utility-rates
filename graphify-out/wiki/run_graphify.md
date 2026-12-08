# run_graphify

> 10 nodes

## Key Concepts

- **run_graphify()** (9 connections) — `scripts/graphify_hook.py`
- **installed_version()** (8 connections) — `scripts/graphify_hook.py`
- **subprocess** (8 connections)
- **origin_repository()** (6 connections) — `pipeline/repository.py`
- **graphify_env()** (4 connections) — `scripts/graphify_hook.py`
- **parse_remote()** (3 connections) — `pipeline/repository.py`
- **OWNER/NAME of a github.com remote URL, or None for any other remote.** (1 connections) — `pipeline/repository.py`
- **OWNER/NAME from the checkout's ``origin`` remote, or None (no git, no origin,…** (1 connections) — `pipeline/repository.py`
- **Return the environment for every graphify run. PYTHONHASHSEED=0 keeps…** (1 connections) — `scripts/graphify_hook.py`
- **Run graphify in the checkout, streaming its output to the terminal.** (1 connections) — `scripts/graphify_hook.py`

## Relationships

- [os](os.md) (5 shared connections)
- [graphify_hook.py](graphify_hook.py.md) (5 shared connections)
- [Path](Path.md) (5 shared connections)
- [HookError](HookError.md) (4 shared connections)
- [export_packages.py](export_packages.py.md) (2 shared connections)
- [re](re.md) (1 shared connections)

## Source Files

- `pipeline/repository.py`
- `scripts/graphify_hook.py`

## Audit Trail

- EXTRACTED: 32 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*