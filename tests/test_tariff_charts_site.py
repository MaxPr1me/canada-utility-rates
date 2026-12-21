"""Offline browser tests of the time-of-use strip and the energy block step chart (site/js/tariff-charts.js).

Owner decision 180 (2026-12-11): the tariff details window and Compare show a tariff's time-of-use hours as a strip and
its energy blocks as a step chart with a table. The strip draws only reviewed hour descriptions (Ontario's seven
standard Regulated Price Plan texts, copied here from the frozen Toronto Hydro records of the Rate History fixture) and
only when they cover every hour exactly once; the chart only consistent blocks. Anything else shows nothing. Every
request is routed to the synthetic records below (tests/test_rate_browser_site.py).
"""
from __future__ import annotations

import json
from pathlib import Path

from playwright.sync_api import expect

from tests.test_rate_browser_site import BETA, browser, component, exact_card, open_site, record  # noqa: F401

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = json.loads((ROOT / "tests" / "fixtures" / "rate_history_records.json").read_text(encoding="utf-8"))["records"]
ON, MID, OFF, ULO = "on-peak", "mid-peak", "off-peak", "ultra-low-overnight"
PRIMARY = "rgb(11, 94, 215)"


def _stored_hours(name):
    """The hour descriptions the Ontario scraper stores for a Toronto Hydro RPP tariff, by period."""
    found = next(r for r in FIXTURE if r["utility_name"] == "Toronto Hydro-Electric System Ltd." and r["name"] == name)
    return {c["tou_period"]: c["tou_hours"] for c in found["components"] if c.get("tou_hours")}


TOU_HOURS = _stored_hours("Residential -- Time-of-Use (TOU)")
ULO_HOURS = _stored_hours("Residential -- Ultra-Low Overnight (ULO)")


def _row(*spans):
    return [period for period, hours in spans for _ in range(hours)]


TOU_GRID = {
    "winter-weekday": _row((OFF, 7), (ON, 4), (MID, 6), (ON, 2), (OFF, 5)),
    "winter-weekend": [OFF] * 24,
    "summer-weekday": _row((OFF, 7), (MID, 4), (ON, 6), (MID, 2), (OFF, 5)),
    "summer-weekend": [OFF] * 24,
}
ULO_GRID = {
    "all-weekday": _row((ULO, 7), (MID, 9), (ON, 5), (MID, 2), (ULO, 1)),
    "all-weekend": _row((ULO, 7), (OFF, 16), (ULO, 1)),
}


def tou(period, value, hours=None, **extra):
    names = {ON: "On-Peak Energy", MID: "Mid-Peak Energy", OFF: "Off-Peak Energy", ULO: "Ultra-Low Overnight Energy"}
    return component("energy", names[period], value, "$/kWh", tou_period=period,
                     tou_hours=TOU_HOURS[period] if hours is None else hours, **extra)


def ulo(period, value, **extra):
    return component("energy", f"ULO {period}", value, "$/kWh", tou_period=period, tou_hours=ULO_HOURS[period], **extra)


def block(name, value, tier, threshold=None, unit="kWh", ctype="energy", price_unit="$/kWh", **extra):
    return component(ctype, name, value, price_unit, tier_number=tier, tier_threshold=threshold,
                     tier_unit=unit if threshold is not None else None, **extra)


