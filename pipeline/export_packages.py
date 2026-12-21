"""
export_packages.py — AI-ready download packages (JSONL and CSV) built from the published site data.

Owner decision of 2026-12-08 (project completion brief, "AI-ready downloads"): versioned JSONL and CSV packages,
published as GitHub releases named ``data-exports-...`` and linked from the site. No hosted API. The packages are
built only from files a data workflow has already published and committed (``site/data/rates.json``,
``rate_history_revisions.json``, ``representative_models.json`` and ``summary.json``), so this module never reads
or writes the history database and is never a second writer.

Contents (schema version 1):

- ``tariffs-current.jsonl.gz`` / ``.csv.gz``: the live tariff versions in effect on the package date (``as_of``). For
  each tariff (utility, tariff name, customer class: the key the site and the models use) the newest version whose
  effective date is not after ``as_of`` is current when it is live and has not ended; when that newest version is
  an estimate the tariff has no current version here, exactly as on the site and in the models.
- ``tariffs-history.jsonl.gz`` / ``.csv.gz``: every stored live version with its ``version_status`` (current,
  ended, superseded or future). Same-date corrections, which ``rates.json`` cannot show, are in
  ``tariff-corrections.jsonl.gz`` / ``.csv.gz`` (from the Monthly Scrape's revisions export).
- ``models.jsonl`` / ``models.csv`` and ``model-contributors.csv``: the representative models, one row per model
  level, labelled ``provenance: "modeled"`` (comparison aids, never tariffs or bills; estimated market energy and
  interim rates flagged). Simulated building archetypes are never included.
- ``manifest.json`` (source generation, digests, counts), ``schema.json`` and a bilingual ``README.md``.

Estimates (``provenance`` other than ``live``) never enter any file; they stay in the database. Every component
keeps its own fields: values are never flattened or totalled, a published zero stays 0, a market-linked charge
without a number is ``value_kind: "variable"`` and any other missing number is ``"not_stated"`` (never 0). In the
CSVs a null is an empty cell, and text that could start a spreadsheet formula gets a leading apostrophe (numbers
are never altered). The build fails closed (``PackageError``) when an input is missing or malformed or when the
models, revisions and summary do not belong to the same data generation as ``rates.json``.

Usage:
    python -m pipeline.export_packages --out dist/data-exports [--as-of YYYY-MM-DD]
    python -m pipeline.export_packages --dry-run          # build in a temporary folder, print, keep nothing
"""

from __future__ import annotations

import argparse
import csv
import gzip
import hashlib
import io
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
from collections import defaultdict
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any, Iterable, Optional

PROJECT_ROOT = Path(__file__).resolve().parent.parent
SITE_DATA = PROJECT_ROOT / "site" / "data"
SCHEMA_VERSION = 1
PACKAGE = "canada-utility-rates-data-exports"
TAG_PREFIX = "data-exports-"
ISO_DATE = re.compile(r"^\d{4}-\d{2}-\d{2}")
FORMULA_START = ("=", "+", "-", "@", "\t", "\r")

TARIFF_FIELDS = (
    "tariff_version_id", "tariff_key", "version_status", "province", "utility_name", "utility_type",
    "tariff_name", "tariff_code", "customer_class", "sub_class", "rate_structure", "description", "eligibility",
    "demand_min_kw", "demand_max_kw", "usage_min", "usage_max", "usage_unit", "effective_date", "end_date",
    "confidence", "provenance", "source_url", "source_page", "first_stored_at", "last_stored_scrape_run_id", "notes",
)
COMPONENT_FIELDS = (
    "component_index", "component_type", "component_name", "sub_component", "value_kind", "charge_value",
    "charge_unit", "charge_currency", "tier_number", "tier_threshold", "tier_unit", "tou_period", "tou_hours",
    "season", "season_months", "demand_threshold_kw", "demand_unit", "market_reference", "market_source_url",
    "component_effective_date", "component_end_date", "in_effect_on_as_of", "component_source_url",
    "component_source_detail", "component_confidence", "component_notes",
)
CORRECTION_FIELDS = (
    "tariff_version_id", "province", "utility_name", "tariff_name", "tariff_effective_date", "component_type",
    "component_name", "charge_unit", "tier_number", "tou_period", "season", "sub_component", "effective_date",
    "value", "revised_on", "earlier_values",
)
MODEL_FIELDS = (
    "model_id", "province", "fuel", "sector", "structure", "size_band", "model_label", "provenance", "model_state",
    "cost_basis", "energy_status", "level_id", "level_role", "kwh", "kw", "quantity", "unit",
    "median_before_tax", "min_before_tax", "p25_before_tax", "p75_before_tax", "max_before_tax", "n_before_tax",
    "median_with_tax_and_rebates", "min_with_tax_and_rebates", "p25_with_tax_and_rebates",
    "p75_with_tax_and_rebates", "max_with_tax_and_rebates", "n_with_tax_and_rebates", "closest_utility",
    "estimated_market_energy", "estimated_market_energy_price_per_kwh", "estimated_market_energy_cost",
    "after_subsidy_available", "after_subsidy_median_before_tax", "after_subsidy_reason",
    "benchmark_available", "benchmark_median_before_tax", "interim_utilities", "utilities_in_province",
    "utilities_contributing", "warnings", "method", "method_version", "models_as_of",
)
CONTRIBUTOR_FIELDS = (
    "model_id", "level_id", "utility", "cost_before_tax", "cost_with_tax_and_rebates",
    "cost_after_subsidy_before_tax", "estimated_market_energy", "interim", "record_ids",
)
STATUSES = ("current", "ended", "superseded", "future")


