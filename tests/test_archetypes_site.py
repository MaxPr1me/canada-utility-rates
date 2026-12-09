"""Offline browser tests for the Building Archetypes tab (method AC-1, owner decisions 107-110).

The archetype cost file is built from the frozen records and synthetic runs of tests/test_archetype_costs.py; every
request is routed locally.
"""
import copy
from decimal import ROUND_HALF_UP, Decimal

import pytest
from playwright.sync_api import expect

from tests.test_across_canada import browser, model_template, open_site, payload  # noqa: F401
from tests.test_archetype_costs import _build, _records, _run

ARCH = "data/archetype_costs.json"


@pytest.fixture(scope="module")
def document():
    runs = [_run(kwh_per_hour=36.0, peaks=[120.0] * 12, name="office-electric"),
            _run(fuel="NaturalGas", kwh_per_hour=25.0, peaks=[90.0] * 12, gas_gj=[60.0] * 12, name="office-gas"),
            _run(building="LowriseApartment", kwh_per_hour=12.0, peaks=[30.0] * 12, name="apartment"),
            _run("Calgary", "Warehouse", fuel="NaturalGas", kwh_per_hour=10.0, peaks=[100.0] * 12,
                 gas_gj=[50.0] * 12, name="warehouse"),
            _run(building="Hospital", kwh_per_hour=2400.0, peaks=[6000.0] * 12, name="hospital")]
    return _build(runs, records=_records())


@pytest.fixture
def arch(document):
    return copy.deepcopy(document)


def _open(open_site, payload, arch, width=1280):  # noqa: F811
    page, _, errors = open_site(payload, markets={ARCH: arch}, width=width)
    requested = []
    page.on("request", lambda request: requested.append(request.url) if request.url.endswith(ARCH) else None)
    expect(page.locator('[data-view="archetypes"]')).to_contain_text("Simulated")
    assert requested == []  # loaded only when the tab opens
    page.locator('[data-view="archetypes"]').click()
    expect(page.locator("#arch-content table")).to_be_visible()
    return page, errors


def test_the_tab_loads_lazily_and_labels_every_result_simulated(open_site, payload, arch):  # noqa: F811
    page, errors = _open(open_site, payload, arch)
    expect(page.locator('#view-archetypes [role="note"]')).to_contain_text("not real buildings or bills")
    rows = page.locator("#arch-content tbody tr")
    expect(rows).to_have_count(5)
    for index in range(5):
        expect(rows.nth(index).locator(".arch-badge").first).to_have_text("Simulated")
    expect(page.locator('tr[data-run="office-electric"]')).to_contain_text("Estimated energy")
    expect(page.locator('tr[data-run="apartment"]')).to_contain_text("Bulk-metered building")
    expect(page.locator('tr[data-run="hospital"]')).to_contain_text("Not computable")
    expect(page.locator("#arch-asof")).to_contain_text("4 of 5 simulated buildings priced")
    expect(page.locator("#arch-notes")).to_contain_text("Not applied")
    assert errors == []


def test_sorting_filters_and_tax_switch_use_the_published_values(open_site, payload, arch):  # noqa: F811
    page, errors = _open(open_site, payload, arch)
    priced = sorted((run for run in arch["runs"] if run["total"]["status"] == "ok"),
                    key=lambda run: run["total"]["with_tax"], reverse=True)
    order = page.locator("#arch-content tbody tr").evaluate_all("rows => rows.map(r => r.dataset.run)")
    assert order[:4] == [run["id"] for run in priced] and order[4] == "hospital"  # not computable last
    page.locator('button[data-sort="total"]').click()
    order = page.locator("#arch-content tbody tr").evaluate_all("rows => rows.map(r => r.dataset.run)")
    assert order[:4] == [run["id"] for run in reversed(priced)]
    page.select_option("#arch-fuel", "NaturalGas")
    expect(page.locator("#arch-content tbody tr")).to_have_count(2)
    page.select_option("#arch-fuel", "")
    page.select_option("#arch-tax", "without_tax")
    office = next(run for run in arch["runs"] if run["id"] == "office-gas")
    shown = Decimal(str(office["total"]["without_tax"])).quantize(Decimal("1"), rounding=ROUND_HALF_UP)
    expect(page.locator('tr[data-run="office-gas"]')).to_contain_text(f"${shown:,}")
    expect(page.locator("#arch-content caption")).to_contain_text("before tax and rebates")
    assert errors == []


