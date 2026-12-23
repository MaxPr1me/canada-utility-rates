"""Build ``site/data/calculator_config.json`` for the browser Cost Calculator (owner decisions 182-184).

Bundles the reviewed ``data/models/`` documents that ``site/js/calc-engine.js`` needs (usage levels, taxes,
block periods, percentage riders, subsidies) together with per-tariff UI metadata (required inputs, opt-in
assumption eligibility, reviewed service-variant options, Alberta wires + Rate of Last Resort pairings,
reviewed usage/demand bounds) and Python golden self-check digests per live tariff.

Before pricing a user's inputs on any tariff, the browser engine runs the tariff's golden point through
``window.CanadaUtilityCalcEngine`` and checks its status and IEEE-754 ``float.hex`` totals against Python's
golden values; any mismatch fails closed so an out-of-sync browser engine can never show an unverified total.

Usage:
    python -m pipeline.export_calculator --dry-run
    python -m pipeline.export_calculator --build --output site/data/calculator_config.json
"""
from __future__ import annotations

import argparse
import json
import os
import re
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any, Iterable, Optional

from pipeline import representative_models as rm

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_RATES = ROOT / "site" / "data" / "rates.json"
DEFAULT_OUTPUT = ROOT / "site" / "data" / "calculator_config.json"
DEMAND_INTERVALS_PATH = ROOT / "data" / "models" / "demand_intervals.json"

DAILY_UNITS = {"$/day", "$/customer/day", "$/meter/day", "$/site/day", "$/service/day",
               "$/kw/day", "$/kva/day", "c/day", "¢/day", "cents/day"}
DAILY_TIER_UNITS = {"kwh/day", "kwh per day", "m3/day", "m³/day", "m3 per day", "m³ per day",
                    "gj/day", "gj per day"}
KVA_UNIT_RE = re.compile(r"\bkva\b", re.IGNORECASE)
KW_UNIT_RE = re.compile(r"\bkw\b(?!h)", re.IGNORECASE)

# Reviewed province/territory IANA timezones and standard UTC offsets in seconds (interval contract D7, decision 185).
# Saskatchewan (America/Regina) and Yukon (America/Whitehorse, permanent MST since 2020) observe no DST;
# Newfoundland & Labrador (America/St_Johns) uses the half-hour UTC-3:30 (-12600 s) standard offset.
PROVINCE_TIMEZONES: dict[str, dict[str, Any]] = {
    "BC": {"iana": "America/Vancouver", "std_offset_s": -28800, "observes_dst": True},
    "AB": {"iana": "America/Edmonton", "std_offset_s": -25200, "observes_dst": True},
    "SK": {"iana": "America/Regina", "std_offset_s": -21600, "observes_dst": False},
    "MB": {"iana": "America/Winnipeg", "std_offset_s": -21600, "observes_dst": True},
    "ON": {"iana": "America/Toronto", "std_offset_s": -18000, "observes_dst": True},
    "QC": {"iana": "America/Toronto", "std_offset_s": -18000, "observes_dst": True},
    "NB": {"iana": "America/Moncton", "std_offset_s": -14400, "observes_dst": True},
    "NS": {"iana": "America/Halifax", "std_offset_s": -14400, "observes_dst": True},
    "PE": {"iana": "America/Halifax", "std_offset_s": -14400, "observes_dst": True},
    "NL": {"iana": "America/St_Johns", "std_offset_s": -12600, "observes_dst": True},
    "YT": {"iana": "America/Whitehorse", "std_offset_s": -25200, "observes_dst": False},
    "NT": {"iana": "America/Yellowknife", "std_offset_s": -25200, "observes_dst": True},
    "NU": {"iana": "America/Iqaluit", "std_offset_s": -18000, "observes_dst": True},
}


def _norm_unit(value: Any) -> str:
    return re.sub(r"\s+", " ", str(value or "").strip().lower())


