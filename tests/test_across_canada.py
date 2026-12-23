"""Offline browser regressions for shared models, assumptions and residential comparisons."""
import copy
import mimetypes
import re
from pathlib import Path
from urllib.parse import urlparse

import pytest
from playwright.sync_api import expect, sync_playwright

from pipeline.representative_models import load_rates
from tests.test_site_models import _builds

SITE = Path(__file__).resolve().parents[1] / "site"


@pytest.fixture(scope="module")
def browser():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        yield browser
        browser.close()


@pytest.fixture(scope="module")
def model_template():
    data = _builds()["export_like"]
    # The crosswalk fixture omits component values; use explicit synthetic display totals.
    for model in data["models"]:
        if model["key"]["sector"] != "residential" or model["key"]["fuel"] != "electricity":
            continue
        model["state"] = "modeled"
        model["cost_basis"] = "delivery_and_energy"
        model["energy"] = {"status": "included", "market_pending": []}
        for level in model["levels"]:
            level["without_tax"]["median"] = 40 + level["kwh"] * 0.1
            level["with_tax"]["median"] = round(level["without_tax"]["median"] * 0.973, 2)
    return data


@pytest.fixture
def payload(model_template):
    return copy.deepcopy(model_template)


@pytest.fixture
def open_site(browser):
    contexts = []

    def open_page(payload, failures=(), width=1280, markets=None, chart_stub=None, history=None, rates=None):
        context = browser.new_context(viewport={"width": width, "height": 900})
        contexts.append(context)
        requests, errors = [], []
        failures = iter(failures)
        if rates is None:
            rates = load_rates(SITE.parent / "tests" / "fixtures" / "rm_records_sample.json")[:2]

        def route(request):
            path = urlparse(request.request.url).path.lstrip("/")
            if path == "data/representative_models.json":
                requests.append(path)
                failure = next(failures, None)
                if failure == "http":
                    request.fulfill(status=503, body="Unavailable")
                elif failure == "json":
                    request.fulfill(content_type="application/json", body="{broken")
                elif failure == "schema":
                    request.fulfill(json={"models": []})
                else:
                    request.fulfill(json=payload)
            elif path == "data/model_change_history.json":
                if history == "http":
                    request.fulfill(status=503, body="Unavailable")
                elif history == "json":
                    request.fulfill(content_type="application/json", body="{broken")
                else:
                    request.fulfill(json=history or {})
            elif path == "data/rates.json":
                request.fulfill(json=rates)
            elif markets is not None and path in markets:
                request.fulfill(json=markets[path])
            elif path.startswith("data/"):
                request.fulfill(json=[] if path in ("data/missing.json", "data/source_review_report.json") else {})
            elif urlparse(request.request.url).hostname != "utility.test" or path.startswith("vendor/"):
                # The chart library (site/vendor) is replaced by chart_stub, or fails to load when there is none.
                request.fulfill(content_type="application/javascript", body=chart_stub or "")
            else:
                file = SITE / (path or "index.html")
                if file.is_file():
                    request.fulfill(body=file.read_bytes(),
                                    content_type=mimetypes.guess_type(str(file))[0] or "text/plain")
                else:
                    request.fulfill(status=404, body="Not found")

        context.route("**/*", route)
        page = context.new_page()
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto("http://utility.test/")
        expect(page.locator(".compare-add")).to_have_count(2)
        return page, requests, errors

    yield open_page
    for context in contexts:
        context.close()


def test_model_history_records_material_changes_without_recalculating_prices(open_site, payload):
    from pipeline import model_monitoring as monitoring
    from datetime import timedelta

    model = next(m for m in payload["models"] if m["key"]["province"] == "ON"
                 and m["key"]["sector"] == "residential" and m["key"]["structure"] == "tou")
    level = next(level for level in model["levels"] if level["id"] == "typical")
    level["with_tax"]["median"] = 100
    receipt = monitoring.generation_receipt(payload, previous={"status": "absent"})
    history = monitoring.record_refresh(None, payload, receipt)
    level["with_tax"]["median"] = 105
    payload["generated_at"] = (monitoring.timestamp(payload["generated_at"]) + timedelta(seconds=1)).isoformat()
    receipt = monitoring.generation_receipt(payload, previous={
        "status": "known", "generated_at": history["last_refresh"]["generated_at"],
        "fingerprint": history["last_refresh"]["model_fingerprint"],
    })
    history = monitoring.record_refresh(history, payload, receipt)
    page, requests, errors = open_site(payload, history=history, width=390)
    page.locator('[data-view="models"]').click()
    expect(page.locator("#models-last-changed")).to_contain_text("Last changed:")
    page.locator("#models-history summary").click()
    expect(page.locator("#models-history-events")).to_contain_text("Material after-tax change")
    expect(page.locator("#models-history-events")).to_contain_text("$100.00 to $105.00")
    page.locator("#models-history-scope").select_option("all")
    page.locator("#models-structure").select_option("tiered")
    expect(page.locator("#models-history-events")).to_contain_text("Material after-tax change")
    expect(page.locator("#models-last-changed")).to_contain_text("not yet observed")
    page.locator("#models-history-scope").select_option("selected")
    expect(page.locator("#models-history-events")).not_to_contain_text("Material after-tax change")
    page.locator('[data-view="across-canada"]').click()
    expect(page.locator("#across-content table")).to_be_visible()
    assert requests == ["data/representative_models.json"] and errors == []