ON_TOU = record(21, "Kappa Hydro", "Residential -- Time-of-Use (TOU)", "ON", "electricity", "2026-11-01", [
    component("fixed", "Service Charge", 41.12, "$/month"),
    tou(ON, 0.203), tou(MID, 0.157), tou(OFF, 0.098),
    component("distribution", "Distribution Volumetric Rate", 0.0181, "$/kWh"),
], customer_class="residential", rate_structure="tou")
ON_ULO = record(22, "Kappa Hydro", "Residential -- Ultra-Low Overnight (ULO)", "ON", "electricity", "2026-11-01", [
    ulo(OFF, 0.098), ulo(ULO, 0.039), ulo(ON, 0.391), ulo(MID, 0.157),
], customer_class="residential", rate_structure="tou")
STEPS = record(31, "Lambda Hydro", "Residential Service (Rate 1101)", "BC", "electricity", "2026-04-01", [
    component("fixed", "Basic Charge", 0.2233, "$/day"),
    block("Step 1 Energy Charge", 0.1187, 1, 1350.0), block("Step 2 Energy Charge", 0.1408, 2, 1350.0),
], customer_class="residential", rate_structure="tiered")
GAS_BLOCKS = record(32, "Mu Gas", "Rate 6 General Service", "ON", "gas", "2026-10-01", [
    component("fixed", "Customer Charge", 30.0, "$/month"),
    block("Delivery Charge \u2014 First 500 m\u00b3", 0.137319, 1, 500.0, "m\u00b3/month", "delivery", "$/m\u00b3"),
    block("Delivery Charge \u2014 Next 1,050 m\u00b3", 0.109839, 2, 1550.0, "m\u00b3/month", "delivery", "$/m\u00b3"),
    block("Delivery Charge \u2014 Over 1,550 m\u00b3", 0.090595, 3, None, None, "delivery", "$/m\u00b3",
          end_date="2026-11-30"),
    # Demand blocks are never charted (no demand ladder, decision 180) and do not stop the energy chart.
    block("Demand Charge \u2014 First 50 kW", 0.0, 1, 50.0, "kW", "demand", "$/kW"),
    block("Demand Charge \u2014 Balance", 12.39, 2, None, None, "demand", "$/kW"),
])
WINTER, SUMMER = ("winter", "November 1 - April 30"), ("summer", "May 1 - October 31")
SEASONAL = record(33, "Kappa Hydro", "Residential -- Tiered Pricing", "ON", "electricity", "2026-11-01", [
    block(f"Tier {tier} Energy ({season.title()})", value, tier, limit, "kWh/month", season=season, season_months=months)
    for tier, value in ((1, 0.112), (2, 0.132)) for (season, months), limit in ((WINTER, 1000.0), (SUMMER, 600.0))
], customer_class="residential", rate_structure="tiered")
# Inconsistent blocks: the thresholds go down, so nothing is drawn.
BROKEN = record(34, "Nu Power", "General Service", "NS", "electricity", "2026-11-01", [
    block("Energy Charge - First 1,000 kWh", 0.15, 1, 1000.0), block("Energy Charge - Next block", 0.12, 2, 500.0),
    block("Energy Charge - Balance", 0.10, 3),
])
# Hours nobody has reviewed yet (another utility's wording): no strip, even though the period names match.
UNREVIEWED = record(35, "Xi Power", "Residential Time-of-Use", "NB", "electricity", "2026-11-01", [
    component("energy", "On-Peak", 0.2, "$/kWh", tou_period=ON, tou_hours="7:00 am-10:00 pm"),
    component("energy", "Off-Peak", 0.1, "$/kWh", tou_period=OFF, tou_hours="10:00 pm-7:00 am"),
])
RATES = [ON_TOU, ON_ULO, STEPS, GAS_BLOCKS, SEASONAL, BROKEN, UNREVIEWED, BETA]


def details(page, name):
    page.locator('[data-view="rates"]').click()
    exact_card(page, name).locator(".card-title").click()
    expect(page.locator("#modal-overlay")).to_be_visible()
    return page.locator("#modal-content")


def close(page):
    page.keyboard.press("Escape")
    expect(page.locator("#modal-overlay")).to_be_hidden()


def periods(scope):
    return scope.locator(".tou-strip").evaluate("""table => Object.fromEntries([...table.querySelectorAll('tbody tr')]
        .map(row => [row.dataset.row, [...row.querySelectorAll('td')].map(cell => cell.dataset.period)]))""")


def table_rows(scope):
    return scope.evaluate("""table => [...table.querySelectorAll('tbody tr')].map(row => [...row.children]
        .map(cell => cell.textContent.replace(/\\s+/g, ' ').trim()))""")


