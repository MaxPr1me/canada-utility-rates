"""The Monthly Scrape migration mode (owner decision 194, 2026-12-11): scripts/migrate_history.py on synthetic
databases and an in-memory GitHub. Covers the cases the handover procedure names: a missing source asset, a digest
mismatch, an identical target (no-op), a different target (refused), an interrupted copy resumed, and the manifest."""
import gzip
import hashlib
import importlib.util
import json
import sqlite3
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
SOURCE, TARGET = "maxpr1me/canada-utility-rates", "canmet-energy/canada-utility-rates"


def _script():
    """scripts/migrate_history.py, reusing a copy another module already loaded (one module object per run)."""
    module = sys.modules.get("migrate_history")
    if module is None:
        spec = importlib.util.spec_from_file_location("migrate_history", ROOT / "scripts" / "migrate_history.py")
        module = importlib.util.module_from_spec(spec)
        sys.modules["migrate_history"] = module
        spec.loader.exec_module(module)
    return module


mh = _script()


def _database(tmp_path, runs=3, name="rates.db"):
    """A small history database with the tables check_db_history counts; its newest scrape run is ``runs``."""
    path = tmp_path / name
    connection = sqlite3.connect(path)
    connection.executescript("""
        CREATE TABLE utilities (id INTEGER PRIMARY KEY, name TEXT);
        CREATE TABLE tariffs (id INTEGER PRIMARY KEY, utility_id INTEGER, name TEXT);
        CREATE TABLE rate_components (id INTEGER PRIMARY KEY, tariff_id INTEGER, value REAL);
        CREATE TABLE scrape_runs (id INTEGER PRIMARY KEY, started_at TEXT);
        CREATE TABLE historical_snapshots (id INTEGER PRIMARY KEY, tariff_id INTEGER, data TEXT);
    """)
    connection.execute("INSERT INTO utilities VALUES (1, 'Example Hydro')")
    connection.execute("INSERT INTO tariffs VALUES (1, 1, 'Residential')")
    connection.execute("INSERT INTO rate_components VALUES (1, 1, 0.1)")
    for run in range(1, runs + 1):
        connection.execute("INSERT INTO scrape_runs VALUES (?, ?)", (run, f"2026-12-0{run}"))
        connection.execute("INSERT INTO historical_snapshots VALUES (?, 1, ?)", (run, json.dumps({"run": run})))
    connection.commit()
    connection.close()
    return path.read_bytes()


def _digest(data):
    return "sha256:" + hashlib.sha256(data).hexdigest()


class FakeGitHub:
    """Releases held in memory; ``fail_after`` uploads raise to simulate an interrupted run."""

    def __init__(self):
        self.histories, self.files, self.uploads, self.fail_after = {}, {}, [], None
        self.packages, self.published = {}, []

    def add(self, repository, name, data, digest=None):
        release = self.histories.setdefault(repository, {"id": len(self.histories) + 1, "assets": [],
                                                        "tag_name": "data-history", "published_at": "2026-10-16T00:00:00Z",
                                                        "upload_url": f"https://uploads.example/{repository}{{?name}}"})
        self._attach(release, name, data, digest)

    def _attach(self, release, name, data, digest=None):
        url = f"https://github.example/{release['tag_name']}/{len(self.files)}/{name}"
        release["assets"].append({"name": name, "size": len(data), "digest": digest or _digest(data),
                                  "state": "uploaded", "browser_download_url": url})
        self.files[url] = data

    def add_package(self, repository, tag, published_at, files, draft=False):
        release = {"id": 1000 + len(self.files), "tag_name": tag, "name": f"Data exports {tag[13:23]}",
                   "body": "Data package notes.", "draft": draft, "published_at": None if draft else published_at,
                   "assets": [], "upload_url": f"https://uploads.example/{repository}/{tag}{{?name}}"}
        self.packages.setdefault(repository, []).append(release)
        for name, data in files.items():
            self._attach(release, name, data)
        return release

    def release(self, repository, tag):
        assert tag == "data-history"
        return self.histories.get(repository)

    def releases(self, repository):
        history = [self.histories[repository]] if repository in self.histories else []
        return history + self.packages.get(repository, [])

    def download(self, url):
        return self.files[url]

    def create_release(self, repository, tag):
        self.histories[repository] = {"id": 99, "assets": [], "tag_name": tag, "published_at": "2027-01-25T15:00:00Z",
                                     "upload_url": f"https://uploads.example/{repository}{{?name}}"}
        return self.histories[repository]

    def create_package(self, repository, tag, title, notes):
        release = self.add_package(repository, tag, None, {}, draft=True)
        release.update(name=title, body=notes)
        return release

    def publish(self, repository, release):
        release.update(draft=False, published_at="2027-01-25T16:00:00Z")
        self.published.append(release["tag_name"])
        return release

    def upload(self, release, name, data):
        if self.fail_after is not None and len(self.uploads) >= self.fail_after:
            raise OSError("connection reset during upload")
        self.uploads.append(name)
        self._attach(release, name, data)
        return {"name": name}


