"""Automated WCAG 2.2 AA checks of every website view, offline and on frozen data.

Every request is answered locally with the frozen documents of the other site tests: the Rate History records, reviewed
lists and quarterly files (tests/test_rate_history_site.py), the model, market, archetype and spark gap documents built
from their fixtures. The live site/data files are never read, so a data run cannot make these checks fail.

What a script can measure is checked at 1280 px and at 320 px (the reflow width of WCAG 1.4.10), in English and in
French (?lang=fr, whose longer words must fit too): every control has
an accessible name and form fields a label (4.1.2, 1.3.1, 3.3.2), text contrast (1.4.3), links inside sentences
are not marked by colour alone (1.4.1), targets of at least 24 px (2.5.8, with its inline-link exception), no
sideways page scrolling (1.4.10), ARIA references that resolve and no duplicate ids (4.1.2), named images, charts and
canvases (1.1.1), page language and title (3.1.1, 2.4.2), no text cut off with a reader's text spacing (1.4.12, at
1280 px in English, and at 683 px, a 200% zoom, and 320 px in French), and in forced colours (Windows High Contrast)
a visible current view and pressed sub-tab and charts that keep their colours; plus the keyboard paths: the skip link (2.4.1), the
current view (4.1.2), the filter lists, the details window (2.1.1, 2.1.2, 2.4.3) and a visible focus indicator at
every stop (2.4.7). These checks do not replace a manual review with a screen reader and zoom: see
.github/instructions/website.instructions.md.
"""
from __future__ import annotations

import copy
import json
import re

import pytest
from playwright.sync_api import expect

from pipeline.export_calculator import build_calculator_config
from tests.test_across_canada import model_template  # noqa: F401
from tests.test_alberta_market import built  # noqa: F401
from tests.test_archetypes_site import ARCH, document  # noqa: F401
from tests.test_downloads_site import DOWNLOADS
from tests.test_market_rolling import _base, _month_keys
from tests.test_rate_history_site import ALL_FILES, RATES, browser, new_page  # noqa: F401
from tests.test_spark_gap import inputs, result  # noqa: F401
from tests.test_spark_gap_site import SPARK

