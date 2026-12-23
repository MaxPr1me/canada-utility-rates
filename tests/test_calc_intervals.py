"""Offline tests for Calculator interval file uploads (owner decisions 185-189; contract D1-D17, T1-T17).

All inputs are 100% synthetic (zero real customer data). Tests both the core module
``site/js/calc-intervals.js`` (unit contract T1-T16) and the full browser Web Worker + Calculator UI
integration (``site/js/calc-intervals-worker.js`` + ``site/js/calculator.js``, T17 privacy/CSP).
"""
from __future__ import annotations

import copy
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest
from playwright.sync_api import expect

from pipeline.export_calculator import build_calculator_config
from tests.test_across_canada import model_template  # noqa: F401
from tests.test_rate_history_site import ALL_FILES, RATES, browser, new_page  # noqa: F401

ROOT = Path(__file__).resolve().parents[1]
INTERVALS_JS = ROOT / "site" / "js" / "calc-intervals.js"
AS_OF = "2026-11-23"


def _make_gb_xml(readings, *, uom=72, pom=0, iv_len=3600, flow=1, accum=4, tz_offset=-18000,
                 extra_streams=(), service_kind=0, include_ltp=True, doctype=False, include_cust=False):
    """Build a synthetic NAESB ESPI Atom feed matching §4.1."""
    head = '<!DOCTYPE feed SYSTEM "http://example.invalid/x.dtd">\n' if doctype else ""
    cust = "<entry><content><cust:Customer xmlns:cust='http://naesb.org/espi/customer'/></content></entry>" if include_cust else ""
    ltp = (
        f'<entry><id>urn:uuid:ltp-1</id>'
        f'<link rel="self" href="https://example.invalid/r/LTP/1" type="espi-entry/LocalTimeParameters"/>'
        f'<content><espi:LocalTimeParameters><espi:dstEndRule>B40E2000</espi:dstEndRule>'
        f'<espi:dstOffset>3600</espi:dstOffset><espi:dstStartRule>360E2000</espi:dstStartRule>'
        f'<espi:tzOffset>{tz_offset}</espi:tzOffset></espi:LocalTimeParameters></content></entry>'
        if include_ltp else ""
    )
    ltp_link = '<link rel="related" href="https://example.invalid/r/LTP/1" type="espi-entry/LocalTimeParameters"/>' if include_ltp else ""

    def _stream_xml(idx, s_readings, s_uom, s_pom, s_iv, s_flow, s_accum):
        ir_xml = []
        for item in s_readings:
            start, dur, val = item[0], item[1], item[2]
            qual = item[3] if len(item) > 3 else None
            q_xml = f"<espi:ReadingQuality><espi:quality>{qual}</espi:quality></espi:ReadingQuality>" if qual is not None else ""
            v_xml = "<espi:value/>" if val is None else f"<espi:value>{val}</espi:value>"
            ir_xml.append(
                f"<espi:IntervalReading>{q_xml}"
                f"<espi:timePeriod><espi:duration>{dur}</espi:duration><espi:start>{start}</espi:start></espi:timePeriod>"
                f"{v_xml}</espi:IntervalReading>"
            )
        return (
            f'<entry><id>urn:uuid:rt-{idx}</id>'
            f'<link rel="self" href="https://example.invalid/r/RT/{idx}" type="espi-entry/ReadingType"/>'
            f'<content><espi:ReadingType><espi:accumulationBehaviour>{s_accum}</espi:accumulationBehaviour>'
            f'<espi:commodity>1</espi:commodity><espi:flowDirection>{s_flow}</espi:flowDirection>'
            f'<espi:intervalLength>{s_iv}</espi:intervalLength><espi:kind>12</espi:kind>'
            f'<espi:powerOfTenMultiplier>{s_pom}</espi:powerOfTenMultiplier><espi:uom>{s_uom}</espi:uom>'
            f'</espi:ReadingType></content></entry>'
            f'<entry><id>urn:uuid:mr-{idx}</id>'
            f'<link rel="self" href="https://example.invalid/r/UP/1/MR/{idx}" type="espi-entry/MeterReading"/>'
            f'<link rel="up" href="https://example.invalid/r/UP/1/MR" type="espi-feed/MeterReading"/>'
            f'<link rel="related" href="https://example.invalid/r/RT/{idx}" type="espi-entry/ReadingType"/>'
            f'<link rel="related" href="https://example.invalid/r/UP/1/MR/{idx}/IB" type="espi-feed/IntervalBlock"/>'
            f'<content><espi:MeterReading/></content></entry>'
            f'<entry><id>urn:uuid:ib-{idx}</id>'
            f'<link rel="self" href="https://example.invalid/r/UP/1/MR/{idx}/IB/1" type="espi-entry/IntervalBlock"/>'
            f'<link rel="up" href="https://example.invalid/r/UP/1/MR/{idx}/IB" type="espi-feed/IntervalBlock"/>'
            f'<content><espi:IntervalBlock>{"".join(ir_xml)}</espi:IntervalBlock></content></entry>'
        )

    streams = [_stream_xml(1, readings, uom, pom, iv_len, flow, accum)]
    for k, ex in enumerate(extra_streams, 2):
        streams.append(_stream_xml(
            k, ex.get("readings", readings), ex.get("uom", 72), ex.get("pom", 0),
            ex.get("iv_len", 3600), ex.get("flow", 1), ex.get("accum", 4),
        ))

    return (
        f'<?xml version="1.0" encoding="UTF-8"?>\n{head}'
        f'<?xml-stylesheet type="text/xsl" href="https://evil.invalid/style.xsl"?>\n'
        f'<feed xmlns="http://www.w3.org/2005/Atom" xmlns:espi="http://naesb.org/espi">'
        f'{cust}{ltp}'
        f'<entry><id>urn:uuid:up-1</id>'
        f'<link rel="self" href="https://example.invalid/r/UP/1" type="espi-entry/UsagePoint"/>'
        f'<link rel="related" href="https://example.invalid/r/UP/1/MR" type="espi-feed/MeterReading"/>'
        f'{ltp_link}'
        f'<content><espi:UsagePoint><espi:ServiceCategory><espi:kind>{service_kind}</espi:kind></espi:ServiceCategory></espi:UsagePoint></content></entry>'
        f'{"".join(streams)}</feed>'
    )


