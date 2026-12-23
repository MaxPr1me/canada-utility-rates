"""Tests for data/models/demand_intervals.json (owner decision 187, 2026-12-11).

Verifies schema integrity, official source citations, explicit labelling of every 15-minute default,
and 100% coverage of all electricity demand tariffs across the frozen fixture suites.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

import pytest

from pipeline import representative_models as rm
from pipeline.export_calculator import (
    DEMAND_INTERVALS_PATH,
    build_calculator_config,
    demand_interval_for_record,
    load_demand_intervals,
)

ROOT = Path(__file__).resolve().parents[1]
FIXTURES = ROOT / "tests" / "fixtures"
FROZEN_FIXTURES = (
    "rm_engine_sample.json",
    "rm_records_b14.json",
    "rm_records_b18.json",
    "rm_records_b18_ab.json",
    "rm_records_t.json",
    "rm_records_x1.json",
)


def _has_electricity_demand(record: dict) -> bool:
    if record.get("utility_type") != "electricity":
        return False
    for comp in record.get("components") or []:
        if comp.get("component_type") == "demand":
            return True
        for field in ("charge_unit", "tier_unit"):
            if re.search(r"\b(kw|kva)\b(?!h)", str(comp.get(field) or ""), re.I):
                return True
    return False


def test_demand_intervals_schema_and_citations():
    doc = load_demand_intervals(DEMAND_INTERVALS_PATH)
    assert doc["version"] == 1
    assert doc["default_interval_minutes"] == 15
    entries = doc["entries"]
    assert len(entries) >= 20

    seen_ids = set()
    for entry in entries:
        eid = entry["id"]
        assert eid not in seen_ids, f"duplicate id {eid}"
        seen_ids.add(eid)
        assert isinstance(entry["interval_minutes"], int) and entry["interval_minutes"] > 0
        assert entry["basis"] in ("published", "default_15min")
        assert entry["window_type"]
        assert entry["quote"] and isinstance(entry["quote"], str)
        assert entry["source_url"].startswith("https://"), f"non-https source_url in {eid}"
        assert entry["location"]
        assert re.fullmatch(r"\d{4}-\d{2}-\d{2}", entry["reviewed"])
        assert "187" in entry["decided"]
        assert entry["label_en"] and entry["label_fr"]

        if entry["basis"] == "default_15min":
            assert entry["interval_minutes"] == 15
            assert "default" in entry["label_en"].lower(), f"{eid} must label default in English"
            assert "par défaut" in entry["label_fr"].lower(), f"{eid} must label default in French"


def test_published_utility_intervals_match_verified_sources():
    doc = load_demand_intervals()
    expected = [
        ({"province": "QC", "utility_name": "Hydro-Québec", "tariff_code": "M"}, 15, "published"),
        ({"province": "BC", "utility_name": "BC Hydro", "tariff_code": "1600"}, 30, "published"),
        ({"province": "BC", "utility_name": "City of New Westminster", "tariff_code": "210"}, 32, "published"),
        ({"province": "AB", "utility_name": "City of Red Deer Electric Light & Power", "tariff_code": "64"}, 15, "published"),
        ({"province": "AB", "utility_name": "FortisAlberta", "tariff_code": "61"}, 15, "published"),
        ({"province": "ON", "utility_name": "Toronto Hydro-Electric System Ltd.", "tariff_code": "GS 50-999"}, 15, "default_15min"),
        ({"province": "ON", "utility_name": "Hydro One Networks Inc.", "tariff_code": "GSe"}, 15, "default_15min"),
    ]
    for rec, mins, basis in expected:
        found = demand_interval_for_record(rec, doc)
        assert found is not None, rec
        assert found["interval_minutes"] == mins
        assert found["basis"] == basis


@pytest.mark.parametrize("fixture_name", FROZEN_FIXTURES)
def test_every_frozen_electricity_demand_tariff_matches_a_reviewed_entry(fixture_name):
    doc = load_demand_intervals()
    data = json.loads((FIXTURES / fixture_name).read_text(encoding="utf-8"))
    live = rm.latest_live_records(data["records"])
    demand_recs = [r for r in live if _has_electricity_demand(r)]
    assert demand_recs, f"expected demand records in {fixture_name}"
    for rec in demand_recs:
        found = demand_interval_for_record(rec, doc)
        assert found is not None, f"uncovered demand tariff: {rec.get('province')} {rec.get('utility_name')} {rec.get('tariff_code')}"


def test_calculator_config_attaches_demand_interval_and_fails_closed_when_missing():
    data = json.loads((FIXTURES / "rm_records_b18_ab.json").read_text(encoding="utf-8"))
    cfg = build_calculator_config(data["records"], as_of="2026-11-19")
    demand_entries = [m for m in cfg["records"].values() if m["needs_kw"] and m["volume_unit"] == "kwh"]
    assert demand_entries
    for meta in demand_entries:
        assert "demand_interval" in meta
        assert meta["demand_interval"]["interval_minutes"] in (15, 30, 32)

    with pytest.raises(ValueError, match="No reviewed demand_intervals.json entry"):
        build_calculator_config(data["records"], as_of="2026-11-19", demand_intervals={"entries": []})
