"""Offline browser tests for the Rate Browser's live-only views and the tariff Copy control (site/js/app.js).

Owner decision of 2026-12-08: estimated (seed) tariffs no longer appear in the public rate views (cards, details,
Compare), and every card and its details offer a Copy control that copies the whole tariff as plain text. Every request
is routed to the synthetic records below; the page clock is frozen at 2026-12-08 10:00 in Toronto. The clipboard is
replaced by a stub (the test origin is not a secure context, so browsers offer no clipboard API there).
"""
from __future__ import annotations

import mimetypes
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

import pytest
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
NOW = datetime(2026, 12, 8, 15, 0, tzinfo=timezone.utc)
SUMMARY = {"last_updated": "2026-12-04T16:42:48+00:00",
           "last_scrape_run": {"id": 48, "started_at": "2026-12-04T16:41:50+00:00"}}
CLIPBOARD_OK = """
window.__copied = [];
Object.defineProperty(navigator, "clipboard", {configurable: true, value: {
    writeText: text => { window.__copied.push(text); return Promise.resolve(); }}});
"""
CLIPBOARD_DENIED = """
Object.defineProperty(navigator, "clipboard", {configurable: true, value: {
    writeText: () => Promise.reject(new DOMException("Write permission denied.", "NotAllowedError"))}});
"""


def component(ctype, name, value, unit, **extra):
    base = {"component_type": ctype, "component_name": name, "charge_value": value, "charge_unit": unit,
            "charge_currency": "CAD", "sub_component": None, "tier_number": None, "tier_threshold": None,
            "tier_unit": None, "tou_period": None, "tou_hours": None, "season": None, "season_months": None,
            "demand_threshold_kw": None, "demand_unit": None, "market_reference": None, "market_source_url": None,
            "effective_date": "2026-01-01", "end_date": None, "source_url": "https://example.org/alpha.pdf",
            "source_detail": "PDF page 3", "confidence": "high", "notes": "Provenance: live_parsed. "}
    base.update(extra)
    return base


def record(rid, utility, name, province, fuel, effective, components, provenance="live", **extra):
    base = {"id": rid, "utility_id": rid, "scrape_run_id": 47, "name": name, "tariff_code": None, "utility_type": fuel,
            "customer_class": "commercial", "sub_class": None, "description": None, "eligibility": None,
            "demand_min_kw": None, "demand_max_kw": None, "usage_min": None, "usage_max": None, "usage_unit": None,
            "rate_structure": "flat", "effective_date": effective, "end_date": None, "source_id": None,
            "source_url": "https://example.org/alpha.pdf", "source_page": "PDF page 3", "confidence": "high",
            "notes": "Provenance: live_parsed. " if provenance == "live" else "Provenance: seed_fallback. Estimate.",
            "created_at": "2026-11-02 10:15:30", "utility_name": utility, "province": province,
            "provenance": provenance, "components": components}
    base.update(extra)
    return base


ALPHA = record(1, "Alpha Hydro", "Small General Service", "ON", "electricity", "2026-11-01", [
    component("fixed", "Service Charge", 30.5, "$/month"),
    component("energy", "On-Peak Energy", 0.203, "$/kWh", tou_period="on-peak", tou_hours="Weekdays 7 a.m. to 11 a.m.",
              effective_date="2026-11-01", end_date="2027-04-30", source_url="https://example.org/rpp",
              source_detail="RPP table, On-Peak"),
    component("energy", "Tier 1 Energy", 0.0931, "$/kWh", tier_number=1, tier_threshold=600, tier_unit="kWh/month",
              season="Winter", season_months="11,12,1,2,3,4"),
    component("transmission", "Low Voltage Service Rate", 0.0, "$/kW", demand_unit="kW",
              sub_component="low_voltage_service"),
    component("energy", "Market Energy", None, "$/kWh",
              market_reference="IESO Ontario Electricity Market Price + Class B Global Adjustment",
              market_source_url="https://www.ieso.ca/"),
    component("rider", "Revenue Adjustment (Rider R)", 26.7, "%",
              notes="Provenance: live_parsed. Percentage of base charges; not a per-unit price."),
    component("rebate", "Fuel Cost Adjustment (Rider A)", -0.0275, "$/kWh"),
    component("adjustment", "Negotiated Delivery Charge", None, "$/kWh", sub_component="conditional",
              notes="Provenance: live_parsed. Conditional: negotiated per contract."),
    component("energy", "November Supply", 0.10837, "$/kWh", effective_date="2026-11-01", end_date="2026-11-30"),
    component("demand", "Demand Charge", 14.0, "$/kW/month", demand_threshold_kw=50, demand_unit="kW"),
], tariff_code="SGS", rate_structure="tou", eligibility="Accounts under 50 kW.", demand_max_kw=50,
    notes="Provenance: live_parsed. Delivery charges only.")
