"""Market tooling guards (offline): default outputs of the market scripts and the Deploy Site triggers.

The website's Market Pricing file is built only by scripts/build_ontario_market.py, which the Ontario Price Archive
workflow runs with its default --output; the legacy Phase 6A generator, run by hand, defaults to a git-ignored
scratch file under logs/. Deploy Site also follows the archive workflow, after successful runs only. Both are user
decisions of 2026-10-30.
"""
import importlib.util
import json
import re
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
WORKFLOWS = ROOT / ".github" / "workflows"
DEPLOY_WORKFLOW = WORKFLOWS / "deploy.yml"
SCRAPE_WORKFLOW = WORKFLOWS / "scrape.yml"
ARCHIVE_WORKFLOW = WORKFLOWS / "ontario-price-archive.yml"
BENCHMARK_WORKFLOW = WORKFLOWS / "market-benchmarks.yml"
EXPORTS_WORKFLOW = WORKFLOWS / "data-exports.yml"
SITE_MARKET_FILE = ROOT / "site" / "data" / "market_pricing_ontario.json"
LEGACY_SCRATCH_FILE = ROOT / "logs" / "market_pricing_legacy_2020_2024.json"
SUCCESS_ONLY = "github.event_name != 'workflow_run' || github.event.workflow_run.conclusion == 'success'"
MAIN_CHECKOUT = "ref: ${{ github.event_name == 'workflow_run' && 'main' || github.ref }}"


def _script(name):
    """scripts/<name>.py, reusing a copy already loaded by another test module or script (as the scripts' own
    loaders do), so collecting this module never swaps the module object that other modules bind to."""
    path = ROOT / "scripts" / f"{name}.py"
    module = sys.modules.get(name)
    if module is None:
        spec = importlib.util.spec_from_file_location(name, path)
        assert spec is not None and spec.loader is not None
        module = importlib.util.module_from_spec(spec)
        sys.modules[spec.name] = module
        spec.loader.exec_module(module)
    assert Path(module.__file__).resolve() == path.resolve()
    return module


gmp = _script("generate_market_pricing")
bom = _script("build_ontario_market")


def _workflow_name(path):
    """The top-level name: of a workflow file, which is what workflow_run triggers match."""
    match = re.search(r"(?m)^name:[ \t]*(.+?)[ \t]*$", path.read_text(encoding="utf-8"))
    assert match, f"{path.name} has no top-level name"
    return match.group(1).strip("\"'")


def _workflow_run_sources(text):
    """Workflows listed under on.workflow_run; deploy.yml writes them as one flow-style list."""
    match = re.search(r"(?m)^  workflow_run:\n(?:    #[^\n]*\n)*    workflows: \[([^\]\n]*)\]\n"
                      r"    types: \[completed\]$", text)
    assert match, "deploy.yml must list the workflow_run workflows in one [...] list followed by types: [completed]"
    return [name.strip().strip("\"'") for name in match.group(1).split(",")]


def test_legacy_generator_defaults_to_a_git_ignored_scratch_file():
    assert gmp.DEFAULT_OUTPUT == LEGACY_SCRATCH_FILE
    assert not gmp.DEFAULT_OUTPUT.is_relative_to(ROOT / "site")
    assert gmp.parse_args([]).output == LEGACY_SCRATCH_FILE
    ignored = {line.strip() for line in (ROOT / ".gitignore").read_text(encoding="utf-8").splitlines()}
    assert "logs/" in ignored


def test_legacy_writer_creates_missing_directories_and_leaves_no_temporary_file(tmp_path):
    output = tmp_path / "fresh-clone" / "logs" / LEGACY_SCRATCH_FILE.name
    document = {"metadata": {"province": "ON"}, "hourly_surface": []}
    gmp.write_document(output, document)
    assert json.loads(output.read_text(encoding="utf-8")) == document
    assert [path.name for path in output.parent.iterdir()] == [output.name]


def test_rolling_builder_still_writes_the_site_file_that_the_archive_workflow_commits():
    assert bom.DEFAULT_OUTPUT == SITE_MARKET_FILE
    assert bom.parse_args([]).output == SITE_MARKET_FILE
    text = ARCHIVE_WORKFLOW.read_text(encoding="utf-8")
    (build,) = re.findall(r"(?m)^ +run: (python scripts/build_ontario_market\.py[^\n]*)$", text)
    assert "--output" not in build
    added = [line.split() for line in re.findall(r"(?m)^ +git add ([^\n]+)$", text)]
    assert any(SITE_MARKET_FILE.relative_to(ROOT).as_posix() in paths for paths in added)


