"""City of Lethbridge Electric Utility parser tests (Bylaw 6364 consolidation, 2026 rate table, rates page)."""

import json
from datetime import date
from pathlib import Path

import pytest

from scrapers.utilities import lethbridge as lb
from scrapers.utils.parsing import DocumentPage

FIXTURE = json.loads((Path(__file__).parent / "fixtures" / "lethbridge_tariff_2026.json").read_text(encoding="utf-8"))
TODAY = date(2026, 11, 19)


def _bylaw(old: str = "", new: str = ""):
    return lb.parse_bylaw([DocumentPage(p["page_number"], p["text"].replace(old, new, 1) if old else p["text"])
                           for p in FIXTURE["bylaw_pages"]])


def _parse(bylaw=None, words=None, html=None, today=TODAY):
    records, rejections = lb.parse_tariff(
        bylaw or _bylaw(), lb.parse_rate_table(words or FIXTURE["rate_table_words"]),
        lb.parse_rates_page(html or FIXTURE["rates_page_html"], today), FIXTURE["bylaw_url"],
        FIXTURE["rate_table_url"], today)
    return {r.tariff_code: r for r in records}, rejections


def _values(record):
    return {c.component_name: (c.component_type, c.charge_value, c.charge_unit) for c in record.components}


def test_wires_records_keep_transmission_and_distribution_apart_with_dated_riders():
    records, rejections = _parse()
    assert list(records) == ["991", "992", "994", "995", "996", "997", "RoLR-Res", "RoLR-SB"] and not rejections
    assert _values(records["991"]) == {
        "Transmission System Usage Charge": ("transmission", 0.0338, "$/kWh"),
        "Transmission Service and Facilities Charge": ("transmission", 0.3509, "$/day"),
        "Distribution System Usage Charge": ("distribution", 0.0209, "$/kWh"),
        "Distribution Service and Facilities Charge": ("fixed", 0.9372, "$/day"),
        "Rider B - Balancing Pool Consumer Allocation Rider": ("rider", 0.00126, "$/kWh"),
        "Rider C - AESO DTS Rider": ("rebate", -0.012, "$/kWh")}
    assert records["991"].effective_date == "2026-11-01"
    assert "15.50% of the total distribution and transmission access charges" in records["994"].notes
    assert _values(records["995"])["Distribution Demand Charge"] == ("demand", 0.2176, "$/kVA/day")


def test_large_rates_price_transmission_usage_on_and_off_peak():
    records, _ = _parse()
    peak = [(c.charge_value, c.tou_period, c.tou_hours) for c in records["996"].components if c.tou_period]
    assert peak == [(0.0217, "on-peak", "07:00 to 23:00, every day of the week"),
                    (0.018, "off-peak", "All hours outside On-Peak")]


def test_rate_of_last_resort_runs_for_the_current_year_and_skips_the_undefined_rds_price():
    records, _ = _parse()
    rolr = records["RoLR-Res"]
    assert [(c.charge_value, c.effective_date, c.end_date) for c in rolr.components] == [
        (0.09975, "2026-01-01", "2026-12-31")]
    assert "'RDS' price (0.10388 $/kWh) without defining it" in rolr.notes
    _, rejections = _parse(today=date(2027, 1, 4))
    assert rejections["RoLR"] == "no Rate of Last Resort price whose term covers 2027-01-04 on the rates page"


DECEMBER = json.loads((Path(__file__).parent / "fixtures" / "lethbridge_rates_page_2026-12-08.json")
                      .read_text(encoding="utf-8"))["rates_page_html"]
BYLAW_2027 = json.loads((Path(__file__).parent / "fixtures" / "lethbridge_bylaw_2027.json")
                        .read_text(encoding="utf-8"))


def _bylaw_2027():
    return lb.parse_bylaw([DocumentPage(p["page_number"], p["text"]) for p in BYLAW_2027["bylaw_pages"]])