BETA = record(2, "Beta Gas", "Residential Service", "MB", "gas", "2026-11-01", [
    component("fixed", "Basic Monthly Charge", 14.0, "$/month", source_url="https://example.org/beta.pdf",
              source_detail="Schedule A"),
    component("commodity", "Primary Gas", 0.1523, "$/m\u00b3", effective_date="2026-11-01", end_date="2027-01-31",
              source_url="https://example.org/beta.pdf", source_detail="Schedule A"),
], customer_class="residential", sub_class="Zone 1", scrape_run_id=48, end_date="2026-11-30",
    source_url="https://example.org/beta.pdf", source_page="Schedule A", confidence="medium",
    created_at="2026-11-20 08:00:00")
ENERGY = [component("energy", "Energy Charge", 0.12, "$/kWh")]
RATES = [
    ALPHA, BETA,
    # A utility and province with estimates only: never shown, and absent from the filters and counts.
    record(3, "Gamma Power", "General Service", "NB", "electricity", "2024-04-01", ENERGY, provenance="seed"),
    # The newest stored version is an estimate: the tariff is not shown (the models' rule: dedupe, then live).
    record(4, "Alpha Hydro", "Large Use", "ON", "electricity", "2026-01-01", ENERGY),
    record(5, "Alpha Hydro", "Large Use", "ON", "electricity", "2026-06-01", ENERGY, provenance="seed"),
    # An older estimate behind a live version changes nothing.
    record(6, "Beta Gas", "Residential Service", "MB", "gas", "2024-01-01", ENERGY, provenance="seed",
           customer_class="residential"),
    # A record without a provenance label counts as an estimate.
    record(7, "Delta Utility", "General Service", "QC", "electricity", "2026-11-01", ENERGY, provenance=None),
]
FOOTER = ["", "Copied from http://utility.test/ on 2026-12-08. This is the copy date, not a verification date.",
          "Charges are listed one by one as published. A bill also depends on usage, conditions, taxes and rebates."]
