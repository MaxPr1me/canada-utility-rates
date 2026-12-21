"""French versions of the texts the representative models write for the website (bilingual interface, brief section 11,
2026-12-09).

Every displayed English text has a sibling "<key>_fr" (a list a "<key>_fr" list, item for item) built from the same
template and values, so both say the same thing; the English stays exactly as before and site/js/i18n.js dataText shows
the French on French pages. Models are built from the frozen fixtures of tests/test_site_models.py and
tests/test_models_7d2_gas.py, never from site/data.
"""
import copy
import hashlib
import json
import re
from pathlib import Path

import pytest
from playwright.sync_api import expect

from pipeline import french as fr
from pipeline import representative_models as rm
from tests.test_across_canada import model_template  # noqa: F401
from tests.test_alberta_market import built  # noqa: F401
from tests.test_archetypes_site import document  # noqa: F401
from tests.test_models_7d2_gas import _build as _gas_build
from tests.test_rate_history_site import browser, new_page  # noqa: F401
from tests.test_site_accessibility import AUDIT, files, open_site  # noqa: F401
from tests.test_site_models import BUILDS, MEDIUM, RES_TOU, _model
from tests.test_spark_gap import inputs, result  # noqa: F401

ROOT = Path(__file__).resolve().parents[1]
SINGLE = "ON|electricity|residential|tou|-"
NT_RES, NU_RES = "NT|electricity|residential|flat|-", "NU|electricity|residential|flat|-"
NB_GAS = "NB|gas|commercial|tiered|commercial_small"
# The English method texts of these fixture builds before the French versions were added (2026-12-09). When a method
# sentence changes on purpose, replace the digest with the one the failure prints. 2026-12-11 (method 7S-3, owner
# decisions 190-192): only the Ontario 5,000 kW and over model of export_like changed (its new reference customer x1).
PINNED_BUILDS = ("export_like", "single_source", "estimated", "territorial")
METHODS_SHA256 = "220ef8db0a32617b89abe8cb369a395c1f58c546e31456d0d08f402c4150b9cb"
SINGLE_METHOD = (
    "Modeled comparison indicator, not a tariff anyone is billed. Single source: Only Hydro (Only Hydro TOU-R [TOU-R]) "
    "is the only Ontario distributor with a computable live residential time-of-use (TOU) record; no averaging. TOU "
    "energy: province-wide prices identical in every contributing record (off-peak $0.0980/kWh, mid-peak $0.1570/kWh, "
    "on-peak $0.2030/kWh; effective ), weighted 64% off-peak / 18% mid-peak / 18% on-peak of monthly kWh per Ontario "
    "Energy Board, Regulated Price Plan Price Report, November 1, 2025 to October 31, 2026 (issued October 17, 2025). "
    "Usage levels: low 500 kWh/month; typical 1,000 kWh/month; high 2,000 kWh/month. With tax: HST 13% of the pre "
    "rebate subtotal; Ontario Electricity Rebate (OER) 23.5% of the pre tax subtotal (subtracted); lines never compound. "
    "Not modeled: distribution loss factors (Ontario bills energy, transmission and regulatory charges on loss-adjusted "
    "kWh); Class A Global Adjustment. Coverage: 1 of 1 Ontario electricity distributors with live records. "
    "Contributing: Only Hydro. Generated 2026-10-09 from site/data/rates.json.")
# Words of the English method templates that a French method must not contain (names and quotes aside).
ENGLISH_TEMPLATE = ("Modeled comparison indicator", "Single source:", "Median of", "Usage levels:", "With tax:",
                    "Coverage:", "Contributing:", "Generated ", "Not modeled:", "Excluded components:")


@pytest.fixture(scope="module")
def gas():
    return _gas_build()


def _french_model(name, model_id, gas_build=None):
    return _model(gas_build if name == "gas" else BUILDS[name], model_id)


def test_the_english_methods_are_unchanged():
    assert _model(BUILDS["single_source"], SINGLE)["method"] == SINGLE_METHOD
    methods = {name: {model["id"]: model["method"] for model in BUILDS[name]["models"]} for name in PINNED_BUILDS}
    digest = hashlib.sha256(json.dumps(methods, sort_keys=True, ensure_ascii=False).encode("utf-8")).hexdigest()
    assert digest == METHODS_SHA256, f"English methods changed: new digest {digest}"