@pytest.mark.parametrize("failure", ["http", "json", "mismatched", "usage", "benchmark", "last_changed"])
def test_optional_history_failure_never_hides_usable_models(open_site, payload, failure):
    from pipeline import model_monitoring as monitoring

    history = failure
    if failure not in ("http", "json"):
        history = monitoring.record_refresh(None, payload,
                                            monitoring.generation_receipt(payload, previous={"status": "absent"}))
        if failure == "mismatched":
            history["last_refresh"]["generated_at"] = "2000-01-01T00:00:00Z"
        elif failure == "usage":
            payload["models"][0]["levels"][0]["kwh"] += 1
        elif failure == "benchmark":
            payload["models"][0]["levels"][0]["market_benchmark"] = {"available": False}
        else:
            history["last_changed"][payload["models"][0]["id"]] = "2000-01-01T00:00:00Z"
    page, requests, errors = open_site(payload, history=history)
    page.locator('[data-view="models"]').click()
    expect(page.locator("#models-table-wrap table")).to_be_visible()
    expect(page.locator("#models-last-changed")).to_contain_text("history unavailable")
    page.locator("#models-history summary").click()
    expect(page.locator("#models-history-notice")).to_contain_text("The model prices remain available")
    page.locator('[data-view="across-canada"]').click()
    expect(page.locator("#across-content table")).to_be_visible()
    assert requests == ["data/representative_models.json"] and errors == []


@pytest.mark.parametrize("first", ["models", "across-canada"])
def test_shared_load_and_separate_structures(open_site, payload, first):
    page, requests, errors = open_site(payload)
    assert requests == []
    page.locator(f'[data-view="{first}"]').click()
    page.locator('[data-view="across-canada"]').click()
    expect(page.locator("#across-content table")).to_be_visible()
    expect(page.locator("#across-usage")).to_have_value("1000")
    provinces = page.locator(".across-table tbody tr").evaluate_all(
        "rows => [...new Set(rows.map(row => row.dataset.province))]")
    assert len(provinces) == 13
    # Across-Canada compares residential electricity only; Phase 7D gas models never appear in it.
    on = [m for m in payload["models"] if m["key"]["province"] == "ON" and m["key"]["sector"] == "residential"
          and m["key"]["fuel"] == "electricity"]
    expect(page.locator('tr[data-province="ON"]')).to_have_count(len(on))
    for kwh in (500, 1000, 2000):
        page.select_option("#across-usage", str(kwh))
        for model in on:
            level = next(level for level in model["levels"] if level["kwh"] == kwh)
            label = page.evaluate("key => CanadaUtilityModels.structureLabels[key]", model["key"]["structure"])
            row = page.locator('tr[data-province="ON"]').filter(has=page.get_by_role("cell", name=label, exact=True))
            for index, field in ((1, "without_tax"), (2, "with_tax")):
                amount = page.evaluate("value => CanadaUtilityModels.money(value)", level[field]["median"])
                expect(row.locator("td").nth(index)).to_have_text(amount)
    for province in ("YT", "NT", "NU"):
        expect(page.locator(f'tr[data-province="{province}"]')).to_contain_text("Not modelled yet")
    page.locator('[data-view="models"]').click()
    expect(page.locator("#models-content")).to_be_visible()
    assert len(requests) == 1
    assert not errors


def test_tax_rebate_clarification_is_next_to_prices_without_changing_totals(open_site, payload):
    model = next(m for m in payload["models"] if m["id"] == "ON|electricity|residential|tou|-")
    payload["models"] = [model]
    page, _, errors = open_site(payload)
    page.locator('[data-view="models"]').click()
    table = page.locator("#models-table-wrap")
    expect(table.get_by_role("columnheader", name="Median before tax and rebates", exact=True)).to_be_visible()
    expect(table.get_by_role("columnheader", name="Median with tax and rebates", exact=True)).to_be_visible()
    note = table.locator(".rm-rebate-note")
    expect(note).to_have_count(1)
    expect(note).to_contain_text("Ontario Electricity Rebate")
    expect(note).to_contain_text("exceed sales taxes")
    for level in model["levels"]:
        row = table.get_by_role("row").filter(has=page.get_by_role(
            "rowheader", name=re.compile(f"{level['kwh']:,.0f} kWh")))
        for column, field in (("without", "without_tax"), ("with", "with_tax")):
            amount = page.evaluate("n => CanadaUtilityModels.money(n)", level[field]["median"])
            expect(row.locator(f'[data-col="{column}"]')).to_have_text(amount)

    page.locator('[data-view="across-canada"]').click()
    expect(page.locator("#across-tax option:checked")).to_have_text("With tax and rebates")
    expect(page.locator("#across-chart-title")).to_contain_text("after tax and rebates")
    expect(page.locator("#across-content").get_by_role(
        "columnheader", name="With tax and rebates", exact=True)).to_be_visible()
    expect(page.locator("#across-chart .rm-rebate-note")).to_contain_text("Ontario Electricity Rebate")
    typical = next(level for level in model["levels"] if level["id"] == "typical")
    bar = page.locator(".across-bar")
    expect(bar).to_have_attribute("data-value", str(typical["with_tax"]["median"]))
    page.select_option("#across-tax", "without_tax")
    expect(page.locator("#across-chart-title")).to_contain_text("before tax and rebates")
    assert float(bar.get_attribute("data-value")) == typical["without_tax"]["median"]
    assert not errors