HEAD = ["Tariff details from Canada Utility Rates (published charges only; not a bill)", ""]
LIVE = "Provenance: live: read from the official source by this project's scraper"
CAD = "Currency: Canadian dollars (CAD) unless a charge says otherwise."
NO_END = "   Effective 2026-01-01; no end date stored"
ALPHA_TEXT = "\n".join(HEAD + [
    "Tariff: Small General Service", "Utility: Alpha Hydro", "Province or territory: Ontario (ON)",
    "Fuel: Electricity", "Customer class: Commercial", "Rate structure: Time-of-use (tou)", "Tariff code: SGS",
    "Eligibility and service conditions: Accounts under 50 kW.", "Stored demand limits: maximum 50 kW",
    "Effective date: 2026-11-01", "End date: none stored",
    "Confidence: High (Official published rates from a direct utility or regulator source.)", LIVE,
    "First stored: 2026-11-02 10:15 UTC", "Last stored by: scrape run 47",
    "Source: https://example.org/alpha.pdf (PDF page 3)", "Notes: Delivery charges only.", CAD, "",
    "Charges (10), each as published; no total is calculated:",
    "1. Service Charge (fixed): $30.50/month", NO_END,
    "2. On-Peak Energy (energy): $0.203/kWh",
    "   Time-of-use period: on-peak; hours: Weekdays 7 a.m. to 11 a.m.",
    "   Effective 2026-11-01; ends 2027-04-30", "   Source: https://example.org/rpp (RPP table, On-Peak)",
    "3. Tier 1 Energy (energy): $0.0931/kWh", "   Tier 1; threshold 600 kWh/month",
    "   Season: Winter (months 11,12,1,2,3,4)", NO_END,
    "4. Low Voltage Service Rate (transmission): $0.00/kW", "   Subcomponent: low voltage service",
    "   Demand unit: kW", NO_END,
    "5. Market Energy (energy): Variable: follows IESO Ontario Electricity Market Price + Class B Global "
    "Adjustment; no fixed value is published", "   Market source: https://www.ieso.ca/", NO_END,
    "6. Revenue Adjustment (Rider R) (rider): 26.7%", NO_END,
    "   Notes: Percentage of base charges; not a per-unit price.",
    "7. Fuel Cost Adjustment (Rider A) (rebate): -$0.0275/kWh", NO_END,
    "8. Negotiated Delivery Charge (adjustment): No value stored (see the notes)", "   Subcomponent: conditional",
    NO_END, "   Notes: Conditional: negotiated per contract.",
    "9. November Supply (energy): $0.10837/kWh", "   Effective 2026-11-01; ended 2026-11-30",
    "10. Demand Charge (demand): $14.00/kW/month", "   Applies above 50 kW", "   Demand unit: kW", NO_END,
] + FOOTER)
BETA_TEXT = "\n".join(HEAD + [
    "Tariff: Residential Service", "Utility: Beta Gas", "Province or territory: Manitoba (MB)",
    "Fuel: Natural gas (gas)", "Customer class: Residential", "Subclass: Zone 1", "Rate structure: Flat",
    "Effective date: 2026-11-01", "End date: 2026-11-30 (ended; a newer version has not been stored yet)",
    "Confidence: Medium (Regulatory or market-variable source; values may change periodically.)", LIVE,
    "First stored: 2026-11-20 08:00 UTC", "Last stored by: scrape run 48 on 2026-12-04",
    "Source: https://example.org/beta.pdf (Schedule A)", CAD, "",
    "Charges (2), each as published; no total is calculated:",
    "1. Basic Monthly Charge (fixed): $14.00/month", NO_END,
    "2. Primary Gas (commodity): $0.1523/m\u00b3", "   Effective 2026-11-01; ends 2027-01-31",
] + FOOTER)


@pytest.fixture(scope="module")
def browser():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        yield browser
        browser.close()


def _route(request):
    url = urlparse(request.request.url)
    path = url.path.lstrip("/")
    if url.hostname != "utility.test":
        request.fulfill(content_type="application/javascript", body="")
    elif path == "data/rates.json":
        request.fulfill(json=RATES)
    elif path == "data/summary.json":
        request.fulfill(json=SUMMARY)
    elif path.startswith("data/"):
        request.fulfill(json=[] if path in ("data/missing.json", "data/source_review_report.json") else {})
    else:
        file = SITE / (path or "index.html")
        if file.is_file():
            request.fulfill(body=file.read_bytes(), content_type=mimetypes.guess_type(str(file))[0] or "text/plain")
        else:
            request.fulfill(status=404, body="Not found")


@pytest.fixture
def open_site(browser):
    contexts = []

    def open_page(width=1280, clipboard=None, site_config=None, query=""):
        context = browser.new_context(viewport={"width": width, "height": 900}, timezone_id="America/Toronto")
        contexts.append(context)
        context.clock.set_fixed_time(NOW)
        context.route("**/*", _route)
        if site_config is not None:  # what Deploy Site writes for the repository it publishes
            context.route("**/js/site-config.js",
                          lambda request: request.fulfill(content_type="application/javascript", body=site_config))
        if clipboard:
            context.add_init_script(clipboard)
        page = context.new_page()
        errors = []
        page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto("http://utility.test/" + query)
        expect(page.locator(".rate-card")).to_have_count(2)
        return page, errors

    yield open_page
    for context in contexts:
        context.close()