def test_the_detail_shows_class_charges_chart_pair_and_sources(open_site, payload, arch):  # noqa: F811
    page, errors = _open(open_site, payload, arch)
    page.locator('tr[data-run="office-gas"] .arch-open').click()
    detail = page.locator("#arch-detail")
    expect(detail).to_be_visible()
    expect(detail).to_contain_text("Medium office, Toronto: Natural gas heating")
    expect(detail).to_contain_text("monthly average peak demand is equal to or greater than 50 kW")
    expect(detail).to_contain_text("Rate 6 commercial sector")
    expect(detail).to_contain_text("Cost by charge group")
    expect(detail.locator("rect.arch-bar-electricity")).to_have_count(12)
    expect(detail.locator("rect.arch-bar-gas")).to_have_count(12)
    expect(detail).to_contain_text("Electric versus gas heating")
    expect(detail).to_contain_text("Electric heating")
    expect(detail.locator('a[href$="/timestep.csv"]')).to_have_count(1)
    assert detail.locator("canvas").count() == 0  # no load-shape heatmap (decision 108)
    page.locator('tr[data-run="apartment"] .arch-open').click()
    expect(detail).to_contain_text("17 dwelling units")
    expect(detail).to_contain_text("owner decision 167")
    page.locator('tr[data-run="hospital"] .arch-open').click()
    expect(detail).to_contain_text("Not computable")
    expect(detail).to_contain_text("fits 0 of the classes")
    assert errors == []


def test_a_missing_file_shows_a_notice_and_retries(open_site, payload, arch):  # noqa: F811
    page, _, errors = open_site(payload, markets={ARCH: arch})
    calls = []

    def flaky(route):
        calls.append(route.request.url)
        if len(calls) == 1:
            route.fulfill(status=503, body="Unavailable")
        else:
            route.fulfill(json=arch)
    page.route(f"**/{ARCH}", flaky)
    page.locator('[data-view="archetypes"]').click()
    expect(page.locator("#arch-notice")).to_contain_text("not available")
    page.locator('[data-view="models"]').click()
    page.locator('[data-view="archetypes"]').click()
    expect(page.locator("#arch-content table")).to_be_visible()
    expect(page.locator("#arch-notice")).to_be_hidden()
    assert len(calls) == 2 and errors == []


def test_published_text_is_never_html(open_site, payload, arch):  # noqa: F811
    run = next(item for item in arch["runs"] if item["id"] == "hospital")
    run["electricity"]["reasons"] = ['<img src=x onerror="window.__bad=1">']
    run["sources"]["timestep_csv"] = "javascript:window.__bad=1"
    page, errors = _open(open_site, payload, arch)
    page.locator('tr[data-run="hospital"] .arch-open').click()
    expect(page.locator("#arch-detail")).to_contain_text("<img src=x")
    assert page.locator("#view-archetypes img").count() == 0
    assert page.locator('#view-archetypes a[href^="javascript:"]').count() == 0
    assert page.evaluate("window.__bad === undefined") and errors == []


def test_phone_width_shows_stacked_cards_without_overflow(open_site, payload, arch):  # noqa: F811
    page, errors = _open(open_site, payload, arch, width=390)
    row = page.locator('tr[data-run="office-gas"]')
    expect(row).to_be_visible()
    assert row.evaluate("r => getComputedStyle(r).display") == "block"
    row.locator(".arch-open").click()
    expect(page.locator("#arch-detail")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
    assert errors == []


# ── French interface (?lang=fr; brief section 11, 2026-12-09) ────────────────────────────────────────────────────────
# The same offline page reloaded with ?lang=fr: interface text, numbers and dates in French; the pipeline's own texts
# (class and supply reasons, reasons, notes, method, tax names) from their "<key>_fr" versions, quoting tariff wording as
# published; source evidence (utility names, rate class codes, file names) as stored and marked lang="en". These cover
# the states that the French walks of tests/test_site_i18n.py do not reach.

import json  # noqa: E402
import re  # noqa: E402
from pathlib import Path  # noqa: E402

PSEUDO = "window.CUC_I18N_PSEUDO = true;"
LITERAL = r'"(?:[^"\\\n]|\\.)*"'
T_CALL = re.compile(rf"(?<![\w$.])t\(\s*({LITERAL}(?:\s*\+\s*{LITERAL})*)\s*[,)]")
FRENCH_MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juill.", "août", "sept.", "oct.", "nov.", "déc."]
FRENCH_LONG_MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre",
                      "novembre", "décembre"]