# Runs in the page and returns, per WCAG check, the elements that fail it (empty lists when the view passes).
AUDIT = r"""() => {
  const out = {name: [], label: [], contrast: [], linkColour: [], target: [], aria: [], duplicateId: [], image: [],
               reflow: [], page: []};
  const shown = el => {
    if (el.closest('[hidden], [aria-hidden="true"]')) return false;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.display === 'none' || s.visibility === 'hidden') return false;
    }
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const textOf = el => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
  const nameOf = el => {
    const ids = el.getAttribute('aria-labelledby');
    if (ids) return ids.split(/\s+/).map(id => { const t = document.getElementById(id); return t ? textOf(t) : ''; })
      .join(' ').trim();
    const aria = (el.getAttribute('aria-label') || '').trim();
    if (aria) return aria;
    if (el.labels && el.labels.length) return Array.from(el.labels).map(textOf).join(' ').trim();
    if (['BUTTON', 'A', 'SUMMARY', 'OPTION'].includes(el.tagName) || el.getAttribute('role')) {
      return textOf(el) || (el.getAttribute('title') || '').trim();
    }
    return (el.getAttribute('title') || '').trim();
  };
  const describe = el => {
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${cls ? '.' + cls : ''} "${textOf(el).slice(0, 40)}"`;
  };
  const inSentence = el => !!el.parentElement && [...el.parentElement.childNodes]
    .some(n => n !== el && n.nodeType === 3 && n.textContent.trim());
  const controls = document.querySelectorAll('button, a[href], input:not([type=hidden]), select, textarea, summary, '
    + '[role=button], [role=tab], [role=checkbox], [role=switch], [tabindex]:not([tabindex="-1"])');
  for (const el of controls) {
    if (!shown(el)) continue;
    if (!nameOf(el)) out.name.push(describe(el));
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)
        && !['button', 'submit', 'reset', 'checkbox', 'radio'].includes(el.type)
        && !(el.labels && el.labels.length) && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby')) {
      out.label.push(describe(el));
    }
    const r = el.getBoundingClientRect();
    const inline = el.tagName === 'A' && (inSentence(el) || el.closest('p, li, td, dd, small'));
    const native = el.tagName === 'INPUT' && ['checkbox', 'radio'].includes(el.type);
    if (!inline && !native && (r.width < 24 || r.height < 24)) {
      out.target.push(`${describe(el)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    }
  }
  const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null;
    const p = m[1].split(',').map(x => parseFloat(x)); return {r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1}; };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const blend = (top, bottom) => ({r: top.r * top.a + bottom.r * (1 - top.a), g: top.g * top.a + bottom.g * (1 - top.a),
                                   b: top.b * top.a + bottom.b * (1 - top.a), a: 1});
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  // The colour behind an element: its own and its ancestors' backgrounds, blended down to the page's white.
  const background = el => {
    const layers = [];
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.backgroundImage && s.backgroundImage !== 'none') return null;
      const c = parse(s.backgroundColor);
      if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; }
    }
    let bg = {r: 255, g: 255, b: 255, a: 1};
    for (let i = layers.length - 1; i >= 0; i--) bg = blend(layers[i], bg);
    return bg;
  };
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    const el = t.parentElement;
    if (!t.textContent.trim() || !el || seen.has(el) || el.closest('svg') || !shown(el)) continue;
    seen.add(el);
    const s = getComputedStyle(el);
    const fg = parse(s.color), bg = background(el);
    if (!fg || !bg) continue;  // text over an image or gradient is left to the manual review
    let opacity = 1;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) opacity *= parseFloat(getComputedStyle(n).opacity);
    const k = ratio(blend({...fg, a: fg.a * opacity}, bg), bg);
    const size = parseFloat(s.fontSize), bold = parseInt(s.fontWeight, 10) >= 700;
    const need = size >= 24 || (bold && size >= 18.66) ? 3 : 4.5;
    if (k < need - 0.005) out.contrast.push(`${describe(el)} ${k.toFixed(2)}:1 < ${need}:1 (${s.color} on rgb(`
      + `${Math.round(bg.r)}, ${Math.round(bg.g)}, ${Math.round(bg.b)}), ${size}px)`);
  }
  for (const a of document.querySelectorAll('a[href]')) {
    if (!shown(a) || !inSentence(a)) continue;
    const s = getComputedStyle(a), p = getComputedStyle(a.parentElement);
    if (s.textDecorationLine.includes('underline') || parseInt(s.fontWeight, 10) > parseInt(p.fontWeight, 10)) continue;
    const c1 = parse(s.color), c2 = parse(p.color);
    if (c1 && c2 && ratio(c1, c2) < 3) out.linkColour.push(`${describe(a)} ${ratio(c1, c2).toFixed(2)}:1 to its text`);
  }
  for (const el of document.querySelectorAll('[aria-labelledby], [aria-describedby], [aria-controls], label[for]')) {
    for (const attr of ['aria-labelledby', 'aria-describedby', 'aria-controls', 'for']) {
      const value = el.getAttribute(attr);
      if (!value) continue;
      for (const id of value.split(/\s+/)) if (!document.getElementById(id)) out.aria.push(`${describe(el)} ${attr}=${id}`);
    }
  }
  for (const el of document.querySelectorAll('[role=tab]')) {
    if (!el.closest('[role=tablist]') || !['true', 'false'].includes(el.getAttribute('aria-selected'))) {
      out.aria.push(`${describe(el)} tab outside a tablist or without aria-selected`);
    }
  }
  const ids = {};
  for (const el of document.querySelectorAll('[id]')) ids[el.id] = (ids[el.id] || 0) + 1;
  for (const [id, n] of Object.entries(ids)) if (n > 1) out.duplicateId.push(`${id} x${n}`);
  for (const el of document.querySelectorAll('svg, canvas, img, [role=img]')) {
    if (!shown(el) || el.closest('button, a') || el.getAttribute('aria-hidden') === 'true') continue;
    if (el.tagName === 'IMG' ? !el.hasAttribute('alt') : !(el.getAttribute('role') === 'img' && nameOf(el))
        && !(el.tagName.toLowerCase() === 'svg' && el.querySelector('title'))) out.image.push(describe(el.parentElement));
  }
  if (document.documentElement.scrollWidth > window.innerWidth + 1) {
    out.reflow.push(`page scrolls sideways: ${document.documentElement.scrollWidth}px > ${window.innerWidth}px`);
  }
  if (!document.documentElement.lang) out.page.push('html lang missing');
  if (!document.title.trim()) out.page.push('title missing');
  for (const key of Object.keys(out)) if (out[key].length > 10) out[key] = out[key].slice(0, 10).concat(['...']);
  return out;
}"""


