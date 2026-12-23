---
description: "Use when changing the static website under site/: index.html, css/, js/app.js (Rate Browser, Market Pricing, Compare), js/tariff-charts.js (time-of-use strip and energy block chart), js/models.js (Representative Models), js/archetypes.js (Building Archetypes), js/across-canada.js, js/rate-history.js (Rate History), js/i18n.js and js/i18n/ (English/French interface) and the site/data/ JSON it reads. Covers the eight views, keeping seed (estimated) rates out of the rate views, the tariff Copy control, filterState Sets, the province-to-utility cascade, dedupe by effective date, formatCharge, Compare (up to four tariffs grouped by charge type, never totalled or converted), the time-of-use strip and energy block step chart of the details window and Compare (decision 180: reviewed hours only, fail closed), the Ontario/Alberta market dashboard, the window.CanadaUtilityModels API and shared lazy load, the Rate History periods, reviewed series and event lists and hand-built SVG charts, safe DOM building, failure notices, the estimated market energy note, the Building Archetypes tab (simulated, lazy, phone cards), the Across-Canada sub-tabs and spark gap view, the deployment settings and branding/contact slots, the Content Security Policy and the vendored Chart.js (site/vendor), the bilingual interface (t()/tp() keys, French dictionaries, source text marked lang=en, dataText for pipeline texts, French glossary, completeness and pseudo-language tests), offline browser tests, and accessibility (WCAG 2.2 AA automated checks in both languages, colour tokens, focus, dialog and filter-list keyboard behaviour, the heatmap values table)."
applyTo: "site/**"
---
# Static website

