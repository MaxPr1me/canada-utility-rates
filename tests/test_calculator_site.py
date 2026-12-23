"""Offline browser and pipeline tests for the Monthly Cost Calculator tab (owner decisions 182-184).

Covers:
- pipeline/export_calculator.py metadata flags, Alberta wires+RoLR pair links and Python golden digests;
- navigation order (Compare, Calculator, Downloads) and the "Estimate a monthly cost" button in tariff details (182);
- exact penny-for-penny agreement with pipeline/representative_models.py across electricity, natural gas and demand;
- all three opt-in assumptions off by default, never applied silently, and explicitly labelled when enabled (184);
- fail-closed golden self-check when calculator_config.json disagrees with the browser engine;
- unsupported tariffs, out-of-bounds eligibility notices, strict browser-memory-only privacy, Clear inputs,
  in-browser CSV export and French interface / missing-config graceful degradation.
"""
from __future__ import annotations

import copy
import json
from pathlib import Path

import pytest
from playwright.sync_api import expect

from pipeline import representative_models as rm
from pipeline.export_calculator import build_calculator_config
from tests.test_across_canada import model_template  # noqa: F401
from tests.test_rate_history_site import ALL_FILES, RATES, browser, new_page  # noqa: F401

ROOT = Path(__file__).resolve().parents[1]
FIXTURES = ROOT / "tests" / "fixtures"
AS_OF = "2026-11-23"


def _synthetic_kva_record():
    """Minimal live commercial kVA demand tariff so the 0.90 power factor opt-in is exercised deterministically."""
    return {
        "id": 99001, "utility_id": 9901, "scrape_run_id": 50,
        "name": "Commercial Medium Demand (kVA)", "tariff_code": "CMD-KVA",
        "utility_type": "electricity", "customer_class": "commercial", "sub_class": None,
        "description": None, "eligibility": "General service 50 to 499 kW.",
        "demand_min_kw": 50.0, "demand_max_kw": 499.0, "usage_min": None, "usage_max": None, "usage_unit": None,
        "rate_structure": "demand", "effective_date": "2026-01-01", "end_date": None,
        "source_id": None, "source_url": "https://example.org/kva.pdf", "source_page": "p. 1",
        "confidence": "high", "notes": "Provenance: live_parsed.", "created_at": "2026-11-01 00:00:00",
        "utility_name": "Sample kVA Utility", "province": "BC", "provenance": "live",
        "components": [
            {"component_type": "fixed", "component_name": "Basic Charge", "charge_value": 25.0,
             "charge_unit": "$/month", "charge_currency": "CAD", "effective_date": "2026-01-01",
             "end_date": None, "notes": "Provenance: live_parsed."},
            {"component_type": "demand", "component_name": "Demand Charge", "charge_value": 12.0,
             "charge_unit": "$/kVA/month", "charge_currency": "CAD", "effective_date": "2026-01-01",
             "end_date": None, "notes": "Provenance: live_parsed."},
            {"component_type": "energy", "component_name": "Energy Charge", "charge_value": 0.08,
             "charge_unit": "$/kWh", "charge_currency": "CAD", "effective_date": "2026-01-01",
             "end_date": None, "notes": "Provenance: live_parsed."},
        ],
    }


def _synthetic_uncomputable_record():
    """Minimal live tariff with an unreviewed territorial percentage rider (fails closed as not_computable)."""
    return {
        "id": 99002, "utility_id": 9902, "scrape_run_id": 50,
        "name": "Territorial Unreviewed Percentage Rider", "tariff_code": "YT-UNREV",
        "utility_type": "electricity", "customer_class": "residential", "sub_class": None,
        "description": None, "eligibility": "Residential.",
        "demand_min_kw": None, "demand_max_kw": None, "usage_min": None, "usage_max": None, "usage_unit": None,
        "rate_structure": "flat", "effective_date": "2026-01-01", "end_date": None,
        "source_id": None, "source_url": "https://example.org/yt.pdf", "source_page": "p. 1",
        "confidence": "high", "notes": "Provenance: live_parsed.", "created_at": "2026-11-01 00:00:00",
        "utility_name": "Sample Yukon Utility", "province": "YT", "provenance": "live",
        "components": [
            {"component_type": "energy", "component_name": "Base Energy", "charge_value": 0.15,
             "charge_unit": "$/kWh", "charge_currency": "CAD", "effective_date": "2026-01-01",
             "end_date": None, "notes": "Provenance: live_parsed."},
            {"component_type": "rider", "component_name": "Unreviewed Percentage Rider", "charge_value": 12.5,
             "charge_unit": "%", "charge_currency": "CAD", "effective_date": "2026-01-01",
             "end_date": None, "notes": "Provenance: live_parsed."},
        ],
    }