def test_the_term_table_gives_the_price_whose_term_covers_today_and_december_riders():
    page = lb.parse_rates_page(DECEMBER, date(2026, 12, 8))
    assert page["riders"] == {"date": "2026-12-01", "A": 15.5, "B": 0.00126, "C": -0.014}
    assert (page["rolr"]["rate"], page["rolr"]["start"], page["rolr"]["end"], page["rolr"]["label"],
            page["rds"]) == (0.09975, "2026-01-01", "2026-12-31", "Jan. 1 - Dec. 31, 2026", "0.10388")
    records, rejections = _parse(html=DECEMBER, today=date(2026, 12, 8))
    assert not rejections and len(records) == 8
    assert _values(records["991"])["Rider C - AESO DTS Rider"] == ("rebate", -0.014, "$/kWh")
    assert "Term on the City's page: Jan. 1 - Dec. 31, 2026 (2026-01-01 to 2026-12-31)" in records["RoLR-SB"].notes


def test_the_2027_2028_price_is_its_printed_total_checked_against_its_parts():
    january = lb.parse_rates_page(DECEMBER, date(2027, 1, 4))["rolr"]
    assert (january["rate"], january["parts"], january["start"], january["end"]) == (
        0.10756, {"energy": 0.09281, "non_energy": 0.01475}, "2027-01-01", "2028-12-31")
    components, note = lb._rolr_components(january)
    assert [(c.component_name, c.charge_value, c.effective_date, c.end_date) for c in components] == [
        ("RoLR Energy Charge", 0.10756, "2027-01-01", "2028-12-31")]
    assert "energy costs $0.09281 and non-energy costs $0.01475 per kWh, a total of $0.10756" in note
    assert lb.parse_rates_page(DECEMBER.replace("Total: $0.10756", "Total: $0.10757"), date(2027, 1, 4))["rolr"] is None
    assert lb.parse_rates_page(DECEMBER, date(2029, 1, 2))["rolr"] is None
    assert [lb.parse_term(text) for text in ("Jan. 1 - Dec. 31, 2026", "Jan. 1, 2027 - Dec. 31, 2028",
                                             "Feb. 30 - Mar. 1, 2026", "2026")] == [
        ("2026-01-01", "2026-12-31"), ("2027-01-01", "2028-12-31"), None, None]


def test_bylaw_and_rate_table_must_agree():
    words = [dict(word, text="0.0339") if word["text"] == "0.0338" else word for word in FIXTURE["rate_table_words"]]
    records, rejections = _parse(words=words)
    assert rejections == {"991": "bylaw and rate table disagree: transmission System Usage Charge 0.0338 vs rate "
                                 "table 0.0339"}
    assert "994" in records


def test_riders_must_match_the_rider_table():
    html = FIXTURE["rates_page_html"].replace("Rider B: $0.00126/kWh", "Rider B: $0.00200/kWh", 1)
    records, rejections = _parse(html=html)
    assert rejections["riders"].startswith("Riders A/B/C") and rejections["991"] == "City riders unavailable"
    assert set(records) == {"RoLR-Res", "RoLR-SB"}


def test_document_years_and_dates_fail_closed():
    with pytest.raises(ValueError, match="rate table year 2026 differs"):
        _parse(bylaw=_bylaw("2. The 2026 Electric Distribution Rates", "2. The 2027 Electric Distribution Rates"))
    with pytest.raises(ValueError, match="take effect 2026-01-01"):
        _parse(today=date(2025, 12, 31))
    # A two-year gap or both documents behind today still fails closed.
    with pytest.raises(ValueError, match="rate table year 2026 differs"):
        _parse(bylaw=_bylaw_2027(), today=date(2028, 1, 5))