def test_details_show_the_reviewed_time_of_use_strip(open_site):
    page, errors = open_site(rates=RATES, cards=len(RATES))
    modal = details(page, "Residential -- Time-of-Use (TOU)")
    section = modal.locator(".tou-section")
    expect(section.locator("h3")).to_have_text("Time-of-use hours")
    # After the charge table, in a named region that scrolls sideways on a narrow screen.
    assert modal.evaluate("m => Boolean(m.querySelector('table').compareDocumentPosition(m.querySelector('.tou-section'))"
                          " & Node.DOCUMENT_POSITION_FOLLOWING)")
    region = section.locator(".tou-scroll")
    expect(region).to_have_attribute("role", "region")
    expect(region).to_have_attribute("tabindex", "0")
    expect(region).to_have_attribute("aria-label", "Time-of-use periods by hour")
    expect(section.locator(".tou-strip thead th")).to_have_text(["Season and days"] + [str(h) for h in range(24)])
    expect(section.locator(".tou-strip tbody th[scope=row]")).to_have_text([
        "Winter, weekdays", "Winter, weekends and holidays", "Summer, weekdays", "Summer, weekends and holidays"])
    grid = periods(section)
    assert grid == TOU_GRID
    assert (grid["winter-weekday"][8], grid["winter-weekday"][12], grid["winter-weekday"][20],
            grid["summer-weekday"][12]) == (ON, MID, OFF, ON)
    # Each cell shows a code beside its colour; screen readers hear the period's name.
    cell = section.locator('tr[data-row="winter-weekday"] td[data-hour="8"]')
    expect(cell.locator("[aria-hidden=true]")).to_have_text("On")
    expect(cell.locator(".sr-only")).to_have_text("On-peak")
    expect(section.locator(".tou-legend li")).to_have_count(3)
    for index, text in enumerate(("On-peak: $0.203/kWh", "Mid-peak: $0.157/kWh", "Off-peak: $0.098/kWh")):
        expect(section.locator(".tou-legend li").nth(index)).to_contain_text(text)
    expect(section).to_contain_text("Holidays follow the weekends and holidays row.")
    expect(section).to_contain_text("Winter is November 1 to April 30; summer is May 1 to October 31.")
    expect(modal.locator(".tier-section")).to_have_count(0)
    close(page)

    section = details(page, "Residential -- Ultra-Low Overnight (ULO)").locator(".tou-section")
    expect(section.locator(".tou-strip tbody th[scope=row]")).to_have_text(
        ["All year, weekdays", "All year, weekends and holidays"])
    grid = periods(section)
    assert grid == ULO_GRID
    assert grid["all-weekday"][23] == grid["all-weekend"][23] == ULO
    assert section.locator(".tou-legend li").evaluate_all("items => items.map(i => i.dataset.period)") == [ON, MID, OFF, ULO]
    expect(section.locator(".tou-legend li").nth(3)).to_contain_text("Ultra-low overnight: $0.039/kWh")
    expect(section).not_to_contain_text("Winter is November 1")
    close(page)

    # Hours nobody has reviewed show no strip.
    expect(details(page, "Residential Time-of-Use").locator(".tou-section")).to_have_count(0)
    assert not errors


def test_unreviewed_incomplete_or_mixed_hours_draw_no_strip(open_site):
    page, errors = open_site(rates=RATES, cards=len(RATES))
    dashes = {period: text.replace("\u2013", "-").replace(" ", "  ").replace("  a.m.", "\u00a0a.m.")
              for period, text in TOU_HOURS.items()}
    cases = {
        "reviewed": [tou(ON, 0.2), tou(MID, 0.1), tou(OFF, 0.05)],
        # Only spacing and the dash character are normalized (documented in tariff-charts.js).
        "other dashes and spaces": [tou(p, 0.1, dashes[p]) for p in (ON, MID, OFF)],
        "short wording": [tou(ON, 0.2, "Weekdays 7am-11am & 5pm-7pm"), tou(MID, 0.1, "Weekdays 11am-5pm"),
                          tou(OFF, 0.05, "Weekdays 7pm-7am, all day weekends & holidays")],
        "incomplete": [tou(ON, 0.2), tou(OFF, 0.05)],
        "two schedules": [tou(ON, 0.2), tou(MID, 0.1), tou(OFF, 0.05)] + [ulo(p, 0.1) for p in (ON, MID, OFF, ULO)],
        "overlap": [tou(ON, 0.2), tou(ON, 0.21), tou(MID, 0.1), tou(OFF, 0.05)],
        "wrong period": [tou(ON, 0.2, TOU_HOURS[MID]), tou(MID, 0.1, TOU_HOURS[ON]), tou(OFF, 0.05)],
        "seasonal price": [tou(ON, 0.2, season="winter"), tou(MID, 0.1), tou(OFF, 0.05)],
        "conditional price": [tou(ON, 0.2, sub_component="conditional"), tou(MID, 0.1), tou(OFF, 0.05)],
        "unreviewed extra": [tou(ON, 0.2), tou(MID, 0.1), tou(OFF, 0.05),
                             component("rider", "Peak Rider", 0.01, "$/kWh", tou_period=ON)],
    }
    found = page.evaluate("""cases => Object.fromEntries(Object.entries(cases).map(([name, components]) => {
        const grid = window.CanadaUtilityTariffCharts.touGrid({province: 'ON', components});
        return [name, grid && grid.schedule];
    }))""", cases)
    assert found == {"reviewed": "tou", "other dashes and spaces": "tou", "short wording": None, "incomplete": None,
                     "two schedules": None, "overlap": None, "wrong period": None, "seasonal price": None,
                     "conditional price": None, "unreviewed extra": None}
    # The reviewed descriptions are Ontario's: the same text in another province is not drawn.
    assert page.evaluate("c => window.CanadaUtilityTariffCharts.touGrid({province: 'BC', components: c})",
                         cases["reviewed"]) is None
    assert not errors