class PackageError(ValueError):
    """An input is missing, malformed or from another data generation: nothing is published."""


# ── Inputs ────────────────────────────────────────────────────


def _read_json(path: Path, label: str) -> Any:
    try:
        with open(path, encoding="utf-8") as fh:
            return json.load(fh)
    except FileNotFoundError:
        raise PackageError(f"{label} is missing: {path}") from None
    except (OSError, ValueError) as exc:
        raise PackageError(f"{label} cannot be read ({type(exc).__name__}: {exc})") from None


def _sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _date_text(value: Any) -> Optional[str]:
    """The ISO date part of a stored date, or None; anything else is a malformed input."""
    if value in (None, ""):
        return None
    text = str(value)
    if not ISO_DATE.match(text):
        raise PackageError(f"not an ISO date: {value!r}")
    return text[:10]


def _number(value: Any, where: str) -> Optional[float]:
    if value is None:
        return None
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
        raise PackageError(f"{where}: not a finite number: {value!r}")
    return value


def tariff_key(record: dict) -> str:
    """The site's and the models' tariff identity across versions: utility, tariff name and customer class."""
    return "|".join((record.get("utility_name") or "", record.get("name") or "", record.get("customer_class") or ""))


def load_inputs(site_data: Path) -> dict:
    """Read and check the four published files; fail closed on anything malformed."""
    paths = {name: Path(site_data) / name for name in
             ("rates.json", "rate_history_revisions.json", "representative_models.json", "summary.json")}
    raw = {}
    for name, path in paths.items():
        try:
            raw[name] = path.read_bytes()
        except FileNotFoundError:
            raise PackageError(f"site/data/{name} is missing") from None
    rates = _read_json(paths["rates.json"], "rates.json")
    if not isinstance(rates, list) or not rates:
        raise PackageError("rates.json is not a non-empty list of tariff versions")
    seen: set[int] = set()
    for record in rates:
        if not isinstance(record, dict) or not isinstance(record.get("id"), int):
            raise PackageError("rates.json holds a record without an integer id")
        if record["id"] in seen:
            raise PackageError(f"rates.json repeats tariff version id {record['id']}")
        seen.add(record["id"])
        if record.get("provenance") == "live":
            for field in ("utility_name", "province", "name", "utility_type"):
                if not record.get(field):
                    raise PackageError(f"live tariff version {record['id']} has no {field}")
            _date_text(record.get("effective_date"))
            _date_text(record.get("end_date"))
            if not isinstance(record.get("components"), list):
                raise PackageError(f"live tariff version {record['id']} has no component list")
    revisions = _read_json(paths["rate_history_revisions.json"], "rate_history_revisions.json")
    if not isinstance(revisions, dict) or revisions.get("kind") != "rate_history_revisions" \
            or not isinstance(revisions.get("revisions"), list):
        raise PackageError("rate_history_revisions.json is not a revisions document")
    models = _read_json(paths["representative_models.json"], "representative_models.json")
    if not isinstance(models, dict) or not isinstance(models.get("models"), list) or not models.get("method_version"):
        raise PackageError("representative_models.json is not a models document")
    summary = _read_json(paths["summary.json"], "summary.json")
    if not isinstance(summary, dict):
        raise PackageError("summary.json is not an object")
    return {"rates": rates, "revisions": revisions, "models": models, "summary": summary,
            "digests": {f"site/data/{name}": {"sha256": _sha256(data), "bytes": len(data)}
                        for name, data in sorted(raw.items())}}