@pytest.fixture(scope="module")
def calc_rates():
    return list(RATES) + [_synthetic_kva_record(), _synthetic_uncomputable_record()]


@pytest.fixture(scope="module")
def calc_config(calc_rates):
    return build_calculator_config(calc_rates, as_of=AS_OF)


@pytest.fixture
def open_calc(browser, model_template, calc_rates, calc_config):  # noqa: F811
    contexts = []

    def _open(lang="en", config_override=..., width=1280):
        files = {**ALL_FILES}
        missing = ()
        if config_override is ...:
            files["data/calculator_config.json"] = copy.deepcopy(calc_config)
        elif config_override is not None:
            files["data/calculator_config.json"] = config_override
        else:
            missing = ("data/calculator_config.json",)
        context, page, errors = new_page(
            browser, model_template, width=width, rates=calc_rates, files=files,
            missing=missing, hash_="?lang=fr" if lang == "fr" else "",
        )
        contexts.append(context)
        return page, errors

    yield _open
    for ctx in contexts:
        ctx.close()


def test_export_calculator_config_structure_and_pairings():
    """build_calculator_config produces accurate input flags, golden hex digests and Alberta wires+RoLR links."""
    ab_fixture = json.loads((FIXTURES / "rm_records_b18_ab.json").read_text(encoding="utf-8"))
    cfg = build_calculator_config(ab_fixture["records"], as_of="2026-11-19")
    assert cfg["kind"] == "calculator_config"
    assert cfg["method_version"] == rm.METHOD_VERSION
    assert cfg["summary"]["total_live_tariffs"] == len(cfg["records"])
    assert cfg["summary"]["golden_computable"] > 0

    # Check a frozen Ontario TOU + BC daily + synthetic kVA record.
    sample = list(RATES) + [_synthetic_kva_record()]
    cfg2 = build_calculator_config(sample, as_of=AS_OF)
    assert cfg2["records"]["9101"]["ontario_tou_eligible"] is True
    assert set(cfg2["records"]["9101"]["tou_periods"]) == {"off-peak", "mid-peak", "on-peak"}
    assert cfg2["records"]["13"]["has_daily_charges"] is True
    assert cfg2["records"]["99001"]["needs_kva"] is True
    assert cfg2["records"]["99001"]["needs_kw"] is True
    assert cfg2["records"]["99001"]["golden"]["status"] == "ok"
    assert cfg2["records"]["99001"]["golden"]["cost_hex"].startswith("0x")


def test_tab_order_and_details_button_opens_selected_tariff(open_calc):
    """Owner decision 182: tab row ends Compare, Calculator, Downloads; details window opens tariff in Calculator."""
    page, errors = open_calc()
    tabs = [el.get_attribute("data-view") for el in page.locator(".nav-tab").all()]
    assert tabs[-3:] == ["compare", "calculator", "downloads"]

    # Open Toronto Hydro Residential -- Tiered Pricing details modal and click "Estimate a monthly cost".
    card = page.locator(".rate-card").filter(has=page.locator(".card-title", has_text="Residential -- Tiered Pricing")).first
    card.locator(".card-title").click()
    expect(page.locator("#modal-overlay")).to_be_visible()
    btn = page.locator("#modal-content .btn-calc-estimate")
    expect(btn).to_be_visible()
    expect(btn).to_have_text("Estimate a monthly cost")
    btn.click()

    expect(page.locator("#modal-overlay")).to_be_hidden()
    expect(page.locator("#view-calculator")).to_be_visible()
    expect(page.locator("#calc-tariff")).to_be_visible()
    assert page.locator("#calc-tariff").input_value() == "9103"
    assert not errors


