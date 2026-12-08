"""Alberta Rate of Last Resort (RoLR) next-term rollover checks (added 2026-11-04).

The current RoLR term ends on 2026-12-31. On 2026-11-04 neither the Utilities Consumer Advocate
(UCA) default-rates table nor the three providers published a next term; the UCA's RoLR page says
the Alberta Utilities Commission re-evaluates the rate every two years. These tests pin the
fail-closed behaviour around the switch with the saved UCA page in tests/fixtures/alberta_rolr.json,
mutated the same way as ``test_rolr_uca_next_term_table_selected_by_date`` in
tests/test_live_parsers.py: the exact boundary days of a two-term page, a page that already lists
only the next term (never used before it starts) and two tables that cover the same day.
"""
import json
from datetime import date
from pathlib import Path

import pytest

from scrapers.utilities import direct_energy_regulated as ders
from scrapers.utilities import enmax_energy as enmax
from scrapers.utilities import epcor_energy_alberta as epcor
from scrapers.utils import alberta_rolr as rolr
from scrapers.utils.parsing import DocumentPage

FIXTURE = Path(__file__).resolve().parent / "fixtures" / "alberta_rolr.json"
CURRENT_TERM = "January 1, 2025 – December 31, 2026"
NEXT_TERM = "January 1, 2027 – December 31, 2028"
CURRENT_UNTIL = "will be in place until December 31, 2026"
DERS_ATCO = ("Direct Energy", "ATCO")


def _uca_html() -> str:
    return json.loads(FIXTURE.read_text(encoding="utf-8"))["sources"]["uca"]["html"]


def _table_bounds(html: str) -> tuple[int, int]:
    start = html.index("<table")
    return start, html.index("</table>", start) + len("</table>")


def _replace(text: str, old: str, new: str) -> str:
    assert old in text, old
    return text.replace(old, new)


def _next_term_table(html: str, cents: str = "12.50") -> str:
    """The current UCA table relabelled as a hypothetical 2027-2028 term with a new DERS price."""
    start, end = _table_bounds(html)
    table = _replace(html[start:end], CURRENT_TERM, NEXT_TERM)
    table = _replace(table, "Until Dec. 31", "Until Dec. 31 2028 ")
    table = _replace(table, "<p>2026</p>", "")
    return _replace(table, "12.02", cents)


def _cents(value: str):
    return rolr.parse_cents(value, "¢/kWh")


@pytest.mark.parametrize("day, cents", [(date(2026, 12, 31), "12.02"), (date(2027, 1, 1), "12.50")])
def test_two_term_page_switches_exactly_on_january_1(day, cents):
    html = _uca_html()
    _, end = _table_bounds(html)
    two_terms = html[:end] + _next_term_table(html) + html[end:]
    assert rolr.parse_uca_table(two_terms, day).price(*DERS_ATCO) == _cents(cents)


def test_next_term_alone_is_never_used_before_it_starts():
    html = _uca_html()
    start, end = _table_bounds(html)
    only_next = html[:start] + _next_term_table(html) + html[end:]
    # The page text still promises the current term until December 31, 2026, but no table says so.
    with pytest.raises(rolr.RolrError, match="no table term matches"):
        rolr.parse_uca_table(only_next, date(2026, 12, 15))
    # Even with consistent text, a December scrape must not adopt the 2027 price early.
    consistent = _replace(only_next, CURRENT_UNTIL, "will be in place until December 31, 2028")
    with pytest.raises(rolr.RolrError, match="no single UCA RoLR term covers 2026-12-15"):
        rolr.parse_uca_table(consistent, date(2026, 12, 15))
    assert rolr.parse_uca_table(consistent, date(2027, 1, 1)).price(*DERS_ATCO) == _cents("12.50")


def test_two_tables_covering_the_same_day_fail_closed():
    html = _uca_html()
    start, end = _table_bounds(html)
    duplicate = _replace(html[start:end], "12.02", "12.03")
    with pytest.raises(rolr.RolrError, match="no single UCA RoLR term covers 2026-11-04"):
        rolr.parse_uca_table(html[:end] + duplicate + html[end:], date(2026, 11, 4))


# Provider pages that announce the next term beside the current one, as Lethbridge's page did in December 2026
# (selection by date, owner decision 41). The UCA table's 2027-2028 prices were checked on 2026-12-08.
NEXT_PRICES = (("12.02", "10.82"), ("12.06", "10.85"), ("12.01", "10.81"))


def _sources() -> dict:
    return json.loads(FIXTURE.read_text(encoding="utf-8"))["sources"]


def _two_term_uca() -> str:
    html = _uca_html()
    _, end = _table_bounds(html)
    table = _next_term_table(html, NEXT_PRICES[0][1])
    for old, new in NEXT_PRICES[1:]:
        table = _replace(table, old, new)
    return html[:end] + table + html[end:]


def _ders_page(key: str, second: str = "10.82 cents/kWh from January 1, 2027, to December 31, 2028") -> str:
    sentence = "The Rate of Last Resort for Direct Energy Regulated Services' customers is "
    return _replace(_sources()[key]["html"], "to December 31, 2026.</p>",
                    f"to December 31, 2026. {sentence}{second}.</p>")