@pytest.fixture(scope="module")
def files(built, document, result):  # noqa: F811
    """The optional Rate History files plus the market, archetype and spark gap documents of their own tests."""
    ontario = copy.deepcopy(_base().document)
    keys = _month_keys("2025-08")
    rows = ontario["monthly"]
    ontario["monthly"] = [dict(rows[index % len(rows)], month=key, era="hoep" if key < "2025-05" else "oemp")
                          for index, key in enumerate(keys)]
    ontario["metadata"]["derivation_method"] = "observed_rolling_60m_hoep_oemp_ga"
    ontario["metadata"]["window"].update(start_month=keys[0], end_month=keys[-1], months=60)
    return {**ALL_FILES, "data/market_pricing_ontario.json": ontario,
            "data/market_pricing_alberta.json": copy.deepcopy(built[0]),
            ARCH: copy.deepcopy(document), SPARK: copy.deepcopy(result),
            "data/downloads.json": copy.deepcopy(DOWNLOADS),
            "data/calculator_config.json": build_calculator_config(RATES, as_of="2026-11-23")}


@pytest.fixture
def open_site(browser, model_template, files):  # noqa: F811
    contexts = []

    def open_page(width=1280, lang="en", init_script=None):
        context, page, errors = new_page(browser, model_template, width=width, files=files,
                                         hash_="?lang=fr" if lang == "fr" else "", init_script=init_script)
        contexts.append(context)
        # Colours are measured at rest: a tab's 0.15 s colour transition would otherwise be caught half-way.
        page.add_style_tag(content="*, *::before, *::after { transition: none !important; animation: none !important; }")
        return page, errors

    yield open_page
    for context in contexts:
        context.close()


