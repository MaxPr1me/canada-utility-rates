# Graph Report - canada-utility-costs  (2026-12-09)

## Corpus Check
- 101 files · ~418,699 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .css 6, (none) 4)

## Summary
- 3800 nodes · 11305 edges · 124 communities (94 shown, 30 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 382 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `78f12856`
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
- nelson_hydro.py
- phrase
- export_packages.py
- i18n.js
- preserve_ieso_reports.py
- check_db_history.py
- priceChart
- coverage_gate.py
- argparse
- Any
- .mark_fallback
- market_pricing.py
- math
- _energy_tier_scale
- EnergirScraper
- Store
- status
- resource_monitor.py
- extract_pdf_pages
- build_demand_records
- .parse_pages
- RateComponent
- naka_power.py
- hashlib
- lethbridge.py
- spark-gap.js
- SaskEnergyScraper
- re
- render
- archetypes.js
- io
- representative_models.py
- archetype_costs.py
- main
- grand_forks.py
- _after_subsidy_record
- across-canada.js
- ATCOElectricScraper
- model_monitoring_issue.js
- write_spark_gap
- QulliqScraper
- graphify_hook.py
- fetch_heating_oil.py
- FortisAlbertaScraper
- oeb_tariff.py
- spark_gap.py
- DocumentPage
- market_quarterly.py
- ManitobaHydroScraper
- .__init__
- parse_tariff_pages
- run_scrape.py
- new_westminster.py
- YukonEnergyScraper
- rate_history.py
- model_monitoring.py
- MaritimeElectricScraper
- red_deer.py
- workflow_checks
- aeso.py
- HookError
- french.py
- OntarioLDCScraper
- ManitobaHydroScraper
- parse_manual
- Gate
- ontario_ldc.py
- ENMAXEnergyScraper
- EPCOREnergyAlbertaScraper
- _method_text
- _energy_estimate
- generate_market_pricing.py
- _strings
- parse_html
- EPCORGasScraper
- ._parse_residential_tariffs
- ._energy_entries
- extract_tariff_pages
- ._log_response
- render_document
- _fixed_variant_groups
- verify_tariff_values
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

## Communities (124 total, 30 thin omitted)

### Community 0 - "BaseScraper"
Cohesion: 0.06
Nodes (14): BaseScraper, _schedule_sections(), find_bylaw_url(), _Class, find_bylaw_url(), find_manual_url(), detect_js_rendered(), extract_pdf_text() (+6 more)

### Community 1 - "HeritageGasScraper"
Cohesion: 0.19
Nodes (4): _gcrr_end(), HeritageGasScraper, comp(), _month_end()

### Community 2 - "enmax_power.py"
Cohesion: 0.10
Nodes (33): _build_record(), _cells(), _class_pages(), _class_values(), _ClassSpec, _component(), _date(), extract_schedule_pages() (+25 more)

### Community 3 - "app.js"
Cohesion: 0.05
Nodes (124): addToComparison(), announceCopy(), applyBranding(), applyMarketSchema(), applySiteConfig(), binRangeText(), buildMarketCallout(), buildSourceLookup() (+116 more)

### Community 4 - "rate-history.js"
Cohesion: 0.07
Nodes (55): applyRoute(), attachRevisions(), buildIndex(), buildLines(), buildSeries(), chargeName(), checkEvents(), checkKind() (+47 more)

### Community 5 - "build_ontario_market.py"
Cohesion: 0.09
Nodes (39): assemble(), build(), Build, build_bins(), add(), _cents(), _check_hoep_days(), choose_window() (+31 more)

### Community 6 - "validation.py"
Cohesion: 0.33
Nodes (3): _validate_charge_value(), validate_tariff(), ValidationResult

### Community 7 - "archive_ontario_price.py"
Cohesion: 0.07
Nodes (44): api_get(), ApiResult, apply_lfda(), _by_month(), _check_days(), _check_hours(), _days(), describe_month() (+36 more)

### Community 8 - "epcor_energy_alberta.py"
Cohesion: 0.08
Nodes (32): parse_ders_page(), parse_sources(), _next_data_strings(), parse_enmax_page(), parse_rate_schedule(), parse_schedule_charges(), parse_sources(), parse_business_page() (+24 more)

### Community 9 - "NovaScotiaPowerScraper"
Cohesion: 0.04
Nodes (3): TariffRecord, AESOScraper, NovaScotiaPowerScraper

### Community 10 - "parse_rpp_page"
Cohesion: 0.13
Nodes (14): _cents(), clear_oeb_cache(), _kwh_threshold(), _num(), OEBDataError, parse_bill_data(), _parse_rpp_date(), parse_rpp_page() (+6 more)

### Community 11 - "epcor_distribution.py"
Cohesion: 0.09
Nodes (33): _billing_demand(), _build_record(), _Cell, _check_eligibility(), _ClassSpec, _decimal(), discover_editions(), Edition (+25 more)

### Community 12 - "isNum"
Cohesion: 0.10
Nodes (57): addDays(), andList(), barTitle(), baseline(), changeCell(), changeText(), chartSvg(), clean() (+49 more)

### Community 13 - "ntpc.py"
Cohesion: 0.10
Nodes (31): _base_components(), _Block, build_interruptible_record(), build_records(), _content(), _dollars_per_kwh(), _flat(), _Interruptible (+23 more)

### Community 14 - "models.js"
Cohesion: 0.10
Nodes (84): andList(), benchmarkUsable(), buildingName(), buildingsDetails(), byId(), cell(), cents(), changeText() (+76 more)

### Community 15 - "EnbridgeGasScraper"
Cohesion: 0.14
Nodes (19): _add(), check_complete(), ClassSpec, _Context, cra_carbon_evidence(), _dec(), _dollars(), Edition (+11 more)

### Community 16 - "re"
Cohesion: 0.15
Nodes (18): _billing_demand_rules(), _Cell, _Column, discover_documents(), _flat(), _footer_date(), _html_fragments(), _iso() (+10 more)

### Community 17 - "CentraGasScraper"
Cohesion: 0.07
Nodes (6): CentraGasScraper, build(), headline_for(), _cents(), GasClassSpec, _quarterly_rate_end()

### Community 18 - "ATCOGasScraper"
Cohesion: 0.09
Nodes (19): _amount(), ATCOGasScraper, comp(), _class_key(), ClassSpec, Commodity, _date(), DeemedValue (+11 more)

### Community 19 - "EPCOROntarioGasScraper"
Cohesion: 0.08
Nodes (24): _cell_values(), _cents_to_dollars(), ClassSpec, _display(), EPCOROntarioGasScraper, comp(), find_rate_order_url(), _Line (+16 more)

### Community 20 - "fortisalberta.py"
Cohesion: 0.15
Nodes (25): _applicable(), _balancing_pool_rider(), _base_rider(), _charge(), _ClassSpec, _date(), _demand_rules(), _Document (+17 more)

### Community 21 - "fortisbc_electric.py"
Cohesion: 0.17
Nodes (33): _adopted_customer_charge(), _cents_to_dollars(), _component(), _customer_charge_component(), _flatten(), _page_source(), _PageSource, _parse_commercial() (+25 more)

### Community 22 - "build_alberta_market.py"
Cohesion: 0.13
Nodes (18): build(), get_summary(), check_hours(), expected_labels(), _load(), load_summary(), main(), MarketDataError (+10 more)

### Community 23 - "nl_hydro.py"
Cohesion: 0.11
Nodes (24): _basic_components(), _billing_conditions(), _cents(), _clean(), _demand_components(), _diesel_energy(), _eligibility(), _energy_components() (+16 more)

### Community 24 - "FortisBCEnergyScraper"
Cohesion: 0.11
Nodes (7): AreaClassSpec, FortisBCEnergyScraper, comp(), comp(), comp(), comp(), comp()

### Community 25 - "NBPowerScraper"
Cohesion: 0.05
Nodes (21): _cents_total(), _cents_triplet(), _clean(), _component(), _extract_total_from_merged_cell(), _money(), NBPowerScraper, _page_effective_date() (+13 more)

### Community 26 - "_build_model"
Cohesion: 0.06
Nodes (28): _after_subsidy_level(), apply_tax_lines(), _band_limits(), _benchmark(), _bucket_stats(), _build_model(), cheapest_elective_rows(), closest_to_median() (+20 more)

### Community 27 - "nelson_hydro.py"
Cohesion: 0.23
Nodes (6): _iso(), parse_rates(), comp(), parse_rates_page(), _schedule(), _schedule_years()

### Community 28 - "phrase"
Cohesion: 0.16
Nodes (25): chartSpecFor(), classLabel(), colon(), compareColour(), compareViews(), describeChange(), eventsBlock(), fold() (+17 more)

### Community 29 - "export_packages.py"
Cohesion: 0.07
Nodes (31): build_files(), entry(), build_package(), check_generation(), component_rows(), content_digest(), correction_documents(), _csv() (+23 more)

### Community 30 - "i18n.js"
Cohesion: 0.17
Nodes (16): addFrench(), applyStatic(), dataText(), dayNumber(), fill(), formatDay(), formatMonth(), frenchSpacing() (+8 more)

### Community 31 - "preserve_ieso_reports.py"
Cohesion: 0.13
Nodes (8): _atomic_write(), _descriptor(), main(), preserve(), RawReportSource, RawStore, _read_object(), _report_url()

### Community 32 - "check_db_history.py"
Cohesion: 0.14
Nodes (18): content_hash(), _blob(), _check_integrity(), _columns(), _connect_readonly(), _escape(), _file_sha256(), format_error() (+10 more)

### Community 33 - "priceChart"
Cohesion: 0.18
Nodes (18): addYears(), chartEvents(), chartWidth(), csvCell(), downloadCsv(), explainPrice(), headingNodes(), localToday() (+10 more)

### Community 34 - "coverage_gate.py"
Cohesion: 0.09
Nodes (22): active_utilities(), _day(), document_update_dates(), _escape(), evaluate(), format_report(), format_summary(), freshness_exemption() (+14 more)

### Community 35 - "argparse"
Cohesion: 0.07
Nodes (21): diff_runs(), get_snapshots_for_run(), main(), print_diff_report(), build_revisions(), derive_provenance(), export_all(), export_archetype_costs() (+13 more)

### Community 36 - "Any"
Cohesion: 0.06
Nodes (29): _after_subsidy_record(), _annual_band_groups(), _as_date(), _as_of(), bucket_of(), _clean(), component_exclusion(), _context() (+21 more)

### Community 37 - ".mark_fallback"
Cohesion: 0.06
Nodes (11): HydroQuebecScraper, domestic_supply_credit(), finish(), flex_components(), g9_common(), positive(), voltage_credits(), build() (+3 more)

### Community 38 - "market_pricing.py"
Cohesion: 0.15
Nodes (11): _as_date(), get_market_tariff_metadata(), get_monthly_average(), get_monthly_series(), get_observed_bin(), historical_market_price(), load_ontario_market_pricing(), load_shape_price() (+3 more)

### Community 39 - "math"
Cohesion: 0.07
Nodes (23): clock_labels(), _aeso_bin_moment(), archetype_fingerprint(), ArchetypeDataError, ArchetypeSet, _calendar(), key(), _easter() (+15 more)

### Community 40 - "_energy_tier_scale"
Cohesion: 0.14
Nodes (8): _block_windows(), _demand_tier_factor(), _demand_windows(), _energy_tier_scale(), _note_body(), _period_and_tier_checks(), reference_customer_match(), _tier_windows()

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

### Community 45 - "extract_pdf_pages"
Cohesion: 0.04
Nodes (10): GrandForksScraper, LethbridgeScraper, _extract_pages(), NakaPowerScraper, NelsonHydroScraper, NewWestminsterScraper, NTPCScraper, PentictonScraper (+2 more)

### Community 46 - "build_demand_records"
Cohesion: 0.20
Nodes (12): _allowance_applies(), build_demand_records(), classify_classification(), _demand_bounds(), exclusion_reason(), market_energy_component(), _name_bounds(), _norm_name() (+4 more)

### Community 47 - ".parse_pages"
Cohesion: 0.18
Nodes (3): LibertyGasNBScraper, comp(), _month_end()

### Community 48 - "RateComponent"
Cohesion: 0.07
Nodes (13): RateComponent, BCHydroScraper, schedule(), schedule(), value(), add(), section(), tiers() (+5 more)

### Community 49 - "naka_power.py"
Cohesion: 0.12
Nodes (15): _base_components(), _between(), _communities(), find_rate_update_url(), find_schedule(), _iso(), parse_rate_update(), parse_schedule() (+7 more)

### Community 50 - "hashlib"
Cohesion: 0.10
Nodes (17): api_url(), origin_repository(), parse_remote(), repository_or_none(), RepositoryError, resolve_repository(), server_url(), _user_agent() (+9 more)

### Community 51 - "lethbridge.py"
Cohesion: 0.12
Nodes (12): _amount(), _component(), find_link(), _flat(), _iso(), parse_bylaw(), parse_price(), parse_rate_table() (+4 more)

### Community 52 - "spark-gap.js"
Cohesion: 0.21
Nodes (28): chart(), copText(), customer(), customerName(), dataItems(), dataNode(), detailsFor(), el() (+20 more)

### Community 55 - "re"
Cohesion: 0.04
Nodes (32): blank_overlap_indexes(), extract_handbook_pages(), current_tariff_link(), _amounts(), _parse_date(), _schedule_date(), _tier_from_label(), _pair() (+24 more)

### Community 56 - "render"
Cohesion: 0.16
Nodes (41): buildMarketChooser(), buildModelChooser(), buildRegulatedChooser(), buildTariffChooser(), button(), byId(), chooseModel(), clearChart() (+33 more)

### Community 57 - "archetypes.js"
Cohesion: 0.17
Nodes (37): badge(), buildingName(), cell(), chart(), chartLabel(), codeLabel(), compose(), dataElement() (+29 more)

### Community 58 - "io"
Cohesion: 0.11
Nodes (14): rate_table_words(), extract_pdf_tables(), read_csv_rows(), csv_bytes(), load_hoep_csv(), serialize_hoep(), serialize_monthly(), build() (+6 more)

### Community 59 - "representative_models.py"
Cohesion: 0.05
Nodes (42): apply_usage_bounds(), _archetype_context(), _archetype_summary(), bands_for_demand(), _block_period_problem(), block_periods_config(), _brief(), build_models() (+34 more)

### Community 60 - "archetype_costs.py"
Cohesion: 0.06
Nodes (36): archetype_costs_problems(), _band(), _brief(), build_archetype_costs(), _check_demand_wording(), config_problems(), _digest(), _effective() (+28 more)

### Community 61 - "main"
Cohesion: 0.10
Nodes (20): _check_benchmark(), fingerprint(), generation_receipt(), input_checks(), _json(), main(), _median(), _normalize() (+12 more)

### Community 62 - "grand_forks.py"
Cohesion: 0.14
Nodes (9): amendment_effective(), amendment_pattern(), _iso(), newest_document_url(), newest_media_url(), parse_schedule(), comp(), _prices() (+1 more)

### Community 63 - "_after_subsidy_record"
Cohesion: 0.11
Nodes (11): block_period_entry(), _bounds_text(), _fullmatch(), _group_skips(), percentage_entries_for(), _price(), _record_selected(), _stored_volume_bounds() (+3 more)

### Community 64 - "across-canada.js"
Cohesion: 0.33
Nodes (15): context(), dataEl(), dataItems(), dataNode(), el(), fill(), joinWith(), load() (+7 more)

### Community 66 - "model_monitoring_issue.js"
Cohesion: 0.18
Nodes (12): collectContext(), freshnessRegion(), fs, managedRegion(), path, reportWorkflow(), runPython(), { spawnSync } (+4 more)

### Community 67 - "write_spark_gap"
Cohesion: 0.16
Nodes (13): _fmt_money(), format_coverage(), format_models(), load_crosswalk(), load_rates(), load_taxes(), load_usage_levels(), main() (+5 more)

### Community 69 - "graphify_hook.py"
Cohesion: 0.10
Nodes (17): build(), callflow_sections(), changed_in_head(), check_no_local_paths(), commit_outputs(), community_labels(), digest(), directory_rules() (+9 more)

### Community 70 - "fetch_heating_oil.py"
Cohesion: 0.18
Nodes (8): download(), empty_document(), main(), merge(), parse(), refresh(), RevisionError, write()

### Community 74 - "oeb_tariff.py"
Cohesion: 0.10
Nodes (25): _add_footnote_credits(), _alternatives(), _class_title(), Classification, _cls_title(), _component(), _condition(), _connection_pair() (+17 more)

### Community 76 - "spark_gap.py"
Cohesion: 0.07
Nodes (40): _band(), _brief_utility(), build_spark_gap(), _cents_per_kwh(), _choices(), compare(), config_problems(), _date_ok() (+32 more)

### Community 82 - "DocumentPage"
Cohesion: 0.09
Nodes (5): extract_schedule_pages(), FortisBCElectricScraper, NewfoundlandPowerScraper, add(), DocumentPage

### Community 84 - "market_quarterly.py"
Cohesion: 0.15
Nodes (10): build_document(), complete_quarters(), hour_weighted_mean(), _month(), _number(), quarter_months(), quarter_of(), QuarterlyError (+2 more)

### Community 86 - "ManitobaHydroScraper"
Cohesion: 0.11
Nodes (11): _mb_assign_blocks(), _mb_assign_demand_blocks(), _mb_component(), _mb_effective(), _mb_flat(), _mb_lines(), _mb_number(), _mb_pairs() (+3 more)

### Community 87 - ".__init__"
Cohesion: 0.06
Nodes (5): DirectEnergyRegulatedScraper, extract_brochure_columns(), MedicineHatScraper, SaintJohnEnergyScraper, TorontoHydroScraper

### Community 88 - "parse_tariff_pages"
Cohesion: 0.09
Nodes (17): _approved_copies(), _cover_case_number(), _dedupe_classifications(), _iso(), numbering_gap(), parse_tariff_pages(), add_line(), extend_tail() (+9 more)

### Community 89 - "run_scrape.py"
Cohesion: 0.06
Nodes (23): append_step_summary(), canonical_snapshot(), emit_github_notice(), format_github_notice(), format_summary_markdown(), init_db(), load_scraper(), main() (+15 more)

### Community 90 - "new_westminster.py"
Cohesion: 0.21
Nodes (9): _body(), find_bylaw_url(), _iso(), _one(), parse_schedule(), add(), comp(), rider_components() (+1 more)

### Community 92 - "rate_history.py"
Cohesion: 0.26
Nodes (6): _check_list(), _component_matches(), _full(), line_components(), record_selected(), series_problems()

### Community 93 - "model_monitoring.py"
Cohesion: 0.12
Nodes (16): _break_reasons(), customer(), compare_models(), _cost_change(), _example_customer(), history_states(), input_fingerprints(), _level_summary() (+8 more)

### Community 94 - "MaritimeElectricScraper"
Cohesion: 0.19
Nodes (6): _expect_amounts(), MaritimeElectricScraper, component(), record(), _require(), _section()

### Community 95 - "red_deer.py"
Cohesion: 0.15
Nodes (10): build_records(), _flat(), _iso(), parse_delivery_page(), parse_rolr_page(), parse_schedule_a(), parse_schedule_d(), _quarter() (+2 more)

### Community 96 - "workflow_checks"
Cohesion: 0.14
Nodes (12): _evidence(), freshness_report(), _held_until_monthly_price(), _monthly_occurrences(), _monthly_price_check(), next_scheduled(), _report_run(), scheduled_due() (+4 more)

### Community 97 - "aeso.py"
Cohesion: 0.18
Nodes (8): AESOVerificationError, metadata_document(), parse_metadata(), parse_pool_price_csv(), report_csv_url(), _today(), verify_recent_prices(), get_hours()

### Community 98 - "HookError"
Cohesion: 0.21
Nodes (6): graphify_env(), HookError, installed_version(), read_pin(), require_pinned(), run_graphify()

### Community 99 - "french.py"
Cohesion: 0.20
Nodes (5): and_list(), day(), money(), number(), percent()

### Community 100 - "OntarioLDCScraper"
Cohesion: 0.08
Nodes (6): clean_zone(), oeb_distributor_for_registry(), OntarioLDCScraper, energy(), _slug(), _zone_default()

### Community 102 - "parse_manual"
Cohesion: 0.22
Nodes (3): parse_manual(), record(), SummersideElectricScraper

### Community 103 - "Gate"
Cohesion: 0.24
Nodes (3): Decision, Gate, no()

### Community 104 - "ontario_ldc.py"
Cohesion: 0.24
Nodes (4): _criteria_text(), _norm_class_name(), select_energy_classification(), _split_criteria()

### Community 107 - "_method_text"
Cohesion: 0.29
Nodes (4): _estimate_method_text(), _method_text(), _rates_text(), _territorial_method_parts()

### Community 108 - "_energy_estimate"
Cohesion: 0.29
Nodes (4): _archetype_set(), _energy_estimate(), _estimate_info(), _no_estimate()

### Community 111 - "generate_market_pricing.py"
Cohesion: 0.06
Nodes (50): _actual_rates(), _best_versions(), build_document(), build_surface(), _cache_folder(), _cell(), _cell_number(), check_complete() (+42 more)

### Community 113 - "parse_html"
Cohesion: 0.21
Nodes (9): _days(), _blocks(), find_brochure_url(), _flat(), _iso(), parse_energy_page(), parse_rates(), _prices() (+1 more)

### Community 115 - "._parse_residential_tariffs"
Cohesion: 0.47
Nodes (3): amounts(), numeric_line(), rider_row()

### Community 116 - "._energy_entries"
Cohesion: 0.12
Nodes (10): _connection_optional(), _energy_loss_factors(), _is_conditional_credit(), _is_regulatory_rider(), _split_seasonal(), validate_energy_charges(), class_loss_factors(), connection_not_printed_note() (+2 more)

## Knowledge Gaps
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TariffRecord` connect `NovaScotiaPowerScraper` to `BaseScraper`, `HeritageGasScraper`, `enmax_power.py`, `validation.py`, `epcor_energy_alberta.py`, `parse_rpp_page`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `nelson_hydro.py`, `.mark_fallback`, `EnergirScraper`, `extract_pdf_pages`, `build_demand_records`, `.parse_pages`, `RateComponent`, `naka_power.py`, `lethbridge.py`, `SaskEnergyScraper`, `re`, `grand_forks.py`, `ATCOElectricScraper`, `QulliqScraper`, `FortisAlbertaScraper`, `oeb_tariff.py`, `DocumentPage`, `ManitobaHydroScraper`, `.__init__`, `run_scrape.py`, `new_westminster.py`, `YukonEnergyScraper`, `MaritimeElectricScraper`, `red_deer.py`, `aeso.py`, `OntarioLDCScraper`, `ManitobaHydroScraper`, `parse_manual`, `ontario_ldc.py`, `ENMAXEnergyScraper`, `EPCOREnergyAlbertaScraper`, `parse_html`, `EPCORGasScraper`, `._parse_residential_tariffs`?**
  _High betweenness centrality (0.182) - this node is a cross-community bridge._
- **Are the 78 inferred relationships involving `TariffRecord` (e.g. with `canonical_snapshot()` and `main()`) actually correct?**
  _`TariffRecord` has 78 INFERRED edges - model-reasoned connections that need verification._
- **Should `BaseScraper` be split into smaller, more focused modules?**
  _Cohesion score 0.06196213425129088 - nodes in this community are weakly interconnected._
- **Why does `RateComponent` connect `RateComponent` to `BaseScraper`, `HeritageGasScraper`, `enmax_power.py`, `validation.py`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `nelson_hydro.py`, `.mark_fallback`, `EnergirScraper`, `extract_pdf_pages`, `build_demand_records`, `.parse_pages`, `naka_power.py`, `lethbridge.py`, `SaskEnergyScraper`, `re`, `grand_forks.py`, `ATCOElectricScraper`, `QulliqScraper`, `FortisAlbertaScraper`, `oeb_tariff.py`, `DocumentPage`, `ManitobaHydroScraper`, `.__init__`, `new_westminster.py`, `YukonEnergyScraper`, `MaritimeElectricScraper`, `red_deer.py`, `aeso.py`, `OntarioLDCScraper`, `ManitobaHydroScraper`, `parse_manual`, `ontario_ldc.py`, `ENMAXEnergyScraper`, `EPCOREnergyAlbertaScraper`, `parse_html`, `EPCORGasScraper`, `._parse_residential_tariffs`, `._energy_entries`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `RateComponent` (e.g. with `AESOScraper` and `ATCOElectricScraper`) actually correct?**
  _`RateComponent` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `enmax_power.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10459183673469388 - nodes in this community are weakly interconnected._
- **Why does `DocumentPage` connect `DocumentPage` to `BaseScraper`, `enmax_power.py`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `NBPowerScraper`, `nelson_hydro.py`, `.mark_fallback`, `extract_pdf_pages`, `RateComponent`, `naka_power.py`, `lethbridge.py`, `re`, `grand_forks.py`, `ATCOElectricScraper`, `FortisAlbertaScraper`, `oeb_tariff.py`, `ManitobaHydroScraper`, `.__init__`, `parse_tariff_pages`, `new_westminster.py`, `YukonEnergyScraper`, `MaritimeElectricScraper`, `red_deer.py`, `ManitobaHydroScraper`, `parse_manual`, `ENMAXEnergyScraper`, `EPCOREnergyAlbertaScraper`, `parse_html`, `._parse_residential_tariffs`, `extract_tariff_pages`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._