# Graph Report - canada-utility-costs  (2026-12-10)

## Corpus Check
- 101 files · ~434,094 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .css 6, (none) 4)

## Summary
- 3882 nodes · 11570 edges · 135 communities (106 shown, 29 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 386 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `513b82db`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- re
- Any
- enmax_power.py
- app.js
- rate-history.js
- build_ontario_market.py
- FortisAlbertaScraper
- archive_ontario_price.py
- epcor_energy_alberta.py
- _Fail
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
- NewfoundlandPowerScraper
- phrase
- export_packages.py
- i18n.js
- preserve_ieso_reports.py
- check_db_history.py
- el
- coverage_gate.py
- os
- _prepare
- drawPricePanel
- market_pricing.py
- math
- _EnFr
- EnergirScraper
- resource_monitor.py
- status
- TariffRecord
- .fetch_bytes
- build_demand_records
- .parse_pages
- RateComponent
- naka_power.py
- os
- lethbridge.py
- spark-gap.js
- SaskEnergyScraper
- re
- render
- archetypes.js
- io
- json
- archetype_costs.py
- renderRollingMethodology
- grand_forks.py
- pathlib
- across-canada.js
- ArchetypeRun
- model_monitoring_issue.js
- workflow_checks
- QulliqScraper
- graphify_hook.py
- fetch_heating_oil.py
- extract_effective_date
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
- HeritageGasScraper
- number
- OntarioLDCScraper
- build_archetype_costs
- renderMarketPricing
- subprocess
- _actual_rates
- ReportSource
- .fetch_page
- french.py
- parse_manual
- generate_market_pricing.py
- _strings
- parse_html
- MarketDataError
- _kw
- ._energy_entries
- extract_tariff_pages
- formatMonthKey
- archetype_costs.py
- ATCOElectricScraper
- parse_hoep_averages
- main
- renderHeatmapBasis
- HookError
- FortisBCElectricScraper
- ENMAXEnergyScraper
- EPCOREnergyAlbertaScraper
- find_text_near_label
- SaintJohnEnergyScraper
- NewWestminsterScraper
- class_loss_factors
- hashlib
- interim_entry
- load_ga_reports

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

## Communities (135 total, 29 thin omitted)

### Community 0 - "re"
Cohesion: 0.05
Nodes (24): BaseScraper, RateComponent, _Class, find_manual_url(), ChangeAlert, _classify_severity(), _compare_components(), compare_to_seed() (+16 more)

### Community 1 - "Any"
Cohesion: 0.05
Nodes (35): _after_subsidy_record(), skip(), block_period_entry(), _block_period_problem(), block_periods_config(), bucket_of(), _clean(), _compiled() (+27 more)

### Community 2 - "enmax_power.py"
Cohesion: 0.10
Nodes (33): _build_record(), _cells(), _class_pages(), _class_values(), _ClassSpec, _component(), _date(), extract_schedule_pages() (+25 more)

### Community 3 - "app.js"
Cohesion: 0.10
Nodes (38): announceCopy(), applyBranding(), applySiteConfig(), buildSourceLookup(), capitalize(), centsText(), clearAllFilters(), closeDropdowns() (+30 more)

### Community 4 - "rate-history.js"
Cohesion: 0.08
Nodes (42): andList(), applyRoute(), attachRevisions(), buildLines(), buildSeries(), chargeName(), checkEvents(), checkKind() (+34 more)

### Community 5 - "build_ontario_market.py"
Cohesion: 0.08
Nodes (41): assemble(), build(), Build, build_bins(), add(), _cents(), _check_hoep_days(), choose_window() (+33 more)

### Community 6 - "FortisAlbertaScraper"
Cohesion: 0.08
Nodes (3): ENMAXPowerScraper, FortisAlbertaScraper, RedDeerScraper

### Community 7 - "archive_ontario_price.py"
Cohesion: 0.07
Nodes (43): ApiResult, apply_lfda(), _by_month(), _check_days(), _check_hours(), _days(), describe_month(), download_reports() (+35 more)

### Community 8 - "epcor_energy_alberta.py"
Cohesion: 0.08
Nodes (32): parse_ders_page(), parse_sources(), _next_data_strings(), parse_enmax_page(), parse_rate_schedule(), parse_schedule_charges(), parse_sources(), parse_business_page() (+24 more)

### Community 9 - "_Fail"
Cohesion: 0.16
Nodes (6): _check_demand_wording(), enmax_class(), _Fail, _no_live_class(), _norm(), _wording()

### Community 10 - "parse_rpp_page"
Cohesion: 0.16
Nodes (12): _cents(), _kwh_threshold(), _num(), OEBDataError, parse_bill_data(), _parse_rpp_date(), parse_rpp_page(), season() (+4 more)

### Community 11 - "epcor_distribution.py"
Cohesion: 0.10
Nodes (33): _billing_demand(), _build_record(), _Cell, _check_eligibility(), _ClassSpec, _decimal(), discover_editions(), Edition (+25 more)

### Community 12 - "isNum"
Cohesion: 0.18
Nodes (31): addDays(), barTitle(), baseline(), changeCell(), changeText(), clean(), dollarText(), drawBar() (+23 more)

### Community 13 - "ntpc.py"
Cohesion: 0.08
Nodes (32): _base_components(), _Block, build_interruptible_record(), build_records(), _content(), _dollars_per_kwh(), _flat(), _Interruptible (+24 more)

### Community 14 - "models.js"
Cohesion: 0.10
Nodes (84): andList(), benchmarkUsable(), buildingName(), buildingsDetails(), byId(), cell(), cents(), changeText() (+76 more)

### Community 15 - "EnbridgeGasScraper"
Cohesion: 0.13
Nodes (21): _add(), blank_overlap_indexes(), check_complete(), ClassSpec, _Context, cra_carbon_evidence(), _dec(), _dollars() (+13 more)

### Community 16 - "re"
Cohesion: 0.14
Nodes (20): _billing_demand_rules(), _Cell, _Column, discover_documents(), _flat(), _footer_date(), _html_fragments(), _iso() (+12 more)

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
Cohesion: 0.08
Nodes (26): AESOVerificationError, metadata_document(), parse_metadata(), parse_pool_price_csv(), report_csv_url(), _today(), verify_recent_prices(), build() (+18 more)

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
Cohesion: 0.06
Nodes (36): _after_subsidy_level(), apply_tax_lines(), _archetype_context(), _band_limits(), _benchmark(), _bucket_stats(), _build_model(), cheapest_elective_rows() (+28 more)

### Community 28 - "phrase"
Cohesion: 0.13
Nodes (33): buildIndex(), chartSpecFor(), classLabel(), colon(), compare(), compareColour(), compareViews(), compileEvents() (+25 more)

### Community 29 - "export_packages.py"
Cohesion: 0.07
Nodes (30): build_files(), entry(), build_package(), check_generation(), component_rows(), content_digest(), correction_documents(), csv_cell() (+22 more)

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
Nodes (24): active_utilities(), _day(), document_update_dates(), _escape(), evaluate(), format_report(), format_summary(), freshness_exemption() (+16 more)

### Community 35 - "os"
Cohesion: 0.13
Nodes (10): build_revisions(), derive_provenance(), export_all(), export_archetype_costs(), export_rate_history_revisions(), export_spark_gap(), _none_first(), _number_or_none() (+2 more)

### Community 36 - "_prepare"
Cohesion: 0.11
Nodes (15): _annual_band_groups(), _as_date(), _as_of(), component_exclusion(), find_tou_shares(), _fixed_variant_groups(), _is_percentage(), _note_body() (+7 more)

### Community 37 - "drawPricePanel"
Cohesion: 0.15
Nodes (27): addYears(), chartSvg(), dateTicks(), dayNumber(), drawEvents(), drawPricePanel(), drawQuarterPanel(), gapLabel() (+19 more)

### Community 38 - "market_pricing.py"
Cohesion: 0.16
Nodes (11): _as_date(), get_market_tariff_metadata(), get_monthly_average(), get_monthly_series(), get_observed_bin(), historical_market_price(), load_ontario_market_pricing(), load_shape_price() (+3 more)

### Community 39 - "math"
Cohesion: 0.12
Nodes (14): _aeso_bin_moment(), ArchetypeDataError, _calendar(), key(), hour_calendar(), _nth_sunday(), _number(), period_kwh() (+6 more)

### Community 40 - "_EnFr"
Cohesion: 0.08
Nodes (18): enbridge_heating_value(), number(), apply_usage_bounds(), _archetype_set(), _block_windows(), _bounds_text(), _demand_tier_factor(), _demand_windows() (+10 more)

### Community 41 - "EnergirScraper"
Cohesion: 0.13
Nodes (9): EnergirScraper, component(), component(), component(), _long(), _month(), _month_end(), _quarter_end() (+1 more)

### Community 42 - "resource_monitor.py"
Cohesion: 0.07
Nodes (18): api_get(), _available_memory(), _cpu_counters(), Decision, _FileTime, Gate, no(), _kernel32() (+10 more)

### Community 43 - "status"
Cohesion: 0.16
Nodes (12): existing_hook(), hook_bytes(), hook_command(), install(), is_owned(), main(), make_executable(), Repo (+4 more)

### Community 44 - "TariffRecord"
Cohesion: 0.06
Nodes (4): TariffRecord, AESOScraper, BCHydroScraper, TorontoHydroScraper

### Community 46 - "build_demand_records"
Cohesion: 0.12
Nodes (20): _allowance_applies(), build_demand_records(), _class_title(), Classification, classify_classification(), _cls_title(), connection_printed(), _demand_bounds() (+12 more)

### Community 47 - ".parse_pages"
Cohesion: 0.15
Nodes (3): LibertyGasNBScraper, comp(), _month_end()

### Community 48 - "RateComponent"
Cohesion: 0.06
Nodes (11): HydroQuebecScraper, domestic_supply_credit(), finish(), flex_components(), g9_common(), positive(), voltage_credits(), build() (+3 more)

### Community 49 - "naka_power.py"
Cohesion: 0.10
Nodes (16): _base_components(), _between(), _communities(), find_rate_update_url(), find_schedule(), _iso(), NakaPowerScraper, parse_rate_update() (+8 more)

### Community 50 - "os"
Cohesion: 0.12
Nodes (15): api_url(), repository_or_none(), RepositoryError, resolve_repository(), server_url(), _user_agent(), backup_path(), download() (+7 more)

### Community 51 - "lethbridge.py"
Cohesion: 0.10
Nodes (14): _amount(), _component(), find_link(), _flat(), _iso(), LethbridgeScraper, parse_bylaw(), parse_price() (+6 more)

### Community 52 - "spark-gap.js"
Cohesion: 0.21
Nodes (28): chart(), copText(), customer(), customerName(), dataItems(), dataNode(), detailsFor(), el() (+20 more)

### Community 55 - "re"
Cohesion: 0.04
Nodes (39): current_tariff_link(), _amounts(), _parse_date(), _schedule_date(), _schedule_sections(), _tier_from_label(), _iso(), parse_rates() (+31 more)

### Community 56 - "render"
Cohesion: 0.22
Nodes (26): buildMarketChooser(), buildModelChooser(), buildTariffChooser(), byId(), chooseModel(), clearChart(), defaultLevel(), ensureChooser() (+18 more)

### Community 57 - "archetypes.js"
Cohesion: 0.17
Nodes (37): badge(), buildingName(), cell(), chart(), chartLabel(), codeLabel(), compose(), dataElement() (+29 more)

### Community 58 - "io"
Cohesion: 0.14
Nodes (13): _csv(), extract_pdf_tables(), read_csv_rows(), csv_bytes(), load_hoep_csv(), serialize_monthly(), build(), cents() (+5 more)

### Community 59 - "json"
Cohesion: 0.06
Nodes (31): archetype_fingerprint(), export_representative_models(), start_model_receipt(), _archetype_summary(), _brief(), build_models(), compose_pairs(), coverage_report() (+23 more)

### Community 60 - "archetype_costs.py"
Cohesion: 0.17
Nodes (11): archetype_costs_problems(), config_problems(), format_summary(), _hour_ranges_problem(), load_config(), load_json(), main(), _number() (+3 more)

### Community 61 - "renderRollingMethodology"
Cohesion: 0.16
Nodes (33): albertaPending(), binRangeText(), dataSpan(), describeMarketChecks(), describeMonthNotes(), describeRevisions(), eraName(), formatCount() (+25 more)

### Community 62 - "grand_forks.py"
Cohesion: 0.14
Nodes (9): amendment_effective(), amendment_pattern(), _iso(), newest_document_url(), newest_media_url(), parse_schedule(), comp(), _prices() (+1 more)

### Community 63 - "pathlib"
Cohesion: 0.13
Nodes (9): diff_runs(), get_snapshots_for_run(), main(), print_diff_report(), generate_missing_classes_report(), main(), print_issues(), run_validation() (+1 more)

### Community 64 - "across-canada.js"
Cohesion: 0.33
Nodes (15): context(), dataEl(), dataItems(), dataNode(), el(), fill(), joinWith(), load() (+7 more)

### Community 65 - "ArchetypeRun"
Cohesion: 0.15
Nodes (10): _days(), _effective(), _not_computable(), price_electricity(), price_gas(), price_run(), Pricer, toronto_class() (+2 more)

### Community 66 - "model_monitoring_issue.js"
Cohesion: 0.18
Nodes (12): collectContext(), freshnessRegion(), fs, managedRegion(), path, reportWorkflow(), runPython(), { spawnSync } (+4 more)

### Community 67 - "workflow_checks"
Cohesion: 0.14
Nodes (12): _evidence(), freshness_report(), _held_until_monthly_price(), _monthly_occurrences(), _monthly_price_check(), next_scheduled(), _report_run(), scheduled_due() (+4 more)

### Community 69 - "graphify_hook.py"
Cohesion: 0.12
Nodes (15): callflow_sections(), changed_in_head(), commit_outputs(), community_labels(), directory_rules(), export_views(), git(), hook_path() (+7 more)

### Community 70 - "fetch_heating_oil.py"
Cohesion: 0.17
Nodes (8): download(), empty_document(), main(), merge(), parse(), refresh(), RevisionError, write()

### Community 73 - "extract_effective_date"
Cohesion: 0.17
Nodes (6): schedule(), schedule(), add(), section(), SaskPowerScraper, extract_effective_date()

### Community 74 - "oeb_tariff.py"
Cohesion: 0.09
Nodes (23): _add_footnote_credits(), _alternatives(), _approved_copies(), _component(), _condition(), _connection_pair(), _connection_part(), _cover_case_number() (+15 more)

### Community 76 - "spark_gap.py"
Cohesion: 0.05
Nodes (51): _band(), _brief_utility(), build_spark_gap(), _cents_per_kwh(), _choices(), compare(), config_problems(), _date_ok() (+43 more)

### Community 82 - "DocumentPage"
Cohesion: 0.05
Nodes (8): NovaScotiaPowerScraper, tiers(), demand_component(), transformer_credit(), amounts(), numeric_line(), rider_row(), DocumentPage

### Community 84 - "market_quarterly.py"
Cohesion: 0.15
Nodes (10): build_document(), complete_quarters(), hour_weighted_mean(), _month(), _number(), quarter_months(), quarter_of(), QuarterlyError (+2 more)

### Community 86 - "ManitobaHydroScraper"
Cohesion: 0.08
Nodes (12): ManitobaHydroScraper, _mb_assign_blocks(), _mb_assign_demand_blocks(), _mb_component(), _mb_effective(), _mb_flat(), _mb_lines(), _mb_number() (+4 more)

### Community 87 - ".__init__"
Cohesion: 0.06
Nodes (3): DirectEnergyRegulatedScraper, EPCORGasScraper, NelsonHydroScraper

### Community 88 - "parse_tariff_pages"
Cohesion: 0.14
Nodes (10): _dedupe_classifications(), parse_tariff_pages(), add_line(), extend_tail(), flush_allowance(), start_class(), _signature(), _split_footnotes() (+2 more)

### Community 89 - "run_scrape.py"
Cohesion: 0.06
Nodes (24): utc_now(), append_step_summary(), canonical_snapshot(), emit_github_notice(), format_github_notice(), format_summary_markdown(), init_db(), load_scraper() (+16 more)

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
Cohesion: 0.07
Nodes (35): _break_reasons(), customer(), _check_benchmark(), compare_models(), _cost_change(), _example_customer(), fingerprint(), generation_receipt() (+27 more)

### Community 94 - "maritime_electric.py"
Cohesion: 0.09
Nodes (7): _expect_amounts(), _extract_pages(), MaritimeElectricScraper, component(), record(), _require(), _section()

### Community 95 - "red_deer.py"
Cohesion: 0.20
Nodes (9): build_records(), _flat(), _iso(), parse_delivery_page(), parse_rolr_page(), parse_schedule_a(), parse_schedule_d(), _quarter() (+1 more)

### Community 96 - "new_westminster.py"
Cohesion: 0.21
Nodes (9): _body(), find_bylaw_url(), _iso(), _one(), parse_schedule(), add(), comp(), rider_components() (+1 more)

### Community 97 - "compareBlock"
Cohesion: 0.38
Nodes (7): compareBlock(), fillSelect(), lineOption(), orList(), sortedLines(), syncTariffChooser(), typeRank()

### Community 98 - "HeritageGasScraper"
Cohesion: 0.19
Nodes (4): _gcrr_end(), HeritageGasScraper, comp(), _month_end()

### Community 99 - "number"
Cohesion: 0.10
Nodes (15): percent(), _decided_fr(), _energy_estimate(), failed(), unavailable(), _estimate_info(), _estimate_method_text(), _fr_month() (+7 more)

### Community 100 - "OntarioLDCScraper"
Cohesion: 0.07
Nodes (8): clean_zone(), clear_oeb_cache(), oeb_distributor_for_registry(), OntarioLDCScraper, energy(), make_vol_delivery(), preview(), numbering_gap()

### Community 101 - "build_archetype_costs"
Cohesion: 0.12
Nodes (11): build_archetype_costs(), _digest(), hourly_fingerprint(), load_market_documents(), _texts(), _with_french(), _without_french(), ArchetypeSet (+3 more)

### Community 102 - "renderMarketPricing"
Cohesion: 0.25
Nodes (18): applyMarketSchema(), fixed(), getFilteredSurface(), getMarketControls(), heatmapColor(), heatmapValuesTable(), hourLabel(), marketChartCanvas() (+10 more)

### Community 104 - "subprocess"
Cohesion: 0.22
Nodes (5): origin_repository(), parse_remote(), graphify_env(), installed_version(), run_graphify()

### Community 105 - "_actual_rates"
Cohesion: 0.17
Nodes (10): _actual_rates(), _cell(), _clean(), _month_columns(), parse_ga_deferral(), parse_ga_kwh(), parse_ga_mwh(), parse_ga_recovery() (+2 more)

### Community 106 - "ReportSource"
Cohesion: 0.24
Nodes (6): _best_versions(), _cache_folder(), load_hoep_averages(), parse_listing(), ReportSource, _yearly_files()

### Community 107 - ".fetch_page"
Cohesion: 0.08
Nodes (5): describe_response(), GrandForksScraper, MedicineHatScraper, PentictonScraper, SummerlandScraper

### Community 108 - "french.py"
Cohesion: 0.11
Nodes (9): and_list(), day(), money(), ga_adjustments_fr(), _heatmap_basis_fr(), _month_fr(), _notes_fr(), _rates_fr() (+1 more)

### Community 109 - "parse_manual"
Cohesion: 0.22
Nodes (3): parse_manual(), record(), SummersideElectricScraper

### Community 111 - "generate_market_pricing.py"
Cohesion: 0.16
Nodes (18): build_document(), build_surface(), check_complete(), check_ga_units(), check_hoep_unit(), coverage(), cross_check_hoep(), day_type() (+10 more)

### Community 113 - "parse_html"
Cohesion: 0.19
Nodes (9): _blocks(), extract_brochure_columns(), find_brochure_url(), _flat(), _iso(), parse_energy_page(), parse_rates(), _prices() (+1 more)

### Community 114 - "MarketDataError"
Cohesion: 0.22
Nodes (9): _cell_number(), check_years(), load_hoep(), MarketDataError, _number(), _parse_date(), parse_hoep_csv(), parse_hoep_page() (+1 more)

### Community 115 - "_kw"
Cohesion: 0.14
Nodes (9): bands_for_demand(), _kw(), match_record(), matching_outcomes(), _outcome(), resolve(), record_covers_level(), resolve_size_band() (+1 more)

### Community 116 - "._energy_entries"
Cohesion: 0.09
Nodes (12): _connection_optional(), _criteria_text(), _is_conditional_credit(), _is_regulatory_rider(), _norm_class_name(), select_energy_classification(), _slug(), _split_criteria() (+4 more)

### Community 118 - "formatMonthKey"
Cohesion: 0.33
Nodes (11): formatMonthKey(), hasAlbertaMarketData(), hasObservedMarketData(), hasRollingMarketData(), marketDoc(), marketSchema(), monthRuns(), nextMonthKey() (+3 more)

### Community 119 - "archetype_costs.py"
Cohesion: 0.13
Nodes (11): _band(), _brief(), _fuel_out(), _loss_factor(), method_text(), method_texts(), _rm_french(), _round_months() (+3 more)

### Community 121 - "parse_hoep_averages"
Cohesion: 0.40
Nodes (3): _find_text(), parse_hoep_averages(), _parse_xml()

### Community 122 - "main"
Cohesion: 0.33
Nodes (4): http_get(), main(), parse_args(), write_document()

### Community 123 - "renderHeatmapBasis"
Cohesion: 0.40
Nodes (5): dayAfter(), monthNotes(), renderHeatmapBasis(), rollingHoursText(), unobservedHoepMonths()

### Community 124 - "HookError"
Cohesion: 0.18
Nodes (7): build(), check_no_local_paths(), graph_summary(), HookError, local_path_needles(), read_pin(), require_pinned()

### Community 131 - "class_loss_factors"
Cohesion: 0.40
Nodes (4): _energy_loss_factors(), class_loss_factors(), LossFactor, add_loss()

## Knowledge Gaps
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TariffRecord` connect `TariffRecord` to `re`, `find_text_near_label`, `enmax_power.py`, `NewWestminsterScraper`, `SaintJohnEnergyScraper`, `FortisAlbertaScraper`, `epcor_energy_alberta.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `build_alberta_market.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `NewfoundlandPowerScraper`, `EnergirScraper`, `.fetch_bytes`, `build_demand_records`, `.parse_pages`, `RateComponent`, `naka_power.py`, `lethbridge.py`, `SaskEnergyScraper`, `re`, `grand_forks.py`, `QulliqScraper`, `extract_effective_date`, `oeb_tariff.py`, `DocumentPage`, `ManitobaHydroScraper`, `.__init__`, `run_scrape.py`, `maritime_electric.py`, `red_deer.py`, `new_westminster.py`, `HeritageGasScraper`, `OntarioLDCScraper`, `.fetch_page`, `parse_manual`, `parse_html`, `._energy_entries`, `ATCOElectricScraper`, `FortisBCElectricScraper`, `ENMAXEnergyScraper`, `EPCOREnergyAlbertaScraper`?**
  _High betweenness centrality (0.164) - this node is a cross-community bridge._
- **Are the 78 inferred relationships involving `TariffRecord` (e.g. with `canonical_snapshot()` and `main()`) actually correct?**
  _`TariffRecord` has 78 INFERRED edges - model-reasoned connections that need verification._
- **Should `re` be split into smaller, more focused modules?**
  _Cohesion score 0.051389535786368574 - nodes in this community are weakly interconnected._
- **Why does `RateComponent` connect `re` to `find_text_near_label`, `enmax_power.py`, `FortisAlbertaScraper`, `epcor_energy_alberta.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `build_alberta_market.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `NewfoundlandPowerScraper`, `EnergirScraper`, `TariffRecord`, `.fetch_bytes`, `build_demand_records`, `.parse_pages`, `RateComponent`, `naka_power.py`, `lethbridge.py`, `SaskEnergyScraper`, `re`, `grand_forks.py`, `QulliqScraper`, `extract_effective_date`, `oeb_tariff.py`, `DocumentPage`, `ManitobaHydroScraper`, `.__init__`, `maritime_electric.py`, `red_deer.py`, `new_westminster.py`, `HeritageGasScraper`, `OntarioLDCScraper`, `parse_manual`, `parse_html`, `._energy_entries`, `ATCOElectricScraper`, `ENMAXEnergyScraper`, `EPCOREnergyAlbertaScraper`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `RateComponent` (e.g. with `AESOScraper` and `ATCOElectricScraper`) actually correct?**
  _`RateComponent` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `Any` be split into smaller, more focused modules?**
  _Cohesion score 0.05023796932839767 - nodes in this community are weakly interconnected._
- **Why does `DocumentPage` connect `DocumentPage` to `re`, `enmax_power.py`, `FortisAlbertaScraper`, `epcor_energy_alberta.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `NewfoundlandPowerScraper`, `TariffRecord`, `.fetch_bytes`, `RateComponent`, `naka_power.py`, `lethbridge.py`, `re`, `grand_forks.py`, `extract_effective_date`, `oeb_tariff.py`, `ManitobaHydroScraper`, `parse_tariff_pages`, `maritime_electric.py`, `red_deer.py`, `new_westminster.py`, `parse_manual`, `parse_html`, `extract_tariff_pages`, `ATCOElectricScraper`, `FortisBCElectricScraper`, `ENMAXEnergyScraper`, `EPCOREnergyAlbertaScraper`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._