def walk_views(page, visit):
    """Opens every view and the states that add content (lists, windows, sub-tabs) and calls visit(state) in each.

    The waits use elements, never English text, so the walk also serves the French pages (tests/test_site_i18n.py).
    """
    visit("Rate Browser")
    page.locator("#filter-province-btn").click()
    expect(page.locator("#filter-province-list")).to_be_visible()
    visit("Rate Browser, province list open")
    page.keyboard.press("Escape")
    page.locator(".rate-card .card-title").first.click()
    expect(page.locator("#modal-overlay")).to_be_visible()
    visit("Rate Browser, details window")
    page.keyboard.press("Escape")
    # Owner decision 180 (2026-12-11): a details window with a time-of-use strip, then one with energy blocks.
    for state, tariff in (("Rate Browser, details window with time-of-use hours", ULO_TARIFF),
                          ("Rate Browser, details window with energy blocks", BLOCKS_TARIFF)):
        _card(page, tariff).locator(".card-title").click()
        expect(page.locator("#modal-content .tariff-chart-section")).to_be_visible()
        visit(state)
        page.keyboard.press("Escape")

    page.locator('[data-view="rate-history"]').click()
    expect(page.locator(".rh-recent-item").first).to_be_visible()
    expect(page.locator("#rh-chart svg").first).to_be_visible()
    visit("Rate History")

    page.locator('[data-view="market"]').click()
    expect(page.locator(".market-headline-value")).to_be_visible()
    page.locator(".heatmap-values summary").click()
    expect(page.locator(".heatmap-table")).to_be_visible()
    visit("Market Pricing, Ontario")
    page.select_option("#market-region", "alberta")
    expect(page.locator("#market-note-alberta")).to_be_visible()
    expect(page.locator("#market-note-ontario")).to_be_hidden()
    expect(page.locator(".heatmap-hour-label").first).to_have_text("1")
    visit("Market Pricing, Alberta")

    page.locator('[data-view="models"]').click()
    expect(page.locator("#models-table-wrap table")).to_be_visible()
    visit("Representative Models")

    page.locator('[data-view="archetypes"]').click()
    expect(page.locator("#arch-content table")).to_be_visible()
    page.locator(".arch-open").first.click()
    expect(page.locator("#arch-detail")).to_be_visible()
    visit("Building Archetypes, detail open")

    page.locator('[data-view="across-canada"]').click()
    expect(page.locator("#across-content table")).to_be_visible()
    visit("Across-Canada")
    page.select_option("#across-fuel", "gas")
    expect(page.locator("#across-content table")).to_be_visible()
    visit("Across-Canada, natural gas")
    page.select_option("#across-fuel", "electricity")
    page.locator('[data-across-tab="spark"]').click()
    expect(page.locator("#spark-content table")).to_be_visible()
    visit("Across-Canada, spark gap")

    page.locator('[data-view="rates"]').click()
    page.locator(".rate-card .compare-add").nth(0).click()
    page.locator('[data-view="rates"]').click()
    page.locator(".rate-card .compare-add").nth(1).click()
    expect(page.locator(".comparison-table")).to_be_visible()
    visit("Compare")
    for tariff in (ULO_TARIFF, TIERED_TARIFF):
        page.locator('[data-view="rates"]').click()
        _card(page, tariff).locator(".compare-add").click()
    expect(page.locator(".compare-charts .tou-strip")).to_be_visible()
    visit("Compare, time-of-use hours and energy blocks")

    page.locator('[data-view="calculator"]').click()
    expect(page.locator("#calc-tariff")).to_be_visible()
    visit("Calculator")
    # Select Toronto Hydro Residential Tiered (id=9103), calculate 1,000 kWh so totals and breakdown table are audited.
    page.select_option("#calc-province", "ON")
    page.select_option("#calc-tariff", "9103")
    page.fill("#calc-energy", "1000")
    page.locator("#calc-submit").click()
    expect(page.locator(".calc-totals-grid")).to_be_visible()
    expect(page.locator("#calc-results table")).to_be_visible()
    visit("Calculator, result shown")
    page.locator("#calc-mode-interval").click()
    expect(page.locator("#calc-file-input")).to_be_visible()
    visit("Calculator, interval upload")
    page.locator("#calc-mode-manual").click()

    page.locator('[data-view="downloads"]').click()
    expect(page.locator("#downloads-content table")).to_be_visible()
    visit("Downloads")


# Tariffs of the frozen Rate History records whose details show the decision 180 pictures: reviewed Ontario
# ultra-low overnight hours, gas delivery blocks and seasonal RPP tiers.
ULO_TARIFF = "Residential -- Ultra-Low Overnight (ULO)"
BLOCKS_TARIFF = "Rate 6 General Service (EGD Rate Zone)"
TIERED_TARIFF = "Residential -- Tiered Pricing"


def _card(page, tariff):
    return page.locator(".rate-card").filter(
        has=page.locator(".card-title", has_text=re.compile(f"^{re.escape(tariff)}$")))


def _every_view(page):
    """Audits every view and opened state (walk_views); returns the failing checks per state."""
    reports = {}

    def audit(state):
        reports[state] = {key: items for key, items in page.evaluate(AUDIT).items() if items}

    walk_views(page, audit)
    return {state: report for state, report in reports.items() if report}