def check_generation(inputs: dict) -> dict:
    """The models, revisions and summary must describe the same data generation as rates.json.

    The models record how many latest live records they read and the newest creation time among them (the
    representative-model engine's own selection). Every stored tariff upserts its ``scrape_run_id`` and appends a
    ``historical_snapshots`` row together, so the revisions' newest snapshot must match the newest ``scrape_run_id``
    in ``rates.json`` and cannot be newer than the summary's last scrape run. A targeted run that stores zero valid
    records advances ``summary.json`` without adding a snapshot, so ``last_run`` may be ahead of both while all
    three files still belong to one export.
    """
    from pipeline.representative_models import latest_live_records

    live = latest_live_records(inputs["rates"])
    created = [str(r["created_at"]) for r in live if r.get("created_at")]
    model_input = inputs["models"].get("input") or {}
    problems = []
    if model_input.get("records_considered") != len(live):
        problems.append(f"the models read {model_input.get('records_considered')} live records, rates.json has "
                        f"{len(live)}")
    if model_input.get("latest_record_created_at") != (max(created) if created else None):
        problems.append(f"the models' newest record ({model_input.get('latest_record_created_at')}) differs from "
                        f"rates.json ({max(created) if created else None})")
    last_run = (inputs["summary"].get("last_scrape_run") or {}).get("id")
    snapshot_run = (inputs["revisions"].get("latest_snapshot") or {}).get("scrape_run_id")
    rate_runs = [r["scrape_run_id"] for r in inputs["rates"]
                 if isinstance(r.get("scrape_run_id"), int) and not isinstance(r.get("scrape_run_id"), bool)]
    max_rate_run = max(rate_runs) if rate_runs else None
    if not isinstance(last_run, int) or isinstance(last_run, bool):
        problems.append("summary.json has no last scrape run")
    elif (not isinstance(snapshot_run, int) or isinstance(snapshot_run, bool)
          or max_rate_run is None or snapshot_run != max_rate_run or max_rate_run > last_run):
        problems.append(f"the revisions' newest snapshot (scrape run {snapshot_run}) does not match rates.json "
                        f"(newest stored scrape run {max_rate_run}) and summary.json (last scrape run {last_run})")
    if problems:
        raise PackageError("mixed data generations: " + "; ".join(problems))
    models = inputs["models"]
    return {"last_scrape_run": inputs["summary"].get("last_scrape_run"),
            "rates_exported_at": inputs["summary"].get("last_updated"),
            "revisions_latest_snapshot": inputs["revisions"].get("latest_snapshot"),
            "models": {"generated_at": models.get("generated_at"), "as_of": models.get("as_of"),
                       "method_version": models.get("method_version"),
                       "records_considered": model_input.get("records_considered"),
                       "latest_record_created_at": model_input.get("latest_record_created_at")}}


# ── Tariffs ───────────────────────────────────────────────────


def version_statuses(rates: list[dict], as_of: str) -> dict[int, str]:
    """version_status of every live version on ``as_of`` (see the module docstring)."""
    groups: dict[str, list[dict]] = defaultdict(list)
    for record in rates:
        groups[tariff_key(record)].append(record)
    statuses: dict[int, str] = {}
    for versions in groups.values():
        started = [v for v in versions if (_date_text(v.get("effective_date")) or "") <= as_of]
        # Newest effective date first; the database keeps one version per utility, name and date, so the id only
        # breaks a tie between two utilities sharing a display name.
        newest = max(started, key=lambda v: (_date_text(v.get("effective_date")) or "", v["id"])) if started else None
        for version in versions:
            if version.get("provenance") != "live":
                continue
            if (_date_text(version.get("effective_date")) or "") > as_of:
                statuses[version["id"]] = "future"
            elif version is newest:
                end = _date_text(version.get("end_date"))
                statuses[version["id"]] = "ended" if end and end < as_of else "current"
            else:
                statuses[version["id"]] = "superseded"
    return statuses


def value_kind(component: dict) -> str:
    if component.get("charge_value") is not None:
        return "number"
    return "variable" if component.get("market_reference") else "not_stated"


def tariff_document(record: dict, status: str, as_of: str) -> dict:
    """One JSONL line: a stored live tariff version with every component as published."""
    version_id = record["id"]
    document = {
        "tariff_version_id": version_id, "tariff_key": tariff_key(record), "version_status": status,
        "province": record.get("province"), "utility_name": record.get("utility_name"),
        "utility_type": record.get("utility_type"), "tariff_name": record.get("name"),
        "tariff_code": record.get("tariff_code"), "customer_class": record.get("customer_class"),
        "sub_class": record.get("sub_class"), "rate_structure": record.get("rate_structure"),
        "description": record.get("description"), "eligibility": record.get("eligibility"),
        "demand_min_kw": _number(record.get("demand_min_kw"), f"version {version_id} demand_min_kw"),
        "demand_max_kw": _number(record.get("demand_max_kw"), f"version {version_id} demand_max_kw"),
        "usage_min": _number(record.get("usage_min"), f"version {version_id} usage_min"),
        "usage_max": _number(record.get("usage_max"), f"version {version_id} usage_max"),
        "usage_unit": record.get("usage_unit"),
        "effective_date": _date_text(record.get("effective_date")), "end_date": _date_text(record.get("end_date")),
        "confidence": record.get("confidence"), "provenance": "live", "source_url": record.get("source_url"),
        "source_page": record.get("source_page"), "first_stored_at": record.get("created_at"),
        "last_stored_scrape_run_id": record.get("scrape_run_id"), "notes": record.get("notes"),
    }
    tariff_start = document["effective_date"] or ""
    components = []
    for index, component in enumerate(record.get("components") or []):
        start = _date_text(component.get("effective_date"))
        end = _date_text(component.get("end_date"))
        where = f"version {version_id} component {index}"
        components.append({
            "component_index": index, "component_type": component.get("component_type"),
            "component_name": component.get("component_name"), "sub_component": component.get("sub_component"),
            "value_kind": value_kind(component), "charge_value": _number(component.get("charge_value"), where),
            "charge_unit": component.get("charge_unit"), "charge_currency": component.get("charge_currency"),
            "tier_number": component.get("tier_number"),
            "tier_threshold": _number(component.get("tier_threshold"), where),
            "tier_unit": component.get("tier_unit"), "tou_period": component.get("tou_period"),
            "tou_hours": component.get("tou_hours"), "season": component.get("season"),
            "season_months": component.get("season_months"),
            "demand_threshold_kw": _number(component.get("demand_threshold_kw"), where),
            "demand_unit": component.get("demand_unit"), "market_reference": component.get("market_reference"),
            "market_source_url": component.get("market_source_url"), "component_effective_date": start,
            "component_end_date": end, "in_effect_on_as_of": (start or tariff_start) <= as_of and not (end and end < as_of),
            "component_source_url": component.get("source_url"), "component_source_detail": component.get("source_detail"),
            "component_confidence": component.get("confidence"), "component_notes": component.get("notes"),
        })
    document["components"] = components
    return document


