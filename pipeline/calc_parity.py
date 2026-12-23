"""Parity of the browser pricing engine (site/js/calc-engine.js) with pipeline.representative_models.

Owner decision 183 (2026-12-11): "The model engine's pricing rules are ported to JavaScript, with parity tests that price
every computable tariff in both engines and require identical results." Project brief, section 10: reuse the pricing rules
and prove parity where execution differs between Python and the browser.

This module holds what the parity proof needs on both sides:

- the records prepared exactly as build_models prepares them (latest live records, apply_usage_bounds, label_interim,
  compose_pairs, the crosswalk match and the model levels of _build_model);
- the Python reference of the per-record steps of _build_model at one level (eligibility, _select_variants, _price, the
  optional estimated market energy, the tax lines and the territorial cost after subsidies), built from the module's own
  functions in _build_model's order; record_monthly_cost is called as it is;
- a canonical text of any result (numbers as float.hex, bilingual texts as [English, French]) that both languages write
  the same way, compared through SHA-256 digests and, on a mismatch, in full;
- a headless Chromium (Playwright) that loads only the engine file, with every network request aborted.

tests/test_calc_engine_parity.py runs it on the frozen fixtures. ``python -m pipeline.calc_parity`` runs it on the current
site/data/rates.json; it is never part of ``pytest tests`` (the tests must not depend on the month's data) and exits 1 on
any mismatch.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from collections import defaultdict
from datetime import date, timedelta
from pathlib import Path
from typing import Any, Iterable, Optional

from pipeline import representative_models as rm

ROOT = Path(__file__).resolve().parents[1]
ENGINE_PATH = ROOT / "site" / "js" / "calc-engine.js"
MODELS_DIR = ROOT / "data" / "models"
RATES_PATH = ROOT / "site" / "data" / "rates.json"
DOCUMENT_FILES = {"crosswalk": "crosswalk.json", "usage_levels": "usage_levels.json", "taxes": "taxes.json",
                  "block_periods": "block_periods.json", "percentage_riders": "percentage_riders.json",
                  "subsidies": "subsidies.json"}
# The extra grid of the parity proof: usage far from the reviewed levels, in kWh (with kW) or in each gas record's own unit.
GRID_KWH = (0.0, 1.0, 137.5, 2345.678, 1e6)
GRID_KW = (None, 7.3, 512.9, 6000.0)
GRID_GAS = (0.0, 1.0, 137.5, 2345.678, 1e6)
# A published method 7S-2 price per kWh (any value works: it is added the same way on both sides).
ESTIMATE_PRICE = 0.0731
ERROR = "ERROR"


def load_documents(models_dir: Path = MODELS_DIR) -> dict:
    """The reviewed data/models documents the engine reads, as parsed JSON."""
    return {name: json.loads((models_dir / file).read_text(encoding="utf-8")) for name, file in DOCUMENT_FILES.items()}


# ---------------------------------------------------------------------------------------------------------------------
# Records and levels exactly as build_models and _build_model prepare them
# ---------------------------------------------------------------------------------------------------------------------

def model_groups(rates: Any, crosswalk: dict) -> dict[tuple, list[tuple[dict, str, Optional[str]]]]:
    """Model key -> [(record, zone, rule id)], built as build_models builds its groups (all provinces, both fuels)."""
    rows = rates.get("records", []) if isinstance(rates, dict) else list(rates)
    live = [rm.label_interim(rm.apply_usage_bounds(r, crosswalk), crosswalk) for r in rm.latest_live_records(rows)
            if r.get("utility_type") in rm.MODEL_FUELS]
    variants, _, _ = rm.compose_pairs(live, crosswalk)
    groups: dict[tuple, list] = defaultdict(list)
    for record in live:
        outcome = rm.match_record(record, crosswalk)
        for key in rm.model_keys(outcome):
            if key[1] == "gas" and key[2] not in rm.GAS_MODEL_SECTORS:
                continue
            for row in variants.get(id(record), [record]):
                groups[key].append((row, outcome.get("zone") or "default", outcome.get("rule_id")))
    return groups


def model_levels(key: tuple, entries: list, usage_levels: dict) -> tuple[str, str, list[dict]]:
    """(level sector, volume unit, levels) of one model key, as _build_model selects them."""
    province, fuel, sector, _, band = key
    level_sector = band if sector == "commercial" and band else sector
    raw = (usage_levels.get(fuel) or {}).get(level_sector) if isinstance(usage_levels.get(fuel), dict) else None
    levels = [lv for lv in raw if isinstance(lv, dict) and rm.level_applies(lv, province)] if isinstance(raw, list) else []
    volume = "kwh"
    if fuel == "gas":
        volume = rm.gas_volume_unit(record for record, _, _ in entries) or "none"
        levels = [lv for lv in levels if lv.get("unit") == volume]
    return level_sector, volume, levels


def engine_record(record: dict) -> dict:
    """The record as JSON for the browser: the bilingual texts Python attaches while preparing it (demand_bounds_problem,
    pair.blocker) travel as the English plus a "<key>_fr" sibling."""
    out = dict(record)
    problem = out.get("demand_bounds_problem")
    if isinstance(problem, rm._EnFr):
        out["demand_bounds_problem"], out["demand_bounds_problem_fr"] = str(problem), problem.fr
    pair = out.get("pair")
    if isinstance(pair, dict) and isinstance(pair.get("blocker"), rm._EnFr):
        pair = dict(pair)
        pair["blocker"], pair["blocker_fr"] = str(pair["blocker"]), pair["blocker"].fr
        out["pair"] = pair
    return out


def prepared_config(docs: dict) -> dict:
    """The reviewed documents as build_models reads explicit ones."""
    return {"usage_levels": docs["usage_levels"], "taxes": docs["taxes"],
            "block_periods": rm.block_periods_config(docs.get("block_periods")),
            "percentage_riders": rm.percentage_riders_config(docs.get("percentage_riders")),
            "subsidies": rm.subsidies_config(docs.get("subsidies"))}

# ---------------------------------------------------------------------------------------------------------------------
# The Python reference of each JavaScript entry point
# ---------------------------------------------------------------------------------------------------------------------

def _project_prep(prep: dict) -> dict:
    """prep with item identities (Python id()) written as positions in prep['items'], as the engine writes them."""
    index = {id(item): k for k, item in enumerate(prep["items"])}
    return {"items": prep["items"], "priced": [index[id(item)] for item, _ in prep["priced"]],
            "blockers": prep["blockers"], "blockers_fr": prep["blockers_fr"], "energy_status": prep["energy_status"],
            "market_pending": prep["market_pending"], "market_other": prep["market_other"],
            "power_factor": prep["power_factor"], "volume_unit": prep["volume_unit"], "utility": prep["utility"],
            "tariff_code": prep["tariff_code"],
            "variant_groups": [{"members": [index[id(item)] for item, _ in group["members"]],
                                "blockers": list(group["blockers"]), "kind": group.get("kind"),
                                "windows": [list(group["windows"][id(item)]) for item, _ in group["members"]]
                                if "windows" in group else None} for group in prep["variant_groups"]]}


def _project_priced(prep: dict, priced: dict) -> dict:
    index = {id(item): k for k, item in enumerate(prep["items"])}
    return {**{k: priced[k] for k in ("status", "cost", "energy_charge_subtotal", "reasons", "reasons_fr", "amounts")},
            "variants": [{"item": v["item"], "source": index[id(v["source"])], "rule": v["rule"],
                          "members": [index[member] for member in v["members"]], "amount": v["amount"]}
                         for v in priced["variants"]]}


def price_record_at_level(record: dict, *, model: dict, level: dict, volume: str, config: dict, as_of: str,
                          rule_id: Optional[str] = None, rule_levels: Optional[list] = None,
                          estimate_price: Optional[float] = None) -> dict:
    """One record at one level of one model key, through the steps of _build_model's level loop in its order."""
    province, fuel, sector, structure, band = (model.get(k) for k in ("province", "fuel", "sector", "structure",
                                                                      "size_band"))
    level_sector = band if sector == "commercial" and band else sector
    as_of_date = rm._as_of(as_of)
    ctx = rm._context(province, fuel, structure, level_sector, config["usage_levels"], as_of_date,
                      config["block_periods"]["entries"], volume, config["percentage_riders"]["entries"],
                      config["subsidies"])
    policy = rm.subsidy_policy(config["subsidies"], province, fuel, level_sector)
    if fuel == "gas":
        kwh, kw = float(level.get("quantity") or 0.0), None
        usage = {"kwh": None, "kw": None, "quantity": kwh, "unit": volume, "role": level.get("role")}
    else:
        kwh = float(level.get("kwh") or 0.0)
        kw = None if level.get("kw") is None else float(level["kw"])
        usage = {"kwh": kwh, "kw": kw, "role": level.get("role")}
    applied, not_applied = rm.tax_lines(config["taxes"], province, fuel, level_sector, None if fuel == "gas" else kwh,
                                        kw, as_of_date)
    out = {"level": level.get("id"), "usage": usage, "record_id": record.get("id"), "utility": record.get("utility_name"),
           "tariff_code": record.get("tariff_code"), "tax_lines": applied, "tax_not_applied": not_applied,
           "policy": policy}

    def finish(status: str, reason: Any) -> dict:
        out.update(status=status, reason=reason, reason_fr=rm.french_of(reason))
        return out

    code = record.get("tariff_code")
    if rule_levels is not None and level.get("id") not in rule_levels:
        return finish("rule_excluded", rm._EnFr(
            f"{code}: crosswalk rule {rule_id} covers only levels {', '.join(rule_levels)}",
            f"{code} : la règle {rule_id} du crosswalk ne couvre que les niveaux {', '.join(rule_levels)}"))
    if fuel == "gas":
        problem = rm.volume_bound_problem(record, kwh, volume, ctx.get("peak_factor"))
        if problem:
            return finish("not_eligible", rm._EnFr(f"{code}: {problem}", f"{code} : {rm.french_of(problem)}"
                                                   if rm.french_of(problem) else None))
    elif not rm.record_covers_level(record, kwh, kw):
        problem = record.get("demand_bounds_problem")
        problem_fr = rm.french_of(problem) if problem else "l'admissibilité ne couvre pas le niveau"
        return finish("not_eligible", rm._EnFr(f"{code}: {problem or 'eligibility does not cover the level'}",
                                               f"{code} : {problem_fr}" if problem_fr else None))
    prep = rm._prepare(record, ctx)
    selection = rm._select_variants(prep, ctx, level.get("id"), kwh)
    priced = rm._price(prep, kwh, kw, selection)
    out["prep"], out["priced"] = _project_prep(prep), _project_priced(prep, priced)
    if priced["status"] != "ok":
        found = rm._french_join(priced["reasons"], "; ")
        return finish("not_computable", rm._EnFr(f"{code}: " + "; ".join(priced["reasons"]),
                                                 f"{code} : {found}" if found else None))
    cost, energy_subtotal = priced["cost"], priced["energy_charge_subtotal"]
    estimated = estimate_price is not None and prep["energy_status"] == "market_pending"
    if estimated:
        cost += estimate_price * kwh
        energy_subtotal += estimate_price * kwh
    with_tax, amounts = rm.apply_tax_lines(cost, energy_subtotal, applied)
    after = (rm._after_subsidy_record(prep, record, ctx, kwh, kw, selection, priced["cost"])
             if policy and policy["after_subsidy"] else None)
    out.update(estimated=estimated, cost=cost, energy_charge_subtotal=energy_subtotal, with_tax=with_tax,
               tax_amounts=amounts, after_subsidy=after)
    return finish("ok", None)