def _hex_or_none(value: Any) -> Optional[str]:
    if value is None:
        return None
    return float(value).hex()


def load_demand_intervals(path: Path = DEMAND_INTERVALS_PATH) -> dict[str, Any]:
    """Read the reviewed per-tariff demand-interval list (owner decision 187)."""
    with open(path, encoding="utf-8") as fh:
        return json.load(fh)


def demand_interval_for_record(record: dict, demand_intervals: dict[str, Any]) -> Optional[dict[str, Any]]:
    """Return the first reviewed demand-interval entry matching an electricity demand tariff, or None."""
    province = record.get("province")
    utility = record.get("utility_name")
    code = str(record.get("tariff_code") or "")
    name = str(record.get("name") or "")
    for entry in demand_intervals.get("entries") or []:
        if not isinstance(entry, dict):
            continue
        if entry.get("province") is not None and entry.get("province") != province:
            continue
        if entry.get("utility") is not None and entry.get("utility") != utility:
            continue
        match = entry.get("match") or {}
        if "tariff_code_regex" in match and not re.fullmatch(match["tariff_code_regex"], code):
            continue
        if "name_regex" in match and not re.fullmatch(match["name_regex"], name):
            continue
        return {
            "id": entry["id"],
            "interval_minutes": int(entry["interval_minutes"]),
            "window_type": entry["window_type"],
            "basis": entry["basis"],
            "label_en": entry["label_en"],
            "label_fr": entry["label_fr"],
        }
    return None


def _load_documents() -> dict[str, Any]:
    return {
        "usage_levels": rm.load_usage_levels(),
        "taxes": rm.load_taxes(),
        "block_periods": rm.load_block_periods(),
        "percentage_riders": rm.load_percentage_riders(),
        "subsidies": rm.load_subsidies(),
    }


def _record_sector_and_structure(record: dict, crosswalk: dict) -> tuple[str, str, Optional[str]]:
    outcome = rm.match_record(record, crosswalk)
    keys = rm.model_keys(outcome)
    if keys:
        _, _, sector, structure, band = keys[0]
        level_sector = band if sector == "commercial" and band else sector
        return level_sector, str(structure or record.get("rate_structure") or "flat"), outcome.get("rule_id")
    cls = str(record.get("customer_class") or "").lower()
    if cls == "residential":
        sector = "residential"
    elif cls == "industrial":
        sector = "commercial_large"
    else:
        sector = "commercial_small"
    return sector, str(record.get("rate_structure") or "flat"), outcome.get("rule_id")


def _active_components(record: dict, as_of_date: date) -> list[dict]:
    out = []
    for comp in record.get("components") or []:
        if not isinstance(comp, dict):
            continue
        reason = rm.component_exclusion(comp, as_of_date)
        if reason in ("expired", "future", "not_a_rate"):
            continue
        out.append(comp)
    return out