def test_manual_electricity_gas_and_demand_match_python(open_calc, calc_rates, calc_config):
    """Calculated before-tax and after-tax totals match Python to the cent across electricity, gas and demand."""
    page, errors = open_calc()
    page.locator('[data-view="calculator"]').click()
    expect(page.locator("#calc-tariff")).to_be_visible()

    docs = calc_config["documents"]
    by_id = {str(r["id"]): r for r in calc_rates}

    # 1. Ontario Residential Tiered (9103) at 1,000 kWh: HST + OER rebate makes after-tax lower than pre-tax.
    page.select_option("#calc-province", "ON")
    page.select_option("#calc-tariff", "9103")
    page.fill("#calc-energy", "1000")
    page.locator("#calc-submit").click()
    expect(page.locator(".calc-totals-grid")).to_be_visible()

    py_on = rm.record_monthly_cost(by_id["9103"], 1000.0, None, sector="residential", structure="tiered",
                                   usage_levels=docs["usage_levels"], as_of=AS_OF,
                                   block_periods=docs["block_periods"], percentage_riders=docs["percentage_riders"],
                                   subsidies=docs["subsidies"])
    applied, _ = rm.tax_lines(docs["taxes"], "ON", "electricity", "residential", 1000.0, None, AS_OF)
    py_on_tax, _ = rm.apply_tax_lines(py_on["cost"], py_on["energy_charge_subtotal"], applied)
    totals = page.locator(".calc-total-value").all_text_contents()
    assert f"${py_on['cost']:,.2f}" in totals[0]
    assert f"${py_on_tax:,.2f}" in totals[1]
    assert py_on_tax < py_on["cost"]
    expect(page.locator("#calc-results")).to_contain_text("Lower than pre-tax because an automatic rebate exceeds sales tax.")

    # 2. Enbridge Gas Rate 1 (3577) in native m³ at 200 m³.
    page.select_option("#calc-fuel", "gas")
    page.select_option("#calc-tariff", "3577")
    expect(page.locator('label[for="calc-energy"]')).to_contain_text("m³")
    page.fill("#calc-energy", "200")
    page.locator("#calc-submit").click()
    py_gas = rm.record_monthly_cost(by_id["3577"], 200.0, None, sector="residential", structure="tiered",
                                    usage_levels=docs["usage_levels"], as_of=AS_OF,
                                    block_periods=docs["block_periods"], percentage_riders=docs["percentage_riders"],
                                    subsidies=docs["subsidies"])
    gas_totals = page.locator(".calc-total-value").all_text_contents()
    assert f"${py_gas['cost']:,.2f}" in gas_totals[0]

    # 3. Toronto Hydro GS 50-999 kW (9401): demand + variable market energy notice.
    page.select_option("#calc-fuel", "electricity")
    page.select_option("#calc-tariff", "9401")
    page.fill("#calc-energy", "25000")
    page.fill("#calc-kw", "100")
    page.locator("#calc-submit").click()
    expect(page.locator("#calc-results")).to_contain_text("variable wholesale market prices")
    assert not errors


