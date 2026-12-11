"""Copy the canonical history database into this repository: the Monthly Scrape migration mode (owner decision 194,
2026-12-11; the Canmet handover, cutover planned January 25, 2027).

The destination's Monthly Scrape runs this when it is started by hand with ``migrate_from`` (the source OWNER/NAME),
``expected_sha256`` (the SHA-256 of the source rates.db as GitHub shows it) and ``cutoff_scrape_run`` (the newest
scrape run in that database). It keeps the single-writer rule: only the destination's own Monthly Scrape writes its
data-history release, and the source is only read.

It fails closed at the first problem:

1. The source data-history release must hold exactly one uploaded rates.db whose GitHub digest equals
   expected_sha256, and every dated backup must carry a digest. A missing release or asset stops the run: a migration
   never starts an empty database.
2. Each downloaded file must have its listed size and SHA-256. The database must pass PRAGMA integrity_check, and its
   newest scrape run must equal cutoff_scrape_run. Its counts are read with check_db_history.read_stats.
3. In the destination's data-history release, a rates.db or a backup that differs from the source stops the run, so an
   existing history is never overwritten. Identical assets are skipped: a re-run after an interruption resumes, and a
   finished migration runs again as a no-op.
4. Backups are uploaded first, then rates.db, then migration-manifest.json (source and destination, cutoff, digests,
   counts and the run address). Until rates.db is there, the next Monthly Scrape's restore step fails instead of
   reading a half-copied release as a new history.
5. Every published download package (data-exports-*) is copied too (owner decision 198), oldest first, each as a
   draft completed with every asset (digests checked) and then published, never marked latest; a package already
   there is skipped and one that differs stops the copy.

It runs no scrape and writes no site data. Standard library only.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sqlite3
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

sys.path.insert(0, str(Path(__file__).resolve().parent))
import check_db_history  # noqa: E402  (scripts/check_db_history.py: the same checks as every Monthly Scrape)

TAG = "data-history"
DATABASE = "rates.db"
MANIFEST = "migration-manifest.json"
BACKUP = re.compile(r"rates-\d{4}-\d{2}-\d{2}\.db\.gz")
REPOSITORY = re.compile(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+")
SHA256 = re.compile(r"[0-9a-f]{64}")


class MigrationError(Exception):
    """A reason to stop before anything else is uploaded; the message names what to check."""


def _sha256(data: bytes) -> str:
    return "sha256:" + hashlib.sha256(data).hexdigest()


class GitHub:
    """The few GitHub calls the migration needs. Assets are downloaded from their public address without the token:
    that address redirects to storage that refuses a second credential."""

    def __init__(self, token: Optional[str], api: str = "https://api.github.com"):
        self.token, self.api = token, api.rstrip("/")

    def _request(self, url: str, data: Optional[bytes] = None, content_type: Optional[str] = None,
                 auth: bool = True) -> bytes:
        headers = {"User-Agent": "canada-utility-rates-migration", "Accept": "application/vnd.github+json"}
        if auth and self.token:
            headers["Authorization"] = f"Bearer {self.token}"
        if content_type:
            headers["Content-Type"] = content_type
        request = urllib.request.Request(url, data=data, headers=headers, method="POST" if data is not None else "GET")
        with urllib.request.urlopen(request, timeout=300) as response:
            return response.read()

    def release(self, repository: str, tag: str) -> Optional[dict]:
        try:
            return json.loads(self._request(f"{self.api}/repos/{repository}/releases/tags/{tag}"))
        except urllib.error.HTTPError as exc:
            if exc.code == 404:
                return None
            raise MigrationError(f"could not read the {tag} release of {repository} (HTTP {exc.code})") from exc

    def download(self, url: str) -> bytes:
        return self._request(url, auth=False)

    def create_release(self, repository: str, tag: str) -> dict:
        body = {"tag_name": tag, "name": "Data history", "make_latest": "false",
                "body": "Rolling SQLite history written only by the Monthly Scrape workflow; do not delete."}
        return json.loads(self._request(f"{self.api}/repos/{repository}/releases", json.dumps(body).encode(),
                                        "application/json"))

    def upload(self, release: dict, name: str, data: bytes) -> dict:
        target = release["upload_url"].split("{", 1)[0] + "?name=" + urllib.parse.quote(name)
        return json.loads(self._request(target, data, "application/octet-stream"))

    def releases(self, repository: str) -> list[dict]:
        found: list[dict] = []
        for page in range(1, 11):
            batch = json.loads(self._request(f"{self.api}/repos/{repository}/releases?per_page=100&page={page}"))
            found.extend(batch)
            if len(batch) < 100:
                break
        return found

    def create_package(self, repository: str, tag: str, title: str, notes: str) -> dict:
        body = {"tag_name": tag, "name": title, "body": notes, "draft": True, "make_latest": "false"}
        return json.loads(self._request(f"{self.api}/repos/{repository}/releases", json.dumps(body).encode(),
                                        "application/json"))

    def publish(self, repository: str, release: dict) -> dict:
        body = json.dumps({"draft": False, "make_latest": "false"}).encode()
        request = urllib.request.Request(f"{self.api}/repos/{repository}/releases/{release['id']}", data=body,
                                         method="PATCH", headers={
                                             "User-Agent": "canada-utility-rates-migration",
                                             "Accept": "application/vnd.github+json",
                                             "Authorization": f"Bearer {self.token}",
                                             "Content-Type": "application/json"})
        with urllib.request.urlopen(request, timeout=60) as response:
            return json.loads(response.read())


def _assets(release: Optional[dict]) -> dict[str, dict]:
    return {asset["name"]: asset for asset in (release or {}).get("assets") or [] if asset.get("state", "uploaded") == "uploaded"}


def read_source(client, source: str, expected: str) -> tuple[dict, list[str]]:
    """The source release and the asset names to copy (backups by date, then rates.db); checks every digest is listed."""
    release = client.release(source, TAG)
    if release is None:
        raise MigrationError(f"{source} has no {TAG} release: nothing to migrate (a migration never starts an empty "
                             "database)")
    assets = _assets(release)
    database = assets.get(DATABASE)
    if database is None:
        raise MigrationError(f"the {TAG} release of {source} has no uploaded {DATABASE}")
    if database.get("digest") != expected:
        raise MigrationError(f"the {source} {DATABASE} digest is {database.get('digest')!r}, not the expected "
                             f"{expected}; check expected_sha256 against the release page")
    backups = sorted(name for name in assets if BACKUP.fullmatch(name))
    for name in backups:
        if not str(assets[name].get("digest") or "").startswith("sha256:"):
            raise MigrationError(f"the source backup {name} has no SHA-256 digest")
    return release, backups + [DATABASE]


def fetch(client, asset: dict) -> bytes:
    data = client.download(asset["browser_download_url"])
    if len(data) != asset.get("size") or _sha256(data) != asset.get("digest"):
        raise MigrationError(f"{asset['name']} downloaded with size {len(data)} and {_sha256(data)}, but the release "
                             f"lists size {asset.get('size')} and {asset.get('digest')}")
    return data


def check_database(path: Path, cutoff: int) -> dict:
    """check_db_history's integrity check and counts, plus the newest scrape run, which must be the cutoff."""
    try:
        stats = check_db_history.read_stats(path)
    except check_db_history.HistoryCheckError as exc:
        raise MigrationError(f"the source database fails its history check: {exc}") from exc
    connection = sqlite3.connect(f"file:{path.as_posix()}?mode=ro", uri=True)
    try:
        newest = connection.execute("SELECT COALESCE(MAX(id), 0) FROM scrape_runs").fetchone()[0]
    finally:
        connection.close()
    if newest != cutoff:
        raise MigrationError(f"the source database's newest scrape run is {newest}, not the cutoff {cutoff}: the source "
                             "ran again after the freeze, or the cutoff is wrong")
    return {**stats, "newest_scrape_run": newest}