def _detect_input_flags(record: dict, as_of_date: date, usage_levels: dict,
                        sector: str, structure: str, volume_unit: str) -> dict[str, Any]:
    active = _active_components(record, as_of_date)
    has_daily = False
    needs_kw = False
    needs_kva = False
    has_seasonal = False
    tou_periods: list[str] = []

    for comp in active:
        reason = rm.component_exclusion(comp, as_of_date)
        unit = _norm_unit(comp.get("charge_unit"))
        tier_unit = _norm_unit(comp.get("tier_unit"))
        if reason is None:
            if unit in DAILY_UNITS or "/day" in unit or "per day" in unit or tier_unit in DAILY_TIER_UNITS:
                has_daily = True
            if KVA_UNIT_RE.search(unit) or KVA_UNIT_RE.search(tier_unit):
                needs_kva = True
                needs_kw = True
            elif KW_UNIT_RE.search(unit) or KW_UNIT_RE.search(tier_unit) or comp.get("component_type") == "demand":
                if comp.get("charge_value") is not None:
                    needs_kw = True
            if comp.get("season") or comp.get("season_months"):
                has_seasonal = True
            period = comp.get("tou_period")
            if isinstance(period, str) and period.strip():
                p = period.strip().lower()
                if p not in tou_periods:
                    tou_periods.append(p)

    # Also require kW when the tariff's reviewed demand bounds exist for an electricity tariff.
    if record.get("utility_type") == "electricity" and (
        record.get("demand_min_kw") is not None or record.get("demand_max_kw") is not None
    ):
        needs_kw = True

    # Check if Ontario's reviewed dated TOU share set applies to this tariff (owner decision 184).
    shares_id, shares_entry = rm.find_tou_shares(
        usage_levels, record.get("province"), record.get("utility_type"), structure, sector, as_of_date
    )
    ontario_tou_eligible = False
    if (
        shares_id is not None
        and isinstance(shares_entry, dict)
        and record.get("province") == "ON"
        and tou_periods
    ):
        share_keys = {str(k).strip().lower() for k in (shares_entry.get("shares") or {}).keys()}
        if set(tou_periods).issubset(share_keys):
            ontario_tou_eligible = True

    return {
        "has_daily_charges": has_daily,
        "needs_kw": needs_kw,
        "needs_kva": needs_kva,
        "has_seasonal": has_seasonal,
        "tou_periods": tou_periods,
        "ontario_tou_eligible": ontario_tou_eligible,
        "ontario_tou_shares_id": shares_id if ontario_tou_eligible else None,
        "volume_unit": volume_unit,
    }


def _variant_options_for_record(record: dict, usage_levels: dict, sector: str) -> list[dict[str, str]]:
    """Reviewed fixed-charge variant choices (from usage_levels.fixed_charge_variants) applicable to this tariff."""
    fuel = record.get("utility_type")
    province = record.get("province")
    rules = rm.fixed_charge_variant_rules(usage_levels, fuel, sector, province)
    if not rules:
        return []
    comp_names = [str(c.get("component_name") or "") for c in record.get("components") or []
                  if c.get("component_type") == "fixed" and c.get("charge_value") is not None]
    if len(comp_names) < 2:
        return []

    options: list[dict[str, str]] = []
    seen_levels: set[str] = set()
    for rule in rules:
        if rule.get("utility") not in (None, record.get("utility_name")):
            continue
        match = rule.get("match") or {}
        if "tariff_code" in match and match["tariff_code"] != record.get("tariff_code"):
            continue
        if rm._variant_rule_kind(rule) != "levels":
            continue
        pattern = match.get("name_regex")
        if not pattern:
            continue
        matched_names = [name for name in comp_names if re.fullmatch(pattern, name)]
        if len(matched_names) != 1:
            continue
        levels = rule.get("levels") or []
        if not levels:
            continue
        lvl = str(levels[0])
        if lvl in seen_levels:
            continue
        seen_levels.add(lvl)
        options.append({
            "level": lvl,
            "rule_id": str(rule.get("id") or ""),
            "component": matched_names[0],
            "reference": str(rule.get("reference") or matched_names[0]),
            "reference_fr": str(rule.get("reference_fr") or rule.get("reference") or matched_names[0]),
        })
    return options


def _has_annual_volume_variant(record: dict, usage_levels: dict, sector: str) -> bool:
    rules = rm.fixed_charge_variant_rules(usage_levels, record.get("utility_type"), sector, record.get("province"))
    for rule in rules:
        if rule.get("utility") not in (None, record.get("utility_name")):
            continue
        match = rule.get("match") or {}
        if "tariff_code" in match and match["tariff_code"] != record.get("tariff_code"):
            continue
        if rm._variant_rule_kind(rule) == "annual_volume_band":
            return True
    return False