@pytest.fixture
def github(tmp_path):
    client = FakeGitHub()
    database = _database(tmp_path)
    client.add(SOURCE, "rates-2026-12-01.db.gz", gzip.compress(b"first backup"))
    client.add(SOURCE, "rates-2026-12-04.db.gz", gzip.compress(b"second backup"))
    client.add(SOURCE, "rates.db", database)
    client.digest = _digest(database)
    return client


def _migrate(client, tmp_path, **changes):
    options = {"source": SOURCE, "target": TARGET, "expected": client.digest, "cutoff": 3,
               "run_url": "https://github.com/canmet-energy/canada-utility-rates/actions/runs/1",
               "workdir": tmp_path / "work", "now": "2027-01-25T15:00:00+00:00", **changes}
    return mh.migrate(client, options["source"], options["target"], options["expected"], options["cutoff"],
                      options["run_url"], options["workdir"], now=options["now"])


def test_a_fresh_destination_gets_backups_then_the_database_then_the_manifest(github, tmp_path):
    result = _migrate(github, tmp_path)
    assert github.uploads == ["rates-2026-12-01.db.gz", "rates-2026-12-04.db.gz", "rates.db", "migration-manifest.json"]
    target = {asset["name"]: asset for asset in github.histories[TARGET]["assets"]}
    source = {asset["name"]: asset for asset in github.histories[SOURCE]["assets"]}
    assert all(target[name]["digest"] == source[name]["digest"] for name in source)
    manifest = json.loads(github.files[target["migration-manifest.json"]["browser_download_url"]])
    assert manifest == result["manifest"]
    assert manifest["source"] == {"repository": SOURCE, "release": "data-history", "cutoff_scrape_run": 3}
    assert manifest["destination"] == {"repository": TARGET, "release": "data-history"}
    assert manifest["assets"]["rates.db"] == github.digest
    assert manifest["database"]["newest_scrape_run"] == 3 and manifest["database"]["integrity_check"] == "ok"
    assert manifest["database"]["counts"]["historical_snapshots"] == 3 and manifest["migrated_at"].startswith("2027")
    # The source release is only read.
    assert [asset["name"] for asset in github.histories[SOURCE]["assets"]] == [
        "rates-2026-12-01.db.gz", "rates-2026-12-04.db.gz", "rates.db"]


def test_a_finished_migration_runs_again_as_a_no_op(github, tmp_path):
    _migrate(github, tmp_path)
    github.uploads.clear()
    result = _migrate(github, tmp_path, run_url="https://github.com/canmet-energy/canada-utility-rates/actions/runs/2")
    assert github.uploads == [] and result["uploaded"] == [] and result["manifest"] is None


def test_an_interrupted_copy_resumes_without_uploading_twice(github, tmp_path):
    github.fail_after = 1
    with pytest.raises(OSError):
        _migrate(github, tmp_path)
    assert github.uploads == ["rates-2026-12-01.db.gz"]  # no rates.db: the next scrape's restore fails, never empty
    github.fail_after = None
    github.uploads.clear()
    _migrate(github, tmp_path)
    assert github.uploads == ["rates-2026-12-04.db.gz", "rates.db", "migration-manifest.json"]


def test_a_destination_with_a_different_history_is_refused(github, tmp_path):
    other = tmp_path / "other"
    other.mkdir()
    github.add(TARGET, "rates.db", _database(other, runs=5))
    with pytest.raises(mh.MigrationError, match="already has a different rates.db"):
        _migrate(github, tmp_path)
    assert github.uploads == []


def _tamper(client):
    url = next(a for a in client.histories[SOURCE]["assets"] if a["name"] == "rates.db")["browser_download_url"]
    client.files[url] = b"tampered"


@pytest.mark.parametrize("change, reason", [
    (lambda client: client.histories[SOURCE]["assets"].pop(), "has no uploaded rates.db"),
    (lambda client: client.histories.pop(SOURCE), "has no data-history release"),
    (lambda client: client.histories[SOURCE]["assets"][0].update(digest=None), "has no SHA-256 digest"),
    (_tamper, "downloaded with size"),
])
def test_a_missing_or_altered_source_asset_stops_before_any_upload(github, tmp_path, change, reason):
    change(github)
    with pytest.raises(mh.MigrationError, match=reason):
        _migrate(github, tmp_path)
    assert github.uploads == [] and TARGET not in github.histories


@pytest.mark.parametrize("changes, reason", [
    ({"expected": "sha256:" + "0" * 64}, "not the expected"),
    ({"expected": "not a digest"}, "64 hexadecimal"),
    ({"cutoff": 2}, "newest scrape run is 3, not the cutoff 2"),
    ({"target": SOURCE}, "names this repository"),
    ({"source": "not-a-repository"}, "OWNER/NAME"),
])
def test_wrong_inputs_stop_before_any_upload(github, tmp_path, changes, reason):
    with pytest.raises(mh.MigrationError, match=reason):
        _migrate(github, tmp_path, **changes)
    assert github.uploads == [] and TARGET not in github.histories


