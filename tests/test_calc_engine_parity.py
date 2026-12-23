"""Offline Python-to-JavaScript parity tests for the browser pricing engine (site/js/calc-engine.js).

Owner decision 183 (2026-12-11): "The model engine's pricing rules are ported to JavaScript, with parity tests that price
every computable tariff in both engines and require identical results." Every test runs offline against the frozen
``tests/fixtures/rm_*.json`` fixtures (never live ``site/data/rates.json``) in headless Chromium with all network
requests aborted.
"""
from __future__ import annotations

import json
import math
import re
from pathlib import Path

import pytest
from playwright.sync_api import sync_playwright

from pipeline import calc_parity as cp
from pipeline import representative_models as rm

ROOT = Path(__file__).resolve().parents[1]
FIXTURES_DIR = ROOT / "tests" / "fixtures"

FROZEN_FIXTURES = (
    "rm_engine_sample.json",
    "rm_records_7d_gas.json",
    "rm_records_7d2_gas.json",
    "rm_records_b12.json",
    "rm_records_b14.json",
    "rm_records_b18.json",
    "rm_records_b18_ab.json",
    "rm_records_sample.json",
    "rm_records_t.json",
    "rm_records_ws_6d.json",
    "rm_records_x1.json",
)


@pytest.fixture(scope="module")
def docs():
    return cp.load_documents()


@pytest.fixture(scope="module")
def browser():
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        try:
            yield b
        finally:
            b.close()


def _fixture_as_of(data: dict) -> str:
    for key in ("as_of", "frozen_on", "extracted_on", "generated_on"):
        val = data.get(key)
        if isinstance(val, str) and len(val) >= 10:
            return val[:10]
    return "2026-12-11"


def test_every_rm_fixture_on_disk_is_covered():
    on_disk = tuple(sorted(p.name for p in FIXTURES_DIR.glob("rm_*.json")))
    assert on_disk == tuple(sorted(FROZEN_FIXTURES))


@pytest.mark.parametrize("fixture_name", FROZEN_FIXTURES)
def test_frozen_fixture_bit_for_bit_parity(fixture_name, docs, browser):
    """Every model level, estimated-energy case, and off-level usage point matches Python bit-for-bit."""
    data = json.loads((FIXTURES_DIR / fixture_name).read_text(encoding="utf-8"))
    as_of = _fixture_as_of(data)
    records, cases = cp.build_cases(data, docs, as_of=as_of, include_grid=True, include_estimate=True)

    if fixture_name == "rm_records_ws_6d.json":
        # Wholesale / market-indexed tariffs are intentionally excluded from model groups by crosswalk;
        # still prove direct record_monthly_cost parity on every one of them across the usage grid.
        assert records == []
        records = [rm.label_interim(rm.apply_usage_bounds(r, docs["crosswalk"]), docs["crosswalk"])
                   for r in data["records"]]
        cases = []
        for rid, rec in enumerate(records):
            for kwh, kw in ((0.0, None), (1000.0, None), (25000.0, 100.0), (2570500.0, 5000.0)):
                cases.append({
                    "kind": "monthly", "config": "default", "rid": rid,
                    "kwh": kwh, "kw": kw,
                    "options": {"sector": "commercial_large", "as_of": as_of},
                    "documents": ("usage_levels", "block_periods", "percentage_riders", "subsidies"),
                    "label": f"ws|{rec.get('utility_name')}|{rec.get('tariff_code')}|{kwh}/{kw}",
                })

    assert cases, f"Expected parity cases for {fixture_name}"
    report = cp.run_parity(records, {"default": docs}, cases, browser=browser, max_mismatches=10)
    assert report["mismatches"] == 0, (
        f"{fixture_name}: {report['mismatches']}/{report['cases']} mismatches; first:\n"
        + "\n\n".join(f"[{m['index']}] {m['label']}\n{m['diff']}" for m in report["sample_mismatches"][:3])
    )
    assert report["matched"] == report["cases"]