def _month_readings_utc(start_utc: int, count: int, iv_len: int, val: int, qual=None):
    return [(start_utc + i * iv_len, iv_len, val, qual) for i in range(count)]


def _make_btap_csv(steps=35040, *, include_gas=False, units="J", meter_name="Electricity:Facility",
                   blank_line=None, delete_step=None, val_j=900000.0):
    dp = "11111111-2222-3333-4444-555555555555"
    base = datetime(2006, 1, 1, 0, 0, tzinfo=timezone.utc)
    out = ["Index,Timestep,datapoint_id,Name,KeyValue,Units,Value"]
    for i in range(steps):
        if delete_step is not None and i == delete_step:
            continue
        ts = (base + timedelta(minutes=15 * i)).strftime("%Y-%m-%d %H:%M")
        v = "" if blank_line == i else str(val_j)
        out.append(f'{i},{ts},{dp},{meter_name},"",{units},{v}')
    if include_gas:
        for i in range(steps):
            ts = (base + timedelta(minutes=15 * i)).strftime("%Y-%m-%d %H:%M")
            out.append(f'{i},{ts},{dp},NaturalGas:Facility,"",J,1000000.0')
    return "\n".join(out) + "\n"


def _make_ep_csv(days=365, *, step_min=60, include_feb29=False, col_header="Electricity:Facility [J](Hourly)",
                 design_day=False, begin_zero=False, blank_row=None):
    out = [f"Date/Time,{col_header} "]
    if design_day:
        # 1 design day on Jan 21 before the run period starting Jan 1 (EP-5 / EP-E06)
        for s in range(1, int(1440 / step_min) + 1):
            mins = s * step_min
            hr, mn = divmod(mins, 60)
            out.append(f" 01/21  {hr:02d}:{mn:02d}:00,3600000.0")
    if begin_zero:
        out.append(" 01/01  00:00:00,3600000.0")
        out.append(" 01/01  01:00:00,3600000.0")
        return "\n".join(out) + "\n"

    year = 2028 if include_feb29 else 2027
    d = datetime(year, 1, 1)
    row_idx = 0
    for _ in range(days):
        for s in range(1, int(1440 / step_min) + 1):
            mins = s * step_min
            hr, mn = divmod(mins, 60)
            val = "" if blank_row == row_idx else "3600000.0"
            out.append(f" {d.month:02d}/{d.day:02d}  {hr:02d}:{mn:02d}:00,{val}")
            row_idx += 1
        d += timedelta(days=1)
    return "\n".join(out) + "\n"