# WCAG 1.4.12 Text Spacing: the spacing a reader may set (line height 1.5, paragraph spacing 2, letter spacing 0.12 and
# word spacing 0.16 times the font size) must not cut off any text.
TEXT_SPACING = ("* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }"
                " p { margin-bottom: 2em !important; }")
# Returns the shown elements whose text a clipping box cuts off (overflow hidden or clip, ellipsis included), and a
# page that scrolls sideways. Text hidden on purpose for screen readers (1 px boxes, clip rectangles) is left out.
CLIPPED_TEXT = r"""() => {
  const out = [];
  const shown = el => {
    if (el.closest('[hidden], [aria-hidden="true"]')) return false;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.display === 'none' || s.visibility === 'hidden') return false;
    }
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const hiddenOnPurpose = el => {
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const s = getComputedStyle(n), r = n.getBoundingClientRect();
      if ((s.clip && s.clip !== 'auto') || (r.width <= 1 && r.height <= 1)) return true;
    }
    return false;
  };
  const describe = el => {
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    const text = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
    return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${cls ? '.' + cls : ''} "${text.slice(0, 40)}"`;
  };
  for (const el of document.body.querySelectorAll('*')) {
    if (!el.textContent.trim() || !shown(el) || hiddenOnPurpose(el)) continue;
    const s = getComputedStyle(el);
    const cutX = ['hidden', 'clip'].includes(s.overflowX) && el.scrollWidth > el.clientWidth + 1;
    const cutY = ['hidden', 'clip'].includes(s.overflowY) && el.scrollHeight > el.clientHeight + 1;
    if (cutX || cutY) out.push(`${describe(el)} ${el.scrollWidth}x${el.scrollHeight} > ${el.clientWidth}x${el.clientHeight}`);
  }
  if (document.documentElement.scrollWidth > window.innerWidth + 1) {
    out.push(`page scrolls sideways: ${document.documentElement.scrollWidth}px > ${window.innerWidth}px`);
  }
  return out;
}"""


@pytest.mark.parametrize("lang", ["en", "fr"])
@pytest.mark.parametrize("width", [1280, 320])
def test_every_view_passes_the_automated_wcag_checks(open_site, width, lang):
    page, errors = open_site(width=width, lang=lang)
    assert page.evaluate("document.documentElement.lang") == lang
    failures = _every_view(page)
    assert not failures, json.dumps(failures, indent=1, ensure_ascii=False)
    assert not errors


@pytest.mark.parametrize(("width", "lang"), [(1280, "en"), (683, "fr"), (320, "fr")])
def test_text_spacing_cuts_off_no_text(open_site, width, lang):
    """WCAG 1.4.12: with the reader's text spacing, no text in any view or opened state is cut off and the page does
    not scroll sideways. 683 px is a 1366 px screen zoomed to 200% (1.4.4), still in the desktop layout; the French
    phone page has the longest lines. Overlapping text is left to the manual review."""
    page, errors = open_site(width=width, lang=lang)
    page.add_style_tag(content=TEXT_SPACING)
    reports = {}

    def audit(state):
        found = page.evaluate(CLIPPED_TEXT)
        if found:
            reports[state] = found

    walk_views(page, audit)
    assert not reports, json.dumps(reports, indent=1, ensure_ascii=False)
    assert not errors


# Forced colours (Windows High Contrast; 2026-12-10): the browser drops author fills, so the current view and a pressed
# sub-tab must still differ from their neighbours (shown with the system highlight), the heatmap keeps its data colours
# and the market charts keep their white background behind their own colours.
FORCED_STATES = r"""() => {
  const look = el => { const s = getComputedStyle(el); return `${s.backgroundColor} / ${s.color}`; };
  const out = {};
  for (const [name, selector, chosen] of [
      ['nav', '.nav-tab', el => el.classList.contains('active')],
      ['across', '.across-subtab', el => el.getAttribute('aria-pressed') === 'true'],
      ['history', '.rh-subtab', el => el.getAttribute('aria-pressed') === 'true']]) {
    const all = [...document.querySelectorAll(selector)];
    out[name] = {on: [...new Set(all.filter(chosen).map(look))], off: [...new Set(all.filter(el => !chosen(el)).map(look))]};
  }
  return out;
}"""


