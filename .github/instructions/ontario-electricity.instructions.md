---
description: "Use when changing Ontario electricity scrapers or OEB tariff-sheet parsing: scrapers/utilities/ontario_ldc.py (OEB_TARIFF_DOCUMENTS, every Ontario LDC), scrapers/utils/oeb_tariff.py and the legacy scrapers/utilities/toronto_hydro.py. Covers the OEB RPP page, Tariff of Rates and Charges PDFs, rate zones, RPP energy for residential and GS<50, the value-less Market Energy line for demand classes, Algoma and Hydro One readings, per-document extract settings (y_tolerance, page_range), next editions configured ahead and the classes they drop, PUC Distribution, class rejections, seed suppression and merged distributors."
applyTo: "scrapers/utilities/ontario_ldc.py, scrapers/utilities/toronto_hydro.py, scrapers/utils/oeb_tariff.py"
---
# Ontario electricity distributors

Generic scraper rules: [scrapers.instructions.md](scrapers.instructions.md). Distributor classes,
exclusions and gaps: [gap report](../../docs/live_parser_gap_report.md) (Ontario Distributors).
Market history: [market-data.instructions.md](market-data.instructions.md).

## Sources

- One data-driven scraper, `ontario_ldc.py`, handles every Ontario LDC. `toronto_hydro.py` is a
  legacy module that is not registered.
- `OEB_TARIFF_DOCUMENTS` maps each registry name to `[{url, case_number, zones, default_zone}]`.
- Start every update from the OEB common-rate (RPP) page, then read each distributor's OEB-approved
  Tariff of Rates and Charges PDF. The OEB BillData XML is a name/zone cross-check only, never a
  source of values.
- `parse_rpp_page()` rejects a missing, future-dated or stale RPP effective date, so an Ontario run
  fails before the date the page announces.
- `parse_bill_data()` requires each BillData row's `YEAR` to equal the scrape's calendar year. The
  feed is only read by the cross-check, so a January run on a feed still labelled with the previous
  year only logs cross-check warnings; the tariff-sheet records are built and refreshed as usual
  (`test_onl_xml_is_cross_check_only`, `tests/test_edition_rollover.py`).
- A configured tariff sheet is not used before its effective or implementation date and is treated as
  superseded 500 days after its effective date (`_TARIFF_STALE_DAYS`). A new rate year's sheet is not
  discovered, but it can be configured ahead (owner decision 41, 2026-12-08): add its URL and case
  number to `OEB_TARIFF_DOCUMENTS` as an extra entry as soon as the OEB publishes it. Until its date it
  is logged as the next edition (`pending_editions`; a rejection only when nothing else is in effect for
  its zone); from its date the newest edition in effect per rate zone is used (`_newest_per_zone`), so
  the Monthly Scrape on that date switches by itself. Check it before its date with
  `python -m scrapers.utilities.ontario_ldc --utility "NAME" --as-of YYYY-MM-DD` (`preview()`: the run as
  of that date, writing nothing; a normal dry run cannot read an edition before its date). Remove the
  superseded entry only after a Monthly Scrape on or after the switch has stored any class it drops (next
  bullet); left in place, it is rejected as stale after 500 days.
- A demand class that the newer edition no longer prints (split, renamed or dropped; Canadian Niagara
  Power 2027 splits GS 50-4,999 kW into 50-999 kW and 1,000 kW and over) ends the day before that
  edition's rates began to be billed. Every OEB tariff page prints "This schedule supersedes and replaces
  all previously approved schedules of Rates, Charges and Loss Factors". While both editions stay
  configured, `_dropped_class_records` stores the class's last version once more, read as of its last day
  in effect, with that end date on the record and every charge and an "Ended ..." note. The site then tags
  it "Ended" and the models leave it out (decision 34); without this it would stay current and be priced
  beside its successors. Residential and GS<50 names are fixed per zone, so only demand classes can be
  dropped this way. The preview lists ended classes separately.
- Each rate zone gets its own records: the legacy codes (`TOU-R`, `GS-TOU-S`, ...) in the default
  zone and "[zone]" names elsewhere.

## Reading tariff sheets (`oeb_tariff.py`)

- Use `extract_tariff_pages`, not `normalize_document_text`, which drops repeated lines.
- An overprinted "Applicable only for ..." tail attaches to the preceding rider.
- A lone Transformation Connection line is the standard connection rate; a lone Line line still fails.
- Take the case number from the Schedule A cover immediately before the tariff only when the cover
  prints exactly one EB number and one date equal to the Issued date. Two layouts:
  - "TARIFF OF RATES AND CHARGES EB-..." (Northern Ontario Wires 2026);
  - the title alone, then "<DISTRIBUTOR> EB-..." naming the tariff's own distributor (Canadian Niagara
    Power 2027).
- A heading whose last word "CLASSIFICATION" wraps onto its own line is rejoined, and must still pass
  the heading checks. Headings may print the lower-case range words "Greater Than", "Less Than",
  "Equal To", "to" and "or"; any other lower-case word marks prose. "GREATER THAN 50 KW TO LESS THAN
  1,000 KW" is a GS demand range with an exclusive upper bound (code `GS 50-999 kW`).
