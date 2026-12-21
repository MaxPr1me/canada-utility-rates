"""Tests for the AI-ready download packages (pipeline/export_packages.py; owner decision 2026-12-08).

Synthetic site-data files only: the package must keep current and history apart by effective and end dates, never
carry an estimate, keep null, zero and market-variable values distinct, keep its CSV and JSONL in step, be
byte-for-byte reproducible, and refuse inputs from mixed data generations.
"""
from __future__ import annotations

import copy
import csv
import gzip
import hashlib
import io
import json
from pathlib import Path

import pytest

from pipeline import export_packages as ep

AS_OF = "2026-12-08"


def component(name, value, unit="$/kWh", ctype="energy", **extra):
    base = {"id": 1, "component_type": ctype, "component_name": name, "sub_component": None, "charge_value": value,
            "charge_unit": unit, "charge_currency": "CAD", "tier_number": None, "tier_threshold": None,
            "tier_unit": None, "tou_period": None, "tou_hours": None, "season": None, "season_months": None,
            "demand_threshold_kw": None, "demand_unit": None, "market_reference": None, "market_source_url": None,
            "effective_date": "2026-01-01", "end_date": None, "source_url": "https://example.org/t.pdf",
            "source_detail": "p. 1", "confidence": "high", "notes": "Provenance: live_parsed. "}
    base.update(extra)
    return base


def record(rid, utility, name, effective, components, provenance="live", **extra):
    base = {"id": rid, "utility_id": rid, "scrape_run_id": 48, "name": name, "tariff_code": f"T{rid}",
            "utility_type": "electricity", "customer_class": "commercial", "sub_class": None, "description": None,
            "eligibility": None, "demand_min_kw": None, "demand_max_kw": None, "usage_min": None, "usage_max": None,
            "usage_unit": None, "rate_structure": "flat", "effective_date": effective, "end_date": None,
            "source_id": None, "source_url": "https://example.org/t.pdf", "source_page": "p. 1", "confidence": "high",
            "notes": "Provenance: live_parsed. " if provenance == "live" else "Provenance: seed_fallback.",
            "created_at": f"2026-11-{rid:02d} 10:00:00", "utility_name": utility, "province": "ON",
            "provenance": provenance, "components": components}
    base.update(extra)
    return base


RATES = [
    record(1, "A Utility", "Tariff One", "2026-01-01", [component("Energy Charge", 0.1)]),
    record(2, "A Utility", "Tariff One", "2026-11-01", [
        component("Energy Charge", 0.11, effective_date="2026-11-01"),
        component("Low Voltage Rate", 0.0, "$/kW", "transmission"),
        component("Market Energy", None, market_reference="IESO Ontario Electricity Market Price",
                  market_source_url="https://www.ieso.ca/"),
        component("Negotiated Delivery", None, sub_component="conditional"),
        component("Fuel Adjustment", -0.0275, ctype="rebate"),
        component("November Supply", 0.2, effective_date="2026-11-01", end_date="2026-11-30"),
        component("January Rider", 0.01, ctype="rider", effective_date="2027-01-01"),
    ], notes="=SUM(A1) looks like a formula", eligibility="Accounts under 50 kW."),
    record(3, "B Utility", "Seed Only", "2024-04-01", [component("Energy Charge", 0.5)], provenance="seed"),
    record(4, "C Utility", "Newer Seed", "2026-01-01", [component("Energy Charge", 0.12)]),
    record(5, "C Utility", "Newer Seed", "2026-06-01", [component("Energy Charge", 0.13)], provenance="seed"),
    record(6, "D Utility", "Ended Tariff", "2026-01-01", [component("Energy Charge", 0.14)], end_date="2026-11-30"),
    record(7, "D Utility", "Future Tariff", "2027-01-01", [component("Energy Charge", 0.15)]),
    record(8, "E Utility", "No Components", "2026-03-01", []),
]
REVISIONS = {"version": 1, "kind": "rate_history_revisions", "rule": "...",
             "latest_snapshot": {"scrape_run_id": 48, "snapshot_date": "2026-12-04"},
             "revisions": [{"utility_name": "A Utility", "province": "ON", "tariff_name": "Tariff One",
                            "tariff_effective_date": "2026-11-01", "component_type": "energy",
                            "component_name": "Energy Charge", "charge_unit": "$/kWh", "tier_number": None,
                            "tou_period": None, "season": None, "sub_component": None, "effective_date": "2026-11-01",
                            "value": 0.11, "revised_on": "2026-11-20",
                            "earlier": [{"value": 0.111, "first_stored": "2026-11-02", "last_stored": "2026-11-04"}]}]}