def _pick_golden_point(record: dict, sector: str, volume_unit: str, needs_kw: bool) -> tuple[float, Optional[float]]:
    if record.get("utility_type") == "gas":
        if volume_unit == "GJ":
            qty = 8.0 if sector == "residential" else (30.0 if sector == "commercial_small" else 200.0)
        else:
            qty = 200.0 if sector == "residential" else (1000.0 if sector == "commercial_small" else 5000.0)
        return qty, None

    if sector == "residential":
        return 1000.0, (10.0 if needs_kw else None)
    if sector == "commercial_small":
        return 2000.0, (14.0 if needs_kw else None)
    if sector == "commercial_medium":
        return 25000.0, 100.0
    if sector == "commercial_large":
        return 250000.0, 1000.0
    if sector == "commercial_xlarge":
        return 2570500.0, 5000.0
    return 10000.0, (40.0 if needs_kw else None)


def _compute_golden(record: dict, docs: dict, as_of: str, sector: str, structure: str,
                    volume_unit: str, flags: dict[str, Any],
                    variant_options: list[dict[str, str]], has_vol_variant: bool) -> dict[str, Any]:
    kwh, kw = _pick_golden_point(record, sector, volume_unit, flags["needs_kw"])
    level = variant_options[0]["level"] if variant_options else ("g1" if has_vol_variant else None)
    as_of_date = rm._as_of(as_of)
    usage_levels = docs["usage_levels"]
    tou_override: Optional[dict[str, float]] = None

    # For non-Ontario TOU tariffs without a reviewed tou_shares entry, test parity with an equal split so
    # even manual-only TOU tariffs get a real status=="ok" golden self-check in the browser.
    if flags["tou_periods"] and not flags["ontario_tou_eligible"]:
        shares_id, _ = rm.find_tou_shares(
            usage_levels, record.get("province"), record.get("utility_type"), structure, sector, as_of_date
        )
        if shares_id is None:
            n = len(flags["tou_periods"])
            tou_override = {p: 1.0 / n for p in flags["tou_periods"]}
            usage_levels = {
                **usage_levels,
                "tou_shares": {
                    "calculator_golden_tou": {
                        "applies_to": {
                            "province": record.get("province"),
                            "fuel": record.get("utility_type"),
                            "structure": [structure],
                            "sectors": [sector],
                        },
                        "shares": tou_override,
                    }
                },
            }

    res = rm.record_monthly_cost(
        record, kwh, kw, sector=sector, structure=structure,
        usage_levels=usage_levels, as_of=as_of_date,
        block_periods=docs["block_periods"], level=level,
        percentage_riders=docs["percentage_riders"], subsidies=docs["subsidies"],
    )
    with_tax_hex: Optional[str] = None
    if res["status"] == "ok":
        applied, _ = rm.tax_lines(
            docs["taxes"], record.get("province"), record.get("utility_type"),
            sector, None if record.get("utility_type") == "gas" else kwh, kw, as_of_date,
        )
        with_tax, _ = rm.apply_tax_lines(res["cost"], res["energy_charge_subtotal"], applied)
        with_tax_hex = _hex_or_none(with_tax)

    return {
        "kwh": kwh,
        "kw": kw,
        "sector": sector,
        "structure": structure,
        "level": level,
        "tou_shares": tou_override,
        "status": res["status"],
        "cost_hex": _hex_or_none(res.get("cost")),
        "energy_subtotal_hex": _hex_or_none(res.get("energy_charge_subtotal")),
        "with_tax_hex": with_tax_hex,
        "reason_count": len(res.get("reasons") or []),
    }