def card(page, name):
    return page.locator(".rate-card").filter(has=page.locator(".card-title", has_text=name))


def test_estimates_never_appear_in_cards_filters_counts_or_compare(open_site):
    page, errors = open_site()
    expect(page.locator("#toggle-estimated")).to_have_count(0)
    expect(page.locator("#estimated-banner")).to_have_count(0)
    expect(page.locator(".seed-badge")).to_have_count(0)
    expect(page.locator(".rate-card .card-title")).to_have_text(["Small General Service", "Residential Service"])
    expect(page.locator("#results-count")).to_have_text("Showing 2 of 2 live-verified tariffs")
    expect(page.locator(".results-note")).to_have_text("Only rates read from an official source are shown.")
    assert [page.locator(f"#stat-{name}").inner_text() for name in ("utilities", "tariffs", "provinces")] == \
        ["2", "2", "2"]
    for filter_id, values in (("province", ["MB", "ON"]), ("utility", ["Alpha Hydro", "Beta Gas"])):
        options = page.locator(f"#filter-{filter_id} .ms-option input")
        assert options.evaluate_all("inputs => inputs.map(i => i.value)") == values
    # The live 2026-01-01 "Large Use" version is behind a newer estimate, so that tariff is not shown at all.
    expect(card(page, "Large Use")).to_have_count(0)

    page.locator("#filter-province .multi-select-btn").click()
    page.locator('#filter-province input[value="ON"]').check()
    page.locator("#filter-fuel .multi-select-btn").click()
    page.locator('#filter-fuel input[value="gas"]').check()
    expect(page.locator(".rate-card")).to_have_count(0)
    expect(page.locator(".rates-empty")).to_have_text("No live-verified tariffs match these filters.")
    expect(page.locator("#results-count")).to_have_text("Showing 0 of 2 live-verified tariffs")
    page.locator("#btn-clear-filters").click()

    card(page, "Small General Service").locator(".compare-add").click()
    expect(page.locator("#view-compare")).to_be_visible()
    expect(page.locator(".comparison-table thead th")).to_have_text(["Field / component", "Alpha Hydro"])
    assert not errors


def test_card_copy_writes_the_complete_tariff_without_opening_the_details(open_site):
    page, errors = open_site(clipboard=CLIPBOARD_OK)
    button = card(page, "Small General Service").locator(".copy-tariff")
    expect(button).to_have_attribute("aria-label", "Copy all details of Small General Service (Alpha Hydro) as text")
    button.click()
    expect(button).to_have_text("Copied")
    expect(page.locator("#copy-status")).to_have_text("Copied the details of Small General Service.")
    expect(page.locator("#modal-overlay")).to_be_hidden()
    assert page.evaluate("window.__copied") == [ALPHA_TEXT]
    # Keyboard: the card's own Copy control copies that card's tariff, not another one.
    card(page, "Residential Service").locator(".copy-tariff").focus()
    page.keyboard.press("Enter")
    page.wait_for_function("window.__copied.length === 2")
    assert page.evaluate("window.__copied[1]") == BETA_TEXT
    expect(page.locator("#modal-overlay")).to_be_hidden()
    assert not errors


