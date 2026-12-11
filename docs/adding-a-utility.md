# How to Add a New Utility Scraper

This guide walks through adding a scraper for a new Canadian utility,
step by step.

The current campaign is building-focused: include single-family/multi-unit residential,
commercial, institutional and building-related industrial service. Use official utility
eligibility, not an assumption that NECB 2025 defines tariff classes. Do not expand
farm/oil-field processes, irrigation, standalone lighting, wholesale or other non-building
services merely to complete a catalogue. Existing implementations remain reference data.

Registration, a successful local parser and stored live output are different milestones. See the
[README status](../README.md#current-status) for current publication and source-health results.
Batch 12 also registered one new utility, EPCOR Natural Gas (Ontario), to replace a mis-registered
Alberta entry that is now `status: "retired"`. Batch 18 (owner decision 2026-11-04) onboards the easy and
medium inventory utilities: the municipal additions in NB, BC and PE were published on November 18; Naka
Power (NT) and the Alberta cities Medicine Hat, Lethbridge and Red Deer were registered and published on
November 19 (batch 18 continued). Other inventory utilities
are not onboarded without a decision. Use this guide to fill missing classes in the owning utility module, and
consult the [current work queue](phase5_completion_matrix.md#where-things-stand) before choosing work.
Current examples include page-aware domestic options, NL Hydro service alternatives,
and SaskEnergy/Centra gas variants with separately dated required components. The
October 5 gas batch adds two more reusable patterns: following a page's current
document link each run (Energir's tariff PDF, Eastward's monthly rate table) and
requiring a page summary to agree with that document before accepting live output. Batch 12
patterns (separate transmission and dated riders, interim rates, value-less market components,
independent cross-check sources) are listed at the end of this guide. They are reusable
patterns, not proof that every class at those utilities is complete.

November 2 source lessons:
- Preserve published zero-priced tiers. Maritime Electric's first 20 kW free is a demand
  component, not a row to discard; require its threshold and reject ambiguous duplicates.
- A current approved PDF can take priority over stale HTML only under an explicit reviewed
  source policy. Centra now requires the supported quarterly PDF's exact date, order, columns,
  units and totals; HTML discrepancies remain warnings and record notes. Required eligibility,
  carbon and marketer evidence are not waived. Only volumetric transport may be signed.
- Test the parser-to-model result as well as record counts. Local fixes/dry runs do not
  change published data: only Monthly Scrape stores them.
- Historical market readers must not apply an undated current price cap to all past years.
  AESO history reuses its CSV parser without current bounds only alongside exact hourly
  coverage and independent monthly-summary checks. This does not relax the live scraper's
  current bounds or turn a historical mean into a tariff component.

## 1. Research the utility

Before writing code, find these things:

- **Official rate page** — where rates are published on the utility's website
- **Rate schedule documents** — PDFs or pages with detailed tariff tables
- **Data format** — is it an HTML page, a PDF, a spreadsheet?
- **Rate structure** — flat? tiered? time-of-use? demand? mixed?
- **Customer classes** — residential, commercial, industrial, etc.
- **All charge components** — fixed fees, energy charges, delivery, transmission, riders, etc.
- **Relevant catalogue** — building-service class codes, zones/communities, voltage variants and optional products; document non-building exclusions and applicable special or closed-to-new-customer schedules.
- **Effective periods** — distinguish current approved schedules from archived, proposed or future schedules, including separately dated riders.

Write down the URLs you find — you'll need them.

## 2. Create the scraper file

Create a new Python file in `scrapers/utilities/`. Name it after the utility
using underscores and lowercase:

```
scrapers/utilities/my_utility.py
```

## 3. Write the scraper class

Use this template. `_try_live_scrape()` must call `mark_live_parsed()` on complete
parsed classes before combining them with any classes marked by `mark_fallback()`.

```python
"""
my_utility.py — Scraper for [Utility Name] ([Province]).

Official source:
  [URL to rate page]
"""

from __future__ import annotations

import logging
from typing import Optional

from scrapers.base import BaseScraper, TariffRecord, RateComponent

logger = logging.getLogger(__name__)


class MyUtilityScraper(BaseScraper):
    """Scrape [Utility Name] rates."""

    def __init__(self):
        super().__init__(utility_name="[Utility Name]", province="[XX]")

    def scrape(self) -> list[TariffRecord]:
        records = []

        # Try live scraping first, fall back to seed data
        live = self._try_live_scrape()
        if live:
            records.extend(live)
        else:
            self.logger.warning("Live scrape failed — using seed data")
            # Fallback: label seed values as unverified estimates (never shown as live).
            records.extend(self.mark_fallback(self._seed_data()))

        return records

    def _try_live_scrape(self) -> Optional[list[TariffRecord]]:
        try:
            html = self.fetch_page("https://example.com/rates")
            # Parse the HTML to extract rate data
            # ...
            return None  # Replace with parsed records
        except Exception as e:
            self.logger.warning("Could not fetch: %s", e)
            return None

    def _seed_data(self) -> list[TariffRecord]:
        """Known rate values as fallback."""
        return [
            TariffRecord(
                utility_name="[Utility Name]",
                province="[XX]",
                utility_type="electricity",  # or "gas"
                tariff_name="[Tariff Name]",
                tariff_code="[Code]",
                customer_class="residential",
                rate_structure="flat",
                effective_date="2024-01-01",
                source_url="https://...",
                confidence="unverified",
                components=[
                    RateComponent(
                        component_type="fixed",
                        component_name="Monthly Charge",
                        charge_value=10.00,
                        charge_unit="$/month",
                    ),
                    RateComponent(
                        component_type="energy",
                        component_name="Energy Charge",
                        charge_value=0.10,
                        charge_unit="$/kWh",
                    ),
                ],
            ),
        ]
```

## 4. Register the scraper

Add an entry to `data/sources/registry.json`:

```json
{
    "name": "[Utility Name]",
    "province": "[XX]",
    "utility_type": "electricity",
    "scraper_module": "scrapers.utilities.my_utility",
    "scraper_class": "MyUtilityScraper",
    "status": "active",
    "sources": [
        {
            "url": "https://...",
            "source_type": "html",
            "description": "Main rate page",
            "is_primary": true
        }
    ],
    "notes": ""
}
```

Use `"status": "partial"` while building classes remain unaudited (most live utilities are
partial). Monthly runs scrape only `active` and `partial` entries; `merged` entries (absorbed
Ontario distributors, with `merged_into`) and `retired` entries (mis-registrations) are skipped
but keep their stored history. Do not delete an entry that has history: retire it and add a
corrected entry, as was done for EPCOR's Ontario gas utility.

## 5. Test it

```bash
# Run deterministic tests; normal tests must not make live HTTP requests
python -m pytest -q

# Run in dry-run mode (no database changes)
python -m pipeline.run_scrape --utility "[Utility Name]" --dry-run
```

The run ends with a live/seed summary: it counts live and seed (estimated) records and names any
seed-only utility. A utility listed as seed-only returned no live records, even though the run
completed. On GitHub Actions the same totals also appear as a public notice on the run page.

## 6. Verify the data

Since October 16 only the Monthly Scrape workflow stores scrapes: CI is the only writer of
`data/db/rates.db`, and local copies are read-only mirrors. Do not store a scrape locally, and
never upload a database by hand. Instead:

1. Inspect the dry run's records (classes, component counts, units, effective dates and
   provenance), not merely the scrape success count.
2. Prove storage in tests: repeat storage in a temporary test database to show that classes keep
   their own components and snapshots are appended without duplicates.
3. Push the parser, fixture, registry entry and tests, then start **Monthly Scrape** from the
   Actions tab with the `utility` input (or a two-letter `province` input), or wait for the 1st.
   Its history check (integrity, nothing fewer, earlier snapshots unchanged) must pass before the
   database is uploaded. Until the first stored run, the coverage gate reports the new utility as
   `no_live_output`, and the next model-monitoring check opens the monitoring issue (Market
   Benchmarks runs one on any push that changes model inputs; it closes itself after the storing
   run), so start the run promptly.
4. Afterwards, refresh your mirror and check the stored data:

```bash
python scripts/pull_history_db.py
python -m pipeline.validate
python -m pipeline.export_json
```

Never delete the real database (or the `data-history` release, which holds it and its backups)
to validate a parser change.

## 7. Representative models (Phase 7)

Every new latest live tariff must be mapped in the representative-model crosswalk, even when it is
not modelled:

- A rule in `data/models/crosswalk.json` must map it to a model key (province, fuel, sector,
  structure and, where relevant, size band) or exclude it with a reason from the file's exclusion
  vocabulary; add a rule when no existing rule fits. Rules are read in order and the first match
  wins, so put a utility-specific rule before its province's generic (`*`) rules.
- After exporting, run `python -m pipeline.representative_models --coverage` (it reads
  `site/data/rates.json`); it must report 0 unmapped. Since October 16 (Phase 7C; method 7C-3 since October 30) the
  models cover all ten provinces, and since November 24 (method 7T-1) the three territories, so a new
  record in a modelled province or territory can change a median:
  check `python -m pipeline.representative_models --build` (a summary; add `--output PATH` to
  write the JSON elsewhere) for the affected province.
- **Territorial percentage riders and subsidies:** a new territorial record whose percentage rider
  (`%` component) has no reviewed entry in `data/models/percentage_riders.json` is not computable in
  the models; add an entry that quotes what the percentage applies to. Subsidy prices are read through
  `data/models/subsidies.json`, which matches component names, so keep those names stable or update
  the list in the same change.
- **Rate History series:** `site/data/rate_history_series.json` charts the regulated and default
  prices (Ontario's Regulated Price Plan, the Alberta Rate of Last Resort areas, each gas utility's
  default supply price) by matching stored component names. A new utility with such a price needs a
  reviewed series entry, and a scraper that renames a matched line must update the list in the same
  change: `tests/test_rate_history_lists.py` checks every series against frozen live records
  (`tests/fixtures/rate_history_records.json`; add the new records there), and after each data run
  model monitoring reports a series line that no current live price carries (`rate_history_series`).
- **Block periods:** an energy block threshold printed in kWh without a period ("first 5,000 kWh")
  needs a reviewed entry in `data/models/block_periods.json` that quotes the tariff and records
  its `threshold_period` (for example `month` or `two_months`). When neither the tariff nor the
  utility's billing terms state the period, record `null`: the record stays not computable
  (Maritime Electric's seasonal options). Since October 30 "per Billing Period" counts as per month
  only where the utility's own billing pages confirm monthly billing (NB Power GS1, Maritime
  Electric; user decision). Never assume a period.
- **Alberta pairs:** the crosswalk's `pairs` section pairs each Alberta wires class with the Rate
  of Last Resort record for its area; each pair counts as one service area and the Rate of Last
  Resort applies only below 250,000 kWh a year. A new Alberta wires class needs a pairing (otherwise it
  is not computable at those levels); Rate of Last Resort records themselves are excluded as
  `paired_retail_component`. A city that publishes both halves is one unit whose wires and retail
  utility are the same (Lethbridge, Red Deer).
- **Level limits:** when a class's printed eligibility rules out a level its size band includes (for
  example three-phase only), list the allowed levels in the rule's `model.levels` (Lethbridge 994).
