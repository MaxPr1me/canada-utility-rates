"""The Downloads tab (owner decision 176, 2026-12-11): the newest published download package, from the
data/downloads.json that Deploy Site writes (scripts/describe_downloads.py). Offline, on a frozen description."""
import pytest
from playwright.sync_api import expect

from tests.test_across_canada import model_template  # noqa: F401
from tests.test_rate_history_site import ALL_FILES, browser, new_page  # noqa: F401

TAG = "data-exports-2026-12-11-1a07874715ee"
DOWNLOAD = f"https://github.com/owner/rates/releases/download/{TAG}"
RELEASES = "https://github.com/owner/rates/releases?q=data-exports&expanded=true"
HASH = "125684d09fa2" + "a" * 52
DOWNLOADS = {
    "schema_version": 1, "generated_at": "2026-12-11T17:40:00+00:00", "releases_url": RELEASES, "packages": 8,
    "latest": {
        "tag": TAG, "title": "Data exports 2026-12-11", "as_of": "2026-12-11", "published_at": "2026-12-11T16:45:00Z",
        "schema_version": 1, "url": f"https://github.com/owner/rates/releases/tag/{TAG}",
        "manifest_url": f"{DOWNLOAD}/manifest.json",
        "counts": {"current_tariffs": 990, "current_components": 11118, "tariff_versions": 1439, "corrections": 0,
                   "models": 91},
        "files": [
            {"name": "tariffs-current.csv.gz", "format": "csv+gzip", "bytes": 840604, "records": 11118,
             "sha256": HASH, "description": "Current live tariffs, one row per charge.",
             "url": f"{DOWNLOAD}/tariffs-current.csv.gz"},
            {"name": "tariff-corrections.jsonl.gz", "format": "jsonl+gzip", "bytes": 20, "records": 0,
             "sha256": "9ceffb731033" + "b" * 52, "description": "Same-date corrections.",
             "url": f"{DOWNLOAD}/tariff-corrections.jsonl.gz"},
            # Never written by describe_downloads.py: the page must still show it as text, never as markup or a link.
            {"name": "odd.csv", "format": "csv", "bytes": 1, "records": 1, "sha256": "c" * 64,
             "description": "<img src=x onerror=alert(1)>", "url": "javascript:alert(1)"},
        ],
    },
}


@pytest.fixture
def open_site(browser, model_template):  # noqa: F811
    contexts = []

    def open_page(downloads=DOWNLOADS, lang="en", width=1280):
        files = dict(ALL_FILES)
        if downloads is not None:
            files["data/downloads.json"] = downloads
        context, page, errors = new_page(browser, model_template, files=files, width=width,
                                         hash_="?lang=fr" if lang == "fr" else "")
        contexts.append(context)
        expect(page.locator(".nav-tab").last).to_have_attribute("data-view", "downloads")
        page.locator('[data-view="downloads"]').click()
        expect(page.locator("#view-downloads")).to_be_visible()
        return page, errors

    yield open_page
    for context in contexts:
        context.close()


def _text(locator):
    return " ".join(locator.inner_text().replace("\u00a0", " ").replace("\u202f", " ").split())


def test_the_tab_lists_the_newest_package_with_its_files_and_digests(open_site):
    page, errors = open_site()
    latest = page.locator(".downloads-latest")
    expect(latest.locator("h3")).to_have_text("Newest package")
    assert (f"Package {TAG} (data as of December 11, 2026, published December 11, 2026)."
            in _text(latest.locator("p").first))
    assert _text(latest.locator("p").nth(1)) == ("It holds 990 current live tariffs with 11,118 charges, 1,439 stored "
                                                 "live versions, 0 same-date corrections and 91 representative models.")
    rows = latest.locator("tbody tr")
    expect(rows).to_have_count(3)
    first = rows.nth(0)
    link = first.locator("th a")
    assert (link.get_attribute("href"), link.get_attribute("download")) == (f"{DOWNLOAD}/tariffs-current.csv.gz", "")
    assert [_text(cell) for cell in first.locator("td").all()] == [
        "Current live tariffs, one row per charge.", "csv+gzip", "840.6 kB", "11,118", HASH]
    assert [_text(cell) for cell in rows.nth(1).locator("td").all()][2:4] == ["20 bytes", "0"]
    # Data never becomes markup or a script link.
    odd = rows.nth(2)
    expect(odd.locator("a")).to_have_count(0)
    expect(odd.locator("img")).to_have_count(0)
    assert _text(odd.locator("td").first) == "<img src=x onerror=alert(1)>"
    links = {_text(a): a.get_attribute("href") for a in latest.locator(".downloads-links a").all()}
    assert links == {
        "Package description (manifest.json): every file with its SHA-256, record count and source":
            f"{DOWNLOAD}/manifest.json",
        "Release page of this package": f"https://github.com/owner/rates/releases/tag/{TAG}",
        "Every published package (8)": RELEASES,
    }
    page.locator(".downloads-check summary").click()
    expect(page.locator(".downloads-check code").first).to_have_text("certutil -hashfile tariffs-current.csv.gz SHA256")
    assert not errors


def test_without_a_description_the_tab_says_where_packages_are_listed(open_site):
    page, errors = open_site(downloads=None)  # a local copy: Deploy Site has not written the file
    notice = page.locator(".downloads-notice")
    expect(notice).to_contain_text("The newest download package is listed here once the site is published")
    expect(page.locator("#downloads-content table")).to_have_count(0)
    expect(notice.locator("a")).to_have_count(0)  # the saved deployment settings name no repository
    assert not errors


def test_the_french_tab_formats_numbers_and_dates_and_keeps_source_text_in_english(open_site):
    page, errors = open_site(lang="fr")
    latest = page.locator(".downloads-latest")
    expect(latest.locator("h3")).to_have_text("Paquet le plus récent")
    assert "(données au 11 décembre 2026, publié le 11 décembre 2026)." in _text(latest.locator("p").first)
    first = latest.locator("tbody tr").first
    assert [_text(cell) for cell in first.locator("td").all()][2:4] == ["840,6 ko", "11 118"]
    assert first.locator("td").first.get_attribute("lang") == "en"  # the package's own description
    expect(latest.locator(".downloads-links a").last).to_have_text("Tous les paquets publiés (8)")
    assert page.evaluate("window.CUC_I18N.missing()") == []
    assert not errors


def test_a_problem_written_at_deploy_is_shown_with_the_release_list(open_site):
    problem = {"schema_version": 1, "releases_url": RELEASES, "packages": 0, "latest": None,
               "problem": "no download package has been published yet"}
    page, errors = open_site(downloads=problem, lang="fr")
    notice = page.locator(".downloads-notice")
    expect(notice.locator("a")).to_have_attribute("href", RELEASES)
    expect(notice.locator("a")).to_have_text("Voir tous les paquets de téléchargement publiés")
    reason = notice.locator(".downloads-problem span")
    expect(reason).to_have_text("no download package has been published yet")
    assert reason.get_attribute("lang") == "en"
    assert not errors