def python_result(case: dict, records: list[dict], docs: dict[str, dict], configs: dict[str, dict]) -> Any:
    """The Python result of one case (see engine_case), or ERROR when Python raises."""
    record = records[case["rid"]]
    try:
        if case["kind"] == "level":
            return price_record_at_level(record, model=case["model"], level=case["level"], volume=case["volume"],
                                         config=configs[case["config"]], as_of=case["as_of"], rule_id=case["rule_id"],
                                         rule_levels=case["rule_levels"], estimate_price=case["estimate_price"])
        options = dict(case["options"])
        for name in case.get("documents") or ():
            options[name] = docs[case["config"]][name]
        return rm.record_monthly_cost(record, case["kwh"], case["kw"], **options)
    except Exception:  # noqa: BLE001 - any Python failure must be a failure in the browser too
        return ERROR


# ---------------------------------------------------------------------------------------------------------------------
# Canonical text: what "identical" means (deep equality, every number by its bits)
# ---------------------------------------------------------------------------------------------------------------------

def _quote(text: str) -> str:
    units = text.encode("utf-16-be")
    out = ['"']
    for k in range(0, len(units), 2):
        code = (units[k] << 8) | units[k + 1]
        out.append(chr(code) if 0x20 <= code <= 0x7e and code not in (0x22, 0x5c) else f"\\u{code:04x}")
    out.append('"')
    return "".join(out)