@pytest.mark.parametrize("case", ["not_applied", "higher_total", "missing_total"])
def test_rebate_explanation_requires_applied_rebate_and_lower_published_total(open_site, payload, case):
    model = next(m for m in payload["models"] if m["id"] == "ON|electricity|residential|tou|-")
    payload["models"] = [model]
    for level in model["levels"]:
        if case == "not_applied":
            level["with_tax"]["not_applied"] = level["with_tax"]["lines"]
            level["with_tax"]["lines"] = []
        else:
            level["with_tax"]["median"] = (
                level["without_tax"]["median"] + 1 if case == "higher_total" else None)
    page, _, errors = open_site(payload)
    page.locator('[data-view="models"]').click()
    expect(page.locator("#models-content")).to_be_visible()
    expect(page.locator("#models-table-wrap .rm-rebate-note")).to_have_count(0)
    page.locator('[data-view="across-canada"]').click()
    expect(page.locator("#across-content table")).to_be_visible()
    expect(page.locator("#across-chart .rm-rebate-note")).to_have_count(0)
    assert not errors


@pytest.mark.parametrize("state", ["market_energy_pending", "market_energy_estimated", "not_computable", "withheld",
                                   "missing_level", "delivery_only"])
def test_incomplete_costs_and_synthetic_values_are_never_compared(open_site, payload, state):
    model = next(m for m in payload["models"] if m["key"]["sector"] == "residential")
    model["key"]["province"] = "NU"
    model["levels"] = [{"id": "typical", "kwh": 1000, "without_tax": {"median": 98765.43, "n": 2},
                        "with_tax": {"median": 98765.43, "n": 2},
                        "illustrative_all_in": {"median": 98765.43}}]
    if state == "withheld":
        model["levels"][0]["withheld"] = {"reason": "Required contributor missing"}
    elif state == "missing_level":
        model["levels"] = []
    elif state == "delivery_only":
        model["cost_basis"] = "delivery_only_no_energy_component"
    else:
        model["state"] = state
    page, _, errors = open_site(payload)
    page.locator('[data-view="across-canada"]').click()
    row = page.locator('tr[data-province="NU"]')
    expect(row).to_contain_text("not a full cost")
    expect(row.locator("td").nth(1)).to_have_text("\u2014")
    expect(row.locator("td").nth(2)).to_have_text("\u2014")
    assert "98,765" not in page.locator("#across-content").inner_text()
    assert not errors


def test_sources_and_model_text_are_not_html(open_site, payload):
    model = next(m for m in payload["models"] if m["key"]["sector"] == "residential")
    model["method"] = "<img src=x onerror=alert(1)>"
    model["utilities"] = [{"utility": "Example", "records": [
        {"source_url": "javascript:alert(1)"}, {"source_url": "https://example.org/official.pdf"}]}]
    page, _, errors = open_site(payload)
    page.locator('[data-view="across-canada"]').click()
    expect(page.locator("#across-content table")).to_be_visible()
    assert page.locator("#across-content img").count() == 0
    assert page.locator('#across-content a[href^="javascript:"]').count() == 0
    expect(page.locator('#across-content a[href="https://example.org/official.pdf"]')).to_have_count(1)
    assert not errors


@pytest.mark.parametrize("failure", ["http", "json", "schema"])
def test_unavailable_models_retry_without_breaking_other_views(open_site, payload, failure):
    page, requests, errors = open_site(payload, failures=[failure])
    page.locator('[data-view="across-canada"]').click()
    expect(page.locator("#across-status")).to_contain_text("not available")
    page.locator('[data-view="rates"]').click()
    expect(page.locator(".compare-add").first).to_be_visible()
    page.locator('[data-view="across-canada"]').click()
    expect(page.locator("#across-content table")).to_be_visible()
    assert len(requests) == 2
    assert not errors


