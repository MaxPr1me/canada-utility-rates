# build_files

> 13 nodes

## Key Concepts

- **build_files()** (10 connections) — `pipeline/export_packages.py`
- **correction_documents()** (4 connections) — `pipeline/export_packages.py`
- **_gzip()** (4 connections) — `pipeline/export_packages.py`
- **model_documents()** (4 connections) — `pipeline/export_packages.py`
- **gzip** (4 connections)
- **_stat()** (3 connections) — `pipeline/export_packages.py`
- **component_rows()** (3 connections) — `pipeline/export_packages.py`
- **_jsonl()** (3 connections) — `pipeline/export_packages.py`
- **entry()** (2 connections) — `pipeline/export_packages.py`
- **Same-date corrections with the tariff version they belong to (matched by…** (1 connections) — `pipeline/export_packages.py`
- **One line per model level (comparison aids, never tariffs or bills),…** (1 connections) — `pipeline/export_packages.py`
- **One CSV row per component (a tariff without components still gets one row, with…** (1 connections) — `pipeline/export_packages.py`
- **{file name: {"data": bytes, "content": uncompressed bytes, "records": n,…** (1 connections) — `pipeline/export_packages.py`

## Relationships

- [export_packages.py](export_packages.py.md) (11 shared connections)
- [_date_text](_date_text.md) (2 shared connections)
- [preserve_ieso_reports.py](preserve_ieso_reports.py.md) (2 shared connections)
- [BaseScraper](BaseScraper.md) (1 shared connections)
- [json](json.md) (1 shared connections)

## Source Files

- `pipeline/export_packages.py`

## Audit Trail

- EXTRACTED: 29 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*