@pytest.mark.parametrize("name, model_id, phrases", [
    ("single_source", SINGLE, ["Source unique : Only Hydro (Only Hydro TOU-R [TOU-R]) est le seul distributeur de "
                               "l'Ontario", "Énergie selon l'heure : ", "off-peak 0,0980 $/kWh", "64 % off-peak",
                               "Niveaux de consommation : low (500 kWh par mois); typical (1 000 kWh par mois)",
                               "Produit le 9 octobre 2026 à partir de site/data/rates.json."]),
    ("export_like", RES_TOU, ["Médiane des tarifs de ", " distributeurs de l'Ontario pour ce modèle (résidentiel, "
                              "selon l'heure (TOU)) à chaque niveau de consommation", "Taxes comprises : ",
                              "(en déduction)", "l'ajustement global (AG) de catégorie A"]),
    ("territorial", NT_RES, ["Les coûts sont avant subventions : ", "Avenants tarifaires en pourcentage appliqués",
                             "Tarifs provisoires, inclus et indiqués : Naka Power Utilities (NWT)",
                             "décision : responsable du projet, 24 novembre 2026 (décision 72)"]),
    ("territorial", NU_RES, ["aucun coût après subventions n'est présenté : Qulliq Energy ne publie pas",
                             "Non appliquées : Nunavut Electricity Subsidy Program (NESP) (Qulliq Energy Corporation) : "]),
    ("estimated", MEDIUM, ["Énergie (estimée, méthode 7S-2, décisions 119 à 123 du responsable du projet",
                           "le prix de l'énergie de la SIERE observé de ", "bâtiments simulés de Toronto",
                           "seuil non atteint (puissance de 100 kW pour un maximum de 50 kW"]),
    ("estimate_unavailable", MEDIUM, ["L'estimation fondée sur les profils de charge simulés n'est pas disponible : "
                                      "aucun archétype simulé n'a été fourni."]),
    ("gas", NB_GAS, ["Source unique : Liberty Utilities Gas NB", "gj_small_low (15 GJ par mois)",
                     "frais de client du Mid-General Service pour une consommation mensuelle maximale d'au plus 60 GJ",
                     "utilisent 1,85 x le niveau (nb-commercial-gas-january, décision : responsable du projet"]),
    # Method 7S-3 (owner decisions 190-192, 2026-12-11): the 5,000 kW and over models.
    ("large_user", "ON|electricity|commercial|demand|commercial_xlarge", [
        "Client de référence x1 (décisions 190 à 192 du responsable du projet, 11 décembre 2026, méthode 7S-3)",
        "Énergie (estimée, méthode 7S-3, décision 192 du responsable du projet", "ramené à l'énergie de chaque niveau",
        "(base de catégorie B, décision 191)", "contre 70,4 % à x1",
        "Exclus lorsque le libellé révisé d'une catégorie exclut les kW du niveau : Elexicon Energy Inc. [LU] à x1",
        "Autres catégories ouvertes au bâtiment, présentées mais non évaluées"]),
    ("large_user", "NB|electricity|commercial|demand|commercial_xlarge", [
        "Non vérifié à 5 MW et plus : NB Power [GS1] (décision 190 du responsable du projet (11 décembre 2026, D10))",
        "Cliquets et règles de puissance minimale, présentés mais non appliqués",
        "Aucune règle de ce genre n'est enregistrée pour les autres catégories contributrices."]),
])
def test_each_kind_of_model_has_a_french_method(gas, name, model_id, phrases):
    model = _french_model(name, model_id, gas)
    assert model["method"].startswith("Modeled comparison indicator, not a tariff anyone is billed.")
    french = model["method_fr"]
    assert french.startswith("Indicateur de comparaison modélisé, et non un tarif facturé à qui que ce soit.")
    for phrase in phrases:
        assert phrase in french, phrase
    assert not [words for words in ENGLISH_TEMPLATE if words in french]
    # Source evidence stays as published: every contributing utility is named in both languages.
    assert all(utility in french for utility in model["coverage"]["contributing_utilities"])