def tariff_documents(rates: list[dict], as_of: str) -> list[dict]:
    """Every live version, in a stable order: province, utility, tariff name, class, effective date, id."""
    statuses = version_statuses(rates, as_of)
    live = [r for r in rates if r.get("provenance") == "live"]
    live.sort(key=lambda r: (r.get("province") or "", r.get("utility_name") or "", r.get("name") or "",
                             r.get("customer_class") or "", _date_text(r.get("effective_date")) or "", r["id"]))
    return [tariff_document(record, statuses[record["id"]], as_of) for record in live]


def correction_documents(revisions: dict, rates: list[dict]) -> list[dict]:
    """Same-date corrections with the tariff version they belong to (matched by utility, name and date)."""
    versions = {(r.get("utility_name"), r.get("province"), r.get("name"), _date_text(r.get("effective_date"))): r["id"]
                for r in rates if r.get("provenance") == "live"}
    documents = []
    for revision in revisions["revisions"]:
        key = (revision.get("utility_name"), revision.get("province"), revision.get("tariff_name"),
               _date_text(revision.get("tariff_effective_date")))
        documents.append({
            "tariff_version_id": versions.get(key), "province": revision.get("province"),
            "utility_name": revision.get("utility_name"), "tariff_name": revision.get("tariff_name"),
            "tariff_effective_date": _date_text(revision.get("tariff_effective_date")),
            "component_type": revision.get("component_type"), "component_name": revision.get("component_name"),
            "charge_unit": revision.get("charge_unit"), "tier_number": revision.get("tier_number"),
            "tou_period": revision.get("tou_period"), "season": revision.get("season"),
            "sub_component": revision.get("sub_component"), "effective_date": _date_text(revision.get("effective_date")),
            "value": revision.get("value"), "revised_on": revision.get("revised_on"),
            "earlier_values": [{"value": e.get("value"), "first_stored": e.get("first_stored"),
                                "last_stored": e.get("last_stored")} for e in revision.get("earlier") or []],
        })
    return documents


# ── Models ────────────────────────────────────────────────────


def _stat(block: Any, name: str) -> Any:
    return block.get(name) if isinstance(block, dict) else None


def model_documents(models: dict) -> list[dict]:
    """One line per model level (comparison aids, never tariffs or bills), contributors nested.

    A model without a priced level (the >= 5,000 kW component buckets have no approved example customer yet, and a
    model can be not computable) still appears once, with level_id and every cost null, so its state, warnings and
    method are never silently dropped.
    """
    documents = []
    for model in models["models"]:
        key = model.get("key") or {}
        interim = sorted({entry.get("utility") for entry in model.get("interim") or [] if entry.get("utility")})
        coverage = model.get("coverage") or {}
        for level in model.get("levels") or [{}]:
            before, with_tax = level.get("without_tax"), level.get("with_tax")
            estimate = level.get("market_energy_estimate")
            after = level.get("after_subsidy")
            benchmark = level.get("market_benchmark")
            closest = level.get("closest_utility")
            documents.append({
                "model_id": model.get("id"), "province": key.get("province"), "fuel": key.get("fuel"),
                "sector": key.get("sector"), "structure": key.get("structure"), "size_band": key.get("size_band"),
                "model_label": model.get("label"), "provenance": "modeled", "model_state": model.get("state"),
                "cost_basis": model.get("cost_basis"), "energy_status": (model.get("energy") or {}).get("status"),
                "level_id": level.get("id"), "level_role": level.get("role"), "kwh": level.get("kwh"),
                "kw": level.get("kw"), "quantity": level.get("quantity"), "unit": level.get("unit"),
                **{f"{stat}_before_tax": _stat(before, stat) for stat in ("median", "min", "p25", "p75", "max", "n")},
                **{f"{stat}_with_tax_and_rebates": _stat(with_tax, stat)
                   for stat in ("median", "min", "p25", "p75", "max", "n")},
                "closest_utility": closest.get("utility") if isinstance(closest, dict) else closest,
                "estimated_market_energy": isinstance(estimate, dict),
                "estimated_market_energy_price_per_kwh": _stat(estimate, "price_per_kwh"),
                "estimated_market_energy_cost": _stat(estimate, "cost"),
                "after_subsidy_available": _stat(after, "available") if isinstance(after, dict) else None,
                "after_subsidy_median_before_tax": _stat(_stat(after, "without_tax"), "median"),
                "after_subsidy_reason": _stat(after, "reason"),
                "benchmark_available": _stat(benchmark, "available") if isinstance(benchmark, dict) else None,
                "benchmark_median_before_tax": _stat(_stat(benchmark, "without_tax"), "median"),
                "interim_utilities": interim, "utilities_in_province": coverage.get("utilities_in_province"),
                "utilities_contributing": coverage.get("utilities_contributing"),
                "warnings": [str(w) for w in model.get("warnings") or []], "method": model.get("method"),
                "method_version": models.get("method_version"), "models_as_of": models.get("as_of"),
                "contributors": [{
                    "utility": row.get("utility"), "cost_before_tax": row.get("cost_without_tax"),
                    "cost_with_tax_and_rebates": row.get("cost_with_tax"),
                    "cost_after_subsidy_before_tax": row.get("cost_after_subsidy"),
                    "estimated_market_energy": row.get("estimated_market_energy"),
                    "interim": bool(row.get("interim")),
                    "record_ids": [r for r in row.get("records") or [] if isinstance(r, int)],
                } for row in level.get("utilities") or []],
            })
    return documents