def test_deploy_follows_the_monthly_scrape_and_the_ontario_price_archive_by_name():
    sources = _workflow_run_sources(DEPLOY_WORKFLOW.read_text(encoding="utf-8"))
    # Data Exports too: the Downloads tab lists a package it has just published (owner decision 176, 2026-12-11).
    assert sorted(sources) == ["Data Exports", "Market Benchmarks", "Monthly Scrape", "Ontario Price Archive"]
    # A renamed workflow would silently stop triggering deploys.
    assert {_workflow_name(path) for path in (SCRAPE_WORKFLOW, ARCHIVE_WORKFLOW, BENCHMARK_WORKFLOW,
                                              EXPORTS_WORKFLOW)} == set(sources)


def test_deploy_runs_only_after_successful_runs_and_checks_out_main():
    text = DEPLOY_WORKFLOW.read_text(encoding="utf-8")
    assert f"\n  build:\n    if: {SUCCESS_ONLY}\n" in text
    assert f"\n          {MAIN_CHECKOUT}\n" in text


BRANDING_VARIABLES = ("ORGANIZATION_NAME_EN", "ORGANIZATION_NAME_FR", "ORGANIZATION_URL", "ORGANIZATION_URL_FR",
                      "LOGO_URL", "LOGO_ALT_EN", "LOGO_ALT_FR", "ORGANIZATION2_NAME_EN", "ORGANIZATION2_NAME_FR",
                      "ORGANIZATION2_URL", "ORGANIZATION2_URL_FR", "LOGO2_URL", "LOGO2_ALT_EN", "LOGO2_ALT_FR",
                      "CONTACT_URL", "CONTACT_LABEL_EN", "CONTACT_LABEL_FR")


def _deploy_settings(tmp_path, monkeypatch, **variables):
    """Runs the workflow's settings script with these repository variables; returns the written configuration."""
    yaml = pytest.importorskip("yaml")
    steps = yaml.safe_load(DEPLOY_WORKFLOW.read_text(encoding="utf-8"))["jobs"]["build"]["steps"]
    step = steps[[step["name"] for step in steps].index("Write the deployment settings")]
    script = step["run"].split("<<'PY'\n", 1)[1].rsplit("PY\n", 1)[0]
    (tmp_path / "site" / "js").mkdir(parents=True, exist_ok=True)
    monkeypatch.chdir(tmp_path)
    monkeypatch.setenv("REPOSITORY_URL", "https://github.com/fork-owner/fork-rates")
    for name in BRANDING_VARIABLES:  # an unset repository variable reaches the step as an empty string
        monkeypatch.setenv(name, variables.get(name, ""))
    exec(compile(script, "deploy.yml", "exec"), {})
    written = (tmp_path / "site" / "js" / "site-config.js").read_text(encoding="utf-8")
    return json.loads(written.split("window.CUC_SITE_CONFIG = ", 1)[1].rstrip().rstrip(";"))


def test_deploy_writes_the_footer_settings_for_the_repository_it_publishes(tmp_path, monkeypatch):
    yaml = pytest.importorskip("yaml")
    steps = yaml.safe_load(DEPLOY_WORKFLOW.read_text(encoding="utf-8"))["jobs"]["build"]["steps"]
    names = [step["name"] for step in steps]
    step = steps[names.index("Write the deployment settings")]
    assert names.index("Write the deployment settings") < names.index("Upload site artifact")
    assert step["env"] == {"REPOSITORY_URL": "${{ github.server_url }}/${{ github.repository }}",
                           **{name: f"${{{{ vars.CUC_{name} }}}}" for name in BRANDING_VARIABLES}}
    assert "${{" not in step["run"]
    config = _deploy_settings(tmp_path, monkeypatch)
    assert config == {"repositoryUrl": "https://github.com/fork-owner/fork-rates",
                      "licenceUrl": "https://github.com/fork-owner/fork-rates/blob/HEAD/LICENSE",
                      "organizations": [], "contact": None}
    tracked = (WORKFLOWS.parents[1] / "site" / "js" / "site-config.js").read_text(encoding="utf-8")
    assert "repositoryUrl: null, licenceUrl: null, organizations: [], contact: null" in tracked
    assert "github.com" not in tracked