def canonical(value: Any) -> str:
    """ASCII text of a result: dict keys sorted, numbers as float.hex (an int as its float), a bilingual text
    (_EnFr) as ["$enfr", English, French]; the browser harness writes the same text from the engine's result."""
    if value is None:
        return "null"
    if value is True:
        return "true"
    if value is False:
        return "false"
    if isinstance(value, (int, float)):
        return '"#' + float(value).hex() + '"'
    if isinstance(value, rm._EnFr):
        return "[" + _quote("$enfr") + "," + _quote(str(value)) + "," + canonical(value.fr) + "]"
    if isinstance(value, str):
        return _quote(value)
    if isinstance(value, (list, tuple)):
        return "[" + ",".join(canonical(v) for v in value) + "]"
    if isinstance(value, dict):
        keys = sorted((_quote(str(k)), k) for k in value)
        return "{" + ",".join(f"{quoted}:{canonical(value[k])}" for quoted, k in keys) + "}"
    raise TypeError(f"no canonical text for {type(value).__name__}")


def digest(text: str) -> str:
    return hashlib.sha256(text.encode("ascii")).hexdigest()


# ---------------------------------------------------------------------------------------------------------------------
# Case generation across all model groups/levels and off-level usage grids
# ---------------------------------------------------------------------------------------------------------------------