def test_lists_and_reasons_are_french_item_for_item(gas):
    nu = _model(BUILDS["territorial"], NU_RES)
    assert len(nu["warnings_fr"]) == len(nu["warnings"]) == 1
    assert nu["warnings_fr"][0].startswith("Tarifs provisoires inclus : Qulliq Energy Corporation (1 enregistrement; ")
    assert nu["warnings_fr"][0].endswith("»") and "The Utility Rates Review Council (URRC)" in nu["warnings_fr"][0]
    assert nu["subsidies"]["not_applied"][0]["reason_fr"].startswith("Qulliq Energy ne publie pas le prix payé")
    # A record note quoted in a skipped subsidy (written by the NTPC scraper) has its French too.
    nt_skips = {row["reason_fr"] for level in _model(BUILDS["territorial"], NT_RES)["levels"]
                for row in (level.get("after_subsidy") or {}).get("not_applied") or []}
    assert ("aucun prix n'est enregistré pour cet enregistrement de zone (Aucun prix de première tranche du TPSP n'est "
            "publié pour cette zone sur la page des tarifs résidentiels)") in nt_skips
    estimate = _model(BUILDS["estimated"], MEDIUM)["energy_estimate"]
    assert len(estimate["assumptions_fr"]) == len(estimate["assumptions"]) >= 8
    assert estimate["assumptions_fr"][0].startswith("Estimation, et non une donnée en direct : ")
    unavailable = _model(BUILDS["estimate_unavailable"], MEDIUM)["energy_estimate"]
    assert (unavailable["reason"], unavailable["reason_fr"]) == ("no simulated archetypes were supplied",
                                                                 "aucun archétype simulé n'a été fourni")
    for name, build in {**BUILDS, "gas": gas}.items():
        for model in build["models"]:
            for item in model["exclusions"]:
                key = "text" if item["scope"] == "component" else "reason"
                assert item.get(f"{key}_fr"), (name, model["id"], item[key])
    # A TOU energy price set that misses a period: the record's blocker, then its exclusions, in French.
    blocked = {item["scope"]: item["reason_fr"] for item in _model(BUILDS["not_computable"], SINGLE)["exclusions"]}
    assert blocked["record"].startswith("les périodes selon l'heure ['mid-peak', 'off-peak'] ne correspondent pas")
    assert blocked["utility"] == "TOU-R : " + blocked["record"]
    # Tax lines copy their official French name; a line left out says why in French.
    taxes = rm.load_taxes()
    names = {line["name"]: line.get("name_fr") for jurisdiction in taxes["jurisdictions"].values()
             for fuel in jurisdiction.values() for lines in fuel.values() for line in lines}
    level = _model(BUILDS["estimated"], MEDIUM)["levels"][0]
    assert level["with_tax"]["not_applied"][0]["reason_fr"].startswith("seuil non atteint (puissance de 100 kW")
    for line in _model(BUILDS["export_like"], RES_TOU)["levels"][0]["with_tax"]["lines"]:
        assert line["name_fr"] == names[line["name"]]


def test_a_market_history_reason_is_translated_by_its_template():
    stale = "stale market history: the window ends 2026-10, 5 months before 2027-03-05 (limit 4)"
    assert rm.market_reason_fr(stale) == ("historique du marché périmé : la période se termine en octobre 2026, 5 mois "
                                          "avant le 5 mars 2027 (limite : 4 mois)")
    assert rm.market_reason_fr("an unknown problem") == ""


def _french_entries():
    text = (ROOT / "site" / "js" / "i18n" / "fr-models.js").read_text(encoding="utf-8")
    return json.loads(text[text.index("addFrench(") + len("addFrench("):text.rindex(");")])


def test_label_fr_reads_like_the_french_title_models_js_builds(gas):
    # site/js/models.js names a model from its key codes with these English names and the "{province} {fuel} -
    # {segment} - {structure}" sentence; label_fr must read the same (and split the same way for Rate History).
    french = _french_entries()
    segments = {"residential": "Residential", "commercial_small": "Commercial under 50 kW",
                "commercial_medium": "Commercial 50-499 kW", "commercial_large": "Commercial 500-4,999 kW",
                "commercial_xlarge": "Commercial 5,000 kW and over"}
    gas_segments = {"commercial_small": "Commercial small building", "commercial_medium": "Commercial mid-size building"}
    structures = {"tou": "Time-of-use (TOU)", "ulo": "Ultra-low overnight (ULO)", "tiered": "Tiered", "flat": "Flat",
                  "demand": "Demand-billed"}
    fuels = {"electricity": "Electricity", "gas": "Natural gas"}

    def lower_first(text):
        return text[:1].lower() + text[1:]

    sentence = french["{province} {fuel} - {segment} - {structure}"]
    checked = 0
    for build in [*BUILDS.values(), gas]:
        for model in build["models"]:
            key = model["key"]
            segment = key["size_band"] or key["sector"]
            name = (gas_segments.get(segment) if key["fuel"] == "gas" else None) or segments[segment]
            expected = re.sub(r"\{(\w+)\}", lambda found: {
                "province": fr.PROVINCES[key["province"]], "fuel": lower_first(french[fuels[key["fuel"]]]),
                "segment": lower_first(french[name]),
                "structure": lower_first(french[structures[key["structure"]]])}[found.group(1)], sentence)
            assert model["label_fr"] == expected
            assert len(model["label_fr"].split(" - ")) == len(model["label"].split(" - ")) == 3
            checked += 1
    assert checked > 20


