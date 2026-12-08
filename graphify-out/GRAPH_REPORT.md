# Graph Report - canada-utility-costs  (2026-12-08)

## Corpus Check
- 92 files · ~384,759 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .css 6, (none) 4)

## Summary
- 3661 nodes · 10785 edges · 121 communities (99 shown, 22 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 360 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `17b41426`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- BaseScraper
- DocumentPage
- io
- app.js
- rate-history.js
- build_ontario_market.py
- Path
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
- re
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
- _prepare
- json
- market_pricing.py
- archetype_profiles.py
- _energy_tier_scale
- EnergirScraper
- parse_tariff_pages
- extract_tariff_pages
- resource_monitor.py
- .fetch_page
- build_demand_records
- .parse_pages
- .price_fuel
- naka_power.py
- parse_manual
- lethbridge.py
- spark-gap.js
- DocumentPage
- SaskEnergyScraper
- _price
- render
- archetypes.js
- Any
- write_spark_gap
- archetype_costs.py
- main
- parse_rolr_page
- ArchetypeRun
- across-canada.js
- .__init__
- model_monitoring_issue.js
- BCHydroScraper
- _actual_rates
- graphify_hook.py
- os
- .fetch_rendered_page
- parse_hoep_averages
- QulliqScraper
- oeb_tariff.py
- spark_gap.py
- ._energy_entries
- HookError
- ATCOElectricScraper
- parse_bylaw
- market_quarterly.py
- semantic_models
- ManitobaHydroScraper
- _yearly_files
- argparse
- run_scrape.py
- parse_schedule
- model_monitoring.py
- rate_history.py
- .now_iso
- maritime_electric.py
- export_ontario_totals.py
- class_loss_factors
- TariffRecord
- DocumentPage
- workflow_checks
- OntarioLDCScraper
- ._apply_large_industrial
- _fixed_variant_groups
- holiday_dates
- _Fail
- _aeso_bin_moment
- find_text_near_label
- model_cost_quarterly
- EPCOREnergyAlbertaScraper
- generate_market_pricing.py
- ._log_response
- medicine_hat.py
- DirectEnergyRegulatedScraper
- archetype_costs_problems
- main
- export_views
- compare_models
- SiteApiSource
- _load_generator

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

## Communities (121 total, 22 thin omitted)

### Community 0 - "BaseScraper"
Cohesion: 0.04
Nodes (27): BaseScraper, _mb_lines(), _mb_section(), _iso(), parse_rates_page(), find_bylaw_url(), find_bylaw_url(), _Class (+19 more)

### Community 1 - "DocumentPage"
Cohesion: 0.18
Nodes (33): _adopted_customer_charge(), _cents_to_dollars(), _component(), _customer_charge_component(), _flatten(), _page_source(), _PageSource, _parse_commercial() (+25 more)

### Community 2 - "io"
Cohesion: 0.14
Nodes (9): extract_pdf_tables(), read_csv_rows(), main(), parse_args(), _read(), render_document(), serialize_hoep(), serialize_monthly() (+1 more)

### Community 3 - "app.js"
Cohesion: 0.06
Nodes (104): addToComparison(), announceCopy(), applyMarketSchema(), buildMarketCallout(), buildSourceLookup(), buildSourceSection(), capitalize(), centsText() (+96 more)

### Community 4 - "rate-history.js"
Cohesion: 0.06
Nodes (67): applyRoute(), attachRevisions(), buildIndex(), buildLines(), buildSeries(), chartSpecFor(), checkEvents(), checkKind() (+59 more)

### Community 5 - "build_ontario_market.py"
Cohesion: 0.09
Nodes (38): assemble(), build(), Build, build_bins(), add(), _cents(), _check_hoep_days(), choose_window() (+30 more)

### Community 6 - "Path"
Cohesion: 0.16
Nodes (12): changed_in_head(), commit_outputs(), digest(), directory_rules(), git(), hook_path(), is_within(), operation_in_progress() (+4 more)

### Community 7 - "archive_ontario_price.py"
Cohesion: 0.08
Nodes (41): ApiResult, apply_lfda(), _by_month(), _check_days(), _check_hours(), _days(), describe_month(), download_reports() (+33 more)

### Community 8 - "epcor_energy_alberta.py"
Cohesion: 0.09
Nodes (31): parse_ders_page(), parse_sources(), _next_data_strings(), parse_enmax_page(), parse_rate_schedule(), parse_schedule_charges(), parse_sources(), parse_business_page() (+23 more)

### Community 9 - "NovaScotiaPowerScraper"
Cohesion: 0.04
Nodes (7): NovaScotiaPowerScraper, tiers(), demand_component(), transformer_credit(), amounts(), numeric_line(), rider_row()

### Community 10 - "ontario_ldc.py"
Cohesion: 0.11
Nodes (15): _cents(), clean_zone(), _kwh_threshold(), _norm_class_name(), _num(), OEBDataError, parse_bill_data(), _parse_rpp_date() (+7 more)

### Community 11 - "epcor_distribution.py"
Cohesion: 0.09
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
Cohesion: 0.13
Nodes (21): _add(), blank_overlap_indexes(), check_complete(), ClassSpec, _Context, cra_carbon_evidence(), _dec(), _dollars() (+13 more)

### Community 16 - "re"
Cohesion: 0.13
Nodes (19): _billing_demand_rules(), _Cell, _Column, discover_documents(), _flat(), _footer_date(), _html_fragments(), _iso() (+11 more)

### Community 17 - "CentraGasScraper"
Cohesion: 0.07
Nodes (6): CentraGasScraper, build(), headline_for(), _cents(), GasClassSpec, _quarterly_rate_end()

### Community 18 - "ATCOGasScraper"
Cohesion: 0.08
Nodes (19): _amount(), ATCOGasScraper, comp(), _class_key(), ClassSpec, Commodity, _date(), DeemedValue (+11 more)

### Community 19 - "EPCOROntarioGasScraper"
Cohesion: 0.08
Nodes (24): _cell_values(), _cents_to_dollars(), ClassSpec, _display(), EPCOROntarioGasScraper, comp(), find_rate_order_url(), _Line (+16 more)

### Community 20 - "fortisalberta.py"
Cohesion: 0.11
Nodes (26): _applicable(), _balancing_pool_rider(), _base_rider(), _charge(), _ClassSpec, _date(), _demand_rules(), _Document (+18 more)

### Community 21 - "re"
Cohesion: 0.10
Nodes (33): _build_record(), _cells(), _class_pages(), _class_values(), _ClassSpec, _component(), _date(), extract_schedule_pages() (+25 more)

### Community 22 - "build_alberta_market.py"
Cohesion: 0.08
Nodes (27): AESOVerificationError, metadata_document(), parse_metadata(), parse_pool_price_csv(), report_csv_url(), _today(), verify_recent_prices(), build() (+19 more)

### Community 23 - "nl_hydro.py"
Cohesion: 0.10
Nodes (24): _basic_components(), _billing_conditions(), _cents(), _clean(), _demand_components(), _diesel_energy(), _eligibility(), _energy_components() (+16 more)

### Community 24 - "FortisBCEnergyScraper"
Cohesion: 0.10
Nodes (9): RateComponent, AreaClassSpec, FortisBCEnergyScraper, comp(), comp(), comp(), comp(), comp() (+1 more)

### Community 25 - "NBPowerScraper"
Cohesion: 0.06
Nodes (18): _cents_total(), _cents_triplet(), _clean(), _component(), _extract_total_from_merged_cell(), _money(), NBPowerScraper, _page_effective_date() (+10 more)

### Community 26 - "_build_model"
Cohesion: 0.05
Nodes (39): runs_in_band(), _after_subsidy_level(), apply_tax_lines(), _archetype_context(), _archetype_set(), _band_limits(), _benchmark(), _bucket_stats() (+31 more)

### Community 27 - "re"
Cohesion: 0.06
Nodes (21): current_tariff_link(), parse_schedule(), comp(), _prices(), schedule_g(), _mb_component(), _mb_flat(), _mb_number() (+13 more)

### Community 29 - "export_packages.py"
Cohesion: 0.07
Nodes (31): build_files(), entry(), build_package(), check_generation(), component_rows(), content_digest(), correction_documents(), _csv() (+23 more)

### Community 30 - "._try_live_scrape"
Cohesion: 0.06
Nodes (11): HydroQuebecScraper, domestic_supply_credit(), finish(), flex_components(), g9_common(), positive(), voltage_credits(), build() (+3 more)

### Community 31 - "preserve_ieso_reports.py"
Cohesion: 0.13
Nodes (8): _atomic_write(), _descriptor(), main(), preserve(), RawReportSource, RawStore, _read_object(), _report_url()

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
Cohesion: 0.06
Nodes (24): apply_usage_bounds(), _archetype_summary(), _brief(), build_models(), compose_pairs(), coverage_report(), interim_entry(), label_interim() (+16 more)

### Community 36 - "_prepare"
Cohesion: 0.06
Nodes (24): _after_subsidy_record(), _annual_band_groups(), _as_date(), _as_of(), block_period_entry(), _compiled(), component_exclusion(), _dates_text() (+16 more)

### Community 37 - "json"
Cohesion: 0.15
Nodes (9): archetype_fingerprint(), download(), empty_document(), main(), merge(), parse(), refresh(), RevisionError (+1 more)

### Community 38 - "market_pricing.py"
Cohesion: 0.15
Nodes (11): _as_date(), get_market_tariff_metadata(), get_monthly_average(), get_monthly_series(), get_observed_bin(), historical_market_price(), load_ontario_market_pricing(), load_shape_price() (+3 more)

### Community 39 - "archetype_profiles.py"
Cohesion: 0.15
Nodes (12): ArchetypeDataError, ArchetypeSet, _calendar(), key(), _load(), load_archetypes(), _number(), read_timestep() (+4 more)

### Community 40 - "_energy_tier_scale"
Cohesion: 0.18
Nodes (6): _block_windows(), _demand_tier_factor(), _demand_windows(), _energy_tier_scale(), _period_and_tier_checks(), _tier_windows()

### Community 41 - "EnergirScraper"
Cohesion: 0.11
Nodes (10): EnergirScraper, component(), component(), component(), _long(), _month(), _month_end(), _quarter_end() (+2 more)

### Community 42 - "parse_tariff_pages"
Cohesion: 0.17
Nodes (9): _deinterleave_heading(), parse_tariff_pages(), add_line(), close_class(), extend_tail(), flush_allowance(), start_class(), _split_footnotes() (+1 more)

### Community 44 - "resource_monitor.py"
Cohesion: 0.07
Nodes (18): api_get(), _available_memory(), _cpu_counters(), Decision, _FileTime, Gate, no(), _kernel32() (+10 more)

### Community 45 - ".fetch_page"
Cohesion: 0.05
Nodes (6): GrandForksScraper, _extract_pages(), MaritimeElectricScraper, _tier_from_label(), NewWestminsterScraper, PentictonScraper

### Community 46 - "build_demand_records"
Cohesion: 0.16
Nodes (12): build_demand_records(), classify_classification(), _demand_bounds(), exclusion_reason(), market_energy_component(), _name_bounds(), _norm_name(), _num() (+4 more)

### Community 47 - ".parse_pages"
Cohesion: 0.18
Nodes (3): LibertyGasNBScraper, comp(), _month_end()

### Community 48 - ".price_fuel"
Cohesion: 0.18
Nodes (9): _band(), _brief(), _days(), _fuel_out(), _loss_factor(), price_electricity(), price_gas(), Pricer (+1 more)

### Community 49 - "naka_power.py"
Cohesion: 0.10
Nodes (16): _base_components(), _between(), _communities(), find_rate_update_url(), find_schedule(), _iso(), NakaPowerScraper, parse_rate_update() (+8 more)

### Community 50 - "parse_manual"
Cohesion: 0.15
Nodes (11): _applicability(), _cents(), _Class, _class_blocks(), _energy_rows(), find_manual_url(), _iso(), manual_revision() (+3 more)

### Community 51 - "lethbridge.py"
Cohesion: 0.10
Nodes (14): _amount(), _component(), find_link(), _flat(), _iso(), LethbridgeScraper, parse_bylaw(), parse_price() (+6 more)

### Community 52 - "spark-gap.js"
Cohesion: 0.27
Nodes (18): chart(), copText(), customer(), detailsFor(), el(), lines(), link(), load() (+10 more)

### Community 54 - "SaskEnergyScraper"
Cohesion: 0.10
Nodes (5): _gcrr_end(), HeritageGasScraper, comp(), _month_end(), SaskEnergyScraper

### Community 55 - "_price"
Cohesion: 0.25
Nodes (5): _bounds_text(), _price(), _stored_volume_bounds(), volume_bound_problem(), _within()

### Community 56 - "render"
Cohesion: 0.21
Nodes (28): buildMarketChooser(), buildModelChooser(), buildRegulatedChooser(), buildTariffChooser(), byId(), clearChart(), compare(), defaultLevel() (+20 more)

### Community 57 - "archetypes.js"
Cohesion: 0.23
Nodes (26): badge(), cell(), chart(), el(), electricCents(), fillFilters(), filtered(), formatDate() (+18 more)

### Community 58 - "Any"
Cohesion: 0.07
Nodes (25): bands_for_demand(), _block_period_problem(), block_periods_config(), bucket_of(), _clean(), _context(), fixed_charge_variant_rules(), _kw() (+17 more)

### Community 59 - "write_spark_gap"
Cohesion: 0.12
Nodes (15): _fmt_money(), format_coverage(), format_models(), load_rates(), load_subsidies(), load_taxes(), load_usage_levels(), main() (+7 more)

### Community 60 - "archetype_costs.py"
Cohesion: 0.12
Nodes (19): build_archetype_costs(), config_problems(), _digest(), enbridge_heating_value(), format_summary(), _hour_ranges_problem(), hourly_fingerprint(), load_config() (+11 more)

### Community 61 - "main"
Cohesion: 0.15
Nodes (9): input_checks(), main(), manual_update_reviews(), read_evidence_archive(), read_json(), _replace_text(), save_cost_quarterly(), save_generation_receipt() (+1 more)

### Community 62 - "parse_rolr_page"
Cohesion: 0.15
Nodes (10): build_records(), _flat(), _iso(), parse_delivery_page(), parse_rolr_page(), parse_schedule_a(), parse_schedule_d(), _quarter() (+2 more)

### Community 63 - "ArchetypeRun"
Cohesion: 0.20
Nodes (4): _effective(), price_run(), simulation_links(), ArchetypeRun

### Community 64 - "across-canada.js"
Cohesion: 0.53
Nodes (8): context(), el(), load(), render(), renderChart(), row(), rowData(), subsidyNote()

### Community 65 - ".__init__"
Cohesion: 0.06
Nodes (3): ENMAXEnergyScraper, MedicineHatScraper, NelsonHydroScraper

### Community 66 - "model_monitoring_issue.js"
Cohesion: 0.18
Nodes (12): collectContext(), freshnessRegion(), fs, managedRegion(), path, reportWorkflow(), runPython(), { spawnSync } (+4 more)

### Community 67 - "BCHydroScraper"
Cohesion: 0.09
Nodes (6): BCHydroScraper, schedule(), schedule(), value(), add(), section()

### Community 68 - "_actual_rates"
Cohesion: 0.14
Nodes (14): _actual_rates(), _cell(), _cell_number(), _clean(), MarketDataError, _month_columns(), _number(), parse_ga_deferral() (+6 more)

### Community 69 - "graphify_hook.py"
Cohesion: 0.15
Nodes (13): existing_hook(), hook_bytes(), hook_command(), install(), is_owned(), main(), make_executable(), Repo (+5 more)

### Community 70 - "os"
Cohesion: 0.11
Nodes (15): api_url(), origin_repository(), parse_remote(), RepositoryError, resolve_repository(), server_url(), backup_path(), download() (+7 more)

### Community 72 - "parse_hoep_averages"
Cohesion: 0.50
Nodes (3): _find_text(), parse_hoep_averages(), _parse_xml()

### Community 74 - "oeb_tariff.py"
Cohesion: 0.07
Nodes (32): _add_footnote_credits(), _allowance_applies(), _alternatives(), _approved_copies(), _class_title(), Classification, _cls_title(), _component() (+24 more)

### Community 76 - "spark_gap.py"
Cohesion: 0.06
Nodes (41): _band(), _brief_utility(), build_spark_gap(), _cents_per_kwh(), _choices(), compare(), config_problems(), _date_ok() (+33 more)

### Community 80 - "._energy_entries"
Cohesion: 0.13
Nodes (8): _connection_optional(), _criteria_text(), _is_conditional_credit(), _is_regulatory_rider(), _split_criteria(), _split_seasonal(), validate_energy_charges(), connection_not_printed_note()

### Community 81 - "HookError"
Cohesion: 0.14
Nodes (10): build(), check_no_local_paths(), graph_summary(), graphify_env(), HookError, installed_version(), local_path_needles(), read_pin() (+2 more)

### Community 84 - "market_quarterly.py"
Cohesion: 0.15
Nodes (10): build_document(), complete_quarters(), hour_weighted_mean(), _month(), _number(), quarter_months(), quarter_of(), QuarterlyError (+2 more)

### Community 85 - "semantic_models"
Cohesion: 0.13
Nodes (13): _break_reasons(), _check_benchmark(), fingerprint(), generation_receipt(), input_fingerprints(), _json(), _model_view(), _normalize() (+5 more)

### Community 86 - "ManitobaHydroScraper"
Cohesion: 0.10
Nodes (6): ManitobaHydroScraper, _mb_assign_blocks(), _mb_assign_demand_blocks(), _mb_effective(), _mb_pairs(), _mb_stamp()

### Community 87 - "_yearly_files"
Cohesion: 0.17
Nodes (10): _best_versions(), _cache_folder(), load_hoep(), load_hoep_averages(), _parse_date(), parse_hoep_csv(), parse_listing(), ReportSource (+2 more)

### Community 88 - "argparse"
Cohesion: 0.07
Nodes (20): diff_runs(), get_snapshots_for_run(), main(), print_diff_report(), build_revisions(), export_all(), export_archetype_costs(), export_rate_history_revisions() (+12 more)

### Community 89 - "run_scrape.py"
Cohesion: 0.05
Nodes (27): derive_provenance(), append_step_summary(), canonical_snapshot(), emit_github_notice(), format_github_notice(), format_summary_markdown(), init_db(), load_scraper() (+19 more)

### Community 90 - "parse_schedule"
Cohesion: 0.24
Nodes (8): _body(), _iso(), _one(), parse_schedule(), add(), comp(), rider_components(), _riders()

### Community 91 - "model_monitoring.py"
Cohesion: 0.19
Nodes (8): _evidence(), freshness_report(), _monthly_occurrences(), _monthly_price_check(), next_scheduled(), _quarter_end(), _report_run(), scheduled_due()

### Community 92 - "rate_history.py"
Cohesion: 0.26
Nodes (6): _check_list(), _component_matches(), _full(), line_components(), record_selected(), series_problems()

### Community 94 - "maritime_electric.py"
Cohesion: 0.14
Nodes (8): amendment_effective(), amendment_pattern(), _iso(), newest_document_url(), newest_media_url(), _parse_date(), _schedule_date(), _schedule_sections()

### Community 95 - "export_ontario_totals.py"
Cohesion: 0.22
Nodes (7): build(), cents(), check_no_loss(), _csv(), load_supplement(), main(), parse_args()

### Community 96 - "class_loss_factors"
Cohesion: 0.40
Nodes (4): _energy_loss_factors(), class_loss_factors(), LossFactor, add_loss()

### Community 97 - "TariffRecord"
Cohesion: 0.07
Nodes (8): TariffRecord, AESOScraper, EPCORGasScraper, component(), record(), SaintJohnEnergyScraper, SummersideElectricScraper, TorontoHydroScraper

### Community 98 - "DocumentPage"
Cohesion: 0.10
Nodes (9): extract_schedule_pages(), FortisBCElectricScraper, _iso(), manual_effective(), parse_manual(), record(), DocumentPage, find_pdf_section() (+1 more)

### Community 99 - "workflow_checks"
Cohesion: 0.21
Nodes (7): _held_until_monthly_price(), record_refresh(), source_checks(), _successful_generation(), timestamp(), validate_history(), workflow_checks()

### Community 100 - "OntarioLDCScraper"
Cohesion: 0.10
Nodes (5): oeb_distributor_for_registry(), OntarioLDCScraper, energy(), _slug(), _zone_default()

### Community 101 - "._apply_large_industrial"
Cohesion: 0.44
Nodes (3): _expect_amounts(), _require(), _section()

### Community 103 - "holiday_dates"
Cohesion: 0.28
Nodes (4): clock_labels(), _easter(), holiday_date(), holiday_dates()

### Community 104 - "_Fail"
Cohesion: 0.19
Nodes (6): _check_demand_wording(), enmax_class(), _Fail, _norm(), toronto_class(), _wording()

### Community 105 - "_aeso_bin_moment"
Cohesion: 0.29
Nodes (5): _aeso_bin_moment(), hour_calendar(), _nth_sunday(), period_kwh(), _prevailing()

### Community 107 - "model_cost_quarterly"
Cohesion: 0.25
Nodes (6): _example_customer(), history_states(), _median(), model_cost_quarterly(), _quarter(), _quarter_values()

### Community 111 - "generate_market_pricing.py"
Cohesion: 0.15
Nodes (19): build_document(), build_surface(), check_complete(), check_ga_units(), check_hoep_unit(), check_years(), coverage(), cross_check_hoep() (+11 more)

### Community 113 - "medicine_hat.py"
Cohesion: 0.20
Nodes (9): _blocks(), extract_brochure_columns(), find_brochure_url(), _flat(), _iso(), parse_energy_page(), parse_rates(), _prices() (+1 more)

### Community 116 - "main"
Cohesion: 0.33
Nodes (4): http_get(), main(), parse_args(), write_document()

### Community 117 - "export_views"
Cohesion: 0.33
Nodes (3): callflow_sections(), community_labels(), export_views()

### Community 118 - "compare_models"
Cohesion: 0.50
Nodes (4): compare_models(), _cost_change(), _level_summary(), _pick()

## Knowledge Gaps
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TariffRecord` connect `TariffRecord` to `BaseScraper`, `DocumentPage`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `ontario_ldc.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `re`, `build_alberta_market.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `re`, `YukonEnergyScraper`, `._try_live_scrape`, `EnergirScraper`, `.fetch_page`, `build_demand_records`, `.parse_pages`, `naka_power.py`, `parse_manual`, `lethbridge.py`, `DocumentPage`, `SaskEnergyScraper`, `parse_rolr_page`, `.__init__`, `BCHydroScraper`, `.fetch_rendered_page`, `QulliqScraper`, `oeb_tariff.py`, `ATCOElectricScraper`, `parse_bylaw`, `ManitobaHydroScraper`, `run_scrape.py`, `parse_schedule`, `.now_iso`, `maritime_electric.py`, `DocumentPage`, `OntarioLDCScraper`, `._apply_large_industrial`, `EPCOREnergyAlbertaScraper`, `medicine_hat.py`, `DirectEnergyRegulatedScraper`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **Are the 77 inferred relationships involving `TariffRecord` (e.g. with `canonical_snapshot()` and `main()`) actually correct?**
  _`TariffRecord` has 77 INFERRED edges - model-reasoned connections that need verification._
- **Should `BaseScraper` be split into smaller, more focused modules?**
  _Cohesion score 0.04329962073324905 - nodes in this community are weakly interconnected._
- **Why does `RateComponent` connect `FortisBCEnergyScraper` to `BaseScraper`, `DocumentPage`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `ontario_ldc.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `re`, `build_alberta_market.py`, `nl_hydro.py`, `NBPowerScraper`, `re`, `YukonEnergyScraper`, `._try_live_scrape`, `EnergirScraper`, `.fetch_page`, `build_demand_records`, `.parse_pages`, `naka_power.py`, `parse_manual`, `lethbridge.py`, `DocumentPage`, `SaskEnergyScraper`, `parse_rolr_page`, `.__init__`, `BCHydroScraper`, `.fetch_rendered_page`, `QulliqScraper`, `oeb_tariff.py`, `._energy_entries`, `ATCOElectricScraper`, `parse_bylaw`, `ManitobaHydroScraper`, `run_scrape.py`, `parse_schedule`, `.now_iso`, `maritime_electric.py`, `TariffRecord`, `DocumentPage`, `OntarioLDCScraper`, `._apply_large_industrial`, `EPCOREnergyAlbertaScraper`, `medicine_hat.py`, `DirectEnergyRegulatedScraper`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `RateComponent` (e.g. with `AESOScraper` and `ATCOElectricScraper`) actually correct?**
  _`RateComponent` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `io` be split into smaller, more focused modules?**
  _Cohesion score 0.13970588235294118 - nodes in this community are weakly interconnected._
- **Why does `DocumentPage` connect `DocumentPage` to `BaseScraper`, `DocumentPage`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `re`, `nl_hydro.py`, `re`, `YukonEnergyScraper`, `._try_live_scrape`, `parse_tariff_pages`, `extract_tariff_pages`, `.fetch_page`, `naka_power.py`, `parse_manual`, `lethbridge.py`, `DocumentPage`, `parse_rolr_page`, `.__init__`, `BCHydroScraper`, `oeb_tariff.py`, `ATCOElectricScraper`, `parse_bylaw`, `ManitobaHydroScraper`, `parse_schedule`, `.now_iso`, `maritime_electric.py`, `EPCOREnergyAlbertaScraper`, `medicine_hat.py`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._