def plan_target(target_release: Optional[dict], copies: dict[str, dict]) -> list[str]:
    """Asset names still to upload, in upload order; refuses anything that would overwrite a different history."""
    existing = _assets(target_release)
    for name, asset in existing.items():
        if name in copies and asset.get("digest") != copies[name].get("digest"):
            raise MigrationError(f"the destination's {TAG} release already has a different {name} "
                                 f"({asset.get('digest')}); an existing history is never overwritten")
    if DATABASE not in existing and any(BACKUP.fullmatch(name) and name not in copies for name in existing):
        raise MigrationError(f"the destination's {TAG} release holds backups the source does not have; it is not a "
                             "copy of this source")
    return [name for name in copies if name not in existing]


def migrate(client, source: str, target: str, expected: str, cutoff: int, run_url: str, workdir: Path,
            now: Optional[str] = None) -> dict:
    """Runs the migration; returns {"uploaded": [...], "skipped": [...], "manifest": {...} or None}."""
    if not REPOSITORY.fullmatch(source) or not REPOSITORY.fullmatch(target):
        raise MigrationError("migrate_from and the destination must both be OWNER/NAME")
    if source.casefold() == target.casefold():
        raise MigrationError("migrate_from names this repository; a migration copies from another repository")
    if not SHA256.fullmatch(expected.removeprefix("sha256:")):
        raise MigrationError("expected_sha256 must be the 64 hexadecimal characters GitHub shows for rates.db")
    expected = "sha256:" + expected.removeprefix("sha256:")
    source_release, names = read_source(client, source, expected)
    copies = {name: _assets(source_release)[name] for name in names}
    target_release = client.release(target, TAG)
    missing = plan_target(target_release, copies)
    target_has_manifest = MANIFEST in _assets(target_release)
    if not missing and target_has_manifest:
        return {"uploaded": [], "skipped": names + [MANIFEST], "manifest": None}
    # The database is checked even when only the manifest is missing: the manifest records its counts.
    workdir.mkdir(parents=True, exist_ok=True)
    data = {name: fetch(client, copies[name]) for name in names}
    database = workdir / DATABASE
    database.write_bytes(data[DATABASE])
    stats = check_database(database, cutoff)
    if target_release is None:
        target_release = client.create_release(target, TAG)
    for name in missing:  # backups first, rates.db last (the order of names)
        client.upload(target_release, name, data[name])
    manifest = None
    if not target_has_manifest:
        manifest = {
            "migration_version": 1,
            "migrated_at": now or datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "source": {"repository": source, "release": TAG, "cutoff_scrape_run": cutoff},
            "destination": {"repository": target, "release": TAG},
            "run_url": run_url,
            "assets": {name: copies[name]["digest"] for name in names},
            "database": {"integrity_check": stats.get("integrity_check"), "counts": stats.get("counts"),
                         "newest_scrape_run": stats["newest_scrape_run"],
                         "max_snapshot_id": stats.get("max_snapshot_id"),
                         "snapshot_digest": stats.get("snapshot_digest")},
        }
        client.upload(target_release, MANIFEST, json.dumps(manifest, indent=1).encode("utf-8"))
    return {"uploaded": missing + ([MANIFEST] if manifest else []), "skipped": [n for n in names if n not in missing],
            "manifest": manifest}


