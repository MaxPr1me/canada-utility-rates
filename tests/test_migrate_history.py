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
        self.releases, self.files, self.uploads, self.fail_after = {}, {}, [], None

    def add(self, repository, name, data, digest=None):
        release = self.releases.setdefault(repository, {"id": len(self.releases) + 1, "assets": [],
                                                        "upload_url": f"https://uploads.example/{repository}{{?name}}"})
        url = f"https://github.example/{repository}/{name}"
        release["assets"].append({"name": name, "size": len(data), "digest": digest or _digest(data),
                                  "state": "uploaded", "browser_download_url": url})
        self.files[url] = data

    def release(self, repository, tag):
        assert tag == "data-history"
        return self.releases.get(repository)

    def download(self, url):
        return self.files[url]

    def create_release(self, repository, tag):
        self.releases[repository] = {"id": 99, "assets": [], "upload_url": f"https://uploads.example/{repository}{{?name}}"}
        return self.releases[repository]

    def upload(self, release, name, data):
        if self.fail_after is not None and len(self.uploads) >= self.fail_after:
            raise OSError("connection reset during upload")
        repository = next(repo for repo, value in self.releases.items() if value is release)
        self.uploads.append(name)
        self.add(repository, name, data)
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
    target = {asset["name"]: asset for asset in github.releases[TARGET]["assets"]}
    source = {asset["name"]: asset for asset in github.releases[SOURCE]["assets"]}
    assert all(target[name]["digest"] == source[name]["digest"] for name in source)
    manifest = json.loads(github.files[target["migration-manifest.json"]["browser_download_url"]])
    assert manifest == result["manifest"]
    assert manifest["source"] == {"repository": SOURCE, "release": "data-history", "cutoff_scrape_run": 3}
    assert manifest["destination"] == {"repository": TARGET, "release": "data-history"}
    assert manifest["assets"]["rates.db"] == github.digest
    assert manifest["database"]["newest_scrape_run"] == 3 and manifest["database"]["integrity_check"] == "ok"
    assert manifest["database"]["counts"]["historical_snapshots"] == 3 and manifest["migrated_at"].startswith("2027")
    # The source release is only read.
    assert [asset["name"] for asset in github.releases[SOURCE]["assets"]] == [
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


@pytest.mark.parametrize("change, reason", [
    (lambda client: client.releases[SOURCE]["assets"].pop(), "has no uploaded rates.db"),
    (lambda client: client.releases.pop(SOURCE), "has no data-history release"),
    (lambda client: client.releases[SOURCE]["assets"][0].update(digest=None), "has no SHA-256 digest"),
    (lambda client: client.files.update({f"https://github.example/{SOURCE}/rates.db": b"tampered"}),
     "downloaded with size"),
])
def test_a_missing_or_altered_source_asset_stops_before_any_upload(github, tmp_path, change, reason):
    change(github)
    with pytest.raises(mh.MigrationError, match=reason):
        _migrate(github, tmp_path)
    assert github.uploads == [] and TARGET not in github.releases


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
    assert github.uploads == [] and TARGET not in github.releases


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