# ── Writing ───────────────────────────────────────────────────


def _jsonl(documents: Iterable[dict]) -> bytes:
    return b"".join(json.dumps(d, ensure_ascii=False, sort_keys=False, allow_nan=False).encode("utf-8") + b"\n"
                    for d in documents)


def csv_cell(value: Any) -> str:
    """A CSV cell: empty for null, true/false, the shortest round-trip number, JSON for lists and objects, and text
    with a leading apostrophe when it could start a spreadsheet formula (numbers are never altered)."""
    if value is None:
        return ""
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, (int, float)):
        return repr(value)
    if isinstance(value, (list, dict)):
        return json.dumps(value, ensure_ascii=False)
    text = str(value)
    return "'" + text if text.startswith(FORMULA_START) else text


def _csv(fields: tuple[str, ...], rows: Iterable[dict]) -> bytes:
    buffer = io.StringIO()
    writer = csv.writer(buffer, lineterminator="\n")
    writer.writerow(fields)
    for row in rows:
        writer.writerow([csv_cell(row.get(field)) for field in fields])
    return buffer.getvalue().encode("utf-8")


def component_rows(documents: list[dict]) -> Iterable[dict]:
    """One CSV row per component (a tariff without components still gets one row, with empty component cells)."""
    for document in documents:
        tariff = {field: document[field] for field in TARIFF_FIELDS}
        for component in document["components"] or [{}]:
            yield {**tariff, **component}


def _gzip(data: bytes) -> bytes:
    buffer = io.BytesIO()
    with gzip.GzipFile(filename="", mode="wb", fileobj=buffer, mtime=0, compresslevel=9) as fh:
        fh.write(data)
    return buffer.getvalue()


def build_files(inputs: dict, as_of: str) -> dict[str, dict]:
    """{file name: {"data": bytes, "content": uncompressed bytes, "records": n, "format": ..., "description": ...}}."""
    tariffs = tariff_documents(inputs["rates"], as_of)
    current = [d for d in tariffs if d["version_status"] == "current"]
    corrections = correction_documents(inputs["revisions"], inputs["rates"])
    models = model_documents(inputs["models"])
    contributors = [{"model_id": m["model_id"], "level_id": m["level_id"], **c} for m in models
                    for c in m["contributors"]]
    model_rows = [{k: v for k, v in m.items() if k != "contributors"} for m in models]

    def entry(content: bytes, records: int, fmt: str, description: str, compress: bool = False) -> dict:
        return {"data": _gzip(content) if compress else content, "content": content, "records": records,
                "format": fmt + ("+gzip" if compress else ""), "description": description}

    current_rows = list(component_rows(current))
    history_rows = list(component_rows(tariffs))
    # Tariff files repeat long eligibility and note text, so they are gzipped (about 20 times smaller). The
    # corrections are gzipped too: with no corrections their JSONL would be empty, and GitHub refuses an empty
    # release asset (the first publication failed on it, 2026-12-08), while a gzip stream is never empty.
    return {
        "tariffs-current.jsonl.gz": entry(_jsonl(current), len(current), "jsonl",
                                          "Live tariff versions in effect on as_of, one per line, components nested.",
                                          True),
        "tariffs-current.csv.gz": entry(_csv(TARIFF_FIELDS + COMPONENT_FIELDS, current_rows), len(current_rows),
                                        "csv", "The same versions, one row per component.", True),
        "tariffs-history.jsonl.gz": entry(_jsonl(tariffs), len(tariffs), "jsonl",
                                          "Every stored live tariff version with its version_status.", True),
        "tariffs-history.csv.gz": entry(_csv(TARIFF_FIELDS + COMPONENT_FIELDS, history_rows), len(history_rows), "csv",
                                        "The same versions, one row per component.", True),
        "tariff-corrections.jsonl.gz": entry(_jsonl(corrections), len(corrections), "jsonl",
                                             "Same-date corrections: a stored line whose value was later corrected.",
                                             True),
        "tariff-corrections.csv.gz": entry(_csv(CORRECTION_FIELDS, corrections), len(corrections), "csv",
                                           "The same corrections; earlier_values is a JSON list.", True),
        "models.jsonl": entry(_jsonl(models), len(models), "jsonl",
                              "Representative model levels (modeled comparison aids, not tariffs or bills)."),
        "models.csv": entry(_csv(MODEL_FIELDS, model_rows), len(model_rows), "csv", "The same model levels."),
        "model-contributors.csv": entry(_csv(CONTRIBUTOR_FIELDS, contributors), len(contributors), "csv",
                                        "Each contributing utility's cost at each model level."),
    }