def build_cases(rates: Any, docs: dict, *, as_of: str = "2026-12-11", include_grid: bool = True,
                include_estimate: bool = True, config_name: str = "default") -> tuple[list[dict], list[dict]]:
    """Build (prepared_records, cases) covering every model level of every live record plus optional usage grid."""
    crosswalk = docs["crosswalk"]
    usage_levels = docs["usage_levels"]
    groups = model_groups(rates, crosswalk)
    rule_level_map = rm.crosswalk_rule_levels(crosswalk)

    records: list[dict] = []
    rec_index: dict[int, int] = {}

    def register(rec: dict) -> int:
        key = id(rec)
        if key not in rec_index:
            rec_index[key] = len(records)
            records.append(rec)
        return rec_index[key]

    cases: list[dict] = []
    for key in sorted(groups, key=lambda k: tuple("" if x is None else str(x) for x in k)):
        province, fuel, sector, structure, band = key
        entries = groups[key]
        _, volume, levels = model_levels(key, entries, usage_levels)
        model_info = {"province": province, "fuel": fuel, "sector": sector,
                      "structure": structure, "size_band": band}
        estimate_targets = (
            include_estimate and fuel == "electricity" and province in ("ON", "AB")
            and band in ("commercial_medium", "commercial_large", "commercial_xlarge")
        )
        for level in levels:
            for record, _, rule_id in entries:
                rid = register(record)
                rl = rule_level_map.get(rule_id) if rule_id else None
                base = {
                    "kind": "level", "config": config_name, "rid": rid, "model": model_info,
                    "level": level, "volume": volume, "as_of": as_of,
                    "rule_id": rule_id, "rule_levels": rl, "estimate_price": None,
                    "label": f"level|{province}|{fuel}|{record.get('utility_name')}|{record.get('tariff_code')}|{level.get('id')}",
                }
                cases.append(base)
                if estimate_targets:
                    cases.append({**base, "estimate_price": ESTIMATE_PRICE, "label": base["label"] + "|est"})

    if include_grid:
        # Also test record_monthly_cost directly on off-level usage points across each distinct tariff record.
        seen_grid: set[tuple] = set()
        for rid, record in enumerate(records):
            fuel = record.get("utility_type")
            cls = record.get("customer_class") or "residential"
            sig = (record.get("province"), record.get("utility_name"), record.get("tariff_code"),
                   record.get("name"), cls, fuel)
            if sig in seen_grid:
                continue
            seen_grid.add(sig)
            if fuel == "gas":
                unit = rm.gas_volume_unit([record]) or "m3"
                sector = "residential" if cls == "residential" else "commercial_small"
                for qty in GRID_GAS:
                    cases.append({
                        "kind": "monthly", "config": config_name, "rid": rid,
                        "kwh": qty, "kw": None,
                        "options": {"sector": sector, "as_of": as_of},
                        "documents": ("usage_levels", "block_periods", "percentage_riders", "subsidies"),
                        "label": f"grid|gas|{record.get('utility_name')}|{record.get('tariff_code')}|{qty}{unit}",
                    })
            elif fuel == "electricity":
                sector = "residential" if cls == "residential" else "commercial_medium"
                grid_points = ((0.0, None), (1.0, 7.3), (137.5, None), (2345.678, 512.9), (1e6, 6000.0))
                for kwh, kw in grid_points:
                    cases.append({
                        "kind": "monthly", "config": config_name, "rid": rid,
                        "kwh": kwh, "kw": kw,
                        "options": {"sector": sector, "as_of": as_of},
                        "documents": ("usage_levels", "block_periods", "percentage_riders", "subsidies"),
                        "label": f"grid|elec|{record.get('utility_name')}|{record.get('tariff_code')}|{kwh}/{kw}",
                    })
    return records, cases


