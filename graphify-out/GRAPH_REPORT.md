# Graph Report - canada-utility-costs  (2026-12-09)

## Corpus Check
- 101 files · ~432,752 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .css 6, (none) 4)

## Summary
- 3879 nodes · 11563 edges · 125 communities (109 shown, 16 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 386 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `78dd9231`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- re
- Any
- enmax_power.py
- app.js
- rate-history.js
- build_ontario_market.py
- validation.py
- archive_ontario_price.py
- epcor_energy_alberta.py
- .price_fuel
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
- el
- coverage_gate.py
- json
- _prepare
- drawPricePanel
- market_pricing.py
- math
- _EnFr
- EnergirScraper
- resource_monitor.py
- status
- TariffRecord
- .fetch_page
- build_demand_records
- .parse_pages
- RateComponent
- naka_power.py
- os
- lethbridge.py
- spark-gap.js
- SaskEnergyScraper
- saint_john_energy.py
- render
- archetypes.js
- io
- representative_models.py
- archetype_costs.py
- renderRollingMethodology
- grand_forks.py
- _fullmatch
- across-canada.js
- ArchetypeRun
- model_monitoring_issue.js
- main
- QulliqScraper
- graphify_hook.py
- fetch_heating_oil.py
- _select_variants
- oeb_tariff.py
- spark_gap.py
- DocumentPage
- market_quarterly.py
- ManitobaHydroScraper
- .__init__
- parse_tariff_pages
- run_scrape.py
- holiday_dates
- showModal
- rate_history.py
- model_monitoring.py
- maritime_electric.py
- red_deer.py
- new_westminster.py
- compareBlock
- aeso.py
- number
- OntarioLDCScraper
- build_archetype_costs
- renderMarketPricing
- repository.py
- _actual_rates
- ReportSource
- parse_bylaw
- french_of
- parse_manual
- generate_market_pricing.py
- _strings
- parse_html
- MarketDataError
- parse_appendix
- ._energy_entries
- extract_tariff_pages
- formatMonthKey
- _fuel_out
- extract_schedule_pages
- parse_hoep_averages
- main
- renderHeatmapBasis
- schema_document

## God Nodes (most connected - your core abstractions)
1. `TariffRecord` - 425 edges
2. `RateComponent` - 288 edges
3. `DocumentPage` - 241 edges
4. `BaseScraper` - 107 edges
5. `parse_html()` - 100 edges
6. `extract_pdf_pages()` - 69 edges
7. `_build_model()` - 49 edges
8. `NovaScotiaPowerScraper` - 40 edges
9. `EnbridgeGasScraper` - 36 edges
10. `CentraGasScraper` - 35 edges

## Surprising Connections (you probably didn't know these)
- `quarterly_document()` --indirect_call--> `key()`  [INFERRED]
  scripts/build_ontario_market.py → pipeline/archetype_profiles.py
- `main()` --uses--> `RepositoryError`  [INFERRED]
  scripts/pull_history_db.py → pipeline/repository.py
- `load_scraper()` --uses--> `BaseScraper`  [INFERRED]
  pipeline/run_scrape.py → scrapers/base.py
- `canonical_snapshot()` --uses--> `TariffRecord`  [INFERRED]
  pipeline/run_scrape.py → scrapers/base.py
- `store_results()` --uses--> `TariffRecord`  [INFERRED]
  pipeline/run_scrape.py → scrapers/base.py

## Import Cycles
- None detected.

## Communities (125 total, 16 thin omitted)

### Community 0 - "re"
Cohesion: 0.04
Nodes (27): BaseScraper, _mb_lines(), _parse_date(), _schedule_date(), _schedule_sections(), _Class, find_manual_url(), ChangeAlert (+19 more)

### Community 1 - "Any"
Cohesion: 0.05
Nodes (25): _annual_band_groups(), _band_limits(), bands_for_demand(), _block_period_problem(), block_periods_config(), _demand_tier_factor(), find_market_energy_shape(), _kw() (+17 more)

### Community 2 - "enmax_power.py"
Cohesion: 0.12
Nodes (32): _build_record(), _class_pages(), _class_values(), _ClassSpec, _component(), current_tariff_link(), _date(), _flat() (+24 more)

### Community 3 - "app.js"
Cohesion: 0.10
Nodes (38): announceCopy(), applyBranding(), applySiteConfig(), buildSourceLookup(), capitalize(), centsText(), clearAllFilters(), closeDropdowns() (+30 more)

### Community 4 - "rate-history.js"
Cohesion: 0.08
Nodes (42): andList(), applyRoute(), attachRevisions(), buildLines(), buildSeries(), chargeName(), checkEvents(), checkKind() (+34 more)

### Community 5 - "build_ontario_market.py"
Cohesion: 0.05
Nodes (53): and_list(), day(), money(), assemble(), build(), Build, build_bins(), add() (+45 more)

### Community 6 - "validation.py"
Cohesion: 0.33
Nodes (3): _validate_charge_value(), validate_tariff(), ValidationResult

### Community 7 - "archive_ontario_price.py"
Cohesion: 0.07
Nodes (43): ApiResult, apply_lfda(), _by_month(), _check_days(), _check_hours(), _days(), describe_month(), download_reports() (+35 more)

### Community 8 - "epcor_energy_alberta.py"
Cohesion: 0.08
Nodes (32): parse_ders_page(), parse_sources(), _next_data_strings(), parse_enmax_page(), parse_rate_schedule(), parse_schedule_charges(), parse_sources(), parse_business_page() (+24 more)

### Community 9 - ".price_fuel"
Cohesion: 0.12
Nodes (13): _check_demand_wording(), enmax_class(), _Fail, _loss_factor(), _no_live_class(), _norm(), _not_computable(), price_electricity() (+5 more)

### Community 10 - "parse_rpp_page"
Cohesion: 0.16
Nodes (12): _cents(), _kwh_threshold(), _num(), OEBDataError, parse_bill_data(), _parse_rpp_date(), parse_rpp_page(), season() (+4 more)

### Community 11 - "epcor_distribution.py"
Cohesion: 0.09
Nodes (33): _billing_demand(), _build_record(), _Cell, _check_eligibility(), _ClassSpec, _decimal(), discover_editions(), Edition (+25 more)

### Community 12 - "isNum"
Cohesion: 0.18
Nodes (31): addDays(), barTitle(), baseline(), changeCell(), changeText(), clean(), dollarText(), drawBar() (+23 more)

### Community 13 - "ntpc.py"
Cohesion: 0.09
Nodes (31): _base_components(), _Block, build_interruptible_record(), build_records(), _content(), _dollars_per_kwh(), _flat(), _Interruptible (+23 more)

### Community 14 - "models.js"
Cohesion: 0.10
Nodes (84): andList(), benchmarkUsable(), buildingName(), buildingsDetails(), byId(), cell(), cents(), changeText() (+76 more)

### Community 15 - "EnbridgeGasScraper"
Cohesion: 0.13
Nodes (21): _add(), blank_overlap_indexes(), check_complete(), ClassSpec, _Context, cra_carbon_evidence(), _dec(), _dollars() (+13 more)

### Community 16 - "re"
Cohesion: 0.09
Nodes (21): ATCOElectricScraper, _billing_demand_rules(), _Cell, _Column, discover_documents(), _flat(), _footer_date(), _html_fragments() (+13 more)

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
Cohesion: 0.11
Nodes (26): _applicable(), _balancing_pool_rider(), _base_rider(), _charge(), _ClassSpec, _date(), _demand_rules(), _Document (+18 more)

### Community 21 - "fortisbc_electric.py"
Cohesion: 0.17
Nodes (33): _adopted_customer_charge(), _cents_to_dollars(), _component(), _customer_charge_component(), _flatten(), _page_source(), _PageSource, _parse_commercial() (+25 more)

### Community 22 - "build_alberta_market.py"
Cohesion: 0.14
Nodes (17): build(), get_summary(), check_hours(), expected_labels(), _load(), load_summary(), main(), MarketDataError (+9 more)

### Community 23 - "nl_hydro.py"
Cohesion: 0.10
Nodes (24): _basic_components(), _billing_conditions(), _cents(), _clean(), _demand_components(), _diesel_energy(), _eligibility(), _energy_components() (+16 more)

### Community 24 - "FortisBCEnergyScraper"
Cohesion: 0.10
Nodes (7): AreaClassSpec, FortisBCEnergyScraper, comp(), comp(), comp(), comp(), comp()

### Community 25 - "NBPowerScraper"
Cohesion: 0.08
Nodes (13): _cents_total(), _cents_triplet(), _clean(), _component(), _extract_total_from_merged_cell(), _money(), NBPowerScraper, _page_effective_date() (+5 more)

### Community 26 - "_build_model"
Cohesion: 0.07
Nodes (24): _after_subsidy_level(), apply_tax_lines(), _benchmark(), _bucket_stats(), _build_model(), cheapest_elective_rows(), _clean(), closest_to_median() (+16 more)

### Community 27 - "nelson_hydro.py"
Cohesion: 0.15
Nodes (7): _iso(), NelsonHydroScraper, parse_rates(), comp(), parse_rates_page(), _schedule(), _schedule_years()

### Community 28 - "phrase"
Cohesion: 0.13
Nodes (33): buildIndex(), chartSpecFor(), classLabel(), colon(), compare(), compareColour(), compareViews(), compileEvents() (+25 more)

### Community 29 - "export_packages.py"
Cohesion: 0.08
Nodes (25): build_files(), entry(), build_package(), check_generation(), component_rows(), content_digest(), correction_documents(), _date_text() (+17 more)

### Community 30 - "i18n.js"
Cohesion: 0.17
Nodes (16): addFrench(), applyStatic(), dataText(), dayNumber(), fill(), formatDay(), formatMonth(), frenchSpacing() (+8 more)

### Community 31 - "preserve_ieso_reports.py"
Cohesion: 0.12
Nodes (8): _atomic_write(), _descriptor(), main(), preserve(), RawReportSource, RawStore, _read_object(), _report_url()

### Community 32 - "check_db_history.py"
Cohesion: 0.17
Nodes (17): _blob(), _check_integrity(), _columns(), _connect_readonly(), _escape(), _file_sha256(), format_error(), format_notice() (+9 more)

### Community 33 - "el"
Cohesion: 0.15
Nodes (31): buildRegulatedChooser(), button(), chartEvents(), chartWidth(), csvCell(), downloadCsv(), el(), eventsBlock() (+23 more)

### Community 34 - "coverage_gate.py"
Cohesion: 0.09
Nodes (22): active_utilities(), _day(), document_update_dates(), _escape(), evaluate(), format_report(), format_summary(), freshness_exemption() (+14 more)

### Community 35 - "json"
Cohesion: 0.08
Nodes (19): diff_runs(), get_snapshots_for_run(), main(), print_diff_report(), build_revisions(), export_all(), export_archetype_costs(), export_rate_history_revisions() (+11 more)

### Community 36 - "_prepare"
Cohesion: 0.09
Nodes (21): _after_subsidy_record(), skip(), _as_date(), _as_of(), component_exclusion(), _context(), _dates_text(), _dates_text_fr() (+13 more)

### Community 37 - "drawPricePanel"
Cohesion: 0.15
Nodes (27): addYears(), chartSvg(), dateTicks(), dayNumber(), drawEvents(), drawPricePanel(), drawQuarterPanel(), gapLabel() (+19 more)

### Community 38 - "market_pricing.py"
Cohesion: 0.16
Nodes (11): _as_date(), get_market_tariff_metadata(), get_monthly_average(), get_monthly_series(), get_observed_bin(), historical_market_price(), load_ontario_market_pricing(), load_shape_price() (+3 more)

### Community 39 - "math"
Cohesion: 0.12
Nodes (15): _aeso_bin_moment(), ArchetypeDataError, _calendar(), key(), hour_calendar(), _load(), _nth_sunday(), _number() (+7 more)

### Community 40 - "_EnFr"
Cohesion: 0.09
Nodes (18): number(), apply_usage_bounds(), _archetype_set(), _block_windows(), _bounds_text(), _demand_windows(), _energy_tier_scale(), _EnFr (+10 more)

### Community 41 - "EnergirScraper"
Cohesion: 0.13
Nodes (9): EnergirScraper, component(), component(), component(), _long(), _month(), _month_end(), _quarter_end() (+1 more)

### Community 42 - "resource_monitor.py"
Cohesion: 0.07
Nodes (18): api_get(), _available_memory(), _cpu_counters(), Decision, _FileTime, Gate, no(), _kernel32() (+10 more)

### Community 43 - "status"
Cohesion: 0.12
Nodes (17): existing_hook(), graphify_env(), hook_bytes(), hook_command(), hook_path(), install(), installed_version(), is_owned() (+9 more)

### Community 44 - "TariffRecord"
Cohesion: 0.05
Nodes (8): TariffRecord, AESOScraper, BCHydroScraper, DirectEnergyRegulatedScraper, EPCORGasScraper, clear_oeb_cache(), preview(), TorontoHydroScraper

### Community 45 - ".fetch_page"
Cohesion: 0.04
Nodes (7): describe_response(), ENMAXEnergyScraper, ENMAXPowerScraper, YukonElectricalScraper, parse_joint_schedules(), rider_a_terms(), YukonEnergyScraper

### Community 46 - "build_demand_records"
Cohesion: 0.12
Nodes (22): _energy_loss_factors(), _allowance_applies(), build_demand_records(), class_loss_factors(), Classification, classify_classification(), connection_printed(), _dedupe_classifications() (+14 more)

### Community 47 - ".parse_pages"
Cohesion: 0.18
Nodes (3): LibertyGasNBScraper, comp(), _month_end()

### Community 48 - "RateComponent"
Cohesion: 0.05
Nodes (22): RateComponent, schedule(), schedule(), add(), section(), HydroQuebecScraper, domestic_supply_credit(), finish() (+14 more)

### Community 49 - "naka_power.py"
Cohesion: 0.10
Nodes (16): _base_components(), _between(), _communities(), find_rate_update_url(), find_schedule(), _iso(), NakaPowerScraper, parse_rate_update() (+8 more)

### Community 50 - "os"
Cohesion: 0.14
Nodes (13): main(), api_url(), server_url(), content_hash(), backup_path(), download(), download_prefix(), file_sha256() (+5 more)

### Community 51 - "lethbridge.py"
Cohesion: 0.10
Nodes (14): _amount(), _component(), find_link(), _flat(), _iso(), LethbridgeScraper, parse_bylaw(), parse_price() (+6 more)

### Community 52 - "spark-gap.js"
Cohesion: 0.21
Nodes (28): chart(), copText(), customer(), customerName(), dataItems(), dataNode(), detailsFor(), el() (+20 more)

### Community 54 - "SaskEnergyScraper"
Cohesion: 0.09
Nodes (5): _gcrr_end(), HeritageGasScraper, comp(), _month_end(), SaskEnergyScraper

### Community 55 - "saint_john_energy.py"
Cohesion: 0.15
Nodes (11): _applicability(), _cents(), _Class, _class_blocks(), _energy_rows(), find_manual_url(), _iso(), manual_revision() (+3 more)

### Community 56 - "render"
Cohesion: 0.22
Nodes (26): buildMarketChooser(), buildModelChooser(), buildTariffChooser(), byId(), chooseModel(), clearChart(), defaultLevel(), ensureChooser() (+18 more)

### Community 57 - "archetypes.js"
Cohesion: 0.17
Nodes (37): badge(), buildingName(), cell(), chart(), chartLabel(), codeLabel(), compose(), dataElement() (+29 more)

### Community 58 - "io"
Cohesion: 0.12
Nodes (14): _csv(), csv_cell(), extract_pdf_tables(), read_csv_rows(), csv_bytes(), output_bytes(), serialize_hoep(), build() (+6 more)

### Community 59 - "representative_models.py"
Cohesion: 0.07
Nodes (23): enbridge_heating_value(), archetype_fingerprint(), _archetype_context(), _archetype_summary(), _brief(), build_models(), compose_pairs(), coverage_report() (+15 more)

### Community 60 - "archetype_costs.py"
Cohesion: 0.12
Nodes (16): archetype_costs_problems(), _band(), config_problems(), _days(), format_summary(), _hour_ranges_problem(), load_config(), load_json() (+8 more)

### Community 61 - "renderRollingMethodology"
Cohesion: 0.16
Nodes (33): albertaPending(), binRangeText(), dataSpan(), describeMarketChecks(), describeMonthNotes(), describeRevisions(), eraName(), formatCount() (+25 more)

### Community 62 - "grand_forks.py"
Cohesion: 0.12
Nodes (10): amendment_effective(), amendment_pattern(), GrandForksScraper, _iso(), newest_document_url(), newest_media_url(), parse_schedule(), comp() (+2 more)

### Community 63 - "_fullmatch"
Cohesion: 0.11
Nodes (10): block_period_entry(), _compiled(), _fullmatch(), gas_volume_unit(), _group_skips(), percentage_entries_for(), _record_selected(), _territorial_fields() (+2 more)

### Community 64 - "across-canada.js"
Cohesion: 0.33
Nodes (15): context(), dataEl(), dataItems(), dataNode(), el(), fill(), joinWith(), load() (+7 more)

### Community 65 - "ArchetypeRun"
Cohesion: 0.20
Nodes (4): _effective(), price_run(), simulation_links(), ArchetypeRun

### Community 66 - "model_monitoring_issue.js"
Cohesion: 0.18
Nodes (12): collectContext(), freshnessRegion(), fs, managedRegion(), path, reportWorkflow(), runPython(), { spawnSync } (+4 more)

### Community 67 - "main"
Cohesion: 0.10
Nodes (14): export_representative_models(), start_model_receipt(), _fmt_money(), format_coverage(), format_models(), load_crosswalk(), load_percentage_riders(), load_rates() (+6 more)

### Community 69 - "graphify_hook.py"
Cohesion: 0.10
Nodes (21): build(), callflow_sections(), changed_in_head(), check_no_local_paths(), commit_outputs(), community_labels(), digest(), directory_rules() (+13 more)

### Community 70 - "fetch_heating_oil.py"
Cohesion: 0.18
Nodes (8): download(), empty_document(), main(), merge(), parse(), refresh(), RevisionError, write()

### Community 73 - "_select_variants"
Cohesion: 0.22
Nodes (5): bucket_of(), fixed_charge_variant_rules(), _select_variants(), _variant_rule_applies(), _variant_rule_kind()

### Community 74 - "oeb_tariff.py"
Cohesion: 0.08
Nodes (24): _add_footnote_credits(), _alternatives(), _approved_copies(), _class_title(), _cls_title(), _component(), _condition(), _connection_pair() (+16 more)

### Community 76 - "spark_gap.py"
Cohesion: 0.05
Nodes (54): _band(), _brief_utility(), build_spark_gap(), _cents_per_kwh(), _choices(), compare(), config_problems(), _date_ok() (+46 more)

### Community 82 - "DocumentPage"
Cohesion: 0.04
Nodes (8): NewfoundlandPowerScraper, add(), NovaScotiaPowerScraper, tiers(), demand_component(), transformer_credit(), DocumentPage, find_pdf_section()

### Community 84 - "market_quarterly.py"
Cohesion: 0.15
Nodes (10): build_document(), complete_quarters(), hour_weighted_mean(), _month(), _number(), quarter_months(), quarter_of(), QuarterlyError (+2 more)

### Community 86 - "ManitobaHydroScraper"
Cohesion: 0.08
Nodes (11): ManitobaHydroScraper, _mb_assign_blocks(), _mb_assign_demand_blocks(), _mb_component(), _mb_effective(), _mb_flat(), _mb_number(), _mb_pairs() (+3 more)

### Community 87 - ".__init__"
Cohesion: 0.05
Nodes (5): EPCOREnergyAlbertaScraper, extract_schedule_pages(), FortisBCElectricScraper, NTPCScraper, SaintJohnEnergyScraper

### Community 88 - "parse_tariff_pages"
Cohesion: 0.14
Nodes (11): LossFactor, parse_tariff_pages(), add_line(), add_loss(), extend_tail(), flush_allowance(), start_class(), parse_tariff_zones() (+3 more)

### Community 89 - "run_scrape.py"
Cohesion: 0.05
Nodes (23): derive_provenance(), append_step_summary(), canonical_snapshot(), emit_github_notice(), format_github_notice(), format_summary_markdown(), load_scraper(), main() (+15 more)

### Community 90 - "holiday_dates"
Cohesion: 0.28
Nodes (4): clock_labels(), _easter(), holiday_date(), holiday_dates()

### Community 91 - "showModal"
Cohesion: 0.18
Nodes (26): addToComparison(), buildMarketCallout(), buildSourceSection(), chargeHtml(), cleanNotes(), compareChargeHtml(), componentPeriod(), endedBadge() (+18 more)

### Community 92 - "rate_history.py"
Cohesion: 0.26
Nodes (6): _check_list(), _component_matches(), _full(), line_components(), record_selected(), series_problems()

### Community 93 - "model_monitoring.py"
Cohesion: 0.05
Nodes (48): _break_reasons(), customer(), _check_benchmark(), compare_models(), _cost_change(), _evidence(), _example_customer(), fingerprint() (+40 more)

### Community 94 - "maritime_electric.py"
Cohesion: 0.09
Nodes (9): _amounts(), _expect_amounts(), _extract_pages(), MaritimeElectricScraper, component(), record(), _require(), _section() (+1 more)

### Community 95 - "red_deer.py"
Cohesion: 0.15
Nodes (10): build_records(), _flat(), _iso(), parse_delivery_page(), parse_rolr_page(), parse_schedule_a(), parse_schedule_d(), _quarter() (+2 more)

### Community 96 - "new_westminster.py"
Cohesion: 0.15
Nodes (10): _body(), find_bylaw_url(), _iso(), NewWestminsterScraper, _one(), parse_schedule(), add(), comp() (+2 more)

### Community 97 - "compareBlock"
Cohesion: 0.38
Nodes (7): compareBlock(), fillSelect(), lineOption(), orList(), sortedLines(), syncTariffChooser(), typeRank()

### Community 98 - "aeso.py"
Cohesion: 0.18
Nodes (8): AESOVerificationError, metadata_document(), parse_metadata(), parse_pool_price_csv(), report_csv_url(), _today(), verify_recent_prices(), get_hours()

### Community 99 - "number"
Cohesion: 0.13
Nodes (10): percent(), _decided_fr(), _estimate_assumptions(), _estimate_method_text(), _fr_count(), _fr_month(), _method_text(), _rates_text() (+2 more)

### Community 100 - "OntarioLDCScraper"
Cohesion: 0.08
Nodes (7): clean_zone(), oeb_distributor_for_registry(), OntarioLDCScraper, energy(), _slug(), _zone_default(), numbering_gap()

### Community 101 - "build_archetype_costs"
Cohesion: 0.13
Nodes (10): build_archetype_costs(), _digest(), hourly_fingerprint(), method_text(), method_texts(), _texts(), _without_french(), ArchetypeSet (+2 more)

### Community 102 - "renderMarketPricing"
Cohesion: 0.25
Nodes (18): applyMarketSchema(), fixed(), getFilteredSurface(), getMarketControls(), heatmapColor(), heatmapValuesTable(), hourLabel(), marketChartCanvas() (+10 more)

### Community 104 - "repository.py"
Cohesion: 0.17
Nodes (6): origin_repository(), parse_remote(), repository_or_none(), RepositoryError, resolve_repository(), _user_agent()

### Community 105 - "_actual_rates"
Cohesion: 0.17
Nodes (10): _actual_rates(), _cell(), _clean(), _month_columns(), parse_ga_deferral(), parse_ga_kwh(), parse_ga_mwh(), parse_ga_recovery() (+2 more)

### Community 106 - "ReportSource"
Cohesion: 0.24
Nodes (6): _best_versions(), _cache_folder(), load_hoep_averages(), parse_listing(), ReportSource, _yearly_files()

### Community 107 - "parse_bylaw"
Cohesion: 0.16
Nodes (5): find_bylaw_url(), _iso(), parse_bylaw(), schedule_a_effective(), SummerlandScraper

### Community 108 - "french_of"
Cohesion: 0.21
Nodes (8): _energy_estimate(), failed(), unavailable(), _estimate_info(), _french_join(), french_of(), market_reason_fr(), _no_estimate()

### Community 109 - "parse_manual"
Cohesion: 0.16
Nodes (5): _iso(), manual_effective(), parse_manual(), record(), SummersideElectricScraper

### Community 111 - "generate_market_pricing.py"
Cohesion: 0.16
Nodes (18): build_document(), build_surface(), check_complete(), check_ga_units(), check_hoep_unit(), coverage(), cross_check_hoep(), day_type() (+10 more)

### Community 113 - "parse_html"
Cohesion: 0.16
Nodes (10): _blocks(), extract_brochure_columns(), find_brochure_url(), _flat(), _iso(), MedicineHatScraper, parse_energy_page(), parse_rates() (+2 more)

### Community 114 - "MarketDataError"
Cohesion: 0.22
Nodes (9): _cell_number(), check_years(), load_hoep(), MarketDataError, _number(), _parse_date(), parse_hoep_csv(), parse_hoep_page() (+1 more)

### Community 115 - "parse_appendix"
Cohesion: 0.18
Nodes (5): find_bylaw_url(), _pair(), parse_appendix(), comp(), PentictonScraper

### Community 116 - "._energy_entries"
Cohesion: 0.11
Nodes (10): _connection_optional(), _criteria_text(), _is_conditional_credit(), _is_regulatory_rider(), _norm_class_name(), select_energy_classification(), _split_criteria(), _split_seasonal() (+2 more)

### Community 118 - "formatMonthKey"
Cohesion: 0.33
Nodes (11): formatMonthKey(), hasAlbertaMarketData(), hasObservedMarketData(), hasRollingMarketData(), marketDoc(), marketSchema(), monthRuns(), nextMonthKey() (+3 more)

### Community 119 - "_fuel_out"
Cohesion: 0.29
Nodes (5): _brief(), _fuel_out(), _round_months(), _tax_line_out(), _tax_not_applied_out()

### Community 120 - "extract_schedule_pages"
Cohesion: 0.29
Nodes (4): _cells(), extract_schedule_pages(), render_page_words(), _within()

### Community 121 - "parse_hoep_averages"
Cohesion: 0.40
Nodes (3): _find_text(), parse_hoep_averages(), _parse_xml()

### Community 122 - "main"
Cohesion: 0.33
Nodes (4): http_get(), main(), parse_args(), write_document()

### Community 123 - "renderHeatmapBasis"
Cohesion: 0.40
Nodes (5): dayAfter(), monthNotes(), renderHeatmapBasis(), rollingHoursText(), unobservedHoepMonths()

### Community 124 - "schema_document"
Cohesion: 0.50
Nodes (3): _field_descriptions(), schema_document(), columns()

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TariffRecord` connect `TariffRecord` to `re`, `enmax_power.py`, `validation.py`, `epcor_energy_alberta.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `nelson_hydro.py`, `EnergirScraper`, `.fetch_page`, `build_demand_records`, `.parse_pages`, `RateComponent`, `naka_power.py`, `lethbridge.py`, `SaskEnergyScraper`, `saint_john_energy.py`, `grand_forks.py`, `QulliqScraper`, `oeb_tariff.py`, `DocumentPage`, `ManitobaHydroScraper`, `.__init__`, `run_scrape.py`, `maritime_electric.py`, `red_deer.py`, `new_westminster.py`, `aeso.py`, `OntarioLDCScraper`, `parse_bylaw`, `parse_manual`, `parse_html`, `parse_appendix`?**
  _High betweenness centrality (0.163) - this node is a cross-community bridge._
- **Are the 78 inferred relationships involving `TariffRecord` (e.g. with `canonical_snapshot()` and `main()`) actually correct?**
  _`TariffRecord` has 78 INFERRED edges - model-reasoned connections that need verification._
- **Should `re` be split into smaller, more focused modules?**
  _Cohesion score 0.04457390597480016 - nodes in this community are weakly interconnected._
- **Why does `RateComponent` connect `RateComponent` to `re`, `enmax_power.py`, `validation.py`, `epcor_energy_alberta.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `nelson_hydro.py`, `EnergirScraper`, `TariffRecord`, `.fetch_page`, `.parse_pages`, `naka_power.py`, `lethbridge.py`, `SaskEnergyScraper`, `saint_john_energy.py`, `grand_forks.py`, `QulliqScraper`, `oeb_tariff.py`, `DocumentPage`, `ManitobaHydroScraper`, `.__init__`, `maritime_electric.py`, `red_deer.py`, `new_westminster.py`, `aeso.py`, `OntarioLDCScraper`, `parse_bylaw`, `parse_manual`, `parse_html`, `parse_appendix`, `._energy_entries`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `RateComponent` (e.g. with `AESOScraper` and `ATCOElectricScraper`) actually correct?**
  _`RateComponent` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `Any` be split into smaller, more focused modules?**
  _Cohesion score 0.05454545454545454 - nodes in this community are weakly interconnected._
- **Why does `DocumentPage` connect `DocumentPage` to `re`, `enmax_power.py`, `epcor_energy_alberta.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `nelson_hydro.py`, `TariffRecord`, `.fetch_page`, `RateComponent`, `naka_power.py`, `lethbridge.py`, `saint_john_energy.py`, `grand_forks.py`, `oeb_tariff.py`, `ManitobaHydroScraper`, `.__init__`, `parse_tariff_pages`, `maritime_electric.py`, `red_deer.py`, `new_westminster.py`, `parse_bylaw`, `parse_manual`, `parse_html`, `parse_appendix`, `extract_tariff_pages`, `extract_schedule_pages`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._