SUMMARY = {"last_updated": "2026-12-04T16:42:48+00:00", "last_scrape_run": {"id": 48, "started_at": "2026-12-04"}}


def models_document(rates):
    from pipeline.representative_models import latest_live_records
    live = latest_live_records(rates)
    level = {"id": "m1", "kwh": 25000, "kw": 100, "role": "reference",
             "without_tax": {"median": 4455.56, "n": 2, "min": 4000.0, "p25": 4200.0, "p75": 4600.0, "max": 4900.0},
             "with_tax": {"median": 5034.78, "n": 2, "min": 4500.0, "p25": 4700.0, "p75": 5200.0, "max": 5500.0,
                          "lines": [{"name": "HST", "rate": 0.13}]},
             "closest_utility": {"utility": "A Utility", "cost_without_tax": 4459.74},
             "market_energy_estimate": {"price_per_kwh": 0.10929, "cost": 2732.25},
             "market_benchmark": {"available": True, "without_tax": {"median": 4340.05}},
             "utilities": [{"utility": "A Utility", "cost_without_tax": 4459.74, "cost_with_tax": 5039.51,
                            "records": [2], "zone_costs": None,
                            "estimated_market_energy": {"price_per_kwh": 0.10929, "cost": 2732.25}, "interim": True}]}
    return {"version": 1, "method_version": "7S-2", "generated_at": "2026-12-04T16:45:13+00:00", "as_of": "2026-12-04",
            "input": {"records_considered": len(live),
                      "latest_record_created_at": max(str(r["created_at"]) for r in live)},
            "models": [
                {"id": "ON|electricity|commercial|demand|commercial_medium",
                 "key": {"province": "ON", "fuel": "electricity", "sector": "commercial", "structure": "demand",
                         "size_band": "commercial_medium"}, "label": "Ontario 50-499 kW", "state": "market_energy_estimated",
                 "provenance": "modeled", "cost_basis": "delivery_and_estimated_market_energy",
                 "energy": {"status": "market_estimated"}, "coverage": {"utilities_in_province": 3,
                                                                       "utilities_contributing": 2},
                 "interim": [{"utility": "A Utility"}], "warnings": ["one warning"], "method": "Median of 2.",
                 "levels": [level]},
                {"id": "ON|electricity|commercial|demand|commercial_xlarge",
                 "key": {"province": "ON", "fuel": "electricity", "sector": "commercial", "structure": "demand",
                         "size_band": "commercial_xlarge"}, "label": "Ontario >= 5,000 kW",
                 "state": "market_energy_pending", "provenance": "modeled", "cost_basis": "delivery_only",
                 "energy": {"status": "market_pending"}, "coverage": {}, "warnings": [], "method": "Buckets only.",
                 "levels": []},
            ]}


def write_site(tmp_path, rates=RATES, revisions=REVISIONS, models=None, summary=SUMMARY):
    folder = tmp_path / "site-data"
    folder.mkdir()
    docs = {"rates.json": rates, "rate_history_revisions.json": revisions,
            "representative_models.json": models or models_document(rates), "summary.json": summary}
    for name, doc in docs.items():
        if doc is not None:
            (folder / name).write_text(json.dumps(doc), encoding="utf-8")
    return folder


def fresh(tmp_path, name):
    folder = tmp_path / name
    folder.mkdir()
    return folder


def build(tmp_path, name="out", **options):
    site = options.pop("site", None) or write_site(tmp_path)
    manifest = ep.build_package(site, tmp_path / name, as_of=AS_OF, repository="owner/repo", commit="abc123",
                                **options)
    return manifest, tmp_path / name


def lines(path):
    data = path.read_bytes()
    if path.suffix == ".gz":
        data = gzip.decompress(data)
    return data.decode("utf-8")