# ---------------------------------------------------------------------------------------------------------------------
# Headless Chromium (Playwright) runner: loads only site/js/calc-engine.js with all network aborted
# ---------------------------------------------------------------------------------------------------------------------

_JS_HARNESS = r"""
(() => {
  const eng = window.CanadaUtilityCalcEngine;
  const raw = eng.internals;
  const buf = new ArrayBuffer(8);
  const f64 = new Float64Array(buf);
  const u64 = new BigUint64Array(buf);

  function floatHex(v) {
    if (Number.isNaN(v)) return "nan";
    if (!Number.isFinite(v)) return v < 0 ? "-inf" : "inf";
    f64[0] = v;
    const bits = u64[0];
    const sign = (bits >> 63n) ? "-" : "";
    const exp = Number((bits >> 52n) & 0x7ffn);
    const frac = bits & ((1n << 52n) - 1n);
    if (exp === 0 && frac === 0n) return sign + "0x0.0p+0";
    const hex = frac.toString(16).padStart(13, "0");
    if (exp === 0) return `${sign}0x0.${hex}p-1022`;
    const p = exp - 1023;
    return `${sign}0x1.${hex}p${p >= 0 ? "+" : ""}${p}`;
  }

  function quote(text) {
    let out = '"';
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      if (code >= 0x20 && code <= 0x7e && code !== 0x22 && code !== 0x5c) out += text[i];
      else out += "\\u" + code.toString(16).padStart(4, "0");
    }
    return out + '"';
  }

  function canonical(value) {
    if (value === null || value === undefined) return "null";
    if (value === true) return "true";
    if (value === false) return "false";
    if (typeof value === "number") return '"#' + floatHex(value) + '"';
    if (eng.isBilingualText(value)) {
      return "[" + quote("$enfr") + "," + quote(String(value.en)) + "," + canonical(value.fr) + "]";
    }
    if (typeof value === "string") return quote(value);
    if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
    if (typeof value === "object") {
      const entries = Object.keys(value)
        .filter(k => value[k] !== undefined)
        .map(k => [quote(String(k)), k])
        .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
      return "{" + entries.map(([q, k]) => q + ":" + canonical(value[k])).join(",") + "}";
    }
    throw new TypeError("no canonical text for " + typeof value);
  }

  let state = { records: [], docs: {}, configs: {} };

  window.__parityInit = (payload) => {
    const configs = {};
    for (const [name, doc] of Object.entries(payload.docs)) {
      configs[name] = eng.prepareConfig(doc);
    }
    state = { records: payload.records, docs: payload.docs, configs };
    return state.records.length;
  };

  window.__parityRunBatch = (cases) => cases.map(c => {
    const record = state.records[c.rid];
    try {
      let res;
      if (c.kind === "level") {
        res = raw.priceRecordAtLevelRaw(record, {
          model: c.model, level: c.level, volume: c.volume,
          config: state.configs[c.config], as_of: c.as_of,
          rule_id: c.rule_id, rule_levels: c.rule_levels, estimate_price: c.estimate_price,
        });
      } else {
        const opts = Object.assign({}, c.options);
        for (const name of (c.documents || [])) opts[name] = state.docs[c.config][name];
        res = raw.recordMonthlyCostRaw(record, c.kwh, c.kw, opts);
      }
      return { ok: true, canonical: canonical(res) };
    } catch (err) {
      return { ok: false, canonical: canonical("ERROR"), error: err && err.message ? err.message : String(err) };
    }
  });
})();
"""


def _open_engine_page(playwright_browser: Any, engine_path: Path = ENGINE_PATH):
    context = playwright_browser.new_context()
    context.route("**/*", lambda route: route.abort())
    page = context.new_page()
    page.set_content("<!doctype html><html><head><meta charset='utf-8'></head><body></body></html>")
    page.add_script_tag(path=str(engine_path))
    page.add_script_tag(content=_JS_HARNESS)
    return context, page