def test_building_blocks_match_python(browser):
    """Exact floating-point arithmetic (fsum, pyRound), float/French formatting, date parsing, and regex translation."""
    context, page = cp._open_engine_page(browser)
    try:
        js = page.evaluate(r"""() => {
          const I = window.CanadaUtilityCalcEngine.internals;
          return {
            fsum: {
              empty: Object.is(I.fsum([]), 0) && !Object.is(I.fsum([]), -0),
              negZero: Object.is(I.fsum([-0]), 0) && !Object.is(I.fsum([-0]), -0),
              precise: I.fsum([0.1, 0.2, 0.3]),
              cancel: I.fsum([1e308, -1e308, 1e-300]),
              pairCancel: Object.is(I.fsum([-5, 5]), 0) && !Object.is(I.fsum([-5, 5]), -0),
              overflowThrows: (() => { try { I.fsum([1e308, 1e308]); return false; } catch (e) { return true; } })(),
              infCancelThrows: (() => { try { I.fsum([Infinity, -Infinity]); return false; } catch (e) { return true; } })(),
            },
            pyRound: {
              tieEven1: I.pyRound(0.125, 2),
              tieEven2: I.pyRound(0.375, 2),
              binExact: I.pyRound(2.675, 2),
              negZeroPreserved: Object.is(I.pyRound(-0.001, 2), -0),
              large: I.pyRound(1e300, 2),
            },
            reprFloat: [1e16, 1.5e16, 1e-5, 0.0001, 5, 123456789012345678, 2 ** 53].map(v => I.reprFloat(v)),
            reprFloatNegZero: I.reprFloat(-0),
            pyFormat: [
              I.pyFormat(1234565, "g"),
              I.pyFormat(123456.5, "g"),
              I.pyFormat(0.0001, "g"),
              I.pyFormat(1e-5, "g"),
              I.pyFormat(1e16, "g"),
              I.pyFormat(-0, "g"),
              I.pyFormat(30.4375, "g"),
              I.pyFormat(2.5, ",.0f"),
              I.pyFormat(3.5, ",.0f"),
              I.pyFormat(-0.4, ",.0f"),
              I.pyFormat(1234567.125, ",.2f"),
              I.pyFormat(-0, ",.2f"),
            ],
            frNumber: [
              I.frNumber(1234567.125, ",.2f"),
              I.frNumber(30.4375, "g"),
              I.frNumber(0, ",.2f"),
            ],
            frDay: [
              I.frDay("2026-01-01"),
              I.frDay("2026-11-05"),
              I.frDay("2026-12-31"),
            ],
            dates: {
              iso: I.isoformat(I.asDate("2026-12-23")),
              invalid: I.asDate("2026-02-30"),
            },
            regex: {
              asciiFoldHit: I.fullmatch("^(?i:.*\\(single[- ]phase\\))$", "Basic Charge (Single Phase)"),
              turkishI: I.fullmatch("^(?i:.*\\(single[- ]phase\\))$", "Basic Charge (S\u0130ngle phase)"),
              kelvinK: I.fullmatch("(?i:k)", "\u212a"),
              longS: I.fullmatch("(?i:s)", "\u017f"),
            },
          };
        }""")
    finally:
        context.close()

    assert js["fsum"]["empty"] is True
    assert js["fsum"]["negZero"] is True
    assert js["fsum"]["precise"] == math.fsum([0.1, 0.2, 0.3])
    assert js["fsum"]["cancel"] == math.fsum([1e308, -1e308, 1e-300])
    assert js["fsum"]["pairCancel"] is True
    assert js["fsum"]["overflowThrows"] is True
    assert js["fsum"]["infCancelThrows"] is True

    assert js["pyRound"]["tieEven1"] == round(0.125, 2)
    assert js["pyRound"]["tieEven2"] == round(0.375, 2)
    assert js["pyRound"]["binExact"] == round(2.675, 2)
    assert js["pyRound"]["negZeroPreserved"] is True
    assert js["pyRound"]["large"] == round(1e300, 2)

    py_reprs = [repr(v) for v in (1e16, 1.5e16, 1e-5, 0.0001, 5.0, 123456789012345678.0, float(2 ** 53))]
    assert js["reprFloat"] == py_reprs
    assert js["reprFloatNegZero"] == repr(-0.0)

    py_fmts = [
        format(1234565.0, "g"), format(123456.5, "g"), format(0.0001, "g"), format(1e-5, "g"),
        format(1e16, "g"), format(-0.0, "g"), format(30.4375, "g"),
        format(2.5, ",.0f"), format(3.5, ",.0f"), format(-0.4, ",.0f"),
        format(1234567.125, ",.2f"), format(-0.0, ",.2f"),
    ]
    assert js["pyFormat"] == py_fmts
    assert js["frNumber"] == [rm.fr.number(1234567.125, ",.2f"), rm.fr.number(30.4375, "g"), rm.fr.number(0.0, ",.2f")]
    assert js["frDay"] == [rm.fr.day("2026-01-01"), rm.fr.day("2026-11-05"), rm.fr.day("2026-12-31")]
    assert js["dates"]["iso"] == "2026-12-23"
    assert js["dates"]["invalid"] is None

    assert js["regex"]["asciiFoldHit"] is True
    assert js["regex"]["turkishI"] == bool(re.fullmatch(r"^(?i:.*\(single[- ]phase\))$", "Basic Charge (S\u0130ngle phase)"))
    assert js["regex"]["kelvinK"] == bool(re.fullmatch("(?i:k)", "\u212a"))
    assert js["regex"]["longS"] == bool(re.fullmatch("(?i:s)", "\u017f"))


