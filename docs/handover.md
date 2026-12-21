# Transferring the project to canmet-energy (handover runbook)

*Owner decisions 193-200 of December 11, 2026, updated December 21, 2026 to transfer repository ownership
instead of forking or mirroring. Planned cutover: **January 25, 2027**. French version:
[fr/transfert.md](fr/transfert.md).*

The repository transfers ownership on GitHub from `github.com/MaxPr1me/canada-utility-rates` to
**`github.com/canmet-energy/canada-utility-rates`**, moving the website to
**`https://canmet-energy.github.io/canada-utility-rates/`**.

## What moves automatically with a GitHub ownership transfer

Because GitHub transfers the existing repository directly rather than creating a fork or mirror, all
canonical history moves together intact:

- Git history, branches, tags (`data-history`, `data-exports-*`) and pull requests;
- the `data-history` release, with `rates.db` and all dated `rates-YYYY-MM-DD.db.gz` backups, byte for byte;
- every published `data-exports-*` release and its assets;
- issues (numbers, comments, labels) and GitHub Actions run history;
- automatic GitHub web and Git redirects from `MaxPr1me/canada-utility-rates` to
  `canmet-energy/canada-utility-rates` (while no new repository with the old name is created under `MaxPr1me`).

No bare mirror or `migrate_history.py` copy is needed for an ownership transfer. (`scripts/migrate_history.py`
and Monthly Scrape's `migrate_from` inputs remain available only if the history ever needs to be copied into a
separate new repository.) **Every step below waits for the owner's explicit go at the time** (decision 193),
and each step says how to check it before moving on.

## Prepared in advance

- **Repository identity is discovered**, not hard-coded. The database download (`scripts/pull_history_db.py`),
  the scrapers' identification, the links to the simulated buildings (`pipeline/archetype_costs.py`), model
  repository links (`pipeline/representative_models.py`), monitoring (`scripts/model_monitoring_issue.js`,
  matching pre-transfer runs by immutable repository ID), the Downloads tab (`scripts/describe_downloads.py`)
  and the site footer (`site/js/site-config.js`) all follow the repository they run in (`pipeline/repository.py`,
  `GITHUB_REPOSITORY`).
- **Two organizations** in the header and a contact link in the footer (decision 196). Deploy Site fills
  them from repository variables (values below).
- The default branch stays `main` (decision 200): the workflow triggers assume it.

## Values to set in repository variables (step 3)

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

1. **Access and organization policies (owner):**
   - Confirm `MaxPr1me` has permission to transfer repositories into `canmet-energy` and retains admin access
     after transfer (decision 193).
   - Confirm no repository named `canada-utility-rates` already exists under `canmet-energy`.
   - Confirm `canmet-energy` organization policies allow GitHub Actions (`actions/checkout`, `actions/setup-python`,
     `actions/github-script`, `actions/upload-artifact`, `actions/configure-pages`,
     `actions/upload-pages-artifact`, `actions/deploy-pages`), workflow `GITHUB_TOKEN` write permissions
     (`contents`, `issues`, `pages`) and public GitHub Pages using GitHub Actions.
2. **Last pre-transfer runs:** the January 1 and January 4 Monthly Scrapes and the January 15 Ontario Price
   Archive run must have succeeded, with no open failure issue about the database.

## On January 25, 2027

### Step 1. Pause scheduled writers and record the baseline (go)

In `MaxPr1me/canada-utility-rates`, open Actions and temporarily disable these workflows so no run executes
mid-transfer:

- Monthly Scrape
- Ontario Price Archive
- Market Benchmarks
- Source Health
- Data Exports

Record the verification baseline:

- **`rates.db` SHA-256:** the SHA-256 shown on the `data-history` release page for `rates.db`.
- **`scrape_runs` latest id:** run `python scripts/pull_history_db.py`, then:

  ```
  python -c "import sqlite3; print(sqlite3.connect('data/db/rates.db').execute('select max(id) from scrape_runs').fetchone()[0])"
  ```

**Check:** no data workflow is running or queued.

### Step 2. Transfer ownership on GitHub (go)

In `MaxPr1me/canada-utility-rates`, open **Settings → General → Danger Zone → Transfer ownership**:

- New owner: `canmet-energy`
- Repository name: `canada-utility-rates` (default branch stays `main`, decision 200)

**Check:**
- `https://github.com/canmet-energy/canada-utility-rates` opens with all commits, branches, issues, labels and
  releases intact.
- The `data-history` release's `rates.db` SHA-256 matches the baseline recorded in step 1, and every dated
  backup and `data-exports-*` release is present.

### Step 3. Verify settings and set branding variables (go)

In `canmet-energy/canada-utility-rates`:

- **Settings → Actions → General:** confirm Actions are enabled and workflows can use their declared
  `GITHUB_TOKEN` permissions (`contents: write`, `issues: write`, `pages: write`).
- **Settings → Pages:** confirm source is **GitHub Actions** and the site address is
  `https://canmet-energy.github.io/canada-utility-rates/`.
- **Settings → Environments → `github-pages`:** confirm `main` is allowed to deploy.
- **Settings → Secrets and variables → Actions → Variables:** add the values from the table above (if not
  already present).
- **Actions:** re-enable the workflows paused in step 1.

**Check:** the Actions tab lists every workflow enabled and `main` is the default branch.

### Step 4. Smoke runs and site refresh (go; decision 195)

1. **Deploy Site:** Run workflow.
   - **Check:** `https://canmet-energy.github.io/canada-utility-rates/` opens in English and in French.
   - The header names LEEP and CanmetENERGY in Ottawa, each linked to its page in the page's language; the
     footer points to `canmet-energy/canada-utility-rates` and shows the contact link.
   - The Downloads tab lists the newest `data-exports-*` package with working links under
     `canmet-energy/canada-utility-rates`.
2. **Market Benchmarks:** Run workflow.
   - **Check:** the run is green, and the committed `site/data/archetype_costs.json` and
     `site/data/representative_models.json` links now point to `canmet-energy/canada-utility-rates`.
3. **Monthly Scrape** with the utility `BC Hydro`.
   - **Check:** the run is green, and its "Database history" note verifies history against the existing
     `data-history` database (starting from the baseline run id in step 1).
   - A new dated backup appears in `data-history`, and **Deploy Site** and **Data Exports** follow cleanly.

### Step 5. Update local remotes and documentation links (go)

- Point local checkouts at the new address:

  ```
  git remote set-url origin https://github.com/canmet-energy/canada-utility-rates.git
  ```

- Update the remaining clone/download example addresses (`MaxPr1me/canada-utility-rates` →
  `canmet-energy/canada-utility-rates`) in `README.md`, `AGENTS.md` and `docs/fr/demarrage-rapide.md` (keep
  historical run attribution links where they refer to past evidence).
- Do not create a new repository named `canada-utility-rates` under `MaxPr1me` if you want GitHub's
  automatic redirects from the old URL to remain active.

## Rollback

Before step 2, re-enable the workflows paused in step 1. After step 2, an organization admin can transfer
ownership back to `MaxPr1me`, and `data-history` keeps its dated backups from before the transfer.
