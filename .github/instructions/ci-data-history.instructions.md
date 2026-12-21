---
description: "Use when changing GitHub Actions workflows, the scrape pipeline or the database tooling: .github/workflows/ (scrape.yml, source-health.yml, deploy.yml), pipeline/run_scrape.py, pipeline/export_json.py, pipeline/validate.py, pipeline/diff_report.py, scripts/check_db_history.py, scripts/pull_history_db.py, scripts/migrate_history.py, scripts/describe_downloads.py, scripts/coverage_gate.py, data/sources/coverage_ledger.json and schema/. Covers the single-writer SQLite history in the data-history release, restore and SHA-256 digest checks, history verification, upload order and backups, dispatch inputs, the migration mode, pipefail and runner pins, the public provenance notice, the coverage gate and its ledger, upserts and workflow_run deployment chaining."
applyTo: ".github/workflows/**, scripts/check_db_history.py, scripts/pull_history_db.py, scripts/migrate_history.py, tests/test_migrate_history.py, scripts/describe_downloads.py, tests/test_describe_downloads.py, pipeline/repository.py, scripts/coverage_gate.py, scripts/model_monitoring_issue.js, pipeline/model_monitoring.py, tests/test_model_monitoring.py, data/sources/coverage_ledger.json, pipeline/run_scrape.py, pipeline/export_json.py, pipeline/export_packages.py, tests/test_export_packages.py, pipeline/validate.py, pipeline/diff_report.py, schema/**"
---
# CI, database history and the coverage gate

Market workflows: [market-data.instructions.md](market-data.instructions.md). Provenance export and
snapshot rules: [scrapers.instructions.md](scrapers.instructions.md). Model export:
[representative-models.instructions.md](representative-models.instructions.md).

## Single-writer database (owner decision 2026-10-16)

- The Monthly Scrape is the only writer of `data/db/rates.db` (AGENTS.md safeguard). The master copy
  is asset `rates.db` of the `data-history` GitHub release, next to dated `rates-YYYY-MM-DD.db.gz`
  backups (the newest 12 are kept). Deleting the release deletes the database and every backup.
- The schema is `schema/create_tables.sql`. Earlier snapshots, tariff versions and scrape runs must
  survive every change; the history check below rejects any loss.
- Restore: look up the release with `gh api .../releases/tags/data-history`. Only HTTP 404 (no
  release) starts a new database (`history=new`, then `run_scrape --init-db`); any other lookup
  failure stops the run. `rates.db` must be the single uploaded asset with a `sha256:` digest, and the
  download must match it.
- `scripts/check_db_history.py stats --db ... --out ...` runs after the restore and
  `verify --db ... --before ...` before the upload. Verify requires `PRAGMA integrity_check` ok; no
  fewer snapshots, tariff versions or scrape runs; a highest snapshot id that is not lower; and an
  unchanged SHA-256 digest over all earlier snapshot rows (rate components are only reported). It
  posts one public `::notice title=Database history::` (or `::error`). A failed check uploads nothing.
- Upload the dated backup first, then `rates.db` (`--clobber` deletes the existing asset before
  uploading its replacement). Prune the backups to the newest 12 after the bot commit.
- `scripts/pull_history_db.py` (`--output`, `--dry-run`, `--repository`) takes its repository from
  `pipeline/repository.py` (the option, `CUC_REPOSITORY`, `GITHUB_REPOSITORY`, then the checkout's GitHub
  `origin`; none stops the script, never a fixed owner, fork portability 2026-12-08), resolves the public
  asset through the GitHub API (`GITHUB_API_URL`/`GITHUB_SERVER_URL` when set), verifies its size and
  digest, copies an older local file to
  `data/db/backups/rates-<UTC timestamp>.db` and then `os.replace`s it. It never uploads.
- `tests/test_ci_history.py` covers the history check and the download script.

## Monthly Scrape (`scrape.yml`)

- Runs at 08:00 UTC on the 1st (the full run), at 08:00 UTC on the 4th for the monthly-price group,
  and on manual dispatch with an optional `utility` or `province` input (not both). Inputs and
  `github.event.schedule` reach the shell only through `env`.