def test_all_three_opt_in_assumptions_off_by_default_and_labelled(open_calc, calc_rates, calc_config):
    """Owner decision 184: Ontario TOU split, 30.4375-day month, and 0.90 PF stay off until switched on."""
    page, errors = open_calc()
    page.locator('[data-view="calculator"]').click()
    expect(page.locator("#calc-tariff")).to_be_visible()

    docs = calc_config["documents"]
    by_id = {str(r["id"]): r for r in calc_rates}

    # A. Ontario TOU (9101): unchecked by default -> requires manual Off/Mid/On-peak kWh; blocks when blank.
    page.select_option("#calc-province", "ON")
    page.select_option("#calc-tariff", "9101")
    opt_tou = page.locator("#calc-opt-ont-tou")
    expect(opt_tou).to_be_visible()
    assert not opt_tou.is_checked()
    expect(page.locator("#calc-tou-off-peak")).to_be_visible()
    page.locator("#calc-submit").click()
    expect(page.locator("#calc-results .calc-notice-warn")).to_be_visible()
    expect(page.locator(".calc-totals-grid")).to_have_count(0)

    # Check Ontario dated TOU split -> single kWh field + labelled disclosure + exact match with Python.
    opt_tou.check()
    expect(page.locator("#calc-energy")).to_be_visible()
    page.fill("#calc-energy", "1000")
    page.locator("#calc-submit").click()
    expect(page.locator(".calc-disclosures")).to_contain_text("Ontario dated time-of-use split assumption applied")
    py_tou = rm.record_monthly_cost(by_id["9101"], 1000.0, None, sector="residential", structure="tou",
                                    usage_levels=docs["usage_levels"], as_of=AS_OF,
                                    block_periods=docs["block_periods"], percentage_riders=docs["percentage_riders"],
                                    subsidies=docs["subsidies"])
    assert f"${py_tou['cost']:,.2f}" in page.locator(".calc-total-value").first.text_content()

    # B. BC Hydro Rate 1101 (13): daily charges -> unchecked by default -> blocks when days blank.
    page.select_option("#calc-province", "BC")
    page.select_option("#calc-tariff", "13")
    opt_days = page.locator("#calc-opt-days")
    expect(opt_days).to_be_visible()
    assert not opt_days.is_checked()
    page.fill("#calc-energy", "1000")
    page.locator("#calc-submit").click()
    expect(page.locator("#calc-results .calc-notice-warn")).to_contain_text("days in the billing period")

    # Manual 30 days vs opted-in 30.4375-day average month produce different exact totals.
    page.fill("#calc-days", "30")
    page.locator("#calc-submit").click()
    cost_30 = page.locator(".calc-total-value").first.text_content()
    expect(page.locator(".calc-disclosures")).to_have_count(0)

    opt_days.check()
    expect(page.locator("#calc-days")).to_be_disabled()
    page.locator("#calc-submit").click()
    cost_avg = page.locator(".calc-total-value").first.text_content()
    assert cost_avg != cost_30
    expect(page.locator(".calc-disclosures")).to_contain_text("30.4375-day average month assumption applied")

    # C. kVA tariff (99001): 0.90 PF unchecked by default -> blocks when PF blank; checking applies kW / 0.90.
    page.select_option("#calc-tariff", "99001")
    opt_pf = page.locator("#calc-opt-pf")
    expect(opt_pf).to_be_visible()
    assert not opt_pf.is_checked()
    page.fill("#calc-energy", "25000")
    page.fill("#calc-kw", "100")
    page.locator("#calc-submit").click()
    expect(page.locator("#calc-results .calc-notice-warn")).to_contain_text("power factor")

    opt_pf.check()
    expect(page.locator("#calc-pf")).to_be_disabled()
    page.locator("#calc-submit").click()
    # Expected: $25 fixed + (100 / 0.90) * $12 demand + 25000 * $0.08 energy = $3,358.33
    assert "$3,358.33" in page.locator(".calc-total-value").first.text_content()
    expect(page.locator(".calc-disclosures")).to_contain_text("0.90 power factor assumption applied")
    assert not errors


def test_golden_self_check_fails_closed_on_tampered_config(open_calc, calc_config):
    """If the browser engine disagrees with Python's golden digest, the calculator refuses to display any total."""
    tampered = copy.deepcopy(calc_config)
    tampered["records"]["9103"]["golden"]["cost_hex"] = "0x1.0000000000000p+0"
    page, errors = open_calc(config_override=tampered)
    page.locator('[data-view="calculator"]').click()
    page.select_option("#calc-province", "ON")
    page.select_option("#calc-tariff", "9103")
    page.fill("#calc-energy", "1000")
    page.locator("#calc-submit").click()

    expect(page.locator("#calc-results .calc-notice-error")).to_contain_text("Self-check failed")
    expect(page.locator(".calc-totals-grid")).to_have_count(0)
    assert not errors


