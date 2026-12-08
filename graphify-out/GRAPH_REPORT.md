# Graph Report - canada-utility-costs  (2026-12-08)

## Corpus Check
- 92 files · ~385,292 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .css 6, (none) 4)

## Summary
- 3664 nodes · 10803 edges · 103 communities (82 shown, 21 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 361 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3bb01d0d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- BaseScraper
- HeritageGasScraper
- ENMAXEnergyScraper
- app.js
- rate-history.js
- build_ontario_market.py
- validation.py
- archive_ontario_price.py
- epcor_energy_alberta.py
- NovaScotiaPowerScraper
- ontario_ldc.py
- epcor_distribution.py
- isNum
- ntpc.py
- models.js
- EnbridgeGasScraper
- re
- CentraGasScraper
- ATCOGasScraper
- EPCOROntarioGasScraper
- fortisalberta.py
- DocumentPage
- build_alberta_market.py
- nl_hydro.py
- FortisBCEnergyScraper
- NBPowerScraper
- _build_model
- re
- YukonEnergyScraper
- export_packages.py
- ._try_live_scrape
- preserve_ieso_reports.py
- check_db_history.py
- el
- coverage_gate.py
- representative_models.py
- Any
- json
- market_pricing.py
- math
- _prepare
- EnergirScraper
- parse_tariff_pages
- extract_tariff_pages
- resource_monitor.py
- .fetch_page
- build_demand_records
- .parse_pages
- _method_text
- naka_power.py
- SaintJohnEnergyScraper
- lethbridge.py
- spark-gap.js
- DocumentPage
- SaskEnergyScraper
- _select_variants
- render
- archetypes.js
- _energy_estimate
- write_spark_gap
- archetype_costs.py
- main
- parse_rolr_page
- _pair_records
- across-canada.js
- .__init__
- model_monitoring_issue.js
- BCHydroScraper
- graphify_hook.py
- os
- QulliqScraper
- oeb_tariff.py
- spark_gap.py
- ._energy_entries
- ATCOElectricScraper
- market_quarterly.py
- model_monitoring.py
- ManitobaHydroScraper
- argparse
- run_scrape.py
- parse_schedule
- model_monitoring.py
- rate_history.py
- .now_iso
- grand_forks.py
- export_ontario_totals.py
- class_loss_factors
- parse_manual
- OntarioLDCScraper
- find_text_near_label
- model_cost_quarterly
- EPCOREnergyAlbertaScraper
- generate_market_pricing.py
- ._log_response
- medicine_hat.py
- DirectEnergyRegulatedScraper

## God Nodes (most connected - your core abstractions)
1. `TariffRecord` - 423 edges
2. `RateComponent` - 288 edges
3. `DocumentPage` - 241 edges
4. `BaseScraper` - 107 edges
5. `parse_html()` - 100 edges
6. `extract_pdf_pages()` - 69 edges
7. `_build_model()` - 45 edges
8. `NovaScotiaPowerScraper` - 40 edges
9. `EnbridgeGasScraper` - 36 edges
10. `CentraGasScraper` - 35 edges

## Surprising Connections (you probably didn't know these)
- `quarterly_document()` --indirect_call--> `key()`  [INFERRED]
  scripts/build_ontario_market.py → pipeline/archetype_profiles.py
- `load_scraper()` --uses--> `BaseScraper`  [INFERRED]
  pipeline/run_scrape.py → scrapers/base.py
- `canonical_snapshot()` --uses--> `TariffRecord`  [INFERRED]
  pipeline/run_scrape.py → scrapers/base.py
- `store_results()` --uses--> `TariffRecord`  [INFERRED]
  pipeline/run_scrape.py → scrapers/base.py
- `tally_provenance()` --uses--> `TariffRecord`  [INFERRED]
  pipeline/run_scrape.py → scrapers/base.py

## Import Cycles
- None detected.

## Communities (103 total, 21 thin omitted)

### Community 0 - "BaseScraper"
Cohesion: 0.05
Nodes (21): BaseScraper, _flat(), _grid(), _soup_text(), _Class, find_manual_url(), ChangeAlert, _classify_severity() (+13 more)

### Community 1 - "HeritageGasScraper"
Cohesion: 0.18
Nodes (4): _gcrr_end(), HeritageGasScraper, comp(), _month_end()

### Community 3 - "app.js"
Cohesion: 0.06
Nodes (104): addToComparison(), announceCopy(), applyMarketSchema(), buildMarketCallout(), buildSourceLookup(), buildSourceSection(), capitalize(), centsText() (+96 more)

### Community 4 - "rate-history.js"
Cohesion: 0.06
Nodes (67): applyRoute(), attachRevisions(), buildIndex(), buildLines(), buildSeries(), chartSpecFor(), checkEvents(), checkKind() (+59 more)

### Community 5 - "build_ontario_market.py"
Cohesion: 0.08
Nodes (43): assemble(), build(), Build, build_bins(), add(), _cents(), _check_hoep_days(), choose_window() (+35 more)

### Community 6 - "validation.py"
Cohesion: 0.32
Nodes (3): _validate_charge_value(), validate_tariff(), ValidationResult

### Community 7 - "archive_ontario_price.py"
Cohesion: 0.07
Nodes (43): ApiResult, apply_lfda(), _by_month(), _check_days(), _check_hours(), _days(), describe_month(), download_reports() (+35 more)

### Community 8 - "epcor_energy_alberta.py"
Cohesion: 0.08
Nodes (32): parse_ders_page(), parse_sources(), _next_data_strings(), parse_enmax_page(), parse_rate_schedule(), parse_schedule_charges(), parse_sources(), parse_business_page() (+24 more)

### Community 9 - "NovaScotiaPowerScraper"
Cohesion: 0.05
Nodes (4): NovaScotiaPowerScraper, amounts(), numeric_line(), rider_row()

### Community 10 - "ontario_ldc.py"
Cohesion: 0.11
Nodes (15): _cents(), clean_zone(), _kwh_threshold(), _norm_class_name(), _num(), OEBDataError, parse_bill_data(), _parse_rpp_date() (+7 more)

### Community 11 - "epcor_distribution.py"
Cohesion: 0.10
Nodes (33): _billing_demand(), _build_record(), _Cell, _check_eligibility(), _ClassSpec, _decimal(), discover_editions(), Edition (+25 more)

### Community 12 - "isNum"
Cohesion: 0.13
Nodes (45): addDays(), barTitle(), baseline(), changeCell(), changeText(), chartSvg(), clean(), dateTicks() (+37 more)

### Community 13 - "ntpc.py"
Cohesion: 0.08
Nodes (32): _base_components(), _Block, build_interruptible_record(), build_records(), _content(), _dollars_per_kwh(), _flat(), _Interruptible (+24 more)

### Community 14 - "models.js"
Cohesion: 0.11
Nodes (66): benchmarkUsable(), buildingName(), buildingsDetails(), byId(), cell(), cents(), classSelectionNote(), classUsedText() (+58 more)

### Community 15 - "EnbridgeGasScraper"
Cohesion: 0.14
Nodes (19): _add(), check_complete(), ClassSpec, _Context, cra_carbon_evidence(), _dec(), _dollars(), Edition (+11 more)

### Community 16 - "re"
Cohesion: 0.13
Nodes (19): _billing_demand_rules(), _Cell, _Column, discover_documents(), _flat(), _footer_date(), _html_fragments(), _iso() (+11 more)

### Community 17 - "CentraGasScraper"
Cohesion: 0.08
Nodes (6): CentraGasScraper, build(), headline_for(), _cents(), GasClassSpec, _quarterly_rate_end()

### Community 18 - "ATCOGasScraper"
Cohesion: 0.08
Nodes (16): _amount(), ATCOGasScraper, comp(), _class_key(), ClassSpec, Commodity, _date(), DeemedValue (+8 more)

### Community 19 - "EPCOROntarioGasScraper"
Cohesion: 0.08
Nodes (20): _cell_values(), _cents_to_dollars(), ClassSpec, _display(), EPCOROntarioGasScraper, comp(), find_rate_order_url(), _Line (+12 more)

### Community 20 - "fortisalberta.py"
Cohesion: 0.11
Nodes (26): _applicable(), _balancing_pool_rider(), _base_rider(), _charge(), _ClassSpec, _date(), _demand_rules(), _Document (+18 more)

### Community 21 - "DocumentPage"
Cohesion: 0.06
Nodes (70): _build_record(), _cells(), _class_pages(), _class_values(), _ClassSpec, _component(), current_tariff_link(), _date() (+62 more)

### Community 22 - "build_alberta_market.py"
Cohesion: 0.08
Nodes (27): AESOVerificationError, metadata_document(), parse_metadata(), parse_pool_price_csv(), report_csv_url(), _today(), verify_recent_prices(), build() (+19 more)

### Community 23 - "nl_hydro.py"
Cohesion: 0.11
Nodes (24): _basic_components(), _billing_conditions(), _cents(), _clean(), _demand_components(), _diesel_energy(), _eligibility(), _energy_components() (+16 more)

### Community 25 - "NBPowerScraper"
Cohesion: 0.10
Nodes (13): _cents_total(), _cents_triplet(), _clean(), _component(), _extract_total_from_merged_cell(), _money(), NBPowerScraper, _page_effective_date() (+5 more)

### Community 26 - "_build_model"
Cohesion: 0.05
Nodes (30): _after_subsidy_level(), apply_tax_lines(), _band_limits(), _benchmark(), _bucket_stats(), _build_model(), cheapest_elective_rows(), closest_to_median() (+22 more)

### Community 27 - "re"
Cohesion: 0.04
Nodes (37): _order_numbers(), _order_periods(), _order_section(), _period(), _amounts(), _parse_date(), _schedule_date(), _schedule_sections() (+29 more)

### Community 29 - "export_packages.py"
Cohesion: 0.07
Nodes (31): build_files(), entry(), build_package(), check_generation(), component_rows(), content_digest(), correction_documents(), _csv() (+23 more)

### Community 30 - "._try_live_scrape"
Cohesion: 0.04
Nodes (27): RateComponent, add(), comp(), comp(), comp(), comp(), comp(), comp() (+19 more)

### Community 31 - "preserve_ieso_reports.py"
Cohesion: 0.11
Nodes (9): content_hash(), _atomic_write(), _descriptor(), main(), preserve(), RawReportSource, RawStore, _read_object() (+1 more)

### Community 32 - "check_db_history.py"
Cohesion: 0.17
Nodes (17): _blob(), _check_integrity(), _columns(), _connect_readonly(), _escape(), _file_sha256(), format_error(), format_notice() (+9 more)

### Community 33 - "el"
Cohesion: 0.13
Nodes (34): addYears(), button(), chartEvents(), chartWidth(), compareBlock(), csvCell(), downloadCsv(), el() (+26 more)

### Community 34 - "coverage_gate.py"
Cohesion: 0.09
Nodes (22): active_utilities(), _day(), document_update_dates(), _escape(), evaluate(), format_report(), format_summary(), freshness_exemption() (+14 more)

### Community 35 - "representative_models.py"
Cohesion: 0.05
Nodes (39): apply_usage_bounds(), _archetype_context(), _archetype_summary(), bands_for_demand(), _brief(), build_models(), _compiled(), compose_pairs() (+31 more)

### Community 36 - "Any"
Cohesion: 0.08
Nodes (22): _after_subsidy_record(), _as_date(), _as_of(), _block_period_problem(), block_periods_config(), _clean(), component_exclusion(), _context() (+14 more)

### Community 37 - "json"
Cohesion: 0.09
Nodes (14): diff_runs(), get_snapshots_for_run(), main(), print_diff_report(), render_document(), write_outputs(), download(), empty_document() (+6 more)

### Community 38 - "market_pricing.py"
Cohesion: 0.14
Nodes (11): _as_date(), get_market_tariff_metadata(), get_monthly_average(), get_monthly_series(), get_observed_bin(), historical_market_price(), load_ontario_market_pricing(), load_shape_price() (+3 more)

### Community 39 - "math"
Cohesion: 0.07
Nodes (23): clock_labels(), _aeso_bin_moment(), archetype_fingerprint(), ArchetypeDataError, ArchetypeSet, _calendar(), key(), _easter() (+15 more)

### Community 40 - "_prepare"
Cohesion: 0.07
Nodes (17): _annual_band_groups(), block_period_entry(), _block_windows(), _demand_tier_factor(), _demand_windows(), _energy_tier_scale(), _fixed_variant_groups(), _fullmatch() (+9 more)

### Community 41 - "EnergirScraper"
Cohesion: 0.13
Nodes (9): EnergirScraper, component(), component(), component(), _long(), _month(), _month_end(), _quarter_end() (+1 more)

### Community 42 - "parse_tariff_pages"
Cohesion: 0.17
Nodes (9): _deinterleave_heading(), parse_tariff_pages(), add_line(), close_class(), extend_tail(), flush_allowance(), start_class(), _split_footnotes() (+1 more)

### Community 44 - "resource_monitor.py"
Cohesion: 0.07
Nodes (18): api_get(), _available_memory(), _cpu_counters(), Decision, _FileTime, Gate, no(), _kernel32() (+10 more)

### Community 45 - ".fetch_page"
Cohesion: 0.04
Nodes (12): _expect_amounts(), _extract_pages(), MaritimeElectricScraper, component(), record(), _require(), _section(), MedicineHatScraper (+4 more)

### Community 46 - "build_demand_records"
Cohesion: 0.16
Nodes (12): build_demand_records(), classify_classification(), _demand_bounds(), exclusion_reason(), market_energy_component(), _name_bounds(), _norm_name(), _num() (+4 more)

### Community 47 - ".parse_pages"
Cohesion: 0.18
Nodes (3): LibertyGasNBScraper, comp(), _month_end()

### Community 48 - "_method_text"
Cohesion: 0.29
Nodes (4): _estimate_method_text(), _method_text(), _rates_text(), _territorial_method_parts()

### Community 49 - "naka_power.py"
Cohesion: 0.10
Nodes (16): _base_components(), _between(), _communities(), find_rate_update_url(), find_schedule(), _iso(), NakaPowerScraper, parse_rate_update() (+8 more)

### Community 51 - "lethbridge.py"
Cohesion: 0.06
Nodes (20): blank_overlap_indexes(), extract_handbook_pages(), _amount(), _component(), find_link(), _flat(), _iso(), LethbridgeScraper (+12 more)

### Community 52 - "spark-gap.js"
Cohesion: 0.27
Nodes (18): chart(), copText(), customer(), detailsFor(), el(), lines(), link(), load() (+10 more)

### Community 55 - "_select_variants"
Cohesion: 0.09
Nodes (12): _bounds_text(), bucket_of(), months_from_text(), _price(), price_basis(), season_months(), _select_variants(), _stored_volume_bounds() (+4 more)

### Community 56 - "render"
Cohesion: 0.21
Nodes (28): buildMarketChooser(), buildModelChooser(), buildRegulatedChooser(), buildTariffChooser(), byId(), clearChart(), compare(), defaultLevel() (+20 more)

### Community 57 - "archetypes.js"
Cohesion: 0.23
Nodes (26): badge(), cell(), chart(), el(), electricCents(), fillFilters(), filtered(), formatDate() (+18 more)

### Community 58 - "_energy_estimate"
Cohesion: 0.29
Nodes (4): _archetype_set(), _energy_estimate(), _estimate_info(), _no_estimate()

### Community 59 - "write_spark_gap"
Cohesion: 0.15
Nodes (13): _fmt_money(), format_coverage(), format_models(), load_rates(), load_taxes(), load_usage_levels(), main(), write_models() (+5 more)

### Community 60 - "archetype_costs.py"
Cohesion: 0.05
Nodes (38): archetype_costs_problems(), _band(), _brief(), build_archetype_costs(), _check_demand_wording(), config_problems(), _days(), _digest() (+30 more)

### Community 61 - "main"
Cohesion: 0.15
Nodes (9): input_checks(), main(), manual_update_reviews(), observe_previous(), read_evidence_archive(), read_json(), _replace_text(), save_cost_quarterly() (+1 more)

### Community 62 - "parse_rolr_page"
Cohesion: 0.15
Nodes (10): build_records(), _flat(), _iso(), parse_delivery_page(), parse_rolr_page(), parse_schedule_a(), parse_schedule_d(), _quarter() (+2 more)

### Community 64 - "across-canada.js"
Cohesion: 0.53
Nodes (8): context(), el(), load(), render(), renderChart(), row(), rowData(), subsidyNote()

### Community 65 - ".__init__"
Cohesion: 0.06
Nodes (3): AESOScraper, ENMAXPowerScraper, EPCORGasScraper

### Community 66 - "model_monitoring_issue.js"
Cohesion: 0.18
Nodes (12): collectContext(), freshnessRegion(), fs, managedRegion(), path, reportWorkflow(), runPython(), { spawnSync } (+4 more)

### Community 67 - "BCHydroScraper"
Cohesion: 0.06
Nodes (7): TariffRecord, BCHydroScraper, schedule(), schedule(), value(), section(), TorontoHydroScraper

### Community 69 - "graphify_hook.py"
Cohesion: 0.07
Nodes (38): build(), callflow_sections(), changed_in_head(), check_no_local_paths(), commit_outputs(), community_labels(), digest(), directory_rules() (+30 more)

### Community 70 - "os"
Cohesion: 0.10
Nodes (17): api_url(), origin_repository(), parse_remote(), repository_or_none(), RepositoryError, resolve_repository(), server_url(), _user_agent() (+9 more)

### Community 74 - "oeb_tariff.py"
Cohesion: 0.07
Nodes (32): _add_footnote_credits(), _allowance_applies(), _alternatives(), _approved_copies(), _class_title(), Classification, _cls_title(), _component() (+24 more)

### Community 76 - "spark_gap.py"
Cohesion: 0.07
Nodes (39): _band(), _brief_utility(), build_spark_gap(), _cents_per_kwh(), _choices(), compare(), config_problems(), _date_ok() (+31 more)

### Community 80 - "._energy_entries"
Cohesion: 0.13
Nodes (8): _connection_optional(), _criteria_text(), _is_conditional_credit(), _is_regulatory_rider(), _split_criteria(), _split_seasonal(), validate_energy_charges(), connection_not_printed_note()

### Community 84 - "market_quarterly.py"
Cohesion: 0.15
Nodes (10): build_document(), complete_quarters(), hour_weighted_mean(), _month(), _number(), quarter_months(), quarter_of(), QuarterlyError (+2 more)

### Community 85 - "model_monitoring.py"
Cohesion: 0.14
Nodes (18): _check_benchmark(), compare_models(), _cost_change(), fingerprint(), generation_receipt(), input_fingerprints(), _json(), _level_summary() (+10 more)

### Community 86 - "ManitobaHydroScraper"
Cohesion: 0.08
Nodes (12): ManitobaHydroScraper, _mb_assign_blocks(), _mb_assign_demand_blocks(), _mb_component(), _mb_effective(), _mb_flat(), _mb_lines(), _mb_number() (+4 more)

### Community 88 - "argparse"
Cohesion: 0.08
Nodes (17): build_revisions(), derive_provenance(), export_all(), export_archetype_costs(), export_rate_history_revisions(), export_representative_models(), export_spark_gap(), _none_first() (+9 more)

### Community 89 - "run_scrape.py"
Cohesion: 0.06
Nodes (23): append_step_summary(), canonical_snapshot(), emit_github_notice(), format_github_notice(), format_summary_markdown(), init_db(), load_scraper(), main() (+15 more)

### Community 90 - "parse_schedule"
Cohesion: 0.21
Nodes (9): _body(), find_bylaw_url(), _iso(), _one(), parse_schedule(), add(), comp(), rider_components() (+1 more)

### Community 91 - "model_monitoring.py"
Cohesion: 0.12
Nodes (13): _evidence(), freshness_report(), _held_until_monthly_price(), _monthly_occurrences(), _monthly_price_check(), next_scheduled(), _quarter_end(), _report_run() (+5 more)

### Community 92 - "rate_history.py"
Cohesion: 0.26
Nodes (6): _check_list(), _component_matches(), _full(), line_components(), record_selected(), series_problems()

### Community 94 - "grand_forks.py"
Cohesion: 0.13
Nodes (9): amendment_effective(), amendment_pattern(), GrandForksScraper, _iso(), newest_document_url(), newest_media_url(), parse_schedule(), _prices() (+1 more)

### Community 95 - "export_ontario_totals.py"
Cohesion: 0.20
Nodes (7): build(), cents(), check_no_loss(), _csv(), load_supplement(), main(), parse_args()

### Community 96 - "class_loss_factors"
Cohesion: 0.40
Nodes (4): _energy_loss_factors(), class_loss_factors(), LossFactor, add_loss()

### Community 97 - "parse_manual"
Cohesion: 0.22
Nodes (3): parse_manual(), record(), SummersideElectricScraper

### Community 100 - "OntarioLDCScraper"
Cohesion: 0.10
Nodes (5): oeb_distributor_for_registry(), OntarioLDCScraper, energy(), _slug(), _zone_default()

### Community 107 - "model_cost_quarterly"
Cohesion: 0.20
Nodes (7): _break_reasons(), _example_customer(), history_states(), model_cost_quarterly(), _quarter(), _quarter_values(), _usage_text()

### Community 111 - "generate_market_pricing.py"
Cohesion: 0.06
Nodes (50): _actual_rates(), _best_versions(), build_document(), build_surface(), _cache_folder(), _cell(), _cell_number(), check_complete() (+42 more)

### Community 112 - "._log_response"
Cohesion: 0.22
Nodes (3): describe_response(), joint_schedule_editions(), _strings()

### Community 113 - "medicine_hat.py"
Cohesion: 0.24
Nodes (8): _blocks(), find_brochure_url(), _flat(), _iso(), parse_energy_page(), parse_rates(), _prices(), _tables()

## Knowledge Gaps
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TariffRecord` connect `BCHydroScraper` to `BaseScraper`, `HeritageGasScraper`, `ENMAXEnergyScraper`, `validation.py`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `ontario_ldc.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `DocumentPage`, `build_alberta_market.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `re`, `YukonEnergyScraper`, `._try_live_scrape`, `EnergirScraper`, `.fetch_page`, `build_demand_records`, `.parse_pages`, `naka_power.py`, `SaintJohnEnergyScraper`, `lethbridge.py`, `DocumentPage`, `SaskEnergyScraper`, `parse_rolr_page`, `_pair_records`, `.__init__`, `QulliqScraper`, `oeb_tariff.py`, `ATCOElectricScraper`, `ManitobaHydroScraper`, `run_scrape.py`, `parse_schedule`, `.now_iso`, `grand_forks.py`, `parse_manual`, `OntarioLDCScraper`, `EPCOREnergyAlbertaScraper`, `medicine_hat.py`, `DirectEnergyRegulatedScraper`?**
  _High betweenness centrality (0.143) - this node is a cross-community bridge._
- **Are the 77 inferred relationships involving `TariffRecord` (e.g. with `canonical_snapshot()` and `main()`) actually correct?**
  _`TariffRecord` has 77 INFERRED edges - model-reasoned connections that need verification._
- **Should `BaseScraper` be split into smaller, more focused modules?**
  _Cohesion score 0.05448774466584377 - nodes in this community are weakly interconnected._
- **Why does `RateComponent` connect `._try_live_scrape` to `BaseScraper`, `HeritageGasScraper`, `ENMAXEnergyScraper`, `validation.py`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `ontario_ldc.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `DocumentPage`, `build_alberta_market.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `re`, `YukonEnergyScraper`, `EnergirScraper`, `.fetch_page`, `build_demand_records`, `.parse_pages`, `naka_power.py`, `lethbridge.py`, `DocumentPage`, `SaskEnergyScraper`, `parse_rolr_page`, `.__init__`, `BCHydroScraper`, `QulliqScraper`, `oeb_tariff.py`, `._energy_entries`, `ATCOElectricScraper`, `ManitobaHydroScraper`, `parse_schedule`, `.now_iso`, `grand_forks.py`, `parse_manual`, `OntarioLDCScraper`, `EPCOREnergyAlbertaScraper`, `medicine_hat.py`, `DirectEnergyRegulatedScraper`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `RateComponent` (e.g. with `AESOScraper` and `ATCOElectricScraper`) actually correct?**
  _`RateComponent` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05960148122024334 - nodes in this community are weakly interconnected._
- **Why does `DocumentPage` connect `DocumentPage` to `BaseScraper`, `ENMAXEnergyScraper`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `nl_hydro.py`, `re`, `YukonEnergyScraper`, `._try_live_scrape`, `parse_tariff_pages`, `extract_tariff_pages`, `.fetch_page`, `naka_power.py`, `lethbridge.py`, `DocumentPage`, `parse_rolr_page`, `BCHydroScraper`, `oeb_tariff.py`, `ATCOElectricScraper`, `ManitobaHydroScraper`, `parse_schedule`, `.now_iso`, `grand_forks.py`, `parse_manual`, `EPCOREnergyAlbertaScraper`, `medicine_hat.py`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._