def test_details_draw_energy_blocks_as_steps_with_a_table(open_site):
    page, errors = open_site(rates=RATES, cards=len(RATES))
    modal = details(page, "Residential Service (Rate 1101)")
    section = modal.locator(".tier-section")
    expect(section.locator("h3")).to_have_text("Energy blocks")
    expect(section.locator("figcaption")).to_have_count(0)
    region = section.locator(".tier-chart-scroll")
    expect(region).to_have_attribute("role", "region")
    expect(region).to_have_attribute("tabindex", "0")
    chart = section.locator("svg.tier-chart")
    expect(chart).to_have_attribute("role", "img")
    expect(chart).to_have_attribute("aria-label",
                                    "Step chart of the energy block prices; the table below lists each block.")
    expect(chart.locator(".tier-price")).to_have_text(["$0.1187/kWh", "$0.1408/kWh"])
    expect(chart.locator(".tier-tick")).to_have_text(["0", "1350"])
    expect(chart.locator(".tier-axis-title")).to_have_text("Consumption (kWh)")
    expect(chart.locator(".tier-arrow")).to_have_count(1)
    # Two steps, the second higher (a smaller y); the price axis starts at zero.
    points = [tuple(map(float, p.split(","))) for p in chart.locator(".tier-step").get_attribute("points").split()]
    assert len(points) == 4 and points[0][1] == points[1][1] > points[2][1] == points[3][1]
    assert points[1][0] == points[2][0]
    assert table_rows(section.locator(".tier-table")) == [
        ["1", "Up to 1350 kWh", "$0.1187/kWh", "Step 1 Energy Charge"],
        ["2", "Above 1350 kWh", "$0.1408/kWh", "Step 2 Energy Charge"]]
    expect(section.locator(".tier-table thead th")).to_have_text(["Block", "Consumption", "Price", "Charge"])
    expect(modal.locator(".tou-section")).to_have_count(0)
    close(page)

    # Three gas delivery blocks; an ended price says so; the demand blocks are not drawn.
    section = details(page, "Rate 6 General Service").locator(".tier-section")
    expect(section.locator("figure")).to_have_count(1)
    expect(section.locator(".tier-price")).to_have_text(["$0.137319/m\u00b3", "$0.109839/m\u00b3",
                                                         "$0.090595/m\u00b3 (ended)"])
    expect(section.locator(".tier-axis-title")).to_have_text("Consumption (m\u00b3/month)")
    assert table_rows(section.locator(".tier-table")) == [
        ["1", "Up to 500 m\u00b3/month", "$0.137319/m\u00b3", "Delivery Charge \u2014 First 500 m\u00b3"],
        ["2", "Above 500, up to 1550 m\u00b3/month", "$0.109839/m\u00b3", "Delivery Charge \u2014 Next 1,050 m\u00b3"],
        ["3", "Above 1550 m\u00b3/month", "$0.090595/m\u00b3 Ended", "Delivery Charge \u2014 Over 1,550 m\u00b3"]]
    close(page)

    # Blocks that differ by season: one chart per season, each named.
    section = details(page, "Residential -- Tiered Pricing").locator(".tier-section")
    expect(section.locator("figcaption")).to_have_text(["Season: winter (November 1 - April 30)",
                                                        "Season: summer (May 1 - October 31)"])
    tables = section.locator(".tier-table")
    assert [row[1] for row in table_rows(tables.nth(0))] == ["Up to 1000 kWh/month", "Above 1000 kWh/month"]
    assert [row[1] for row in table_rows(tables.nth(1))] == ["Up to 600 kWh/month", "Above 600 kWh/month"]
    close(page)

    # Inconsistent blocks draw nothing.
    expect(details(page, "General Service").locator(".tier-section")).to_have_count(0)
    assert not errors


