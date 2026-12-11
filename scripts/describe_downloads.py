"""Describe the newest published download package for the website's Downloads tab (owner decision 176, 2026-12-11).

Deploy Site runs this before it uploads the site. It lists the repository's GitHub releases, takes the newest
published ``data-exports-*`` release (Data Exports, pipeline/export_packages.py), reads that release's
``manifest.json`` and writes ``site/data/downloads.json`` into the copy being published (git-ignored, never
committed). The tab then shows the package's files with their sizes, record counts and SHA-256 without the visitor's
browser calling the GitHub API, which the site's Content Security Policy (connect-src 'self') would refuse.

Failure behaviour: a deploy never fails because of it. No package yet, an unreachable API or asset, or a manifest that
does not match its release writes ``"latest": null`` with the reason, and the tab shows a notice with the link to every
release. Standard library only (the deploy job installs nothing). The manifest is downloaded without the token: the
asset address redirects to storage that refuses a second credential, and a published package is public.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

SCHEMA_VERSION = 1
TAG = re.compile(r"data-exports-\d{4}-\d{2}-\d{2}-[0-9a-f]{12}")
HTTPS = re.compile(r"https://[^\s\"<>]+")
SHA256 = re.compile(r"[0-9a-f]{64}")
DEFAULT_OUT = Path("site/data/downloads.json")
COUNTS = ("current_tariffs", "current_components", "tariff_versions", "corrections", "models", "model_levels")
FILE_FIELDS = ("name", "format", "bytes", "records", "sha256", "description")


class DescribeError(Exception):
    """A release list or manifest that cannot be used; its message is shown on the tab."""


def releases_page(server: str, repository: str) -> str:
    """Every published download package (the release list filtered on the package tag)."""
    return f"{server}/{repository}/releases?q=data-exports&expanded=true"


def published_packages(releases: list[dict]) -> list[dict]:
    """Published data-exports releases, newest first; drafts and other releases (data-history) are left out."""
    found = [release for release in releases
             if not release.get("draft") and not release.get("prerelease") and release.get("published_at")
             and TAG.fullmatch(release.get("tag_name") or "")]
    return sorted(found, key=lambda release: (release["published_at"], release["tag_name"]), reverse=True)


def describe(release: dict, manifest: dict) -> dict:
    """The tab's entry for one release and its manifest. Raises DescribeError unless they match exactly."""
    tag = release["tag_name"]
    if manifest.get("version") != tag:
        raise DescribeError(f"the manifest of {tag} names the package {manifest.get('version')!r}")
    assets = {asset.get("name"): asset.get("browser_download_url") for asset in release.get("assets") or []}
    files = []
    for entry in manifest.get("files") or []:
        name, url = entry.get("name"), assets.get(entry.get("name"))
        if not isinstance(url, str) or not HTTPS.fullmatch(url):
            raise DescribeError(f"{tag} has no downloadable {name!r}")
        if not SHA256.fullmatch(str(entry.get("sha256") or "")) or not isinstance(entry.get("bytes"), int):
            raise DescribeError(f"the manifest of {tag} gives no size or SHA-256 for {name!r}")
        files.append({**{field: entry.get(field) for field in FILE_FIELDS}, "url": url})
    if not files:
        raise DescribeError(f"the manifest of {tag} lists no file")
    page, manifest_url = release.get("html_url"), assets.get("manifest.json")
    counts = manifest.get("counts") or {}
    return {
        "tag": tag,
        "title": release.get("name") or tag,
        "as_of": manifest.get("as_of"),
        "published_at": release["published_at"],
        "schema_version": manifest.get("schema_version"),
        "url": page if isinstance(page, str) and HTTPS.fullmatch(page) else None,
        "manifest_url": manifest_url if isinstance(manifest_url, str) and HTTPS.fullmatch(manifest_url) else None,
        "counts": {key: counts.get(key) for key in COUNTS if isinstance(counts.get(key), int)},
        "files": files,
    }


def _get(url: str, token: Optional[str] = None) -> bytes:
    headers = {"User-Agent": "canada-utility-rates-deploy", "Accept": "application/vnd.github+json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=30) as response:
        return response.read()


def fetch_releases(api: str, repository: str, token: Optional[str], pages: int = 10) -> list[dict]:
    releases: list[dict] = []
    for page in range(1, pages + 1):
        batch = json.loads(_get(f"{api}/repos/{repository}/releases?per_page=100&page={page}", token))
        if not isinstance(batch, list):
            raise DescribeError("the GitHub release list could not be read")
        releases.extend(batch)
        if len(batch) < 100:
            break
    return releases


def build(repository: Optional[str], api: str, server: str, token: Optional[str]) -> dict:
    """The downloads.json document; never raises: a problem is recorded in it."""
    document = {"schema_version": SCHEMA_VERSION,
                "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                "releases_url": releases_page(server, repository) if repository else None,
                "packages": 0, "latest": None}
    try:
        if not repository or not re.fullmatch(r"[\w.-]+/[\w.-]+", repository):
            raise DescribeError("the repository being published is unknown")
        packages = published_packages(fetch_releases(api, repository, token))
        document["packages"] = len(packages)
        if not packages:
            raise DescribeError("no download package has been published yet")
        newest = packages[0]
        url = next((asset.get("browser_download_url") for asset in newest.get("assets") or []
                    if asset.get("name") == "manifest.json"), None)
        if not isinstance(url, str) or not HTTPS.fullmatch(url):
            raise DescribeError(f"{newest['tag_name']} has no manifest.json")
        document["latest"] = describe(newest, json.loads(_get(url)))
    except (DescribeError, OSError, ValueError, KeyError, TypeError) as exc:
        document["problem"] = str(exc) or type(exc).__name__
    return document


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    parser.add_argument("--repository", default=os.environ.get("GITHUB_REPOSITORY"), help="OWNER/NAME")
    parser.add_argument("--api", default=os.environ.get("GITHUB_API_URL") or "https://api.github.com")
    parser.add_argument("--server", default=os.environ.get("GITHUB_SERVER_URL") or "https://github.com")
    args = parser.parse_args(argv)
    document = build(args.repository, args.api.rstrip("/"), args.server.rstrip("/"),
                     os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN"))
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(document, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    if document["latest"]:
        print(f"Downloads tab: {document['latest']['tag']} ({len(document['latest']['files'])} files)")
    else:
        print(f"::warning title=Downloads tab::No package listed: {document.get('problem')}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