- **Required contributors:** `required_contributors` in the crosswalk withholds a model level when
  a listed utility is not computable there, instead of showing the others alone (Newfoundland
  Power for the Newfoundland and Labrador residential model).
- **Units:** only disclosed conversions are used ($/day x 30.4375; FortisBC $/two months / 2;
  per-day energy or gas blocks x 30.4375; $/metering device/day for one meter; kVA = kW / 0.9).
  Fixed charges published per phase, service size, monthly peak or annual-volume band are never
  summed: a `usage_levels.json` `fixed_charge_variants` rule prices exactly one version per level
  (homes single-phase 200 A; under 50 kW single phase at 14 kW and three phase at 40 kW), so name
  the variants as printed, e.g. "Basic Charge (Single Phase)". Unmatched variants and
  any other unit needing an assumed conversion leave the record not computable, with the reason
  listed. A class limit stored as `usage_min`/`usage_max` or `demand_min_kw`/`demand_max_kw` decides
  which class serves each level; when the tariff's wording makes a limit itself included or
  excluded differently from the default, add a reviewed crosswalk `usage_bounds` (gas) or
  `demand_bounds` (kW) entry quoting it. A market-priced energy charge has no stored value: the Ontario and
  Alberta 50-499 kW and 500-4,999 kW models add estimated market energy to it (method 7S-2, labelled
  estimated), and any other model with one is *market energy pending*. Keep such a charge value-less
  with its `market_reference`; never store an average in the tariff.