- "EQUAL TO OR GREATER THAN" open GS and INTERMEDIATE USER (inside 50-5,000 kW) are GS demand classes.
- In-scope classes that classify as "other" surface as rejections.
- Keep every document strict. The only per-document settings are:
  - `"extract": {"y_tolerance": N}` for PDFs whose values print slightly above their labels
    (Kingston 6, Midland 1, Grimsby 4, Essex 2027 1.5, Hydro One 2027 4). Never fix such a PDF with a
    guessed value.
  - `"extract": {"page_range": [first, last]}` (PDF pages, inclusive) for a Decision and Rate Order that
    also reprints other tariffs, for example a settlement proposal with the old tariff and draft pages
    (Canadian Niagara Power 2027: Schedule A on pages 9-21 of 402; Alectra 2027: tariff pages 31-97 of
    199; Lakefront 2027: Schedule A on pages 15-25 of 101). The pages read must hold one complete "Page 1
    of N" to "Page N of N" tariff (`numbering_gap`),
    else the document is rejected; a range beyond the PDF reads nothing. A multi-zone tariff may number
    its pages across all its zones (Alectra 2027: "Page 1 of 67" to "67 of 67" over five zones): the zone
    sheets of the document then form the run together, in page order (2026-12-11).
  - `"connection_rate": "not_printed"` for PUC Distribution only: its approved tariff prints no
    Retail Transmission Connection rate, so every PUC record carries a note saying so.
  - `"zone_labels": {"printed": "established"}` when a new edition prints a known rate zone under a new
    name, reviewed against the decision (Alectra 2027 prints "Horizon Rate Zone"; the decision says "the
    legacy Horizon Utilities rate zone"): the zone keeps its established label, so its records keep their
    names, codes and Rate History lines and the edition supersedes the earlier one's zone. Every record
    built from it notes the printed name (`_apply_zone_labels`, 2026-12-11). Without it the renamed zone
    would start new tariffs while the old ones stayed current.

## Classes and energy

- Residential and GS<50: the live provincial RPP energy price plus the distributor's tariff delivery
  charges.
- Non-RPP demand classes (GS 50-4,999 kW and its sub-ranges, open GS 50 kW and over, Large Use,
  Hydro One UGd/GSd/AUGd/AGSd and ST): delivery charges plus a value-less "Market Energy (Ontario
  Electricity Market Price + Class B Global Adjustment)" component with the IESO source URL, and
  `pricing_method` `market_based` (Phase 6B). Class A GA (peak demand factor) and the O. Reg. 95/05
  s. 4(2) RPP-eligibility caveat are conditional notes.
- The market price is the Ontario Electricity Market Price (OEMP = DA-OZP + LFDA) since May 1, 2025;
  HOEP was retired on April 30, 2025.
- Open GS with a floor of 1,000 kW or less is `commercial`; above that it is `large_use`
  (owner-confirmed).
- Algoma R1 is split by its criteria: (i) year-round dwellings (fully fixed; keeps the `TOU-R`
  codes) and (ii) O. Reg. 445/07 customers, both residential. Algoma R2 (50 kW and over, billed per
  kW) is a delivery-only `residential_demand` record with no RPP energy and no Market Energy line,
  because dwelling accounts stay RPP-eligible.
- Hydro One (owner-confirmed readings): Seasonal = the R2 seasonal service charge plus the shared R2
  lines, without the RRRP credit; year-round R2 carries the RRRP credit as conditional; UR/R1
  seasonal properties use the UR/R1 records; DRP is not modelled.
- **The Building Archetypes costs (method AC-1) read Toronto Hydro's stored wording.** Each GS class's
  eligibility must contain its reviewed quote and the apartment wording in
  `data/models/archetypes.json` (`electricity_classes`). The RPP TOU hours text of the stored records
  must equal `clock_periods.ON_TOU.stored_tou_hours`. The secondary-metered total loss factor is read
  from the "Published total loss factors" note (`loss_factors.ON.label_regex`). For an RPP-eligible
  account, the archetype costs replace a demand class's value-less Market Energy line with the RPP TOU
  energy lines. Keep these in step when `ontario_ldc.py` or the OEB wording changes: a mismatch makes
  the Toronto buildings not computable until the entry is reviewed
  ([representative-models rules](representative-models.instructions.md)).

## Rejections, seeds and merged distributors

- A class that cannot be read cleanly is rejected, not guessed, and no new estimate is made for it
  (owner decision: go by live sources). Older stored estimates stay in history, labelled seed.
- Seed suppression: a configured LDC with a class rejection or no such class (`gs:absent`,
  `demand:absent`) emits no residential, GS or GS-demand (Res/GS/GS-D) seeds. A fetch failure or a
  whole-sheet rejection keeps the seeds. The street-lighting seed is always kept and labelled with
  `EXCLUDED_CLASS_FALLBACK_REASON`, so model monitoring does not count it as a source failure.
- Absorbed distributors have `status: "merged"` and a `merged_into` successor and keep their history.
  Their successors, Enova Power and GrandBridge Energy, have no seeds, so they return nothing when
  their tariff cannot be read.
