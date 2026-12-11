"""Province switching, native hour labels and failure isolation without a network; the French market methodology."""
import copy
import re

import pytest
from playwright.sync_api import expect

from tests.test_across_canada import browser, french_page, model_template, open_site, payload  # noqa: F401
from tests.test_alberta_market import built  # noqa: F401
from tests.test_market_rolling import _base, _ga_notes, _month_keys, bom


@pytest.fixture
def markets(built):
    ontario = copy.deepcopy(_base().document)
    keys = _month_keys("2025-08")
    rows = ontario["monthly"]
    ontario["monthly"] = [
        dict(rows[index % len(rows)], month=key, era="hoep" if key < "2025-05" else "oemp")
        for index, key in enumerate(keys)]
    ontario["metadata"]["derivation_method"] = "observed_rolling_60m_hoep_oemp_ga"
    ontario["metadata"]["window"].update(start_month=keys[0], end_month=keys[-1], months=60)
    return {"data/market_pricing_alberta.json": copy.deepcopy(built[0]),
            "data/market_pricing_ontario.json": ontario}


@pytest.mark.parametrize("width", [390, 1280])
def test_region_switching_when_the_chart_library_fails(open_site, payload, markets, width):
    page, _, errors = open_site(payload, markets=markets, width=width)
    page.locator('[data-view="market"]').click()
    expect(page.locator("#market-headline-title")).to_contain_text("Class B GA")
    page.select_option("#market-region", "alberta")
    expect(page.locator("#market-headline-title")).to_have_text("Average Wholesale Pool Energy")
    expect(page.locator(".market-headline-value")).to_have_text("5.00")
    expect(page.locator("#market-table-container tbody tr")).to_have_count(60)
    expect(page.locator("#market-table-container")).not_to_contain_text("Class B GA")
    expect(page.locator("#market-note-ontario")).to_be_hidden()
    expect(page.locator("#market-note-alberta")).to_be_visible()
    expect(page.locator('.heatmap-hour-label').first).to_have_text("1")
    expect(page.locator('.heatmap-hour-label').last).to_have_text("24")
    assert "HE1" in page.locator(".heatmap-cell").first.get_attribute("title")
    assert "EST" not in page.locator("#market-heatmap-description").inner_text()
    assert page.locator('#market-display option[value="avg_ga_class_b"]').is_disabled()
    page.select_option("#market-day-type", "weekend")
    expect(page.locator(".heatmap-cell")).to_have_count(288)
    expect(page.locator(".market-chart-notice")).to_have_count(1)
    page.select_option("#market-region", "ontario")
    expect(page.locator("#market-note-ontario")).to_be_visible()
    expect(page.locator("#market-note-alberta")).to_be_hidden()
    expect(page.locator("#market-headline-title")).to_contain_text("Class B GA")
    expect(page.locator("#market-table-container")).to_contain_text("Class B GA")
    assert not errors


@pytest.mark.parametrize("bad", ["missing", "province", "method", "ga", "duplicate_month", "duplicate_bin",
                                 "counts", "check", "source", "price"])
def test_invalid_alberta_is_isolated_and_region_control_stays_available(open_site, payload, markets, bad):
    doc = markets["data/market_pricing_alberta.json"]
    if bad == "missing":
        markets["data/market_pricing_alberta.json"] = {}
    elif bad in ("province", "method"):
        doc["metadata"]["province" if bad == "province" else "derivation_method"] = "ON"
    elif bad == "ga":
        doc["monthly"][0]["ga_class_b"] = 0
    elif bad == "duplicate_month":
        doc["monthly"][1] = doc["monthly"][0]
    elif bad == "duplicate_bin":
        doc["hourly_surface"][1] = doc["hourly_surface"][0]
    elif bad == "counts":
        doc["metadata"]["coverage"]["observed_hours"] += 1
    elif bad == "check":
        doc["metadata"]["cross_check"]["max_abs_difference_per_mwh"] = 1
    elif bad == "source":
        doc["monthly"][0]["source_url"] = "javascript:alert(1)"
    else:
        doc["monthly"][0]["energy_arithmetic"] = "not a price"
    page, _, errors = open_site(payload, markets=markets)
    page.locator('[data-view="market"]').click()
    page.select_option("#market-region", "alberta")
    expect(page.locator("#market-notice")).to_contain_text("not available")
    expect(page.locator("#market-content")).to_be_hidden()
    expect(page.locator("#market-region")).to_be_visible()
    page.select_option("#market-region", "ontario")
    expect(page.locator("#market-content")).to_be_visible()
    expect(page.locator("#market-table-container")).to_contain_text("Class B GA")
    assert not errors


