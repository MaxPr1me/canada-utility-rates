"""Method 7S-3: the 5,000 kW and over reference customer x1 (owner decisions 190-192, 2026-12-11).

x1 is 2,570,500 kWh a month at 5,000 kW (the OEB's 2025 Large User class average, 514.1 kWh per kW-month), power
factor 0.90, the same demand every month, in the ten provinces only. Each utility is priced on the lowest-voltage
published class open to a 5,000 kW building (decision 190, D6), ratchets are disclosed but not applied (D7),
Hydro-Quebec uses Rate LG only (D8), the New Brunswick and PEI residual classes are labelled "unverified at 5 MW and
above" (D10), Ontario's Global Adjustment is on the Class B basis (decision 191) and the Ontario and Alberta market
energy is estimated with the 500-4,999 kW general shape scaled to x1 (decision 192), falling back to market energy
pending when an input fails.

Frozen records only (tests/fixtures/rm_records_x1.json, extracted from site/data/rates.json on 2026-12-11) with inline
market documents and the in-memory simulated runs of tests/test_models_7c.py.
"""
import copy

import pytest

from pipeline import model_monitoring
from pipeline import representative_models as rm
from pipeline.representative_models import (build_models, load_crosswalk, load_rates, load_taxes, load_usage_levels,
                                            match_record, record_covers_level)
from tests.test_models_7c import ARCHETYPES, FIXTURES, _market_doc, _model, _row, _shape_price
from scrapers.utils.market_pricing import ALBERTA_METHOD

AS_OF = "2026-12-11"
X1 = {"kwh": 2570500, "kw": 5000}
ON_XL, ON_L = "ON|electricity|commercial|demand|commercial_xlarge", "ON|electricity|commercial|demand|commercial_large"
AB_XL, AB_L = "AB|electricity|commercial|demand|commercial_xlarge", "AB|electricity|commercial|demand|commercial_large"
QC_XL, SK_XL = "QC|electricity|commercial|demand|commercial_xlarge", "SK|electricity|commercial|demand|commercial_xlarge"
NB_XL, PE_XL = "NB|electricity|commercial|demand|commercial_xlarge", "PE|electricity|commercial|demand|commercial_xlarge"
MB_XL = "MB|electricity|commercial|demand|commercial_xlarge"
X1_SHAPE = "BTAP_NECB2020_L1_SHAPE_FOR_X1"
PROVINCES = ("AB", "BC", "MB", "NB", "NL", "NS", "ON", "PE", "QC", "SK")


def _records():
    return load_rates(FIXTURES / "rm_records_x1.json")


def _record(utility, code):
    return next(r for r in _records() if r["utility_name"] == utility and r["tariff_code"] == code)


def _build(provinces, usage_levels=None, crosswalk=None, **kwargs):
    kwargs.setdefault("archetypes", None)
    kwargs.setdefault("market_documents", {"ON": None, "AB": None})
    # The reviewed block periods (data/models/block_periods.json) are inputs like the crosswalk: NB Power, Maritime
    # Electric and Manitoba Hydro print bare-kWh blocks.
    return build_models(_records(), crosswalk or load_crosswalk(), usage_levels or load_usage_levels(), load_taxes(),
                        provinces=provinces, as_of=AS_OF, **kwargs)


def _x1(model):
    return next(level for level in model["levels"] if level["id"] == "x1")


def _without_x1_shape():
    usage = copy.deepcopy(load_usage_levels())
    usage["market_energy_shapes"].pop(X1_SHAPE)
    return usage


def test_x1_is_the_documented_reference_customer_of_the_ten_provinces():
    level = load_usage_levels()["electricity"]["commercial_xlarge"][0]
    assert (level["id"], level["kwh"], level["kw"], level["role"]) == ("x1", 2570500, 5000, "reference")
    # 514.1 kWh per kW-month (OEB RRR 2.1.5.4, Large User 2025) and a 70.4% load factor at 730.5 hours.
    assert level["kwh"] == round(514.1 * level["kw"]) and round(level["kwh"] / (level["kw"] * 730.5), 3) == 0.704
    assert sorted(level["provinces"]) == sorted(PROVINCES)
    assert level["decided"].startswith("owner decisions 190-192 (2026-12-11, method 7S-3)")
    assert "514.1 kWh per billed kW-month" in level["sources"][0]["figure"]
    assert all(level[field] for field in ("represents", "why", "method_note", "method_note_fr", "decided_fr"))
    assert rm.METHOD_VERSION == "7S-3"