- **Monthly-price run (owner decisions 2026-11-20 and 2026-11-23):** the active registry entries with
  `monthly_price_refresh: true` (`run_scrape --monthly-price-refresh`), whose monthly price is usually
  posted after the 1st. Since 2026-12-10 the group also holds the four Alberta Rate of Last Resort
  sellers whose new two-year term appears after January 1 (DERS, ENMAX Energy, EPCOR Energy Alberta,
  Red Deer; owner decision 171 of 2026-12-11). "Run scrapers" selects it when `$SCHEDULE` equals the cron string, which must
  equal `MONTHLY_PRICE_CRON` in `pipeline/model_monitoring.py` (a test checks both). It uses the same
  restore, tests, history check and publication as every run.
- **Input check (owner decision 2026-11-20):** after the checkout and before anything is installed,
  `python3 -m scrapers.registry --utility="$UTILITY" --province="$PROVINCE"` (the runner's own Python;
  `scrapers/registry.py` is standard library only) rejects both inputs set, a province that is not
  two letters (naming the utility box, and the utility when the text is one), a code with no active
  utility (listing the valid codes) and a utility not found ignoring accents and case (naming the
  closest registry names), each as an `::error title=Inputs::` annotation that says what to type.
- Order: check out; check inputs; restore and digest-check the database (initialize only a new one);
  run the deterministic tests; scrape; `pipeline.validate`; synchronize with `git pull --ff-only origin
  main`; refresh the heating-oil prices (`scripts/fetch_heating_oil.py`, continue-on-error: a failed
  download keeps the last file; spark gap, owner decision 152 of 2026-11-26); `pipeline.export_json`
  (models, then the spark gap and the archetype costs); reject empty exports; report the coverage gate; verify the history;
  upload; diff report; commit `site/data/` and `data/fuel/` with a plain `git push`; prune backups. A
  queued dispatch
  checks out its dispatch-time commit, so the sync makes the export see the previous writer's bot
  commit; generated files are never rebased onto newer inputs, like the market workflows (issue #5;
  owner decision 2026-11-04). A push rejected because `main` moved after the export fails the run
  after the database is saved; start a new dispatch rather than re-running the failed job.
- The diff report (`pipeline.diff_report`) compares the newest run with the one before it, but only for
  utilities with records in the newest run (owner decision 2026-11-20). The previous run's other
  utilities are counted under "Not compared" instead of being listed as removed; a utility that
  returned nothing is named by the run's provenance notice.
- A failure after the input check opens an issue that includes a Database History section.
  Deployment is separate.