def content_digest(files: dict[str, dict]) -> str:
    """Identity of a package's data: the uncompressed contents only, so a rebuild of the same data is the same
    version whatever the build time or the platform's gzip."""
    lines = "".join(f"{name}:{_sha256(files[name]['content'])}\n" for name in sorted(files))
    return _sha256(lines.encode("utf-8"))


def package_tag(as_of: str, digest: str) -> str:
    return f"{TAG_PREFIX}{as_of}-{digest[:12]}"


def _git_commit() -> Optional[str]:
    try:
        return subprocess.run(["git", "rev-parse", "HEAD"], cwd=PROJECT_ROOT, capture_output=True, text=True,
                              check=True, timeout=30).stdout.strip() or None
    except (OSError, subprocess.SubprocessError):
        return None


def build_package(site_data: Path, out_dir: Path, *, as_of: Optional[str] = None, repository: Optional[str] = None,
                  commit: Optional[str] = None, built_at: Optional[str] = None) -> dict:
    """Validate the inputs, write every file to ``out_dir`` (created, must be empty) and return the manifest."""
    as_of = as_of or datetime.now(timezone.utc).date().isoformat()
    date.fromisoformat(as_of)
    inputs = load_inputs(site_data)
    generation = check_generation(inputs)
    files = build_files(inputs, as_of)
    empty = [name for name, f in files.items() if not f["data"]]
    if empty:
        raise PackageError(f"{', '.join(empty)} would be empty, and GitHub refuses an empty release asset")
    digest = content_digest(files)
    tag = package_tag(as_of, digest)
    counts = {
        "tariff_versions": files["tariffs-history.jsonl.gz"]["records"],
        "current_tariffs": files["tariffs-current.jsonl.gz"]["records"],
        "current_components": files["tariffs-current.csv.gz"]["records"],
        "corrections": files["tariff-corrections.jsonl.gz"]["records"],
        "model_levels": files["models.jsonl"]["records"],
        "models": len({json.loads(line)["model_id"] for line in files["models.jsonl"]["content"].splitlines()}),
    }
    statuses = defaultdict(int)
    for line in files["tariffs-history.jsonl.gz"]["content"].splitlines():
        statuses[json.loads(line)["version_status"]] += 1
    counts["versions_by_status"] = {status: statuses.get(status, 0) for status in STATUSES}
    manifest = {
        "package": PACKAGE, "schema_version": SCHEMA_VERSION, "version": tag, "as_of": as_of,
        "built_at": built_at or datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "content_digest": digest,
        "source": {"repository": repository or os.environ.get("GITHUB_REPOSITORY") or None,
                   "commit": commit or os.environ.get("GITHUB_SHA") or _git_commit(),
                   "files": inputs["digests"], **generation},
        "files": [{"name": name, "format": f["format"], "bytes": len(f["data"]), "sha256": _sha256(f["data"]),
                   "content_sha256": _sha256(f["content"]), "records": f["records"], "description": f["description"]}
                  for name, f in files.items()],
        "counts": counts,
        "notes": NOTES,
    }
    out_dir = Path(out_dir)
    if out_dir.exists() and any(out_dir.iterdir()):
        raise PackageError(f"{out_dir} is not empty; packages are written to a fresh folder")
    out_dir.mkdir(parents=True, exist_ok=True)
    for name, f in files.items():
        (out_dir / name).write_bytes(f["data"])
    (out_dir / "schema.json").write_text(json.dumps(schema_document(), ensure_ascii=False, indent=1) + "\n",
                                         encoding="utf-8", newline="\n")
    (out_dir / "README.md").write_text(README, encoding="utf-8", newline="\n")
    (out_dir / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1) + "\n",
                                           encoding="utf-8", newline="\n")
    return manifest


NOTES = [
    "Only live records: read from, or checked against, an official source. Estimates never appear here.",
    "Charges are published one by one and never totalled. A null value is never zero: value_kind says whether a "
    "charge has a number, follows a market price ('variable') or has no stated number ('not_stated').",
    "Representative models are modeled comparison aids (provenance 'modeled'), never tariffs, quotes or bills.",
    "Dates are ISO 8601; first_stored_at is UTC. Amounts are in the stated unit and currency (CAD unless stated).",
]


