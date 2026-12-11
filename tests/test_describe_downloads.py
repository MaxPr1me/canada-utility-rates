"""The Downloads tab's description of the newest published download package (owner decision 176, 2026-12-11).

scripts/describe_downloads.py runs in Deploy Site; these tests answer its GitHub requests locally.
"""
import importlib.util
import json
import sys
import urllib.error
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
TAG_OLD, TAG_NEW = "data-exports-2026-12-09-05a6fb2bf04d", "data-exports-2026-12-11-1a07874715ee"
DOWNLOAD = "https://github.com/owner/rates/releases/download"
HASH = "6de24a611ea2" + "0" * 52


def _script():
    """scripts/describe_downloads.py, reusing a copy another module already loaded (one module object per test run)."""
    module = sys.modules.get("describe_downloads")
    if module is None:
        spec = importlib.util.spec_from_file_location("describe_downloads", ROOT / "scripts" / "describe_downloads.py")
        module = importlib.util.module_from_spec(spec)
        sys.modules["describe_downloads"] = module
        spec.loader.exec_module(module)
    return module


dd = _script()


def _release(tag, published, *, draft=False, names=("tariffs-current.jsonl.gz", "manifest.json")):
    return {"tag_name": tag, "name": f"Data exports {tag[13:23]}", "draft": draft, "prerelease": False,
            "published_at": published, "html_url": f"https://github.com/owner/rates/releases/tag/{tag}",
            "assets": [{"name": name, "browser_download_url": f"{DOWNLOAD}/{tag}/{name}"} for name in names]}


def _manifest(tag):
    return {"version": tag, "as_of": tag[13:23], "schema_version": 1,
            "counts": {"current_tariffs": 990, "tariff_versions": 1439, "corrections": 0, "models": 91,
                       "versions_by_status": {"current": 990}},
            "files": [{"name": "tariffs-current.jsonl.gz", "format": "jsonl+gzip", "bytes": 526770, "records": 990,
                       "sha256": HASH, "content_sha256": "1" * 64, "description": "Current live tariffs."}]}


RELEASES = [_release("data-history", "2026-12-11T16:30:00Z", names=("rates.db",)),
            _release(TAG_OLD, "2026-12-09T15:00:00Z"),
            _release(TAG_NEW, "2026-12-11T16:45:00Z"),
            _release("data-exports-2026-12-12-aaaaaaaaaaaa", "2026-12-12T09:00:00Z", draft=True)]


def test_the_newest_published_package_is_described_from_its_manifest():
    packages = dd.published_packages(RELEASES)
    assert [p["tag_name"] for p in packages] == [TAG_NEW, TAG_OLD]  # no draft, no data-history
    entry = dd.describe(packages[0], _manifest(TAG_NEW))
    assert entry["tag"] == TAG_NEW and entry["as_of"] == "2026-12-11"
    assert entry["url"] == f"https://github.com/owner/rates/releases/tag/{TAG_NEW}"
    assert entry["manifest_url"] == f"{DOWNLOAD}/{TAG_NEW}/manifest.json"
    assert entry["counts"] == {"current_tariffs": 990, "tariff_versions": 1439, "corrections": 0, "models": 91}
    assert entry["files"] == [{"name": "tariffs-current.jsonl.gz", "format": "jsonl+gzip", "bytes": 526770,
                               "records": 990, "sha256": HASH, "description": "Current live tariffs.",
                               "url": f"{DOWNLOAD}/{TAG_NEW}/tariffs-current.jsonl.gz"}]


@pytest.mark.parametrize("change, reason", [
    (lambda m, r: m.update(version=TAG_OLD), "names the package"),
    (lambda m, r: r.update(assets=r["assets"][1:]), "no downloadable 'tariffs-current.jsonl.gz'"),
    (lambda m, r: r["assets"][0].update(browser_download_url="http://example.com/file"), "no downloadable"),
    (lambda m, r: m["files"][0].update(sha256="not a digest"), "no size or SHA-256"),
    (lambda m, r: m.update(files=[]), "lists no file"),
])
def test_a_manifest_that_does_not_match_its_release_is_refused(change, reason):
    release, manifest = _release(TAG_NEW, "2026-12-11T16:45:00Z"), _manifest(TAG_NEW)
    change(manifest, release)
    with pytest.raises(dd.DescribeError, match=reason):
        dd.describe(release, manifest)


class _Answers:
    """Stands in for _get: the API answers the release list, the asset address the manifest."""

    def __init__(self, releases, manifest=None, fail=None):
        self.releases, self.manifest, self.fail, self.calls = releases, manifest, fail, []

    def __call__(self, url, token=None):
        self.calls.append((url, token))
        if self.fail:
            raise self.fail
        if "/releases?" in url:
            return json.dumps(self.releases).encode()
        return json.dumps(self.manifest).encode()


def test_the_document_lists_the_package_and_the_manifest_is_read_without_the_token(monkeypatch, tmp_path):
    answers = _Answers(RELEASES, _manifest(TAG_NEW))
    monkeypatch.setattr(dd, "_get", answers)
    monkeypatch.setenv("GH_TOKEN", "secret")
    out = tmp_path / "site" / "data" / "downloads.json"
    assert dd.main(["--out", str(out), "--repository", "owner/rates", "--server", "https://github.com"]) == 0
    document = json.loads(out.read_text(encoding="utf-8"))
    assert document["packages"] == 2 and document["latest"]["tag"] == TAG_NEW and "problem" not in document
    assert document["releases_url"] == "https://github.com/owner/rates/releases?q=data-exports&expanded=true"
    assert answers.calls == [("https://api.github.com/repos/owner/rates/releases?per_page=100&page=1", "secret"),
                             (f"{DOWNLOAD}/{TAG_NEW}/manifest.json", None)]


@pytest.mark.parametrize("releases, fail, problem", [
    ([], None, "no download package has been published yet"),
    ([_release(TAG_NEW, "2026-12-11T16:45:00Z", names=("tariffs-current.jsonl.gz",))], None, "has no manifest.json"),
    (RELEASES, urllib.error.URLError("unreachable"), "unreachable"),
])
def test_a_problem_never_fails_the_deploy_and_is_written_for_the_tab(monkeypatch, tmp_path, releases, fail, problem):
    monkeypatch.setattr(dd, "_get", _Answers(releases, _manifest(TAG_NEW), fail))
    out = tmp_path / "downloads.json"
    assert dd.main(["--out", str(out), "--repository", "owner/rates"]) == 0
    document = json.loads(out.read_text(encoding="utf-8"))
    assert document["latest"] is None and problem in document["problem"]
    assert document["releases_url"].startswith("https://github.com/owner/rates/releases")


def test_deploy_site_writes_the_description_before_it_uploads_the_site():
    yaml = pytest.importorskip("yaml")
    workflow = yaml.safe_load((ROOT / ".github" / "workflows" / "deploy.yml").read_text(encoding="utf-8"))
    assert workflow["permissions"]["contents"] == "read"
    steps = workflow["jobs"]["build"]["steps"]
    names = [step["name"] for step in steps]
    step = steps[names.index("Describe the latest download package")]
    assert names.index("Describe the latest download package") < names.index("Upload site artifact")
    assert step["run"] == "python3 scripts/describe_downloads.py --out site/data/downloads.json"
    assert step["env"] == {"GH_TOKEN": "${{ github.token }}"}
    # Written into the published copy only, never committed.
    assert "site/data/downloads.json" in (ROOT / ".gitignore").read_text(encoding="utf-8").splitlines()