def test_a_french_page_shows_the_french_method(open_site, model_template):  # noqa: F811
    page, errors = open_site(lang="fr")
    page.locator('[data-view="models"]').click()
    expect(page.locator("#models-table-wrap table")).to_be_visible()
    model = _model(model_template, RES_TOU)
    title = page.locator("#models-title").inner_text().replace("\u00a0", " ")
    assert title == model["label_fr"] == "Ontario, électricité - résidentiel - selon l'heure (TOU)"
    method = page.locator(".methodology-summary")
    assert method.get_attribute("lang") is None
    assert method.inner_text().replace("\u00a0", " ") == model["method_fr"]
    assert page.evaluate("window.CUC_I18N.missing()") == []
    assert not errors


# Method 7S-3 (owner decisions 190-192, 2026-12-11): the 5,000 kW and over models on the page, in both languages: the
# scaled-shape energy note with Ontario's Class B basis, the "unverified at 5 MW and above" badge and the disclosures.
LARGE_USER_TEXT = {
    "en": {"note": "scaled to this level's energy (owner decision 192)", "load": "Load factor",
           "ga": "Class B basis", "section": "Customer of 5,000 kW and over",
           "badge": "Unverified at 5 MW and above: NB Power and Saint John Energy",
           "rules": "Ratchets and minimum demand: disclosed, not applied"},
    "fr": {"note": "ramené à l'énergie de ce niveau (décision 192 du responsable du projet)", "load": "Facteur de charge",
           "ga": "Base de catégorie B", "section": "Client de 5 000 kW et plus",
           "badge": "Non vérifié à 5 MW et plus : NB Power et Saint John Energy",
           "rules": "Cliquets et puissance minimale : présentés, mais non appliqués"},
}


def _text(locator):
    return re.sub(r"[\u00a0\u202f]", " ", locator.inner_text())


@pytest.mark.parametrize("lang", ["en", "fr"])
def test_the_5000_kw_models_show_their_estimate_label_and_disclosures(browser, model_template, files, lang):  # noqa: F811
    payload = copy.deepcopy(model_template)
    payload["models"] = [m for m in payload["models"] if m["key"]["size_band"] != "commercial_xlarge"] + [
        copy.deepcopy(m) for m in BUILDS["large_user"]["models"] if m["key"]["size_band"] == "commercial_xlarge"]
    context, page, errors = new_page(browser, payload, files=files, hash_="?lang=fr" if lang == "fr" else "")
    text = LARGE_USER_TEXT[lang]
    try:
        page.locator('[data-view="models"]').click()
        expect(page.locator("#models-table-wrap table")).to_be_visible()
        page.select_option("#models-segment", "commercial|commercial_xlarge")
        expect(page.locator(".rm-large-user")).to_be_visible()
        energy = _text(page.locator(".rm-energy"))
        for key in ("note", "load", "ga"):
            assert text[key] in energy, key
        assert text["section"] in _text(page.locator(".rm-large-user h3"))
        expect(page.locator("#models-unverified")).to_be_hidden()
        page.select_option("#models-province", "NB")
        page.select_option("#models-segment", "commercial|commercial_xlarge")
        expect(page.locator("#models-unverified")).to_be_visible()
        assert _text(page.locator("#models-unverified")) == text["badge"]
        assert text["rules"] in _text(page.locator(".rm-large-user"))
        audit = {key: items for key, items in page.evaluate(AUDIT).items() if items}
        assert not audit, audit
        assert page.evaluate("window.CUC_I18N.missing()") == []
        assert not errors
    finally:
        context.close()