def jsonl(path):
    return [json.loads(line) for line in lines(path).splitlines()]


def csv_rows(path):
    return list(csv.DictReader(io.StringIO(lines(path))))


def test_current_and_history_follow_effective_and_end_dates_and_never_carry_estimates(tmp_path):
    manifest, out = build(tmp_path)
    history = jsonl(out / "tariffs-history.jsonl.gz")
    assert {d["tariff_version_id"]: d["version_status"] for d in history} == {
        1: "superseded", 2: "current", 4: "superseded", 6: "ended", 7: "future", 8: "current"}
    assert [d["tariff_version_id"] for d in jsonl(out / "tariffs-current.jsonl.gz")] == [2, 8]
    assert manifest["counts"]["versions_by_status"] == {"current": 2, "ended": 1, "superseded": 2, "future": 1}
    for path in out.iterdir():
        text = lines(path)
        assert "Seed Only" not in text and "seed_fallback" not in text, path.name
    assert all(d["provenance"] == "live" for d in history)


def test_values_keep_zero_null_and_variable_apart_and_component_dates(tmp_path):
    _, out = build(tmp_path)
    current = jsonl(out / "tariffs-current.jsonl.gz")[0]
    kinds = [(c["component_name"], c["value_kind"], c["charge_value"], c["in_effect_on_as_of"])
             for c in current["components"]]
    assert kinds == [("Energy Charge", "number", 0.11, True), ("Low Voltage Rate", "number", 0.0, True),
                     ("Market Energy", "variable", None, True), ("Negotiated Delivery", "not_stated", None, True),
                     ("Fuel Adjustment", "number", -0.0275, True), ("November Supply", "number", 0.2, False),
                     ("January Rider", "number", 0.01, False)]
    rows = [r for r in csv_rows(out / "tariffs-current.csv.gz") if r["tariff_version_id"] == "2"]
    assert [(r["value_kind"], r["charge_value"]) for r in rows[:5]] == [
        ("number", "0.11"), ("number", "0.0"), ("variable", ""), ("not_stated", ""), ("number", "-0.0275")]
    assert rows[0]["notes"] == "'=SUM(A1) looks like a formula" and current["notes"] == "=SUM(A1) looks like a formula"
    empty = [r for r in csv_rows(out / "tariffs-current.csv.gz") if r["tariff_version_id"] == "8"]
    assert len(empty) == 1 and empty[0]["component_index"] == "" and empty[0]["tariff_name"] == "No Components"


def test_csv_rows_match_the_jsonl_documents_field_for_field(tmp_path):
    _, out = build(tmp_path)
    for kind in ("current", "history"):
        documents = jsonl(out / f"tariffs-{kind}.jsonl.gz")
        expected = [[ep.csv_cell(row.get(field)) for field in ep.TARIFF_FIELDS + ep.COMPONENT_FIELDS]
                    for row in ep.component_rows(documents)]
        rows = csv_rows(out / f"tariffs-{kind}.csv.gz")
        assert [[row[field] for field in ep.TARIFF_FIELDS + ep.COMPONENT_FIELDS] for row in rows] == expected
    models = jsonl(out / "models.jsonl")
    assert [row["model_id"] for row in csv_rows(out / "models.csv")] == [m["model_id"] for m in models]
    contributors = csv_rows(out / "model-contributors.csv")
    assert [(c["model_id"], c["utility"], c["record_ids"]) for c in contributors] == [
        ("ON|electricity|commercial|demand|commercial_medium", "A Utility", "[2]")]


def test_corrections_point_to_their_tariff_version(tmp_path):
    _, out = build(tmp_path)
    (correction,) = jsonl(out / "tariff-corrections.jsonl.gz")
    assert (correction["tariff_version_id"], correction["value"], correction["revised_on"]) == (2, 0.11, "2026-11-20")
    assert correction["earlier_values"] == [{"value": 0.111, "first_stored": "2026-11-02", "last_stored": "2026-11-04"}]
    (row,) = csv_rows(out / "tariff-corrections.csv.gz")
    assert json.loads(row["earlier_values"]) == correction["earlier_values"]