def _pair_links_for_live(live: list[dict], crosswalk: dict) -> dict[str, dict[str, Any]]:
    """Map Alberta wires record id -> its reviewed Rate of Last Resort pairing (from crosswalk pairs)."""
    cfg = rm.pair_config(crosswalk)
    by_code = {(r.get("utility_name"), r.get("tariff_code")): r for r in live}
    links: dict[str, dict[str, Any]] = {}
    for unit in cfg.get("units") or []:
        if not isinstance(unit, dict) or not unit.get("wires") or not unit.get("retail"):
            continue
        classes = {cls.get("wires_code"): cls for cls in unit.get("classes") or [] if isinstance(cls, dict)}
        for rec in live:
            if rec.get("utility_name") != unit["wires"]:
                continue
            cls = classes.get(rec.get("tariff_code"))
            if not cls or not cls.get("retail_code"):
                continue
            retail = by_code.get((unit["retail"], cls["retail_code"]))
            if retail is None:
                continue
            links[str(rec.get("id"))] = {
                "unit_label": unit.get("label"),
                "retail_record_id": retail.get("id"),
                "retail_utility": retail.get("utility_name"),
                "retail_tariff_code": retail.get("tariff_code"),
                "retail_name": retail.get("name"),
                "below_annual_kwh": cfg.get("retail_below_annual_kwh"),
            }
    return links


def build_calculator_config(tariffs: Iterable[dict], *, as_of: Optional[str] = None,
                            crosswalk: Optional[dict] = None,
                            documents: Optional[dict[str, Any]] = None,
                            demand_intervals: Optional[dict[str, Any]] = None) -> dict[str, Any]:
    """Build the complete ``calculator_config.json`` document for all current live tariffs."""
    as_of_str = as_of or date.today().isoformat()
    as_of_date = rm._as_of(as_of_str)
    cw = crosswalk if crosswalk is not None else rm.load_crosswalk()
    docs = documents if documents is not None else _load_documents()
    intervals_doc = demand_intervals if demand_intervals is not None else load_demand_intervals()

    raw_live = [r for r in rm.latest_live_records(tariffs) if r.get("utility_type") in rm.MODEL_FUELS]
    prepared_live = [rm.label_interim(rm.apply_usage_bounds(r, cw), cw) for r in raw_live]
    pair_links = _pair_links_for_live(prepared_live, cw)

    # Extract Ontario's in-force dated TOU share metadata for the opt-in assumption label (decision 184).
    on_tou_id, on_tou_entry = rm.find_tou_shares(
        docs["usage_levels"], "ON", "electricity", "tou", "residential", as_of_date
    )
    assumptions = {
        "average_month_days": float(docs["usage_levels"].get("days_per_month") or rm.DEFAULT_DAYS_PER_MONTH),
        "power_factor": float(docs["usage_levels"].get("power_factor_for_kva") or rm.DEFAULT_POWER_FACTOR),
        "ontario_tou": {
            "id": on_tou_id,
            "shares": (on_tou_entry or {}).get("shares") if isinstance(on_tou_entry, dict) else None,
            "effective_date": (on_tou_entry or {}).get("effective_date") if isinstance(on_tou_entry, dict) else None,
            "end_date": (on_tou_entry or {}).get("end_date") if isinstance(on_tou_entry, dict) else None,
            "source_url": ((on_tou_entry or {}).get("sources") or [{}])[0].get("url")
            if isinstance(on_tou_entry, dict) and (on_tou_entry or {}).get("sources") else None,
        },
    }

    records_meta: dict[str, dict[str, Any]] = {}
    computable_count = 0
    for rec in prepared_live:
        rid = str(rec.get("id"))
        sector, structure, rule_id = _record_sector_and_structure(rec, cw)
        volume_unit = (rm.gas_volume_unit([rec]) or "none") if rec.get("utility_type") == "gas" else "kwh"
        flags = _detect_input_flags(rec, as_of_date, docs["usage_levels"], sector, structure, volume_unit)
        variant_options = _variant_options_for_record(rec, docs["usage_levels"], sector)
        has_vol_variant = _has_annual_volume_variant(rec, docs["usage_levels"], sector)
        golden = _compute_golden(
            rec, docs, as_of_str, sector, structure, volume_unit, flags, variant_options, has_vol_variant
        )
        if golden["status"] == "ok":
            computable_count += 1

        problem = rec.get("demand_bounds_problem")
        bounds = {
            "demand_min_kw": rec.get("demand_min_kw"),
            "demand_max_kw": rec.get("demand_max_kw"),
            "usage_min": rec.get("usage_min"),
            "usage_max": rec.get("usage_max"),
            "usage_unit": rec.get("usage_unit"),
            "demand_bounds_problem": str(problem) if problem is not None else None,
            "demand_bounds_problem_fr": rm.french_of(problem) if problem is not None else None,
        }
        entry: dict[str, Any] = {
            "sector": sector,
            "structure": structure,
            "rule_id": rule_id,
            "interim": bool(rec.get("interim")),
            "bounds": bounds,
            "has_annual_volume_variant": has_vol_variant,
            "variant_options": variant_options,
            "golden": golden,
            **flags,
        }
        if rec.get("utility_type") == "electricity" and flags["needs_kw"]:
            di = demand_interval_for_record(rec, intervals_doc)
            if di is None:
                raise ValueError(
                    f"No reviewed demand_intervals.json entry for {rec.get('province')} "
                    f"{rec.get('utility_name')} ({rec.get('tariff_code') or rec.get('name')})"
                )
            entry["demand_interval"] = di
        if rid in pair_links:
            entry["pair_rolr"] = pair_links[rid]
        records_meta[rid] = entry

    return {
        "version": 1,
        "kind": "calculator_config",
        "method_version": rm.METHOD_VERSION,
        "as_of": as_of_str,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "summary": {
            "total_live_tariffs": len(records_meta),
            "golden_computable": computable_count,
            "golden_not_computable": len(records_meta) - computable_count,
            "alberta_pairable_wires": len(pair_links),
        },
        "timezones": PROVINCE_TIMEZONES,
        "assumptions": assumptions,
        "documents": docs,
        "records": records_meta,
    }