def test_ontario_prices_large_use_with_estimated_class_b_energy_and_falls_back_when_an_input_fails():
    document = _market_doc(end="2026-11", business=0.08)
    result = _build(("ON",), archetypes=ARCHETYPES, market_documents={"ON": document, "AB": None})
    delivery = _build(("ON",), usage_levels=_without_x1_shape(), archetypes=ARCHETYPES,
                      market_documents={"ON": document, "AB": None})
    model, pending = _model(result, ON_XL), _model(delivery, ON_XL)
    assert pending["state"] == "market_energy_pending" and "energy_estimate" not in pending
    assert model["state"] == "market_energy_estimated"
    assert model["cost_basis"] == "delivery_and_estimated_market_energy"
    level, before = _x1(model), _x1(pending)
    assert (level["kwh"], level["kw"], level["role"]) == (2570500, 5000, "reference")
    # Decision 192: the general shape of the simulated 500-4,999 kW buildings (on-big), so the 500-4,999 kW model's price,
    # which carries the month's actual Class B Global Adjustment (decision 191).
    info = model["energy_estimate"]
    price = _shape_price(document, "on-big", as_of=AS_OF)
    assert info["available"] is True and info["price_per_kwh"] == price == _model(result, ON_L)["energy_estimate"][
        "price_per_kwh"]
    assert [b["datapoint_id"] for b in info["buildings"]] == ["on-big"] and price > 0.06
    assert level["market_energy_estimate"] == {"price_per_kwh": price, "cost": round(price * 2570500, 2)}
    for row in level["utilities"]:
        assert row["estimated_market_energy"] is True
        assert row["cost_without_tax"] == pytest.approx(_row(before, row["utility"])["cost_without_tax"]
                                                       + price * 2570500, abs=0.011)
    # Billing demand stays 5,000 kW: the shape's own load factor (250 kWh per kW-month) is stated beside x1's 70.4%.
    assert info["scaling"] == {"shape_band": "commercial_large", "levels": [{"id": "x1", "load_factor": 0.7038}],
                               "shape_load_factor": {"min": 0.3422, "median": 0.3422, "max": 0.3422}}
    assert info["global_adjustment"]["label"] == "Class B basis" and info["global_adjustment"]["basis"] == "class_b"
    assumptions = " ".join(info["assumptions"])
    for text in ("method 7S-3, owner decision 192", "scaled to the level's energy", "against 70.4% at x1",
                 "billing demand stays at the level's own kW", "Global Adjustment on the Class B basis",
                 "Class A Global Adjustment (see the Class B basis above)"):
        assert text in assumptions, text
    assert len(info["assumptions_fr"]) == len(info["assumptions"])
    assert "Ajustement global sur la base de la catégorie B" in " ".join(info["assumptions_fr"])
    assert "(Class B basis, decision 191)" in model["method"] and "method 7S-3" in model["method"]
    # Decision 191: HST, and no Ontario Electricity Rebate (O. Reg. 363/16 thresholds).
    assert [line["name"] for line in level["with_tax"]["lines"]] == ["HST"]
    assert level["with_tax"]["not_applied"][0]["reason"].startswith(
        "threshold not met (demand 5000 kW vs max 50 kW; annual use 30,846,000 kWh")
    # Fallback (decision 192 keeps decision 119's): no market history, or no simulated buildings, means delivery only.
    for kwargs in ({"archetypes": ARCHETYPES}, {"market_documents": {"ON": document, "AB": None}}):
        fallback = _model(_build(("ON",), **kwargs), ON_XL)
        assert fallback["state"] == "market_energy_pending" and fallback["energy_estimate"]["input_problem"] is True
        assert "market_energy_estimate" not in _x1(fallback)
        assert _x1(fallback)["without_tax"] == before["without_tax"]


def test_ontario_classes_are_used_only_where_their_wording_includes_exactly_5000_kw():
    crosswalk = load_crosswalk()
    toronto_gs, toronto_lu = _record("Toronto Hydro-Electric System Ltd.", "GS 1,000-4,999 kW"), _record(
        "Toronto Hydro-Electric System Ltd.", "LU")
    assert not record_covers_level(toronto_gs, **X1) and record_covers_level(toronto_lu, **X1)
    assert match_record(toronto_gs, crosswalk)["model"]["size_band"] == ["commercial_large"]
    # Elexicon's Large Use is "greater than ... 5,000 kW" and its General Service class stops below 5,000 kW.
    elexicon = rm.apply_usage_bounds(_record("Elexicon Energy Inc.", "LU"), crosswalk)
    assert elexicon["demand_inclusive"] == [False, False] and not record_covers_level(elexicon, **X1)
    assert record_covers_level(elexicon, 2570500, 5001)
    model = _model(_build(("ON",)), ON_XL)
    level = _x1(model)
    assert sorted(row["utility"] for row in level["utilities"]) == [
        "Hydro One Networks Inc.", "Hydro Ottawa Ltd.", "Toronto Hydro-Electric System Ltd."]
    assert {(e["utility"], e["reason"]) for e in model["exclusions"] if e["scope"] == "utility"} == {
        ("Elexicon Energy Inc.", "LU: eligibility does not cover the level")}
    assert [(b["utility"], b["entry"], b["level"]) for b in model["large_user"]["boundary"]] == [
        ("Elexicon Energy Inc.", "on-elexicon-large-use", "x1")]
    assert "Left out where a class's reviewed wording excludes the level's kW: Elexicon Energy Inc. [LU]" in \
        model["method"]
    # Hydro One's sub-transmission class is a disclosed higher-voltage alternative, never priced (D6).
    assert [(v["utility"], v["tariff_code"], v["stored"]) for v in model["large_user"]["voltage_variants"]] == [
        ("Hydro One Networks Inc.", "ST", True)]