- The model tests use frozen fixtures (`tests/fixtures/rm_*.json`, including `rm_records_b14.json`
  for the other provinces and Alberta), so live data never breaks the tests that run before the
  monthly scrape. Those tests do not see a new utility's records; the coverage command is the
  check.
- The site's Representative Models tab (`site/js/models.js`) lists every model in the exported
  file, so a newly modelled province appears there without site changes.
- **Spark gap (method SG-1):** the Across-Canada spark gap reuses the models at its own points. A new
  gas utility billed in m³ converts with the CER's 37.3 MJ/m³ (labelled) until a reviewed heating value
  quoting the utility's own published figure is added to `gas_heating_values` in
  `data/models/spark_gap.json`. A utility that appears in more than one model of its province at a
  spark gap point (for example a flat and a tiered plan) makes that row "not available" until a
  reviewed `utility_choices` entry says which price to use; check with
  `python -m pipeline.spark_gap --dry-run` after the export.
- **French (bilingual website, December 9, 2026):** a display text you add to a reviewed list (a
  crosswalk reason, a subsidy or percentage rider note, a tax line name, a Rate History series or event
  label) needs its French beside it in a `<key>_fr` field; utility, tariff and charge names stay as
  published. The French tests report a missing one.

## Tips

- **Start with a source-derived fixture** — capture a small relevant HTML/PDF-text excerpt with the direct source URL, retrieval date and page/section. Seed data is optional fallback, not completion.
- **Be specific about components** — don't flatten into one "total" number
- **Include source URLs** — link to the exact page or PDF for each value
- **Set confidence** — high confidence alone is not live provenance. Fallback output must be unverified even if someone once checked its values manually.
- **Mark provenance** — wrap live-rebuilt records in `self.mark_live_parsed(...)` (or verify seed values against the official source with `self.verify_official_records(...)`), and always pass seed fallbacks through `self.mark_fallback(...)`. The site hides anything not marked live. Never present a seed default as a live rate.
- **Add notes** — explain anything unusual about the rate structure
- **Preserve class boundaries** — a broken PDF or missing row must not mark an incomplete class live or downgrade an independent complete class. Never blanket-stamp returned mixed live/seed records.
- **Preserve units** — kVA is not kW, and daily, monthly, seasonal and volume-tier charges must not be silently converted. Keep eligibility text when the schema has no matching unit-specific threshold field.
- **Preserve billing multipliers** — for bulk-metered buildings, a daily charge or tier allowance can apply per approved dwelling/room multiplier, not per account. Retain units such as `$/multiplier/day` and `kWh/day/multiplier`, occupancy conditions and billing-period proration. Distinguish a default multiplier of one from a grandfathered exception; an exception does not close the whole tariff to new customers. Do not turn a variable demand allowance into a fixed threshold or add minimum bills as extra charges. Conditional voltage bands are alternatives, not cumulative rebates.
- **Keep source configuration aligned** — update registry links and any URL constants the scraper actually fetches. When a page dies or moves, also add the old address to the denylist in `tests/test_source_urls.py` with the check date and HTTP status (and the replacement), so it cannot come back in a scraper constant, the registry, the inventory or the market notes. A dead address that must stay (a seed citation whose page is gone and has no archived copy showing its values) goes into `KEPT_DEAD` in the same file, with the reason.
- **Keep component periods and alternatives explicit** — a combined tariff starts when all required components apply; retain each component's own date. Phase/amperage alternatives must not look cumulative. A separately published optional adjustment needs its base-plan applicability and must not look like a complete energy price. Missing required evidence (including current carbon applicability) rejects live output, rather than silently omitting the charge.
- **Validate authoritative exceptions** — do not substitute familiar TOU weekend rules for the printed schedule. Visually inspect unusual PDF wording or ambiguous columns, retain any explicit conditional/alternative basis, and test it. If full-document extraction stalls, select the needed sheets from reliable printed headings/footers before detailed extraction; do not replace source values with constants.