def test_a_package_without_corrections_has_no_empty_file(tmp_path):
    # GitHub refuses an empty release asset: the first publication failed on an empty corrections JSONL.
    manifest, out = build(tmp_path, site=write_site(tmp_path, revisions={**REVISIONS, "revisions": []}))
    assert manifest["counts"]["corrections"] == 0
    assert all((out / entry["name"]).stat().st_size > 0 for entry in manifest["files"])
    assert jsonl(out / "tariff-corrections.jsonl.gz") == []
    assert lines(out / "tariff-corrections.csv.gz").splitlines() == [",".join(ep.CORRECTION_FIELDS)]


def test_models_are_labelled_modeled_and_a_model_without_levels_is_kept(tmp_path):
    _, out = build(tmp_path)
    priced, buckets = jsonl(out / "models.jsonl")
    assert (priced["provenance"], priced["level_id"], priced["median_before_tax"],
            priced["median_with_tax_and_rebates"]) == ("modeled", "m1", 4455.56, 5034.78)
    assert (priced["estimated_market_energy"], priced["estimated_market_energy_price_per_kwh"],
            priced["benchmark_median_before_tax"], priced["interim_utilities"]) == (True, 0.10929, 4340.05,
                                                                                     ["A Utility"])
    assert priced["contributors"][0]["interim"] is True
    assert (buckets["model_id"], buckets["level_id"], buckets["median_before_tax"], buckets["contributors"],
            buckets["model_state"]) == ("ON|electricity|commercial|demand|commercial_xlarge", None, None, [],
                                        "market_energy_pending")


def test_a_rebuild_of_the_same_data_is_byte_identical_and_names_the_same_version(tmp_path):
    first, out_a = build(tmp_path, "a", built_at="2026-12-08T15:00:00+00:00")
    second, out_b = build(tmp_path, "b", site=write_site(fresh(tmp_path, "again")), built_at="2026-12-08T18:00:00+00:00")
    assert first["version"] == second["version"] == ep.package_tag(AS_OF, first["content_digest"])
    for entry in first["files"]:
        data = (out_a / entry["name"]).read_bytes()
        assert data == (out_b / entry["name"]).read_bytes(), entry["name"]
        assert hashlib.sha256(data).hexdigest() == entry["sha256"]
        content = gzip.decompress(data) if entry["name"].endswith(".gz") else data
        assert hashlib.sha256(content).hexdigest() == entry["content_sha256"]
    assert first["source"]["repository"] == "owner/repo" and first["source"]["models"]["method_version"] == "7S-2"
    assert sorted(p.name for p in out_a.iterdir()) == sorted([e["name"] for e in first["files"]]
                                                            + ["README.md", "manifest.json", "schema.json"])
    readme = (out_a / "README.md").read_text(encoding="utf-8")
    assert "## English" in readme and "## Fran\u00e7ais" in readme


@pytest.mark.parametrize("change, message", [
    (lambda docs: docs["models"]["input"].update(latest_record_created_at="2026-10-01 00:00:00"), "models' newest record"),
    (lambda docs: docs["models"]["input"].update(records_considered=99), "the models read 99 live records"),
    (lambda docs: docs["revisions"]["latest_snapshot"].update(scrape_run_id=47), "revisions' newest snapshot"),
    (lambda docs: docs["summary"]["last_scrape_run"].update(id=47), "revisions' newest snapshot"),
    (lambda docs: [r.update(scrape_run_id=47) for r in docs["rates"]], "revisions' newest snapshot"),
])
def test_inputs_from_different_generations_are_refused(tmp_path, change, message):
    docs = {"rates": copy.deepcopy(RATES), "models": models_document(RATES),
            "revisions": copy.deepcopy(REVISIONS), "summary": copy.deepcopy(SUMMARY)}
    change(docs)
    site = write_site(tmp_path, rates=docs["rates"], models=docs["models"],
                      revisions=docs["revisions"], summary=docs["summary"])
    with pytest.raises(ep.PackageError, match="mixed data generations") as error:
        ep.build_package(site, tmp_path / "out", as_of=AS_OF)
    assert message in str(error.value)
    assert not (tmp_path / "out").exists()