PACKAGE = re.compile(r"data-exports-\d{4}-\d{2}-\d{2}-[0-9a-f]{12}")


def copy_packages(client, source: str, target: str) -> dict:
    """Copies every published download package (owner decision 198, 2026-12-11), oldest first so the newest stays the
    newest; each release is created as a draft, given every asset (digests checked), then published, never marked
    latest. A package already published in the destination with the same assets is skipped; one whose assets differ
    stops the copy. Unpublished drafts are completed. Returns {"copied": [...], "skipped": [...]}."""
    def published(release: dict) -> bool:
        return not release.get("draft") and bool(release.get("published_at"))

    packages = sorted((r for r in client.releases(source) if PACKAGE.fullmatch(r.get("tag_name") or "") and published(r)),
                      key=lambda r: (r["published_at"], r["tag_name"]))
    existing = {r.get("tag_name"): r for r in client.releases(target)}
    copied, skipped = [], []
    for package in packages:
        tag, assets = package["tag_name"], _assets(package)
        for name, asset in assets.items():
            if not str(asset.get("digest") or "").startswith("sha256:"):
                raise MigrationError(f"the source package {tag} lists no SHA-256 digest for {name}")
        release = existing.get(tag)
        have = _assets(release)
        for name, asset in have.items():
            if name not in assets or asset.get("digest") != assets[name].get("digest"):
                raise MigrationError(f"the destination's {tag} differs from the source ({name}); packages are never "
                                     "overwritten")
        if release is not None and published(release) and set(have) == set(assets):
            skipped.append(tag)
            continue
        if release is not None and published(release):
            raise MigrationError(f"the destination's published {tag} lacks assets; complete it by hand")
        if release is None:
            notes = ((package.get("body") or "").rstrip() + f"\n\nCopied from {source} during the handover; first "
                     f"published there on {package['published_at'][:10]}.").strip()
            release = client.create_package(target, tag, package.get("name") or tag, notes)
        for name in sorted(set(assets) - set(have)):
            client.upload(release, name, fetch(client, assets[name]))
        client.publish(target, release)
        copied.append(tag)
    return {"copied": copied, "skipped": skipped}


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description="Copy the history database from another repository's data-history "
                                                 "release (Monthly Scrape migration mode).")
    parser.add_argument("--source", required=True, help="OWNER/NAME of the repository to copy from")
    parser.add_argument("--target", required=True, help="OWNER/NAME of this repository")
    parser.add_argument("--expected-sha256", required=True)
    parser.add_argument("--cutoff-run", required=True, help="the newest scrape run id in the source database")
    parser.add_argument("--run-url", default="")
    parser.add_argument("--workdir", type=Path, default=Path("migration"))
    parser.add_argument("--utility", default="", help="must be empty: a migration run scrapes nothing")
    parser.add_argument("--province", default="", help="must be empty: a migration run scrapes nothing")
    args = parser.parse_args(argv)
    try:
        if args.utility.strip() or args.province.strip():
            raise MigrationError("a migration run scrapes nothing: leave the utility and province boxes empty")
        if not re.fullmatch(r"\d+", args.cutoff_run.strip()):
            raise MigrationError("cutoff_scrape_run must be the source's newest scrape run number")
        result = migrate(GitHub(os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")), args.source.strip(),
                         args.target.strip(), args.expected_sha256.strip().lower(), int(args.cutoff_run),
                         args.run_url, args.workdir)
        packages = copy_packages(GitHub(os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")),
                                 args.source.strip(), args.target.strip())
    except (MigrationError, OSError, ValueError) as exc:
        print(f"::error title=Migration::{exc}")
        return 1
    if result["uploaded"]:
        print(f"::notice title=Migration::Copied {', '.join(result['uploaded'])} from {args.source}")
    else:
        print(f"::notice title=Migration::Nothing to do: the {TAG} release already holds this migration")
    print(f"::notice title=Download packages::Copied {len(packages['copied'])}, already present "
          f"{len(packages['skipped'])}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
