# Moving the project to canmet-energy (handover runbook)

*Owner decisions 193-200 of December 11, 2026. Planned cutover: **January 25, 2027**. French version:
[fr/transfert.md](fr/transfert.md).*

The project moves from `github.com/MaxPr1me/canada-utility-rates` to
**`github.com/canmet-energy/canada-utility-rates`**, with the website at
**`https://canmet-energy.github.io/canada-utility-rates/`**. Four things move:

- the code and its history: every branch and tag, mirrored with Git;
- the history database: the `data-history` release, with `rates.db` and its dated backups;
- the published download packages (the `data-exports-*` releases);
- the website settings: the GitHub Pages source and the names and contact shown on the site.

Nothing is rebuilt from exports. The database moves byte for byte, and every file is checked against its
SHA-256 fingerprint. **Every step below waits for the owner's explicit go at the time** (decision 193), and
each step says how to check it before the next one starts.

## Prepared in advance (built December 11, 2026)

- **Migration mode** of the Monthly Scrape (`scripts/migrate_history.py`, decision 194): the destination's
  own Monthly Scrape copies the database, its backups and every published download package from the source.
  Each copy is checked against its fingerprint, and the run scrapes nothing. It refuses to overwrite a
  different database and can be started again if it stops halfway. It is tested on synthetic databases;
  its first real run is the migration itself.
- **Two organizations** in the header and a contact link in the footer (decision 196). Deploy Site fills
  them from repository variables (values below).
- **Repository identity is discovered**, not written into the code. The database download, the scrapers'
  identification, the links to the simulated buildings and the site footer follow the repository they run
  in (`pipeline/repository.py`, `site/js/site-config.js`).
- The default branch stays `main` (decision 200): the workflow triggers assume it.

## Values to set in the destination (step 3)

Repository variables (Settings, then Secrets and variables, then Actions, then Variables):

| Variable | Value |
|---|---|
| `CUC_ORGANIZATION_NAME_EN` | `Local Energy Efficiency Partnerships (LEEP)` |
| `CUC_ORGANIZATION_NAME_FR` | `Partenariat local pour l’efficacité énergétique (LEEP)` |
| `CUC_ORGANIZATION_URL` | `https://natural-resources.canada.ca/energy-efficiency/home-energy-efficiency/local-energy-efficiency-partnerships-leep` |
| `CUC_ORGANIZATION_URL_FR` | `https://ressources-naturelles.canada.ca/efficacite-energetique/efficacite-energetique-maison/partenariats-locaux-matiere-defficacite-energetique-leep` |
| `CUC_ORGANIZATION2_NAME_EN` | `CanmetENERGY in Ottawa` |
| `CUC_ORGANIZATION2_NAME_FR` | `CanmetÉNERGIE à Ottawa` |
| `CUC_ORGANIZATION2_URL` | `https://natural-resources.canada.ca/science-data/science-research/research-centres/ottawa-research-centre` |
| `CUC_ORGANIZATION2_URL_FR` | `https://ressources-naturelles.canada.ca/science-donnees/science-recherche/centre-recherche/centre-recherche-dottawa` |
| `CUC_CONTACT_URL` | `mailto:leep@nrcan-rncan.gc.ca` |
| `CUC_CONTACT_LABEL_EN` | `Safety and support contact` |
| `CUC_CONTACT_LABEL_FR` | `Contact pour la sécurité et le soutien` |

The names and addresses are those of the official NRCan pages, checked December 11, 2026. The logo
variables (`CUC_LOGO_*`, `CUC_LOGO2_*`) stay empty until approved logo files are supplied.

## Before the day

1. **Access (owner):** MaxPr1me gets admin access to the new repository (decision 193).
2. **Create the repository (go):** create `canmet-energy/canada-utility-rates` as an **empty, public**
   repository, with no README, licence or `.gitignore`, so that the mirror can fill it.
3. **Last source runs:** the January 1 and January 4 Monthly Scrapes and the January 15 Ontario Price
   Archive run must have succeeded in the source, with no open failure issue about the database.

## On January 25, 2027

### Step 1. Freeze the source (go)

