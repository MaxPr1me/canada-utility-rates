"""Offline browser tests for the Across-Canada "Spark gap" sub-tab (method SG-1, owner decisions 124-165).

The spark gap file is built from the frozen records of tests/test_spark_gap.py; every request is routed locally.
"""
import copy

import pytest
from playwright.sync_api import expect

from tests.test_across_canada import browser, model_template, open_site, payload  # noqa: F401
from tests.test_spark_gap import inputs, result  # noqa: F401

SPARK = "data/spark_gap.json"


@pytest.fixture
def spark(result):  # noqa: F811
    return copy.deepcopy(result)


def _open_spark(open_site, payload, spark, width=1280):  # noqa: F811
    page, _, errors = open_site(payload, markets={SPARK: spark}, width=width)
    requested = []
    page.on("request", lambda request: requested.append(request.url) if request.url.endswith(SPARK) else None)
    page.locator('[data-view="across-canada"]').click()
    expect(page.locator("#across-content table")).to_be_visible()
    expect(page.locator('[data-across-tab="residential"]')).to_have_attribute("aria-pressed", "true")
    expect(page.locator("#across-spark")).to_be_hidden()
    assert requested == []  # loaded only when its sub-tab opens
    page.locator('[data-across-tab="spark"]').click()
    expect(page.locator("#spark-content table")).to_be_visible()
    expect(page.locator("#across-residential")).to_be_hidden()
    return page, errors


def _view(spark, customer, region, view):
    row = next(r for c in spark["customers"] if c["id"] == customer for r in c["rows"] if r["region"] == region)
    return row["views"][view]


def test_subtab_loads_lazily_and_lists_every_region(open_site, payload, spark):  # noqa: F811
    page, errors = _open_spark(open_site, payload, spark)
    expect(page.locator("#spark-content tbody tr")).to_have_count(13)
    ns = page.locator('#spark-content tr[data-region="NS"]')
    expect(ns).to_contain_text("Heating oil")
    expect(ns).to_contain_text("Oil price: October 2026")
    expect(ns).to_contain_text("A heat pump costs less to run than a new oil furnace.")
    expect(page.locator('#spark-content tr[data-region="YT"]')).to_contain_text("After automatic subsidies, before tax")
    expect(page.locator("#spark-asof")).to_contain_text("heating oil October 2026")
    expect(page.locator("#spark-notes")).to_contain_text("Statistics Canada")
    page.locator('[data-across-tab="residential"]').click()
    expect(page.locator("#across-content table")).to_be_visible()
    expect(page.locator("#across-spark")).to_be_hidden()
    assert errors == []


@pytest.mark.parametrize("view", ["with_tax", "without_tax"])
def test_bars_and_cells_show_the_published_values(open_site, payload, spark, view):  # noqa: F811
    page, errors = _open_spark(open_site, payload, spark)
    page.select_option("#spark-tax", view)
    for region in ("ON", "NS", "YT"):
        expected = _view(spark, "residential", region, view)["spark_gap"]["average"]
        bar = page.locator(f'.spark-chart-row[data-region="{region}"] .spark-bar')
        assert float(bar.get_attribute("data-value")) == pytest.approx(expected)
        expect(page.locator(f'#spark-content tr[data-region="{region}"]')).to_contain_text(f"Average {expected:.2f}")
    assert errors == []


def test_unavailable_rows_have_no_bar_and_say_why(open_site, payload, spark):  # noqa: F811
    page, errors = _open_spark(open_site, payload, spark)
    for region in ("BC", "NU"):
        expect(page.locator(f'.spark-chart-row[data-region="{region}"] .spark-bar')).to_have_count(0)
        expect(page.locator(f'.spark-chart-row[data-region="{region}"]')).to_contain_text("Not available")
    expect(page.locator('#spark-content tr[data-region="NU"]')).to_contain_text("Nunavut")
    page.select_option("#spark-customer", "commercial_medium")
    expect(page.locator("#spark-content tbody tr")).to_have_count(8)
    expect(page.locator("#spark-content thead")).not_to_contain_text("Realistic heat pump COP")
    expect(page.locator("#spark-notes")).to_contain_text("input tax credits")
    expect(page.locator(".spark-bar")).to_have_count(0)
    assert errors == []