def test_assumptions_both_levels_and_safe_text(open_site, payload):
    model = next(m for m in payload["models"] if m["key"]["province"] == "ON"
                 and m["key"]["size_band"] == "commercial_small" and m["key"]["structure"] == "tou")
    model["fixed_charge_variants"] = [
        {"reference": "Single-phase 10 kW", "levels": ["s1"], "utilities": ["Example"],
         "components": ["Chosen single-phase"], "decided": "user 2026-10-30"},
        {"reference": "<img src=x onerror=alert(1)>Three-phase 25 kW", "levels": ["s2"],
         "utilities": ["Example"], "components": ["Chosen three-phase"], "decided": "user 2026-10-30"},
    ]
    for level in model["levels"]:
        for row in level["utilities"]:
            row["fixed_charge_variants"] = [{"component": "Chosen " + level["id"]}]
    page, _, errors = open_site(payload)
    page.locator('[data-view="models"]').click()
    page.select_option("#models-segment", "commercial|commercial_small")
    expect(page.locator(".rm-fixed-assumptions")).to_contain_text("Single-phase 10 kW")
    expect(page.locator(".rm-fixed-assumptions")).to_contain_text("Three-phase 25 kW")
    expect(page.locator(".rm-fixed-assumptions")).to_contain_text("user 2026-10-30")
    assert page.locator(".rm-fixed-assumptions img").count() == 0
    assert "Chosen " in page.locator("#models-notes").inner_text()
    assert not errors


def test_residential_levels_show_reference_and_sensitivity_tags(open_site, payload):
    # Owner decision 29 (2026-11-20): 1,000 kWh is the reference level, 500 and 2,000 kWh are sensitivity levels.
    page, _, errors = open_site(payload)
    page.locator('[data-view="models"]').click()
    rows = page.locator("#models-table-wrap tbody tr th")
    expect(rows.nth(0)).to_contain_text("500 kWh")
    expect(rows.nth(0)).to_contain_text("Sensitivity")
    expect(rows.nth(1)).to_contain_text("Reference")
    expect(rows.nth(2)).to_contain_text("Sensitivity")
    assert "Typical" not in page.locator("#models-table-wrap").inner_text()
    assert not errors


def test_commercial_gas_models_name_the_class_used_at_each_level(open_site, payload):
    from tests.test_models_7d2_gas import _build as build_gas

    gas = build_gas()
    payload["models"] += [m for m in gas["models"] if m["id"] in (
        "MB|gas|commercial|flat|commercial_small", "NB|gas|commercial|tiered|commercial_medium")]
    page, _, errors = open_site(payload)
    page.locator('[data-view="models"]').click()
    page.select_option("#models-province", "MB")
    page.select_option("#models-fuel", "gas")
    page.select_option("#models-segment", "commercial|commercial_small")
    expect(page.locator("#models-title")).to_have_text("Manitoba gas - commercial small building - flat-rate")
    table = page.locator("#models-table-wrap")
    expect(table).to_contain_text("1,000 m³")
    expect(table.locator("tbody tr").nth(1)).to_contain_text("Reference")
    notes = page.locator("#models-notes")
    expect(notes.locator(".rm-class-selection")).to_contain_text(
        "Centra Gas Manitoba: customers may elect COM-SGS or COM-LGS; the cheaper is used at each level")
    contributors = notes.locator(".rm-details").first
    contributors.locator("summary").click()
    expect(contributors).to_contain_text("Class used")
    expect(contributors).to_contain_text("COM-SGS; cheaper of COM-SGS $230.65 and COM-LGS $248.70")
    page.select_option("#models-province", "NB")
    page.select_option("#models-segment", "commercial|commercial_medium")
    expect(notes.locator(".rm-class-selection")).to_contain_text("Peak month: 1.85 x the level")
    expect(notes.locator(".rm-fixed-assumptions")).to_contain_text("peak month = 1.85 x the level")
    assert not errors


def test_rate_browser_shows_component_periods_and_tags_ended_prices(open_site, payload):
    # Owner decision 34 (2026-11-23): dated components show their period; ended ones are tagged, never hidden.
    import json

    fixture = SITE.parent / "tests" / "fixtures" / "rm_records_7d2_gas.json"
    rates = [r for r in json.loads(fixture.read_text(encoding="utf-8"))["records"]
             if r["utility_name"] == "SaskEnergy"]
    ended, current = rates[0]["components"][0], rates[0]["components"][1]
    ended.update(effective_date="2000-01-01", end_date="2000-01-31")
    current.update(effective_date="2000-01-01", end_date="2999-12-31")
    for component in rates[0]["components"][2:] + rates[1]["components"]:
        component["end_date"] = None
    page, _, errors = open_site(payload, rates=rates)
    card = page.locator(".rate-card").filter(has_text=rates[0]["name"]).first
    expect(card.locator(".ended-badge")).to_have_count(1)
    card.locator(".card-title").click()
    modal = page.locator("#modal-content")
    expect(modal).to_contain_text("Jan 1-31, 2000")
    expect(modal).to_contain_text("Jan 1, 2000 - Dec 31, 2999")
    expect(modal.locator(".ended-badge")).to_have_count(1)
    assert not errors