@pytest.fixture(scope="module")
def interval_page(browser):  # noqa: F811
    ctx = browser.new_context()
    ctx.route("**/*", lambda route: route.abort())
    page = ctx.new_page()
    page.set_content("<!doctype html><html><body></body></html>")
    page.add_script_tag(path=str(INTERVALS_JS))
    yield page
    ctx.close()


def test_gb_units_zero_vs_blank_quality_and_hygiene(interval_page):
    """Contract T1, T2, T9, GB-1/2/3/9, CM-E03: exact pom scale, 0 vs blank, quality 9 vs 10, DOCTYPE/cust/ZIP."""
    start = int(datetime(2027, 1, 1, 5, 0, tzinfo=timezone.utc).timestamp())
    # T1: 4321 pom 3 -> 4321 kWh; 4321000 pom 0 -> 4321 kWh; 4321000 pom -3 -> 4.321 kWh
    xml_p3 = _make_gb_xml([(start, 3600, 4321)], pom=3)
    xml_p0 = _make_gb_xml([(start, 3600, 4321000)], pom=0)
    xml_pm3 = _make_gb_xml([(start, 3600, 4321000)], pom=-3)
    # T2: real 0 preserved vs blank <value/> -> GB-E10
    xml_zero = _make_gb_xml([(start, 3600, 500), (start + 3600, 3600, 0)], pom=0)
    xml_blank = _make_gb_xml([(start, 3600, 500), (start + 3600, 3600, None)], pom=0)
    # T9: quality 9 accepted & flagged; quality 10 rejected GB-E17
    xml_q9 = _make_gb_xml([(start, 3600, 1000, 9)], pom=0)
    xml_q10 = _make_gb_xml([(start, 3600, 1000, 10)], pom=0)
    # Hygiene: power uom 38 -> GB-E09; DOCTYPE -> GB-E02; cust: -> GB-E03
    xml_power = _make_gb_xml([(start, 3600, 1000)], uom=38)
    xml_dtd = _make_gb_xml([(start, 3600, 1000)], doctype=True)
    xml_cust = _make_gb_xml([(start, 3600, 1000)], include_cust=True)

    res = interval_page.evaluate("""(inputs) => {
      const IV = window.CanadaUtilityCalcIntervals;
      return {
        p3: IV.parseGreenButtonText(inputs.p3).counts.total_kwh,
        p0: IV.parseGreenButtonText(inputs.p0).counts.total_kwh,
        pm3: IV.parseGreenButtonText(inputs.pm3).counts.total_kwh,
        zero: IV.parseGreenButtonText(inputs.zero).counts,
        blank: IV.parseGreenButtonText(inputs.blank).code,
        q9: IV.parseGreenButtonText(inputs.q9).counts,
        q10: IV.parseGreenButtonText(inputs.q10).code,
        power: IV.parseGreenButtonText(inputs.power).code,
        dtd: IV.parseGreenButtonText(inputs.dtd).code,
        cust: IV.parseGreenButtonText(inputs.cust).code,
        zip: IV.checkArchiveMagic(new Uint8Array([0x50, 0x4b, 0x03, 0x04])).code,
        gzip: IV.checkArchiveMagic(new Uint8Array([0x1f, 0x8b, 0x08, 0x00])).code,
      };
    }""", {
        "p3": xml_p3, "p0": xml_p0, "pm3": xml_pm3, "zero": xml_zero, "blank": xml_blank,
        "q9": xml_q9, "q10": xml_q10, "power": xml_power, "dtd": xml_dtd, "cust": xml_cust,
    })

    assert res["p3"] == pytest.approx(4321.0)
    assert res["p0"] == pytest.approx(4321.0)
    assert res["pm3"] == pytest.approx(4.321)
    assert res["zero"]["present"] == 2 and res["zero"]["total_kwh"] == pytest.approx(0.5)
    assert res["blank"] == "GB-E10"
    assert res["q9"]["estimated_share"] == pytest.approx(1.0)
    assert res["q10"] == "GB-E17"
    assert res["power"] == "GB-E09"
    assert res["dtd"] == "GB-E02"
    assert res["cust"] == "GB-E03"
    assert res["zip"] == "CM-E03"
    assert res["gzip"] == "CM-E03"


