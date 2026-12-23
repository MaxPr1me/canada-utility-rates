# Graph Report - canada-utility-costs  (2026-12-23)

## Corpus Check
- 115 files · ~502,424 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .css 9, (none) 4)

## Summary
- 5109 nodes · 14868 edges · 149 communities (119 shown, 30 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 506 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3c9bf224`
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
- TariffRecord
- a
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
- fortisbc_electric.py
- build_alberta_market.py
- nl_hydro.py
- FortisBCEnergyScraper
- RateComponent
- statistics
- Dn
- phrase
- export_packages.py
- i18n.js
- preserve_ieso_reports.py
- os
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
- s
- parse_schedule
- build_demand_records
- .parse_pages
- archetype_costs.py
- parse_schedule
- os
- Cr
- spark-gap.js
- json
- lethbridge.py
- render
- archetypes.js
- Any
- calc-intervals.js
- o
- renderRollingMethodology
- Gs
- parse_manual
- across-canada.js
- maritime_electric.py
- model_monitoring_issue.js
- model_monitoring.py
- QulliqScraper
- graphify_hook.py
- coverage_report
- n
- TariffCharge
- spark_gap.py
- .fetch_page
- migrate_history.py
- ._try_live_scrape
- ENMAXPowerScraper
- oeb_tariff.py
- MarketDataError
- pa
- showModal
- rate_history.py
- check_db_history.py
- Cn
- build_files
- parse_appendix
- compareBlock
- _fullmatch
- wa
- OntarioLDCScraper
- _EnFr
- renderMarketPricing
- HeritageGasScraper
- ._try_live_scrape
- _date_text
- _o
- build_ontario_market.py
- DocumentPage
- ReportSource
- _strings
- .parse_pages
- ro
- Any
- chart.js
- run_scrape.py
- renderMarketPricing
- extract_tariff_pages
- Store
- As
- GitHub
- renderHeatmapBasis
- validate_batch
- parse_bylaw
- market_quarterly.py
- status
- french_of
- saint_john_energy.py
- Yn
- parse_hoep_averages
- downloads.js
- _build_model
- ManitobaHydroScraper
- _fixed_variant_groups
- _model_label_fr
- schema_document
- _variant_rule_applies
- medicine_hat.py
- Os
- Gate
- _energy_estimate
- SiteApiSource
- callflow_sections
- _load_generator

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

## Communities (149 total, 30 thin omitted)

### Community 0 - "BaseScraper"
Cohesion: 0.03
Nodes (68): BaseScraper, metadata_document(), _schedule_pages(), schedule_candidates(), _mb_lines(), _parse_date(), _schedule_date(), _schedule_sections() (+60 more)

### Community 1 - "export_calculator.py"
Cohesion: 0.12
Nodes (19): _active_components(), build_calculator_config(), _compute_golden(), demand_interval_for_record(), _detect_input_flags(), _has_annual_volume_variant(), _hex_or_none(), load_demand_intervals() (+11 more)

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
Nodes (110): addElements(), ae(), Ai(), as(), average(), beforeDatasetDraw(), beforeDatasetsDraw(), beforeDraw() (+102 more)

### Community 7 - "archive_ontario_price.py"
Cohesion: 0.08
Nodes (41): ApiResult, apply_lfda(), _by_month(), _check_days(), _check_hours(), _days(), describe_month(), download_reports() (+33 more)

### Community 8 - "TariffRecord"
Cohesion: 0.03
Nodes (14): TariffRecord, DirectEnergyRegulatedScraper, EPCORGasScraper, _cents_total(), _clean(), _component(), _money(), NBPowerScraper (+6 more)

### Community 9 - "a"
Cohesion: 0.06
Nodes (15): a(), afterDatasetsUpdate(), determineDataLimits(), Eo(), it(), j(), ja(), oa (+7 more)

### Community 10 - "ontario_ldc.py"
Cohesion: 0.07
Nodes (26): _cents(), clear_oeb_cache(), _connection_optional(), _criteria_text(), _is_conditional_credit(), _is_regulatory_rider(), _kwh_threshold(), _norm_class_name() (+18 more)

### Community 11 - "epcor_distribution.py"
Cohesion: 0.10
Nodes (33): _billing_demand(), _build_record(), _Cell, _check_eligibility(), _ClassSpec, _decimal(), discover_editions(), Edition (+25 more)

### Community 12 - "isNum"
Cohesion: 0.18
Nodes (31): addDays(), barTitle(), baseline(), changeCell(), changeText(), clean(), dollarText(), drawBar() (+23 more)

### Community 13 - "ntpc.py"
Cohesion: 0.10
Nodes (30): _base_components(), _Block, build_interruptible_record(), build_records(), _content(), _dollars_per_kwh(), _flat(), _Interruptible (+22 more)

### Community 14 - "models.js"
Cohesion: 0.10
Nodes (86): andList(), benchmarkUsable(), buildingName(), buildingsDetails(), byId(), cell(), cents(), changeText() (+78 more)

### Community 15 - "EnbridgeGasScraper"
Cohesion: 0.14
Nodes (20): _add(), blank_overlap_indexes(), check_complete(), ClassSpec, _Context, cra_carbon_evidence(), _dec(), _dollars() (+12 more)

### Community 16 - "re"
Cohesion: 0.08
Nodes (20): ATCOElectricScraper, _billing_demand_rules(), _Cell, _Column, discover_documents(), _flat(), _footer_date(), _html_fragments() (+12 more)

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
Cohesion: 0.11
Nodes (26): _applicable(), _balancing_pool_rider(), _base_rider(), _charge(), _ClassSpec, _date(), _demand_rules(), _Document (+18 more)

### Community 21 - "fortisbc_electric.py"
Cohesion: 0.17
Nodes (33): _adopted_customer_charge(), _cents_to_dollars(), _component(), _customer_charge_component(), _flatten(), _page_source(), _PageSource, _parse_commercial() (+25 more)

### Community 22 - "build_alberta_market.py"
Cohesion: 0.11
Nodes (21): report_csv_url(), build(), get_hours(), get_summary(), check_hours(), csv_bytes(), expected_labels(), _load() (+13 more)

### Community 23 - "nl_hydro.py"
Cohesion: 0.12
Nodes (24): _basic_components(), _billing_conditions(), _cents(), _clean(), _demand_components(), _diesel_energy(), _eligibility(), _energy_components() (+16 more)

### Community 24 - "FortisBCEnergyScraper"
Cohesion: 0.12
Nodes (7): AreaClassSpec, FortisBCEnergyScraper, comp(), comp(), comp(), comp(), comp()

### Community 25 - "RateComponent"
Cohesion: 0.04
Nodes (23): RateComponent, BCHydroScraper, schedule(), schedule(), add(), section(), HydroQuebecScraper, domestic_supply_credit() (+15 more)

### Community 26 - "statistics"
Cohesion: 0.11
Nodes (14): _after_subsidy_level(), _bucket_stats(), _clean(), closest_to_median(), _energy_block(), _estimate_scaling(), find_outliers(), _loss_factor_summary() (+6 more)

### Community 27 - "Dn"
Cohesion: 0.07
Nodes (6): d(), Dn, jo(), kn(), q(), wn()

### Community 28 - "phrase"
Cohesion: 0.13
Nodes (33): buildIndex(), chartSpecFor(), classLabel(), colon(), compare(), compareColour(), compareViews(), compileEvents() (+25 more)

### Community 29 - "export_packages.py"
Cohesion: 0.14
Nodes (14): build_package(), check_generation(), content_digest(), _csv(), csv_cell(), _git_commit(), load_inputs(), main() (+6 more)

### Community 30 - "i18n.js"
Cohesion: 0.17
Nodes (16): addFrench(), applyStatic(), dataText(), dayNumber(), fill(), formatDay(), formatMonth(), frenchSpacing() (+8 more)

### Community 31 - "preserve_ieso_reports.py"
Cohesion: 0.12
Nodes (8): _atomic_write(), _descriptor(), main(), preserve(), RawReportSource, RawStore, _read_object(), _report_url()

### Community 32 - "os"
Cohesion: 0.10
Nodes (13): build_revisions(), export_all(), export_archetype_costs(), export_calculator_config(), export_rate_history_revisions(), export_representative_models(), export_spark_gap(), _none_first() (+5 more)

### Community 33 - "el"
Cohesion: 0.15
Nodes (31): buildRegulatedChooser(), button(), chartEvents(), chartWidth(), csvCell(), downloadCsv(), el(), eventsBlock() (+23 more)

### Community 34 - "coverage_gate.py"
Cohesion: 0.09
Nodes (24): active_utilities(), _day(), document_update_dates(), _escape(), evaluate(), format_report(), format_summary(), freshness_exemption() (+16 more)

### Community 35 - "epcor_energy_alberta.py"
Cohesion: 0.09
Nodes (31): parse_ders_page(), parse_sources(), _next_data_strings(), parse_enmax_page(), parse_rate_schedule(), parse_schedule_charges(), parse_sources(), parse_business_page() (+23 more)

### Community 36 - "fn"
Cohesion: 0.05
Nodes (20): an(), bo(), _calculateBarValuePixels(), cn(), ct(), en(), fn, g() (+12 more)

### Community 37 - "drawPricePanel"
Cohesion: 0.15
Nodes (27): addYears(), chartSvg(), dateTicks(), dayNumber(), drawEvents(), drawPricePanel(), drawQuarterPanel(), gapLabel() (+19 more)

### Community 38 - "market_pricing.py"
Cohesion: 0.15
Nodes (11): _as_date(), get_market_tariff_metadata(), get_monthly_average(), get_monthly_series(), get_observed_bin(), historical_market_price(), load_ontario_market_pricing(), load_shape_price() (+3 more)

### Community 39 - "math"
Cohesion: 0.08
Nodes (22): clock_labels(), _aeso_bin_moment(), archetype_fingerprint(), ArchetypeDataError, ArchetypeSet, _calendar(), key(), _easter() (+14 more)

### Community 40 - "calculator.js"
Cohesion: 0.16
Nodes (34): buildPairedRecord(), csvCell(), detectOntarioTouMode(), downloadCsv(), el(), engineNode(), engineText(), extractLatestLive() (+26 more)

### Community 41 - "EnergirScraper"
Cohesion: 0.13
Nodes (9): EnergirScraper, component(), component(), component(), _long(), _month(), _month_end(), _quarter_end() (+1 more)

### Community 42 - "resource_monitor.py"
Cohesion: 0.15
Nodes (12): api_get(), _available_memory(), _cpu_counters(), _FileTime, _kernel32(), main(), _MemoryStatus, Policy (+4 more)

### Community 43 - "no"
Cohesion: 0.05
Nodes (9): Be(), Ge(), Gn(), Jn(), no, oo(), u(), Xe() (+1 more)

### Community 44 - "s"
Cohesion: 0.09
Nodes (23): _calculateBarIndexPixels(), co(), dt(), _getAxis(), _getAxisCount(), getFirstScaleIdForIndexAxis(), getMaxOverflow(), _getRuler() (+15 more)

### Community 45 - "parse_schedule"
Cohesion: 0.16
Nodes (7): find_bylaw_url(), _iso(), NewWestminsterScraper, parse_schedule(), add(), comp(), rider_components()

### Community 46 - "build_demand_records"
Cohesion: 0.15
Nodes (19): _energy_loss_factors(), _allowance_applies(), build_demand_records(), class_loss_factors(), Classification, classify_classification(), connection_printed(), _demand_bounds() (+11 more)

### Community 47 - ".parse_pages"
Cohesion: 0.15
Nodes (3): LibertyGasNBScraper, comp(), _month_end()

### Community 48 - "archetype_costs.py"
Cohesion: 0.05
Nodes (45): archetype_costs_problems(), _band(), _brief(), build_archetype_costs(), _check_demand_wording(), config_problems(), _days(), _digest() (+37 more)

### Community 49 - "parse_schedule"
Cohesion: 0.14
Nodes (8): _base_components(), _between(), _communities(), parse_schedule(), _rider_components(), _rider_tables(), _sections(), _table()

### Community 50 - "os"
Cohesion: 0.06
Nodes (26): api_url(), origin_repository(), parse_remote(), repository_or_none(), RepositoryError, resolve_repository(), server_url(), _user_agent() (+18 more)

### Community 51 - "Cr"
Cohesion: 0.09
Nodes (19): afterInit(), Bi(), br(), C(), Cr, f(), fa(), $i() (+11 more)

### Community 52 - "spark-gap.js"
Cohesion: 0.11
Nodes (51): chart(), copText(), customer(), customerName(), dataItems(), dataNode(), detailsFor(), el() (+43 more)

### Community 54 - "json"
Cohesion: 0.05
Nodes (33): canonical(), digest(), engine_record(), _first_diff(), load_documents(), main(), _open_engine_page(), _quote() (+25 more)

### Community 55 - "lethbridge.py"
Cohesion: 0.09
Nodes (16): _amount(), _component(), find_link(), find_rate_table_link(), _flat(), _iso(), LethbridgeScraper, parse_bylaw() (+8 more)

### Community 56 - "render"
Cohesion: 0.22
Nodes (26): buildMarketChooser(), buildModelChooser(), buildTariffChooser(), byId(), chooseModel(), clearChart(), defaultLevel(), ensureChooser() (+18 more)

### Community 57 - "archetypes.js"
Cohesion: 0.17
Nodes (37): badge(), buildingName(), cell(), chart(), chartLabel(), codeLabel(), compose(), dataElement() (+29 more)

### Community 58 - "Any"
Cohesion: 0.07
Nodes (17): _annual_band_groups(), _band_limits(), bands_for_demand(), _demand_tier_factor(), find_market_energy_shape(), _kw(), large_user_config(), _large_user_fields() (+9 more)

### Community 59 - "calc-intervals.js"
Cohesion: 0.16
Nodes (28): aggregateMonths(), checkArchiveMagic(), daysInMonth(), decodeEntities(), decodeUtf8Strict(), easterSunday(), equivalentYears(), expectedBtapLabel() (+20 more)

### Community 60 - "o"
Cohesion: 0.06
Nodes (45): translatePattern(), escapeCode(), parseClass(), quantifierAfter(), ci(), e(), fi(), g() (+37 more)

### Community 61 - "renderRollingMethodology"
Cohesion: 0.19
Nodes (28): albertaPending(), binRangeText(), dataSpan(), describeMarketChecks(), describeMonthNotes(), describeRevisions(), eraName(), formatCount() (+20 more)

### Community 63 - "parse_manual"
Cohesion: 0.25
Nodes (4): _iso(), manual_effective(), parse_manual(), record()

### Community 64 - "across-canada.js"
Cohesion: 0.19
Nodes (26): axisStep(), badge(), chartTitleText(), context(), conversionText(), currentSelection(), dataEl(), dataItems() (+18 more)

### Community 65 - "maritime_electric.py"
Cohesion: 0.15
Nodes (7): _amounts(), _expect_amounts(), MaritimeElectricScraper, component(), record(), _require(), _section()

### Community 66 - "model_monitoring_issue.js"
Cohesion: 0.18
Nodes (12): collectContext(), freshnessRegion(), fs, managedRegion(), path, reportWorkflow(), runPython(), { spawnSync } (+4 more)

### Community 67 - "model_monitoring.py"
Cohesion: 0.05
Nodes (46): _break_reasons(), customer(), _check_benchmark(), compare_models(), _cost_change(), _evidence(), _example_customer(), fingerprint() (+38 more)

### Community 69 - "graphify_hook.py"
Cohesion: 0.11
Nodes (24): build(), changed_in_head(), check_no_local_paths(), commit_outputs(), community_labels(), digest(), directory_rules(), export_views() (+16 more)

### Community 70 - "coverage_report"
Cohesion: 0.08
Nodes (13): build_cases(), model_groups(), model_levels(), python_result(), crosswalk_rule_levels(), interim_entry(), label_interim(), level_applies() (+5 more)

### Community 73 - "n"
Cohesion: 0.09
Nodes (10): ar(), configure(), er(), gn, ir(), lr, nr, or() (+2 more)

### Community 74 - "TariffCharge"
Cohesion: 0.12
Nodes (10): _add_footnote_credits(), _alternatives(), _component(), _connection_pair(), _connection_part(), _promote_interval_transmission(), _separate_connection_pair(), _single_connection_standard() (+2 more)

### Community 76 - "spark_gap.py"
Cohesion: 0.05
Nodes (54): _band(), _brief_utility(), build_spark_gap(), _cents_per_kwh(), _choices(), compare(), config_problems(), _date_ok() (+46 more)

### Community 82 - ".fetch_page"
Cohesion: 0.02
Nodes (15): describe_response(), ATCOGasScraper, extract_handbook_pages(), ENMAXEnergyScraper, EPCOREnergyAlbertaScraper, _extract_pages(), NakaPowerScraper, NelsonHydroScraper (+7 more)

### Community 84 - "migrate_history.py"
Cohesion: 0.17
Nodes (10): _assets(), check_database(), copy_packages(), fetch(), main(), migrate(), MigrationError, plan_target() (+2 more)

### Community 86 - "._try_live_scrape"
Cohesion: 0.16
Nodes (6): AESOScraper, AESOVerificationError, parse_metadata(), parse_pool_price_csv(), _today(), verify_recent_prices()

### Community 87 - "ENMAXPowerScraper"
Cohesion: 0.16
Nodes (3): current_tariff_link(), ENMAXPowerScraper, extract_schedule_pages()

### Community 88 - "oeb_tariff.py"
Cohesion: 0.07
Nodes (30): _approved_copies(), _class_title(), _cls_title(), _complete_run(), _condition(), _cover_case_number(), _dedupe_classifications(), _deinterleave_heading() (+22 more)

### Community 89 - "MarketDataError"
Cohesion: 0.08
Nodes (39): _actual_rates(), build_document(), build_surface(), _cell(), _cell_number(), check_complete(), check_ga_units(), check_hoep_unit() (+31 more)

### Community 90 - "pa"
Cohesion: 0.09
Nodes (15): aa(), ca(), da(), ei(), ga(), ha(), K(), la() (+7 more)

### Community 91 - "showModal"
Cohesion: 0.13
Nodes (36): addToComparison(), buildMarketCallout(), buildSourceSection(), capitalize(), cardCopyText(), chargeHtml(), cleanNotes(), codeName() (+28 more)

### Community 92 - "rate_history.py"
Cohesion: 0.26
Nodes (6): _check_list(), _component_matches(), _full(), line_components(), record_selected(), series_problems()

### Community 93 - "check_db_history.py"
Cohesion: 0.17
Nodes (17): _blob(), _check_integrity(), _columns(), _connect_readonly(), _escape(), _file_sha256(), format_error(), format_notice() (+9 more)

### Community 95 - "build_files"
Cohesion: 0.15
Nodes (8): build_files(), entry(), component_rows(), correction_documents(), _gzip(), _jsonl(), model_documents(), _stat()

### Community 96 - "parse_appendix"
Cohesion: 0.20
Nodes (4): find_bylaw_url(), parse_appendix(), comp(), PentictonScraper

### Community 97 - "compareBlock"
Cohesion: 0.38
Nodes (7): compareBlock(), fillSelect(), lineOption(), orList(), sortedLines(), syncTariffChooser(), typeRank()

### Community 98 - "_fullmatch"
Cohesion: 0.10
Nodes (11): block_period_entry(), _fullmatch(), _gas_heating_value(), _group_skips(), _note_body(), percentage_entries_for(), _record_selected(), reference_customer_match() (+3 more)

### Community 99 - "wa"
Cohesion: 0.10
Nodes (10): ba(), buildLookupTable(), _generate(), _getTimestampsForTable(), initOffsets(), Ma(), rt(), Ua (+2 more)

### Community 100 - "OntarioLDCScraper"
Cohesion: 0.09
Nodes (4): clean_zone(), OntarioLDCScraper, energy(), _slug()

### Community 101 - "_EnFr"
Cohesion: 0.07
Nodes (20): enbridge_heating_value(), number(), skip(), apply_usage_bounds(), _block_windows(), _bounds_text(), compose_pairs(), _demand_windows() (+12 more)

### Community 102 - "renderMarketPricing"
Cohesion: 0.35
Nodes (13): fixed(), getFilteredSurface(), getMarketControls(), heatmapColor(), heatmapValuesTable(), hourLabel(), marketMonths(), marketWindowLabel() (+5 more)

### Community 104 - "HeritageGasScraper"
Cohesion: 0.17
Nodes (4): _gcrr_end(), HeritageGasScraper, comp(), _month_end()

### Community 105 - "._try_live_scrape"
Cohesion: 0.11
Nodes (10): amendment_effective(), amendment_pattern(), GrandForksScraper, _iso(), newest_document_url(), newest_media_url(), parse_schedule(), comp() (+2 more)

### Community 106 - "_date_text"
Cohesion: 0.24
Nodes (6): _date_text(), tariff_document(), tariff_documents(), tariff_key(), value_kind(), version_statuses()

### Community 108 - "build_ontario_market.py"
Cohesion: 0.06
Nodes (52): and_list(), assemble(), build(), Build, build_bins(), add(), _cents(), _check_hoep_days() (+44 more)

### Community 109 - "DocumentPage"
Cohesion: 0.03
Nodes (9): extract_schedule_pages(), FortisBCElectricScraper, NewfoundlandPowerScraper, add(), NovaScotiaPowerScraper, tiers(), demand_component(), transformer_credit() (+1 more)

### Community 111 - "ReportSource"
Cohesion: 0.23
Nodes (7): _best_versions(), _cache_folder(), load_hoep(), load_hoep_averages(), parse_listing(), ReportSource, _yearly_files()

### Community 115 - "Any"
Cohesion: 0.05
Nodes (40): prepared_config(), input_checks(), _archetype_context(), _archetype_summary(), _block_period_problem(), block_periods_config(), _brief(), build_models() (+32 more)

### Community 116 - "chart.js"
Cohesion: 0.17
Nodes (11): files, integrity, license, retrieved, source, version, chart.js/chart.umd.min.js, chart.js/LICENSE.md (+3 more)

### Community 117 - "run_scrape.py"
Cohesion: 0.06
Nodes (24): derive_provenance(), utc_now(), append_step_summary(), canonical_snapshot(), emit_github_notice(), format_github_notice(), format_summary_markdown(), init_db() (+16 more)

### Community 118 - "renderMarketPricing"
Cohesion: 0.16
Nodes (22): applyMarketSchema(), centsText(), formatMonthKey(), hasAlbertaMarketData(), hasObservedMarketData(), hasRollingMarketData(), marketChartCanvas(), marketDoc() (+14 more)

### Community 120 - "Store"
Cohesion: 0.17
Nodes (3): Store, wait_for_admission(), check()

### Community 121 - "As"
Cohesion: 0.13
Nodes (10): As, cs(), dataset(), ds(), fs(), gs(), hs(), index() (+2 more)

### Community 123 - "renderHeatmapBasis"
Cohesion: 0.22
Nodes (10): dayAfter(), formatMarketDate(), formatMarketDay(), joinNodes(), monthNotes(), pendingMonths(), renderHeatmapBasis(), renderRollingWindow() (+2 more)

### Community 124 - "validate_batch"
Cohesion: 0.25
Nodes (4): validate_batch(), _validate_charge_value(), validate_tariff(), ValidationResult

### Community 125 - "parse_bylaw"
Cohesion: 0.33
Nodes (3): _iso(), parse_bylaw(), schedule_a_effective()

### Community 126 - "market_quarterly.py"
Cohesion: 0.15
Nodes (10): build_document(), complete_quarters(), hour_weighted_mean(), _month(), _number(), quarter_months(), quarter_of(), QuarterlyError (+2 more)

### Community 127 - "status"
Cohesion: 0.13
Nodes (13): existing_hook(), hook_bytes(), hook_command(), hook_path(), install(), is_owned(), is_within(), make_executable() (+5 more)

### Community 128 - "french_of"
Cohesion: 0.08
Nodes (15): day(), money(), percent(), _dates_text_fr(), _decided_fr(), _estimate_assumptions(), _estimate_method_text(), _fr_count() (+7 more)

### Community 129 - "saint_john_energy.py"
Cohesion: 0.12
Nodes (12): _applicability(), _cents(), _Class, _class_blocks(), _energy_rows(), find_manual_url(), _iso(), manual_revision() (+4 more)

### Community 130 - "Yn"
Cohesion: 0.10
Nodes (6): b(), Fn(), In(), vn(), Yn, zn()

### Community 131 - "parse_hoep_averages"
Cohesion: 0.50
Nodes (3): _find_text(), parse_hoep_averages(), _parse_xml()

### Community 132 - "downloads.js"
Cohesion: 0.48
Nodes (11): checkHelp(), count(), el(), filesTable(), link(), load(), notice(), releasesFallback() (+3 more)

### Community 133 - "_build_model"
Cohesion: 0.07
Nodes (30): price_record_at_level(), finish(), _project_prep(), _project_priced(), _after_subsidy_record(), apply_tax_lines(), _as_date(), _as_of() (+22 more)

### Community 134 - "ManitobaHydroScraper"
Cohesion: 0.07
Nodes (11): ManitobaHydroScraper, _mb_assign_blocks(), _mb_assign_demand_blocks(), _mb_component(), _mb_effective(), _mb_flat(), _mb_number(), _mb_pairs() (+3 more)

### Community 135 - "_fixed_variant_groups"
Cohesion: 0.40
Nodes (3): _fixed_variant_groups(), _unmarked_fixed_variants(), _variants_blocker()

### Community 136 - "_model_label_fr"
Cohesion: 0.40
Nodes (3): _model_label(), _model_label_fr(), _segment_fr()

### Community 137 - "schema_document"
Cohesion: 0.50
Nodes (3): _field_descriptions(), schema_document(), columns()

### Community 140 - "medicine_hat.py"
Cohesion: 0.16
Nodes (10): _blocks(), extract_brochure_columns(), find_brochure_url(), _flat(), _iso(), MedicineHatScraper, parse_energy_page(), parse_rates() (+2 more)

### Community 144 - "Gate"
Cohesion: 0.24
Nodes (3): Decision, Gate, no()

### Community 147 - "_energy_estimate"
Cohesion: 0.20
Nodes (8): runs_in_band(), _archetype_set(), _energy_estimate(), failed(), unavailable(), _estimate_info(), market_reason_fr(), _no_estimate()

## Knowledge Gaps
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TariffRecord` connect `TariffRecord` to `BaseScraper`, `saint_john_energy.py`, `enmax_power.py`, `ManitobaHydroScraper`, `ontario_ldc.py`, `epcor_distribution.py`, `medicine_hat.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `RateComponent`, `epcor_energy_alberta.py`, `EnergirScraper`, `parse_schedule`, `build_demand_records`, `.parse_pages`, `parse_schedule`, `lethbridge.py`, `parse_manual`, `maritime_electric.py`, `QulliqScraper`, `.fetch_page`, `._try_live_scrape`, `ENMAXPowerScraper`, `oeb_tariff.py`, `parse_appendix`, `OntarioLDCScraper`, `HeritageGasScraper`, `._try_live_scrape`, `DocumentPage`, `.parse_pages`, `run_scrape.py`, `validate_batch`, `parse_bylaw`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Are the 78 inferred relationships involving `TariffRecord` (e.g. with `canonical_snapshot()` and `main()`) actually correct?**
  _`TariffRecord` has 78 INFERRED edges - model-reasoned connections that need verification._
- **Should `BaseScraper` be split into smaller, more focused modules?**
  _Cohesion score 0.027211860353897655 - nodes in this community are weakly interconnected._
- **Why does `RateComponent` connect `RateComponent` to `BaseScraper`, `saint_john_energy.py`, `enmax_power.py`, `ManitobaHydroScraper`, `TariffRecord`, `ontario_ldc.py`, `epcor_distribution.py`, `medicine_hat.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `epcor_energy_alberta.py`, `EnergirScraper`, `parse_schedule`, `.parse_pages`, `parse_schedule`, `lethbridge.py`, `parse_manual`, `maritime_electric.py`, `QulliqScraper`, `TariffCharge`, `.fetch_page`, `._try_live_scrape`, `ENMAXPowerScraper`, `oeb_tariff.py`, `parse_appendix`, `OntarioLDCScraper`, `HeritageGasScraper`, `._try_live_scrape`, `DocumentPage`, `.parse_pages`, `validate_batch`, `parse_bylaw`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `RateComponent` (e.g. with `AESOScraper` and `ATCOElectricScraper`) actually correct?**
  _`RateComponent` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `export_calculator.py` be split into smaller, more focused modules?**
  _Cohesion score 0.11931818181818182 - nodes in this community are weakly interconnected._
- **Why does `DocumentPage` connect `DocumentPage` to `BaseScraper`, `saint_john_energy.py`, `enmax_power.py`, `ManitobaHydroScraper`, `TariffRecord`, `epcor_distribution.py`, `medicine_hat.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `RateComponent`, `epcor_energy_alberta.py`, `parse_schedule`, `parse_schedule`, `lethbridge.py`, `parse_manual`, `maritime_electric.py`, `.fetch_page`, `ENMAXPowerScraper`, `oeb_tariff.py`, `parse_appendix`, `._try_live_scrape`, `extract_tariff_pages`, `parse_bylaw`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._