# The text outside the pseudo markers of the view's text nodes, option labels, chart titles, accessible names and
# phone-card labels, except source text marked lang="en". As in tests/test_site_i18n.py, the marker depth carries from
# one text node to the next: a translated sentence can hold source text in its own element, or a translated label.
# Text inside a closed <details> or a hidden part has no client rects and is left out.
VIEW_TEXT = r"""() => {
  const root = document.getElementById('view-archetypes');
  const english = el => Boolean(el.closest('[lang="en"]'));
  let depth = 0;
  const unmarked = text => {
    let rest = '';
    for (const ch of text) {
      if (ch === '\u27e6') { depth += 1; rest += ' '; }
      else if (ch === '\u27e7') { depth = Math.max(0, depth - 1); rest += ' '; }
      else rest += depth > 0 ? ' ' : ch;
    }
    return rest;
  };
  const out = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    if (!el || el.closest('option')) continue;
    const rest = unmarked(node.textContent);
    if (!english(el) && !el.closest('title') && el.getClientRects().length) out.push(rest);
  }
  for (const el of root.querySelectorAll('option, svg title')) {
    depth = 0;
    if (!english(el)) out.push(unmarked(el.textContent));
  }
  for (const el of root.querySelectorAll('[aria-label], [data-label]')) {
    for (const name of ['aria-label', 'data-label']) {
      depth = 0;
      out.push(unmarked(el.getAttribute(name) || ''));
    }
  }
  return out;
}"""


def _open_french(open_site, payload, arch, width=1280, pseudo=False):  # noqa: F811
    """The tab in French: the page of _open's fixture reloaded with ?lang=fr (its offline routes stay)."""
    page, _, errors = open_site(payload, markets={ARCH: arch}, width=width)
    if pseudo:
        page.add_init_script(PSEUDO)
    page.goto("http://utility.test/?lang=fr")
    expect(page.locator(".compare-add")).to_have_count(2)
    assert page.evaluate("document.documentElement.lang") == "fr"
    page.locator('[data-view="archetypes"]').click()
    expect(page.locator("#arch-content table")).to_be_visible()
    return page, errors


def _text(locator):
    """A locator's text with every space, the French non-breaking ones included, as one plain space."""
    return " ".join(locator.text_content().split())


def _french_number(value, places=0, unit=""):
    """A published value as the French page shows it: decimal comma, spaces between thousands, unit after."""
    rounded = Decimal(str(value)).quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP)
    return f"{rounded:,}".replace(",", " ").replace(".", ",") + (f" {unit}" if unit else "")


def _strings(value):
    """Every string of a served document (3 characters or more), as tests/test_site_i18n.py counts served data."""
    if isinstance(value, dict):
        return [text for item in value.values() for text in _strings(item)]
    if isinstance(value, list):
        return [text for item in value for text in _strings(item)]
    return [value] if isinstance(value, str) and len(value) >= 3 else []


def _missing_here(page):
    """This view's keys (the literal t() calls of js/archetypes.js) that the page found no French entry for. The
    other views' keys are checked by tests/test_site_i18n.py."""
    source = (Path(__file__).resolve().parents[1] / "site" / "js" / "archetypes.js").read_text(encoding="utf-8")
    keys = {"".join(json.loads(part) for part in re.findall(LITERAL, call)) for call in T_CALL.findall(source)}
    return sorted(set(page.evaluate("window.CUC_I18N.missing()")) & keys)