def test_gb_streams_dst_half_hour_tz_duplicates_and_gaps(interval_page):
    """Contract T3-T7, GB-8/D7: stream selection, 743/721 DST months, fall-back 2x 01:00, NL UTC-3:30, conflicts & gaps."""
    # Toronto March 2027 (743 hourly slots: 2027-03-01 05:00Z .. 2027-04-01 04:00Z)
    mar_start = int(datetime(2027, 3, 1, 5, 0, tzinfo=timezone.utc).timestamp())
    mar_readings = _month_readings_utc(mar_start, 743, 3600, 1000)
    # Toronto Nov 2027 (721 hourly slots: 2027-11-01 04:00Z .. 2027-12-01 05:00Z; fall-back 05:00Z & 06:00Z both 01:00 local)
    nov_start = int(datetime(2027, 11, 1, 4, 0, tzinfo=timezone.utc).timestamp())
    nov_readings = _month_readings_utc(nov_start, 721, 3600, 1000)

    xml_dst = _make_gb_xml(mar_readings + nov_readings, pom=0, iv_len=3600, tz_offset=-18000)
    # T3: forward + net + reverse + daily register -> auto-selects forward & warns export
    xml_mixed = _make_gb_xml(
        mar_readings[:4],
        extra_streams=[
            {"flow": 4, "accum": 4, "iv_len": 3600, "readings": mar_readings[:4]},
            {"flow": 19, "accum": 4, "iv_len": 3600, "readings": mar_readings[:4]},
            {"flow": 1, "accum": 1, "iv_len": 86400, "readings": [(mar_start, 86400, 10000)]},
        ],
    )
    xml_two_fwd = _make_gb_xml(mar_readings[:4], extra_streams=[{"flow": 1, "accum": 4, "iv_len": 3600, "readings": mar_readings[:4]}])
    xml_net_only = _make_gb_xml(mar_readings[:4], flow=4)
    # T6: identical dup collapsed vs conflicting dup makes month incomplete
    xml_dup_ok = _make_gb_xml(mar_readings + [mar_readings[5]])
    xml_conflict = _make_gb_xml(mar_readings + [(mar_readings[5][0], 3600, 2500)])
    # T7: missing 1 hour in March leaves March incomplete while Nov stays complete
    xml_gap = _make_gb_xml(mar_readings[:10] + mar_readings[11:] + nov_readings)
    # Half-hour timezone: Newfoundland UTC-3:30 (-12600 s)
    nl_start = int(datetime(2027, 1, 1, 3, 30, tzinfo=timezone.utc).timestamp())
    xml_nl = _make_gb_xml([(nl_start, 3600, 1000)], tz_offset=-12600)

    res = interval_page.evaluate("""(inputs) => {
      const IV = window.CanadaUtilityCalcIntervals;
      const onTz = { iana: "America/Toronto", std_offset_s: -18000, observes_dst: true };
      const nlTz = { iana: "America/St_Johns", std_offset_s: -12600, observes_dst: true };

      const dstCis = IV.parseGreenButtonText(inputs.dst, { tzInfo: onTz });
      const dstAgg = IV.aggregateMonths(IV.mapScenarioYear(dstCis, "P"), {});

      const mixed = IV.parseGreenButtonText(inputs.mixed, { tzInfo: onTz });
      const twoFwd = IV.parseGreenButtonText(inputs.twoFwd, { tzInfo: onTz });
      const netOnly = IV.parseGreenButtonText(inputs.netOnly, { tzInfo: onTz });

      const dupOkCis = IV.parseGreenButtonText(inputs.dupOk, { tzInfo: onTz });
      const dupOkAgg = IV.aggregateMonths(IV.mapScenarioYear(dupOkCis, "P"), {});

      const confCis = IV.parseGreenButtonText(inputs.conflict, { tzInfo: onTz });
      const confAgg = IV.aggregateMonths(IV.mapScenarioYear(confCis, "P"), {});

      const gapCis = IV.parseGreenButtonText(inputs.gap, { tzInfo: onTz });
      const gapAgg = IV.aggregateMonths(IV.mapScenarioYear(gapCis, "P"), {});

      const nlOk = IV.parseGreenButtonText(inputs.nl, { tzInfo: nlTz });
      const nlBad = IV.parseGreenButtonText(inputs.nl, { tzInfo: onTz });

      return {
        dstMonths: dstAgg.months.map(m => ({ key: m.key, exp: m.expected_slots, complete: m.complete, total: m.total })),
        mixedOk: mixed.ok,
        mixedWarns: mixed.warnings,
        twoFwdCode: twoFwd.code,
        twoFwdChoose: twoFwd.chooseStream,
        netOnlyCode: netOnly.code,
        dupOkComplete: dupOkAgg.months[0].complete,
        dupOkCount: dupOkCis.counts.identical_duplicates,
        confComplete: confAgg.months[0].complete,
        confSlots: confAgg.months[0].conflicted_slots,
        gapMonths: gapAgg.months.map(m => ({ key: m.key, complete: m.complete, missing: m.missing_slots })),
        gapCons: gapAgg.conservation_ok,
        nlOk: nlOk.ok,
        nlBadCode: nlBad.code,
      };
    }""", {
        "dst": xml_dst, "mixed": xml_mixed, "twoFwd": xml_two_fwd, "netOnly": xml_net_only,
        "dupOk": xml_dup_ok, "conflict": xml_conflict, "gap": xml_gap, "nl": xml_nl,
    })

    assert res["dstMonths"] == [
        {"key": "2027-03", "exp": 743, "complete": True, "total": 743.0},
        {"key": "2027-11", "exp": 721, "complete": True, "total": 721.0},
    ]
    assert res["mixedOk"] is True and any("Export" in w for w in res["mixedWarns"])
    assert res["twoFwdCode"] == "GB-E06" and res["twoFwdChoose"] is True
    assert res["netOnlyCode"] == "GB-E05"
    assert res["dupOkComplete"] is True and res["dupOkCount"] == 1
    assert res["confComplete"] is False and res["confSlots"] == 1
    assert res["gapMonths"] == [
        {"key": "2027-03", "complete": False, "missing": 1},
        {"key": "2027-11", "complete": True, "missing": 0},
    ]
    assert res["gapCons"] is True
    assert res["nlOk"] is True and res["nlBadCode"] == "GB-E16"