def _field_descriptions() -> dict[str, str]:
    return {
        "tariff_version_id": "Stable id of one stored tariff version (one per utility, tariff name and effective date).",
        "tariff_key": "Identity across versions: utility_name|tariff_name|customer_class (the site's and models' key).",
        "version_status": "current, ended (newest version, end date passed), superseded (a newer version is stored) "
                          "or future (effective after as_of).",
        "first_stored_at": "When this version was first stored (UTC), not a verification date.",
        "last_stored_scrape_run_id": "The newest scrape run that stored this same version.",
        "component_index": "Position of the component in its stored version (stable while the version is unchanged).",
        "value_kind": "number, variable (follows market_reference, no fixed value) or not_stated (no number stored).",
        "charge_value": "The published amount in charge_unit; null when value_kind is not number. 0 is a real zero.",
        "in_effect_on_as_of": "Whether the component's own dates (else the tariff's) include as_of.",
        "earlier_values": "The values this line held before the correction, with when each was first and last stored.",
        "provenance": "live for tariffs (official source); modeled for representative models.",
        "estimated_market_energy": "Models: the level includes estimated market energy (method 7S-2), labelled "
                                   "estimated; contributors: that utility's estimated energy details.",
        "after_subsidy_median_before_tax": "Territorial models: the median after automatic subsidies, before tax.",
        "benchmark_median_before_tax": "Historical market benchmark (same use every hour), a comparison only.",
    }


def schema_document() -> dict:
    """Machine-readable column lists for every file (types are JSON types; CSV cells follow csv_cell())."""
    def columns(fields: tuple[str, ...]) -> list[dict]:
        notes = _field_descriptions()
        return [{"name": field, **({"description": notes[field]} if field in notes else {})} for field in fields]
    return {
        "package": PACKAGE, "schema_version": SCHEMA_VERSION,
        "files": {
            "tariffs-current.jsonl.gz": {"record": "tariff version", "fields": columns(TARIFF_FIELDS),
                                         "components": columns(COMPONENT_FIELDS)},
            "tariffs-history.jsonl.gz": {"record": "tariff version", "same_as": "tariffs-current.jsonl.gz"},
            "tariffs-current.csv.gz": {"row": "component (tariff fields repeated)",
                                       "columns": columns(TARIFF_FIELDS + COMPONENT_FIELDS)},
            "tariffs-history.csv.gz": {"row": "component (tariff fields repeated)", "same_as": "tariffs-current.csv.gz"},
            "tariff-corrections.jsonl.gz": {"record": "same-date correction", "fields": columns(CORRECTION_FIELDS)},
            "tariff-corrections.csv.gz": {"row": "same-date correction", "columns": columns(CORRECTION_FIELDS)},
            "models.jsonl": {"record": "model level (a model without a priced level appears once, level_id null)",
                             "fields": columns(MODEL_FIELDS), "contributors": columns(CONTRIBUTOR_FIELDS[2:])},
            "models.csv": {"row": "model level", "columns": columns(MODEL_FIELDS)},
            "model-contributors.csv": {"row": "contributor at a model level", "columns": columns(CONTRIBUTOR_FIELDS)},
        },
        "csv": {"encoding": "UTF-8", "line_end": "LF", "null": "empty cell", "boolean": "true/false",
                "lists_and_objects": "JSON text",
                "formula_guard": "text starting with = + - @ tab or CR gets a leading apostrophe; numbers unchanged"},
    }