- **Migration mode (owner decision 194, 2026-12-11; the Canmet handover):** a manual run with `migrate_from`
  (OWNER/NAME), `expected_sha256` (the source rates.db digest shown on its data-history release) and
  `cutoff_scrape_run` (the source's newest scrape run) skips the scrape and monitor jobs and runs only the
  `migrate` job: `scripts/migrate_history.py` (standard library, reusing `check_db_history.read_stats`). It reads
  the source release without changing it; requires one uploaded rates.db whose digest equals `expected_sha256`
  and a digest on every dated backup; checks each download's size and SHA-256, the database's integrity and that
  its newest scrape run equals the cutoff; refuses a destination release whose rates.db or a backup differs (an
  existing history is never overwritten); skips identical assets, so an interrupted copy resumes and a finished
  one re-runs as a no-op; and uploads the backups, then rates.db, then `migration-manifest.json` (source,
  destination, cutoff, digests, counts, run address). A release without rates.db makes the next restore fail,
  never start an empty database. It then copies every published `data-exports-*` release (owner decision 198):
  oldest first, each created as a draft, given every asset (digests checked) and then published with
  `make_latest: false`; a package already published there is skipped, one that differs stops the run, and an
  unfinished draft is completed. `utility` and `province` must stay empty. Each migration run needs the owner's
  go at the time (decision 193). `tests/test_migrate_history.py` covers it on synthetic databases.

## All workflows

- Runners are pinned to `ubuntu-24.04` (owner decision 2026-10-15) and use Python 3.12.
- `defaults.run.shell: bash` adds pipefail, so `cmd | tee` fails its step.
- **Source Health** (`source-health.yml`): 10:00 UTC on the 15th and on dispatch; a non-blocking dry
  run of every source that uploads its log and publishes nothing.
- **Deploy Site** (`deploy.yml`): pushes to `main`, manual dispatch, and `workflow_run` after each
  successful Monthly Scrape, Ontario Price Archive and Market Benchmarks run (the names must equal each
  workflow's `name:`; owner decision 2026-10-30 for the archive). Bot pushes with `GITHUB_TOKEN`
  trigger no workflows, hence `workflow_run`. A `workflow_run` deploy checks out `main`; a failed or
  cancelled run deploys nothing even if it committed data, so dispatch Deploy Site by hand to publish
  such a commit. `workflow_run` fires only from the default branch, and GitHub Pages must use GitHub
  Actions as its source. A `build` job uploads the site artifact and a separate `deploy` job
  (`needs: build`, environment `github-pages`) publishes it, as in GitHub's Pages starter workflows:
  deploying in the upload's own job intermittently found no artifact ("No artifacts named
  github-pages", actions/deploy-pages#451; three failures on AWS-hosted runners from 2026-11-20). A
  failed `deploy` job can be re-run on its own within a day, reusing the build job's artifact
  (`upload-pages-artifact` keeps it one day); later, dispatch Deploy Site. Before the upload, the build
  job writes `site/js/site-config.js` from `github.server_url`/`github.repository` (through `env`), so
  the footer links name the repository being published (fork portability, 2026-12-08). The same step reads
  the optional repository variables `CUC_ORGANIZATION_NAME_EN`/`_FR`, `CUC_ORGANIZATION_URL`/`_URL_FR`,
  `CUC_LOGO_URL`, `CUC_LOGO_ALT_EN`/`_FR`, the same for a second organization (`CUC_ORGANIZATION2_NAME_EN`/`_FR`,
  `CUC_ORGANIZATION2_URL`/`_URL_FR`, `CUC_LOGO2_URL`, `CUC_LOGO2_ALT_EN`/`_FR`; owner decision 196, 2026-12-11),
  `CUC_CONTACT_URL` and `CUC_CONTACT_LABEL_EN`/`_FR` (branding and contact slots, brief section 11, 2026-12-09)
  through `env`, writes them as an `organizations` list (each link an `{ en, fr }` pair) and keeps only https
  addresses (`mailto:` for the contact, an image path inside the site for a logo); unset variables leave the slots
  empty. Setting them is a repository-setting change for the owner (a go at the time); the workflow never needs them.
- **Default branch (classified 2026-12-08, not changed):** the `on.push.branches: [main]` filters cannot
  use expressions, and removing them would let pushes to other branches queue skipped runs that can
  replace a pending run in the shared `utility-data-updates` group. A destination repository therefore
  keeps `main` as its default branch until the owner approves a tested change with non-production smoke
  runs; the checkout refs, `git pull origin main` steps and the monitoring branch filter go with it.
- The three data writers take turns through the `utility-data-updates` concurrency group (rules in
  the market-data instructions).
- **Data Exports** (`data-exports.yml`, owner decision 2026-12-08): `workflow_run` after the same three
  workflows as Deploy Site (and dispatch), checking out the default branch; Deploy Site also follows Data
  Exports itself, so the Downloads tab lists a new package soon after it is published (owner decision 176,
  2026-12-11). Not a data writer: its own
  `data-exports` concurrency group, `contents: write` only for releases, no commit and no database
  access. `pipeline/export_packages.py` builds the package from the committed `site/data/` files and
  fails closed on missing or malformed inputs and on mixed generations (the models' `records_considered`
  and `latest_record_created_at` must match `latest_live_records(rates.json)`, and the revisions' newest
  snapshot run must match the newest stored `scrape_run_id` in `rates.json` and cannot be newer than the
  summary's last scrape run — a targeted run that stored zero valid records advances `summary.json`
  without adding a snapshot). The tag `data-exports-<as_of>-<content digest>`
  comes from the uncompressed file contents, so unchanged data publishes nothing. The release is created
  as a draft with every asset, then published with `--latest=false`. Unpublished `data-exports-` drafts
  (only failed runs leave them, whatever their tag) are removed first; published versions are never
  deleted (owner decision 174, 2026-12-11: every published package is kept). GitHub refuses an empty release asset (the first run, on
  2026-12-08, failed on an empty corrections JSONL), so every tariff file, the corrections included, is
  gzipped and the builder refuses to write an empty file.
  `tests/test_export_packages.py` covers the package and the workflow's shape.
- **Downloads tab description** (owner decision 176, 2026-12-11): Deploy Site's build job runs
  `scripts/describe_downloads.py` (standard library only) before it uploads the site. It lists the releases with
  the job's token (`contents: read`), takes the newest published `data-exports-*` release, downloads its
  `manifest.json` without the token (the asset address redirects to storage that refuses a second credential) and
  writes `site/data/downloads.json` into the published copy only (git-ignored). A problem (no package, an API or
  asset failure, a manifest that does not match its release) writes `"latest": null` with the reason and a
  workflow warning; it never fails the deploy. `tests/test_describe_downloads.py` covers it.
- Known harmless warning: "git ... exit code 128" in the checkout post-step, because
  `.claude/worktrees/agent-*` are committed gitlinks without `.gitmodules`.
- The owner dispatches workflows from the GitHub web UI; there is no local `gh` CLI.

## Pipeline scripts

- `run_scrape.py` upserts with `ON CONFLICT ... DO UPDATE SET` and NULL-safe `IS` comparisons, so
  re-runs are idempotent. `--province` filters through `get_active_utilities()`, which skips merged
  and retired entries. `--utility` finds any registry entry ignoring accents, case and repeated spaces
  (`scrapers.registry.find_utility`); an unknown name exits 1 naming the closest registry names.
  `--monthly-price-refresh` (not with `--utility` or `--province`) runs `monthly_price_utilities()`
  and exits 1 when no active entry is flagged. Locally use `--dry-run` only; `--init-db` creates an
  empty practice database.
- Per-run provenance summary: `tally_provenance`, `summarize_run`, `format_summary_markdown` and
  `append_step_summary` (a Markdown table in `$GITHUB_STEP_SUMMARY`; no schema change).
  `format_github_notice()`/`emit_github_notice()` print one public `::notice title=Scrape provenance::`
  annotation (live, seed and invalid totals; failed, no-valid and seed-only utilities), escaping `%`,
  CR and LF, only when `GITHUB_ACTIONS == "true"`. Tests that call `main()` set or clear that variable.
- `pipeline.validate` reconfigures stdout so Windows consoles do not crash on non-ASCII names.
- `export_json.py` writes the site JSON, then the representative models, then the spark gap
  (`export_spark_gap`, method SG-1, owner decision 143 of 2026-11-26: never raises, and a failure keeps
  the previous `spark_gap.json`). The Market Benchmarks and Ontario Price Archive workflows run
  `python -m pipeline.spark_gap --build` right after their model refresh and before "Record model change
  history" (continue-on-error), and stage `site/data/spark_gap.json` with the models. Then it writes the
  archetype costs (`export_archetype_costs`, method AC-1, owner decisions 105-106 of 2026-11-24: never
  raises, a failure keeps the previous `archetype_costs.json`, and the simulated buildings already read
  for the models are reused). The same two workflows run `python -m pipeline.archetype_costs --build`
  right after the spark gap ("Refresh archetype costs", continue-on-error) and stage
  `site/data/archetype_costs.json`; Market Benchmarks' push paths include `pipeline/archetype_costs.py`
  and its test step runs `tests/test_archetype_costs.py`. Right after
  `rates.json` it
  writes `rate_history_revisions.json` for the Rate History tab (owner decision 55, 2026-11-23): the
  same-date corrections found in `historical_snapshots`, which `rates.json` cannot show because a stored
  version keeps only its latest values. Only live snapshots count, floating-point noise is not a
  correction, a line repeated within one snapshot is left out and a tariff version whose newest snapshot
  is not live is skipped. A failure is logged and keeps the previous file.
- `run_scrape --summary-json PATH` optionally writes the existing per-utility provenance summary
  with expected utility names, full/targeted scope (`scope.group` is `monthly_price_refresh` for the
  run on the 4th, otherwise null), dry-run status and run/attempt identity.
  Receipt failure is logged without changing the scrape or database behavior. Each row's
  `excluded_seed` counts the part of `seed` labelled by `mark_fallback` with
  `scrapers.base.EXCLUDED_CLASS_FALLBACK_REASON` (Ontario street lighting); public totals still
  count those records as seed.

## Model monitoring

Comparison/history policy is in the
[model rules](representative-models.instructions.md#change-monitoring-phase-8-owner-decision-2026-11-17).
The following workflow decisions were approved on 2026-11-17.

- Reuse the existing model build in each data writer. Record history after generation and stage it
  with the models in the same publication step (with `model_cost_quarterly.json`, which `--record`
  derives from it; the Monthly Scrape stages all of `site/data/`). Never add a build or database writer
  for monitoring.
- `scripts/model_monitoring_issue.js` captures actual step outcomes and collects run/attempt-bound
  generation, source and publication receipts. A green workflow or an unchanged file proves
  neither source health nor a successful model generation. A partial scrape cannot satisfy a
  full-registry cadence check; per-utility recovery stays scoped to its checked sources.
- A source check passes only with live records, no invalid records, no error and no estimates
  other than labelled excluded-class estimates (`excluded_seed`, owner decision 2026-11-18). Any
  other estimate is a source problem; receipts without the field count every estimate.
- **Manual-update utilities (owner decision 2026-11-19, issue #6):** a well-formed ledger
  `manual_update` lets that utility's estimates-only check (no live, no invalid, no error) pass
  while the receipt's `checked_at` date is on or before `review_by`; after it the check fails and
  asks for the yearly manual procedure. A malformed or unreadable ledger grants no exemption. Any
  live, invalid or error result is checked normally.
- The three data writers and Source Health call `model-monitoring.yml`, a reusable read-only
  reporting job with **no schedule**. Its `model-monitoring-issues` job concurrency serializes issue
  updates without putting Source Health in the data-writer concurrency group.
- Check on existing/manual runs only. Read scheduled due times from the workflow YAML; Market
  Benchmarks is due after qualifying completed parent workflows, not on an invented calendar.
  A missing refresh becomes overdue **strictly more than 24 hours after its due time**, detected
  at the next check. Known failures are reported immediately. This grace never extends tariff
  expiry, audit/review deadlines or observed-market validity rules. Complete workflow silence
  cannot be detected until another check runs.
- **Monthly-price schedule (owner decisions 2026-11-20 and 2026-11-23):** the full refresh's due
  time comes from `scrape.yml`'s crons other than `MONTHLY_PRICE_CRON`, which has its own check,
  `workflow:scrape.yml:monthly-price`: a successful full or monthly-price run after its due time
  meets it, and it is overdue strictly more than 24 hours later. A failing source check of a
  monthly-price utility (the registry flag, read by `main()`; an unreadable registry holds nothing)
  seen between the full run's due time and the next monthly-price due time is held (`ok: null`, no
  issue). A newer check replaces it, and if none arrives within 24 hours of that due time it is
  reported. Other utilities and other days are reported at once.
- A run stopped by its input check (outcome receipt `inputs: "failure"`; owner decision 2026-11-23)
  is neither a failure nor a refresh: it scraped and saved nothing, and its own error says what to
  type. Older receipts without the field are read as before.
- Reuse the coverage gate, crosswalk coverage, reviewed block-period, percentage-rider and subsidy
  checks (the last two since method 7T-1, 2026-11-24) and the observed-market reader. Missing/invalid
  configuration and unmapped live tariffs remain problems; a documented
  `not_computable` model is not inherently corrupt. Do not hide known coverage gaps.
- `rate_history_series` (Rate History, 2026-11-24) checks `site/data/rate_history_series.json`
  against the current `rates.json` with `pipeline/rate_history.series_problems`: a series that no
  current live tariff matches, or a line that no tariff's newest live version carries (usually a
  renamed or dropped component), is a problem until the reviewed list is updated. An unreadable list
  is a problem too.
- `market_energy_estimate` (method 7S-2, owner decision 119, 2026-11-25) reads the published models: a
  model whose estimated market energy failed on an input (`energy_estimate.available` false with
  `input_problem` true; for example a stale market history or unreadable simulated buildings) shows
  delivery charges only and is a problem until a refresh makes the estimate again.
- `spark_gap` (method SG-1, owner decisions 143 and 152, 2026-11-26; `pipeline.spark_gap.spark_gap_problems`)
  is a problem when the reviewed inputs in `data/models/spark_gap.json` are invalid or a `reviewed` or
  `checked` date is more than `reviews_max_age_days` (365) old, when `site/data/spark_gap.json` is
  missing, invalid or older than `representative_models.json` (its last build failed), or when a
  heating-oil series in `data/fuel/heating_oil_prices.json` is missing or its newest usable month is
  more than `max_lag_months` (3) before the current month. Model input fingerprints leave out the
  `heating_oil` tax lines (`MODEL_TAX_FUELS`), so those spark-gap-only lines never enter the change log.
- `archetype_costs` (method AC-1, owner decision 105, 2026-11-24;
  `pipeline.archetype_costs.archetype_costs_problems`) is a problem when the reviewed inputs in
  `data/models/archetypes.json` are unreadable or invalid, or a `checked` or `reviewed` date is more
  than `reviews_max_age_days` (365) old, and when `site/data/archetype_costs.json` is missing, not an
  AC-1 SIMULATED document or older than `representative_models.json` (its last build failed). A
  building that is not computable (an ended or missing price) is not a problem: the next export prices
  it again. The archetype costs never enter the model fingerprints, the change log or Rate History.
- Keep one bot-owned, marked monitoring issue for input/refresh problems, never ordinary price
  changes. Preserve unchecked problems and maintainer text, reject older recovery evidence and
  avoid duplicating a failure already reported by its workflow. Only monitoring-owned issues are
  auto-closed, with recovery evidence; publication problems require verified publication.
- **Quarterly "Rates not updated in a year" issue (owner decisions 2026-11-23 and 2026-11-24):** a
  separate bot-owned issue per quarter (marker `rates-not-updated:v1`, title "Rates not updated in a
  year: 2027 Q1"), never part of the monitoring issue's checks. The report's `freshness` section
  carries the gate's flagged documents (none when the gate inputs could not be read: then nothing is
  created or closed). Only the report run creates a quarter's issue, and only when something is
  flagged: the monitoring job of a successful full Monthly Scrape in January, April, July or October,
  proven by that same run's receipts (full source scope, completed sources, successful generation and
  publication). Every monitoring run refreshes the open issue's list (maintainer text outside the
  marked region is kept) and closes it when the list is empty; a closed issue is never reopened or
  recreated in its quarter, so new flags wait for the next report, which closes an open earlier issue
  as superseded. Two open marked issues are refused. It runs after the monitoring issue and stays
  non-blocking like the rest of the job.