def test_gb_plausibility_gate_and_demand_peak_decisions(interval_page):
    """Contract T8 & T10, owner decisions 186, 187, 188: GB-E15 + explicit unit declaration, 15/30-min & coarser peaks."""
    jan_start = int(datetime(2027, 1, 1, 5, 0, tzinfo=timezone.utc).timestamp())
    # T8: pom -6, hourly value 900000 -> literal 0.0009 kWh/h = 0.9 W -> GB-E15 unless user declares mWh!
    xml_low = _make_gb_xml(_month_readings_utc(jan_start, 24, 3600, 900000), pom=-6, iv_len=3600)

    # T10: 15-min full January (31*96 = 2976 steps) with 4 steps of 0.1, 0.1, 0.1, 1.7 kWh in hour 0 -> 15m peak 6.8 kW, 30m peak 3.6 kW!
    fifteen = [(jan_start + i * 900, 900, 250) for i in range(31 * 96)]
    fifteen[0] = (jan_start, 900, 100)
    fifteen[1] = (jan_start + 900, 900, 100)
    fifteen[2] = (jan_start + 1800, 900, 100)
    fifteen[3] = (jan_start + 2700, 900, 1700)
    xml_15m = _make_gb_xml(fifteen, pom=0, iv_len=900)

    # Hourly full January (744 steps, value 2000 Wh = 2 kWh/h) vs 15-min tariff -> blocked unless opt-in lower bound!
    xml_60m = _make_gb_xml(_month_readings_utc(jan_start, 744, 3600, 2000), pom=0, iv_len=3600)

    res = interval_page.evaluate("""(inputs) => {
      const IV = window.CanadaUtilityCalcIntervals;
      const onTz = { iana: "America/Toronto", std_offset_s: -18000, observes_dst: true };
      const rej = IV.parseGreenButtonText(inputs.low, { tzInfo: onTz });
      const decl = IV.parseGreenButtonText(inputs.low, { tzInfo: onTz, declaredUnit: "mWh" });

      const c15 = IV.parseGreenButtonText(inputs.m15, { tzInfo: onTz });
      const p15 = IV.aggregateMonths(IV.mapScenarioYear(c15, "P"), { demandIntervalMinutes: 15 });
      const p30 = IV.aggregateMonths(IV.mapScenarioYear(c15, "P"), { demandIntervalMinutes: 30 });

      const c60 = IV.parseGreenButtonText(inputs.m60, { tzInfo: onTz });
      const blocked = IV.aggregateMonths(IV.mapScenarioYear(c60, "P"), { demandIntervalMinutes: 15, allowCoarserLowerBound: false });
      const lower = IV.aggregateMonths(IV.mapScenarioYear(c60, "P"), { demandIntervalMinutes: 15, allowCoarserLowerBound: true });
      return {
        rejCode: rej.code, rejNeedsDecl: rej.needsUnitDeclaration,
        declOk: decl.ok, declKwh: decl.counts.total_kwh, declProv: decl.source.unit_declaration,
        peak15: p15.months[0].peak_kw,
        peak30: p30.months[0].peak_kw,
        blockedMode: blocked.peak_mode, blockedPeak: blocked.months[0].peak_kw,
        lowerMode: lower.peak_mode, lowerPeak: lower.months[0].peak_kw, lowerFlag: lower.months[0].peak_is_lower_bound,
      };
    }""", {"low": xml_low, "m15": xml_15m, "m60": xml_60m})

    assert res["rejCode"] == "GB-E15" and res["rejNeedsDecl"] is True
    assert res["declOk"] is True and res["declKwh"] == pytest.approx(24 * 0.9)
    assert res["declProv"]["declared_unit"] == "mWh" and res["declProv"]["file_pom"] == -6
    assert res["peak15"] == pytest.approx(6.8)
    assert res["peak30"] == pytest.approx(3.6)
    assert res["blockedMode"] == "coarser_blocked" and res["blockedPeak"] is None
    assert res["lowerMode"] == "coarser_lower_bound" and res["lowerPeak"] == pytest.approx(2.0) and res["lowerFlag"] is True