README = """# Canada Utility Rates: data downloads / Téléchargements de données

## English

Versioned packages of the live tariffs and representative models published by Canada Utility Rates. Each
GitHub release named `data-exports-<date>-<digest>` holds one package; `manifest.json` names the data
generation it came from and the SHA-256 of every file.

- `tariffs-current.jsonl.gz` / `.csv.gz`: live tariff versions in effect on the package date (`as_of`).
- `tariffs-history.jsonl.gz` / `.csv.gz`: every stored live tariff version, with `version_status`
  (`current`, `ended`, `superseded`, `future`).
- `tariff-corrections.jsonl.gz` / `.csv.gz`: same-date corrections (a stored value later corrected for the same date).
- `models.jsonl` / `.csv`, `model-contributors.csv`: representative models, one row per model level (a model
  without a priced level appears once, with `level_id` empty).
- `schema.json`: every field; `manifest.json`: source generation, counts and digests.

Rules: only live records (read from an official source); estimates are never included. Every charge keeps its
own row with its unit, dates and conditions, and nothing is totalled. A missing number is never zero:
`value_kind` is `number`, `variable` (follows a market price) or `not_stated`. In the CSV files a null is an
empty cell and text that could start a spreadsheet formula has a leading apostrophe. Representative models are
comparison aids (`provenance: "modeled"`), never tariffs, quotes or bills; estimated market energy and interim
rates are flagged. Check the official source before relying on a value. Utility and regulator rates and documents
remain the property of their publishers.

## Français

Ensembles versionnés des tarifs en direct et des modèles représentatifs publiés par Canada Utility Rates.
Chaque version GitHub nommée `data-exports-<date>-<empreinte>` contient un ensemble; `manifest.json` indique la
génération de données d'origine et l'empreinte SHA-256 de chaque fichier.

- `tariffs-current.jsonl.gz` / `.csv.gz` : versions de tarifs en direct en vigueur à la date de l'ensemble (`as_of`).
- `tariffs-history.jsonl.gz` / `.csv.gz` : toutes les versions en direct enregistrées, avec `version_status`
  (`current` en vigueur, `ended` terminée, `superseded` remplacée, `future` à venir).
- `tariff-corrections.jsonl.gz` / `.csv.gz` : corrections à même date (valeur enregistrée corrigée plus tard).
- `models.jsonl` / `.csv`, `model-contributors.csv` : modèles représentatifs, une ligne par niveau (un modèle
  sans niveau chiffré figure une fois, avec `level_id` vide).
- `schema.json` : tous les champs; `manifest.json` : génération source, nombres et empreintes.

Règles : seulement des données en direct (lues à une source officielle); les estimations ne sont jamais
incluses. Chaque frais garde sa propre ligne avec son unité, ses dates et ses conditions, et rien n'est
additionné. Un nombre manquant n'est jamais zéro : `value_kind` vaut `number`, `variable` (suit un prix du
marché) ou `not_stated`. Dans les fichiers CSV, une valeur nulle est une cellule vide et un texte pouvant
commencer une formule de tableur est précédé d'une apostrophe. Les modèles représentatifs sont des aides à la
comparaison (`provenance: "modeled"`), jamais des tarifs, des soumissions ni des factures; l'énergie de marché
estimée et les tarifs provisoires sont signalés. Vérifiez la source officielle avant d'utiliser une valeur. Les
tarifs et documents des distributeurs et des organismes de réglementation demeurent la propriété de leurs
éditeurs.
"""


def release_notes(manifest: dict) -> str:
    """Markdown for the GitHub release page, from the manifest only."""
    counts, source = manifest["counts"], manifest["source"]
    run = source.get("last_scrape_run") or {}
    models = source.get("models") or {}
    lines = [
        f"Data package `{manifest['version']}` (schema {manifest['schema_version']}), as of {manifest['as_of']}.",
        "",
        f"- {counts['current_tariffs']} current live tariffs ({counts['current_components']} charges); "
        f"{counts['tariff_versions']} stored live versions; {counts['corrections']} same-date corrections.",
        f"- {counts['model_levels']} representative model rows in {counts['models']} models (modeled comparison "
        "aids, not tariffs or bills; method " + str(models.get("method_version")) + ").",
        f"- Source: commit `{source.get('commit')}`, scrape run {run.get('id')} ({run.get('started_at')}); models "
        f"generated {models.get('generated_at')}.",
        "",
        "Estimates are never included. See README.md (English and French) and schema.json; manifest.json lists "
        "the SHA-256 of every file.",
    ]
    return "\n".join(lines) + "\n"


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--site-data", type=Path, default=SITE_DATA, help="folder with the published JSON files")
    parser.add_argument("--out", type=Path, help="empty folder to write the package into")
    parser.add_argument("--as-of", help="package date YYYY-MM-DD (default: today, UTC)")
    parser.add_argument("--repository", help="owner/name recorded in the manifest (default: $GITHUB_REPOSITORY)")
    parser.add_argument("--dry-run", action="store_true", help="build in a temporary folder, print, keep nothing")
    parser.add_argument("--release-notes", type=Path, metavar="MANIFEST",
                        help="print the release notes for a built package's manifest.json and exit")
    args = parser.parse_args(argv)
    if args.release_notes:
        sys.stdout.write(release_notes(_read_json(args.release_notes, "manifest.json")))
        return 0
    if not args.dry_run and not args.out:
        parser.error("--out is required unless --dry-run")
    temp = Path(tempfile.mkdtemp(prefix="data-exports-")) if args.dry_run else None
    try:
        manifest = build_package(args.site_data, temp or args.out, as_of=args.as_of, repository=args.repository)
    except PackageError as exc:
        print(f"Data exports not built: {exc}", file=sys.stderr)
        if os.environ.get("GITHUB_ACTIONS") == "true":
            message = str(exc).replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")
            print(f"::error title=Data exports::Not published: {message}")
        return 1
    finally:
        if temp:
            shutil.rmtree(temp, ignore_errors=True)
    counts = manifest["counts"]
    print(f"{manifest['version']} (as of {manifest['as_of']}): {counts['current_tariffs']} current tariffs, "
          f"{counts['tariff_versions']} live versions {counts['versions_by_status']}, {counts['corrections']} "
          f"corrections, {counts['model_levels']} model levels in {counts['models']} models"
          + (" (dry run: nothing kept)" if args.dry_run else f"; written to {args.out}"))
    for entry in manifest["files"]:
        print(f"  {entry['name']}: {entry['records']} records, {entry['bytes']:,} bytes")
    return 0


if __name__ == "__main__":
    sys.exit(main())