def test_forced_colours_keep_the_current_view_pressed_tabs_and_chart_colours(open_site):
    page, errors = open_site()
    page.emulate_media(forced_colors="active")
    page.locator('[data-view="rate-history"]').click()
    expect(page.locator("#rh-chart svg").first).to_be_visible()
    page.locator('.rh-subtab[data-rh-family="market"]').click()  # no sub-tab is pressed until one is chosen
    expect(page.locator('.rh-subtab[data-rh-family="market"]')).to_have_attribute("aria-pressed", "true")
    for name, look in page.evaluate(FORCED_STATES).items():
        assert len(look["on"]) == 1 and look["on"][0] not in look["off"], (name, look)
    expect(page.locator("#rh-chart .rh-svg").first).to_be_visible()
    assert page.locator(".rh-swatch").evaluate_all(
        "keys => new Set(keys.map(key => getComputedStyle(key).backgroundColor)).size") > 1
    assert page.locator(".rh-svg").first.evaluate("svg => getComputedStyle(svg).backgroundColor") == WHITE
    page.locator('[data-view="market"]').click()
    expect(page.locator(".market-headline-value")).to_be_visible()
    cells = page.locator(".heatmap-cell").evaluate_all(
        "cells => new Set(cells.map(cell => getComputedStyle(cell).backgroundColor)).size")
    assert cells > 2
    assert page.locator("canvas").evaluate_all(
        "canvases => canvases.map(canvas => getComputedStyle(canvas).backgroundColor)") == [WHITE] * 2
    page.locator('[data-view="archetypes"]').click()
    page.locator(".arch-open").first.click()
    expect(page.locator("#arch-detail .arch-chart")).to_be_visible()
    assert page.locator("#arch-detail .arch-chart").evaluate("svg => getComputedStyle(svg).backgroundColor") == WHITE
    keys = page.locator("#arch-detail .arch-key").evaluate_all(
        "keys => keys.map(key => getComputedStyle(key, '::before').backgroundColor)")
    assert keys and all(key not in (WHITE, "rgba(0, 0, 0, 0)") for key in keys)  # each key keeps its fuel colour
    assert not errors


WHITE = "rgb(255, 255, 255)"


def test_heatmap_values_are_offered_as_a_table(open_site):
    page, errors = open_site()
    page.locator('[data-view="market"]').click()
    expect(page.get_by_role("img", name=re.compile(r"^Heatmap of the average price"))).to_be_visible()
    table = page.locator(".heatmap-table")
    expect(table).to_be_hidden()  # closed by default: the page stays as compact as before
    page.locator(".heatmap-values summary").click()
    expect(table.locator("thead th")).to_have_count(25)
    rows = table.locator("tbody tr")
    expect(rows).to_have_count(page.locator(".heatmap-month-label").count())
    cells = page.locator(".heatmap-cell")
    first = cells.first.get_attribute("title")
    shown = rows.first.locator("td").first.inner_text()
    assert ("no observations" in first and shown == "\u2013") or f"{shown} \u00a2/kWh" in first
    page.select_option("#market-day-type", "weekend")  # a re-render keeps the table open
    expect(table.first).to_be_visible()
    assert not errors