def test_details_copy_copies_the_selected_tariff_with_french_feedback(open_site):
    page, errors = open_site(clipboard=CLIPBOARD_OK)
    card(page, "Residential Service").locator(".card-title").click()
    copy = page.locator("#modal-content .modal-actions .copy-tariff")
    expect(page.locator("#modal-content .modal-actions .btn-rate-history")).to_be_visible()
    copy.click()
    expect(copy).to_have_text("Copied")
    assert page.evaluate("window.__copied") == [BETA_TEXT]
    assert not errors
    # The page language (?lang=fr) decides the labels: identifiers, values and source text stay as stored.
    page, errors = open_site(clipboard=CLIPBOARD_OK, query="?lang=fr")
    card(page, "Residential Service").locator(".card-title").click()
    copy = page.locator("#modal-content .modal-actions .copy-tariff")
    expect(copy).to_have_text("Copier")
    copy.click()
    expect(copy).to_have_text("Copi\u00e9")
    expect(page.locator("#copy-status")).to_have_text("Les d\u00e9tails de Residential Service ont \u00e9t\u00e9 copi\u00e9s.")
    french = page.evaluate("window.__copied[0]").split("\n")
    assert french[0] == "D\u00e9tails du tarif de Canada Utility Rates (frais publi\u00e9s seulement; pas une facture)"
    for line in ("Province ou territoire : Manitoba (MB)", "\u00c9nergie : Gaz naturel (gas)",
                 "Cat\u00e9gorie de clients : R\u00e9sidentiel (residential)", "Structure tarifaire : Uniforme (flat)",
                 "Date de fin : 2026-11-30 (termin\u00e9; aucune version plus r\u00e9cente n\u2019est encore "
                 "enregistr\u00e9e)",
                 "Dernier enregistrement par : la collecte no 48 le 2026-12-04",
                 "1. Basic Monthly Charge (fixed) : $14.00/month",
                 "   En vigueur le 2026-11-01; se termine le 2027-01-31"):
        assert line in french, line
    assert not errors


@pytest.mark.parametrize("clipboard", [CLIPBOARD_DENIED, None], ids=["denied", "unavailable"])
def test_failed_copy_never_claims_success_and_offers_the_text(open_site, clipboard):
    page, errors = open_site(clipboard=clipboard)
    button = card(page, "Small General Service").locator(".copy-tariff")
    button.click()
    dialog = page.locator("#copy-overlay")
    expect(dialog).to_be_visible()
    expect(page.locator("#copy-overlay [role=dialog]")).to_have_attribute("aria-modal", "true")
    expect(page.locator("#copy-message")).to_contain_text("Automatic copy did not work")
    assert page.locator("#copy-text").input_value() == ALPHA_TEXT
    expect(page.locator("#copy-text")).to_be_focused()
    assert page.evaluate("(() => { const a = document.getElementById('copy-text'); "
                         "return a.selectionStart === 0 && a.selectionEnd === a.value.length; })()")
    expect(button).to_have_text("Copy")
    expect(page.locator("#copy-status")).to_have_text("Copy did not work. The text is shown for manual copying.")
    # Focus stays inside the dialog, and Escape closes it and returns to the Copy control.
    page.keyboard.press("Tab")
    expect(page.locator("#copy-close")).to_be_focused()
    page.keyboard.press("Tab")
    expect(page.locator("#copy-text")).to_be_focused()
    page.keyboard.press("Escape")
    expect(dialog).to_be_hidden()
    expect(button).to_be_focused()
    expect(page.locator("#modal-overlay")).to_be_hidden()
    # From the details window, closing the dialog leaves the details open.
    card(page, "Residential Service").locator(".card-title").click()
    page.locator("#modal-content .copy-tariff").click()
    expect(dialog).to_be_visible()
    assert page.locator("#copy-text").input_value() == BETA_TEXT
    page.locator("#copy-close").click()
    expect(dialog).to_be_hidden()
    expect(page.locator("#modal-overlay")).to_be_visible()
    expect(page.locator("#modal-content .copy-tariff")).to_be_focused()
    assert not [error for error in errors if "Clipboard" not in error]


def test_card_actions_fit_a_phone_screen(open_site):
    page, errors = open_site(width=390, clipboard=CLIPBOARD_OK)
    actions = card(page, "Small General Service").locator(".card-actions button")
    expect(actions).to_have_text(["Compare", "Copy"])
    boxes = [actions.nth(i).bounding_box() for i in range(2)]
    assert boxes[0]["y"] == boxes[1]["y"] and boxes[0]["x"] + boxes[0]["width"] <= boxes[1]["x"]
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
    assert not errors