def _pages(key: str) -> list:
    return [DocumentPage(p["page_number"], p["text"]) for p in _sources()[key]["pages"]]


def _enmax_page() -> str:
    return _replace(_sources()["enmax_page"]["html"], "remain unchanged until December 31, 2026.",
                    "remain unchanged until December 31, 2026. The Rate of Last Resort is a fixed rate beginning "
                    "January 1, 2027, and is expected to remain unchanged until December 31, 2028.")


def _epcor_home(key: str, price: str = "") -> str:
    """The residential page with a second term sentence (and, when given, a second price card)."""
    html = _sources()[f"epcor_{key}_home"]["html"]
    extra = "<li>The Rate of Last Resort is set at a fixed rate from January 1, 2027 to December 31, 2028.</li>"
    if price:
        extra += ('<div class="cmp-rate-card__title">Rate of Last Resort</div>'
                  '<div class="cmp-rate-card__summary">Provided by EPCOR</div>'
                  f'<div class="cmp-rate-card__price">{price}\u00a2</div><div>per kWh*</div>')
    return _replace(html, "</body>", extra + "</body>")


def _epcor_business(key: str) -> str:
    """The business page with a second Small Commercial card for the next term."""
    html = _sources()[f"epcor_{key}_business"]["html"]
    start = html.rindex('<div class="cmp-rate-card__title">', 0, html.index("Current rate period"))
    end = html.index("per kWh*</div>", start) + len("per kWh*</div>")
    card = _replace(_replace(html[start:end], "January 1, 2025", "January 1, 2027"), "December 31, 2026", "December 31, 2028")
    return html[:end] + "</div><div>" + _replace(card, "12.01", "10.81") + html[end:]


def _epcor_inputs() -> dict:
    sources = _sources()
    inputs = {"uca": _two_term_uca()}
    for key in epcor.AREAS:
        inputs[f"{key}_home"] = _epcor_home(key)
        inputs[f"{key}_business"] = _epcor_business(key)
        inputs[f"{key}_schedule"] = (sources[f"epcor_{key}_schedule"]["url"], _pages(f"epcor_{key}_schedule"))
    return inputs


@pytest.mark.parametrize("day, value, start, end, quoted", [
    (date(2026, 12, 31), 0.1202, "2025-01-01", "2026-12-31", "12.02 cents/kWh from January 1, 2025"),
    (date(2027, 1, 1), 0.1082, "2027-01-01", "2028-12-31", "10.82 cents/kWh from January 1, 2027"),
])
def test_a_provider_page_listing_the_next_term_switches_on_january_1(day, value, start, end, quoted):
    sources = {"uca": _two_term_uca(), "residential": _ders_page("ders_residential"),
               "small_business": _ders_page("ders_small_business")}
    records, rejections = ders.parse_sources(sources, day)
    assert rejections == [] and len(records) == 2
    for record in records:
        (energy,) = record.components
        assert (record.effective_date, record.end_date) == (start, end)
        assert (energy.charge_value, energy.effective_date, energy.end_date) == (value, start, end)
        assert quoted in energy.source_detail


def test_two_prices_for_the_term_in_force_fail_closed():
    page = _ders_page("ders_residential", second="12.50 cents/kWh from January 1, 2025, to December 31, 2026")
    with pytest.raises(rolr.RolrError, match="2 of the published variants cover 2026-12-15"):
        ders.parse_ders_page(page, "residential", date(2026, 12, 15))
    with pytest.raises(rolr.RolrError, match="missing or inconsistent"):
        ders.parse_ders_page(page, "residential")  # without a date, one variant is still required


def test_enmax_and_epcor_pages_announcing_the_next_term_stay_live_and_switch_terms():
    december, january = date(2026, 12, 15), date(2027, 1, 1)
    current, following = "January 1, 2025 to December 31, 2026", "January 1, 2027 to December 31, 2028"
    page = _enmax_page()
    assert enmax.parse_enmax_page(page, december)[0].label() == current
    assert enmax.parse_enmax_page(page, january)[0].label() == following
    records, rejections = enmax.parse_sources(
        {"uca": _two_term_uca(), "page": page, "schedule_pages": _pages("enmax_schedule")}, december)
    assert rejections == [] and len(records) == 4
    records, rejections = epcor.parse_sources(_epcor_inputs(), december)
    assert rejections == [] and len(records) == 4
    assert all(r.end_date == "2026-12-31" for r in records)
    # From January 1 the next term is chosen; a page still printing the 2025-2026 price then fails the UCA check.
    cents, period, _ = epcor.parse_home_page(_epcor_home("edti"), january)
    assert (period.label(), cents) == (following, _cents("12.01"))
    cents, period, _, _ = epcor.parse_business_page(_epcor_business("edti"), january)
    assert (period.label(), cents) == (following, _cents("10.81"))
    # Two prices on the residential page cannot be matched to their terms by position: fail closed.
    with pytest.raises(rolr.RolrError, match=r"2 terms, 2 prices"):
        epcor.parse_home_page(_epcor_home("edti", price="10.81"), january)