def test_alberta_prices_wires_on_the_lowest_voltage_classes_plus_estimated_pool_energy():
    pool = _market_doc(end="2026-11", method=ALBERTA_METHOD, business=0.08)
    result = _build(("AB",), archetypes=ARCHETYPES, market_documents={"ON": None, "AB": pool})
    delivery = _build(("AB",), usage_levels=_without_x1_shape(), archetypes=ARCHETYPES,
                      market_documents={"ON": None, "AB": pool})
    model, pending = _model(result, AB_XL), _model(delivery, AB_XL)
    level, before = _x1(model), _x1(pending)
    # D6: EPCOR's DAS-TOU stops below 5,000 kVA, so DAS-TOUP; Red Deer's Rate 64 (no ceiling) rather than Rate 78.
    assert {row["utility"]: row["records"] for row in level["utilities"]} == {
        "ATCO Electric + Direct Energy Regulated Services": [3022],
        "City of Red Deer Electric Light & Power": [6631],
        "EPCOR Distribution + EPCOR Energy Alberta": [3028]}
    price = _shape_price(pool, "ab-big", "AB", AS_OF)
    assert model["state"] == "market_energy_estimated" and model["energy_estimate"]["price_per_kwh"] == price
    assert price == _model(result, AB_L)["energy_estimate"]["price_per_kwh"]
    assert "global_adjustment" not in model["energy_estimate"]
    for row in level["utilities"]:
        assert row["cost_without_tax"] == pytest.approx(_row(before, row["utility"])["cost_without_tax"]
                                                       + price * 2570500, abs=0.011)
    assert [line["name"] for line in level["with_tax"]["lines"]] == ["GST"]
    variants = {v["id"]: v["stored"] for v in model["large_user"]["voltage_variants"]}
    assert variants["ab-atco-t31"] and variants["ab-red-deer-78"] and not variants["ab-enmax-d700"]
    rules = {item["id"]: item for item in model["large_user"]["demand_history"]}
    assert set(rules) == {"ab-atco-d31-ratchet", "ab-epcor-das-toup-ratchet", "ab-red-deer-64-ratchet"}
    assert all(item["applied"] is False for item in rules.values())


def test_quebec_uses_rate_lg_only_and_the_minimum_billing_demand_is_disclosed_not_applied():
    model = _model(_build(("QC",)), QC_XL)
    level = _x1(model)
    assert [row["records"] for row in level["utilities"]] == [[1565]]
    # Rate LG by hand: $16.571/kW x 5,000 kW + $0.04324/kWh x 2,570,500 kWh; GST 5% and QST 9.975%.
    assert level["without_tax"]["median"] == round(16.571 * 5000 + 0.04324 * 2570500, 2) == 194003.42
    assert level["with_tax"]["median"] == round(194003.42 * 1.14975, 2)
    crosswalk = load_crosswalk()
    assert match_record(_record("Hydro-Québec", "M"), crosswalk)["model"]["size_band"] == [
        "commercial_medium", "commercial_large"]
    assert [match_record(_record("Hydro-Québec", code), crosswalk)["exclude"] for code in ("H", "L")] == [
        "conditional_only", "industrial_use_only"]
    assert [(item["id"], item["applied"]) for item in model["large_user"]["demand_history"]] == [
        ("qc-hq-lg-minimum", False)]
    assert "Ratchets and minimum-demand rules, disclosed and not applied" in model["method"]