def test_a_zero_record_scrape_run_ahead_of_the_latest_snapshot_still_exports(tmp_path):
    # A targeted scrape whose utility returned zero valid records advances summary.last_scrape_run without
    # adding a row to tariffs or historical_snapshots; rates.json and rate_history_revisions.json still match.
    summary = copy.deepcopy(SUMMARY)
    summary["last_scrape_run"]["id"] = 49
    manifest, out = build(tmp_path, site=write_site(tmp_path, summary=summary))
    assert manifest["source"]["last_scrape_run"]["id"] == 49
    assert manifest["source"]["revisions_latest_snapshot"]["scrape_run_id"] == 48
    assert (out / "manifest.json").exists()


def test_missing_or_malformed_inputs_and_a_used_folder_are_refused(tmp_path):
    with pytest.raises(ep.PackageError, match="rate_history_revisions.json is missing"):
        ep.build_package(write_site(tmp_path, revisions=None), tmp_path / "out", as_of=AS_OF)
    duplicated = RATES + [dict(RATES[0])]
    with pytest.raises(ep.PackageError, match="repeats tariff version id 1"):
        ep.build_package(write_site(fresh(tmp_path, "other"), rates=duplicated, models=models_document(RATES)),
                         tmp_path / "out2", as_of=AS_OF)
    used = fresh(tmp_path, "used")
    (used / "old.txt").write_text("x")
    with pytest.raises(ep.PackageError, match="not empty"):
        ep.build_package(write_site(fresh(tmp_path, "x")), used, as_of=AS_OF)


def test_dry_run_keeps_nothing(tmp_path, capsys):
    site = write_site(tmp_path)
    assert ep.main(["--dry-run", "--site-data", str(site), "--as-of", AS_OF]) == 0
    output = capsys.readouterr().out
    assert output.startswith("data-exports-2026-12-08-") and "dry run: nothing kept" in output
    assert sorted(p.name for p in tmp_path.iterdir()) == ["site-data"]


def test_release_notes_come_from_the_manifest(tmp_path, capsys):
    manifest, out = build(tmp_path)
    assert ep.main(["--release-notes", str(out / "manifest.json")]) == 0
    notes = capsys.readouterr().out
    assert notes.startswith(f"Data package `{manifest['version']}` (schema 1), as of 2026-12-08.")
    assert "2 current live tariffs" in notes and "commit `abc123`" in notes and "scrape run 48" in notes


def test_the_workflow_publishes_after_each_data_publication_without_writing_data():
    yaml = pytest.importorskip("yaml")
    workflows = Path(__file__).resolve().parents[1] / ".github" / "workflows"
    workflow = yaml.safe_load((workflows / "data-exports.yml").read_text(encoding="utf-8"))
    deploy = yaml.safe_load((workflows / "deploy.yml").read_text(encoding="utf-8"))
    triggers, deploy_triggers = workflow.get("on", workflow.get(True)), deploy.get("on", deploy.get(True))
    # Deploy Site follows the same data publications, and Data Exports itself so the Downloads tab lists a package
    # it has just published (owner decision 176, 2026-12-11).
    assert deploy_triggers["workflow_run"]["workflows"] == triggers["workflow_run"]["workflows"] + ["Data Exports"]
    assert workflow["name"] == "Data Exports"
    assert "workflow_dispatch" in triggers and "push" not in triggers and "schedule" not in triggers
    assert workflow["permissions"] == {"contents": "write"}
    assert workflow["concurrency"]["group"] == "data-exports"  # not a data writer: never utility-data-updates
    job = workflow["jobs"]["publish"]
    assert "conclusion == 'success'" in job["if"]
    steps = {step["name"]: step for step in job["steps"]}
    assert steps["Checkout repository"]["with"]["ref"] == "${{ github.event.repository.default_branch }}"
    script = steps["Publish the release"]["run"]
    assert script.index("--draft") < script.index("gh release edit") and "--latest=false" in script
    # Failed runs' drafts (any tag) are removed before the new draft; a published release never is.
    assert 'select(.isDraft and (.tagName | startswith("data-exports-")))' in script
    assert script.count("gh release delete") == 1 and script.index("gh release delete") < script.index(
        "gh release create")
    for step in job["steps"]:
        assert "${{" not in step.get("run", "")
        assert "git push" not in step.get("run", "") and "rates.db" not in step.get("run", "")
