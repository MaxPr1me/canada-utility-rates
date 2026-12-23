"""Bilingual interface checks (English/French; project completion brief section 11, 2026-12-09).

site/js/i18n.js takes the page language from ?lang=fr. English interface text is its own lookup key: t("...") and
tp("one", "other", n) in the view scripts, data-i18n, data-i18n-html and data-i18n-attr in index.html. The French
entries are in site/js/i18n/fr-*.js (strict JSON inside addFrench). These checks keep both languages complete:

* every key the scripts or the page use has a French entry with the same {placeholders}; no entry is unused or
  defined twice with different text, and translated markup keeps its elements;
* walking every view in French leaves no key without a French entry (CUC_I18N.missing) and no page error;
* in the test-only pseudo language (every translated text wrapped in markers), no visible interface text of a
  translated view bypasses t(). Source evidence (tariff, charge and utility names, values with their units,
  eligibility and quoted text) stays as published: it is marked lang="en" or found in the served data.

A view's states join PSEUDO_CHECKED_STATES once its script uses t() throughout (since 2026-12-09: every view).
"""
from __future__ import annotations

import json
import os
import re
from pathlib import Path
from types import SimpleNamespace

import pytest
from playwright.sync_api import expect

from tests.test_across_canada import model_template  # noqa: F401
from tests.test_alberta_market import built  # noqa: F401
from tests.test_archetypes_site import document  # noqa: F401
from tests.test_rate_history_site import EVENTS, NOW, RATES, SERIES, browser, make_route  # noqa: F401
from tests.test_site_accessibility import files, open_site, walk_views  # noqa: F401
from tests.test_spark_gap import inputs, result  # noqa: F401

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
DICTIONARIES = sorted((SITE / "js" / "i18n").glob("fr-*.js"))
LITERAL = r'"(?:[^"\\\n]|\\.)*"'
STRINGS = rf"{LITERAL}(?:\s*\+\s*{LITERAL})*"
# Literal keys only: t("...") and tp("one", "other", n). A key built at run time is caught by the French walk.
T_CALL = re.compile(rf"(?<![\w$.])t\(\s*({STRINGS})\s*[,)]")
TP_CALL = re.compile(rf"(?<![\w$.])tp\(\s*({STRINGS})\s*,\s*({STRINGS})\s*,")
PLACEHOLDERS = re.compile(r"\{(\w+)\}")
PSEUDO = "window.CUC_I18N_PSEUDO = true;"

# States of tests/test_site_accessibility.walk_views (every view and opened state) plus the Copy dialog. While a view
# is being changed, CUC_I18N_STATES="State A;State B" checks just those states (a local run, never CI).
PSEUDO_CHECKED_STATES = set(filter(None, os.environ.get("CUC_I18N_STATES", "").split(";"))) or {
    "Rate Browser", "Rate Browser, province list open", "Rate Browser, details window", "Rate History",
    "Market Pricing, Ontario", "Market Pricing, Alberta", "Representative Models", "Building Archetypes, detail open",
    "Across-Canada", "Across-Canada, natural gas", "Across-Canada, spark gap", "Compare",
    "Calculator", "Calculator, result shown", "Calculator, interval upload", "Downloads", "Copy dialog",
}
# Words that are the same in both languages: units, and Intl's French month and day abbreviations.
NEUTRAL_WORDS = {"kWh", "kW", "kVA", "kVAh", "MWh", "GJ", "m", "m³", "m²", "Mo", "kWh/mois"}
FRENCH_CALENDAR = {"janv", "janvier", "févr", "février", "mars", "avr", "avril", "mai", "juin", "juill", "juillet",
                   "août", "sept", "septembre", "oct", "octobre", "nov", "novembre", "déc", "décembre", "er", "lun",
                   "lundi", "mar", "mardi", "mer", "mercredi", "jeu", "jeudi", "ven", "vendredi", "sam", "samedi",
                   "dim", "dimanche"}