def test_saskatchewan_uses_e22_at_25_kv_and_manitoba_its_general_service_medium():
    result = _build(("SK", "MB"))
    level = _x1(_model(result, SK_XL))
    assert [row["records"] for row in level["utilities"]] == [[534]]
    # E22: $7,022.82 a month + $18.70/kVA x 5,555.6 kVA (power factor 0.90) + $0.06497/kWh; GST 5% and PST 6%.
    assert level["without_tax"]["median"] == pytest.approx(7022.82 + 18.7 * 5000 / 0.9 + 0.06497 * 2570500, abs=0.01)
    assert [line["name"] for line in level["with_tax"]["lines"]] == ["GST", "PST"]
    # SaskPower's own transformation stops at 3,000 kVA (5,000 kW is 5,555.6 kVA), so E05 stays in the smaller bands.
    e05 = _record("SaskPower", "E05")
    assert "up to and including 3,000 kVA" in e05["eligibility"]
    assert match_record(e05, load_crosswalk())["model"]["size_band"] == ["commercial_medium", "commercial_large"]
    assert [v["tariff_code"] for v in _model(result, SK_XL)["large_user"]["voltage_variants"]] == ["E23", "E24"]
    manitoba = _model(result, MB_XL)
    assert [row["records"] for row in _x1(manitoba)["utilities"]] == [[26]]
    assert manitoba["large_user"]["voltage_variants"][0] == {
        **manitoba["large_user"]["voltage_variants"][0], "id": "mb-hydro-gsl-750v-30kv", "record_id": 27,
        "stored": True}


def test_new_brunswick_and_pei_residual_classes_are_priced_and_labelled_unverified():
    result = _build(("NB", "PE"))
    for model_id, expected in ((NB_XL, {"NB Power": "GS1", "Saint John Energy": "002"}),
                               (PE_XL, {"Maritime Electric": "232", "Summerside Electric": "GS1"})):
        model = _model(result, model_id)
        level = _x1(model)
        assert model["state"] == "modeled" and level["without_tax"]["n"] == 2
        assert all(row["unverified"] is True for row in level["utilities"])
        labels = {item["utility"]: item for item in model["large_user"]["unverified"]}
        assert {name: item["tariff_codes"] for name, item in labels.items()} == {
            name: [code] for name, code in expected.items()}
        assert all(item["label"] == "Unverified at 5 MW and above" and item["label_fr"] == "Non vérifié à 5 MW et plus"
                   and item["decided"] == "owner decision 190 (2026-12-11, D10)" for item in labels.values())
        assert len(model["warnings"]) == len(model["warnings_fr"]) == 2
        assert model["warnings"][0].startswith("Unverified at 5 MW and above: ")
        assert "Non vérifié à 5 MW et plus : " in model["method_fr"]
    # Other models never carry the labels.
    assert all("large_user" not in m and all("unverified" not in row for level in m["levels"]
                                             for row in level["utilities"])
               for m in result["models"] if m["key"]["size_band"] != "commercial_xlarge")


def test_the_territories_have_no_model_at_5000_kw():
    record = next(r for r in _records() if r["province"] == "YT")
    crosswalk = load_crosswalk()
    assert not any(m["key"]["size_band"] == "commercial_xlarge" for m in _build(("YT",))["models"])
    # Even a class mapped to the band gets no usage level there (decision 190, D10, as decision 73).
    widened = copy.deepcopy(crosswalk)
    rule = next(r for r in widened["rules"] if r["id"] == match_record(record, crosswalk)["rule_id"])
    rule["model"]["size_band"] = list(rule["model"]["size_band"]) + ["commercial_xlarge"]
    model = _model(_build(("YT",), crosswalk=widened), "YT|electricity|commercial|demand|commercial_xlarge")
    assert model["levels"] == [] and "large_user" not in model
    assert not rm.level_applies(load_usage_levels()["electricity"]["commercial_xlarge"][0], "YT")


def test_model_monitoring_records_the_large_user_block():
    result = _build(("NB",))
    snapshot = model_monitoring.semantic_models(result)["models"][NB_XL]["base"]
    assert [item["id"] for item in snapshot["large_user"]["unverified"]] == ["nb-power-gs1-5mw", "nb-sje-002-5mw"]
    assert snapshot["levels"]["x1"]["utilities"][0]["unverified"] is True
    assert "large_user" in model_monitoring.INPUT_FIELDS["crosswalk"]


def test_usage_levels_repository_sources_follow_the_publishing_repository(monkeypatch):
    raw = rm.USAGE_LEVELS_PATH.read_text(encoding="utf-8")
    assert "MaxPr1me" not in raw
    monkeypatch.setenv("CUC_REPOSITORY", "canmet-energy/canada-utility-rates")
    levels = load_usage_levels()
    m1_url = levels["electricity"]["commercial_medium"][0]["sources"][0]["url"]
    xl_sources = levels["market_energy_shapes"]["BTAP_NECB2020_L1_SHAPE_FOR_X1"]["sources"]
    assert m1_url == "https://github.com/canmet-energy/canada-utility-rates/tree/HEAD/data/btap/NECB2020_Default/NECB2020_Default"
    assert xl_sources[1]["url"] == "https://github.com/canmet-energy/canada-utility-rates/tree/HEAD/site/data"