def test_btap_energyplus_and_scenario_year_modes(interval_page):
    """Contract T11-T14: BTAP valid & errors, EnergyPlus 24:00 / segments / leap / errors, Mode P & C."""
    btap_ok = _make_btap_csv(35040, include_gas=True)
    btap_del = _make_btap_csv(35040, delete_step=100)
    btap_blank = _make_btap_csv(35040, blank_line=5)
    btap_kwh = _make_btap_csv(35040, units="kWh")
    btap_short = _make_btap_csv(35039)

    ep_ok = _make_ep_csv(365, step_min=60)
    ep_15m = _make_ep_csv(2, step_min=15, col_header="Electricity:Facility [J](TimeStep)")
    ep_seg = _make_ep_csv(10, step_min=60, design_day=True)
    ep_leap = _make_ep_csv(366, step_min=60, include_feb29=True)
    ep_b0 = _make_ep_csv(1, begin_zero=True)
    ep_cum = _make_ep_csv(2, col_header="Cumulative Electricity:Facility [J](Hourly)")
    ep_blank = _make_ep_csv(2, step_min=15, col_header="Electricity:Facility [J](TimeStep)", blank_row=4)

    res = interval_page.evaluate("""(inputs) => {
      const IV = window.CanadaUtilityCalcIntervals;
      const bOk = IV.parseBtapCsvText(inputs.btapOk, { fuel: "electricity" });
      const bGas = IV.parseBtapCsvText(inputs.btapOk, { fuel: "gas" });
      const bAgg = IV.aggregateMonths(IV.mapScenarioYear(bOk, "P"), { demandIntervalMinutes: 15 });
      const bModeC = IV.mapScenarioYear(bOk, "C", 2023);
      const bModeCBad = IV.mapScenarioYear(bOk, "C", 2027);

      const eOk = IV.parseEnergyPlusCsvText(inputs.epOk, { fuel: "electricity", declaredYear: 2027, noOnsiteGen: true });
      const eNeedGen = IV.parseEnergyPlusCsvText(inputs.epOk, { fuel: "electricity", declaredYear: 2027, noOnsiteGen: false });
      const e15 = IV.parseEnergyPlusCsvText(inputs.ep15m, { fuel: "electricity", declaredYear: 2027, noOnsiteGen: true });
      const eSeg = IV.parseEnergyPlusCsvText(inputs.epSeg, { fuel: "electricity", declaredYear: 2027, noOnsiteGen: true });
      const eLeapBad = IV.parseEnergyPlusCsvText(inputs.epLeap, { fuel: "electricity", declaredYear: 2027, noOnsiteGen: true });
      const eNoLeapBad = IV.parseEnergyPlusCsvText(inputs.epOk, { fuel: "electricity", declaredYear: 2028, noOnsiteGen: true });
      const eB0 = IV.parseEnergyPlusCsvText(inputs.epB0, { fuel: "electricity", declaredYear: 2027, noOnsiteGen: true });
      const eCum = IV.parseEnergyPlusCsvText(inputs.epCum, { fuel: "electricity", declaredYear: 2027, noOnsiteGen: true });
      const eBlank = IV.parseEnergyPlusCsvText(inputs.epBlank, { fuel: "electricity", declaredYear: 2027, noOnsiteGen: true });

      return {
        bOk: bOk.ok, bMonths: bAgg.months.length, bAllComplete: bAgg.months.every(m => m.complete),
        bPeak: bAgg.months[0].peak_kw, bGasOk: bGas.ok, bGasUnit: bGas.unit,
        bModeCOk: bModeC.ok, bModeCBadCode: bModeCBad.code, bModeCEquiv: bModeCBad.equivalentYears,
        bDel: IV.parseBtapCsvText(inputs.btapDel).code,
        bBlank: IV.parseBtapCsvText(inputs.btapBlank).code,
        bKwh: IV.parseBtapCsvText(inputs.btapKwh).code,
        bShort: IV.parseBtapCsvText(inputs.btapShort).code,
        eOk: eOk.ok, eFirst: eOk.source.first_local, eLast: eOk.source.last_local,
        eNeedGenCode: eNeedGen.code,
        e15Ok: e15.ok, e15Delta: e15.delta_s,
        eSegCode: eSeg.code, eSegChoose: eSeg.chooseSegment,
        eLeapBad: eLeapBad.code, eNoLeapBad: eNoLeapBad.code,
        eB0: eB0.code, eCum: eCum.code, eBlank: eBlank.code,
      };
    }""", {
        "btapOk": btap_ok, "btapDel": btap_del, "btapBlank": btap_blank, "btapKwh": btap_kwh, "btapShort": btap_short,
        "epOk": ep_ok, "ep15m": ep_15m, "epSeg": ep_seg, "epLeap": ep_leap, "epB0": ep_b0, "epCum": ep_cum, "epBlank": ep_blank,
    })

    assert res["bOk"] is True and res["bMonths"] == 12 and res["bAllComplete"] is True
    assert res["bPeak"] == pytest.approx(1.0)  # 900,000 J / 3.6e6 = 0.25 kWh per 15-min -> 1.0 kW
    assert res["bGasOk"] is True and res["bGasUnit"] == "GJ"
    assert res["bModeCOk"] is True
    assert res["bModeCBadCode"] == "SY-E03" and 2023 in res["bModeCEquiv"]
    assert res["bDel"] == "BT-E04"
    assert res["bBlank"] == "BT-E05"
    assert res["bKwh"] == "BT-E03"
    assert res["bShort"] == "BT-E06"

    assert res["eOk"] is True and res["eFirst"] == "2027-01-01 00:00:00" and res["eLast"] == "2027-12-31 23:00:00"
    assert res["eNeedGenCode"] == "EP-E03"
    assert res["e15Ok"] is True and res["e15Delta"] == 900
    assert res["eSegCode"] == "EP-E06" and res["eSegChoose"] is True
    assert res["eLeapBad"] == "EP-E09" and res["eNoLeapBad"] == "EP-E09"
    assert res["eB0"] == "EP-E10" and res["eCum"] == "EP-E12" and res["eBlank"] == "EP-E07"