def test_deploy_writes_only_safe_branding_and_contact_settings(tmp_path, monkeypatch):
    config = _deploy_settings(tmp_path, monkeypatch, ORGANIZATION_NAME_EN="  Example   Agency ",
                              ORGANIZATION_NAME_FR="Agence exemple", ORGANIZATION_URL="https://example.org/",
                              LOGO_URL="img/signature.svg", LOGO_ALT_EN="Example Agency",
                              CONTACT_URL="mailto:rates@example.org", CONTACT_LABEL_FR="Écrivez-nous")
    assert config["organizations"] == [{"name": {"en": "Example Agency", "fr": "Agence exemple"},
                                        "url": {"en": "https://example.org/", "fr": None},
                                        "logo": {"src": "img/signature.svg", "alt": {"en": "Example Agency", "fr": ""}}}]
    assert config["contact"] == {"url": "mailto:rates@example.org", "label": {"en": "", "fr": "\u00c9crivez-nous"}}
    # Scripts, other schemes and paths leaving the site are dropped; a contact needs an address.
    unsafe = _deploy_settings(tmp_path, monkeypatch, ORGANIZATION_NAME_EN="Agency", ORGANIZATION_URL="javascript:alert(1)",
                              LOGO_URL="../../secret.svg", CONTACT_URL="http://example.org/contact",
                              CONTACT_LABEL_EN="Contact")
    assert unsafe["organizations"] == [{"name": {"en": "Agency", "fr": ""}, "url": None, "logo": None}]
    assert unsafe["contact"] is None


def test_deploy_writes_two_organizations_with_their_own_english_and_french_links(tmp_path, monkeypatch):
    """Owner decision 196 (2026-12-11): LEEP alongside CanmetENERGY-Ottawa, named as links, until logos are approved."""
    config = _deploy_settings(
        tmp_path, monkeypatch,
        ORGANIZATION_NAME_EN="Local Energy Efficiency Partnerships (LEEP)",
        ORGANIZATION_NAME_FR="Partenariat local pour l\u2019efficacit\u00e9 \u00e9nerg\u00e9tique (LEEP)",
        ORGANIZATION_URL="https://natural-resources.canada.ca/leep",
        ORGANIZATION_URL_FR="https://ressources-naturelles.canada.ca/leep",
        ORGANIZATION2_NAME_EN="CanmetENERGY in Ottawa", ORGANIZATION2_NAME_FR="Canmet\u00c9NERGIE \u00e0 Ottawa",
        ORGANIZATION2_URL="https://natural-resources.canada.ca/ottawa",
        ORGANIZATION2_URL_FR="javascript:alert(1)")
    first, second = config["organizations"]
    assert first["url"] == {"en": "https://natural-resources.canada.ca/leep",
                            "fr": "https://ressources-naturelles.canada.ca/leep"} and first["logo"] is None
    assert second == {"name": {"en": "CanmetENERGY in Ottawa", "fr": "Canmet\u00c9NERGIE \u00e0 Ottawa"},
                      "url": {"en": "https://natural-resources.canada.ca/ottawa", "fr": None}, "logo": None}


def test_deploy_publishes_the_artifact_in_a_later_job_than_the_upload():
    # actions/deploy-pages#451: deploying in the upload's own job intermittently found no artifact.
    yaml = pytest.importorskip("yaml")
    jobs = yaml.safe_load(DEPLOY_WORKFLOW.read_text(encoding="utf-8"))["jobs"]

    def uses(job):
        return [step.get("uses", "").split("@")[0] for step in jobs[job]["steps"]]

    assert "actions/upload-pages-artifact" in uses("build") and "actions/deploy-pages" not in uses("build")
    assert uses("deploy") == ["actions/deploy-pages"]
    assert jobs["deploy"]["needs"] == "build" and jobs["deploy"]["environment"]["name"] == "github-pages"