def test_chart_instance_and_province_series_are_replaced(open_site, payload, markets):
    stub = """window.charts=[]; window.destroyed=0;
        window.Chart=class {constructor(canvas, config) {window.charts.push(config);}
        destroy(){window.destroyed++;}};"""
    page, _, errors = open_site(payload, markets=markets, chart_stub=stub)
    page.locator('[data-view="market"]').click()
    page.select_option("#market-region", "alberta")
    assert page.evaluate("charts.at(-1).data.datasets.map(d=>d.label)") == ["Alberta pool energy"]
    assert page.evaluate("destroyed") == 1
    page.select_option("#market-region", "ontario")
    assert len(page.evaluate("charts.at(-1).data.datasets")) == 3
    assert page.evaluate("destroyed") == 2
    assert not errors


# ── French (bilingual interface, brief section 11, 2026-12-09) ──
# The builders write each text the Market Pricing page shows with its French version beside it ("<key>_fr"); the IESO's
# quoted retirement sentence and the source titles stay as published, marked lang="en". A file published before the
# builders wrote French shows its English texts, marked lang="en", until the next market workflow run rewrites it.

def _without_french(value):
    if isinstance(value, dict):
        return {key: _without_french(item) for key, item in value.items() if not key.endswith("_fr")}
    if isinstance(value, list):
        return [_without_french(item) for item in value]
    return value


@pytest.fixture
def french_markets(markets):
    ontario = markets["data/market_pricing_ontario.json"]["metadata"]
    # A legacy month without validated hourly values and the Global Adjustment notes, as the builder writes them.
    ontario["unobserved_hoep_months"] = [{"month": "2021-03", "reason": bom.UNOBSERVED_HOEP_REASON,
                                          "reason_fr": bom.UNOBSERVED_HOEP_REASON_FR}]
    ontario["ga_adjustments"] = _ga_notes()[1]
    return markets


def _row(page, label):
    """The value of a methodology row, by its label."""
    return page.locator("#methodology-container .meta-label", has_text=re.compile(f"^{re.escape(label)}$")).locator(
        "xpath=following-sibling::span[1]")