def test_early_next_year_bylaw_uses_current_rate_table_until_year_end():
    records, rejections = lb.parse_tariff(
        _bylaw_2027(), lb.parse_rate_table(FIXTURE["rate_table_words"]),
        lb.parse_rates_page(DECEMBER, date(2026, 12, 21)),
        BYLAW_2027["bylaw_url"], FIXTURE["rate_table_url"], date(2026, 12, 21))
    by_code = {r.tariff_code: r for r in records}
    assert list(by_code) == ["991", "992", "994", "995", "996", "997", "RoLR-Res", "RoLR-SB"] and not rejections
    assert _values(by_code["991"]) == {
        "Transmission System Usage Charge": ("transmission", 0.0338, "$/kWh"),
        "Transmission Service and Facilities Charge": ("transmission", 0.3509, "$/day"),
        "Distribution System Usage Charge": ("distribution", 0.0209, "$/kWh"),
        "Distribution Service and Facilities Charge": ("fixed", 0.9372, "$/day"),
        "Rider B - Balancing Pool Consumer Allocation Rider": ("rider", 0.00126, "$/kWh"),
        "Rider C - AESO DTS Rider": ("rebate", -0.014, "$/kWh")}
    assert (by_code["991"].effective_date, by_code["991"].end_date, by_code["991"].confidence,
            by_code["991"].source_url) == ("2026-12-01", "2026-12-31", "medium", FIXTURE["rate_table_url"])
    assert "consolidated Bylaw 6364 PDF already publishes the 2027 rates effective 2027-01-01" in by_code["991"].notes
    assert by_code["RoLR-Res"].confidence == "high" and by_code["RoLR-Res"].components[0].charge_value == 0.09975
    # A missing required cell in the Rate Table still fails closed for that rate code.
    trimmed = [w for w in FIXTURE["rate_table_words"] if w["text"] != "0.0338"]
    records_missing, rejections_missing = lb.parse_tariff(
        _bylaw_2027(), lb.parse_rate_table(trimmed),
        lb.parse_rates_page(DECEMBER, date(2026, 12, 21)),
        BYLAW_2027["bylaw_url"], FIXTURE["rate_table_url"], date(2026, 12, 21))
    assert "rate table missing TRAN Sys Usage" in rejections_missing["991"]
    assert "991" not in {r.tariff_code for r in records_missing} and "994" in {r.tariff_code for r in records_missing}


def test_enacted_bylaw_is_used_when_new_year_rate_table_lags():
    records, rejections = lb.parse_tariff(
        _bylaw_2027(), lb.parse_rate_table(FIXTURE["rate_table_words"]),
        lb.parse_rates_page(DECEMBER, date(2027, 1, 4)),
        BYLAW_2027["bylaw_url"], FIXTURE["rate_table_url"], date(2027, 1, 4))
    by_code = {r.tariff_code: r for r in records}
    assert list(by_code) == ["991", "992", "994", "995", "996", "997", "RoLR-Res", "RoLR-SB"] and not rejections
    assert _values(by_code["991"]) == {
        "Transmission System Usage Charge": ("transmission", 0.0324, "$/kWh"),
        "Transmission Service and Facilities Charge": ("transmission", 0.3369, "$/day"),
        "Distribution System Usage Charge": ("distribution", 0.0213, "$/kWh"),
        "Distribution Service and Facilities Charge": ("fixed", 0.9559, "$/day"),
        "Rider B - Balancing Pool Consumer Allocation Rider": ("rider", 0.00126, "$/kWh"),
        "Rider C - AESO DTS Rider": ("rebate", -0.014, "$/kWh")}
    assert (by_code["991"].effective_date, by_code["991"].end_date, by_code["991"].confidence,
            by_code["991"].source_url) == ("2027-01-01", None, "medium", BYLAW_2027["bylaw_url"])
    assert "2027 Rate Table is pending" in by_code["991"].notes
    assert by_code["RoLR-Res"].components[0].charge_value == 0.10756


def test_document_links():
    url, text = lb.find_link(FIXTURE["electric_page_html"], r"Bylaw \d+ Electric Distribution Tariff",
                             FIXTURE["electric_page_url"])
    assert url == FIXTURE["bylaw_url"] and text == "Bylaw 6466 Electric Distribution Tariff"
    assert lb.find_link(FIXTURE["rates_page_html"], r"20\d\d Rate Table", FIXTURE["rates_page_url"])[0] == \
        FIXTURE["rate_table_url"]
    both = ('<a href="/media/a/2026-rate-table-final.pdf">2026 Rate Table</a>'
            '<a href="/media/b/2027-rate-table-final.pdf">2027 Rate Table</a>')
    assert lb.find_rate_table_link(both, lb.RATES_PAGE_URL, date(2026, 12, 21)) == (
        "https://www.lethbridge.ca/media/a/2026-rate-table-final.pdf", "2026 Rate Table")
    assert lb.find_rate_table_link(both, lb.RATES_PAGE_URL, date(2027, 1, 4)) == (
        "https://www.lethbridge.ca/media/b/2027-rate-table-final.pdf", "2027 Rate Table")