A plain HTML, CSS and JavaScript single-page app, deployed to GitHub Pages and reading `site/data/`. Its one
third-party script, Chart.js, is served by the site itself from `site/vendor/` (see "Content Security Policy and
vendored scripts" below). The Rate History charts are hand-built SVG instead: Chart.js cannot draw a bar as
wide as a price period, and SVG keeps working if the library fails to load. Model data rules, including
Across-Canada's: [representative-models.instructions.md](representative-models.instructions.md). Market
file rules: [market-data.instructions.md](market-data.instructions.md).

## Content Security Policy and vendored scripts (interval contract D17, owner decision 185, 2026-12-11)

- `index.html` sets the policy in a `<meta http-equiv="Content-Security-Policy">` before any script or stylesheet:
  scripts, Web Workers (`worker-src 'self'`), data (`connect-src`) and fonts from this site only, no plugins (`object-src 'none'`), `base-uri` and
  `form-action` limited to this site, images from this site, `data:` or `https:` (an approved logo). Inline styles stay
  allowed (style attributes cannot run code; the tests also inject style sheets to simulate a reader's spacing).
  Never add an inline `<script>`, an `on...=` attribute, `eval` or `new Function`, or a script, font or data file
  from another site: the policy blocks them. Links to other sites are not affected.
- Third-party files live in `site/vendor/`, unmodified, each listed in `site/vendor/manifest.json` with its version,
  licence, npm source, package integrity and the SHA-256 of every file (`tests/test_site_vendor.py` checks them;
  `.gitattributes` keeps them byte for byte with `-text`). To update one, download the package from the npm
  registry, verify its published integrity, copy the file and its licence and update the manifest.
- `test_every_view_loads_nothing_from_other_sites_and_obeys_its_csp` (tests/test_site_accessibility.py) walks every
  view with the real library and fails on any request to another site or anything the policy blocks. The other
  browser tests answer `vendor/` like another site (an empty script or a test's stub), so they keep testing the page
  without the library.

## Views

- Nine views: **Rate Browser** (filters, cards, details), **Rate History** (how stored prices changed),
  **Market Pricing**, **Representative Models**, **Building Archetypes** (simulated building costs),
  **Across-Canada** ("Typical costs" and, in its second sub-tab, the spark gap), **Compare**
  (up to four tariffs), **Calculator** (monthly cost estimates at current stored tariffs; owner decisions
  182-184) and **Downloads** (the data packages; last in the tab row, owner decision 176).
  Across-Canada, Compare and Calculator stay separate.
- Test over HTTP (`python -m http.server --directory site 8000`); opening the HTML file directly does
  not reliably load the JSON.
- **Browser pricing engine (`site/js/calc-engine.js`, owner decision 183, 2026-12-11), interval
  parsers (`site/js/calc-intervals.js`, `site/js/calc-intervals-worker.js`, decisions 185-189), and
  Calculator tab (`site/js/calculator.js`, `site/css/calculator.css`, `site/js/i18n/fr-calculator.js`,
  `pipeline/export_calculator.py`, `site/data/calculator_config.json`, decisions 182 and 184):**
  `calc-engine.js` (`window.CanadaUtilityCalcEngine`) ports `pipeline/representative_models.py`'s
  per-record pricing, tax and eligibility rules to plain JS, failing closed with bilingual
  `{status: "engine_error", reasons: [...]}` and making zero network requests. `calc-intervals.js`
  and its same-origin Web Worker parse Green Button ESPI XML (minimal streaming XML tokenizer, no
  `DOMParser`, exact typed-href resolution adapted from SPARK per decision 189, D1-D8, plausibility
  gate [5 W, 20 MW] with explicit unit declaration per decision 188), BTAP `timestep.csv` and
  EnergyPlus ReadVarsESO CSV, implementing Scenario Modes P and C, energy conservation checks,
  reviewed demand-interval peak derivation (`data/models/demand_intervals.json`, decision 187) and
  opt-in coarser-file lower-bound peaks (decision 186). `calculator.js` loads
  `data/calculator_config.json` lazily, verifies each tariff's Python golden bit for bit (`floatHex`)
  before showing any total, keeps all opt-in assumptions off until explicitly checked, keeps all user
  inputs strictly in browser memory (no storage, cookies, URL state, telemetry or console logs), and
  is reachable both from the **Calculator** tab and the `"Estimate a monthly cost"` button in every
  tariff detail window. Whenever per-record pricing logic changes in
  `pipeline/representative_models.py`, update `site/js/calc-engine.js` in the same change and prove
  parity with `pytest tests/test_calc_engine_parity.py tests/test_calculator_site.py tests/test_calc_intervals.py tests/test_demand_intervals.py`
  and `python -m pipeline.calc_parity`.
- **Deployment settings (fork portability, 2026-12-08):** the footer's "View on GitHub" and licence
  links come from `site/js/site-config.js` (`window.CUC_SITE_CONFIG`), loaded before `app.js` and
  applied by `applySiteConfig()`. The tracked copy names no repository (`null`); Deploy Site rewrites it
  in the build job for the repository it publishes. Without an `https` address the repository link stays
  hidden and the licence name stays plain text: never hard-code an owner's address in `site/`.
- **Branding and contact slots (brief section 11, 2026-12-09; two organizations, owner decision 196, 2026-12-11):**
  `#site-brand` (header) and `#contact-link` (footer) stay empty and hidden until the settings carry `organizations`
  (up to two, shown side by side; each with `name` and `logo.alt` as `{ en, fr }`, a `url` that is an https address
  or an `{ en, fr }` pair of them, and a `logo.src` that is https or an image path inside the site; an older single
  `organization` still works) or `contact` (an https or `mailto:` `url`, an optional `{ en, fr }` label; "Contact
  us" otherwise). Deploy Site fills them from the optional `CUC_*` repository variables (ci-data-history rules). A
  text or link missing in the page language shows the other one, marked with its `lang` (`hreflang` on a link); a
  logo needs its own alternative text unless the organization's name is written beside it. `.site-brand` is a flex
  row, so it keeps a `[hidden]` rule. Never add government wordmarks or a contact address without the owner's
  approval of the asset (decision 196 approves LEEP and CanmetENERGY-Ottawa as linked names, not logos yet).

## Provenance display

- Records with `provenance: "seed"` (or no provenance label) never appear in the public rate views:
  Rate Browser cards, filters and counts, the details window and Compare (owner decision of
  2026-12-08, which replaced the "Show estimated (not live-verified) rates" toggle). The Rate Browser
  keeps the newest version of each tariff, then only live ones (the representative models' order),
  so a tariff whose newest stored version is an estimate is not shown. Estimates stay in the
  database, its history and `rates.json`; this is a presentation rule, never a deletion.
- Cards show the confidence in words beside a coloured dot; details show its meaning and the source attribution.
  `.estimated-banner.hidden` hides empty notices.

## Rate Browser

- `filterState` uses JavaScript `Set`s: an empty set shows all; non-empty sets intersect.
- The province filter cascades into the utility filter: selecting a province hides other provinces'
  utilities.
- Deduplicate at load time: show only the most recent `effective_date` per utility + tariff.
- `formatCharge()` prefixes "$" only for units starting with "$" (negatives as "-$1.85/day"); %,
  fraction and other units stay plain. Value-less market components show "Variable". Values are
  HTML-escaped, and the details modal has one "Charge" column.
- Dated components (owner decision 34, 2026-11-23): a component with an `end_date` shows its period
  in the details and Compare ("Nov 1-30, 2026", "until ..."), and an "Ended" tag (`.ended-badge`) on
  the card, in the details and in Compare once the end date is before the visitor's own date (the end
  date is the last day the price applies). Ended prices are never hidden: they stay until a newer
  record is stored.
- The summary counts (utilities, tariffs, provinces) describe the cards the Rate Browser can show,
  not `summary.json`'s totals (every stored version and registered utility). No match shows
  "No live-verified tariffs match these filters."

## Copy (owner decision 2026-12-08, updated 2026-12-23)

- Every Rate Browser card and its Tariff Details window have a **Copy** `<button>` (`.copy-tariff`,
  keyboard operable, aria-label naming the tariff and utility; card Copy never opens the details).
- **Copy what is shown (owner decision 2026-12-23):**
  - On a **card** (`cardCopyText`), Copy copies only what is shown on the card: title + fuel badge,
    confidence/utility/province/class/structure line, the visible component rows (up to 4) with their
    displayed charge values and `(Ended)` tag if ended, and the `+ N more components` line when present.
  - In the **Tariff Details window** (`modalCopyText`), Copy copies only what is shown in the modal:
    title, subtitle, the six displayed meta fields (Fuel Type, Customer Class, Rate Structure, Tariff
    Code, Effective Date, Confidence), displayed source link(s), Eligibility and Notes (without the
    internal provenance prefix) when present, and the Charge Components table (Type, Component, Charge,
    Details, tab-separated). No hidden stored metadata, timestamps, or boilerplate headers/footers are added.
- "Copied" (button text, `#copy-status` live region) appears only after `navigator.clipboard.writeText`
  resolves. If the API is missing (insecure contexts) or refuses, a dialog (`#copy-overlay`,
  `role="dialog"`, focus kept inside, Escape or Close returns focus to the control) shows the text
  selected for manual copying with a failure message. Copy never includes anything a visitor typed.
- Labels follow the page language via `t()`/`tp()` (English or French); source text and values stay as displayed.

## Compare

Expanded individual-tariff comparison (owner's completion brief of 2026-12-08, section 9; built 2026-12-09). It
stays a comparison of published charges: never a total, a bill, a ranking or a conversion between units.

- The no-build state is an in-memory array of up to `COMPARE_LIMIT` (four) live tariffs in `site/js/app.js`.
  Choosing Compare on a card adds the tariff or, when already chosen, removes it; a fifth replaces the oldest. The
  status line (`#comparison-status`, `role="status"`) names what was added, replaced or removed; the table itself is
  not a live region. Card buttons carry `aria-pressed` (a check mark shows it, not colour alone) and the name
  "Compare {tariff} ({utility})". Focus moves to the view's heading after a card button, and stays among the Remove
  buttons after a removal (the heading once Compare is empty). `#view-compare .hidden` hides the empty-state hint.
- Columns are headed by tariff and utility. Optional fields (code, subclass, eligibility, stored demand and usage
  limits, end date, notes) get a row only when a compared tariff stores them; long notes open on request.
- Charges are grouped by stored `component_type`, one row per type in `COMPARE_TYPE_ORDER` (unknown types follow
  alphabetically). Each cell lists that tariff's charges as published: name (source text), the value at published
  precision (`formatCharge(c, true)`), qualifiers, "Market-indexed" and "Ended" tags, and "No value stored" plus the
  charge's notes when it has no value and no market reference. A published zero stays a zero. A type the tariff
  does not list says "None in this tariff". A row whose tariffs use different units is tagged "Units differ: not
  converted"; nothing is converted (gas m³/GJ conversions wait for owner decision 4).
- Three boundary notes always show (as published, no conversion or total; before sales taxes, bill rebates and
  territorial subsidies; a tariff may cover delivery only or energy only), plus a caution for each difference in
  fuel, customer class, rate structure or province.
- Tests: `tests/test_rate_browser_site.py` (four tariffs by type, replacement, focus, card state, French, 320 px).
  Manual check: serve the site, add four cards, open Compare, remove or replace one, and check the sideways-scrolling
  table on a phone-sized screen.

## Time-of-use strip and energy blocks (`site/js/tariff-charts.js`, owner decision 180, 2026-12-11)

Decision 180 reopened 7F's "no new charts" for these two pictures only: no demand ladder, and median time-of-use
periods, median tier curves and demand bands stay parked (decision 181). Both are drawn from one tariff's stored
components and fail closed: when anything is in doubt, nothing is shown, never a guess.

- Placement: in the details window after the Charge Components table, under "Time-of-use hours" and "Energy blocks";
  in Compare, a section below the table with each compared tariff's own pictures under its name (left out when none
  has one). Never a total, a conversion or a picture merged across tariffs. `app.js` passes its price formatting
  (`formatCharge`, the "Ended" tag); the module builds everything with DOM methods.
- **Strip:** only reviewed hour descriptions (`REVIEWED_HOURS`: Ontario's seven standard Regulated Price Plan texts,
  time-of-use and ultra-low overnight, checked against the OEB schedules, each with the hour cells it covers). Another
  utility's hours join the table only after the same review of their official source. Matching ignores only spacing
  and the dash character. Every component with a time-of-use period or hours must match an entry of its province with
  the same period, carry no season, tier, demand threshold or sub-component of its own, belong to one schedule, and
  together they must cover every hour of every row exactly once. Rows are season by type of day, columns the 24
  hour-beginning hours; holidays follow the weekend row (a note says so). Each cell shows a code and a colour (On,
  Mid, Off, ULO; in French P, MP, HP, NTB) and screen readers hear the period's name; a legend gives each period's
  price as published. A real table with a caption and `scope` headers in a focusable named region (`.tou-scroll`);
  the details window widens to 52rem while it holds a strip, so a desktop shows all 24 hours.
- **Energy blocks:** per-unit energy prices ($ or ¢ per kWh, MWh, GJ or m³) with a tier number or threshold; demand
  and fixed charges never enter. Withheld when one such price is qualified (any sub-component, such as conditional),
  market-linked, value-less, negative, time-of-use or demand-dependent. One chart per stored season (blocks without a
  season belong to each). A chart needs tiers 1 to n (n of at least 2), one charge type, price unit and limit unit,
  increasing upper limits (a stored threshold below the last block is its cumulative upper limit), an open last block
  (threshold empty or equal to where it starts), and every limit a charge name states ("First 500", "Next 1,050",
  "Over 28,300", "up to") agreeing. A hand-built SVG at natural size: equal-width steps (not to scale, a note says
  so), price axis from zero, each price on its step ("(ended)" once its end date has passed), an arrow on the open
  block and the stored limit unit as the axis title, followed by a table of each block's range, price and charge name
  in the same focusable region. Limits stay as stored, in the published unit; a note asks readers to check the billing
  period.
- Stored values, units, names and seasons are source text (`lang="en"` on French pages); the reviewed period and row
  names are translated. `.tou-cell`, `.tou-key` and `.tier-chart` are in the forced-colours block of `style.css`.
- Tests: `tests/test_tariff_charts_site.py` (strip cells at sample hours, withheld hours, step chart and table ranges
  with seasons and ended prices, withheld blocks, Compare, French and pseudo-language, 320 px, forced colours); the
  accessibility walk opens a details window with each picture and Compare with both.

## Market Pricing

- Accept only observed market files. `OBSERVED_MARKET_METHOD` gates the legacy and rolling Ontario
  methods; Ontario and Alberta have separate validators and methods, and Ontario's GA, era and gap
  assumptions never leak into Alberta. If a file was not built from real observed prices, hide the
  dashboard and show a "not available" notice.
- Ontario shows the rolling observed energy, GA and total, a source-attributed monthly table, a
  monthly chart with May 2025 marked and the observed-hours heatmap, where each bin shows its hour
  count. The heatmap is one labelled image followed by a closed "Show the heatmap values as a table" list with
  every bin (a dash for no observed hours); it stays open across re-renders. Explain the unrecoverable OEMP gap
  on the page.
- Keep the always-visible note that market-billed customers now pay the OEMP plus GA.
- If the chart library fails to load, the tables, heatmaps and region switching keep working.

## Downloads (`site/js/downloads.js`, owner decision 176, 2026-12-11)

- The last tab. It reads `data/downloads.json` once, the first time the tab opens. Deploy Site writes that file
  into the published copy only (`scripts/describe_downloads.py`; CI rules), so a local copy has none: the tab then
  says where the packages are listed, with the release list from the deployment settings when they name a
  repository. A file with `"latest": null` shows its `releases_url` and the reason, marked `lang="en"`.
- It shows the newest package: its tag, data date and publication date, its counts, a table of its files (name as a
  download link, the builder's English description, format, size, records, SHA-256) inside a focusable `.rm-table-wrap`
  region, the manifest and release page links, every published package, and how to check a file's SHA-256.
- Built with DOM methods only; only `https` addresses from the file become links; file names, formats, digests,
  descriptions and commands are source text marked `lang="en"`. Download links in the table are at least 24 px tall
  (no inline-link exception in a table cell). The page never calls the GitHub API: the Content Security Policy
  (`connect-src 'self'`) would refuse it.
- `tests/test_downloads_site.py` covers the table, unsafe data, the notices and French; the accessibility walk and the
  pseudo-language scan include the "Downloads" state.

## Representative Models (`site/js/models.js`)

- `window.CanadaUtilityModels` is a frozen API: a cached, retryable `load`, money/date/source-link
  helpers and labels. Representative Models and Across-Canada share one lazy fetch of
  `representative_models.json`; neither rewrites the export.
- Default view (owner decision 2026-10-15): Ontario residential TOU at the typical level (1,000 kWh),
  with cascading selectors, before/with-tax-and-rebates columns, a table and CSS range bars (no new charts), then
  contributors and outliers, taxes, method, coverage and exclusions. Keep the contributor nouns and the
  excluded-market-charge notes.
- Both model views label tax-inclusive totals as "with tax and rebates". The shared
  `rebateExplanation()` uses applied rebate lines and published medians to explain a lower total
  beside the prices (`rebateNote(level)` returns the same note as an element whose stored rebate names are marked
  `lang="en"` on French pages); never infer a rebate from a lower number alone or recalculate tax in the browser.
- Gas models show levels in each utility's native unit (`quantity` + `unit`: m³ or GJ, never
  converted). Every level with a `role` gets a Reference or Sensitivity tag (residential electricity
  too since 7D-2: 1,000 kWh is the reference level, decision 29); "Typical" remains only for an older
  file without roles. The reference level is highlighted. Commercial gas models (7D-2) add a "Class
  used" column to the contributors table (the tariff codes of the records used at the selected level,
  and the elective choice with both costs) and a "Class used at each level" note with the peak-month
  factor and elective classes. Across-Canada's residential sub-tab keeps filtering to residential electricity.
- Estimated market energy (method 7S-2, owner decisions 119-123 of 2026-11-25): the Ontario and Alberta
  50-499 kW and 500-4,999 kW models include it in the table. The badge says "with estimated market
  energy", the caption says it is not live, and each estimated level gets an "Estimated energy" tag.
  One always-visible note under the table, "Market energy in this model" (decision 123, replacing the
  opt-in simulated block and the separate benchmark block), shows the price used, the level's energy
  amount, the same-use-every-hour benchmark (price and medians, a comparison only), the simulated
  buildings' price range, the assumptions, a collapsed list of the buildings (BTAP type names as text
  only) and the sources. It describes the estimate only when the model is `market_energy_estimated`
  with that cost basis, `energy_estimate.available` and the level's `market_energy_estimate` amount
  (fail closed); a pending model shows why (the estimate's reason when an input failed) and only a
  usable benchmark; an estimated model whose details fail the checks shows no number.
- Render `fixed_charge_variants` as always-visible reference assumptions for every supplied level,
  plus each contributor's chosen component. They describe the example customer, not the visitor's
  actual service or eligibility. Older exports may omit these fields.
- Show the historical market benchmark only as the same-use-every-hour comparison in the energy note,
  never in place of the table's numbers.
- Territorial models (method 7T-1, owner decisions 2026-11-24): an "Interim rates: ..." badge
  (`#models-interim`) beside the state badge when `model.interim` lists utilities; under the main
  table, an "After automatic subsidies (before tax)" table read from `level.after_subsidy` (or the
  model's reason when `subsidies.after_subsidy` is false, as for Nunavut), the tax note and the
  applied and not-applied subsidies; an after-subsidy column in the contributors table; the joint
  rate book and the reviewed percentage riders in the notes. The after-subsidy figure never replaces
  the before-subsidy table and is never taxed or recalculated in the browser.
- Load `model_change_history.json` independently of the shared model-data promise. Its generation,
  as-of, method, model/level identities, usage, costs and recorded last-change dates must match;
  missing or invalid history gets a retryable notice without hiding prices or breaking Across-Canada.
- The selected model's **Last changed** is a meaningful recorded change, not a build/check date.
  A first baseline says earlier changes are unknown. Keep selected/all-model history access,
  separate base/observed-benchmark labels, material flags and recording-gap notices. Display saved
  amounts rather than recalculating bills; history policy is in the
  [model rules](representative-models.instructions.md#change-monitoring-phase-8-owner-decision-2026-11-17).
- Build the model views with `createElement`/`textContent` and allow only http(s) links. A missing or
  broken file shows a notice without breaking the other views.

## Across-Canada (`site/js/across-canada.js`, `site/css/across-canada.css`)

- Two sub-tab buttons above the view (owner decision 144, reopened by decision 177 on 2026-12-11),
  styled like Rate History's with their own `across-subtab` class and `aria-pressed` (`data-across-tab`):
  **"Typical costs"** (default, `#across-residential`, `data-across-tab="residential"`) and **"Spark gap"**
  (`#across-spark`).
- Selectors for **Fuel** (`#across-fuel`: Electricity, Natural gas), **Customer** (`#across-customer`),
  **Usage level** (`#across-usage`) and **Chart cost basis** (`#across-tax`, with tax by default). Opens
  on **Electricity → Residential → 1,000 kWh**.
- **Electricity** stays in alphabetical jurisdiction order (never ranked across rate structures), with a
  stable province hue and shades per structure. Includes Ontario and Alberta 50-499 kW, 500-4,999 kW and
  5,000 kW+ models with their labelled estimated market energy (decision 178); `market_energy_pending`
  and unmodelled states stay explicit with no zero bars. Territories show their before-subsidy totals
  labelled "before subsidies" with the published after-subsidy median before tax in the table.
- **Natural gas** (decision 179) ranks complete rows lowest to highest by the pipeline's published
  `level.per_gj` `$/GJ` median (nothing calculated in the browser), while keeping monthly costs in each
  utility's native billing unit (`m³` or `GJ`) with labelled heating-value conversions (`39.08 MJ/m³`,
  `37.3 MJ/m³ (CER factor)`, or `Billed in GJ (no conversion)`). Missing/uncomputable jurisdictions stay
  below ranked rows with no zero bars.

## Spark gap (`site/js/spark-gap.js`, `site/css/spark-gap.css`; method SG-1, decisions 124-165)

- Reads `data/spark_gap.json` with its own lazy fetch the first time its sub-tab opens (never on page
  load); a missing or broken file shows a retryable notice in this sub-tab only.
- Shows the pipeline's values only (nothing recalculated): a customer selector (home by default; small
  building; mid-size building, which list the eight gas provinces), the tax toggle (with tax and
  rebates by default), CSS bars of the average spark gap on one 0-to-N scale with a dashed line at 1,
  and a table of both prices (average and marginal, cents per kWh with $/GJ), the spark gap, the
  break-even COP (businesses: furnace and boiler), and for homes the realistic COP with its city and
  the result in words with any marginal note. A row that is not available says why and never gets a
  zero bar.
- Labels: "Estimated energy", "Interim rates", "Before subsidies" (territories also state the
  after-subsidy spark gap and break-even, before tax) and the oil price's month. A "Method and
  sources" list names the comparison-fuel rule and left-out fuels, the oil price basis and energy, the
  heating values, the efficiencies, the COP source and, for businesses, input tax credits; links are
  http(s) only and all text is set with `textContent`.

## Building Archetypes (`site/js/archetypes.js`, `site/css/archetypes.css`; method AC-1, decisions 107-110)

- A tab right after Representative Models with a "Simulated" badge. The view repeats the SIMULATED badge
  and keeps an always-visible banner ("Simulated buildings, not real buildings or bills"); rows tag
  estimated market energy and quality-flagged runs. Never reuse these costs in another view
  (safeguard 8).
- Reads `data/archetype_costs.json` with its own lazy fetch the first time the tab opens (never on page
  load). A file that is missing, broken or not an AC-1 SIMULATED document shows a notice in this view
  only; opening the tab again retries.
- Shows the pipeline's values only (nothing recalculated):
  - "With tax and rebates" first, with a switch to "Before tax and rebates";
  - filters by city, building type and heating, and a table sortable by annual cost, $/m² and effective
    ¢/kWh;
  - a detail panel per row: monthly costs (a stacked electricity and gas SVG with a table), the load,
    quality and apartment notes, each fuel's rate class and why, supply, annual cost, effective rates,
    cost by charge group with the tax lines, loss factor, estimated energy, rebates not applied and
    tariff sources, the same building with the other heating fuel, and the simulation file links.

  A fuel that is not computable shows its reasons. No load-shape heatmap (decision 108).
- Phones: below 640 px each row becomes a stacked card. The detail's label/value rows stack through
  child selectors (`.arch-kv > tr > th/td`), so the nested charge-group table keeps its two columns.
  The filters stretch below 768 px, as on Representative Models.
- There is no global `.hidden` rule: `#view-archetypes .hidden` hides the view's loading line, notice
  and panels. Build with `createElement`/`createElementNS` and `textContent`; links are http(s) only.

## Rate History (`site/js/rate-history.js`, `site/css/rate-history.css`)

Owner decisions 44-57 (2026-11-23) and 80-84 (2026-11-24).

- Inputs, loaded the first time the view opens:
  - every stored tariff version, through `window.CanadaUtilitySite.rates()` (`app.js` keeps the raw array
    before its newest-only deduplication);
  - the reviewed lists `rate_history_series.json` and `rate_history_events.json`;
  - `rate_history_revisions.json` (Monthly Scrape export), `market_quarterly_ontario.json`,
    `market_quarterly_alberta.json` and `model_cost_quarterly.json`;
  - model labels and selector order from the shared `CanadaUtilityModels.load()`.

  A missing or broken optional file shows a notice in its own part only.
- Opening the view shows "Recent price changes", with the chart of the newest item below it and the
  four sub-tab buttons above with none selected (Tariff prices, Regulated & default, Market, Model
  costs). The list holds:
  - real changes whose effective date is within the last 90 days, up to the visitor's own date (a
    future change joins only on its date), newest first;
  - tariff and regulated/default prices only, never corrections;
  - identical changes as one line, grouped by their regulated series line when they have one;
  - 20 lines, then "Show more".

  A list item opens its chart in the sub-tab it belongs to.
- Choosing a chart:
  - province, utility, tariff and price-line drop-downs, plus a utility-name search that ignores
    accents and capital letters;
  - the Rate Browser detail window's "History" button, on live tariffs only, opens that tariff.
- Price periods. A price line is component type, name, unit, tier, tier threshold, time-of-use
  period, season, sub-component and demand threshold; a change of unit, tier or period starts a new
  line and is never converted. A line's period:
  - starts at its effective date (else its tariff's);
  - ends at the earliest of its own end date, its tariff version's end date and the next period's
    start, and a line missing from the newest version ends where that version starts;
  - takes its value from the newest version carrying the same start;
  - prices equal within floating-point tolerance are the same price (as in `export_json`).

  Display rules:
  - an ended price with no newer price leaves a "No current price stored" gap and is never extended;
  - future periods are drawn after a "today" marker;
  - value-less market prices are listed as "Variable" with a link to the Market sub-tab;
  - lines repeated within one version are listed as not charted;
  - a same-date correction shows "revised on <date>" from the revisions file;
  - estimates are never charted.
- Price charts:
  - one bar per period, as wide as the period lasts; a tariff's lines side by side, never stacked or
    added, each switchable from the legend;
  - different units in separate panels;
  - up to 5 same-unit comparison lines in the province hues;
  - per-kWh electricity prices in cents/kWh (display only), other units as published;
  - a "% change since the first period shown" toggle;
  - the default range starts September 29, 2026 (collection began), with 1Y, 5Y and All buttons only
    when bars start earlier.
- Market and model charts use quarterly bars:
  - **Market:** opens on all stored history; Ontario shows energy, Class B GA and the published total
    side by side, and Alberta shows pool energy.
  - **Model costs:** the saved quarter-end medians with a "Before tax and rebates" / "With tax and
    rebates" toggle (default with tax, like Across-Canada; owner decision 85, 2026-11-24); the current
    quarter is labelled "quarter in progress".
  - `break_before` draws a "method changed" gap with its reasons, and the % change restarts after it.
  - Recording gaps are noted, and market benchmarks are their own line.
  - Since method 7S-2 (2026-11-25) the Ontario and Alberta 50-499 kW and 500-4,999 kW model costs
    include estimated market energy (the cost basis change breaks their series); the explanation says
    so, and the benchmark line prices the same use in every hour.
- Event markers come only from `rate_history_events.json` (regulator or government decisions, each with
  its official source and checked quote), shown on charts whose family, province and fuel match.
  `site/data/rate_history_series.json` selects records and price lines by stored component names with
  full-match regexes (`pipeline/rate_history.py` holds the same rules in Python). A scraper change that
  renames a matched line must update the list: `tests/test_rate_history_lists.py` checks every series
  against frozen live records, and model monitoring's `rate_history_series` check reports any series
  line that no tariff's newest live version carries after a data run. Where the records carrying a
  series line disagree, each value is drawn with its tariff count; none is picked.
- Both reviewed lists carry hand-written French beside their display texts (`group_fr`, `label_fr`, `note_fr`,
  `lines[].label_fr`; events `label_fr`, `detail_fr`, `sources[].label_fr`); a new entry needs them too (their tests
  check completeness). Quoted official text (an event's checked quote) is never translated.
- Every chart has a data table (it scrolls sideways on phones) and a CSV download (cells that could
  start a spreadsheet formula are escaped). The address (`#rate-history/...`) remembers the chart.
  Build with `createElement`/`createElementNS` and `textContent` only, and link only http(s) URLs.

## Bilingual interface (English/French; brief section 11, 2026-12-09)

- **Language:** `?lang=fr` shows French, anything else English (no stored preference). `site/js/i18n.js`
  (`window.CUC_I18N`) sets `<html lang>` and loads first, then the dictionaries `site/js/i18n/fr-*.js`, then
  `site/js/i18n-apply.js` (translates the static page), then the view scripts. Identifiers, hash routes
  (`#rate-history/...`), data files, download columns and file names are the same in both languages.
- **Language link:** `#lang-toggle` names the other language in that language (GCWeb pattern) and keeps the view and
  chart. It is shown at the top right of the header (owner decision 175, 2026-12-11); `index.html` gives it a working
  English-page default (`?lang=fr`, "Français") so it is never an empty link, and `i18n.js` updates it.
  `test_language_link_shows_at_the_top_right` keeps it above the title, at least 24 px, the first stop after the skip
  link, at 1280 and 320 px in both languages.
- **Interface text:** the English text is its own key. Scripts call `t("Text with {name}", { name })` and
  `tp("{n} month", "{n} months", count)` with double-quoted literal keys only (literals joined with `+` are fine), so
  the tests can find every key; a label table wraps its values with `t()` where it is defined (the language is fixed
  for the page). Translate whole sentences with placeholders, never by joining translated fragments. index.html marks
  static text with `data-i18n` (its text is the key), `data-i18n-html` (maintainer-written markup only; the French
  keeps its elements and ids) and `data-i18n-attr="aria-label placeholder"`.
- **French entries:** one dictionary per area: `fr-shell.js` (index.html), `fr-rate-browser.js` (`app.js`),
  `fr-rate-history.js`, `fr-models.js`, `fr-archetypes.js`, `fr-across-canada.js` (Across-Canada and spark gap).
  Each is strict JSON inside `addFrench({...})`: the exact English key, the same placeholders. Type ordinary spaces:
  `i18n.js` makes them non-breaking before `: ; ! ? » % $`, after `«`, inside numbers and after a number. The
  translations are agent-drafted Canadian French (Translation Bureau style, "vous"), approved with automated
  completeness checks and no separate review gate (brief section 11). A missing entry shows English and fails the
  tests.
- **Numbers and dates:** `numberFormat(options)` (a cached `Intl.NumberFormat` for `en-CA` or `fr-CA`: "1 234,56 $")
  and `monthName`, `formatMonth`, `formatDay` ("Jan 5, 2026" / "5 janv. 2026", "1er janvier 2026"); no `"en-CA"`
  literals or English month lists in the view scripts.
- **Source evidence stays as published** in both languages: utility, tariff and charge names, stored values with
  their units (`formatCharge`), eligibility and quoted wording, notes and ISO dates. On a French page it is marked
  `lang="en"` (`markSource(element)`, or `sourceAttr` inside an escaped HTML string) so screen readers pronounce it in
  English (WCAG 3.1.2). The project's own computed numbers and labels follow the page language.
- **Pipeline texts:** a text that a pipeline file writes for the interface (a model's method, an exclusion reason, an
  archetype's class reason) is read with `dataText(record, "key")`: the sibling `key_fr` when the pipeline wrote one,
  otherwise the English text, marked as source. A list of texts (`method`, `reasons`, `not_applied`) has its French
  in a `key_fr` list of the same length and order; a missing or empty item falls back to its English text. Stored
  codes the views name themselves (building types, charge groups, sectors) are translated in the view's dictionary,
  and a pipeline `label_fr` takes precedence. A model's `label_fr` keeps the English label's shape ("province fuel -
  segment - structure"): the Rate History drop-downs split it at " - ".
- **Downloads (Rate History CSV):** column names, file names, numbers (machine format, a dot for decimals), ISO dates,
  stored codes and addresses are the same in both languages; descriptive text cells (chart and line names, status
  words, notes) follow the page language.
- **Glossary** (keep the terms consistent): utility = distributeur; tariff, rate = tarif; customer class = catégorie
  de clients; rate structure = structure tarifaire (Uniforme, Par paliers, Selon l'heure, Avec frais de puissance);
  charge = frais; component = composante; rider = avenant tarifaire; demand = puissance; time-of-use periods =
  période de pointe, médiane, creuse; Regulated Price Plan = grille tarifaire réglementée (GTR); Rate of Last Resort
  = tarif de dernier recours; Global Adjustment = ajustement global (AG), Class B = catégorie B; IESO = SIERE (AESO,
  HOEP and the Ontario Price keep their names); representative model = modèle représentatif; usage level = niveau de
  consommation; with tax and rebates = taxes et remises comprises, before tax and rebates = avant taxes et remises;
  estimated = estimé; live = en direct; ended = terminé; spark gap = rapport de prix (« spark gap »); heat pump =
  thermopompe; furnace = générateur d'air chaud; heating oil = mazout; simulated building = bâtiment simulé; NECB =
  CNÉB; NRCan = RNCan.
- **Tests:** `tests/test_site_i18n.py` checks the dictionaries (strict JSON, no conflicting entries, matching
  placeholders and markup), that every key has a French entry and every entry is used, a French walk of every view
  with no missing entry or page error, and a pseudo-language walk (every `t()` text wrapped in markers) of the
  translated views (`PSEUDO_CHECKED_STATES`) that finds visible interface text bypassing `t()`.
  `tests/test_site_accessibility.py` runs its WCAG checks in both languages.

## Tests

- Browser tests run offline: every request is routed to frozen or synthetic local data.
- A new view must be added to the navigation list and the views loop of `tests/test_rate_history_site.py`,
  and to `_every_view()` in `tests/test_site_accessibility.py` (with any state that adds content: a list, window or
  sub-tab).
  The Building Archetypes tab has its own tests at 1280 and 390 px in `tests/test_archetypes_site.py`.
- `tests/test_rate_browser_site.py` covers the live-only rate views and the Copy control: exact copied
  text, keyboard use, French labels, a refused or missing clipboard, and the phone layout.

## Accessibility (WCAG 2.2 level AA; workstream of 2026-12-09)

The target is WCAG 2.2 level AA. Never claim certification or full conformance: only the automated checks below
pass, and no manual review has been done yet.

- `tests/test_site_accessibility.py` checks every view and opened state (filter list, details window, details windows
  with a time-of-use strip and with energy blocks, Rate History chart, heatmap values table, Alberta market, archetype
  detail, spark gap, Compare, Compare with both pictures) at 1280 and 320 px, on the frozen documents of the other site
  tests (never the live `site/data` files). It checks:
  - accessible names, labels and ARIA references (1.1.1, 1.3.1, 4.1.2);
  - text contrast of at least 4.5:1, or 3:1 for large text (1.4.3);
  - links inside sentences marked by more than colour (1.4.1);
  - targets of at least 24 by 24 px, except links inside sentences (2.5.8);
  - no sideways page scrolling at 320 px (1.4.10); data tables and the heatmap scroll inside their own box;
  - page language and title (3.1.1, 2.4.2);
  - text spacing (1.4.12): with a reader's spacing (line height 1.5, paragraph spacing 2, letter spacing 0.12 and
    word spacing 0.16 times the font size) no text is cut off and the page does not scroll sideways, at 1280 px in
    English, and at 683 px (a 1366 px screen zoomed to 200%, 1.4.4) and 320 px in French
    (`test_text_spacing_cuts_off_no_text`). `tests/test_rate_browser_site.py` repeats it with a long utility name in
    the filter list and on its button.
  - forced colours (Windows High Contrast; 2026-12-10, `test_forced_colours_keep_the_current_view_pressed_tabs_and_chart_colours`):
    the current view and a pressed sub-tab differ from their neighbours, the heatmap cells, legend keys and fuel keys
    keep their colours, and the canvas and SVG charts keep their white background.

  Its keyboard test checks the skip link (2.4.1), the current view, the filter lists, the details window (2.1.1,
  2.1.2, 2.4.3) and a visible focus ring at each of the first 40 stops (2.4.7).
- Not covered (manual review still to do): screen reader use (NVDA, JAWS, VoiceOver), zoom to 200% and 400% in a real
  browser (the 683 px and 320 px checks stand in for them), overlapping text under text spacing, a real High Contrast
  theme (the forced-colours check above is an emulation), content on hover, the reading order of whole views, and
  plain language. Chart colours are checked only through their text alternatives.
- Conventions:
  - **Colours:** use the `style.css` variables. `--color-text-secondary` (#5c636a) and `--color-primary` (#0b5ed7)
    pass on every page tint, and `--color-control-border` (#868e96) gives form fields 3:1. A new colour needs its
    ratio checked on the background it sits on.
  - **Information:** never by colour alone (the card's confidence dot has its word); never only on hover or in a
    `title`. The heatmap is one labelled image followed by a values table; the confidence meaning is shown, not a
    tooltip.
  - **Controls:** real `<button>`s and links. A clickable card has a button (its title) for keyboard users; any
    control outside running text is at least 24 px.
  - **Long text:** wraps (`overflow-wrap: anywhere`); never cut it off with `overflow: hidden` or an ellipsis, so
    nothing is lost with a reader's text spacing (the filter buttons and list options wrap long utility names).
  - **Forced colours:** the browser replaces author colours, so never show a state only by a fill. The
    `@media (forced-colors: active)` block at the end of `style.css` paints the current tab and pressed buttons with
    `Highlight`/`HighlightText` and lets the colour-coded data (heatmap cells, legend and fuel keys, time-of-use strip
    cells and keys) and the charts (canvas, `.rh-svg`, `.arch-chart`, `.tier-chart`, on white) keep their own colours
    (`forced-color-adjust: none`). A new pressed control or chart joins that block and the forced-colours test.
  - **Focus:** the global `:focus-visible` ring (2 px `--color-primary-dark`). Never remove an outline without a
    replacement.
  - **States:** the nav marks the current view with `aria-current="page"`; filter buttons are named by their label
    and choice (`aria-labelledby`) and carry `aria-expanded`; sub-tabs use `aria-pressed`.
  - **Details window:** `role="dialog"`, `aria-modal` and `aria-labelledby="modal-title"`. Focus moves to Close,
    stays inside, and returns to the card on Escape or Close; when it closes to switch views (History, market
    link), focus goes to that view's heading or chart instead.
  - **Escape order:** Escape closes the copy dialog first, then an open filter list, then the details window.
  - **References and status:** set `aria-labelledby` only once the named element exists (the Across-Canada and
    spark gap charts); announce status text through a `role="status"` element (the Rate Browser result count).
