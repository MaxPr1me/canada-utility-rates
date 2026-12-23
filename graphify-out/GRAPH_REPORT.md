# Graph Report - canada-utility-costs  (2026-12-23)

## Corpus Check
- 113 files · ~487,936 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .css 9, (none) 4)

## Summary
- 5065 nodes · 14751 edges · 144 communities (111 shown, 33 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 497 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4cdc7ffd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- BaseScraper
- export_calculator.py
- enmax_power.py
- app.js
- rate-history.js
- calc-engine.js
- chart.umd.min.js
- archive_ontario_price.py
- NBPowerScraper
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
- calculator.js
- EnergirScraper
- resource_monitor.py
- no
- l
- new_westminster.py
- build_demand_records
- .parse_pages
- As
- naka_power.py
- os
- Cr
- spark-gap.js
- calc_parity.py
- re
- render
- archetypes.js
- io
- archetype_costs.py
- o
- renderRollingMethodology
- Gs
- registry.py
- across-canada.js
- maritime_electric.py
- model_monitoring_issue.js
- model_monitoring.py
- QulliqScraper
- graphify_hook.py
- os
- n
- TariffCharge
- spark_gap.py
- TariffRecord
- aeso.py
- describe_downloads.py
- .__init__
- parse_tariff_pages
- _actual_rates
- pa
- showModal
- rate_history.py
- migrate_history.py
- Cn
- red_deer.py
- .update
- compareBlock
- main
- wa
- OntarioLDCScraper
- _large_user_fields
- renderMarketPricing
- HeritageGasScraper
- ._try_live_scrape
- ReportSource
- _o
- build_ontario_market.py
- DocumentPage
- generate_market_pricing.py
- _strings
- ro
- representative_models.py
- chart.js
- argparse
- renderMarketPricing
- extract_tariff_pages
- MarketDataError
- s
- ga_adjustments_fr
- renderHeatmapBasis
- ._handleEvent
- ._resize
- parse_hoep_averages
- main
- french_of
- saint_john_energy.py
- Yn
- parse_rpp_page
- downloads.js
- _build_model
- diff_runs
- _model_label_fr
- canonical_snapshot
- load_ga_reports
- yt
- _new_charge
- On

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

## Communities (144 total, 33 thin omitted)

### Community 0 - "BaseScraper"
Cohesion: 0.04
Nodes (31): BaseScraper, amendment_effective(), _iso(), newest_document_url(), _mb_lines(), _mb_section(), _iso(), parse_rates_page() (+23 more)

### Community 1 - "export_calculator.py"
Cohesion: 0.08
Nodes (26): _active_components(), build_calculator_config(), _compute_golden(), _detect_input_flags(), _has_annual_volume_variant(), _hex_or_none(), main(), _norm_unit() (+18 more)

### Community 2 - "enmax_power.py"
Cohesion: 0.11
Nodes (32): _build_record(), _cells(), _class_pages(), _class_values(), _ClassSpec, _component(), _date(), _flat() (+24 more)

### Community 3 - "app.js"
Cohesion: 0.14
Nodes (24): announceCopy(), applyBranding(), applySiteConfig(), buildSourceLookup(), clearAllFilters(), closeDropdowns(), closeOpenDropdown(), copyButton() (+16 more)

### Community 4 - "rate-history.js"
Cohesion: 0.08
Nodes (42): andList(), applyRoute(), attachRevisions(), buildLines(), buildSeries(), chargeName(), checkEvents(), checkKind() (+34 more)

### Community 5 - "calc-engine.js"
Cohesion: 0.06
Nodes (116): addUnique(), afterSubsidyRecord(), annualBandGroups(), applyTaxesRaw(), applyTaxLines(), asDate(), asOf(), blockPeriodEntry() (+108 more)

### Community 6 - "chart.umd.min.js"
Cohesion: 0.02
Nodes (88): addElements(), ae(), Ai(), beforeLayout(), bn(), bs(), bt(), buildTicks() (+80 more)

### Community 7 - "archive_ontario_price.py"
Cohesion: 0.05
Nodes (53): ApiResult, apply_lfda(), _by_month(), _check_days(), _check_hours(), _days(), describe_month(), download_reports() (+45 more)

### Community 8 - "NBPowerScraper"
Cohesion: 0.08
Nodes (10): _cents_total(), _clean(), _component(), _extract_total_from_merged_cell(), _money(), NBPowerScraper, _page_effective_date(), _section_rows() (+2 more)

### Community 9 - "a"
Cohesion: 0.04
Nodes (29): a(), afterDatasetsUpdate(), bo(), Eo(), et(), getLabelAndValue(), it(), j() (+21 more)

### Community 10 - "._energy_entries"
Cohesion: 0.11
Nodes (10): _connection_optional(), _criteria_text(), _is_conditional_credit(), _is_regulatory_rider(), _norm_class_name(), select_energy_classification(), _split_criteria(), _split_seasonal() (+2 more)

### Community 11 - "epcor_distribution.py"
Cohesion: 0.10
Nodes (32): _billing_demand(), _build_record(), _Cell, _check_eligibility(), _ClassSpec, _decimal(), discover_editions(), Edition (+24 more)

### Community 12 - "isNum"
Cohesion: 0.18
Nodes (31): addDays(), barTitle(), baseline(), changeCell(), changeText(), clean(), dollarText(), drawBar() (+23 more)

### Community 13 - "ntpc.py"
Cohesion: 0.08
Nodes (32): _base_components(), _Block, build_interruptible_record(), build_records(), _content(), _dollars_per_kwh(), _flat(), _Interruptible (+24 more)

### Community 14 - "models.js"
Cohesion: 0.10
Nodes (86): andList(), benchmarkUsable(), buildingName(), buildingsDetails(), byId(), cell(), cents(), changeText() (+78 more)

### Community 15 - "EnbridgeGasScraper"
Cohesion: 0.14
Nodes (19): _add(), check_complete(), ClassSpec, _Context, cra_carbon_evidence(), _dec(), _dollars(), Edition (+11 more)

### Community 16 - "re"
Cohesion: 0.10
Nodes (20): _billing_demand_rules(), _Cell, _Column, discover_documents(), _flat(), _footer_date(), _html_fragments(), _iso() (+12 more)

### Community 17 - "CentraGasScraper"
Cohesion: 0.08
Nodes (6): CentraGasScraper, build(), headline_for(), _cents(), GasClassSpec, _quarterly_rate_end()

### Community 18 - "ATCOGasScraper"
Cohesion: 0.08
Nodes (18): _amount(), comp(), _class_key(), ClassSpec, Commodity, _date(), DeemedValue, _flat() (+10 more)

### Community 19 - "EPCOROntarioGasScraper"
Cohesion: 0.08
Nodes (24): _cell_values(), _cents_to_dollars(), ClassSpec, _display(), EPCOROntarioGasScraper, comp(), find_rate_order_url(), _Line (+16 more)

### Community 20 - "fortisalberta.py"
Cohesion: 0.15
Nodes (25): _applicable(), _balancing_pool_rider(), _base_rider(), _charge(), _ClassSpec, _date(), _demand_rules(), _Document (+17 more)

### Community 21 - "fortisbc_electric.py"
Cohesion: 0.14
Nodes (35): _adopted_customer_charge(), _cents_to_dollars(), _component(), _customer_charge_component(), extract_schedule_pages(), _flatten(), FortisBCElectricScraper, _page_source() (+27 more)

### Community 22 - "build_alberta_market.py"
Cohesion: 0.12
Nodes (20): parse_metadata(), build(), get_summary(), check_hours(), csv_bytes(), expected_labels(), _load(), load_summary() (+12 more)

### Community 23 - "nl_hydro.py"
Cohesion: 0.07
Nodes (36): RateComponent, domestic_supply_credit(), finish(), flex_components(), g9_common(), positive(), voltage_credits(), comp() (+28 more)

### Community 24 - "FortisBCEnergyScraper"
Cohesion: 0.12
Nodes (7): AreaClassSpec, FortisBCEnergyScraper, comp(), comp(), comp(), comp(), comp()

### Community 25 - "extract_effective_date"
Cohesion: 0.08
Nodes (7): BCHydroScraper, schedule(), schedule(), add(), section(), SaskPowerScraper, extract_effective_date()

### Community 26 - "_build_model"
Cohesion: 0.11
Nodes (14): _after_subsidy_level(), _benchmark(), _bucket_stats(), _clean(), closest_to_median(), _energy_block(), find_outliers(), _loss_factor_summary() (+6 more)

### Community 27 - "Dn"
Cohesion: 0.07
Nodes (6): d(), Dn, kn(), q(), vn(), wn()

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
Cohesion: 0.13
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

### Community 35 - "epcor_energy_alberta.py"
Cohesion: 0.06
Nodes (34): parse_ders_page(), parse_sources(), ENMAXEnergyScraper, _next_data_strings(), parse_enmax_page(), parse_rate_schedule(), parse_schedule_charges(), parse_sources() (+26 more)

### Community 36 - "fn"
Cohesion: 0.06
Nodes (18): an(), _calculateBarValuePixels(), cn(), ct(), en(), fn, g(), fo() (+10 more)

### Community 37 - "drawPricePanel"
Cohesion: 0.15
Nodes (27): addYears(), chartSvg(), dateTicks(), dayNumber(), drawEvents(), drawPricePanel(), drawQuarterPanel(), gapLabel() (+19 more)

### Community 38 - "market_pricing.py"
Cohesion: 0.16
Nodes (11): _as_date(), get_market_tariff_metadata(), get_monthly_average(), get_monthly_series(), get_observed_bin(), historical_market_price(), load_ontario_market_pricing(), load_shape_price() (+3 more)

### Community 39 - "math"
Cohesion: 0.09
Nodes (20): clock_labels(), _aeso_bin_moment(), ArchetypeDataError, _calendar(), key(), _easter(), holiday_date(), holiday_dates() (+12 more)

### Community 40 - "calculator.js"
Cohesion: 0.18
Nodes (27): buildPairedRecord(), csvCell(), downloadCsv(), el(), engineNode(), engineText(), extractLatestLive(), filteredTariffs() (+19 more)

### Community 41 - "EnergirScraper"
Cohesion: 0.13
Nodes (9): EnergirScraper, component(), component(), component(), _long(), _month(), _month_end(), _quarter_end() (+1 more)

### Community 42 - "resource_monitor.py"
Cohesion: 0.07
Nodes (18): api_get(), _available_memory(), _cpu_counters(), Decision, _FileTime, Gate, no(), _kernel32() (+10 more)

### Community 44 - "l"
Cohesion: 0.11
Nodes (19): _calculateBarIndexPixels(), co(), dt(), _getAxis(), _getAxisCount(), getFirstScaleIdForIndexAxis(), getMaxOverflow(), _getRuler() (+11 more)

### Community 45 - "new_westminster.py"
Cohesion: 0.15
Nodes (10): _body(), find_bylaw_url(), _iso(), NewWestminsterScraper, _one(), parse_schedule(), add(), comp() (+2 more)

### Community 46 - "build_demand_records"
Cohesion: 0.12
Nodes (25): _energy_loss_factors(), _allowance_applies(), build_demand_records(), class_loss_factors(), _class_title(), Classification, classify_classification(), _cls_title() (+17 more)

### Community 48 - "As"
Cohesion: 0.11
Nodes (10): as(), As, beforeDatasetDraw(), beforeDatasetsDraw(), beforeDraw(), Ge(), os(), qa() (+2 more)

### Community 49 - "naka_power.py"
Cohesion: 0.10
Nodes (16): _base_components(), _between(), _communities(), find_rate_update_url(), find_schedule(), _iso(), NakaPowerScraper, parse_rate_update() (+8 more)

### Community 50 - "os"
Cohesion: 0.09
Nodes (18): api_url(), origin_repository(), parse_remote(), RepositoryError, resolve_repository(), server_url(), _user_agent(), content_hash() (+10 more)

### Community 51 - "Cr"
Cohesion: 0.09
Nodes (18): afterInit(), Bi(), br(), C(), Cr, fa(), $i(), ii() (+10 more)

### Community 52 - "spark-gap.js"
Cohesion: 0.11
Nodes (51): chart(), copText(), customer(), customerName(), dataItems(), dataNode(), detailsFor(), el() (+43 more)

### Community 54 - "calc_parity.py"
Cohesion: 0.09
Nodes (17): build_cases(), canonical(), digest(), engine_record(), _first_diff(), load_documents(), main(), model_groups() (+9 more)

### Community 55 - "re"
Cohesion: 0.03
Nodes (54): blank_overlap_indexes(), extract_handbook_pages(), current_tariff_link(), extract_schedule_pages(), _amount(), _component(), find_link(), find_rate_table_link() (+46 more)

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
Cohesion: 0.04
Nodes (50): archetype_costs_problems(), _band(), _brief(), build_archetype_costs(), _check_demand_wording(), config_problems(), _days(), _digest() (+42 more)

### Community 60 - "o"
Cohesion: 0.09
Nodes (30): translatePattern(), escapeCode(), parseClass(), quantifierAfter(), ci(), e(), fi(), g() (+22 more)

### Community 61 - "renderRollingMethodology"
Cohesion: 0.19
Nodes (28): albertaPending(), binRangeText(), dataSpan(), describeMarketChecks(), describeMonthNotes(), describeRevisions(), eraName(), formatCount() (+20 more)

### Community 63 - "registry.py"
Cohesion: 0.12
Nodes (10): dispatch_input_errors(), find_utility(), get_active_utilities(), get_utilities_by_province(), get_utility(), load_registry(), main(), monthly_price_utilities() (+2 more)

### Community 64 - "across-canada.js"
Cohesion: 0.19
Nodes (26): axisStep(), badge(), chartTitleText(), context(), conversionText(), currentSelection(), dataEl(), dataItems() (+18 more)

### Community 65 - "maritime_electric.py"
Cohesion: 0.10
Nodes (10): _amounts(), _expect_amounts(), _extract_pages(), MaritimeElectricScraper, _parse_date(), _require(), _schedule_date(), _schedule_sections() (+2 more)

### Community 66 - "model_monitoring_issue.js"
Cohesion: 0.18
Nodes (12): collectContext(), freshnessRegion(), fs, managedRegion(), path, reportWorkflow(), runPython(), { spawnSync } (+4 more)

### Community 67 - "model_monitoring.py"
Cohesion: 0.05
Nodes (47): _break_reasons(), customer(), _check_benchmark(), compare_models(), _cost_change(), _evidence(), _example_customer(), fingerprint() (+39 more)

### Community 69 - "graphify_hook.py"
Cohesion: 0.07
Nodes (37): build(), callflow_sections(), changed_in_head(), check_no_local_paths(), commit_outputs(), community_labels(), directory_rules(), existing_hook() (+29 more)

### Community 70 - "os"
Cohesion: 0.17
Nodes (8): download(), empty_document(), main(), merge(), parse(), refresh(), RevisionError, write()

### Community 73 - "n"
Cohesion: 0.09
Nodes (18): ar(), configure(), ei(), er(), He(), ir(), je(), ko() (+10 more)

### Community 74 - "TariffCharge"
Cohesion: 0.11
Nodes (12): _add_footnote_credits(), _alternatives(), _component(), _connection_pair(), _connection_part(), _deinterleave_heading(), close_class(), _promote_interval_transmission() (+4 more)

### Community 76 - "spark_gap.py"
Cohesion: 0.05
Nodes (53): _band(), _brief_utility(), build_spark_gap(), _cents_per_kwh(), _choices(), compare(), config_problems(), _date_ok() (+45 more)

### Community 82 - "TariffRecord"
Cohesion: 0.02
Nodes (30): TariffRecord, AESOScraper, ATCOElectricScraper, ATCOGasScraper, ENMAXPowerScraper, FortisAlbertaScraper, HydroQuebecScraper, build() (+22 more)

### Community 84 - "aeso.py"
Cohesion: 0.19
Nodes (7): AESOVerificationError, metadata_document(), parse_pool_price_csv(), report_csv_url(), _today(), verify_recent_prices(), get_hours()

### Community 86 - "describe_downloads.py"
Cohesion: 0.19
Nodes (8): build(), describe(), DescribeError, fetch_releases(), _get(), main(), published_packages(), releases_page()

### Community 87 - ".__init__"
Cohesion: 0.05
Nodes (7): DirectEnergyRegulatedScraper, EPCORGasScraper, find_bylaw_url(), _iso(), parse_bylaw(), schedule_a_effective(), SummerlandScraper

### Community 88 - "parse_tariff_pages"
Cohesion: 0.11
Nodes (14): _approved_copies(), _complete_run(), _cover_case_number(), _dedupe_classifications(), _iso(), numbering_gap(), parse_tariff_pages(), flush_allowance() (+6 more)

### Community 89 - "_actual_rates"
Cohesion: 0.17
Nodes (10): _actual_rates(), _cell(), _clean(), _month_columns(), parse_ga_deferral(), parse_ga_kwh(), parse_ga_mwh(), parse_ga_recovery() (+2 more)

### Community 90 - "pa"
Cohesion: 0.10
Nodes (12): aa(), ca(), da(), ga(), ha(), K(), la(), pa (+4 more)

### Community 91 - "showModal"
Cohesion: 0.13
Nodes (36): addToComparison(), buildMarketCallout(), buildSourceSection(), capitalize(), cardCopyText(), chargeHtml(), cleanNotes(), codeName() (+28 more)

### Community 92 - "rate_history.py"
Cohesion: 0.26
Nodes (6): _check_list(), _component_matches(), _full(), line_components(), record_selected(), series_problems()

### Community 93 - "migrate_history.py"
Cohesion: 0.11
Nodes (11): _assets(), check_database(), copy_packages(), fetch(), GitHub, main(), migrate(), MigrationError (+3 more)

### Community 95 - "red_deer.py"
Cohesion: 0.15
Nodes (10): build_records(), _flat(), _iso(), parse_delivery_page(), parse_rolr_page(), parse_schedule_a(), parse_schedule_d(), _quarter() (+2 more)

### Community 96 - ".update"
Cohesion: 0.16
Nodes (4): Gn(), oo(), so(), u()

### Community 97 - "compareBlock"
Cohesion: 0.38
Nodes (7): compareBlock(), fillSelect(), lineOption(), orList(), sortedLines(), syncTariffChooser(), typeRank()

### Community 98 - "main"
Cohesion: 0.15
Nodes (8): gas_levels(), main(), parse_args(), _read(), render_document(), serialize_hoep(), serialize_monthly(), write_outputs()

### Community 99 - "wa"
Cohesion: 0.09
Nodes (12): b(), ba(), buildLookupTable(), _generate(), _getTimestampsForTable(), initOffsets(), Ma(), rt() (+4 more)

### Community 100 - "OntarioLDCScraper"
Cohesion: 0.08
Nodes (6): clean_zone(), oeb_distributor_for_registry(), OntarioLDCScraper, energy(), _slug(), _zone_default()

### Community 101 - "_large_user_fields"
Cohesion: 0.18
Nodes (6): _fixed_variant_groups(), _large_user_fields(), hits(), _large_user_match(), _unmarked_fixed_variants(), _variants_blocker()

### Community 102 - "renderMarketPricing"
Cohesion: 0.35
Nodes (13): fixed(), getFilteredSurface(), getMarketControls(), heatmapColor(), heatmapValuesTable(), hourLabel(), marketMonths(), marketWindowLabel() (+5 more)

### Community 104 - "HeritageGasScraper"
Cohesion: 0.13
Nodes (5): describe_response(), _gcrr_end(), HeritageGasScraper, comp(), _month_end()

### Community 105 - "._try_live_scrape"
Cohesion: 0.13
Nodes (7): amendment_pattern(), GrandForksScraper, newest_media_url(), parse_schedule(), comp(), _prices(), schedule_g()

### Community 106 - "ReportSource"
Cohesion: 0.24
Nodes (6): _best_versions(), _cache_folder(), load_hoep_averages(), parse_listing(), ReportSource, _yearly_files()

### Community 107 - "_o"
Cohesion: 0.10
Nodes (7): getCenterPoint(), gn, inRange(), No(), _o, tooltipPosition(), tt()

### Community 108 - "build_ontario_market.py"
Cohesion: 0.09
Nodes (37): assemble(), build(), Build, build_bins(), add(), _cents(), _check_hoep_days(), choose_window() (+29 more)

### Community 109 - "DocumentPage"
Cohesion: 0.04
Nodes (11): EPCORDistributionScraper, NewfoundlandPowerScraper, add(), NovaScotiaPowerScraper, tiers(), demand_component(), transformer_credit(), amounts() (+3 more)

### Community 111 - "generate_market_pricing.py"
Cohesion: 0.16
Nodes (18): build_document(), build_surface(), check_complete(), check_ga_units(), check_hoep_unit(), coverage(), cross_check_hoep(), day_type() (+10 more)

### Community 115 - "representative_models.py"
Cohesion: 0.04
Nodes (53): _load_documents(), export_representative_models(), start_model_receipt(), repository_or_none(), _archetype_context(), _archetype_summary(), _block_period_problem(), block_periods_config() (+45 more)

### Community 116 - "chart.js"
Cohesion: 0.17
Nodes (11): files, integrity, license, retrieved, source, version, chart.js/chart.umd.min.js, chart.js/LICENSE.md (+3 more)

### Community 117 - "argparse"
Cohesion: 0.05
Nodes (30): main(), print_diff_report(), build_revisions(), derive_provenance(), export_all(), export_archetype_costs(), export_calculator_config(), export_rate_history_revisions() (+22 more)

### Community 118 - "renderMarketPricing"
Cohesion: 0.16
Nodes (22): applyMarketSchema(), centsText(), formatMonthKey(), hasAlbertaMarketData(), hasObservedMarketData(), hasRollingMarketData(), marketChartCanvas(), marketDoc() (+14 more)

### Community 120 - "MarketDataError"
Cohesion: 0.22
Nodes (9): _cell_number(), check_years(), load_hoep(), MarketDataError, _number(), _parse_date(), parse_hoep_csv(), parse_hoep_page() (+1 more)

### Community 121 - "s"
Cohesion: 0.08
Nodes (23): average(), Ce(), cs(), dataset(), ds(), fe(), fr(), fs() (+15 more)

### Community 122 - "ga_adjustments_fr"
Cohesion: 0.18
Nodes (6): and_list(), ga_adjustments_fr(), _heatmap_basis_fr(), _month_fr(), _rates_fr(), _with_french()

### Community 123 - "renderHeatmapBasis"
Cohesion: 0.22
Nodes (10): dayAfter(), formatMarketDate(), formatMarketDay(), joinNodes(), monthNotes(), pendingMonths(), renderHeatmapBasis(), renderRollingWindow() (+2 more)

### Community 126 - "parse_hoep_averages"
Cohesion: 0.40
Nodes (3): _find_text(), parse_hoep_averages(), _parse_xml()

### Community 127 - "main"
Cohesion: 0.33
Nodes (4): http_get(), main(), parse_args(), write_document()

### Community 128 - "french_of"
Cohesion: 0.07
Nodes (22): runs_in_band(), day(), percent(), _archetype_set(), _dates_text_fr(), _decided_fr(), _energy_estimate(), failed() (+14 more)

### Community 129 - "saint_john_energy.py"
Cohesion: 0.12
Nodes (12): _applicability(), _cents(), _Class, _class_blocks(), _energy_rows(), find_manual_url(), _iso(), manual_revision() (+4 more)

### Community 131 - "parse_rpp_page"
Cohesion: 0.16
Nodes (12): _cents(), _kwh_threshold(), _num(), OEBDataError, parse_bill_data(), _parse_rpp_date(), parse_rpp_page(), season() (+4 more)

### Community 132 - "downloads.js"
Cohesion: 0.48
Nodes (11): checkHelp(), count(), el(), filesTable(), link(), load(), notice(), releasesFallback() (+3 more)

### Community 133 - "_build_model"
Cohesion: 0.03
Nodes (60): price_record_at_level(), finish(), _after_subsidy_record(), skip(), _annual_band_groups(), apply_tax_lines(), apply_usage_bounds(), _band_limits() (+52 more)

### Community 135 - "_model_label_fr"
Cohesion: 0.40
Nodes (3): _model_label(), _model_label_fr(), _segment_fr()

### Community 147 - "_new_charge"
Cohesion: 0.22
Nodes (8): _condition(), _kind(), _new_charge(), add_line(), extend_tail(), _parse_value(), _tail_split(), _unit()

## Knowledge Gaps
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TariffRecord` connect `TariffRecord` to `BaseScraper`, `saint_john_energy.py`, `enmax_power.py`, `canonical_snapshot`, `NBPowerScraper`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `extract_effective_date`, `epcor_energy_alberta.py`, `EnergirScraper`, `new_westminster.py`, `build_demand_records`, `.parse_pages`, `naka_power.py`, `re`, `maritime_electric.py`, `QulliqScraper`, `aeso.py`, `.__init__`, `red_deer.py`, `OntarioLDCScraper`, `HeritageGasScraper`, `._try_live_scrape`, `DocumentPage`, `.parse_pages`, `argparse`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **Are the 78 inferred relationships involving `TariffRecord` (e.g. with `canonical_snapshot()` and `main()`) actually correct?**
  _`TariffRecord` has 78 INFERRED edges - model-reasoned connections that need verification._
- **Should `BaseScraper` be split into smaller, more focused modules?**
  _Cohesion score 0.036048458583669854 - nodes in this community are weakly interconnected._
- **Why does `RateComponent` connect `nl_hydro.py` to `BaseScraper`, `saint_john_energy.py`, `enmax_power.py`, `NBPowerScraper`, `._energy_entries`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `FortisBCEnergyScraper`, `extract_effective_date`, `epcor_energy_alberta.py`, `EnergirScraper`, `new_westminster.py`, `build_demand_records`, `.parse_pages`, `naka_power.py`, `re`, `maritime_electric.py`, `QulliqScraper`, `TariffCharge`, `TariffRecord`, `aeso.py`, `.__init__`, `red_deer.py`, `OntarioLDCScraper`, `HeritageGasScraper`, `._try_live_scrape`, `DocumentPage`, `.parse_pages`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `RateComponent` (e.g. with `AESOScraper` and `ATCOElectricScraper`) actually correct?**
  _`RateComponent` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `export_calculator.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08325624421831637 - nodes in this community are weakly interconnected._
- **Why does `DocumentPage` connect `DocumentPage` to `BaseScraper`, `saint_john_energy.py`, `enmax_power.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `extract_effective_date`, `epcor_energy_alberta.py`, `new_westminster.py`, `build_demand_records`, `naka_power.py`, `re`, `maritime_electric.py`, `TariffRecord`, `.__init__`, `parse_tariff_pages`, `red_deer.py`, `._try_live_scrape`, `extract_tariff_pages`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._