In `MaxPr1me/canada-utility-rates`, open Actions and disable these workflows:

- Monthly Scrape
- Ontario Price Archive
- Market Benchmarks
- Source Health
- Data Exports

Deploy Site stays on for now. Then note the **cutoff**:

- **`expected_sha256`:** the SHA-256 that the `data-history` release page shows for `rates.db`.
- **`cutoff_scrape_run`:** the number of the newest scrape run. On a computer, run
  `python scripts/pull_history_db.py`, then:

  ```
  python -c "import sqlite3; print(sqlite3.connect('data/db/rates.db').execute('select max(id) from scrape_runs').fetchone()[0])"
  ```

**Check:** no source data workflow is running or queued.

### Step 2. Mirror the code (go)

```
git clone --bare https://github.com/MaxPr1me/canada-utility-rates.git
cd canada-utility-rates.git
git push --mirror https://github.com/canmet-energy/canada-utility-rates.git
```

A bare clone is used instead of `--mirror` because GitHub refuses the hidden `refs/pull/*` references.

**Check:** `git ls-remote` shows the same `main` commit and the same tags (`data-history`,
`data-exports-*`) on both repositories.

### Step 3. Set up the destination (go)

- **Settings, Pages:** source "GitHub Actions".
- **Settings, Actions, General:** allow actions.
- **Settings, Secrets and variables, Actions, Variables:** the values in the table above.
- **Issues, Labels:** create `scrape-issue` and `automated` (failure and monitoring issues use them).

**Check:** the Actions tab lists the workflows. A scheduled run may start from the next date, and that is
expected.

### Step 4. Migrate the database and the packages (go)

In the destination, open Actions, then **Monthly Scrape**, then **Run workflow**:

- **migrate_from:** `MaxPr1me/canada-utility-rates`
- **expected_sha256:** the value from step 1
- **cutoff_scrape_run:** the number from step 1
- **utility** and **province:** leave empty

**Check:** the run is green.

- The destination's `data-history` release holds `rates.db` with the same SHA-256 as the source, the same
  dated backups and `migration-manifest.json`.
- Every `data-exports-*` package appears under Releases, none marked "latest".

If the run stops, read its error, fix the cause and start it again: it skips what is already copied.

### Step 5. Smoke runs (go; decision 195)

1. **Deploy Site:** Run workflow.
   - **Check:** `https://canmet-energy.github.io/canada-utility-rates/` opens in English and in French.
   - The header names LEEP and CanmetENERGY in Ottawa, each linked to its page in the page's language,
     and the footer shows the contact link.
   - The Downloads tab lists the newest package.
2. **Monthly Scrape** with the utility `BC Hydro`.
   - **Check:** the run is green, and its "Database history" note says the history was verified against
     the migrated database.
   - A new dated backup appears in `data-history`, and Deploy Site and Data Exports follow.
3. **Data Exports:** it publishes a new package, or reports that the data is unchanged.

### Step 6. Switch over (go)

The destination is now the only writer: its schedules run from the next date (February 1 for the Monthly
Scrape and the Ontario Price Archive). The IESO keeps its daily price files for about 90 days, so the gap
since the source's January 15 run loses nothing.

### Step 7. Close the source (go; decision 199)

1. Commit a short notice at the top of the source README: "This project moved to
   github.com/canmet-energy/canada-utility-rates on January 25, 2027." Deploy Site publishes it once more.
2. Disable the source's remaining workflows (Deploy Site, the monitoring workflow).
3. Archive the source repository (Settings, Archive this repository). It stays readable; its `data-history`
   and `data-exports-*` releases stay as the historical originals, and nothing is deleted.

The old website stays online as it was. Ask the owner before replacing it with a page that points to the
new address.

### Step 8. After the move

- Point local copies at the new address:
  `git remote set-url origin https://github.com/canmet-energy/canada-utility-rates.git`
- Open issues do not move with the mirror. The destination's monitoring opens its own issues as needed.

## Rollback

Until step 7, re-enable the source's workflows. The source release was never changed, and the destination
can be deleted and started again. After step 7, the owner can unarchive the source.