## Using parsing helpers for live scraping

The project provides helpers in `scrapers/utils/parsing.py` for implementing live HTML parsers:

- **`find_text_near_label(soup, label_text, search_radius=3)`** — finds numeric text near a labeled element (useful for label/value pairs in divs)
- **`extract_rate_from_text(text)`** — regex extraction of rate values from free-form text (`$X.XXXX/kWh`, `X.XX cents/kWh`, `$XX.XX/month`, `$X.XXXX/GJ`)
- **`detect_js_rendered(html)`** — detects JS-rendered pages where BeautifulSoup can't extract content
- **`find_pdf_links(soup, keywords=None, base_url=None)`** — extracts PDF `<a>` hrefs (including links with query strings), optionally filters by keywords, and resolves relative links when `base_url` is supplied
- **`verify_tariff_values(text, records, require_context=True)`** — checks known components in tariff/label/unit context; this verifies existing values rather than extracting replacements
- **`extract_pdf_pages()` / `DocumentPage`** — retain page numbers and join only the continuation pages belonging to a class; do not mistake a table-of-contents entry for a charge table

For PDF schedules, resolve links against `base_url`, download with `fetch_bytes()`,
and use page-aware extraction when layout/context matters. Rebuild records from
complete charge tables and mark those classes live. If verifying a stable known
structure instead, require contextual verification of every component. Missing or
ambiguous rows, unsupported units and unproven dates must fail closed, not inherit
seed values under a live marker.

