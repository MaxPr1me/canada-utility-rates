# Graph Report - canada-utility-costs  (2026-12-23)

## Corpus Check
- 110 files · ~478,194 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: .css 8, (none) 4)

## Summary
- 5007 nodes · 14564 edges · 137 communities (107 shown, 30 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 492 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `eaba4ade`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- BaseScraper
- _prepare
- enmax_power.py
- app.js
- rate-history.js
- calc-engine.js
- chart.umd.min.js
- archive_ontario_price.py
- .price_fuel
- a
- ._energy_entries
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
- extract_effective_date
- _build_model
- Dn
- phrase
- export_packages.py
- i18n.js
- preserve_ieso_reports.py
- check_db_history.py
- el
- coverage_gate.py
- epcor_energy_alberta.py
- fn
- drawPricePanel
- market_pricing.py
- math
- _EnFr
- EnergirScraper
- resource_monitor.py
- no
- l
- parse_html
- build_demand_records
- .parse_pages
- parse_manual
- naka_power.py
- os
- Cr
- spark-gap.js
- calc_parity.py
- lethbridge.py
- render
- archetypes.js
- io
- archetype_costs.py
- o
- renderRollingMethodology
- Gs
- run_scrape.py
- across-canada.js
- maritime_electric.py
- model_monitoring_issue.js
- model_monitoring.py
- QulliqScraper
- graphify_hook.py
- json
- n
- TariffCharge
- spark_gap.py
- TariffRecord
- market_quarterly.py
- ManitobaHydroScraper
- .__init__
- parse_tariff_pages
- main
- pa
- showModal
- rate_history.py
- migrate_history.py
- Cn
- red_deer.py
- .update
- compareBlock
- holiday_dates
- wa
- OntarioLDCScraper
- _large_user_fields
- renderMarketPricing
- SaskEnergyScraper
- ._try_live_scrape
- ReportSource
- _o
- build_ontario_market.py
- ._parse_residential_tariffs
- generate_market_pricing.py
- _strings
- parse_html
- ro
- build_models
- chart.js
- export_json.py
- renderMarketPricing
- extract_tariff_pages
- s
- write_spark_gap
- renderHeatmapBasis
- .notifyPlugins
- calendar
- french_of
- saint_john_energy.py
- Yn
- parse_rpp_page
- downloads.js
- representative_models.py
- yt
- _new_charge
- On
- .buildOrUpdateControllers

## God Nodes (most connected - your core abstractions)
1. `TariffRecord` - 425 edges
2. `RateComponent` - 288 edges
3. `DocumentPage` - 241 edges
4. `BaseScraper` - 107 edges
5. `parse_html()` - 101 edges
6. `Dn` - 73 edges
7. `extract_pdf_pages()` - 69 edges
8. `no` - 68 edges
9. `fn` - 61 edges
10. `_build_model()` - 52 edges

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

## Communities (137 total, 30 thin omitted)

### Community 0 - "BaseScraper"
Cohesion: 0.03
Nodes (38): BaseScraper, extract_schedule_pages(), _gcrr_end(), _month_end(), _mb_assign_blocks(), _mb_assign_demand_blocks(), _mb_component(), _mb_number() (+30 more)

### Community 1 - "_prepare"
Cohesion: 0.09
Nodes (18): day(), _annual_band_groups(), _as_date(), _as_of(), component_exclusion(), _dates_text_fr(), find_tou_shares(), _fixed_variant_groups() (+10 more)

### Community 2 - "enmax_power.py"
Cohesion: 0.05
Nodes (58): _build_record(), _cells(), _class_pages(), _class_values(), _ClassSpec, _component(), current_tariff_link(), _date() (+50 more)

### Community 3 - "app.js"
Cohesion: 0.14
Nodes (24): announceCopy(), applyBranding(), applySiteConfig(), buildSourceLookup(), clearAllFilters(), closeDropdowns(), closeOpenDropdown(), copyButton() (+16 more)

### Community 4 - "rate-history.js"
Cohesion: 0.08
Nodes (42): andList(), applyRoute(), attachRevisions(), buildLines(), buildSeries(), chargeName(), checkEvents(), checkKind() (+34 more)

### Community 5 - "calc-engine.js"
Cohesion: 0.07
Nodes (114): addUnique(), afterSubsidyRecord(), annualBandGroups(), applyTaxLines(), asDate(), asOf(), blockPeriodEntry(), blockPeriodProblem() (+106 more)

### Community 6 - "chart.umd.min.js"
Cohesion: 0.02
Nodes (106): addElements(), ae(), Ai(), as(), average(), beforeDatasetDraw(), beforeDatasetsDraw(), beforeDraw() (+98 more)

### Community 7 - "archive_ontario_price.py"
Cohesion: 0.07
Nodes (43): ApiResult, apply_lfda(), _by_month(), _check_days(), _check_hours(), _days(), describe_month(), download_reports() (+35 more)

### Community 8 - ".price_fuel"
Cohesion: 0.10
Nodes (15): _check_demand_wording(), _effective(), enmax_class(), _Fail, _no_live_class(), _norm(), _not_computable(), price_electricity() (+7 more)

### Community 9 - "a"
Cohesion: 0.07
Nodes (16): a(), afterDatasetsUpdate(), bo(), configure(), determineDataLimits(), fe(), getLabelAndValue(), j() (+8 more)

### Community 10 - "._energy_entries"
Cohesion: 0.11
Nodes (10): _connection_optional(), _criteria_text(), _is_conditional_credit(), _is_regulatory_rider(), _norm_class_name(), select_energy_classification(), _split_criteria(), _split_seasonal() (+2 more)

### Community 11 - "epcor_distribution.py"
Cohesion: 0.10
Nodes (33): _billing_demand(), _build_record(), _Cell, _check_eligibility(), _ClassSpec, _decimal(), discover_editions(), Edition (+25 more)

### Community 12 - "isNum"
Cohesion: 0.18
Nodes (31): addDays(), barTitle(), baseline(), changeCell(), changeText(), clean(), dollarText(), drawBar() (+23 more)

### Community 13 - "ntpc.py"
Cohesion: 0.09
Nodes (32): _base_components(), _Block, build_interruptible_record(), build_records(), _content(), _dollars_per_kwh(), _flat(), _Interruptible (+24 more)

### Community 14 - "models.js"
Cohesion: 0.10
Nodes (86): andList(), benchmarkUsable(), buildingName(), buildingsDetails(), byId(), cell(), cents(), changeText() (+78 more)

### Community 15 - "EnbridgeGasScraper"
Cohesion: 0.14
Nodes (19): _add(), check_complete(), ClassSpec, _Context, cra_carbon_evidence(), _dec(), _dollars(), Edition (+11 more)

### Community 16 - "re"
Cohesion: 0.09
Nodes (21): ATCOElectricScraper, _billing_demand_rules(), _Cell, _Column, discover_documents(), _flat(), _footer_date(), _html_fragments() (+13 more)

### Community 17 - "CentraGasScraper"
Cohesion: 0.07
Nodes (6): CentraGasScraper, build(), headline_for(), _cents(), GasClassSpec, _quarterly_rate_end()

### Community 18 - "ATCOGasScraper"
Cohesion: 0.10
Nodes (19): _amount(), ATCOGasScraper, comp(), _class_key(), ClassSpec, Commodity, _date(), DeemedValue (+11 more)

### Community 19 - "EPCOROntarioGasScraper"
Cohesion: 0.10
Nodes (17): _cell_values(), _cents_to_dollars(), ClassSpec, _display(), EPCOROntarioGasScraper, comp(), _Line, _long_date() (+9 more)

### Community 20 - "fortisalberta.py"
Cohesion: 0.11
Nodes (26): _applicable(), _balancing_pool_rider(), _base_rider(), _charge(), _ClassSpec, _date(), _demand_rules(), _Document (+18 more)

### Community 21 - "fortisbc_electric.py"
Cohesion: 0.17
Nodes (33): _adopted_customer_charge(), _cents_to_dollars(), _component(), _customer_charge_component(), _flatten(), _page_source(), _PageSource, _parse_commercial() (+25 more)

### Community 22 - "build_alberta_market.py"
Cohesion: 0.08
Nodes (27): AESOVerificationError, metadata_document(), parse_metadata(), parse_pool_price_csv(), report_csv_url(), _today(), verify_recent_prices(), build() (+19 more)

### Community 23 - "nl_hydro.py"
Cohesion: 0.10
Nodes (24): _basic_components(), _billing_conditions(), _cents(), _clean(), _demand_components(), _diesel_energy(), _eligibility(), _energy_components() (+16 more)

### Community 24 - "FortisBCEnergyScraper"
Cohesion: 0.12
Nodes (7): AreaClassSpec, FortisBCEnergyScraper, comp(), comp(), comp(), comp(), comp()

### Community 25 - "extract_effective_date"
Cohesion: 0.06
Nodes (12): BCHydroScraper, schedule(), schedule(), add(), section(), blank_overlap_indexes(), extract_handbook_pages(), NewfoundlandPowerScraper (+4 more)

### Community 26 - "_build_model"
Cohesion: 0.07
Nodes (25): _after_subsidy_level(), apply_tax_lines(), _benchmark(), _bucket_stats(), _build_model(), cheapest_elective_rows(), closest_to_median(), elective_class_groups() (+17 more)

### Community 27 - "Dn"
Cohesion: 0.06
Nodes (8): d(), Dn, Ge(), kn(), q(), vn(), wn(), Xe()

### Community 28 - "phrase"
Cohesion: 0.13
Nodes (33): buildIndex(), chartSpecFor(), classLabel(), colon(), compare(), compareColour(), compareViews(), compileEvents() (+25 more)

### Community 29 - "export_packages.py"
Cohesion: 0.07
Nodes (31): build_files(), entry(), build_package(), check_generation(), component_rows(), content_digest(), correction_documents(), _csv() (+23 more)

### Community 30 - "i18n.js"
Cohesion: 0.17
Nodes (16): addFrench(), applyStatic(), dataText(), dayNumber(), fill(), formatDay(), formatMonth(), frenchSpacing() (+8 more)

### Community 31 - "preserve_ieso_reports.py"
Cohesion: 0.11
Nodes (9): content_hash(), _atomic_write(), _descriptor(), main(), preserve(), RawReportSource, RawStore, _read_object() (+1 more)

### Community 32 - "check_db_history.py"
Cohesion: 0.17
Nodes (17): _blob(), _check_integrity(), _columns(), _connect_readonly(), _escape(), _file_sha256(), format_error(), format_notice() (+9 more)

### Community 33 - "el"
Cohesion: 0.15
Nodes (31): buildRegulatedChooser(), button(), chartEvents(), chartWidth(), csvCell(), downloadCsv(), el(), eventsBlock() (+23 more)

### Community 34 - "coverage_gate.py"
Cohesion: 0.09
Nodes (24): active_utilities(), _day(), document_update_dates(), _escape(), evaluate(), format_report(), format_summary(), freshness_exemption() (+16 more)

### Community 35 - "epcor_energy_alberta.py"
Cohesion: 0.06
Nodes (34): parse_ders_page(), parse_sources(), ENMAXEnergyScraper, _next_data_strings(), parse_enmax_page(), parse_rate_schedule(), parse_schedule_charges(), parse_sources() (+26 more)

### Community 36 - "fn"
Cohesion: 0.06
Nodes (17): an(), _calculateBarValuePixels(), cn(), en(), fn, g(), fo(), hn() (+9 more)

### Community 37 - "drawPricePanel"
Cohesion: 0.15
Nodes (27): addYears(), chartSvg(), dateTicks(), dayNumber(), drawEvents(), drawPricePanel(), drawQuarterPanel(), gapLabel() (+19 more)

### Community 38 - "market_pricing.py"
Cohesion: 0.15
Nodes (11): _as_date(), get_market_tariff_metadata(), get_monthly_average(), get_monthly_series(), get_observed_bin(), historical_market_price(), load_ontario_market_pricing(), load_shape_price() (+3 more)

### Community 39 - "math"
Cohesion: 0.10
Nodes (18): _aeso_bin_moment(), archetype_fingerprint(), ArchetypeDataError, ArchetypeSet, _calendar(), key(), hour_calendar(), _load() (+10 more)

### Community 40 - "_EnFr"
Cohesion: 0.09
Nodes (15): money(), number(), _archetype_context(), _block_windows(), _bounds_text(), _demand_windows(), _EnFr, load_market_document() (+7 more)

### Community 41 - "EnergirScraper"
Cohesion: 0.13
Nodes (9): EnergirScraper, component(), component(), component(), _long(), _month(), _month_end(), _quarter_end() (+1 more)

### Community 42 - "resource_monitor.py"
Cohesion: 0.07
Nodes (18): api_get(), _available_memory(), _cpu_counters(), Decision, _FileTime, Gate, no(), _kernel32() (+10 more)

### Community 43 - "no"
Cohesion: 0.11
Nodes (3): no, oo(), so()

### Community 44 - "l"
Cohesion: 0.12
Nodes (19): _calculateBarIndexPixels(), co(), dt(), _getAxis(), _getAxisCount(), getFirstScaleIdForIndexAxis(), getMaxOverflow(), _getRuler() (+11 more)

### Community 45 - "parse_html"
Cohesion: 0.03
Nodes (21): describe_response(), find_rate_order_url(), _norm(), notice_case(), _page_classes(), page_effective_date(), _PageClass, _extract_pages() (+13 more)

### Community 46 - "build_demand_records"
Cohesion: 0.12
Nodes (25): _energy_loss_factors(), _allowance_applies(), build_demand_records(), class_loss_factors(), _class_title(), Classification, classify_classification(), _cls_title() (+17 more)

### Community 47 - ".parse_pages"
Cohesion: 0.18
Nodes (3): LibertyGasNBScraper, comp(), _month_end()

### Community 48 - "parse_manual"
Cohesion: 0.25
Nodes (4): _iso(), manual_effective(), parse_manual(), record()

### Community 49 - "naka_power.py"
Cohesion: 0.10
Nodes (16): _base_components(), _between(), _communities(), find_rate_update_url(), find_schedule(), _iso(), NakaPowerScraper, parse_rate_update() (+8 more)

### Community 50 - "os"
Cohesion: 0.10
Nodes (17): api_url(), origin_repository(), parse_remote(), repository_or_none(), RepositoryError, resolve_repository(), server_url(), _user_agent() (+9 more)

### Community 51 - "Cr"
Cohesion: 0.09
Nodes (17): afterInit(), Bi(), br(), C(), Cr, f(), fa(), ii() (+9 more)

### Community 52 - "spark-gap.js"
Cohesion: 0.11
Nodes (51): chart(), copText(), customer(), customerName(), dataItems(), dataNode(), detailsFor(), el() (+43 more)

### Community 54 - "calc_parity.py"
Cohesion: 0.08
Nodes (21): build_cases(), canonical(), digest(), engine_record(), _first_diff(), load_documents(), main(), model_groups() (+13 more)

### Community 55 - "lethbridge.py"
Cohesion: 0.09
Nodes (16): _amount(), _component(), find_link(), find_rate_table_link(), _flat(), _iso(), LethbridgeScraper, parse_bylaw() (+8 more)

### Community 56 - "render"
Cohesion: 0.22
Nodes (26): buildMarketChooser(), buildModelChooser(), buildTariffChooser(), byId(), chooseModel(), clearChart(), defaultLevel(), ensureChooser() (+18 more)

### Community 57 - "archetypes.js"
Cohesion: 0.17
Nodes (37): badge(), buildingName(), cell(), chart(), chartLabel(), codeLabel(), compose(), dataElement() (+29 more)

### Community 58 - "io"
Cohesion: 0.20
Nodes (7): build(), cents(), check_no_loss(), _csv(), load_supplement(), main(), parse_args()

### Community 59 - "archetype_costs.py"
Cohesion: 0.07
Nodes (31): archetype_costs_problems(), _band(), _brief(), build_archetype_costs(), config_problems(), _days(), _digest(), enbridge_heating_value() (+23 more)

### Community 60 - "o"
Cohesion: 0.07
Nodes (40): translatePattern(), escapeCode(), parseClass(), quantifierAfter(), ci(), e(), fi(), g() (+32 more)

### Community 61 - "renderRollingMethodology"
Cohesion: 0.19
Nodes (28): albertaPending(), binRangeText(), dataSpan(), describeMarketChecks(), describeMonthNotes(), describeRevisions(), eraName(), formatCount() (+20 more)

### Community 63 - "run_scrape.py"
Cohesion: 0.06
Nodes (22): append_step_summary(), canonical_snapshot(), emit_github_notice(), format_github_notice(), format_summary_markdown(), init_db(), load_scraper(), main() (+14 more)

### Community 64 - "across-canada.js"
Cohesion: 0.19
Nodes (26): axisStep(), badge(), chartTitleText(), context(), conversionText(), currentSelection(), dataEl(), dataItems() (+18 more)

### Community 65 - "maritime_electric.py"
Cohesion: 0.16
Nodes (8): _amounts(), _expect_amounts(), MaritimeElectricScraper, _parse_date(), _require(), _schedule_date(), _section(), _tier_from_label()

### Community 66 - "model_monitoring_issue.js"
Cohesion: 0.18
Nodes (12): collectContext(), freshnessRegion(), fs, managedRegion(), path, reportWorkflow(), runPython(), { spawnSync } (+4 more)

### Community 67 - "model_monitoring.py"
Cohesion: 0.10
Nodes (23): _break_reasons(), customer(), _check_benchmark(), compare_models(), _cost_change(), _example_customer(), fingerprint(), generation_receipt() (+15 more)

### Community 69 - "graphify_hook.py"
Cohesion: 0.07
Nodes (38): build(), callflow_sections(), changed_in_head(), check_no_local_paths(), commit_outputs(), community_labels(), digest(), directory_rules() (+30 more)

### Community 70 - "json"
Cohesion: 0.10
Nodes (16): build(), describe(), DescribeError, fetch_releases(), _get(), main(), published_packages(), releases_page() (+8 more)

### Community 73 - "n"
Cohesion: 0.09
Nodes (16): ar(), ei(), er(), gn, $i(), ir(), ko(), lr (+8 more)

### Community 74 - "TariffCharge"
Cohesion: 0.11
Nodes (12): _add_footnote_credits(), _alternatives(), _component(), _connection_pair(), _connection_part(), _deinterleave_heading(), close_class(), _promote_interval_transmission() (+4 more)

### Community 76 - "spark_gap.py"
Cohesion: 0.06
Nodes (46): _band(), _brief_utility(), build_spark_gap(), _cents_per_kwh(), _choices(), compare(), config_problems(), _date_ok() (+38 more)

### Community 82 - "TariffRecord"
Cohesion: 0.02
Nodes (39): RateComponent, TariffRecord, AESOScraper, ENMAXPowerScraper, EPCORGasScraper, FortisBCElectricScraper, comp(), HydroQuebecScraper (+31 more)

### Community 84 - "market_quarterly.py"
Cohesion: 0.15
Nodes (10): build_document(), complete_quarters(), hour_weighted_mean(), _month(), _number(), quarter_months(), quarter_of(), QuarterlyError (+2 more)

### Community 86 - "ManitobaHydroScraper"
Cohesion: 0.13
Nodes (7): ManitobaHydroScraper, _mb_effective(), _mb_flat(), _mb_lines(), _mb_schedule_effective(), _mb_section(), _mb_stamp()

### Community 88 - "parse_tariff_pages"
Cohesion: 0.11
Nodes (14): _approved_copies(), _complete_run(), _cover_case_number(), _dedupe_classifications(), _iso(), numbering_gap(), parse_tariff_pages(), flush_allowance() (+6 more)

### Community 89 - "main"
Cohesion: 0.17
Nodes (8): input_checks(), main(), manual_update_reviews(), read_evidence_archive(), read_json(), _replace_text(), save_cost_quarterly(), write_json()

### Community 90 - "pa"
Cohesion: 0.13
Nodes (5): aa(), ga(), pa, ts(), za()

### Community 91 - "showModal"
Cohesion: 0.13
Nodes (36): addToComparison(), buildMarketCallout(), buildSourceSection(), capitalize(), cardCopyText(), chargeHtml(), cleanNotes(), codeName() (+28 more)

### Community 92 - "rate_history.py"
Cohesion: 0.26
Nodes (6): _check_list(), _component_matches(), _full(), line_components(), record_selected(), series_problems()

### Community 93 - "migrate_history.py"
Cohesion: 0.06
Nodes (20): diff_runs(), get_snapshots_for_run(), main(), print_diff_report(), generate_missing_classes_report(), main(), print_issues(), run_validation() (+12 more)

### Community 95 - "red_deer.py"
Cohesion: 0.13
Nodes (10): build_records(), _flat(), _iso(), parse_delivery_page(), parse_rolr_page(), parse_schedule_a(), parse_schedule_d(), _quarter() (+2 more)

### Community 97 - "compareBlock"
Cohesion: 0.38
Nodes (7): compareBlock(), fillSelect(), lineOption(), orList(), sortedLines(), syncTariffChooser(), typeRank()

### Community 98 - "holiday_dates"
Cohesion: 0.28
Nodes (4): clock_labels(), _easter(), holiday_date(), holiday_dates()

### Community 99 - "wa"
Cohesion: 0.04
Nodes (28): b(), ba(), buildLookupTable(), buildTicks(), Eo(), et(), _generate(), getDecimalForValue() (+20 more)

### Community 100 - "OntarioLDCScraper"
Cohesion: 0.08
Nodes (6): clean_zone(), oeb_distributor_for_registry(), OntarioLDCScraper, energy(), _slug(), _zone_default()

### Community 101 - "_large_user_fields"
Cohesion: 0.29
Nodes (4): large_user_config(), _large_user_fields(), hits(), _large_user_match()

### Community 102 - "renderMarketPricing"
Cohesion: 0.35
Nodes (13): fixed(), getFilteredSurface(), getMarketControls(), heatmapColor(), heatmapValuesTable(), hourLabel(), marketMonths(), marketWindowLabel() (+5 more)

### Community 105 - "._try_live_scrape"
Cohesion: 0.11
Nodes (10): amendment_effective(), amendment_pattern(), GrandForksScraper, _iso(), newest_document_url(), newest_media_url(), parse_schedule(), comp() (+2 more)

### Community 106 - "ReportSource"
Cohesion: 0.18
Nodes (9): _best_versions(), _cache_folder(), load_hoep(), load_hoep_averages(), _parse_date(), parse_hoep_csv(), parse_listing(), ReportSource (+1 more)

### Community 108 - "build_ontario_market.py"
Cohesion: 0.06
Nodes (52): and_list(), assemble(), build(), Build, build_bins(), add(), _cents(), _check_hoep_days() (+44 more)

### Community 109 - "._parse_residential_tariffs"
Cohesion: 0.47
Nodes (3): amounts(), numeric_line(), rider_row()

### Community 111 - "generate_market_pricing.py"
Cohesion: 0.08
Nodes (41): _actual_rates(), build_document(), build_surface(), _cell(), _cell_number(), check_complete(), check_ga_units(), check_hoep_unit() (+33 more)

### Community 113 - "parse_html"
Cohesion: 0.15
Nodes (10): _blocks(), extract_brochure_columns(), find_brochure_url(), _flat(), _iso(), MedicineHatScraper, parse_energy_page(), parse_rates() (+2 more)

### Community 115 - "build_models"
Cohesion: 0.05
Nodes (27): apply_usage_bounds(), _archetype_summary(), _brief(), build_models(), compose_pairs(), coverage_report(), interim_entry(), key_label() (+19 more)

### Community 116 - "chart.js"
Cohesion: 0.17
Nodes (11): files, integrity, license, retrieved, source, version, chart.js/chart.umd.min.js, chart.js/LICENSE.md (+3 more)

### Community 117 - "export_json.py"
Cohesion: 0.11
Nodes (12): build_revisions(), derive_provenance(), export_all(), export_archetype_costs(), export_rate_history_revisions(), export_representative_models(), export_spark_gap(), _none_first() (+4 more)

### Community 118 - "renderMarketPricing"
Cohesion: 0.16
Nodes (22): applyMarketSchema(), centsText(), formatMonthKey(), hasAlbertaMarketData(), hasObservedMarketData(), hasRollingMarketData(), marketChartCanvas(), marketDoc() (+14 more)

### Community 121 - "s"
Cohesion: 0.07
Nodes (17): As, Ce(), cs(), dataset(), ds(), fs(), ft(), gs() (+9 more)

### Community 122 - "write_spark_gap"
Cohesion: 0.10
Nodes (17): _fmt_money(), format_coverage(), format_models(), load_crosswalk(), load_rates(), load_subsidies(), load_taxes(), load_usage_levels() (+9 more)

### Community 123 - "renderHeatmapBasis"
Cohesion: 0.22
Nodes (10): dayAfter(), formatMarketDate(), formatMarketDay(), joinNodes(), monthNotes(), pendingMonths(), renderHeatmapBasis(), renderRollingWindow() (+2 more)

### Community 126 - "calendar"
Cohesion: 0.10
Nodes (17): _evidence(), freshness_report(), _held_until_monthly_price(), model_cost_quarterly(), _monthly_occurrences(), _monthly_price_check(), next_scheduled(), _quarter() (+9 more)

### Community 128 - "french_of"
Cohesion: 0.08
Nodes (17): runs_in_band(), percent(), _energy_estimate(), failed(), unavailable(), _estimate_assumptions(), _estimate_info(), _estimate_method_text() (+9 more)

### Community 129 - "saint_john_energy.py"
Cohesion: 0.12
Nodes (12): _applicability(), _cents(), _Class, _class_blocks(), _energy_rows(), find_manual_url(), _iso(), manual_revision() (+4 more)

### Community 131 - "parse_rpp_page"
Cohesion: 0.16
Nodes (12): _cents(), _kwh_threshold(), _num(), OEBDataError, parse_bill_data(), _parse_rpp_date(), parse_rpp_page(), season() (+4 more)

### Community 132 - "downloads.js"
Cohesion: 0.48
Nodes (11): checkHelp(), count(), el(), filesTable(), link(), load(), notice(), releasesFallback() (+3 more)

### Community 133 - "representative_models.py"
Cohesion: 0.04
Nodes (50): prepared_config(), _after_subsidy_record(), skip(), _archetype_set(), _band_limits(), bands_for_demand(), block_period_entry(), _block_period_problem() (+42 more)

### Community 147 - "_new_charge"
Cohesion: 0.22
Nodes (8): _condition(), _kind(), _new_charge(), add_line(), extend_tail(), _parse_value(), _tail_split(), _unit()

## Knowledge Gaps
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TariffRecord` connect `TariffRecord` to `BaseScraper`, `saint_john_energy.py`, `enmax_power.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `build_alberta_market.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `extract_effective_date`, `epcor_energy_alberta.py`, `EnergirScraper`, `parse_html`, `build_demand_records`, `.parse_pages`, `parse_manual`, `naka_power.py`, `lethbridge.py`, `run_scrape.py`, `maritime_electric.py`, `QulliqScraper`, `ManitobaHydroScraper`, `.__init__`, `red_deer.py`, `OntarioLDCScraper`, `SaskEnergyScraper`, `._try_live_scrape`, `._parse_residential_tariffs`, `parse_html`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **Are the 78 inferred relationships involving `TariffRecord` (e.g. with `canonical_snapshot()` and `main()`) actually correct?**
  _`TariffRecord` has 78 INFERRED edges - model-reasoned connections that need verification._
- **Should `BaseScraper` be split into smaller, more focused modules?**
  _Cohesion score 0.02970917225950783 - nodes in this community are weakly interconnected._
- **Why does `RateComponent` connect `TariffRecord` to `BaseScraper`, `saint_john_energy.py`, `enmax_power.py`, `._energy_entries`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `build_alberta_market.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `extract_effective_date`, `epcor_energy_alberta.py`, `EnergirScraper`, `parse_html`, `build_demand_records`, `.parse_pages`, `parse_manual`, `naka_power.py`, `lethbridge.py`, `maritime_electric.py`, `QulliqScraper`, `TariffCharge`, `ManitobaHydroScraper`, `.__init__`, `red_deer.py`, `OntarioLDCScraper`, `SaskEnergyScraper`, `._try_live_scrape`, `._parse_residential_tariffs`, `parse_html`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `RateComponent` (e.g. with `AESOScraper` and `ATCOElectricScraper`) actually correct?**
  _`RateComponent` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `_prepare` be split into smaller, more focused modules?**
  _Cohesion score 0.08870967741935484 - nodes in this community are weakly interconnected._
- **Why does `DocumentPage` connect `extract_effective_date` to `BaseScraper`, `saint_john_energy.py`, `enmax_power.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `epcor_energy_alberta.py`, `parse_html`, `build_demand_records`, `parse_manual`, `naka_power.py`, `lethbridge.py`, `maritime_electric.py`, `TariffRecord`, `ManitobaHydroScraper`, `parse_tariff_pages`, `red_deer.py`, `._try_live_scrape`, `._parse_residential_tariffs`, `parse_html`, `extract_tariff_pages`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._