def test_french_market_methodology_reads_the_files_french_texts(open_site, payload, french_markets):
    page, _, errors = french_page(open_site, payload, markets=french_markets)
    page.locator('[data-view="market"]').click()
    expect(page.locator(".market-headline-value")).to_be_visible()
    expect(_row(page, "Exploitant du marché")).to_have_text("SIERE")
    expect(_row(page, "Prix de l'énergie")).to_have_text(bom.PRICE_BASIS_FR)
    expect(_row(page, "Heures")).to_have_text(bom.HOUR_CONVENTION_FR)
    expect(_row(page, "Types de jours")).to_have_text(bom.DAY_TYPE_RULE_FR)
    market = _row(page, "Marché")
    expect(market).to_contain_text("Ancien prix horaire de l'énergie en Ontario (HOEP) : septembre 2024 – avril 2025")
    expect(market).to_contain_text("Prix du marché de l'électricité de l'Ontario (prix de l'Ontario, OEMP) : mai 2025")
    # The IESO's own sentence is quoted evidence: English, marked as such.
    expect(market.locator('[lang="en"]')).to_have_text(
        "The Hourly Ontario Energy Price (HOEP) retired on April 30, 2025, and was replaced with the Ontario Price.")
    expect(_row(page, "Période")).to_contain_text(bom.COMPLETE_RULE_FR)
    expect(_row(page, "Période")).to_contain_text(
        "Pas encore complet : septembre 2025 — aucun taux réel de l'AG de catégorie B publié (dernier taux publié : "
        "FirstEstimateRate).")
    ga = _row(page, "Ajustement global")
    expect(ga).to_contain_text(bom.GA_BASIS_FR)
    expect(ga).to_contain_text("Report provincial de l'ajustement global, d'avril à juin 2020")
    expect(ga).to_contain_text("En 2021, le montant reporté de 2020 a été recouvré")
    sources = _row(page, "Sources mensuelles")
    expect(sources).to_contain_text("Ancien HOEP horaire (")
    expect(sources).to_contain_text("Arithmétique : moyenne de toutes les valeurs horaires de l'ancien HOEP")
    expect(sources).to_contain_text("Tableau mensuel « Ontario Market Prices » de la SIERE")
    heatmap = _row(page, "Carte de chaleur")
    expect(heatmap).to_contain_text("Chaque case fait la moyenne des prix horaires de l'énergie observés")
    expect(heatmap).to_contain_text("Ancien HOEP horaire non utilisé : mars 2021 — Aucune valeur horaire validée")
    expect(_row(page, "Lacune")).to_contain_text("La SIERE ne garde en ligne ses rapports quotidiens")
    checks = _row(page, "Contre-vérifications")
    expect(checks).to_contain_text("oemp archive vs table : moyenne arithmétique du prix horaire de l'Ontario archivé")
    expect(page.locator("#methodology-container .methodology-notes")).to_have_text(
        french_markets["data/market_pricing_ontario.json"]["metadata"]["notes_fr"])
    expect(page.locator("#methodology-container .methodology-notes")).not_to_have_attribute("lang", "en")
    expect(page.locator("#market-window")).to_contain_text("Pas encore complet : septembre 2025 — aucun taux réel")
    # Only quoted evidence stays English: the retirement sentence, the cross-check names and the source titles.
    english = page.locator("#methodology-container .methodology-grid [lang='en']").all_text_contents()
    assert not [text for text in english if any(word in text for word in ("é", "è", " de la ", "SIERE"))], english
    assert page.locator("#methodology-container .methodology-sources a[lang='en']").count() == len(
        french_markets["data/market_pricing_ontario.json"]["metadata"]["sources"])

    page.select_option("#market-region", "alberta")
    expect(page.locator("#market-note-alberta")).to_be_visible()
    alberta = french_markets["data/market_pricing_alberta.json"]["metadata"]
    expect(_row(page, "Méthode")).to_have_text(alberta["method_fr"])
    expect(_row(page, "Base horaire")).to_have_text(alberta["time_basis_fr"])
    expect(page.locator("#market-heatmap-basis")).to_contain_text(alberta["time_basis_fr"])
    expect(_row(page, "Types de jours")).to_have_text(alberta["day_type_rule_fr"])
    expect(_row(page, "Corrections historiques")).to_have_text(alberta["revisions_fr"])
    expect(_row(page, "Autorisation de publication")).to_have_text(alberta["permission_fr"])
    pending = _row(page, "Pas encore complets")
    expect(pending).to_have_text(
        "2026-10 : Sommaire mensuel officiel du pool (Pool Monthly Summary) non publié (HTTP 404).")
    expect(pending.locator("[lang='en']")).to_have_count(0)
    assert page.evaluate("window.CUC_I18N.missing()") == []
    assert not errors


def test_french_market_pages_mark_an_older_files_english_texts(open_site, payload, french_markets):
    older = {path: _without_french(document) for path, document in french_markets.items()}
    page, _, errors = french_page(open_site, payload, markets=older)
    page.locator('[data-view="market"]').click()
    expect(page.locator(".market-headline-value")).to_be_visible()
    expect(_row(page, "Prix de l'énergie").locator("[lang='en']")).to_have_text(bom.PRICE_BASIS)
    expect(_row(page, "Sources mensuelles").locator("[lang='en']").first).to_have_text(bom.SOURCE_CODES["hoep_hourly"])
    expect(_row(page, "Ajustement global").locator("[lang='en']").filter(
        has_text="Provincial Global Adjustment deferral, April-June 2020")).to_have_count(1)
    expect(page.locator("#methodology-container .methodology-notes")).to_have_attribute("lang", "en")
    page.select_option("#market-region", "alberta")
    pending = _row(page, "Pas encore complets")
    expect(pending).to_have_text("2026-10 : Official Pool Monthly Summary not published (HTTP 404).")
    expect(pending.locator("[lang='en']")).to_have_text("Official Pool Monthly Summary not published (HTTP 404).")
    assert page.evaluate("window.CUC_I18N.missing()") == []
    assert not errors


def test_english_market_pages_do_not_depend_on_the_french_texts(open_site, payload, french_markets):
    def shown(markets, region):
        page, _, errors = open_site(payload, markets=markets)
        page.locator('[data-view="market"]').click()
        expect(page.locator(".market-headline-value")).to_be_visible()
        if region == "alberta":
            page.select_option("#market-region", "alberta")
            expect(page.locator("#market-note-alberta")).to_be_visible()
        assert not errors
        return page.evaluate("""() => ['market-intro', 'market-window', 'market-heatmap-basis',
            'market-table-container', 'methodology-container'].map(id => document.getElementById(id).innerHTML)""")

    older = {path: _without_french(document) for path, document in french_markets.items()}
    for region in ("ontario", "alberta"):
        assert shown(french_markets, region) == shown(older, region), region