## Change detection

When implementing a live parser, use `scrapers/utils/change_detection.py` to validate live-parsed data against seed values before accepting it:

Compare like-for-like, source-reviewed tariff structures. Old generic seed classes
are not a valid numeric baseline for newly discovered voltage, tier or demand classes.
Review structural changes against the official document and add fixtures; do not
disable safeguards merely to increase live counts.

```python
from scrapers.utils.change_detection import compare_to_seed, has_critical_alerts, log_change_alerts

alerts = compare_to_seed(live_records, self._seed_data())
log_change_alerts(alerts)

if has_critical_alerts(alerts):
    self.logger.warning("Critical drift detected — rejecting live data, falling back to seed")
    return None

return live_records
```

This prevents broken parsers from silently corrupting data. Changes are classified by severity:
- **info** (<5%): normal rate adjustments
- **warning** (5-30%): notable changes worth reviewing
- **critical** (>30%): likely a parsing error — live data is rejected

## Phase 5 provenance and fixture checklist

1. Save a small representative HTML, CSV, or extracted-text fixture; normal tests must not use the network.
2. Preserve page/section in `source_detail`, direct URLs on components, effective dates, signs, and published units (especially kW versus kVA).
3. A parser must return the complete expected structure or fail closed. For a stable known structure, `verify_official_records()` may prove all components contextually.
4. Send failed live output through `mark_fallback()`; fallback confidence is always `unverified` and its notes identify `seed_fallback`.
5. Add change/drift, partial-rejection, negative-credit, and date tests as applicable. Never verify a component merely because its number appears elsewhere in a PDF.
6. Mutate a fixture value and prove output follows the source; test missing columns, wrong units, future/missing dates, failed fetches and multi-class persistence/export.
7. Compare the returned code/class set with the building-relevant published catalogue. Document unsupported building classes and non-building exclusions separately; never invent rates to call a utility complete.
8. Update the README, maintainer guides and coverage/gap reports with actual test and source-check results. Fixture-tested but inaccessible sources remain blocked, not live-verified.
9. Preserve stable tariff names when adding coverage. Shared published codes can have distinct billing variants (for example, per-account and bulk per-unit service); keep those variants separate. A combined code record is valid only while every published column represented by it agrees.
10. Resolve dated interim/future tariff phases before using advertised prices. A product page may show a later pricing structure while the tariff has conditional interim rules. Preserve the condition and enrollment status explicitly; do not claim a participant's operational status is known. Keep plan identity stable across transitions so older phases remain history rather than duplicate current products.

## Batch 12 patterns: wires, default supply and market-indexed charges

These rules come from the Alberta electricity, Ontario/Alberta gas and Ontario PUC Distribution
work (October 9). Utility details are in the [gap report](live_parser_gap_report.md).