@pytest.mark.parametrize(("site_config", "repository", "licence"), [
    # The tracked js/site-config.js names no repository: no repository link, the licence name stays plain text.
    (None, None, None),
    ('window.CUC_SITE_CONFIG = {"repositoryUrl": "https://github.com/fork-owner/fork-rates", '
     '"licenceUrl": "https://github.com/fork-owner/fork-rates/blob/HEAD/LICENSE"};',
     "https://github.com/fork-owner/fork-rates", "https://github.com/fork-owner/fork-rates/blob/HEAD/LICENSE"),
    ('window.CUC_SITE_CONFIG = {"repositoryUrl": "javascript:alert(1)", "licenceUrl": "http://example.org/l"};',
     None, None),
])
def test_footer_links_follow_the_deployment_settings_only(open_site, site_config, repository, licence):
    page, errors = open_site(site_config=site_config)
    link, licence_link = page.locator("#repository-link"), page.locator("#licence-link")
    if repository:
        expect(link).to_be_visible()
        expect(link).to_have_attribute("href", repository)
    else:
        expect(link).to_be_hidden()
        assert link.get_attribute("href") is None
    assert licence_link.get_attribute("href") == licence
    expect(licence_link).to_have_text("NRCan End-User Licence Agreement")
    assert "MaxPr1me" not in page.locator("footer").inner_html()
    assert not errors


BRANDING = ('window.CUC_SITE_CONFIG = {"repositoryUrl": null, "licenceUrl": null, "organization": {"name": '
            '{"en": "Example Agency", "fr": "Agence exemple"}, "url": "https://example.org/", "logo": {"src": '
            '"https://example.org/signature.svg", "alt": {"en": "Example Agency signature", "fr": ""}}}, '
            '"contact": {"url": "mailto:rates@example.org", "label": {"en": "", "fr": ""}}};')
UNSAFE_BRANDING = ('window.CUC_SITE_CONFIG = {"organization": {"name": {"en": "Agency"}, "url": "javascript:alert(1)", '
                   '"logo": {"src": "javascript:alert(1)", "alt": {"en": "Logo"}}}, '
                   '"contact": {"url": "http://example.org/contact", "label": {"en": "Contact"}}};')


def test_branding_and_contact_slots_stay_empty_until_configured(open_site):
    # The tracked settings name no organization or contact: both slots stay empty and hidden.
    page, errors = open_site()
    expect(page.locator("#site-brand")).to_be_hidden()
    expect(page.locator("#site-brand")).to_be_empty()
    expect(page.locator("#contact-link")).to_be_hidden()
    assert page.locator("#contact-link").get_attribute("href") is None
    assert not errors

    page, errors = open_site(site_config=BRANDING)
    brand = page.locator("#site-brand a")
    expect(brand).to_have_attribute("href", "https://example.org/")
    expect(brand.locator(".site-brand-name")).to_have_text("Example Agency")
    expect(brand.locator("img")).to_have_attribute("alt", "Example Agency signature")
    contact = page.locator("#contact-link")
    expect(contact).to_have_text("Contact us")
    expect(contact).to_have_attribute("href", "mailto:rates@example.org")
    assert not errors

    # French page: the French name; a text with no French version shows the English one, marked as English.
    page, errors = open_site(site_config=BRANDING, query="?lang=fr")
    expect(page.locator("#site-brand .site-brand-name")).to_have_text("Agence exemple")
    logo = page.locator("#site-brand img")
    expect(logo).to_have_attribute("alt", "Example Agency signature")
    expect(logo).to_have_attribute("lang", "en")
    expect(page.locator("#contact-link")).to_have_text("Nous joindre")
    assert not errors

    # Scripts and other schemes are never linked or loaded.
    page, errors = open_site(site_config=UNSAFE_BRANDING)
    expect(page.locator("#site-brand")).to_have_text("Agency")
    expect(page.locator("#site-brand a, #site-brand img")).to_have_count(0)
    expect(page.locator("#contact-link")).to_be_hidden()
    assert not errors