def _first_diff(a: str, b: str, window: int = 120) -> str:
    limit = min(len(a), len(b))
    pos = next((i for i in range(limit) if a[i] != b[i]), limit)
    lo = max(0, pos - 40)
    return f"at char {pos}:\n  py: {a[lo:pos + window]}\n  js: {b[lo:pos + window]}"


def run_parity(records: list[dict], docs_map: dict[str, dict], cases: list[dict], *,
               engine_path: Path = ENGINE_PATH, browser: Any = None, batch_size: int = 300,
               max_mismatches: int = 20) -> dict:
    """Compare Python and browser-JS canonical outputs bit-for-bit across every case."""
    configs = {name: prepared_config(doc) for name, doc in docs_map.items()}
    py_canon = [canonical(python_result(c, records, docs_map, configs)) for c in cases]
    py_digests = [digest(text) for text in py_canon]

    own_pw = None
    own_browser = None
    context = None
    try:
        if browser is None:
            from playwright.sync_api import sync_playwright
            own_pw = sync_playwright().start()
            own_browser = own_pw.chromium.launch()
            browser = own_browser
        context, page = _open_engine_page(browser, engine_path)
        js_records = [engine_record(r) for r in records]
        # Pass payloads as JSON text rather than Playwright Python argument objects: Playwright's CDP serializer
        # turns Python float 0.0 into JavaScript -0, whereas browsers load rates.json and model configs via JSON.parse.
        init_json = json.dumps({"records": js_records, "docs": docs_map}, allow_nan=False)
        page.evaluate("s => window.__parityInit(JSON.parse(s))", init_json)

        js_results = []
        for start in range(0, len(cases), batch_size):
            batch = cases[start:start + batch_size]
            batch_json = json.dumps(batch, allow_nan=False)
            js_results.extend(page.evaluate("s => window.__parityRunBatch(JSON.parse(s))", batch_json))
    finally:
        if context is not None:
            context.close()
        if own_browser is not None:
            own_browser.close()
        if own_pw is not None:
            own_pw.stop()

    mismatches = []
    ok_cases = 0
    error_cases = 0
    for idx, (case, py_text, py_dig, js_item) in enumerate(zip(cases, py_canon, py_digests, js_results)):
        js_text = js_item["canonical"]
        if py_text == canonical(ERROR):
            error_cases += 1
        elif '"status":"ok"' in py_text:
            ok_cases += 1
        if digest(js_text) != py_dig or js_text != py_text:
            if len(mismatches) < max_mismatches:
                mismatches.append({
                    "index": idx, "label": case.get("label"),
                    "js_error": js_item.get("error"),
                    "diff": _first_diff(py_text, js_text),
                })
    total_mismatches = sum(1 for py_t, js_i in zip(py_canon, js_results) if py_t != js_i["canonical"])
    return {
        "cases": len(cases), "records": len(records),
        "matched": len(cases) - total_mismatches,
        "mismatches": total_mismatches,
        "ok_cases": ok_cases, "error_cases": error_cases,
        "sample_mismatches": mismatches,
    }


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description="Verify bit-for-bit parity between site/js/calc-engine.js and Python.")
    parser.add_argument("--rates", type=Path, default=RATES_PATH, help="rates JSON export or fixture")
    parser.add_argument("--models-dir", type=Path, default=MODELS_DIR, help="data/models folder")
    parser.add_argument("--as-of", default=date.today().isoformat(), help="effective date YYYY-MM-DD")
    parser.add_argument("--no-grid", action="store_true", help="skip off-level usage grid cases")
    parser.add_argument("--max-mismatches", type=int, default=10, help="number of mismatches to print")
    args = parser.parse_args(argv)

    docs = load_documents(args.models_dir)
    rates = json.loads(args.rates.read_text(encoding="utf-8"))
    records, cases = build_cases(rates, docs, as_of=args.as_of, include_grid=not args.no_grid)
    report = run_parity(records, {"default": docs}, cases, max_mismatches=args.max_mismatches)
    print(f"Parity ({args.rates.name}, as_of={args.as_of}): {report['matched']}/{report['cases']} matched "
          f"({report['records']} records, {report['ok_cases']} status=ok, {report['error_cases']} error, "
          f"{report['mismatches']} mismatches)")
    for item in report["sample_mismatches"]:
        print(f"\nMISMATCH [{item['index']}] {item['label']}"
              + (f" (js_error={item['js_error']})" if item.get("js_error") else ""))
        print(item["diff"])
    return 0 if report["mismatches"] == 0 else 1


if __name__ == "__main__":
    sys.exit(main())