- **Transmission is its own component.** Alberta wires tariffs publish distribution and transmission (System Access Service) charges separately; store transmission as `transmission` components instead of folding it into distribution.
- **Current riders are dated components.** Store each current rider (balancing pool, quarterly transmission/TAC adjustments, true-ups) as its own component with its effective date and end date or quarter gate, refreshed each run. Exclude an expired rider by its date (a note may remain).
- **Printed totals must reconcile.** When a schedule prints a total (ATCO Electric's TOTAL PRICE rows), the separate transmission, distribution and service components must add up to it or the class is rejected. When a tariff carries its own lookup tables (EPCOR Distribution), parsed values must match them.
- **Interim rates are labelled.** A tariff stamped interim (EPCOR Distribution's "2026 INTERIM RATE", like Qulliq) may be live at `medium` confidence with an interim note while the source still says interim.
- **Market-indexed parts have no number.** A charge that follows a market (Ontario non-RPP demand-class energy: Ontario Electricity Market Price plus Class B Global Adjustment; EPCOR's operating reserve as a percentage of the AESO pool price) is a component with `charge_value=None`, `market_reference` and `market_source_url`; the site shows "Variable". Never store a modeled, averaged or guessed value in a tariff. A pass-through of another published tariff (FortisAlberta Rate 65 transmission) can also be value-less; a flow-through with no published price (ATCO T31 transmission) is a note.
- **Use independent cross-check sources.** Where an official second source exists, require it and fail closed on a mismatch: the Utilities Consumer Advocate default-rates table for Alberta Rate of Last Resort and default gas prices; the OEB Decision and Rate Order Appendix A and the QRAM notice for Ontario gas; the CRA fuel-charge page for zero federal carbon. A fixed-term product (Alberta Rate of Last Resort, two-year terms) stops being live after its term until the next term is published. For Alberta Rate of Last Resort-type sources, reuse the shared helper `scrapers/utils/alberta_rolr.py`: it reads the UCA table, accepts only cents/kWh prices, requires a published term that covers the run date and fails closed on any provider/UCA difference.
- **A page may print the next term beside the current one** (December 8, 2026). Collect every price with its printed term and keep the one whose term covers the run date (`alberta_rolr.select_current`); two prices for the term in force, or no covering term, fail closed. Pair a price with a term only where the source prints them together (a sentence or a card); when they are printed apart (EPCOR's residential page), accept several terms only while there is one price. Never let a monthly row or a price from an earlier term stand in for the new term (Red Deer).
- **Configure the next Ontario edition early** (December 8, 2026). Add a new rate year's OEB tariff to `OEB_TARIFF_DOCUMENTS` as an extra entry as soon as the OEB issues it: before its effective date it is only logged as the next edition, and from that date the newest edition in effect per rate zone is used. Check it before its date with `python -m scrapers.utilities.ontario_ldc --utility "NAME" --as-of YYYY-MM-DD`. If the order bundles other tariffs (a settlement proposal reprinting the old one), read only its Schedule A with `"extract": {"page_range": [first, last]}`. If the new edition prints a rate zone under a new name, map it to the established label with `"zone_labels"` (Alectra 2027), after checking in the decision that it is the same zone. A demand class the new edition no longer prints is stored once more with an end date (the preview lists it as "ended"), so keep the superseded entry until the first run after the switch has stored it, then remove it.
- **Per-document OEB exceptions need evidence.** `OEB_TARIFF_DOCUMENTS` entries may carry `"extract": {"y_tolerance": N}` for PDFs whose values print above their labels; only PUC Distribution carries `"connection_rate": "not_printed"`, because its approved tariff prints no Retail Transmission Connection rate (each record notes it). Every other document stays strict.
- **No seed, no output.** A newly registered utility without seed data (EPCOR Natural Gas (Ontario); the Ontario successors Enova and GrandBridge) returns no records when its sources fail. Do not invent a seed just to keep output.

## Batch 18 patterns: municipal bylaw schedules

From the November 4, 2026 onboarding of Saint John Energy, Nelson Hydro, New Westminster, Penticton,
Grand Forks, Summerland and Summerside Electric. Utility rules are in the
[regional instructions](../.github/instructions/regional-utilities.instructions.md).

- **Follow the current document, keep a labelled fallback.** Read the link on the official page each run
  (bylaw index, rates page, WordPress media search). Only when discovery fails, read a last-known document
  and say so in the records' notes.
- **Keep repeated lines.** Bylaw schedules print identical price lines for several classes; use
  `extract_pdf_pages(pdf, drop_repeated_lines=False)` or those prices vanish.
- **Bound every class to its own section.** Search each class between its heading and the next one, so a
  missing price fails closed instead of borrowing the next class's block (a Summerside test caught this).
- **Take dates from the instrument.** Use the schedule's own effective date, the amending bylaw's date
  (Grand Forks), a year label checked against the rates page (Nelson) or the current year's column dated
  January 1 (Penticton). Fail closed on a future date or a missing current-year column.
- **Reconcile what the source prints.** Base + rider must equal the printed total (Saint John Energy);
  values on a rates page must equal the bylaw (Nelson); an amending bylaw must match its consolidation.
- **Billing periods are evidence, not assumptions.** Store `$/two months` for bi-monthly charges and put
  per-period block thresholds in `data/models/block_periods.json` with a quote.
- **Never weaken TLS.** A site with an incomplete certificate chain (sjenergy.ca) is read through headless
  Chromium for discovery; documents come from hosts with valid chains.

Batch 18 continued (November 19, 2026: Naka Power, Medicine Hat, Lethbridge, Red Deer) added these
patterns. Utility rules are in the
[Alberta instructions](../.github/instructions/alberta-electricity.instructions.md#municipal-utilities-batch-18-continued-2026-11-19)
and the [Territories section](../.github/instructions/regional-utilities.instructions.md#territories).

- **One scraper per city, both halves.** A city that owns its wires and publishes its area's Rate of Last
  Resort emits both sets of records from one scraper (Lethbridge, Red Deer). The crosswalk then pairs
  them as a single-utility unit.
- **End a record with its shortest-lived price.** When a bundled price expires sooner than the record's
  other charges (Medicine Hat's month-dated default energy), set the record's `end_date` to it. Models
  and the coverage gate then stop using the record instead of pricing what is left.
- **A periodic supply price ends with its period** (Phase 6E, November 20, 2026). Give a gas supply price
  that is set monthly, quarterly or for a fixed block the end date its source states (Énergir's month,
  Enbridge's quarter, Eastward's six-month residential block); leave a price with no set period (it
  changes only when a new order is approved) open-ended. The per-utility list is in the
  [gas rules](../.github/instructions/gas-utilities.instructions.md#all-gas-utilities).
- **A price labelled with a year ends on December 31 of it** (November 23, 2026). When the source
  prints a schedule or column for a year (Nelson Hydro's "(2026)" schedules, Penticton's year
  columns), set that year's December 31 as the record's and each component's `end_date`, and select
  the schedule for the current year so the next year is read without a code change.
- **Take years, dates and orders from the document** (November 23, 2026). Never hard-code them in a
  check, note or source detail: read them from the page or PDF, or keep one data entry per edition
  (Centra's `SCHEDULE_EDITIONS`), so that a new year or edition needs no code change or only one new
  entry. Failure messages name what changed. See the
  [scraper rules](../.github/instructions/scrapers.instructions.md#freshness-and-maintenance).
- **Name each value's own document.** Set a component's `source_url` to the official document its
  value was read from (a rider page, a supply-price page, the tariff sheet), not only the tariff's main
  page: the coverage gate's one-year check dates each document separately and flags one whose prices
  have not changed for more than a year (owner decisions 2026-11-23 and 2026-11-24).
- **A monthly price posted after the 1st joins the monthly-price run.** If the price changes every
  month and the new month is often posted after the 1st, add `"monthly_price_refresh": true` to the
  utility's registry entry: the Monthly Scrape then runs it again on the 4th, and model monitoring
  waits for that run before reporting a failure from the 1st (owner decisions 2026-11-20 and
  2026-11-23; ATCO Gas joined because its default rate must also be in the UCA table).
- **Cross-check two official documents value by value.** The bylaw against the rate table, read by
  column position (Lethbridge); a schedule against the City's delivery page (Red Deer). A rate-update
  notice decides interim confidence (Naka Power).
