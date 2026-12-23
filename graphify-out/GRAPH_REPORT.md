# Graph Report - canada-utility-costs  (2026-12-23)

## Corpus Check
- 113 files · ~488,239 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .css 9, (none) 4)

## Summary
- 5069 nodes · 14762 edges · 156 communities (116 shown, 40 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 497 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f8b9fc6f`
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
- representative_models.py
- Dn
- phrase
- export_packages.py
- i18n.js
- preserve_ieso_reports.py
- .mark_fallback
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
- parse_schedule
- build_demand_records
- .parse_pages
- archetype_costs.py
- naka_power.py
- os
- Cr
- spark-gap.js
- calc_parity.py
- re
- render
- archetypes.js
- io
- .price_fuel
- o
- renderRollingMethodology
- Gs
- DocumentPage
- across-canada.js
- maritime_electric.py
- model_monitoring_issue.js
- model_monitoring.py
- QulliqScraper
- graphify_hook.py
- coverage_report
- n
- Classification
- spark_gap.py
- extract_pdf_pages
- calendar
- describe_downloads.py
- .__init__
- oeb_tariff.py
- MarketDataError
- pa
- showModal
- rate_history.py
- migrate_history.py
- Cn
- red_deer.py
- .update
- compareBlock
- gas_runs
- wa
- OntarioLDCScraper
- .__init__
- renderMarketPricing
- HeritageGasScraper
- ._try_live_scrape
- YukonEnergyScraper
- _o
- build_ontario_market.py
- DocumentPage
- generate_market_pricing.py
- _strings
- .parse_pages
- ro
- Any
- chart.js
- argparse
- renderMarketPricing
- extract_tariff_pages
- Store
- s
- ga_adjustments_fr
- renderHeatmapBasis
- ._handleEvent
- .notifyPlugins
- market_quarterly.py
- status
- french_of
- SaintJohnEnergyScraper
- Yn
- parse_rpp_page
- downloads.js
- _build_model
- ManitobaHydroScraper
- electricity_region
- main
- spark_gap_problems
- yt
- medicine_hat.py
- build_spark_gap
- .getDatasetMeta
- Gate
- write_spark_gap
- ATCOElectricScraper
- _energy_estimate
- DirectEnergyRegulatedScraper
- class_loss_factors
- extract_handbook_pages
- SiteApiSource
- On
- callflow_sections
- _load_generator
- _load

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

## Communities (156 total, 40 thin omitted)

### Community 0 - "BaseScraper"
Cohesion: 0.04
Nodes (28): BaseScraper, _flat(), _grid(), _soup_text(), _schedule_sections(), find_bylaw_url(), find_bylaw_url(), _Class (+20 more)

### Community 1 - "export_calculator.py"
Cohesion: 0.10
Nodes (24): _active_components(), build_calculator_config(), _compute_golden(), demand_interval_for_record(), _detect_input_flags(), _has_annual_volume_variant(), _hex_or_none(), load_demand_intervals() (+16 more)

### Community 2 - "enmax_power.py"
Cohesion: 0.10
Nodes (33): _build_record(), _cells(), _class_pages(), _class_values(), _ClassSpec, _component(), _date(), extract_schedule_pages() (+25 more)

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
Nodes (100): addElements(), ae(), Ai(), as(), beforeDatasetDraw(), beforeDatasetsDraw(), beforeDraw(), beforeLayout() (+92 more)

### Community 7 - "archive_ontario_price.py"
Cohesion: 0.08
Nodes (41): ApiResult, apply_lfda(), _by_month(), _check_days(), _check_hours(), _days(), describe_month(), download_reports() (+33 more)

### Community 8 - "NBPowerScraper"
Cohesion: 0.08
Nodes (12): _cents_total(), _clean(), _component(), _extract_total_from_merged_cell(), _money(), NBPowerScraper, _page_effective_date(), _section_rows() (+4 more)

### Community 9 - "a"
Cohesion: 0.05
Nodes (23): a(), afterDatasetsUpdate(), determineDataLimits(), Eo(), j(), ja(), ki(), nt() (+15 more)

### Community 10 - "._energy_entries"
Cohesion: 0.09
Nodes (12): _connection_optional(), _criteria_text(), _is_conditional_credit(), _is_regulatory_rider(), _norm_class_name(), select_energy_classification(), _slug(), _split_criteria() (+4 more)

### Community 11 - "epcor_distribution.py"
Cohesion: 0.09
Nodes (33): _billing_demand(), _build_record(), _Cell, _check_eligibility(), _ClassSpec, _decimal(), discover_editions(), Edition (+25 more)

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
Cohesion: 0.16
Nodes (17): _add(), check_complete(), ClassSpec, _Context, cra_carbon_evidence(), _dec(), _dollars(), Edition (+9 more)

### Community 16 - "re"
Cohesion: 0.14
Nodes (19): _billing_demand_rules(), _Cell, _Column, discover_documents(), _flat(), _footer_date(), _html_fragments(), _iso() (+11 more)

### Community 17 - "CentraGasScraper"
Cohesion: 0.08
Nodes (6): CentraGasScraper, build(), headline_for(), _cents(), GasClassSpec, _quarterly_rate_end()

### Community 18 - "ATCOGasScraper"
Cohesion: 0.08
Nodes (15): _amount(), comp(), _class_key(), ClassSpec, Commodity, _date(), DeemedValue, _int() (+7 more)

### Community 19 - "EPCOROntarioGasScraper"
Cohesion: 0.08
Nodes (24): _cell_values(), _cents_to_dollars(), ClassSpec, _display(), EPCOROntarioGasScraper, comp(), find_rate_order_url(), _Line (+16 more)

### Community 20 - "fortisalberta.py"
Cohesion: 0.15
Nodes (25): _applicable(), _balancing_pool_rider(), _base_rider(), _charge(), _ClassSpec, _date(), _demand_rules(), _Document (+17 more)

### Community 21 - "fortisbc_electric.py"
Cohesion: 0.12
Nodes (35): _adopted_customer_charge(), _cents_to_dollars(), _component(), _customer_charge_component(), extract_schedule_pages(), _flatten(), FortisBCElectricScraper, _page_source() (+27 more)

### Community 22 - "build_alberta_market.py"
Cohesion: 0.08
Nodes (26): AESOVerificationError, metadata_document(), parse_metadata(), parse_pool_price_csv(), report_csv_url(), _today(), verify_recent_prices(), build() (+18 more)

### Community 23 - "nl_hydro.py"
Cohesion: 0.12
Nodes (24): _basic_components(), _billing_conditions(), _cents(), _clean(), _demand_components(), _diesel_energy(), _eligibility(), _energy_components() (+16 more)

### Community 25 - "extract_effective_date"
Cohesion: 0.06
Nodes (21): RateComponent, BCHydroScraper, schedule(), schedule(), value(), add(), section(), comp() (+13 more)

### Community 26 - "representative_models.py"
Cohesion: 0.05
Nodes (37): _band(), _after_subsidy_level(), apply_tax_lines(), _archetype_context(), _band_limits(), _benchmark(), _bucket_stats(), _build_model() (+29 more)

### Community 27 - "Dn"
Cohesion: 0.06
Nodes (9): d(), Dn, Ge(), jo(), kn(), q(), vn(), wn() (+1 more)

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
Cohesion: 0.14
Nodes (8): _atomic_write(), _descriptor(), main(), preserve(), RawReportSource, RawStore, _read_object(), _report_url()

### Community 32 - ".mark_fallback"
Cohesion: 0.05
Nodes (11): HydroQuebecScraper, domestic_supply_credit(), finish(), flex_components(), g9_common(), positive(), voltage_credits(), build() (+3 more)

### Community 33 - "el"
Cohesion: 0.15
Nodes (31): buildRegulatedChooser(), button(), chartEvents(), chartWidth(), csvCell(), downloadCsv(), el(), eventsBlock() (+23 more)

### Community 34 - "coverage_gate.py"
Cohesion: 0.09
Nodes (24): active_utilities(), _day(), document_update_dates(), _escape(), evaluate(), format_report(), format_summary(), freshness_exemption() (+16 more)

### Community 35 - "epcor_energy_alberta.py"
Cohesion: 0.08
Nodes (32): parse_ders_page(), parse_sources(), _next_data_strings(), parse_enmax_page(), parse_rate_schedule(), parse_schedule_charges(), parse_sources(), parse_business_page() (+24 more)

### Community 36 - "fn"
Cohesion: 0.06
Nodes (16): an(), _calculateBarValuePixels(), cn(), en(), fn, g(), fo(), hn() (+8 more)

### Community 37 - "drawPricePanel"
Cohesion: 0.15
Nodes (27): addYears(), chartSvg(), dateTicks(), dayNumber(), drawEvents(), drawPricePanel(), drawQuarterPanel(), gapLabel() (+19 more)

### Community 38 - "market_pricing.py"
Cohesion: 0.16
Nodes (11): _as_date(), get_market_tariff_metadata(), get_monthly_average(), get_monthly_series(), get_observed_bin(), historical_market_price(), load_ontario_market_pricing(), load_shape_price() (+3 more)

### Community 39 - "math"
Cohesion: 0.09
Nodes (20): clock_labels(), _aeso_bin_moment(), archetype_fingerprint(), ArchetypeDataError, ArchetypeSet, _calendar(), _easter(), holiday_date() (+12 more)

### Community 40 - "calculator.js"
Cohesion: 0.18
Nodes (27): buildPairedRecord(), csvCell(), downloadCsv(), el(), engineNode(), engineText(), extractLatestLive(), filteredTariffs() (+19 more)

### Community 41 - "EnergirScraper"
Cohesion: 0.13
Nodes (9): EnergirScraper, component(), component(), component(), _long(), _month(), _month_end(), _quarter_end() (+1 more)

### Community 42 - "resource_monitor.py"
Cohesion: 0.15
Nodes (12): api_get(), _available_memory(), _cpu_counters(), _FileTime, _kernel32(), main(), _MemoryStatus, Policy (+4 more)

### Community 44 - "l"
Cohesion: 0.12
Nodes (19): _calculateBarIndexPixels(), co(), dt(), _getAxis(), _getAxisCount(), getFirstScaleIdForIndexAxis(), getMaxOverflow(), _getRuler() (+11 more)

### Community 45 - "parse_schedule"
Cohesion: 0.24
Nodes (8): _body(), _iso(), _one(), parse_schedule(), add(), comp(), rider_components(), _riders()

### Community 46 - "build_demand_records"
Cohesion: 0.17
Nodes (12): build_demand_records(), classify_classification(), _demand_bounds(), exclusion_reason(), market_energy_component(), _name_bounds(), _norm_name(), _num() (+4 more)

### Community 47 - ".parse_pages"
Cohesion: 0.15
Nodes (3): LibertyGasNBScraper, comp(), _month_end()

### Community 48 - "archetype_costs.py"
Cohesion: 0.08
Nodes (25): archetype_costs_problems(), build_archetype_costs(), _check_demand_wording(), config_problems(), _digest(), format_summary(), _hour_ranges_problem(), hourly_fingerprint() (+17 more)

### Community 49 - "naka_power.py"
Cohesion: 0.10
Nodes (16): _base_components(), _between(), _communities(), find_rate_update_url(), find_schedule(), _iso(), NakaPowerScraper, parse_rate_update() (+8 more)

### Community 50 - "os"
Cohesion: 0.06
Nodes (26): api_url(), origin_repository(), parse_remote(), repository_or_none(), RepositoryError, resolve_repository(), server_url(), _user_agent() (+18 more)

### Community 51 - "Cr"
Cohesion: 0.09
Nodes (19): afterInit(), Bi(), br(), C(), Cr, fa(), $i(), ii() (+11 more)

### Community 52 - "spark-gap.js"
Cohesion: 0.11
Nodes (51): chart(), copText(), customer(), customerName(), dataItems(), dataNode(), detailsFor(), el() (+43 more)

### Community 54 - "calc_parity.py"
Cohesion: 0.19
Nodes (9): canonical(), digest(), engine_record(), _first_diff(), load_documents(), main(), _open_engine_page(), _quote() (+1 more)

### Community 55 - "re"
Cohesion: 0.03
Nodes (55): group_schedules(), _heading(), current_tariff_link(), _amount(), _component(), find_link(), find_rate_table_link(), _flat() (+47 more)

### Community 56 - "render"
Cohesion: 0.22
Nodes (26): buildMarketChooser(), buildModelChooser(), buildTariffChooser(), byId(), chooseModel(), clearChart(), defaultLevel(), ensureChooser() (+18 more)

### Community 57 - "archetypes.js"
Cohesion: 0.17
Nodes (37): badge(), buildingName(), cell(), chart(), chartLabel(), codeLabel(), compose(), dataElement() (+29 more)

### Community 58 - "io"
Cohesion: 0.08
Nodes (20): _csv(), rate_table_words(), extract_pdf_tables(), read_csv_rows(), csv_bytes(), load_hoep_csv(), main(), parse_args() (+12 more)

### Community 59 - ".price_fuel"
Cohesion: 0.07
Nodes (22): _brief(), _days(), _effective(), enmax_class(), _Fail, _fuel_out(), _no_live_class(), _not_computable() (+14 more)

### Community 60 - "o"
Cohesion: 0.09
Nodes (31): translatePattern(), escapeCode(), parseClass(), quantifierAfter(), ci(), e(), fi(), g() (+23 more)

### Community 61 - "renderRollingMethodology"
Cohesion: 0.19
Nodes (28): albertaPending(), binRangeText(), dataSpan(), describeMarketChecks(), describeMonthNotes(), describeRevisions(), eraName(), formatCount() (+20 more)

### Community 63 - "DocumentPage"
Cohesion: 0.10
Nodes (6): NewfoundlandPowerScraper, add(), parse_bylaw(), parse_manual(), record(), DocumentPage

### Community 64 - "across-canada.js"
Cohesion: 0.19
Nodes (26): axisStep(), badge(), chartTitleText(), context(), conversionText(), currentSelection(), dataEl(), dataItems() (+18 more)

### Community 65 - "maritime_electric.py"
Cohesion: 0.12
Nodes (7): _expect_amounts(), _extract_pages(), MaritimeElectricScraper, component(), record(), _require(), _section()

### Community 66 - "model_monitoring_issue.js"
Cohesion: 0.18
Nodes (12): collectContext(), freshnessRegion(), fs, managedRegion(), path, reportWorkflow(), runPython(), { spawnSync } (+4 more)

### Community 67 - "model_monitoring.py"
Cohesion: 0.10
Nodes (23): _break_reasons(), customer(), _check_benchmark(), compare_models(), _cost_change(), _example_customer(), fingerprint(), generation_receipt() (+15 more)

### Community 69 - "graphify_hook.py"
Cohesion: 0.11
Nodes (24): build(), changed_in_head(), check_no_local_paths(), commit_outputs(), community_labels(), digest(), directory_rules(), export_views() (+16 more)

### Community 70 - "coverage_report"
Cohesion: 0.07
Nodes (18): build_cases(), model_groups(), model_levels(), python_result(), _brief(), coverage_report(), gas_volume_unit(), interim_entry() (+10 more)

### Community 73 - "n"
Cohesion: 0.09
Nodes (17): ar(), configure(), er(), He(), ir(), je(), ko(), lr (+9 more)

### Community 74 - "Classification"
Cohesion: 0.13
Nodes (14): _add_footnote_credits(), _allowance_applies(), _alternatives(), _class_title(), Classification, _cls_title(), connection_printed(), _promote_interval_transmission() (+6 more)

### Community 76 - "spark_gap.py"
Cohesion: 0.16
Nodes (14): _brief_utility(), compare(), _efficiencies(), _median_or_none(), _pairs(), _price(), _prices_out(), _ratio() (+6 more)

### Community 82 - "extract_pdf_pages"
Cohesion: 0.03
Nodes (11): describe_response(), ENMAXPowerScraper, EPCOREnergyAlbertaScraper, FortisAlbertaScraper, GrandForksScraper, LethbridgeScraper, NewWestminsterScraper, PentictonScraper (+3 more)

### Community 84 - "calendar"
Cohesion: 0.10
Nodes (17): _evidence(), freshness_report(), _held_until_monthly_price(), model_cost_quarterly(), _monthly_occurrences(), _monthly_price_check(), next_scheduled(), _quarter() (+9 more)

### Community 86 - "describe_downloads.py"
Cohesion: 0.21
Nodes (8): build(), describe(), DescribeError, fetch_releases(), _get(), main(), published_packages(), releases_page()

### Community 87 - ".__init__"
Cohesion: 0.05
Nodes (5): ATCOGasScraper, ENMAXEnergyScraper, EPCORGasScraper, MedicineHatScraper, NelsonHydroScraper

### Community 88 - "oeb_tariff.py"
Cohesion: 0.08
Nodes (27): _approved_copies(), _component(), _condition(), _connection_pair(), _connection_part(), _cover_case_number(), _dedupe_classifications(), _deinterleave_heading() (+19 more)

### Community 89 - "MarketDataError"
Cohesion: 0.09
Nodes (24): _actual_rates(), _cell(), _cell_number(), check_ga_units(), check_hoep_unit(), check_years(), _clean(), _find_text() (+16 more)

### Community 90 - "pa"
Cohesion: 0.10
Nodes (14): aa(), ca(), da(), ei(), ga(), ha(), K(), la() (+6 more)

### Community 91 - "showModal"
Cohesion: 0.13
Nodes (36): addToComparison(), buildMarketCallout(), buildSourceSection(), capitalize(), cardCopyText(), chargeHtml(), cleanNotes(), codeName() (+28 more)

### Community 92 - "rate_history.py"
Cohesion: 0.26
Nodes (6): _check_list(), _component_matches(), _full(), line_components(), record_selected(), series_problems()

### Community 93 - "migrate_history.py"
Cohesion: 0.07
Nodes (28): _blob(), _check_integrity(), _columns(), _connect_readonly(), _escape(), _file_sha256(), format_error(), format_notice() (+20 more)

### Community 95 - "red_deer.py"
Cohesion: 0.15
Nodes (10): build_records(), _flat(), _iso(), parse_delivery_page(), parse_rolr_page(), parse_schedule_a(), parse_schedule_d(), _quarter() (+2 more)

### Community 97 - "compareBlock"
Cohesion: 0.38
Nodes (7): compareBlock(), fillSelect(), lineOption(), orList(), sortedLines(), syncTariffChooser(), typeRank()

### Community 98 - "gas_runs"
Cohesion: 0.20
Nodes (5): electricity_levels(), gas_levels(), gas_runs(), heating_value(), _same_number()

### Community 99 - "wa"
Cohesion: 0.09
Nodes (11): b(), ba(), buildLookupTable(), _generate(), _getTimestampsForTable(), initOffsets(), Ma(), rt() (+3 more)

### Community 100 - "OntarioLDCScraper"
Cohesion: 0.07
Nodes (10): clean_zone(), clear_oeb_cache(), oeb_distributor_for_registry(), OntarioLDCScraper, energy(), make_vol_delivery(), preview(), split_oeb_distributor() (+2 more)

### Community 101 - ".__init__"
Cohesion: 0.09
Nodes (12): enbridge_heating_value(), apply_usage_bounds(), bands_for_demand(), compose_pairs(), _kw(), large_user_config(), _large_user_fields(), hits() (+4 more)

### Community 102 - "renderMarketPricing"
Cohesion: 0.35
Nodes (13): fixed(), getFilteredSurface(), getMarketControls(), heatmapColor(), heatmapValuesTable(), hourLabel(), marketMonths(), marketWindowLabel() (+5 more)

### Community 104 - "HeritageGasScraper"
Cohesion: 0.18
Nodes (4): _gcrr_end(), HeritageGasScraper, comp(), _month_end()

### Community 105 - "._try_live_scrape"
Cohesion: 0.15
Nodes (8): amendment_effective(), amendment_pattern(), _iso(), newest_document_url(), newest_media_url(), parse_schedule(), _prices(), schedule_g()

### Community 107 - "_o"
Cohesion: 0.09
Nodes (7): getCenterPoint(), gn, inRange(), No(), _o, tooltipPosition(), tt()

### Community 108 - "build_ontario_market.py"
Cohesion: 0.08
Nodes (40): key(), assemble(), build(), Build, build_bins(), add(), _cents(), _check_hoep_days() (+32 more)

### Community 109 - "DocumentPage"
Cohesion: 0.04
Nodes (7): TariffRecord, AESOScraper, NovaScotiaPowerScraper, amounts(), numeric_line(), rider_row(), TorontoHydroScraper

### Community 111 - "generate_market_pricing.py"
Cohesion: 0.09
Nodes (26): _best_versions(), build_document(), build_surface(), _cache_folder(), check_complete(), coverage(), cross_check_hoep(), day_type() (+18 more)

### Community 115 - "Any"
Cohesion: 0.05
Nodes (37): prepared_config(), _load_documents(), _archetype_summary(), _block_period_problem(), block_periods_config(), bucket_of(), build_models(), _clean() (+29 more)

### Community 116 - "chart.js"
Cohesion: 0.17
Nodes (11): files, integrity, license, retrieved, source, version, chart.js/chart.umd.min.js, chart.js/LICENSE.md (+3 more)

### Community 117 - "argparse"
Cohesion: 0.03
Nodes (48): diff_runs(), get_snapshots_for_run(), main(), print_diff_report(), build_revisions(), derive_provenance(), export_all(), export_archetype_costs() (+40 more)

### Community 118 - "renderMarketPricing"
Cohesion: 0.16
Nodes (22): applyMarketSchema(), centsText(), formatMonthKey(), hasAlbertaMarketData(), hasObservedMarketData(), hasRollingMarketData(), marketChartCanvas(), marketDoc() (+14 more)

### Community 120 - "Store"
Cohesion: 0.17
Nodes (3): Store, wait_for_admission(), check()

### Community 121 - "s"
Cohesion: 0.06
Nodes (25): As, average(), Ce(), cs(), dataset(), ds(), fe(), fr() (+17 more)

### Community 122 - "ga_adjustments_fr"
Cohesion: 0.25
Nodes (4): and_list(), ga_adjustments_fr(), _rates_fr(), _with_french()

### Community 123 - "renderHeatmapBasis"
Cohesion: 0.22
Nodes (10): dayAfter(), formatMarketDate(), formatMarketDay(), joinNodes(), monthNotes(), pendingMonths(), renderHeatmapBasis(), renderRollingWindow() (+2 more)

### Community 126 - "market_quarterly.py"
Cohesion: 0.15
Nodes (10): build_document(), complete_quarters(), hour_weighted_mean(), _month(), _number(), quarter_months(), quarter_of(), QuarterlyError (+2 more)

### Community 127 - "status"
Cohesion: 0.13
Nodes (13): existing_hook(), hook_bytes(), hook_command(), hook_path(), install(), is_owned(), is_within(), make_executable() (+5 more)

### Community 128 - "french_of"
Cohesion: 0.08
Nodes (15): day(), money(), percent(), _dates_text_fr(), _decided_fr(), _estimate_assumptions(), _estimate_method_text(), _fr_count() (+7 more)

### Community 131 - "parse_rpp_page"
Cohesion: 0.19
Nodes (11): _cents(), _kwh_threshold(), _num(), OEBDataError, parse_bill_data(), _parse_rpp_date(), parse_rpp_page(), season() (+3 more)

### Community 132 - "downloads.js"
Cohesion: 0.48
Nodes (11): checkHelp(), count(), el(), filesTable(), link(), load(), notice(), releasesFallback() (+3 more)

### Community 133 - "_build_model"
Cohesion: 0.04
Nodes (42): price_record_at_level(), finish(), _project_prep(), _project_priced(), _after_subsidy_record(), skip(), _annual_band_groups(), block_period_entry() (+34 more)

### Community 134 - "ManitobaHydroScraper"
Cohesion: 0.12
Nodes (5): ManitobaHydroScraper, _mb_assign_blocks(), _mb_assign_demand_blocks(), _mb_section(), _mb_stamp()

### Community 135 - "electricity_region"
Cohesion: 0.15
Nodes (14): _band(), _cents_per_kwh(), _choices(), electricity_region(), gas_region(), _level(), _model_problem(), _models() (+6 more)

### Community 136 - "main"
Cohesion: 0.17
Nodes (8): input_checks(), main(), manual_update_reviews(), read_evidence_archive(), read_json(), _replace_text(), save_cost_quarterly(), write_json()

### Community 137 - "spark_gap_problems"
Cohesion: 0.17
Nodes (9): latest_oil_month(), months_between(), _not_available(), oil_region(), _oil_tax_factor(), spark_gap_problems(), stale_reviews(), walk() (+1 more)

### Community 140 - "medicine_hat.py"
Cohesion: 0.20
Nodes (9): _blocks(), extract_brochure_columns(), find_brochure_url(), _flat(), _iso(), parse_energy_page(), parse_rates(), _prices() (+1 more)

### Community 141 - "build_spark_gap"
Cohesion: 0.29
Nodes (8): build_spark_gap(), config_problems(), _date_ok(), _fraction(), _oil_out(), _oil_price_problem_texts(), oil_price_problems(), _positive()

### Community 144 - "Gate"
Cohesion: 0.24
Nodes (3): Decision, Gate, no()

### Community 145 - "write_spark_gap"
Cohesion: 0.33
Nodes (6): format_summary(), load_config(), load_json(), main(), _oil_file_problem(), write_spark_gap()

### Community 147 - "_energy_estimate"
Cohesion: 0.28
Nodes (6): runs_in_band(), _archetype_set(), _energy_estimate(), failed(), unavailable(), market_reason_fr()

### Community 149 - "class_loss_factors"
Cohesion: 0.40
Nodes (4): _energy_loss_factors(), class_loss_factors(), LossFactor, add_loss()

## Knowledge Gaps
- **40 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TariffRecord` connect `DocumentPage` to `BaseScraper`, `SaintJohnEnergyScraper`, `enmax_power.py`, `ManitobaHydroScraper`, `NBPowerScraper`, `._energy_entries`, `epcor_distribution.py`, `medicine_hat.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOElectricScraper`, `ATCOGasScraper`, `DirectEnergyRegulatedScraper`, `EPCOROntarioGasScraper`, `build_alberta_market.py`, `fortisalberta.py`, `fortisbc_electric.py`, `extract_effective_date`, `FortisBCEnergyScraper`, `nl_hydro.py`, `.mark_fallback`, `epcor_energy_alberta.py`, `EnergirScraper`, `parse_schedule`, `build_demand_records`, `.parse_pages`, `naka_power.py`, `re`, `DocumentPage`, `maritime_electric.py`, `QulliqScraper`, `extract_pdf_pages`, `.__init__`, `oeb_tariff.py`, `red_deer.py`, `OntarioLDCScraper`, `HeritageGasScraper`, `._try_live_scrape`, `YukonEnergyScraper`, `.parse_pages`, `argparse`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Are the 78 inferred relationships involving `TariffRecord` (e.g. with `canonical_snapshot()` and `main()`) actually correct?**
  _`TariffRecord` has 78 INFERRED edges - model-reasoned connections that need verification._
- **Should `BaseScraper` be split into smaller, more focused modules?**
  _Cohesion score 0.04232283464566929 - nodes in this community are weakly interconnected._
- **Why does `RateComponent` connect `extract_effective_date` to `BaseScraper`, `enmax_power.py`, `ManitobaHydroScraper`, `NBPowerScraper`, `._energy_entries`, `epcor_distribution.py`, `medicine_hat.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOElectricScraper`, `ATCOGasScraper`, `DirectEnergyRegulatedScraper`, `EPCOROntarioGasScraper`, `build_alberta_market.py`, `fortisalberta.py`, `fortisbc_electric.py`, `FortisBCEnergyScraper`, `nl_hydro.py`, `.mark_fallback`, `epcor_energy_alberta.py`, `EnergirScraper`, `parse_schedule`, `build_demand_records`, `.parse_pages`, `naka_power.py`, `re`, `DocumentPage`, `maritime_electric.py`, `QulliqScraper`, `extract_pdf_pages`, `.__init__`, `oeb_tariff.py`, `red_deer.py`, `OntarioLDCScraper`, `HeritageGasScraper`, `._try_live_scrape`, `YukonEnergyScraper`, `DocumentPage`, `.parse_pages`, `argparse`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `RateComponent` (e.g. with `AESOScraper` and `ATCOElectricScraper`) actually correct?**
  _`RateComponent` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `export_calculator.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Why does `DocumentPage` connect `DocumentPage` to `BaseScraper`, `enmax_power.py`, `ManitobaHydroScraper`, `epcor_distribution.py`, `medicine_hat.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `ATCOElectricScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `extract_handbook_pages`, `fortisbc_electric.py`, `nl_hydro.py`, `extract_effective_date`, `.mark_fallback`, `epcor_energy_alberta.py`, `parse_schedule`, `naka_power.py`, `re`, `maritime_electric.py`, `extract_pdf_pages`, `.__init__`, `oeb_tariff.py`, `red_deer.py`, `._try_live_scrape`, `YukonEnergyScraper`, `DocumentPage`, `extract_tariff_pages`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._