def test_mobile_all_views_preserve_existing_tariff_comparison(open_site, payload):
    page, _, errors = open_site(payload, width=390)
    page.locator(".compare-add").first.click()
    page.locator('[data-view="rates"]').click()
    page.locator(".compare-add").nth(1).click()
    expect(page.locator("#compare-count")).to_have_text("2/4")
    for view in ("market", "models", "across-canada", "compare"):
        page.locator(f'[data-view="{view}"]').click()
        expect(page.locator("#view-" + view)).to_be_visible()
    expect(page.locator("#comparison-container")).to_contain_text("no total is calculated")
    page.locator(".compare-remove").first.click()
    expect(page.locator("#compare-count")).to_have_text("1/4")
    page.locator('[data-view="across-canada"]').click()
    expect(page.locator(".across-table")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
    assert not errors


@pytest.mark.parametrize("width", [1280, 390])
def test_territorial_models_show_costs_before_and_after_subsidies(open_site, payload, width):
    # Method 7T-1 (owner decisions 67, 69, 72 and 74, 2026-11-24): territorial totals are before subsidies, the
    # after-subsidy median is published before tax only, interim rates are labelled and Nunavut says why it has
    # no after-subsidy cost. Every amount comes from the engine's own territorial build, never from the browser.
    territorial = copy.deepcopy(_builds()["territorial"]["models"])
    payload["models"] += territorial
    nt = next(m for m in territorial if m["key"]["province"] == "NT" and m["key"]["sector"] == "residential")
    level = next(item for item in nt["levels"] if item["kwh"] == 1000)
    page, _, errors = open_site(payload, width=width)

    def money(value):
        return page.evaluate("value => CanadaUtilityModels.money(value)", value)

    after = level["after_subsidy"]["without_tax"]["median"]
    page.locator('[data-view="models"]').click()
    page.locator("#models-province").select_option("NT")
    expect(page.locator("#models-interim")).to_contain_text("Interim rates: Naka Power Utilities (NWT)")
    expect(page.locator("#models-table-wrap > table")).to_contain_text(money(level["without_tax"]["median"]))
    expect(page.locator(".rm-subsidies table")).to_contain_text(money(after))
    expect(page.locator(".rm-subsidies")).to_contain_text("before tax only")
    page.locator("#models-province").select_option("NU")
    expect(page.locator(".rm-subsidies")).to_contain_text("No cost after subsidies is shown")
    expect(page.locator(".rm-subsidies table")).to_have_count(0)
    page.locator("#models-province").select_option("ON")
    expect(page.locator(".rm-subsidies")).to_have_count(0)
    expect(page.locator("#models-interim")).to_be_hidden()
    page.locator('[data-view="across-canada"]').click()
    row = page.locator('tr[data-province="NT"]')
    expect(row).to_contain_text("before subsidies")
    expect(row).to_contain_text(f"After automatic subsidies: {money(after)} before tax")
    expect(page.locator('tr[data-province="NU"]')).to_contain_text("Before subsidies only")
    expect(page.locator('tr[data-province="YT"]')).not_to_contain_text("Not modelled yet")
    expect(page.locator("#across-chart")).to_contain_text("(before subsidies)")
    expect(page.locator(".across-subsidy-note")).to_be_visible()
    if width == 390:
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
    assert not errors


# ── French pages (bilingual interface, brief section 11, 2026-12-09) ──
# The French walk of tests/test_site_i18n.py reaches each view's default state only. These tests open the other states
# (gas and territorial models, the change log, opened details, failure notices) in French and, in the test-only pseudo
# language, check that no visible interface text bypasses t(). Source evidence stays as published: utility and tariff
# names, and the pipeline's texts until it writes their "<key>_fr" versions, are marked lang="en".

PSEUDO_SCRIPT = "window.CUC_I18N_PSEUDO = true;"


def french_page(open_site, payload, pseudo=False, **options):  # noqa: F811
    """open_site's page loaded again in French (?lang=fr); pseudo=True marks every translated text (site/js/i18n.js)."""
    page, requests, errors = open_site(payload, **options)
    if pseudo:
        page.add_init_script(PSEUDO_SCRIPT)
    page.goto("http://utility.test/?lang=fr")
    expect(page.locator(".compare-add")).to_have_count(2)
    assert page.evaluate("document.documentElement.lang") == "fr"
    return page, requests, errors


def open_details(page, scope):
    page.evaluate("scope => document.querySelectorAll(scope + ' details').forEach(d => { d.open = true; })", scope)


def untranslated(page, *documents):
    """Visible interface text of a pseudo-language page that bypassed t(): tests/test_site_i18n.py's collection and word
    rules, with the strings of the served documents as source evidence."""
    from tests.test_site_i18n import VISIBLE_TEXT, _untranslated

    found = set()

    def walk(value):
        if isinstance(value, dict):
            for item in value.values():
                walk(item)
        elif isinstance(value, list):
            for item in value:
                walk(item)
        elif isinstance(value, str) and len(value) >= 3:
            found.add(value)

    for document in documents:
        walk(document)
    data = sorted(found, key=len, reverse=True)
    return [f"{item['where']}: {item['text'][:120]!r}" for item in page.evaluate(VISIBLE_TEXT)
            if not item["source"] and _untranslated(item["text"], data, item.get("rest"))]


def _more_models_and_history(payload):
    """Adds gas and territorial models, then records two refreshes: the Ontario residential TOU reference level's
    median with tax and rebates goes from $100 to $105 (a material change)."""
    from datetime import timedelta

    from pipeline import model_monitoring as monitoring
    from tests.test_models_7d2_gas import _build as build_gas
    from tests.test_site_models import BUILDS

    known = {model["id"] for model in payload["models"]}
    gas = [model for model in build_gas()["models"] if model["id"] in (
        "MB|gas|commercial|flat|commercial_small", "NB|gas|commercial|tiered|commercial_medium")]
    payload["models"] += [copy.deepcopy(model) for model in gas + BUILDS["territorial"]["models"]
                          if model["id"] not in known]
    model = next(m for m in payload["models"] if m["id"] == "ON|electricity|residential|tou|-")
    level = next(level for level in model["levels"] if level["id"] == "typical")
    level["with_tax"]["median"] = 100
    history = monitoring.record_refresh(None, payload,
                                        monitoring.generation_receipt(payload, previous={"status": "absent"}))
    level["with_tax"]["median"] = 105
    payload["generated_at"] = (monitoring.timestamp(payload["generated_at"]) + timedelta(seconds=1)).isoformat()
    receipt = monitoring.generation_receipt(payload, previous={
        "status": "known", "generated_at": history["last_refresh"]["generated_at"],
        "fingerprint": history["last_refresh"]["model_fingerprint"],
    })
    return monitoring.record_refresh(history, payload, receipt)


MODEL_STATES = (("MB", "gas", "commercial|commercial_small"), ("NB", "gas", "commercial|commercial_medium"),
                ("NT", "electricity", "residential"), ("NU", "electricity", "residential"),
                ("YT", "electricity", "residential"), ("ON", "electricity", "commercial|commercial_small"))


def _select_model(page, province, fuel, segment):
    page.select_option("#models-province", province)
    page.select_option("#models-fuel", fuel)
    page.select_option("#models-segment", segment)
    expect(page.locator("#models-table-wrap")).not_to_be_empty()


def test_french_models_view_translates_gas_territorial_history_and_details(open_site, payload):
    history = _more_models_and_history(payload)
    page, _, errors = french_page(open_site, payload, history=history)
    page.locator('[data-view="models"]').click()
    # The pipeline's French label ("label_fr") reads like the name built from the model key's codes without one.
    expect(page.locator("#models-title")).to_have_text("Ontario, électricité - résidentiel - selon l'heure (TOU)")
    expect(page.locator("#models-segment option:checked")).to_have_text("Résidentiel")
    expect(page.locator("#models-last-changed")).to_contain_text("Dernière modification")
    page.locator("#models-history summary").click()
    events = page.locator("#models-history-events")
    expect(events).to_contain_text("Modification importante après taxes")
    expect(events).to_contain_text(re.compile(r"de\s100,00\s\$\sà\s105,00\s\$\s\(\+5,0\s%\)"))
    expect(page.locator("#models-table-wrap thead th").first).to_have_text("Consommation mensuelle")
    expect(page.locator('#models-table-wrap [data-col="with"]').first).to_have_text(re.compile(r"^\d+,\d\d\s\$$"))
    method = page.locator("#models-notes .methodology-summary")
    expect(method).not_to_have_attribute("lang", "en")  # the pipeline's French method ("method_fr")
    expect(method).to_contain_text("Indicateur de comparaison modélisé, et non un tarif facturé à qui que ce soit.")

    _select_model(page, "MB", "gas", "commercial|commercial_small")
    expect(page.locator("#models-title")).to_have_text("Manitoba, gaz naturel - commercial, petit bâtiment - uniforme")
    table = page.locator("#models-table-wrap")
    expect(table.locator("tbody tr").nth(1)).to_contain_text("Référence")
    expect(table).to_contain_text(re.compile(r"1\s000\sm³"))
    classes = page.locator("#models-notes .rm-class-selection")
    expect(classes.locator("h3")).to_have_text("Catégorie utilisée à chaque niveau")
    expect(classes).to_contain_text("les clients peuvent choisir COM-SGS ou COM-LGS; la moins chère est utilisée")
    expect(classes.locator('[lang="en"]').first).to_have_text("Centra Gas Manitoba")
    _select_model(page, "NB", "gas", "commercial|commercial_medium")
    expect(classes).to_contain_text(re.compile(r"Mois de pointe\s:\s1,85\sx\sle niveau"))

    _select_model(page, "NT", "electricity", "residential")
    expect(page.locator("#models-interim")).to_contain_text(re.compile(r"^Tarifs provisoires\s:\sNaka Power Utilities"))
    expect(page.locator('#models-interim [lang="en"]')).to_have_text("Naka Power Utilities (NWT)")
    subsidies = page.locator(".rm-subsidies")
    expect(subsidies.locator("h4")).to_have_text("Après les subventions automatiques (avant taxes)")
    expect(subsidies.locator("caption")).to_contain_text("Coût mensuel médian après les subventions automatiques")
    _select_model(page, "NU", "electricity", "residential")
    expect(subsidies).to_contain_text("Aucun coût après subventions n'est présenté.")
    _select_model(page, "YT", "electricity", "residential")
    open_details(page, "#models-notes")
    notes = page.locator("#models-notes")
    expect(notes).to_contain_text("publient un recueil de tarifs commun, compté une seule fois")
    summaries = [" ".join(text.split()) for text in notes.locator("details > summary").all_inner_texts()]
    assert any(text.startswith("Avenants tarifaires en pourcentage (") for text in summaries), summaries
    assert any(text.startswith("Liste des distributeurs qui contribuent (") for text in summaries), summaries
    assert any(text.startswith("Exclusions (") for text in summaries), summaries
    assert page.evaluate("window.CUC_I18N.missing()") == []
    assert page.evaluate("window.CUC_I18N.conflicts()") == []
    assert not errors


def test_pseudo_language_covers_the_other_model_states(open_site, payload):
    import json

    history = _more_models_and_history(payload)
    page, _, errors = french_page(open_site, payload, pseudo=True, history=history)
    problems = {}

    def check(state):
        open_details(page, "#view-models")
        found = untranslated(page, payload, history)
        if found:
            problems[state] = found

    page.locator('[data-view="models"]').click()
    expect(page.locator("#models-table-wrap table")).to_be_visible()
    open_details(page, "#view-models")
    page.locator("#models-history-scope").select_option("all")
    check("Ontario residential with the change log")
    for province, fuel, segment in MODEL_STATES:
        _select_model(page, province, fuel, segment)
        check(f"{province} {fuel} {segment}")
    assert not problems, json.dumps(problems, indent=1, ensure_ascii=False)
    assert not errors


def test_french_across_canada_rows_pseudo_language_and_failure_notices(open_site, payload):
    from tests.test_site_models import BUILDS

    known = {model["id"] for model in payload["models"]}
    payload["models"] += [copy.deepcopy(m) for m in BUILDS["territorial"]["models"] if m["id"] not in known]
    page, _, errors = french_page(open_site, payload)
    page.locator('[data-view="across-canada"]').click()
    expect(page.locator("#across-content table")).to_be_visible()
    expect(page.locator("#across-chart-title")).to_have_text(
        re.compile(r"^Coût mensuel taxes et remises comprises, à 1\s000\skWh$"))
    expect(page.locator("#across-content thead th")).to_have_text([
        "Province ou territoire", "Structure tarifaire", "Avant taxes et remises", "Taxes et remises comprises",
        "Contributeurs", "État", "Contexte"])
    names = page.locator(".across-table tbody th").evaluate_all("cells => [...new Set(cells.map(c => c.textContent))]")
    assert names[:2] == ["Alberta", "Colombie-Britannique"]  # the French names in French order
    assert names.index("Île-du-Prince-Édouard") < names.index("Manitoba")
    nt = page.locator('tr[data-province="NT"]')
    expect(nt).to_contain_text("Modélisé - avant subventions")
    expect(nt).to_contain_text("Après les subventions automatiques")
    expect(page.locator('tr[data-province="NU"]')).to_contain_text("Avant subventions seulement")
    # The pipeline's French reason ("reason_fr"): nothing left marked English.
    expect(page.locator('tr[data-province="NU"] .across-subsidy')).to_contain_text("Qulliq Energy ne publie pas le prix")
    expect(page.locator('tr[data-province="NU"] .across-subsidy [lang="en"]')).to_have_count(0)
    expect(page.locator("#across-chart")).to_contain_text("(avant subventions)")
    page.select_option("#across-tax", "without_tax")
    expect(page.locator("#across-chart-title")).to_contain_text("avant taxes et remises")
    assert page.evaluate("window.CUC_I18N.missing()") == []
    assert not errors

    pseudo, _, errors = french_page(open_site, payload, pseudo=True)
    pseudo.locator('[data-view="across-canada"]').click()
    expect(pseudo.locator("#across-content table")).to_be_visible()
    open_details(pseudo, "#view-across-canada")
    assert not untranslated(pseudo, payload)
    assert not errors

    failed, _, errors = french_page(open_site, payload, failures=["http", "http"])
    failed.locator('[data-view="across-canada"]').click()
    expect(failed.locator("#across-status")).to_contain_text("Les comparaisons partout au Canada ne sont pas disponibles")
    failed.locator('[data-view="models"]').click()
    expect(failed.locator("#models-notice")).to_contain_text("Les modèles représentatifs ne sont pas disponibles")
    assert failed.evaluate("window.CUC_I18N.missing()") == []
    assert not errors


def test_typical_costs_selectors_estimated_energy_and_ranked_gas_per_gj(open_site, payload):
    # Owner decisions 177-179 (2026-12-11): "Typical costs" sub-tab with fuel, customer and usage selectors,
    # ON/AB 50 kW+ labelled estimated market energy, and gas ranked by published $/GJ with native monthly costs.
    from tests.test_models_7d_gas import _build as build_gas

    gas_models = [copy.deepcopy(m) for m in build_gas()["models"]
                  if m["key"]["fuel"] == "gas" and m["key"]["sector"] == "residential"]
    # Add an ON 50-499 kW model with estimated market energy and an AB one with market_energy_pending.
    med_on = {
        "id": "ON|electricity|commercial|demand|commercial_medium",
        "key": {"province": "ON", "fuel": "electricity", "sector": "commercial", "structure": "demand",
                "size_band": "commercial_medium"},
        "label": "Ontario electricity - commercial medium - demand",
        "state": "market_energy_estimated", "provenance": "modeled",
        "cost_basis": "delivery_and_estimated_market_energy",
        "energy": {"status": "market_estimated", "market_pending": []},
        "coverage": {"contributing_utilities": ["Alpha Hydro"], "effective_dates": ["2026-01-01"]},
        "utilities": [], "warnings": [], "method": "Estimated market energy included.",
        "levels": [{"id": "m1", "kwh": 25000, "kw": 100, "role": "reference",
                    "without_tax": {"median": 4200.0, "n": 2}, "with_tax": {"median": 4746.0, "n": 2}}],
    }
    med_ab = copy.deepcopy(med_on)
    med_ab.update(id="AB|electricity|commercial|demand|commercial_medium",
                  key={**med_on["key"], "province": "AB"},
                  state="market_energy_pending", cost_basis="delivery_only",
                  energy={"status": "market_pending", "market_pending": ["ENMAX Power"]})
    payload["models"] = [m for m in payload["models"] if m["id"] not in (med_on["id"], med_ab["id"])] + [
        med_on, med_ab, *gas_models]

    page, _, errors = open_site(payload)
    page.locator('[data-view="across-canada"]').click()
    expect(page.locator('[data-across-tab="residential"]')).to_have_text("Typical costs")
    expect(page.locator("#across-fuel")).to_have_value("electricity")
    expect(page.locator("#across-customer")).to_have_value("residential")
    expect(page.locator("#across-usage")).to_have_value("1000")

    # Electricity -> Medium business: ON estimated market energy is charted & labelled; AB pending has no bar.
    page.select_option("#across-customer", "commercial_medium")
    expect(page.locator("#across-usage")).to_have_value("m1")
    expect(page.locator('.across-group[data-province="ON"] .across-bar')).to_have_count(1)
    expect(page.locator('.across-group[data-province="ON"]')).to_contain_text("Estimated energy")
    expect(page.locator(".across-estimated-note")).to_be_visible()
    expect(page.locator('.across-group[data-province="AB"] .across-bar')).to_have_count(0)
    expect(page.locator('tr[data-province="AB"]')).to_contain_text("Market energy pending")

    # Natural gas -> Residential: ranked lowest to highest by $/GJ; native monthly costs and conversions shown.
    page.select_option("#across-fuel", "gas")
    expect(page.locator("#across-customer")).to_have_value("commercial_medium")
    page.select_option("#across-customer", "residential")
    expect(page.locator("#across-usage")).to_have_value("reference")
    ranked_vals = page.locator("#across-chart .across-bar").evaluate_all(
        "bars => bars.map(b => parseFloat(b.dataset.value))")
    assert len(ranked_vals) >= 4 and ranked_vals == sorted(ranked_vals)
    expect(page.locator('tr[data-province="AB"]')).to_contain_text("Billed in GJ (no conversion)")
    expect(page.locator('tr[data-province="MB"]')).to_contain_text("37.3 MJ/m³ (CER factor)")
    expect(page.locator('tr[data-province="MB"]')).to_contain_text("200 m³")
    expect(page.locator('tr[data-province="PE"] .across-incomplete')).to_contain_text("No representative model")
    expect(page.locator('.across-group[data-province="PE"] .across-bar')).to_have_count(0)

    # French page + pseudo-language check on ranked gas view.
    fr_page, _, fr_errors = french_page(open_site, payload)
    fr_page.locator('[data-view="across-canada"]').click()
    expect(fr_page.locator('[data-across-tab="residential"]')).to_have_text("Coûts typiques")
    fr_page.select_option("#across-fuel", "gas")
    expect(fr_page.locator("#across-content thead th").first).to_have_text("Rang")
    expect(fr_page.locator('tr[data-province="AB"]')).to_contain_text("Facturé en GJ (sans conversion)")
    expect(fr_page.locator('tr[data-province="MB"]')).to_contain_text("37,3 MJ/m³ (facteur de la REC)")
    assert fr_page.evaluate("window.CUC_I18N.missing()") == []
    assert not errors and not fr_errors