def test_inconsistent_blocks_draw_nothing(open_site):
    page, errors = open_site(rates=RATES, cards=len(RATES))
    cases = {
        "consistent": [block("Step 1", 0.1, 1, 1350.0), block("Step 2", 0.2, 2, 1350.0)],
        "open threshold": [block("First 2,000 kWh", 0.1, 1, 2000.0), block("Balance of kWh", 0.2, 2)],
        "decreasing": [block("A", 0.1, 1, 1000.0), block("B", 0.2, 2, 500.0), block("C", 0.3, 3)],
        "two prices in a block": [block("Supply First", 0.1, 1, 200.0), block("Fuel First", 0.1, 1, 200.0),
                                  block("Supply Balance", 0.05, 2, 200.0), block("Fuel Balance", 0.1, 2, 200.0)],
        "price units differ": [block("A", 0.1, 1, 100.0), block("B", 12.0, 2, price_unit="\u00a2/kWh")],
        "limit units differ": [block("A", 0.1, 1, 100.0, "kWh"), block("B", 0.2, 2, 100.0, "kWh/month")],
        "bounded last block": [block("A", 0.1, 1, 1000.0), block("B", 0.2, 2, 2000.0)],
        "single block": [block("First Block", 0.365, 1, 1000.0)],
        "missing tier": [block("A", 0.1, 1, 1000.0), block("C", 0.2, 3)],
        "name disagrees": [block("First 500 kWh", 0.1, 1, 600.0), block("Balance", 0.2, 2)],
        "block size stored as a limit": [block("First 100 m3", 0.3, 1, 100.0), block("Next 400 m3", 0.2, 2, 400.0),
                                         block("Over 500 m3", 0.1, 3)],
        "conditional": [block("A", 0.1, 1, 100.0, sub_component="conditional"), block("B", 0.2, 2)],
        "no value": [block("A", None, 1, 100.0), block("B", 0.2, 2)],
        "negative": [block("A", -0.1, 1, 100.0), block("B", 0.2, 2)],
        "market-linked": [block("A", 0.1, 1, 100.0, market_reference="AESO pool price"), block("B", 0.2, 2)],
        "time-of-use block": [block("A", 0.1, 1, 100.0, tou_period=ON), block("B", 0.2, 2)],
        "season without an open block": [block("A", 0.365, 1, 1000.0, season="winter", season_months="Sep-Mar"),
                                         block("B", 0.365, 1, 600.0, season="summer", season_months="Apr-Aug")],
        "demand only": [block("First 50 kW", 0.0, 1, 50.0, "kW", "demand", "$/kW"),
                        block("Balance", 12.0, 2, None, None, "demand", "$/kW")],
        "shared first block": [block("Block 1", 7.812, 1, 250.0, "GJ/month", "delivery", "$/GJ"),
                               block("Block 2 (Sep-Apr)", 6.565, 2, None, None, "delivery", "$/GJ", season="winter",
                                     season_months="Sep-Apr"),
                               block("Block 2 (May-Aug)", 2.4689, 2, None, None, "delivery", "$/GJ", season="summer",
                                     season_months="May-Aug")],
    }
    found = page.evaluate("""cases => Object.fromEntries(Object.entries(cases).map(([name, components]) => {
        const charts = window.CanadaUtilityTariffCharts.energyBlocks({province: 'ON', components});
        return [name, charts && charts.map(chart => chart.blocks.map(b => [b.lower, b.upper]))];
    }))""", cases)
    assert found == {
        "consistent": [[[0, 1350], [1350, None]]], "open threshold": [[[0, 2000], [2000, None]]], "decreasing": None,
        "two prices in a block": None, "price units differ": None, "limit units differ": None,
        "bounded last block": None, "single block": None, "missing tier": None, "name disagrees": None,
        "block size stored as a limit": None, "conditional": None, "no value": None, "negative": None,
        "market-linked": None, "time-of-use block": None, "season without an open block": None, "demand only": None,
        "shared first block": [[[0, 250], [250, None]], [[0, 250], [250, None]]]}
    assert not errors