def test_keyboard_paths_skip_link_views_filters_and_details(open_site):
    page, errors = open_site()
    page.keyboard.press("Tab")
    skip = page.locator(".skip-link")
    expect(skip).to_be_focused()
    expect(skip).to_be_in_viewport()
    page.keyboard.press("Enter")
    expect(page.locator("#main-content")).to_be_focused()

    current = page.locator('.nav-tab[aria-current="page"]')
    expect(current).to_have_count(1)
    expect(current).to_have_attribute("data-view", "rates")
    page.locator('[data-view="models"]').click()
    expect(current).to_have_count(1)
    expect(current).to_have_attribute("data-view", "models")
    page.locator('[data-view="rates"]').click()

    # A filter is named by its visible label and its current choice, and opens, closes and returns by keyboard.
    province = page.get_by_role("button", name="Province All Provinces", exact=True)
    expect(province).to_have_attribute("aria-expanded", "false")
    province.focus()
    page.keyboard.press("Enter")
    expect(province).to_have_attribute("aria-expanded", "true")
    expect(page.get_by_role("textbox", name="Search provinces")).to_be_focused()
    page.keyboard.press("Escape")
    expect(province).to_have_attribute("aria-expanded", "false")
    expect(page.locator("#filter-province-list")).to_be_hidden()
    expect(province).to_be_focused()
    fuel = page.locator("#filter-fuel-btn")
    fuel.focus()
    page.keyboard.press("Enter")
    expect(page.locator("#filter-fuel-list")).to_be_visible()
    for _ in range(page.locator("#filter-fuel-list input").count() + 1):
        page.keyboard.press("Tab")  # through the options and out of the list, which closes it
    expect(page.locator("#filter-fuel-list")).to_be_hidden()
    expect(fuel).to_have_attribute("aria-expanded", "false")

    # The card title opens the named details window; focus stays inside it and returns to the title.
    title = page.locator(".rate-card .card-title").first
    title.focus()
    page.keyboard.press("Enter")
    dialog = page.get_by_role("dialog", name=title.inner_text(), exact=True)
    expect(dialog).to_be_visible()
    expect(dialog).to_have_attribute("aria-modal", "true")
    expect(page.get_by_role("button", name="Close details", exact=True)).to_be_focused()
    page.keyboard.press("Shift+Tab")
    assert page.evaluate("document.querySelector('#modal-overlay .modal').contains(document.activeElement)")
    page.keyboard.press("Tab")
    expect(page.locator("#modal-close")).to_be_focused()
    page.keyboard.press("Escape")
    expect(page.locator("#modal-overlay")).to_be_hidden()
    expect(title).to_be_focused()

    # Every keyboard stop from the top of the page shows a focus indicator.
    page.locator(".skip-link").focus()
    missing = []
    for _ in range(40):
        page.keyboard.press("Tab")
        state = page.evaluate("""() => {
            const el = document.activeElement, s = getComputedStyle(el);
            const ring = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1) || s.boxShadow !== 'none';
            return {ring, what: el.tagName + (el.id ? '#' + el.id : '') + ' ' + (el.innerText || '').slice(0, 30)};
        }""")
        if not state["ring"]:
            missing.append(state["what"])
    assert not missing
    assert not errors


# Records what the page's Content Security Policy blocks; registered before any page script runs.
CSP_LISTENER = """window.__cspBlocked = [];
document.addEventListener('securitypolicyviolation',
    e => window.__cspBlocked.push(e.effectiveDirective + ' ' + (e.blockedURI || 'inline')));"""


def test_every_view_loads_nothing_from_other_sites_and_obeys_its_csp(browser, model_template, files):  # noqa: F811
    """Interval contract D17 (owner decision 185, 2026-12-11): the chart library is served by the site itself
    (site/vendor) and the Content Security Policy allows scripts and data from this site only. Every view and opened
    state is walked with the real library: no request leaves the site and the policy blocks nothing."""
    outside = []
    context, page, errors = new_page(browser, model_template, files=files, init_script=CSP_LISTENER,
                                     outside=outside)
    try:
        policy = page.locator('meta[http-equiv="Content-Security-Policy"]').get_attribute("content")
        assert "script-src 'self';" in policy and "connect-src 'self';" in policy and "object-src 'none'" in policy
        assert page.evaluate("typeof Chart") == "function"
        walk_views(page, lambda state: None)
        page.locator('[data-view="market"]').click()
        expect(page.locator("#market-monthly-canvas")).to_be_visible()  # drawn by the library, no fallback notice
        expect(page.locator(".market-chart-notice")).to_have_count(0)
        assert outside == []
        assert page.evaluate("window.__cspBlocked") == []
        assert not errors
    finally:
        context.close()