def test_guarded_api_fails_closed_with_bilingual_reasons_and_no_network(docs, browser):
    """Guarded public API catches engine failures cleanly with bilingual reasons and makes zero network requests."""
    requests_seen = []
    context = browser.new_context()
    try:
        def _abort(route):
            requests_seen.append(route.request.url)
            route.abort()

        context.route("**/*", _abort)
        page = context.new_page()
        page.set_content("<!doctype html><html><head><meta charset='utf-8'></head><body></body></html>")
        page.add_script_tag(path=str(cp.ENGINE_PATH))

        result = page.evaluate("""(docs) => {
          const eng = window.CanadaUtilityCalcEngine;
          const badRegexDoc = JSON.parse(JSON.stringify(docs.percentage_riders));
          badRegexDoc.entries.push({
            id: "bad-regex",
            utility: "Test Utility",
            province: "YT",
            match: { component_name_regex: "(?P<unsupported>abc" },
            treatment: "apply",
            base: { component_name_regex: "^Energy$" },
          });
          const rec = {
            id: 1, province: "YT", utility_name: "Test Utility", utility_type: "electricity",
            tariff_code: "T1", name: "Test", customer_class: "residential", rate_structure: "flat",
            effective_date: "2026-01-01", end_date: null, provenance: "live", confidence: "high",
            components: [
              { component_type: "energy", component_name: "Energy", charge_value: 0.1, charge_unit: "$/kWh",
                effective_date: "2026-01-01", end_date: null, notes: "Provenance: live_parsed." },
              { component_type: "rider", component_name: "Rider X", charge_value: 5.0, charge_unit: "%",
                effective_date: "2026-01-01", end_date: null, notes: "Provenance: live_parsed." },
            ],
          };
          const errRes = eng.recordMonthlyCost(rec, 500, null, {
            sector: "residential", as_of: "2026-12-11",
            usage_levels: docs.usage_levels, percentage_riders: badRegexDoc,
          });
          const simpleRec = Object.assign({}, rec, { components: [rec.components[0]] });
          const nanRes = eng.recordMonthlyCost(simpleRec, "not-a-number", null, {
            sector: "residential", as_of: "2026-12-11", usage_levels: docs.usage_levels,
          });
          return {
            errStatus: errRes.status,
            errFlag: errRes.engine_error,
            errEn: String(errRes.reasons[0]),
            errFr: eng.frenchOf(errRes.reasons[0]),
            nanStatus: nanRes.status,
            nanEn: String(nanRes.reasons[0]),
            nanFr: eng.frenchOf(nanRes.reasons[0]),
          };
        }""", docs)
    finally:
        context.close()

    assert requests_seen == []
    assert result["errStatus"] == "engine_error"
    assert result["errFlag"] is True
    assert "cannot reproduce" in result["errEn"]
    assert result["errFr"] and "ne peut pas reproduire" in result["errFr"]
    assert result["nanStatus"] == "engine_error"
    assert "cannot reproduce" in result["nanEn"]
    assert result["nanFr"] and "ne peut pas reproduire" in result["nanFr"]