def write_calculator_config(out_path: Path = DEFAULT_OUTPUT, *, rates: Optional[Iterable[dict]] = None,
                            rates_path: Path = DEFAULT_RATES, as_of: Optional[str] = None) -> dict[str, Any]:
    """Build and atomically write ``calculator_config.json`` with LF line endings."""
    if rates is None:
        rates = rm.load_rates(rates_path)
    doc = build_calculator_config(rates, as_of=as_of)
    out_path = Path(out_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = out_path.with_name(out_path.name + ".tmp")
    text = json.dumps(doc, separators=(",", ":"), ensure_ascii=False, allow_nan=False)
    try:
        tmp_path.write_text(text + "\n", encoding="utf-8", newline="\n")
        os.replace(tmp_path, out_path)
    except Exception:
        tmp_path.unlink(missing_ok=True)
        raise
    return doc


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build", action="store_true", help="write calculator_config.json")
    parser.add_argument("--dry-run", action="store_true", help="build and report summary without writing")
    parser.add_argument("--rates", type=Path, default=DEFAULT_RATES, help="path to rates.json")
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT, help="output path for --build")
    parser.add_argument("--as-of", default=None, help="as-of date YYYY-MM-DD (default: today)")
    args = parser.parse_args(argv)

    if args.dry_run or not args.build:
        doc = build_calculator_config(rm.load_rates(args.rates), as_of=args.as_of)
        s = doc["summary"]
        size_kb = len(json.dumps(doc, separators=(",", ":"), ensure_ascii=False).encode("utf-8")) / 1024
        print(
            f"Calculator config dry run (as_of={doc['as_of']}): "
            f"{s['total_live_tariffs']} live tariffs "
            f"({s['golden_computable']} golden-computable, {s['golden_not_computable']} not computable, "
            f"{s['alberta_pairable_wires']} Alberta wires+RoLR pairable), {size_kb:.1f} KiB"
        )
        return 0

    doc = write_calculator_config(args.output, rates_path=args.rates, as_of=args.as_of)
    s = doc["summary"]
    print(
        f"Wrote {args.output} ({s['total_live_tariffs']} live tariffs, "
        f"{s['golden_computable']} golden-computable, {s['alberta_pairable_wires']} Alberta pairable)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