- Recording, evidence upload and the reusable reporting job are non-blocking. Failures stay
  visible in Actions logs/annotations and diagnostic artifacts; missing receipts stay unverified.
  These failures must not bypass database safety gates or turn a valid publication into a failed
  workflow that prevents deployment. The reporter uses standard-library Python and Node built-ins;
  both sides of its JSON subprocess pipe use UTF-8, including on Windows.

## Coverage gate (`scripts/coverage_gate.py`, owner decisions 2026-10-30)

- Decides whether "nationwide live-rate coverage is complete" may be claimed. Scope: the active
  registered utilities and their main building classes with documented exclusions; representative
  models do not gate.
- Options `--as-of`, `--json`, `--report-only`, `--verbose`, `--max-age-days` (120) and `--warn-days`
  (30); standard library only. It checks every active registry entry (`active`/`partial`) against
  `site/data/rates.json` and `data/sources/coverage_ledger.json`.
- Errors: `no_live_output` (no live record whose effective date has been reached and whose end date
  has not passed), `no_audit`, `stale_audit`, `deferred_open`, `monitor_overdue`, `ledger_orphan`,
  `ledger_invalid`. Warnings: `monitor_due_soon`, `live_expiring`, `not_updated_in_a_year`, `not_refreshed`.
- **`not_updated_in_a_year` (owner decisions 2026-11-23 and 2026-11-24):** a lag of a few months is
  acceptable, a year is the alarm. Each official document behind a utility's current live prices
  (a component's `source_url`, else its tariff's) is checked on its own, so a stale tariff sheet
  cannot hide behind a fresh monthly or RPP price. Its date is its last real price change, read from
  every stored live version in `rates.json`: a value, a tier or demand threshold, or a priced line
  that appears or disappears; re-dated identical values and renamed lines with the same value are
  not changes. A line first takes its own effective date (else its tariff's); a replaced value is
  dated by its replacement. $0 and value-less ("Variable") lines and ended prices are ignored (an
  ended price is a `live_expiring`/`no_live_output` question). A document is flagged strictly after
  the anniversary of that date (29 February falls due on 28 February). The result's `freshness`
  field lists the flagged documents, and the summary names the utilities. It is never an error.
- **`not_refreshed` (2026-12-10; owner decision 172 of 2026-12-11: summaries only, never the issue):** a current live
  tariff that the utility's latest stored run did not store again. A run re-stores each tariff it reads
  under its own `scrape_run_id`, so the newest version of a tariff (the site's grouping: name and
  customer class) that is live and not ended but carries an older run id than the utility's newest
  record (estimates included) was missed: a parser that failed closed on one class, a renamed tariff or
  a run that fell back to estimates. Hydro-Québec's Demand Response Commitment and Eastward's General
  Service went unreported this way until December 9. The result's `not_refreshed` field lists them, the
  summary names the utilities, and `model_monitoring` copies the list into its report and job summary
  only: it is never a failed check, so it neither opens nor keeps the monitoring issue open (the owner's
  freshness policy accepts a lag of a few months). Fix the parser, or end a tariff the utility dropped;
  the next run that stores it clears the warning.
- Ledger schema 1: per registry name an `audit` {date, basis, source}, the string lists `excluded`,
  `source_blocked` and `deferred`, a `monitor` {item, review_by}, an optional `stored_name` and an
  optional entry-only `manual_update` {reason, decided, review_by} (exactly these keys; review_by on
  or after decided) for a source refreshed by hand. Its review date counts like a monitor item
  (`monitor_due_soon`, then `monitor_overdue`); it never stands in for live output.
  Two more entry-only keys serve the one-year check: `freshness_exempt` {reason, decided} (exactly
  these keys, no end date; AESO, which publishes no price, and Maritime Electric, whose yearly manual
  update already covers it) and `freshness_review` {reviewed, finding, basis, optional review_by}
  with `finding` one of `legitimate`, `parser_fixed`, `moved_on` and review_by after reviewed and at
  most one year later (the default). A review clears only the documents already flagged on its date,
  until review_by; a document that turns a year old later is flagged again, and a real change clears
  it by itself. One note per utility (Git keeps earlier ones); an exempt utility needs none.
  Malformed entries grant nothing and are `ledger_invalid`.
  `groups` let entries inherit an audit and standard exclusions (`"group": "ontario_electricity"`); an
  entry's own audit wins and the lists are concatenated. The ledger records decisions and never
  changes a rate. Undecided items go under `deferred`, which keeps the gate failing until resolved.
- `stored_name` exists because the export keys records by the scraper's utility name: "Energir"
  (registry "Énergir") and "Liberty Utilities Gas NB" (registry "Liberty Utilities NB").
- `scrape.yml` runs it after the export as a `continue-on-error`, `--report-only` step that posts one
  `::notice`/`::warning` "Coverage gate" annotation; it never blocks the database save.
- The README may say coverage is complete only when the gate passes, and a passing gate never
  dismisses a known source contradiction.
- `tests/test_coverage_gate.py` uses synthetic inputs only, never the live export.