def test_market_writers_serialize_and_never_rebase_generated_models():
    for path in (SCRAPE_WORKFLOW, ARCHIVE_WORKFLOW, BENCHMARK_WORKFLOW):
        text = path.read_text(encoding="utf-8")
        assert "group: utility-data-updates" in text
        assert "cancel-in-progress: false" in text
    text = BENCHMARK_WORKFLOW.read_text(encoding="utf-8")
    assert text.index("git pull --ff-only origin main") < text.index("python scripts/build_alberta_market.py")
    assert text.index("python scripts/build_alberta_market.py") < text.index("pipeline.representative_models --build")
    assert "git pull --rebase" not in text and "rates.db" not in text
    assert "if: failure()" in text and "github.rest.issues.create" in text
    assert "site/data/representative_models.json" in text
    # Spark gap (owner decision 143, 2026-11-26) and archetype costs (decision 106): rebuilt after the models and
    # before the history check.
    assert (text.index("pipeline.representative_models --build") < text.index("pipeline.spark_gap --build")
            < text.index("pipeline.archetype_costs --build") < text.index("pipeline.model_monitoring --receipt"))
    assert "if [ -f site/data/spark_gap.json ]; then git add site/data/spark_gap.json; fi" in text
    assert "if [ -f site/data/archetype_costs.json ]; then git add site/data/archetype_costs.json; fi" in text


def test_market_workflow_rebuilds_after_sources_and_model_input_changes():
    yaml = pytest.importorskip("yaml")
    workflow = yaml.safe_load(BENCHMARK_WORKFLOW.read_text(encoding="utf-8"))
    triggers = workflow.get("on", workflow.get(True))
    assert triggers["workflow_run"]["workflows"] == ["Monthly Scrape", "Ontario Price Archive"]
    assert "data/models/**" in triggers["push"]["paths"]
    # Methods 7S-1 and 7S-2: the estimated market energy reads the BTAP runs, so changing them or their reader rebuilds.
    assert {"data/btap/**", "pipeline/archetype_profiles.py"} <= set(triggers["push"]["paths"])
    # Spark gap (owner decision 143, 2026-11-26): its code and heating-oil prices rebuild it with the models.
    assert {"pipeline/spark_gap.py", "scripts/fetch_heating_oil.py", "data/fuel/**"} <= set(triggers["push"]["paths"])
    assert triggers["push"]["branches"] == ["main"]
    assert "workflow_dispatch" in triggers
    condition = workflow["jobs"]["market"]["if"]
    assert "head_repository.full_name == github.repository" in condition
    assert "name == 'Ontario Price Archive'" in condition


def test_ontario_raw_reports_are_saved_before_validation_even_after_partial_capture_failure():
    yaml = pytest.importorskip("yaml")
    workflow = yaml.safe_load(ARCHIVE_WORKFLOW.read_text(encoding="utf-8"))
    triggers = workflow.get("on", workflow.get(True))
    assert triggers["schedule"] == [{"cron": "0 6 1,15 * *"}]
    assert triggers["push"]["branches"] == ["main"]
    assert "scripts/export_ontario_totals.py" in triggers["push"]["paths"]
    assert not any("ieso_raw" in path or "ontario_total" in path for path in triggers["push"]["paths"]
                   if not path.startswith("scripts/"))
    assert workflow["concurrency"]["group"] == "utility-data-updates"
    steps = workflow["jobs"]["archive"]["steps"]
    by_id = {step["id"]: step for step in steps if "id" in step}
    assert steps[0]["with"]["ref"] == "main"
    assert steps.index(by_id["raw_commit"]) < steps.index(by_id["archive"])
    condition = by_id["raw_commit"]["if"]
    assert "!cancelled()" in condition and "steps.raw.outcome != 'skipped'" in condition
    assert "steps.raw.outcome == 'success'" not in condition
    assert "git add data/market/ieso_raw" in by_id["raw_commit"]["run"]
    assert "index.json" in by_id["raw_commit"]["run"] and "exit 1" in by_id["raw_commit"]["run"]
    assert "--raw-dir data/market/ieso_raw" in by_id["archive"]["run"]
    assert "steps.raw_commit.outcome == 'success'" in by_id["archive"]["if"]
    assert "--no-site-api" in by_id["archive"]["run"]
    assert "scripts/export_ontario_totals.py" in by_id["totals"]["run"]
    assert "steps.totals.outcome == 'success'" in by_id["models"]["if"]
    (artifact,) = [step for step in steps if step.get("uses", "").startswith("actions/upload-artifact@")
                   and step.get("with", {}).get("name", "").startswith("ieso-raw-recovery-")]
    assert "failure()" in artifact["if"]
    assert "data/market/ieso_raw" in artifact["with"]["path"]
    assert artifact["with"]["retention-days"] == 90
    assert "git pull --rebase" not in ARCHIVE_WORKFLOW.read_text(encoding="utf-8")