def test_french_table_filters_sorting_and_tax_switch(open_site, payload, arch):  # noqa: F811
    page, errors = _open_french(open_site, payload, arch)
    caption = page.locator("#arch-content caption")
    assert _text(caption) == "Bâtiments simulés : 5, taxes et remises comprises"
    year, month, day = (int(part) for part in arch["as_of"].split("-"))
    assert _text(page.locator("#arch-asof")) == (
        f"Tarifs et historique du marché en date du {'1er' if day == 1 else day} {FRENCH_LONG_MONTHS[month - 1]} "
        f"{year}; bâtiments simulés évalués : 4 sur 5. Méthode AC-1.")
    assert page.locator("#arch-content thead th").all_text_contents() == [
        "Bâtiment simulé", "Chauffage", "Coût annuel", "Par m²", "Électricité (¢/kWh)", "Catégories tarifaires",
        "Détails"]
    # French building types in French alphabetical order.
    assert page.locator("#arch-type option").all_text_contents() == [
        "Tous les types de bâtiments", "Bureau de taille moyenne", "Entrepôt", "Hôpital",
        "Immeuble d'appartements de faible hauteur"]
    assert page.locator("#arch-city option").all_text_contents() == ["Toronto et Calgary", "Calgary", "Toronto"]
    run = next(item for item in arch["runs"] if item["id"] == "office-gas")
    office = page.locator('tr[data-run="office-gas"]')
    for text in ("Bureau de taille moyenne · Toronto", "Chauffage au gaz naturel",
                 _french_number(run["total"]["with_tax"], unit="$"),
                 _french_number(run["electricity"]["effective"]["cents_per_kwh_with_tax"], 1, "¢")):
        assert text in _text(office), text
    # Rate class codes are source evidence: as stored, marked English.
    assert office.locator('td[data-label="Catégories tarifaires"] [lang="en"]').all_text_contents() == [
        "GS 50-999 kW", "EGD-6"]
    assert " ".join(office.locator(".arch-open").get_attribute("aria-label").split()) == (
        "Détails pour Bureau de taille moyenne, Toronto, chauffage au gaz naturel")
    expect(page.locator('tr[data-run="office-electric"]')).to_contain_text("Énergie estimée")
    expect(page.locator('tr[data-run="apartment"]')).to_contain_text("Bâtiment à compteur collectif")
    expect(page.locator('tr[data-run="hospital"]')).to_contain_text("Non calculable")

    rows = page.locator("#arch-content tbody tr")
    priced = sorted((item for item in arch["runs"] if item["total"]["status"] == "ok"),
                    key=lambda item: item["total"]["with_tax"])
    page.locator('button[data-sort="total"]').click()
    assert rows.evaluate_all("rows => rows.map(r => r.dataset.run)") == [item["id"] for item in priced] + ["hospital"]
    expect(page.locator('th[aria-sort="ascending"]')).to_have_text("Coût annuel")
    page.select_option("#arch-type", "MediumOffice")
    expect(rows).to_have_count(2)
    assert _text(caption) == "Bâtiments simulés : 2, taxes et remises comprises"
    page.select_option("#arch-type", "")
    page.select_option("#arch-tax", "without_tax")
    assert _text(caption) == "Bâtiments simulés : 5, avant taxes et remises"
    assert _french_number(run["total"]["without_tax"], unit="$") in _text(office)
    assert _missing_here(page) == []
    assert errors == []