def test_failure_notice_retries_and_leaves_other_views_working(open_site, payload, spark):  # noqa: F811
    page, _, errors = open_site(payload, markets={SPARK: spark})
    calls = []

    def flaky(route):
        calls.append(route.request.url)
        if len(calls) == 1:
            route.fulfill(status=503, body="Unavailable")
        else:
            route.fulfill(json=spark)
    page.route(f"**/{SPARK}", flaky)
    page.locator('[data-view="across-canada"]').click()
    page.locator('[data-across-tab="spark"]').click()
    expect(page.locator("#spark-status")).to_contain_text("not available")
    page.locator('[data-across-tab="residential"]').click()
    expect(page.locator("#across-content table")).to_be_visible()
    page.locator('[data-across-tab="spark"]').click()
    expect(page.locator("#spark-content table")).to_be_visible()
    expect(page.locator("#spark-status")).to_have_text("")
    assert len(calls) == 2 and errors == []


def test_published_text_is_never_html(open_site, payload, spark):  # noqa: F811
    row = next(r for c in spark["customers"] if c["id"] == "residential" for r in c["rows"] if r["region"] == "ON")
    row["electricity"]["utilities"][0]["utility"] = '<img src=x onerror="window.__bad=1">'
    row["fuel_prices"]["notes"] = ["<script>window.__bad=1</script>"]
    spark["assumptions"]["gas_heating_values"]["entries"][0]["source"]["url"] = "javascript:window.__bad=1"
    page, errors = _open_spark(open_site, payload, spark)
    page.locator('#spark-content tr[data-region="ON"] summary').click()
    expect(page.locator('#spark-content tr[data-region="ON"]')).to_contain_text("<img src=x")
    assert page.locator("#across-spark img").count() == 0
    assert page.locator('#across-spark a[href^="javascript:"]').count() == 0
    assert page.evaluate("window.__bad === undefined") and errors == []


def test_phone_width_keeps_table_and_chart_usable(open_site, payload, spark):  # noqa: F811
    page, errors = _open_spark(open_site, payload, spark, width=390)
    expect(page.locator(".spark-chart-row")).to_have_count(13)
    expect(page.locator('#spark-content tr[data-region="ON"]')).to_be_visible()
    assert errors == []


# ── French pages (bilingual interface, brief section 11, 2026-12-09) ──
# The file's own texts (results in words, notes, reasons, method notes) are shown from their "<key>_fr" versions written
# by pipeline/spark_gap.py; utility names, source titles and quoted source wording stay as published, marked lang="en";
# regions, fuels and customers are named from their codes.

def _open_spark_french(open_site, payload, spark, pseudo=False):  # noqa: F811
    from tests.test_across_canada import french_page

    page, _, errors = french_page(open_site, payload, pseudo=pseudo, markets={SPARK: spark})
    page.locator('[data-view="across-canada"]').click()
    expect(page.locator("#across-content table")).to_be_visible()
    page.locator('[data-across-tab="spark"]').click()
    expect(page.locator("#spark-content table")).to_be_visible()
    return page, errors