def test_compare_shows_each_tariffs_strip_and_blocks_under_its_name(open_site):
    page, errors = open_site(rates=RATES, cards=len(RATES))
    for name in ("Residential -- Time-of-Use (TOU)", "Residential Service", "Residential Service (Rate 1101)"):
        page.locator('[data-view="rates"]').click()
        exact_card(page, name).locator(".compare-add").click()
    section = page.locator("#comparison-container .compare-charts")
    expect(section.locator("h3")).to_have_text("Time-of-use hours and energy blocks")
    # Below the table; the flat gas tariff has neither picture and is left out.
    assert page.evaluate("""() => Boolean(document.querySelector('.comparison-scroll').compareDocumentPosition(
        document.querySelector('.compare-charts')) & Node.DOCUMENT_POSITION_FOLLOWING)""")
    groups = section.locator(".compare-chart-group")
    expect(groups.locator("h4")).to_have_text(["Residential -- Time-of-Use (TOU) (Kappa Hydro)",
                                               "Residential Service (Rate 1101) (Lambda Hydro)"])
    expect(groups.nth(0).locator(".tou-section h5")).to_have_text("Time-of-use hours")
    assert periods(groups.nth(0)) == TOU_GRID
    expect(groups.nth(0).locator(".tier-section")).to_have_count(0)
    expect(groups.nth(1).locator(".tier-section h5")).to_have_text("Energy blocks")
    expect(groups.nth(1).locator(".tier-price")).to_have_text(["$0.1187/kWh", "$0.1408/kWh"])
    assert "total" not in section.inner_text().lower().replace("nothing is added up", "")
    # Removing the tariffs that have pictures removes the section.
    page.locator(".compare-remove", has_text="Lambda Hydro").click()
    expect(groups).to_have_count(1)
    page.locator(".compare-remove", has_text="Kappa Hydro").click()
    expect(page.locator(".compare-charts")).to_have_count(0)
    assert not errors


PSEUDO_LEFTOVERS = r"""scope => {
  // Visible text of the pictures outside the pseudo-language markers that is not stored source text (lang="en").
  let depth = 0;
  const out = [];
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    let rest = '';
    for (const ch of node.textContent) {
      if (ch === '\u27e6') depth += 1;
      else if (ch === '\u27e7') depth = Math.max(0, depth - 1);
      else rest += depth > 0 ? ' ' : ch;
    }
    if (el.closest('[lang="en"], [aria-hidden="true"]') || !/[^\W\d_]{2,}/u.test(rest)) continue;
    out.push(rest.trim());
  }
  return out;
}"""