def test_french_detail_translates_labels_and_keeps_source_text(open_site, payload, arch):  # noqa: F811
    page, errors = _open_french(open_site, payload, arch)
    detail = page.locator("#arch-detail")
    page.locator('tr[data-run="office-gas"] .arch-open').click()
    expect(detail).to_be_visible()
    assert _text(detail.locator("h3")) == "Bureau de taille moyenne, Toronto : chauffage au gaz naturel"
    office = next(item for item in arch["runs"] if item["id"] == "office-gas")
    gas = office["gas"]["effective"]
    # The official French tax names (data/models/taxes.json name_fr), as the pipeline passes them on.
    taxes = {line["name"]: line.get("name_fr") or line["name"] for line in office["electricity"]["annual"]["tax_lines"]}
    text = _text(detail)
    for french in ("Charge simulée", "Surface de plancher", "Intensité énergétique", "Qualité de la simulation",
                   "Pourquoi cette catégorie",
                   "Grille tarifaire réglementée, prix selon l'heure de consommation. Admissible : 219 000 kWh par année "
                   "(250 000 ou moins).",
                   "Approvisionnement en gaz par défaut. Gas Supply Commodity Charge : le prix de fourniture des clients",
                   "Pointe mensuelle moyenne de 90,0 kW : « a non-residential account whose monthly average peak "
                   "demand is equal to or greater than 50 kW but less than 1,000 kW ».",
                   "Coût par groupe de frais (sur une année)", "Frais fixes (service, administration)",
                   f"{taxes['HST']} (13,0 %)", f"{taxes['Ontario Electricity Rebate (OER)']} (15,7 %, remise)",
                   "1.0295 sur l'énergie",
                   f"{_french_number(gas['dollars_per_gj_with_tax'], 2, '$/GJ')} taxes comprises; "
                   f"{_french_number(gas['dollars_per_gj_without_tax'], 2, '$/GJ')} avant taxes "
                   f"({_french_number(gas['cents_per_m3_with_tax'], 1, '¢/m³')} taxes comprises)",
                   "Chauffage électrique ou au gaz naturel (même bâtiment, même ville)",
                   "Électricité et gaz aux 15 minutes (timestep.csv)"):
        assert french in text, french
    assert {"Catégorie tarifaire", "Approvisionnement", "Facteur de pertes", "Sources des tarifs",
            "Identifiant de la simulation"} <= set(detail.locator(".arch-kv > tr > th").all_text_contents())
    # Source evidence stays as stored, marked English (WCAG 3.1.2); the pipeline's texts are French, quoting the
    # tariff wording inside the French sentence.
    english = detail.locator('[lang="en"]').all_text_contents()
    assert {"Toronto Hydro-Electric System Ltd. GS 50-999 kW", "timestep.csv", "EGD-6 (Enbridge Gas)"} <= set(english)
    assert not any("monthly average peak demand" in item or "Eligible" in item for item in english)
    assert " ".join(detail.locator("svg.arch-chart").get_attribute("aria-label").split()) == (
        "Coût mensuel, taxes et remises comprises : électricité et gaz naturel empilés")
    assert detail.locator("text.arch-axis").all_text_contents() == FRENCH_MONTHS
    assert " ".join(detail.locator("rect.arch-bar-gas title").first.text_content().split()).startswith("janv. : gaz ")
    detail.locator("details summary").click()
    assert detail.locator(".arch-months th").all_text_contents() == ["Mois", "Électricité", "Gaz naturel", "Total"]
    assert detail.locator(".arch-months tbody td").first.text_content() == "janv."

    page.locator('tr[data-run="office-electric"] .arch-open').click()
    text = _text(detail)
    skipped = next(item for item in arch["runs"] if item["id"] == "office-electric")["electricity"]["tax_not_applied"]
    for french in ("Prix du marché plus ajustement global de catégorie B (estimé). Non admissible à la grille "
                   "tarifaire réglementée : une pointe mensuelle moyenne de 120,0 kW",
                   "¢/kWh selon le profil de charge propre à ce bâtiment",
                   f"Non appliquée : {skipped[0].get('name_fr') or skipped[0]['name']}", "aucun"):
        assert french in text, french
    page.locator('tr[data-run="apartment"] .arch-open').click()
    assert "17 logements. Évalué comme un seul compte d'immeuble à compteur collectif" in _text(detail)
    page.locator('tr[data-run="warehouse"] .arch-open').click()
    text = _text(detail)
    for french in ("Entrepôt, Calgary : chauffage au gaz naturel", "Tarif de dernier recours. ", "ENMAX Power D300",
                   "Approvisionnement en gaz par défaut. Default Supply Gas Charge",
                   "Consommation de 5 000 kWh ou plus pendant 12 des 12 mois : « equal to or greater than"):
        assert french in text, french
    page.locator('tr[data-run="hospital"] .arch-open').click()
    text = _text(detail)
    for french in ("Non calculable : le coût de l'une de ses sources d'énergie ne peut pas être établi (motifs ci-dessous).",
                   "Aucun graphique mensuel : l'électricité de ce bâtiment n'est pas calculable.",
                   "ne correspond à aucune des catégories GS-TOU-S, GS 50-999 kW, GS 1,000-4,999 kW"):
        assert french in text, french
    assert {"État", "Pourquoi"} <= set(detail.locator(".arch-kv > tr > th").all_text_contents())
    assert detail.locator('li[lang="en"]').count() == 0
    notes = page.locator("#arch-notes")
    assert notes.locator("h3").text_content() == "Comment le coût des bâtiments simulés est établi"
    assert notes.locator("h4").text_content() == "Non pris en compte"
    assert notes.locator("li").count() > 0 and notes.locator('[lang="en"]').count() == 0
    assert "Bâtiments archétypes simulés conformes au CNÉB 2020" in _text(notes)
    assert _missing_here(page) == []
    assert errors == []