VISIBLE_TEXT = r"""() => {
  const out = [];
  const shown = el => el.getClientRects().length > 0 && !el.closest('[hidden], [aria-hidden="true"]')
    && getComputedStyle(el).visibility !== 'hidden';
  const source = el => Boolean(el.closest('[lang="en"]'));
  const norm = s => s.replace(/\s+/g, ' ').trim();
  // Text outside the pseudo markers, with the marker depth carried from one text node to the next: a translated
  // sentence can hold other translated texts and span several nodes (a link inside translated markup).
  let depth = 0;
  const unmarked = text => {
    let rest = '';
    for (const ch of text) {
      if (ch === '\u27e6') { depth += 1; rest += ' '; }
      else if (ch === '\u27e7') { depth = Math.max(0, depth - 1); rest += ' '; }
      else rest += depth > 0 ? ' ' : ch;
    }
    return norm(rest);
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    if (!el || el.closest('script, style, option, textarea')) continue;
    const rest = unmarked(node.textContent);
    const text = norm(node.textContent);
    if (!text || !shown(el)) continue;
    out.push({text, rest, source: source(el), where: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '')});
  }
  const value = text => { depth = 0; return {text: norm(text), rest: unmarked(text)}; };
  for (const select of document.querySelectorAll('select')) {
    if (!shown(select)) continue;
    for (const option of select.options) {
      out.push({...value(option.textContent), source: source(option), where: 'option'});
    }
  }
  for (const el of document.querySelectorAll('[aria-label], [title], [placeholder], [alt]')) {
    if (!shown(el)) continue;
    for (const name of ['aria-label', 'title', 'placeholder', 'alt']) {
      const attribute = (el.getAttribute(name) || '').trim();
      if (attribute) out.push({...value(attribute), source: source(el), where: `${el.tagName.toLowerCase()}[${name}]`});
    }
  }
  out.push({...value(document.title), source: false, where: 'title'});
  return out;
}"""

HTML_KEYS = r"""html => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
  const keys = {};
  doc.querySelectorAll('[data-i18n]').forEach(n => { keys[n.getAttribute('data-i18n') || norm(n.textContent)] = 'data-i18n'; });
  doc.querySelectorAll('[data-i18n-html]').forEach(n => { keys[norm(n.innerHTML)] = 'data-i18n-html'; });
  doc.querySelectorAll('[data-i18n-attr]').forEach(n => n.getAttribute('data-i18n-attr').split(/\s+/).filter(Boolean)
    .forEach(name => { const value = n.getAttribute(name); if (value) keys[norm(value)] = 'data-i18n-attr ' + name; }));
  keys[norm(doc.title)] = 'title';
  return keys;
}"""


def _strings(source):
    return "".join(json.loads(part) for part in re.findall(LITERAL, source))


def french_entries():
    """{file name: {English: French}}; a key repeated inside one dictionary fails."""
    def pairs(items):
        seen = {}
        for key, value in items:
            assert key not in seen, f"duplicate key {key!r}"
            seen[key] = value
        return seen

    out = {}
    for path in DICTIONARIES:
        text = path.read_text(encoding="utf-8")
        body = text[text.index("addFrench(") + len("addFrench("):text.rindex(");")]
        out[path.name] = json.loads(body, object_pairs_hook=pairs)
    return out


def code_keys():
    """{English key: "file:line"} of every literal t() and tp() call in the view scripts."""
    keys = {}
    for path in sorted((SITE / "js").glob("*.js")):
        if path.name in ("i18n.js", "i18n-apply.js"):  # they define t(), never call it with a key
            continue
        text = path.read_text(encoding="utf-8")
        for pattern in (T_CALL, TP_CALL):
            for match in pattern.finditer(text):
                where = f"{path.name}:{text.count(chr(10), 0, match.start()) + 1}"
                for group in match.groups():
                    keys.setdefault(_strings(group), where)
    return keys


@pytest.fixture(scope="module")
def html_keys(browser):  # noqa: F811
    """{key: kind} of the marked static text of index.html, serialized exactly as the browser does."""
    context = browser.new_context()
    page = context.new_page()
    keys = page.evaluate(HTML_KEYS, (SITE / "index.html").read_text(encoding="utf-8"))
    context.close()
    return keys


def test_french_dictionaries_are_strict_json_with_matching_placeholders():
    entries = french_entries()
    assert [path.name for path in DICTIONARIES] == sorted(entries)
    problems, values = [], {}
    for name, table in entries.items():
        for key, french in table.items():
            if not isinstance(french, str) or not french.strip() or key != key.strip():
                problems.append(f"{name}: {key!r}: empty value or padded key")
            elif sorted(PLACEHOLDERS.findall(key)) != sorted(PLACEHOLDERS.findall(french)):
                problems.append(f"{name}: {key!r}: placeholders differ in {french!r}")
            if key in values and values[key][1] != french:
                problems.append(f"{name}: {key!r} differs from {values[key][0]}")
            values.setdefault(key, (name, french))
    assert not problems, "\n".join(problems)