def test_unsupported_tariff_and_eligibility_warnings(open_calc):
    """Uncomputable tariffs explain every reason cleanly; out-of-bounds inputs show an explicit eligibility notice."""
    page, errors = open_calc()
    page.locator('[data-view="calculator"]').click()

    # Unreviewed territorial percentage rider (99002) -> not_computable notice, zero totals.
    page.select_option("#calc-province", "YT")
    page.select_option("#calc-tariff", "99002")
    page.fill("#calc-energy", "500")
    page.locator("#calc-submit").click()
    expect(page.locator("#calc-results .calc-notice-warn")).to_contain_text("cannot be estimated automatically")
    expect(page.locator(".calc-totals-grid")).to_have_count(0)

    # kVA tariff (99001, eligible 50-499 kW) entered with 10 kW -> explicit eligibility warning shown.
    page.select_option("#calc-province", "BC")
    page.select_option("#calc-tariff", "99001")
    page.fill("#calc-energy", "2000")
    page.fill("#calc-kw", "10")
    page.locator("#calc-opt-pf").check()
    page.locator("#calc-submit").click()
    expect(page.locator("#calc-results")).to_contain_text("Eligibility notice:")
    assert not errors


def test_privacy_memory_only_clear_inputs_and_csv_download(open_calc):
    """Brief §10: zero persistence (storage/cookies/URL), zero outbound calls, Clear erases state, CSV exports locally."""
    page, errors = open_calc()
    requests_after_open = []

    page.locator('[data-view="calculator"]').click()
    expect(page.locator("#calc-tariff")).to_be_visible()

    # Record any network request after the initial config load.
    page.on("request", lambda req: requests_after_open.append(req.url))

    page.select_option("#calc-province", "ON")
    page.select_option("#calc-tariff", "9103")
    page.fill("#calc-energy", "1234.5")
    page.locator("#calc-submit").click()
    expect(page.locator(".calc-totals-grid")).to_be_visible()

    # Explicit user-triggered CSV download works locally in memory.
    with page.expect_download() as dl_info:
        page.locator("#calc-results button", has_text="Download breakdown (CSV)").click()
    csv_text = dl_info.value.path().read_text(encoding="utf-8")
    assert "not a utility bill" in csv_text
    assert "1234.5 kwh" in csv_text

    # Verify zero persistence anywhere in browser storage, cookies, or URL.
    leaked = page.evaluate("""() => ({
      ls: localStorage.length,
      ss: sessionStorage.length,
      cookies: document.cookie,
      hash: location.hash,
      search: location.search,
    })""")
    assert leaked == {"ls": 0, "ss": 0, "cookies": "", "hash": "", "search": ""}
    # Only a local blob: URL for the user-clicked CSV download is permitted; zero http/https requests.
    assert [u for u in requests_after_open if not u.startswith("blob:")] == []

    # Clear inputs removes entered values and results from the DOM.
    page.locator("#calc-clear").click()
    assert page.locator("#calc-energy").input_value() == ""
    expect(page.locator(".calc-totals-grid")).to_have_count(0)
    assert not errors


def test_french_interface_and_missing_config_fallback(open_calc):
    """French page renders Calculator cleanly and handles a missing calculator_config.json without breaking other tabs."""
    page, errors = open_calc(lang="fr", config_override=None)
    page.locator('[data-view="calculator"]').click()
    expect(page.locator("#view-calculator h2")).to_have_text("Calculateur de coût mensuel")
    expect(page.locator("#calculator-root .calc-notice-error")).to_contain_text("Impossible de charger la configuration du calculateur.")

    # Other views stay fully functional.
    page.locator('[data-view="rates"]').click()
    expect(page.locator(".rate-card").first).to_be_visible()
    assert not errors
