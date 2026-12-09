# Graph Report - canada-utility-costs  (2026-12-09)

## Corpus Check
- 92 files · ~388,381 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .css 6, (none) 4)

## Summary
- 3680 nodes · 10841 edges · 119 communities (93 shown, 26 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 363 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `21cc0add`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- BaseScraper
- HeritageGasScraper
- enmax_power.py
- app.js
- rate-history.js
- build_ontario_market.py
- validation.py
- archive_ontario_price.py
- epcor_energy_alberta.py
- NovaScotiaPowerScraper
- parse_rpp_page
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
- fortisbc_electric.py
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
- main
- _prepare
- TariffRecord
- market_pricing.py
- math
- _energy_tier_scale
- EnergirScraper
- Store
- status
- resource_monitor.py
- .fetch_page
- build_demand_records
- .parse_pages
- extract_effective_date
- naka_power.py
- hashlib
- lethbridge.py
- spark-gap.js
- DocumentPage
- SaskEnergyScraper
- red_deer.py
- render
- archetypes.js
- io
- representative_models.py
- archetype_costs.py
- main
- grand_forks.py
- _price
- across-canada.js
- .__init__
- model_monitoring_issue.js
- write_spark_gap
- QulliqScraper
- graphify_hook.py
- fetch_heating_oil.py
- ATCOElectricScraper
- ManitobaHydroScraper
- FortisAlbertaScraper
- oeb_tariff.py
- spark_gap.py
- ._energy_entries
- find_text_near_label
- Any
- TariffCharge
- market_quarterly.py
- model_monitoring.py
- ManitobaHydroScraper
- ._log_response
- argparse
- run_scrape.py
- new_westminster.py
- model_monitoring.py
- rate_history.py
- build_models
- maritime_electric.py
- load_ga_reports
- parse_manual
- aeso.py
- OntarioLDCScraper
- normalize_province
- HookError
- saint_john_energy.py
- generation_receipt
- Gate
- EPCOREnergyAlbertaScraper
- model_cost_quarterly
- parse_bylaw
- generate_market_pricing.py
- _strings
- parse_html
- DirectEnergyRegulatedScraper
- FortisBCElectricScraper
- class_loss_factors
- extract_tariff_pages
- _load

## God Nodes (most connected - your core abstractions)
1. `TariffRecord` - 425 edges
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

## Communities (119 total, 26 thin omitted)

### Community 0 - "BaseScraper"
Cohesion: 0.05
Nodes (22): BaseScraper, _norm_class_name(), select_energy_classification(), _pair(), _Class, ChangeAlert, _classify_severity(), _compare_components() (+14 more)

### Community 1 - "HeritageGasScraper"
Cohesion: 0.19
Nodes (4): _gcrr_end(), HeritageGasScraper, comp(), _month_end()

### Community 2 - "enmax_power.py"
Cohesion: 0.10
Nodes (34): _build_record(), _cells(), _class_pages(), _class_values(), _ClassSpec, _component(), current_tariff_link(), _date() (+26 more)

### Community 3 - "app.js"
Cohesion: 0.05
Nodes (111): addToComparison(), announceCopy(), applyMarketSchema(), buildMarketCallout(), buildSourceLookup(), buildSourceSection(), capitalize(), centsText() (+103 more)

### Community 4 - "rate-history.js"
Cohesion: 0.06
Nodes (67): applyRoute(), attachRevisions(), buildIndex(), buildLines(), buildSeries(), chartSpecFor(), checkEvents(), checkKind() (+59 more)

### Community 5 - "build_ontario_market.py"
Cohesion: 0.11
Nodes (35): assemble(), build(), Build, build_bins(), add(), _cents(), _check_hoep_days(), choose_window() (+27 more)

### Community 6 - "validation.py"
Cohesion: 0.33
Nodes (3): _validate_charge_value(), validate_tariff(), ValidationResult

### Community 7 - "archive_ontario_price.py"
Cohesion: 0.07
Nodes (44): api_get(), ApiResult, apply_lfda(), _by_month(), _check_days(), _check_hours(), _days(), describe_month() (+36 more)

### Community 8 - "epcor_energy_alberta.py"
Cohesion: 0.09
Nodes (31): parse_ders_page(), parse_sources(), _next_data_strings(), parse_enmax_page(), parse_rate_schedule(), parse_schedule_charges(), parse_sources(), parse_business_page() (+23 more)

### Community 9 - "NovaScotiaPowerScraper"
Cohesion: 0.05
Nodes (5): NovaScotiaPowerScraper, amounts(), numeric_line(), rider_row(), DocumentPage

### Community 10 - "parse_rpp_page"
Cohesion: 0.13
Nodes (14): _cents(), clear_oeb_cache(), _kwh_threshold(), _num(), OEBDataError, parse_bill_data(), _parse_rpp_date(), parse_rpp_page() (+6 more)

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
Cohesion: 0.16
Nodes (17): _add(), check_complete(), ClassSpec, _Context, cra_carbon_evidence(), _dec(), _dollars(), Edition (+9 more)

### Community 16 - "re"
Cohesion: 0.14
Nodes (20): _billing_demand_rules(), _Cell, _Column, discover_documents(), _flat(), _footer_date(), _html_fragments(), _iso() (+12 more)

### Community 17 - "CentraGasScraper"
Cohesion: 0.08
Nodes (6): CentraGasScraper, build(), headline_for(), _cents(), GasClassSpec, _quarterly_rate_end()

### Community 18 - "ATCOGasScraper"
Cohesion: 0.10
Nodes (19): _amount(), ATCOGasScraper, comp(), _class_key(), ClassSpec, Commodity, _date(), DeemedValue (+11 more)

### Community 19 - "EPCOROntarioGasScraper"
Cohesion: 0.08
Nodes (24): _cell_values(), _cents_to_dollars(), ClassSpec, _display(), EPCOROntarioGasScraper, comp(), find_rate_order_url(), _Line (+16 more)

### Community 20 - "fortisalberta.py"
Cohesion: 0.15
Nodes (25): _applicable(), _balancing_pool_rider(), _base_rider(), _charge(), _ClassSpec, _date(), _demand_rules(), _Document (+17 more)

### Community 21 - "fortisbc_electric.py"
Cohesion: 0.15
Nodes (35): _adopted_customer_charge(), _cents_to_dollars(), _component(), _customer_charge_component(), extract_schedule_pages(), _flatten(), _page_source(), _PageSource (+27 more)

### Community 22 - "build_alberta_market.py"
Cohesion: 0.13
Nodes (19): build(), get_summary(), check_hours(), csv_bytes(), expected_labels(), _load(), load_summary(), main() (+11 more)

### Community 23 - "nl_hydro.py"
Cohesion: 0.12
Nodes (24): _basic_components(), _billing_conditions(), _cents(), _clean(), _demand_components(), _diesel_energy(), _eligibility(), _energy_components() (+16 more)

### Community 24 - "FortisBCEnergyScraper"
Cohesion: 0.11
Nodes (7): AreaClassSpec, FortisBCEnergyScraper, comp(), comp(), comp(), comp(), comp()

### Community 25 - "NBPowerScraper"
Cohesion: 0.08
Nodes (10): _cents_total(), _clean(), _component(), _extract_total_from_merged_cell(), _money(), NBPowerScraper, _page_effective_date(), _section_rows() (+2 more)

### Community 26 - "_build_model"
Cohesion: 0.05
Nodes (30): _after_subsidy_level(), apply_tax_lines(), _band_limits(), _benchmark(), _bucket_stats(), _build_model(), cheapest_elective_rows(), closest_to_median() (+22 more)

### Community 27 - "re"
Cohesion: 0.05
Nodes (26): blank_overlap_indexes(), extract_handbook_pages(), group_schedules(), _heading(), _mb_flat(), _mb_schedule_effective(), _amounts(), _parse_date() (+18 more)

### Community 29 - "export_packages.py"
Cohesion: 0.07
Nodes (31): build_files(), entry(), build_package(), check_generation(), component_rows(), content_digest(), correction_documents(), _csv() (+23 more)

### Community 30 - "._try_live_scrape"
Cohesion: 0.05
Nodes (20): RateComponent, comp(), HydroQuebecScraper, domestic_supply_credit(), finish(), flex_components(), g9_common(), positive() (+12 more)

### Community 31 - "preserve_ieso_reports.py"
Cohesion: 0.12
Nodes (8): _atomic_write(), _descriptor(), main(), preserve(), RawReportSource, RawStore, _read_object(), _report_url()

### Community 32 - "check_db_history.py"
Cohesion: 0.14
Nodes (18): content_hash(), _blob(), _check_integrity(), _columns(), _connect_readonly(), _escape(), _file_sha256(), format_error() (+10 more)

### Community 33 - "el"
Cohesion: 0.13
Nodes (34): addYears(), button(), chartEvents(), chartWidth(), compareBlock(), csvCell(), downloadCsv(), el() (+26 more)

### Community 34 - "coverage_gate.py"
Cohesion: 0.09
Nodes (22): active_utilities(), _day(), document_update_dates(), _escape(), evaluate(), format_report(), format_summary(), freshness_exemption() (+14 more)

### Community 35 - "main"
Cohesion: 0.20
Nodes (7): main(), parse_args(), _read(), render_document(), serialize_hoep(), serialize_monthly(), write_outputs()

### Community 36 - "_prepare"
Cohesion: 0.06
Nodes (24): _after_subsidy_record(), _annual_band_groups(), _as_date(), _as_of(), block_period_entry(), _compiled(), component_exclusion(), _dates_text() (+16 more)

### Community 37 - "TariffRecord"
Cohesion: 0.06
Nodes (6): TariffRecord, AESOScraper, BCHydroScraper, TorontoHydroScraper, _match_key(), _pair_records()

### Community 38 - "market_pricing.py"
Cohesion: 0.15
Nodes (11): _as_date(), get_market_tariff_metadata(), get_monthly_average(), get_monthly_series(), get_observed_bin(), historical_market_price(), load_ontario_market_pricing(), load_shape_price() (+3 more)

### Community 39 - "math"
Cohesion: 0.07
Nodes (23): clock_labels(), _aeso_bin_moment(), archetype_fingerprint(), ArchetypeDataError, ArchetypeSet, _calendar(), key(), _easter() (+15 more)

### Community 40 - "_energy_tier_scale"
Cohesion: 0.18
Nodes (6): _block_windows(), _demand_tier_factor(), _demand_windows(), _energy_tier_scale(), _period_and_tier_checks(), _tier_windows()

### Community 41 - "EnergirScraper"
Cohesion: 0.13
Nodes (9): EnergirScraper, component(), component(), component(), _long(), _month(), _month_end(), _quarter_end() (+1 more)

### Community 42 - "Store"
Cohesion: 0.17
Nodes (3): Store, wait_for_admission(), check()

### Community 43 - "status"
Cohesion: 0.14
Nodes (15): existing_hook(), hook_bytes(), hook_command(), install(), is_owned(), main(), make_executable(), operation_in_progress() (+7 more)

### Community 44 - "resource_monitor.py"
Cohesion: 0.17
Nodes (11): _available_memory(), _cpu_counters(), _FileTime, _kernel32(), main(), _MemoryStatus, Policy, process_identity() (+3 more)

### Community 45 - ".fetch_page"
Cohesion: 0.06
Nodes (6): GrandForksScraper, MedicineHatScraper, NakaPowerScraper, NelsonHydroScraper, NewWestminsterScraper, PentictonScraper

### Community 46 - "build_demand_records"
Cohesion: 0.12
Nodes (26): _allowance_applies(), build_demand_records(), _class_title(), Classification, classify_classification(), _cls_title(), _condition(), connection_printed() (+18 more)

### Community 47 - ".parse_pages"
Cohesion: 0.15
Nodes (3): LibertyGasNBScraper, comp(), _month_end()

### Community 48 - "extract_effective_date"
Cohesion: 0.17
Nodes (6): schedule(), schedule(), add(), section(), SaskPowerScraper, extract_effective_date()

### Community 49 - "naka_power.py"
Cohesion: 0.12
Nodes (15): _base_components(), _between(), _communities(), find_rate_update_url(), find_schedule(), _iso(), parse_rate_update(), parse_schedule() (+7 more)

### Community 50 - "hashlib"
Cohesion: 0.11
Nodes (17): api_url(), origin_repository(), parse_remote(), repository_or_none(), RepositoryError, resolve_repository(), server_url(), _user_agent() (+9 more)

### Community 51 - "lethbridge.py"
Cohesion: 0.10
Nodes (14): _amount(), _component(), find_link(), _flat(), _iso(), LethbridgeScraper, parse_bylaw(), parse_price() (+6 more)

### Community 52 - "spark-gap.js"
Cohesion: 0.27
Nodes (18): chart(), copText(), customer(), detailsFor(), el(), lines(), link(), load() (+10 more)

### Community 55 - "red_deer.py"
Cohesion: 0.15
Nodes (10): build_records(), _flat(), _iso(), parse_delivery_page(), parse_rolr_page(), parse_schedule_a(), parse_schedule_d(), _quarter() (+2 more)

### Community 56 - "render"
Cohesion: 0.21
Nodes (28): buildMarketChooser(), buildModelChooser(), buildRegulatedChooser(), buildTariffChooser(), byId(), clearChart(), compare(), defaultLevel() (+20 more)

### Community 57 - "archetypes.js"
Cohesion: 0.23
Nodes (26): badge(), cell(), chart(), el(), electricCents(), fillFilters(), filtered(), formatDate() (+18 more)

### Community 58 - "io"
Cohesion: 0.20
Nodes (7): build(), cents(), check_no_loss(), _csv(), load_supplement(), main(), parse_args()

### Community 59 - "representative_models.py"
Cohesion: 0.06
Nodes (28): _archetype_set(), bands_for_demand(), _brief(), coverage_report(), _energy_estimate(), _estimate_info(), _estimate_method_text(), _fixed_variant_groups() (+20 more)

### Community 60 - "archetype_costs.py"
Cohesion: 0.05
Nodes (38): archetype_costs_problems(), _band(), _brief(), build_archetype_costs(), _check_demand_wording(), config_problems(), _days(), _digest() (+30 more)

### Community 61 - "main"
Cohesion: 0.14
Nodes (12): fingerprint(), input_fingerprints(), _json(), main(), _model_view(), _normalize(), observe_previous(), read_evidence_archive() (+4 more)

### Community 62 - "grand_forks.py"
Cohesion: 0.15
Nodes (8): amendment_effective(), amendment_pattern(), _iso(), newest_document_url(), newest_media_url(), parse_schedule(), _prices(), schedule_g()

### Community 63 - "_price"
Cohesion: 0.25
Nodes (5): _bounds_text(), _price(), _stored_volume_bounds(), volume_bound_problem(), _within()

### Community 64 - "across-canada.js"
Cohesion: 0.53
Nodes (8): context(), el(), load(), render(), renderChart(), row(), rowData(), subsidyNote()

### Community 65 - ".__init__"
Cohesion: 0.06
Nodes (3): ENMAXEnergyScraper, EPCORGasScraper, SaintJohnEnergyScraper

### Community 66 - "model_monitoring_issue.js"
Cohesion: 0.18
Nodes (12): collectContext(), freshnessRegion(), fs, managedRegion(), path, reportWorkflow(), runPython(), { spawnSync } (+4 more)

### Community 67 - "write_spark_gap"
Cohesion: 0.14
Nodes (13): format_coverage(), load_rates(), load_subsidies(), load_taxes(), load_usage_levels(), main(), _read_config(), write_models() (+5 more)

### Community 69 - "graphify_hook.py"
Cohesion: 0.10
Nodes (17): build(), callflow_sections(), changed_in_head(), check_no_local_paths(), commit_outputs(), community_labels(), digest(), directory_rules() (+9 more)

### Community 70 - "fetch_heating_oil.py"
Cohesion: 0.16
Nodes (9): download(), empty_document(), main(), merge(), parse(), refresh(), RevisionError, write() (+1 more)

### Community 74 - "oeb_tariff.py"
Cohesion: 0.11
Nodes (15): _approved_copies(), _cover_case_number(), _dedupe_classifications(), _iso(), parse_tariff_pages(), add_line(), extend_tail(), flush_allowance() (+7 more)

### Community 76 - "spark_gap.py"
Cohesion: 0.07
Nodes (39): _band(), _brief_utility(), build_spark_gap(), _cents_per_kwh(), _choices(), compare(), config_problems(), _date_ok() (+31 more)

### Community 80 - "._energy_entries"
Cohesion: 0.13
Nodes (8): _connection_optional(), _criteria_text(), _is_conditional_credit(), _is_regulatory_rider(), _split_criteria(), _split_seasonal(), validate_energy_charges(), connection_not_printed_note()

### Community 82 - "Any"
Cohesion: 0.09
Nodes (21): _block_period_problem(), block_periods_config(), bucket_of(), _clean(), _context(), fixed_charge_variant_rules(), peak_month_factor(), _percentage_entry_problem() (+13 more)

### Community 83 - "TariffCharge"
Cohesion: 0.11
Nodes (12): _add_footnote_credits(), _alternatives(), _component(), _connection_pair(), _connection_part(), _deinterleave_heading(), close_class(), _promote_interval_transmission() (+4 more)

### Community 84 - "market_quarterly.py"
Cohesion: 0.15
Nodes (10): build_document(), complete_quarters(), hour_weighted_mean(), _month(), _number(), quarter_months(), quarter_of(), QuarterlyError (+2 more)

### Community 85 - "model_monitoring.py"
Cohesion: 0.15
Nodes (13): _break_reasons(), _check_benchmark(), compare_models(), _cost_change(), _example_customer(), history_states(), _level_summary(), _median() (+5 more)

### Community 86 - "ManitobaHydroScraper"
Cohesion: 0.11
Nodes (9): _mb_assign_blocks(), _mb_assign_demand_blocks(), _mb_component(), _mb_effective(), _mb_lines(), _mb_number(), _mb_pairs(), _mb_section() (+1 more)

### Community 88 - "argparse"
Cohesion: 0.07
Nodes (21): diff_runs(), get_snapshots_for_run(), main(), print_diff_report(), build_revisions(), derive_provenance(), export_all(), export_archetype_costs() (+13 more)

### Community 89 - "run_scrape.py"
Cohesion: 0.06
Nodes (23): append_step_summary(), canonical_snapshot(), emit_github_notice(), format_github_notice(), format_summary_markdown(), init_db(), load_scraper(), main() (+15 more)

### Community 90 - "new_westminster.py"
Cohesion: 0.21
Nodes (9): _body(), find_bylaw_url(), _iso(), _one(), parse_schedule(), add(), comp(), rider_components() (+1 more)

### Community 91 - "model_monitoring.py"
Cohesion: 0.14
Nodes (12): _evidence(), freshness_report(), _held_until_monthly_price(), _monthly_occurrences(), _monthly_price_check(), next_scheduled(), _report_run(), scheduled_due() (+4 more)

### Community 92 - "rate_history.py"
Cohesion: 0.26
Nodes (6): _check_list(), _component_matches(), _full(), line_components(), record_selected(), series_problems()

### Community 93 - "build_models"
Cohesion: 0.08
Nodes (15): input_checks(), apply_usage_bounds(), _archetype_context(), _archetype_summary(), build_models(), compose_pairs(), interim_entry(), label_interim() (+7 more)

### Community 94 - "maritime_electric.py"
Cohesion: 0.12
Nodes (7): _expect_amounts(), _extract_pages(), MaritimeElectricScraper, component(), record(), _require(), _section()

### Community 97 - "parse_manual"
Cohesion: 0.22
Nodes (3): parse_manual(), record(), SummersideElectricScraper

### Community 98 - "aeso.py"
Cohesion: 0.16
Nodes (8): AESOVerificationError, metadata_document(), parse_metadata(), parse_pool_price_csv(), report_csv_url(), _today(), verify_recent_prices(), get_hours()

### Community 100 - "OntarioLDCScraper"
Cohesion: 0.08
Nodes (7): clean_zone(), oeb_distributor_for_registry(), OntarioLDCScraper, energy(), _slug(), _zone_default(), numbering_gap()

### Community 102 - "HookError"
Cohesion: 0.21
Nodes (6): graphify_env(), HookError, installed_version(), read_pin(), require_pinned(), run_graphify()

### Community 103 - "saint_john_energy.py"
Cohesion: 0.15
Nodes (11): _applicability(), _cents(), _Class, _class_blocks(), _energy_rows(), find_manual_url(), _iso(), manual_revision() (+3 more)

### Community 104 - "generation_receipt"
Cohesion: 0.33
Nodes (4): generation_receipt(), run_identity(), save_generation_receipt(), utc_now()

### Community 105 - "Gate"
Cohesion: 0.24
Nodes (3): Decision, Gate, no()

### Community 107 - "model_cost_quarterly"
Cohesion: 0.25
Nodes (5): manual_update_reviews(), model_cost_quarterly(), _quarter(), _quarter_end(), validate_history()

### Community 111 - "generate_market_pricing.py"
Cohesion: 0.06
Nodes (49): _actual_rates(), _best_versions(), build_document(), build_surface(), _cache_folder(), _cell(), _cell_number(), check_complete() (+41 more)

### Community 113 - "parse_html"
Cohesion: 0.11
Nodes (15): schedule_candidates(), _schedule_sections(), _blocks(), extract_brochure_columns(), find_brochure_url(), _flat(), _iso(), parse_energy_page() (+7 more)

### Community 116 - "class_loss_factors"
Cohesion: 0.40
Nodes (4): _energy_loss_factors(), class_loss_factors(), LossFactor, add_loss()

## Knowledge Gaps
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TariffRecord` connect `TariffRecord` to `BaseScraper`, `HeritageGasScraper`, `enmax_power.py`, `validation.py`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `parse_rpp_page`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `re`, `YukonEnergyScraper`, `._try_live_scrape`, `EnergirScraper`, `.fetch_page`, `build_demand_records`, `.parse_pages`, `extract_effective_date`, `naka_power.py`, `lethbridge.py`, `DocumentPage`, `SaskEnergyScraper`, `red_deer.py`, `grand_forks.py`, `.__init__`, `QulliqScraper`, `ATCOElectricScraper`, `ManitobaHydroScraper`, `FortisAlbertaScraper`, `ManitobaHydroScraper`, `run_scrape.py`, `new_westminster.py`, `maritime_electric.py`, `parse_manual`, `aeso.py`, `.scrape`, `OntarioLDCScraper`, `saint_john_energy.py`, `EPCOREnergyAlbertaScraper`, `parse_bylaw`, `parse_html`, `DirectEnergyRegulatedScraper`, `FortisBCElectricScraper`?**
  _High betweenness centrality (0.153) - this node is a cross-community bridge._
- **Are the 78 inferred relationships involving `TariffRecord` (e.g. with `canonical_snapshot()` and `main()`) actually correct?**
  _`TariffRecord` has 78 INFERRED edges - model-reasoned connections that need verification._
- **Should `BaseScraper` be split into smaller, more focused modules?**
  _Cohesion score 0.04887406171809842 - nodes in this community are weakly interconnected._
- **Why does `RateComponent` connect `._try_live_scrape` to `BaseScraper`, `HeritageGasScraper`, `enmax_power.py`, `validation.py`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `re`, `YukonEnergyScraper`, `TariffRecord`, `EnergirScraper`, `.fetch_page`, `build_demand_records`, `.parse_pages`, `extract_effective_date`, `naka_power.py`, `lethbridge.py`, `DocumentPage`, `SaskEnergyScraper`, `red_deer.py`, `grand_forks.py`, `.__init__`, `QulliqScraper`, `ATCOElectricScraper`, `ManitobaHydroScraper`, `FortisAlbertaScraper`, `._energy_entries`, `TariffCharge`, `ManitobaHydroScraper`, `new_westminster.py`, `maritime_electric.py`, `parse_manual`, `aeso.py`, `OntarioLDCScraper`, `saint_john_energy.py`, `EPCOREnergyAlbertaScraper`, `parse_bylaw`, `parse_html`, `DirectEnergyRegulatedScraper`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `RateComponent` (e.g. with `AESOScraper` and `ATCOElectricScraper`) actually correct?**
  _`RateComponent` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `enmax_power.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09803921568627451 - nodes in this community are weakly interconnected._
- **Why does `DocumentPage` connect `NovaScotiaPowerScraper` to `BaseScraper`, `enmax_power.py`, `epcor_energy_alberta.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `re`, `YukonEnergyScraper`, `._try_live_scrape`, `TariffRecord`, `.fetch_page`, `build_demand_records`, `extract_effective_date`, `naka_power.py`, `lethbridge.py`, `DocumentPage`, `red_deer.py`, `grand_forks.py`, `.__init__`, `ATCOElectricScraper`, `ManitobaHydroScraper`, `FortisAlbertaScraper`, `oeb_tariff.py`, `new_westminster.py`, `maritime_electric.py`, `parse_manual`, `saint_john_energy.py`, `EPCOREnergyAlbertaScraper`, `parse_bylaw`, `parse_html`, `FortisBCElectricScraper`, `extract_tariff_pages`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._