def test_every_interface_text_has_a_french_entry(html_keys):
    french = {key for table in french_entries().values() for key in table}
    used = {**{key: where for key, where in code_keys().items()}, **{key: f"index.html {kind}" for key, kind in html_keys.items()}}
    missing = {key: where for key, where in used.items() if key not in french}
    assert not missing, "No French entry (add them to site/js/i18n/fr-*.js):\n" + "\n".join(
        f"{where}: {json.dumps(key, ensure_ascii=False)}" for key, where in sorted(missing.items(), key=lambda kv: kv[1]))


def test_no_french_entry_is_unused(html_keys):
    used = set(code_keys()) | set(html_keys)
    unused = [f"{name}: {json.dumps(key, ensure_ascii=False)}" for name, table in french_entries().items()
              for key in table if key not in used]
    assert not unused, "French entries no script or page uses:\n" + "\n".join(unused)


def test_translated_markup_keeps_its_elements(html_keys):
    """A data-i18n-html translation keeps the elements, ids and links the scripts and readers rely on."""
    french = {key: value for table in french_entries().values() for key, value in table.items()}
    shape = re.compile(r"<(\w+)|\bid=\"([^\"]+)\"|\bhref=\"([^\"]+)\"")
    for key, kind in html_keys.items():
        if kind == "data-i18n-html" and key in french:
            assert shape.findall(key) == shape.findall(french[key]), key


def test_french_page_sets_language_title_and_language_link(open_site):  # noqa: F811
    page, errors = open_site(lang="fr")
    assert page.evaluate("document.documentElement.lang") == "fr"
    assert page.title() == "Tarifs des services publics du Canada"
    expect(page.locator('.nav-tab[data-view="rates"]')).to_have_text("Explorateur de tarifs")
    link = page.locator("#lang-toggle")
    expect(link).to_be_visible()  # owner decision 175 (2026-12-11)
    assert (link.text_content(), link.get_attribute("lang"), link.get_attribute("hreflang")) == ("English", "en", "en")
    assert link.get_attribute("href") == "/"
    page.locator('[data-view="rate-history"]').click()
    expect(page.locator("#rh-chart svg").first).to_be_visible()
    page.evaluate("location.hash = '#rate-history'")  # Rate History then rewrites it with replaceState (no event)
    expect(page.locator("#rh-chart svg").first).to_be_visible()
    route = page.evaluate("location.pathname + location.search + location.hash")
    assert route.startswith("/?lang=fr#rate-history")
    link.dispatch_event("focus")
    assert link.get_attribute("href") == route.replace("?lang=fr", "")
    assert not errors

    english, errors = open_site()
    assert english.evaluate("document.documentElement.lang") == "en"
    link = english.locator("#lang-toggle")
    assert (link.text_content(), link.get_attribute("lang"), link.get_attribute("href")) == ("Français", "fr", "/?lang=fr")
    assert not errors


def test_french_walk_has_no_missing_translation_or_page_error(open_site):  # noqa: F811
    page, errors = open_site(lang="fr")
    walk_views(page, lambda state: None)
    assert page.evaluate("window.CUC_I18N.missing()") == []
    assert page.evaluate("window.CUC_I18N.conflicts()") == []
    assert not errors


@pytest.mark.parametrize("width", [1280, 320])
def test_language_link_shows_at_the_top_right(open_site, width):  # noqa: F811
    """Shown since owner decision 175 (2026-12-11): it sits above the title, 24 px or taller, and is the first stop
    after the skip link."""
    for lang, text in (("en", "Fran\u00e7ais"), ("fr", "English")):
        page, errors = open_site(width=width, lang=lang)
        expect(page.locator("#lang-toggle")).to_be_visible()
        link, title = page.locator("#lang-toggle").bounding_box(), page.locator("header h1").bounding_box()
        assert link["height"] >= 24 and link["y"] + link["height"] <= title["y"]
        assert link["x"] + link["width"] <= width
        page.keyboard.press("Tab")
        page.keyboard.press("Tab")
        expect(page.locator("#lang-toggle")).to_be_focused()
        expect(page.locator("#lang-toggle")).to_have_text(text)
        assert not errors


class _ProjectPath:
    """A route seen without the GitHub Pages project path, so the offline router serves the site under it."""

    def __init__(self, route, prefix):
        self._route = route
        self.request = SimpleNamespace(url=route.request.url.replace(prefix, "/", 1))

    def fulfill(self, **options):
        return self._route.fulfill(**options)