def test_french_pseudo_language_leaves_no_text_outside_t(open_site, payload, arch):  # noqa: F811
    """The test-only pseudo language wraps every t() text in ⟦ ⟧: whatever is left must be served data, numbers,
    French month abbreviations (monthName) or source text marked lang="en"."""
    page, errors = _open_french(open_site, payload, arch, pseudo=True)
    data = sorted(set(_strings(arch)), key=len, reverse=True)
    problems = []

    def check(state):
        for rest in page.evaluate(VIEW_TEXT):
            for value in data:
                rest = rest.replace(value, " ")
            words = [word for word in re.findall(r"[^\W\d_]{2,}", rest)
                     if word not in FRENCH_MONTHS and f"{word}." not in FRENCH_MONTHS]
            if words:
                problems.append(f"{state}: {' '.join(rest.split())[:100]!r} {words}")

    check("table")
    page.locator('button[data-sort="per_m2"]').click()
    page.select_option("#arch-fuel", "NaturalGas")
    page.select_option("#arch-tax", "without_tax")
    check("sorted by $/m², gas heating, before tax")
    page.select_option("#arch-fuel", "")
    for run in ("office-gas", "office-electric", "apartment", "warehouse", "hospital"):
        page.locator(f'tr[data-run="{run}"] .arch-open').click()
        page.locator("#arch-detail details summary").click()
        check(f"detail {run}")
    assert not problems, "\n".join(problems)
    assert errors == []


def test_french_phone_cards_and_unavailable_notice(open_site, payload, arch):  # noqa: F811
    page, errors = _open_french(open_site, payload, arch, width=390)
    row = page.locator('tr[data-run="office-gas"]')
    assert row.evaluate("r => getComputedStyle(r).display") == "block"
    assert row.locator("td").evaluate_all("cells => cells.map(c => c.dataset.label)") == [
        "Bâtiment simulé", "Chauffage", "Coût annuel", "Par m²", "Électricité (¢/kWh)", "Catégories tarifaires",
        "Détails"]
    row.locator(".arch-open").click()
    expect(page.locator("#arch-detail")).to_be_visible()
    for width in (390, 320):
        page.set_viewport_size({"width": width, "height": 900})
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), width
    assert errors == []

    page, _, errors = open_site(payload, markets={ARCH: arch})
    calls = []

    def flaky(route):
        calls.append(route.request.url)
        if len(calls) == 1:
            route.fulfill(status=503, body="Unavailable")
        else:
            route.fulfill(json=arch)
    page.route(f"**/{ARCH}", flaky)
    page.goto("http://utility.test/?lang=fr")
    expect(page.locator(".compare-add")).to_have_count(2)
    tab = page.locator('[data-view="archetypes"]')
    tab.click()
    notice = page.locator("#arch-notice")
    expect(notice).to_be_visible()
    assert _text(notice) == ("Les coûts des archétypes de bâtiments ne sont pas disponibles : le fichier est absent ou "
                             "n'a pas pu être lu. Les autres vues ne sont pas touchées; ouvrez de nouveau cet onglet "
                             "pour réessayer.")
    tab.click()
    expect(page.locator("#arch-content table")).to_be_visible()
    expect(notice).to_be_hidden()
    assert len(calls) == 2 and _missing_here(page) == [] and errors == []