def test_browser_worker_upload_tou_coarser_unit_override_btap_and_privacy(browser, model_template, tmp_path):  # noqa: F811
    """End-to-end Playwright Web Worker upload tests: GB TOU, coarser lower bound (186), unit override (188), BTAP & T17 privacy."""
    cfg = build_calculator_config(RATES, as_of=AS_OF)
    files = {**ALL_FILES, "data/calculator_config.json": copy.deepcopy(cfg)}
    ctx, page, errors = new_page(browser, model_template, width=1280, files=files)
    external_reqs = []
    page.on("request", lambda req: external_reqs.append(req.url) if not req.url.startswith(("http://utility.test/", "blob:")) else None)

    try:
        page.locator('[data-view="calculator"]').click()
        expect(page.locator("#calc-tariff")).to_be_visible()
        page.locator("#calc-mode-interval").click()
        expect(page.locator("#calc-file-input")).to_be_visible()

        # 1. Green Button 1-month January 2027 (744 hourly slots) on Ontario RPP TOU (9101)
        jan_start = int(datetime(2027, 1, 1, 5, 0, tzinfo=timezone.utc).timestamp())
        gb_jan = tmp_path / "gb_jan.xml"
        gb_jan.write_text(_make_gb_xml(_month_readings_utc(jan_start, 744, 3600, 1000), pom=0, iv_len=3600), encoding="utf-8")

        page.select_option("#calc-province", "ON")
        page.select_option("#calc-tariff", "9101")
        page.set_input_files("#calc-file-input", str(gb_jan))
        page.locator("#calc-submit").click()
        expect(page.locator("#calc-results table")).to_be_visible()
        expect(page.locator("#calc-results")).to_contain_text("2027-01")
        expect(page.locator("#calc-results")).to_contain_text("Complete (31 d)")
        page.locator("#calc-results button", has_text="View breakdown").click()
        expect(page.locator(".calc-month-detail .calc-totals-grid")).to_be_visible()

        # 2. Same hourly file on Toronto Hydro GS 50-999 kW (9401, 15-min default demand interval):
        #    blocked until coarser lower-bound opt-in (decision 186) is checked!
        page.select_option("#calc-tariff", "9401")
        page.set_input_files("#calc-file-input", str(gb_jan))
        page.locator("#calc-submit").click()
        expect(page.locator("#calc-results .calc-notice-warn")).to_contain_text("coarser interval")
        page.locator("#calc-opt-coarser-peak").check()
        page.locator("#calc-submit").click()
        expect(page.locator("#calc-results")).to_contain_text("at least 1 kW (billed peak may be higher)")
        expect(page.locator("#calc-results")).to_contain_text("(lower bound)")

        # 3. Plausibility gate GB-E15 (< 5 W) + explicit unit declaration override (decision 188)
        gb_low = tmp_path / "gb_low.xml"
        gb_low.write_text(_make_gb_xml(_month_readings_utc(jan_start, 744, 3600, 900000), pom=-6, iv_len=3600), encoding="utf-8")
        page.select_option("#calc-tariff", "9103")
        page.set_input_files("#calc-file-input", str(gb_low))
        page.locator("#calc-submit").click()
        expect(page.locator("#calc-results .calc-notice-error")).to_contain_text("GB-E15")
        expect(page.locator("#calc-gb-unit")).to_be_visible()
        page.select_option("#calc-gb-unit", "mWh")
        page.locator("#calc-submit").click()
        expect(page.locator("#calc-results")).to_contain_text("Explicit user unit declaration applied: mWh")

        # 4. BTAP 35,040-step timestep.csv -> all 12 complete 2006 months priced cleanly
        btap_file = tmp_path / "timestep.csv"
        btap_file.write_text(_make_btap_csv(35040, val_j=900000.0), encoding="utf-8")
        page.select_option("#calc-file-format", "btap")
        page.set_input_files("#calc-file-input", str(btap_file))
        page.locator("#calc-submit").click()
        expect(page.locator("#calc-results")).to_contain_text("Total across 12 complete priced months")
        expect(page.locator("#calc-results")).to_contain_text("Simulated input: not cross-checked against an external workbook.")

        # 5. Privacy (T17): zero external requests, zero browser storage, Clear removes state
        assert external_reqs == []
        leaked = page.evaluate("() => ({ ls: localStorage.length, ss: sessionStorage.length, c: document.cookie })")
        assert leaked == {"ls": 0, "ss": 0, "c": ""}
        page.locator("#calc-clear").click()
        expect(page.locator("#calc-results table")).to_have_count(0)
        assert not errors
    finally:
        ctx.close()