def test_http_get_retries_transient_ieso_disconnects_with_capped_backoff(monkeypatch):
    """Issue #13 (2026-12-23): IESO reports-public.ieso.ca drops connections intermittently (3-4 attempts needed)."""
    import requests

    class _Resp:
        def __init__(self, status_code, content=b""):
            self.status_code = status_code
            self.content = content

    outcomes = iter([
        requests.ConnectionError("RemoteDisconnected"),
        requests.ReadTimeout("read timed out"),
        _Resp(503),
        _Resp(429),
        _Resp(200, b"<ok/>"),
    ])
    sleeps = []
    timeouts = []

    def fake_get(url, headers=None, timeout=None):
        timeouts.append(timeout)
        item = next(outcomes)
        if isinstance(item, Exception):
            raise item
        return item

    monkeypatch.setattr(gmp.requests, "get", fake_get)
    monkeypatch.setattr(gmp.time, "sleep", sleeps.append)

    assert gmp.http_get("https://reports-public.ieso.ca/public/HourlyLFDA/") == b"<ok/>"
    assert sleeps == [1.0, 2.0, 4.0, 8.0]
    assert all(t == (gmp.HTTP_CONNECT_TIMEOUT_SECONDS, gmp.HTTP_TIMEOUT_SECONDS) for t in timeouts)


def test_http_get_and_api_get_fail_closed_on_permanent_4xx_and_exhausted_retries(monkeypatch):
    import requests

    aop = _script("archive_ontario_price")

    class _Resp:
        def __init__(self, status_code, content=b""):
            self.status_code = status_code
            self.content = content

    # Non-retryable 404 stops after 1 attempt in http_get (api_get treats 404 as empty body).
    calls = []
    monkeypatch.setattr(gmp.requests, "get", lambda url, **kw: (calls.append(url), _Resp(404))[1])
    monkeypatch.setattr(gmp.time, "sleep", lambda _: None)
    with pytest.raises(gmp.MarketDataError, match="HTTP 404"):
        gmp.http_get("https://reports-public.ieso.ca/public/missing.xml")
    assert len(calls) == 1

    # Exhausting all HTTP_ATTEMPTS on ConnectionError fails closed with MarketDataError.
    calls.clear()
    sleeps = []

    def always_fail(url, **kw):
        calls.append(url)
        raise requests.ConnectionError("reset")

    monkeypatch.setattr(gmp.requests, "get", always_fail)
    monkeypatch.setattr(gmp.time, "sleep", sleeps.append)
    with pytest.raises(gmp.MarketDataError, match="ConnectionError"):
        gmp.http_get("https://reports-public.ieso.ca/public/flaky.xml")
    assert len(calls) == gmp.HTTP_ATTEMPTS == 12
    assert sleeps == [1.0, 2.0, 4.0, 8.0, 8.0, 8.0, 8.0, 8.0, 8.0, 8.0, 8.0]

    # api_get also retries transient 429/ConnectionError and fails fast on 403.
    api_calls = []
    api_outcomes = iter([requests.ConnectionError("reset"), _Resp(429), _Resp(200, b"[]")])

    def fake_api(url, **kw):
        api_calls.append(url)
        item = next(api_outcomes)
        if isinstance(item, Exception):
            raise item
        return item

    monkeypatch.setattr(aop.requests, "get", fake_api)
    monkeypatch.setattr(aop.time, "sleep", lambda _: None)
    assert aop.api_get("https://www.ieso.ca/api/test") == b"[]"
    assert len(api_calls) == 3

    api_calls.clear()
    monkeypatch.setattr(aop.requests, "get", lambda url, **kw: (api_calls.append(url), _Resp(403))[1])
    with pytest.raises(aop.MarketDataError, match="HTTP 403"):
        aop.api_get("https://www.ieso.ca/api/forbidden")
    assert len(api_calls) == 1

