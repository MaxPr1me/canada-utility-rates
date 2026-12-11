"""The site's third-party scripts are served by the site itself, unchanged (interval contract D17, owner decision 185
of 2026-12-11).

site/vendor/manifest.json lists every vendored file with the SHA-256 of the official package's file, and index.html
loads scripts and styles from this site only, under a Content Security Policy that allows scripts from this site only.
The browser walk of every view with the real library is in tests/test_site_accessibility.py.
"""
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
VENDOR = SITE / "vendor"


def test_vendored_files_are_the_published_files_listed_in_the_manifest():
    manifest = json.loads((VENDOR / "manifest.json").read_text(encoding="utf-8"))
    listed = {}
    for name, package in manifest["packages"].items():
        assert re.fullmatch(r"\d+\.\d+\.\d+", package["version"]) and package["license"], name
        assert package["source"].startswith("https://registry.npmjs.org/"), name
        assert package["integrity"].startswith("sha512-"), name
        listed.update(package["files"])
    on_disk = {path.relative_to(VENDOR).as_posix() for path in VENDOR.rglob("*") if path.is_file()}
    assert on_disk - {"manifest.json"} == set(listed)
    for relative, digest in listed.items():
        assert hashlib.sha256((VENDOR / relative).read_bytes()).hexdigest() == digest, relative
    # Git must not rewrite their line endings on checkout, or the digests would change.
    assert "site/vendor/** -text" in (ROOT / ".gitattributes").read_text(encoding="utf-8").splitlines()


def test_index_loads_from_this_site_only_under_its_content_security_policy():
    html = (SITE / "index.html").read_text(encoding="utf-8")
    sources = re.findall(r'<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"', html)
    assert "vendor/chart.js/chart.umd.min.js" in sources
    assert all(not re.match(r"[a-z][a-z0-9+.-]*:|//", source, re.I) for source in sources), sources
    policy = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]+)"', html).group(1)
    directives = dict(part.strip().split(" ", 1) for part in policy.split(";") if part.strip())
    assert directives["script-src"] == "'self'"  # no inline script, no eval, no other site
    assert directives["default-src"] == "'self'" and directives["connect-src"] == "'self'"
    assert directives["object-src"] == "'none'" and directives["base-uri"] == "'self'"
    # A policy set by a meta element covers only what comes after it.
    assert html.index("Content-Security-Policy") < min(html.index("<script"), html.index("<link"))