def test_language_switch_keeps_a_github_pages_project_path(browser, model_template, files):  # noqa: F811
    """A project site lives under /<repository>/ (brief section 13): data, French and the language link keep it."""
    prefix = "/canada-utility-rates/"
    documents = {"data/rates.json": RATES, "data/rate_history_series.json": SERIES,
                 "data/rate_history_events.json": EVENTS, "data/representative_models.json": model_template,
                 "data/model_change_history.json": {}, **files}
    inner = make_route(documents, set())
    context = browser.new_context(viewport={"width": 1280, "height": 900}, timezone_id="America/Toronto")
    context.clock.set_fixed_time(NOW)
    context.route("**/*", lambda route: inner(_ProjectPath(route, prefix)))
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(f"http://utility.test{prefix}?lang=fr")
    expect(page.locator(".rate-card")).not_to_have_count(0)
    assert page.evaluate("document.documentElement.lang") == "fr"
    link = page.locator("#lang-toggle")
    assert link.get_attribute("href") == prefix
    page.locator('[data-view="rate-history"]').click()
    expect(page.locator("#rh-chart svg").first).to_be_visible()
    page.evaluate("location.hash = '#rate-history'")
    expect(page.locator("#rh-chart svg").first).to_be_visible()
    route = page.evaluate("location.pathname + location.search + location.hash")
    assert route.startswith(f"{prefix}?lang=fr#rate-history")
    link.dispatch_event("focus")
    assert link.get_attribute("href") == route.replace("?lang=fr", "")
    page.locator('[data-view="rates"]').click()  # leaving Rate History drops its address, never the language
    assert page.evaluate("location.pathname + location.search + location.hash") == f"{prefix}?lang=fr"
    assert not errors
    context.close()


def _data_strings(model_template, files):  # noqa: F811
    """Every string value of the documents the pages are served (tests/test_rate_history_site.new_page)."""
    found = set()

    def walk(value):
        if isinstance(value, dict):
            for item in value.values():
                walk(item)
        elif isinstance(value, list):
            for item in value:
                walk(item)
        elif isinstance(value, str) and len(value) >= 3:
            found.add(value)

    for document in (RATES, SERIES, EVENTS, model_template, *files.values()):
        walk(document)
    return sorted(found, key=len, reverse=True)


def _unmarked(text):
    """The text outside the pseudo markers, nested markers included."""
    depth, rest = 0, []
    for char in text:
        if char == "\u27e6":
            depth += 1
        elif char == "\u27e7":
            depth = max(0, depth - 1)
        rest.append(char if depth == 0 and char != "\u27e7" else " ")
    return " ".join("".join(rest).split())


def _untranslated(text, data, rest=None):
    """English words of a visible text that came neither from t() nor from the served data.

    rest is the text outside the markers when the page computed it (VISIBLE_TEXT, markers spanning nodes)."""
    rest = (_unmarked(text) if rest is None else rest).replace("\u2026", " ").strip()
    if not re.search(r"[^\W\d_]{2,}", rest):
        return []
    if any(rest in value for value in data):  # data shown whole or shortened (a truncated source address)
        return []
    for value in data:
        if value in rest:
            rest = rest.replace(value, " ")
    words = re.findall(r"[^\W\d_]+", rest)
    return [word for word in words if len(word) > 1 and not word.isupper() and word not in NEUTRAL_WORDS
            and word.lower().rstrip(".") not in FRENCH_CALENDAR]


def test_pseudo_language_leaves_no_untranslated_interface_text(open_site, model_template, files):  # noqa: F811
    page, errors = open_site(lang="fr", init_script=PSEUDO)
    data = _data_strings(model_template, files)
    problems = {}

    def visit(state):
        if state not in PSEUDO_CHECKED_STATES:
            return
        for item in page.evaluate(VISIBLE_TEXT):
            words = [] if item["source"] else _untranslated(item["text"], data, item.get("rest"))
            if words:
                problems.setdefault(state, []).append(f"{item['where']}: {item['text'][:120]!r} ({', '.join(words)})")

    walk_views(page, visit)
    # The manual-copy dialog: this test page has no clipboard access (an insecure http origin).
    page.locator('[data-view="rates"]').click()
    page.locator(".rate-card .copy-tariff").first.click()
    expect(page.locator("#copy-overlay")).to_be_visible()
    visit("Copy dialog")
    assert not problems, json.dumps(problems, indent=1, ensure_ascii=False)
    assert not [error for error in errors if "Clipboard" not in error]