def test_the_command_refuses_scrape_inputs_and_reports_errors(capsys):
    assert mh.main(["--source", SOURCE, "--target", TARGET, "--expected-sha256", "0" * 64, "--cutoff-run", "3",
                    "--utility", "BC Hydro"]) == 1
    assert "::error title=Migration::a migration run scrapes nothing" in capsys.readouterr().out
    assert mh.main(["--source", SOURCE, "--target", TARGET, "--expected-sha256", "0" * 64, "--cutoff-run", "x"]) == 1
    assert "cutoff_scrape_run must be" in capsys.readouterr().out


def test_the_workflow_runs_only_the_migrate_job_when_migrate_from_is_set():
    yaml = pytest.importorskip("yaml")
    workflow = yaml.safe_load((ROOT / ".github" / "workflows" / "scrape.yml").read_text(encoding="utf-8"))
    inputs = workflow.get("on", workflow.get(True))["workflow_dispatch"]["inputs"]
    assert {"migrate_from", "expected_sha256", "cutoff_scrape_run"} <= set(inputs)
    assert all(inputs[name]["default"] == "" for name in ("migrate_from", "expected_sha256", "cutoff_scrape_run"))
    jobs = workflow["jobs"]
    assert "github.event.inputs.migrate_from == ''" in jobs["scrape"]["if"]
    assert "github.event.inputs.migrate_from == ''" in jobs["monitor"]["if"]
    assert jobs["migrate"]["if"] == ("${{ github.event_name == 'workflow_dispatch' && "
                                     "github.event.inputs.migrate_from != '' }}")
    step = jobs["migrate"]["steps"][-1]
    assert step["run"].startswith("python3 scripts/migrate_history.py --source \"$MIGRATE_FROM\"")
    assert "${{" not in step["run"] and step["env"]["GH_TOKEN"] == "${{ github.token }}"
    assert not any("run_scrape" in str(s.get("run", "")) for s in jobs["migrate"]["steps"])


# Download packages (owner decision 198, 2026-12-11): every published data-exports release is copied too.
OLD, NEW = "data-exports-2026-12-09-05a6fb2bf04d", "data-exports-2026-12-11-1a07874715ee"


def _packages(client):
    client.add_package(SOURCE, NEW, "2026-12-11T16:43:48Z", {"models.csv": b"new models", "manifest.json": b"{new}"})
    client.add_package(SOURCE, OLD, "2026-12-09T14:00:00Z", {"models.csv": b"old models", "manifest.json": b"{old}"})
    client.add_package(SOURCE, "data-exports-2026-12-12-aaaaaaaaaaaa", None, {"models.csv": b"draft"}, draft=True)


def test_published_packages_are_copied_oldest_first_as_drafts_then_published(github):
    _packages(github)
    result = mh.copy_packages(github, SOURCE, TARGET)
    assert result == {"copied": [OLD, NEW], "skipped": []}  # never the unpublished draft
    assert github.published == [OLD, NEW]
    copied = {r["tag_name"]: r for r in github.packages[TARGET]}
    for tag in (OLD, NEW):
        source = {a["name"]: a["digest"] for a in next(r for r in github.packages[SOURCE] if r["tag_name"] == tag)["assets"]}
        assert {a["name"]: a["digest"] for a in copied[tag]["assets"]} == source
        assert copied[tag]["draft"] is False
    assert copied[OLD]["body"].endswith(f"Copied from {SOURCE} during the handover; first published there on 2026-12-09.")


def test_a_copied_package_is_skipped_and_a_different_one_refused(github):
    _packages(github)
    mh.copy_packages(github, SOURCE, TARGET)
    github.uploads.clear()
    assert mh.copy_packages(github, SOURCE, TARGET) == {"copied": [], "skipped": [OLD, NEW]}
    assert github.uploads == []
    next(r for r in github.packages[TARGET] if r["tag_name"] == NEW)["assets"][0]["digest"] = "sha256:" + "0" * 64
    with pytest.raises(mh.MigrationError, match="differs from the source"):
        mh.copy_packages(github, SOURCE, TARGET)


def test_an_interrupted_package_copy_completes_its_draft(github):
    _packages(github)
    github.fail_after = 1
    with pytest.raises(OSError):
        mh.copy_packages(github, SOURCE, TARGET)
    draft = github.packages[TARGET][0]
    assert draft["tag_name"] == OLD and draft["draft"] is True and len(draft["assets"]) == 1
    github.fail_after = None
    github.uploads.clear()
    assert mh.copy_packages(github, SOURCE, TARGET)["copied"] == [OLD, NEW]
    assert github.uploads == ["models.csv", "manifest.json", "models.csv"]  # the draft's missing file, then NEW
    assert [r["draft"] for r in github.packages[TARGET]] == [False, False]