def test_french_spark_gap_customers_cost_bases_and_source_text(open_site, payload, spark):  # noqa: F811
    page, errors = _open_spark_french(open_site, payload, spark)
    expect(page.locator("#spark-chart-title")).to_have_text(
        "Rapport de prix au prix moyen, taxes et remises comprises : Maison")
    expect(page.locator("#spark-asof")).to_contain_text("mazout : octobre 2026")
    expect(page.locator("#spark-content thead th")).to_have_text([
        "Région et énergie", "Électricité", "Combustible de chauffage", "Rapport de prix",
        "COP d'équilibre de la thermopompe", "COP réaliste de la thermopompe",
        "Résultat (coût d'exploitation seulement)", "Notes"])
    ns = page.locator('#spark-content tr[data-region="NS"]')
    expect(ns.locator("th")).to_have_text("Nouvelle-ÉcosseMazout")
    expect(ns).to_contain_text("Prix du mazout : octobre 2026.")
    verdict = ns.locator(".spark-verdict")
    expect(verdict).to_contain_text(
        "Une thermopompe coûte moins cher à faire fonctionner qu'un générateur d'air chaud au mazout neuf.")
    expect(verdict.locator('[lang="en"]')).to_have_count(0)
    ns.locator("summary").click()
    expect(ns).to_contain_text("(Statistique Canada, prix payé;")
    nunavut = page.locator('#spark-content tr[data-region="NU"]')
    expect(nunavut).to_contain_text("Aucun prix officiel du mazout n'a été trouvé pour une collectivité du Nunavut")
    expect(nunavut.locator('[lang="en"]')).to_have_count(0)
    rule = page.locator("#spark-notes li").first
    expect(rule).to_contain_text("le combustible de chauffage le plus répandu autre que l'électricité")
    expect(rule.locator('[lang="en"]')).to_have_count(0)
    expect(page.locator("#spark-notes")).to_contain_text("minimum d'un générateur d'air chaud au mazout neuf")
    expect(page.locator('#spark-content tr[data-region="YT"]')).to_contain_text(
        "Après les subventions automatiques, avant taxes : rapport de prix de")
    expect(page.locator('.spark-chart-row[data-region="YT"]')).to_contain_text("Yukon (avant subventions)")
    expect(page.locator('.spark-chart-row[data-region="NU"]')).to_contain_text("Non disponible")
    page.select_option("#spark-customer", "commercial_medium")
    expect(page.locator("#spark-content tbody tr")).to_have_count(8)
    expect(page.locator("#spark-content thead")).not_to_contain_text("COP réaliste de la thermopompe")
    expect(page.locator("#spark-explain")).to_contain_text("une chaudière à eau chaude (90 %)")
    expect(page.locator("#spark-notes")).to_contain_text("crédits de taxe sur les intrants")
    expect(page.locator("#spark-notes")).to_contain_text("Le rendement thermique est mesuré en régime permanent")
    page.select_option("#spark-tax", "without_tax")
    expect(page.locator("#spark-chart-title")).to_have_text(
        "Rapport de prix au prix moyen, avant taxes et remises : Bâtiment de taille moyenne")
    assert page.evaluate("window.CUC_I18N.missing()") == []
    assert errors == []


def test_pseudo_language_covers_every_spark_gap_customer_and_basis(open_site, payload, spark):  # noqa: F811
    import json

    from tests.test_across_canada import open_details, untranslated

    page, errors = _open_spark_french(open_site, payload, spark, pseudo=True)
    problems = {}
    for customer in ("residential", "commercial_small", "commercial_medium"):
        for basis in ("with_tax", "without_tax"):
            page.select_option("#spark-customer", customer)
            page.select_option("#spark-tax", basis)
            open_details(page, "#across-spark")
            found = untranslated(page, payload, spark)
            if found:
                problems[f"{customer}, {basis}"] = found
    assert not problems, json.dumps(problems, indent=1, ensure_ascii=False)
    assert errors == []


def test_french_spark_gap_failure_notice(open_site, payload, spark):  # noqa: F811
    from tests.test_across_canada import french_page

    page, _, errors = french_page(open_site, payload, markets={SPARK: spark})
    page.route(f"**/{SPARK}", lambda route: route.fulfill(status=503, body="Unavailable"))
    page.locator('[data-view="across-canada"]').click()
    page.locator('[data-across-tab="spark"]').click()
    expect(page.locator("#spark-status")).to_contain_text("La comparaison du rapport de prix n'est pas disponible")
    assert page.evaluate("window.CUC_I18N.missing()") == []
    assert errors == []