def test_french_labels_and_stored_text_marked_english(open_site):
    page, errors = open_site(rates=RATES, cards=len(RATES), query="?lang=fr")
    section = details(page, "Residential -- Time-of-Use (TOU)").locator(".tou-section")
    expect(section.locator("h3")).to_have_text("P\u00e9riodes selon l'heure de consommation")
    expect(section.locator(".tou-strip tbody th[scope=row]")).to_have_text([
        "Hiver, jours de semaine", "Hiver, fins de semaine et jours f\u00e9ri\u00e9s", "\u00c9t\u00e9, jours de semaine",
        "\u00c9t\u00e9, fins de semaine et jours f\u00e9ri\u00e9s"])
    expect(section.locator(".tou-key")).to_have_text(["P", "MP", "HP"])
    cell = section.locator('tr[data-row="summer-weekday"] td[data-hour="12"]')
    expect(cell.locator(".sr-only")).to_have_text("Pointe")
    legend = section.locator(".tou-legend li").first
    expect(legend).to_contain_text("Pointe : $0.203/kWh")
    expect(legend.locator("[lang=en]")).to_have_text("$0.203/kWh")
    expect(section).to_contain_text("Les jours f\u00e9ri\u00e9s suivent la ligne des fins de semaine et jours f\u00e9ri\u00e9s.")
    close(page)

    section = details(page, "Residential Service (Rate 1101)").locator(".tier-section")
    expect(section.locator("h3")).to_have_text("Paliers d'\u00e9nergie")
    expect(section.locator(".tier-table thead th")).to_have_text(["Palier", "Consommation", "Prix", "Frais"])
    assert [row[1] for row in table_rows(section.locator(".tier-table"))] == [
        "Jusqu'\u00e0 1350 kWh", "Au-del\u00e0 de 1350 kWh"]
    expect(section.locator(".tier-range [lang=en]")).to_have_text(["1350 kWh", "1350 kWh"])
    expect(section.locator(".tier-axis-title")).to_have_text("Consommation (kWh)")
    expect(section.locator(".tier-axis-title tspan[lang=en]")).to_have_text("kWh")
    expect(section.locator(".tier-price tspan[lang=en]")).to_have_text(["$0.1187/kWh", "$0.1408/kWh"])
    close(page)
    assert page.evaluate("window.CUC_I18N.missing()") == []
    assert not errors

    # The test-only pseudo language wraps every translated text in markers: no other words may show.
    page, errors = open_site(rates=RATES, cards=len(RATES), query="?lang=fr")
    page.context.add_init_script("window.CUC_I18N_PSEUDO = true;")
    page.reload()
    expect(page.locator(".rate-card")).to_have_count(len(RATES))
    for name in ("Residential -- Ultra-Low Overnight (ULO)", "Rate 6 General Service", "Residential -- Tiered Pricing"):
        modal = details(page, name)
        assert modal.locator(".tariff-chart-section").evaluate_all(
            f"sections => sections.flatMap({PSEUDO_LEFTOVERS})") == [], name
        close(page)
    assert not errors


def test_pictures_fit_a_phone_and_keep_their_colours_in_forced_colours(open_site):
    page, errors = open_site(rates=RATES, cards=len(RATES), width=320)
    contained = "sections => sections.every(s => s.scrollWidth <= s.clientWidth)"
    modal = details(page, "Residential -- Ultra-Low Overnight (ULO)")
    region = modal.locator(".tou-scroll")
    assert region.evaluate("r => r.scrollWidth > r.clientWidth")  # the strip scrolls inside its own box
    assert modal.locator(".tariff-chart-section").evaluate_all(contained)
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
    region.focus()
    page.keyboard.press("ArrowRight")
    for _ in range(40):  # keyboard scrolling may be animated
        if region.evaluate("r => r.scrollLeft") > 0:
            break
        page.wait_for_timeout(50)
    assert region.evaluate("r => r.scrollLeft") > 0
    close(page)
    assert details(page, "Rate 6 General Service").locator(".tariff-chart-section").evaluate_all(contained)
    close(page)
    for name in ("Residential -- Time-of-Use (TOU)", "Rate 6 General Service"):
        page.locator('[data-view="rates"]').click()
        exact_card(page, name).locator(".compare-add").click()
    expect(page.locator(".compare-chart-group")).to_have_count(2)
    assert page.locator(".compare-charts .tariff-chart-section").evaluate_all(contained)
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
    assert not errors

    # Windows High Contrast: the period colours and the chart's own colours on white stay.
    page, errors = open_site(rates=RATES, cards=len(RATES))
    page.emulate_media(forced_colors="active")
    section = details(page, "Residential -- Ultra-Low Overnight (ULO)").locator(".tou-section")
    fills = section.locator(".tou-cell").evaluate_all(
        "cells => [...new Set(cells.map(cell => getComputedStyle(cell).backgroundColor))]")
    keys = section.locator(".tou-key").evaluate_all("keys => keys.map(key => getComputedStyle(key).backgroundColor)")
    assert len(fills) == 4 and sorted(keys) == sorted(fills)
    close(page)
    chart = details(page, "Residential Service (Rate 1101)").locator("svg.tier-chart")
    assert chart.evaluate("svg => getComputedStyle(svg).backgroundColor") == "rgb(255, 255, 255)"
    assert chart.locator(".tier-step").evaluate("line => getComputedStyle(line).stroke") == PRIMARY
    assert not errors
