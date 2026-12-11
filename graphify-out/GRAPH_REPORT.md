# Graph Report - canada-utility-costs  (2026-12-11)

## Corpus Check
- 106 files · ~441,548 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: .css 7, (none) 4)

## Summary
- 4741 nodes · 13646 edges · 143 communities (115 shown, 28 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 450 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8cc7590d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- re
- Any
- enmax_power.py
- app.js
- rate-history.js
- build_ontario_market.py
- chart.umd.min.js
- archive_ontario_price.py
- nb_power.py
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
- TariffRecord
- _build_model
- Dn
- phrase
- export_packages.py
- i18n.js
- preserve_ieso_reports.py
- check_db_history.py
- el
- coverage_gate.py
- validate_tariff
- fn
- drawPricePanel
- market_pricing.py
- math
- _EnFr
- EnergirScraper
- resource_monitor.py
- no
- l
- .fetch_page
- build_demand_records
- .parse_pages
- parse_rates
- naka_power.py
- os
- Cr
- spark-gap.js
- maritime_electric.py
- lethbridge.py
- render
- archetypes.js
- io
- archetype_costs.py
- o
- renderRollingMethodology
- Gs
- pathlib
- across-canada.js
- .price_fuel
- model_monitoring_issue.js
- model_monitoring.py
- QulliqScraper
- graphify_hook.py
- fetch_heating_oil.py
- n
- oeb_tariff.py
- spark_gap.py
- DocumentPage
- market_quarterly.py
- ManitobaHydroScraper
- .__init__
- parse_tariff_pages
- run_scrape.py
- pa
- showModal
- rate_history.py
- main
- Cn
- red_deer.py
- new_westminster.py
- compareBlock
- HeritageGasScraper
- wa
- OntarioLDCScraper
- MarketDataError
- renderMarketPricing
- Yn
- ._try_live_scrape
- ReportSource
- _o
- model_monitoring.py
- main
- generate_market_pricing.py
- _strings
- parse_html
- ro
- build_models
- chart.js
- extract_tariff_pages
- formatMonthKey
- french.py
- describe_downloads.py
- s
- json
- renderHeatmapBasis
- On
- .notifyPlugins
- parse_manual
- yt
- french_of
- saint_john_energy.py
- write_json
- parse_bylaw
- downloads.js
- _method_text
- .update
- apply_usage_bounds
- parse_hoep_averages
- _regex_ok
- class_loss_factors
- .buildOrUpdateControllers
- main
- manual_update_reviews

## God Nodes (most connected - your core abstractions)
1. `TariffRecord` - 425 edges
2. `RateComponent` - 288 edges
3. `DocumentPage` - 241 edges
4. `BaseScraper` - 107 edges
5. `parse_html()` - 100 edges
6. `Dn` - 73 edges
7. `extract_pdf_pages()` - 69 edges
8. `no` - 68 edges
9. `fn` - 61 edges
10. `_build_model()` - 49 edges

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

## Communities (143 total, 28 thin omitted)

### Community 0 - "re"
Cohesion: 0.03
Nodes (61): BaseScraper, _flat(), _grid(), _soup_text(), parse_ders_page(), parse_sources(), _next_data_strings(), parse_enmax_page() (+53 more)

### Community 1 - "Any"
Cohesion: 0.05
Nodes (38): _after_subsidy_record(), _annual_band_groups(), _as_date(), _as_of(), bucket_of(), _clean(), component_exclusion(), _context() (+30 more)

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
Cohesion: 0.10
Nodes (34): assemble(), build(), Build, build_bins(), add(), _cents(), _check_hoep_days(), choose_window() (+26 more)

### Community 6 - "chart.umd.min.js"
Cohesion: 0.02
Nodes (95): addElements(), ae(), Ai(), as(), beforeDatasetDraw(), beforeDatasetsDraw(), beforeDraw(), beforeLayout() (+87 more)

### Community 7 - "archive_ontario_price.py"
Cohesion: 0.07
Nodes (43): ApiResult, apply_lfda(), _by_month(), _check_days(), _check_hours(), _days(), describe_month(), download_reports() (+35 more)

### Community 8 - "nb_power.py"
Cohesion: 0.11
Nodes (13): _cents_total(), _cents_triplet(), _clean(), _component(), _extract_total_from_merged_cell(), _money(), NBPowerScraper, _page_effective_date() (+5 more)

### Community 9 - "a"
Cohesion: 0.05
Nodes (20): a(), afterDatasetsUpdate(), bo(), determineDataLimits(), Eo(), getLabelAndValue(), getValueForPixel(), it() (+12 more)

### Community 10 - "ontario_ldc.py"
Cohesion: 0.07
Nodes (25): _cents(), clear_oeb_cache(), _connection_optional(), _criteria_text(), _is_conditional_credit(), _is_regulatory_rider(), _kwh_threshold(), _norm_class_name() (+17 more)

### Community 11 - "epcor_distribution.py"
Cohesion: 0.09
Nodes (33): _billing_demand(), _build_record(), _Cell, _check_eligibility(), _ClassSpec, _decimal(), discover_editions(), Edition (+25 more)

### Community 12 - "isNum"
Cohesion: 0.18
Nodes (31): addDays(), barTitle(), baseline(), changeCell(), changeText(), clean(), dollarText(), drawBar() (+23 more)

### Community 13 - "ntpc.py"
Cohesion: 0.09
Nodes (32): _base_components(), _Block, build_interruptible_record(), build_records(), _content(), _dollars_per_kwh(), _flat(), _Interruptible (+24 more)

### Community 14 - "models.js"
Cohesion: 0.10
Nodes (84): andList(), benchmarkUsable(), buildingName(), buildingsDetails(), byId(), cell(), cents(), changeText() (+76 more)

### Community 15 - "EnbridgeGasScraper"
Cohesion: 0.14
Nodes (20): _add(), blank_overlap_indexes(), check_complete(), ClassSpec, _Context, cra_carbon_evidence(), _dec(), _dollars() (+12 more)

### Community 16 - "re"
Cohesion: 0.12
Nodes (20): _billing_demand_rules(), _Cell, _Column, discover_documents(), _flat(), _footer_date(), _html_fragments(), _iso() (+12 more)

### Community 17 - "CentraGasScraper"
Cohesion: 0.08
Nodes (6): CentraGasScraper, build(), headline_for(), _cents(), GasClassSpec, _quarterly_rate_end()

### Community 18 - "ATCOGasScraper"
Cohesion: 0.08
Nodes (16): _amount(), ATCOGasScraper, comp(), _class_key(), ClassSpec, Commodity, _date(), DeemedValue (+8 more)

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
Cohesion: 0.09
Nodes (25): AESOVerificationError, metadata_document(), parse_metadata(), parse_pool_price_csv(), report_csv_url(), _today(), verify_recent_prices(), build() (+17 more)

### Community 23 - "nl_hydro.py"
Cohesion: 0.12
Nodes (24): _basic_components(), _billing_conditions(), _cents(), _clean(), _demand_components(), _diesel_energy(), _eligibility(), _energy_components() (+16 more)

### Community 24 - "FortisBCEnergyScraper"
Cohesion: 0.11
Nodes (7): AreaClassSpec, FortisBCEnergyScraper, comp(), comp(), comp(), comp(), comp()

### Community 25 - "TariffRecord"
Cohesion: 0.02
Nodes (22): TariffRecord, AESOScraper, ATCOElectricScraper, DirectEnergyRegulatedScraper, ENMAXPowerScraper, FortisBCElectricScraper, HydroQuebecScraper, finish() (+14 more)

### Community 26 - "_build_model"
Cohesion: 0.05
Nodes (39): _band(), _after_subsidy_level(), apply_tax_lines(), _archetype_context(), _band_limits(), _benchmark(), _bucket_stats(), _build_model() (+31 more)

### Community 27 - "Dn"
Cohesion: 0.06
Nodes (12): d(), Dn, Fn(), Ge(), In(), jo(), kn(), q() (+4 more)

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
Cohesion: 0.12
Nodes (8): _atomic_write(), _descriptor(), main(), preserve(), RawReportSource, RawStore, _read_object(), _report_url()

### Community 32 - "check_db_history.py"
Cohesion: 0.14
Nodes (18): content_hash(), _blob(), _check_integrity(), _columns(), _connect_readonly(), _escape(), _file_sha256(), format_error() (+10 more)

### Community 33 - "el"
Cohesion: 0.15
Nodes (31): buildRegulatedChooser(), button(), chartEvents(), chartWidth(), csvCell(), downloadCsv(), el(), eventsBlock() (+23 more)

### Community 34 - "coverage_gate.py"
Cohesion: 0.09
Nodes (24): active_utilities(), _day(), document_update_dates(), _escape(), evaluate(), format_report(), format_summary(), freshness_exemption() (+16 more)

### Community 35 - "validate_tariff"
Cohesion: 0.33
Nodes (3): _validate_charge_value(), validate_tariff(), ValidationResult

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
Nodes (20): _aeso_bin_moment(), ArchetypeDataError, _calendar(), key(), _easter(), holiday_date(), holiday_dates(), hour_calendar() (+12 more)

### Community 40 - "_EnFr"
Cohesion: 0.09
Nodes (15): skip(), block_period_entry(), _block_windows(), _demand_tier_factor(), _demand_windows(), _energy_tier_scale(), _EnFr, _fixed_variant_groups() (+7 more)

### Community 41 - "EnergirScraper"
Cohesion: 0.12
Nodes (9): EnergirScraper, component(), component(), component(), _long(), _month(), _month_end(), _quarter_end() (+1 more)

### Community 42 - "resource_monitor.py"
Cohesion: 0.07
Nodes (18): api_get(), _available_memory(), _cpu_counters(), Decision, _FileTime, Gate, no(), _kernel32() (+10 more)

### Community 43 - "no"
Cohesion: 0.09
Nodes (4): f(), no, oo(), so()

### Community 44 - "l"
Cohesion: 0.15
Nodes (13): _calculateBarIndexPixels(), co(), _getAxis(), _getAxisCount(), getFirstScaleIdForIndexAxis(), getMaxOverflow(), l(), parseArrayData() (+5 more)

### Community 45 - ".fetch_page"
Cohesion: 0.04
Nodes (11): describe_response(), extract_handbook_pages(), FortisAlbertaScraper, find_bylaw_url(), parse_appendix(), comp(), PentictonScraper, YukonElectricalScraper (+3 more)

### Community 46 - "build_demand_records"
Cohesion: 0.18
Nodes (12): build_demand_records(), classify_classification(), _demand_bounds(), exclusion_reason(), market_energy_component(), _name_bounds(), _norm_name(), _num() (+4 more)

### Community 47 - ".parse_pages"
Cohesion: 0.18
Nodes (3): LibertyGasNBScraper, comp(), _month_end()

### Community 48 - "parse_rates"
Cohesion: 0.18
Nodes (5): NelsonHydroScraper, parse_rates(), comp(), _schedule(), _schedule_years()

### Community 49 - "naka_power.py"
Cohesion: 0.10
Nodes (16): _base_components(), _between(), _communities(), find_rate_update_url(), find_schedule(), _iso(), NakaPowerScraper, parse_rate_update() (+8 more)

### Community 50 - "os"
Cohesion: 0.09
Nodes (18): api_url(), origin_repository(), parse_remote(), repository_or_none(), RepositoryError, resolve_repository(), server_url(), _user_agent() (+10 more)

### Community 51 - "Cr"
Cohesion: 0.09
Nodes (19): afterInit(), Bi(), br(), C(), Cr, fa(), $i(), ii() (+11 more)

### Community 52 - "spark-gap.js"
Cohesion: 0.21
Nodes (28): chart(), copText(), customer(), customerName(), dataItems(), dataNode(), detailsFor(), el() (+20 more)

### Community 54 - "maritime_electric.py"
Cohesion: 0.10
Nodes (10): _amounts(), _expect_amounts(), _extract_pages(), MaritimeElectricScraper, _parse_date(), _require(), _schedule_date(), _schedule_sections() (+2 more)

### Community 55 - "lethbridge.py"
Cohesion: 0.10
Nodes (14): _amount(), _component(), find_link(), _flat(), _iso(), LethbridgeScraper, parse_bylaw(), parse_price() (+6 more)

### Community 56 - "render"
Cohesion: 0.22
Nodes (26): buildMarketChooser(), buildModelChooser(), buildTariffChooser(), byId(), chooseModel(), clearChart(), defaultLevel(), ensureChooser() (+18 more)

### Community 57 - "archetypes.js"
Cohesion: 0.17
Nodes (37): badge(), buildingName(), cell(), chart(), chartLabel(), codeLabel(), compose(), dataElement() (+29 more)

### Community 58 - "io"
Cohesion: 0.22
Nodes (7): build(), cents(), check_no_loss(), _csv(), load_supplement(), main(), parse_args()

### Community 59 - "archetype_costs.py"
Cohesion: 0.06
Nodes (29): archetype_costs_problems(), _brief(), build_archetype_costs(), _check_demand_wording(), clock_labels(), config_problems(), _digest(), enbridge_heating_value() (+21 more)

### Community 60 - "o"
Cohesion: 0.07
Nodes (44): ci(), e(), fi(), g(), gi(), He(), hi(), je() (+36 more)

### Community 61 - "renderRollingMethodology"
Cohesion: 0.16
Nodes (33): albertaPending(), binRangeText(), dataSpan(), describeMarketChecks(), describeMonthNotes(), describeRevisions(), eraName(), formatCount() (+25 more)

### Community 63 - "pathlib"
Cohesion: 0.07
Nodes (19): diff_runs(), get_snapshots_for_run(), main(), print_diff_report(), build_revisions(), derive_provenance(), export_all(), export_archetype_costs() (+11 more)

### Community 64 - "across-canada.js"
Cohesion: 0.33
Nodes (15): context(), dataEl(), dataItems(), dataNode(), el(), fill(), joinWith(), load() (+7 more)

### Community 65 - ".price_fuel"
Cohesion: 0.09
Nodes (18): _days(), _effective(), enmax_class(), _Fail, _no_live_class(), _not_computable(), price_electricity(), price_gas() (+10 more)

### Community 66 - "model_monitoring_issue.js"
Cohesion: 0.18
Nodes (12): collectContext(), freshnessRegion(), fs, managedRegion(), path, reportWorkflow(), runPython(), { spawnSync } (+4 more)

### Community 67 - "model_monitoring.py"
Cohesion: 0.11
Nodes (15): _evidence(), freshness_report(), _held_until_monthly_price(), model_cost_quarterly(), _monthly_occurrences(), _monthly_price_check(), next_scheduled(), _quarter() (+7 more)

### Community 69 - "graphify_hook.py"
Cohesion: 0.07
Nodes (38): build(), callflow_sections(), changed_in_head(), check_no_local_paths(), commit_outputs(), community_labels(), digest(), directory_rules() (+30 more)

### Community 70 - "fetch_heating_oil.py"
Cohesion: 0.18
Nodes (8): download(), empty_document(), main(), merge(), parse(), refresh(), RevisionError, write()

### Community 73 - "n"
Cohesion: 0.08
Nodes (13): ar(), configure(), er(), getCenterPoint(), gn, inRange(), ir(), lr (+5 more)

### Community 74 - "oeb_tariff.py"
Cohesion: 0.10
Nodes (26): _add_footnote_credits(), _allowance_applies(), _alternatives(), _class_title(), Classification, _cls_title(), _component(), _condition() (+18 more)

### Community 76 - "spark_gap.py"
Cohesion: 0.05
Nodes (51): _band(), _brief_utility(), build_spark_gap(), _cents_per_kwh(), _choices(), compare(), config_problems(), _date_ok() (+43 more)

### Community 82 - "DocumentPage"
Cohesion: 0.03
Nodes (24): RateComponent, BCHydroScraper, schedule(), schedule(), add(), section(), extract_schedule_pages(), domestic_supply_credit() (+16 more)

### Community 84 - "market_quarterly.py"
Cohesion: 0.15
Nodes (10): build_document(), complete_quarters(), hour_weighted_mean(), _month(), _number(), quarter_months(), quarter_of(), QuarterlyError (+2 more)

### Community 86 - "ManitobaHydroScraper"
Cohesion: 0.09
Nodes (9): ManitobaHydroScraper, _mb_assign_blocks(), _mb_assign_demand_blocks(), _mb_component(), _mb_effective(), _mb_number(), _mb_pairs(), _mb_section() (+1 more)

### Community 87 - ".__init__"
Cohesion: 0.05
Nodes (4): ENMAXEnergyScraper, EPCOREnergyAlbertaScraper, EPCORGasScraper, TorontoHydroScraper

### Community 88 - "parse_tariff_pages"
Cohesion: 0.10
Nodes (15): _approved_copies(), _cover_case_number(), _dedupe_classifications(), _iso(), parse_tariff_pages(), add_line(), extend_tail(), flush_allowance() (+7 more)

### Community 89 - "run_scrape.py"
Cohesion: 0.06
Nodes (23): append_step_summary(), canonical_snapshot(), emit_github_notice(), format_github_notice(), format_summary_markdown(), init_db(), load_scraper(), main() (+15 more)

### Community 90 - "pa"
Cohesion: 0.08
Nodes (20): aa(), buildTicks(), ca(), da(), Do(), draw(), ei(), ga() (+12 more)

### Community 91 - "showModal"
Cohesion: 0.18
Nodes (26): addToComparison(), buildMarketCallout(), buildSourceSection(), chargeHtml(), cleanNotes(), compareChargeHtml(), componentPeriod(), endedBadge() (+18 more)

### Community 92 - "rate_history.py"
Cohesion: 0.26
Nodes (6): _check_list(), _component_matches(), _full(), line_components(), record_selected(), series_problems()

### Community 93 - "main"
Cohesion: 0.15
Nodes (14): _check_benchmark(), fingerprint(), generation_receipt(), input_fingerprints(), _json(), main(), _normalize(), observe_previous() (+6 more)

### Community 95 - "red_deer.py"
Cohesion: 0.15
Nodes (10): build_records(), _flat(), _iso(), parse_delivery_page(), parse_rolr_page(), parse_schedule_a(), parse_schedule_d(), _quarter() (+2 more)

### Community 96 - "new_westminster.py"
Cohesion: 0.15
Nodes (10): _body(), find_bylaw_url(), _iso(), NewWestminsterScraper, _one(), parse_schedule(), add(), comp() (+2 more)

### Community 97 - "compareBlock"
Cohesion: 0.38
Nodes (7): compareBlock(), fillSelect(), lineOption(), orList(), sortedLines(), syncTariffChooser(), typeRank()

### Community 98 - "HeritageGasScraper"
Cohesion: 0.09
Nodes (5): _gcrr_end(), HeritageGasScraper, comp(), _month_end(), SaskEnergyScraper

### Community 99 - "wa"
Cohesion: 0.09
Nodes (11): b(), ba(), buildLookupTable(), _generate(), _getTimestampsForTable(), initOffsets(), Ma(), rt() (+3 more)

### Community 100 - "OntarioLDCScraper"
Cohesion: 0.07
Nodes (8): clean_zone(), OntarioLDCScraper, energy(), make_vol_delivery(), _slug(), _zone_default(), _complete_run(), numbering_gap()

### Community 101 - "MarketDataError"
Cohesion: 0.14
Nodes (14): _actual_rates(), _cell(), _cell_number(), _clean(), MarketDataError, _month_columns(), _number(), parse_ga_deferral() (+6 more)

### Community 102 - "renderMarketPricing"
Cohesion: 0.25
Nodes (18): applyMarketSchema(), fixed(), getFilteredSurface(), getMarketControls(), heatmapColor(), heatmapValuesTable(), hourLabel(), marketChartCanvas() (+10 more)

### Community 105 - "._try_live_scrape"
Cohesion: 0.11
Nodes (10): amendment_effective(), amendment_pattern(), GrandForksScraper, _iso(), newest_document_url(), newest_media_url(), parse_schedule(), comp() (+2 more)

### Community 106 - "ReportSource"
Cohesion: 0.17
Nodes (10): _best_versions(), _cache_folder(), load_hoep(), load_hoep_averages(), _parse_date(), parse_hoep_csv(), parse_listing(), ReportSource (+2 more)

### Community 108 - "model_monitoring.py"
Cohesion: 0.15
Nodes (12): _break_reasons(), customer(), compare_models(), _cost_change(), _example_customer(), history_states(), _level_summary(), _median() (+4 more)

### Community 109 - "main"
Cohesion: 0.14
Nodes (11): extract_pdf_tables(), read_csv_rows(), csv_bytes(), output_bytes(), main(), parse_args(), _read(), render_document() (+3 more)

### Community 111 - "generate_market_pricing.py"
Cohesion: 0.15
Nodes (19): build_document(), build_surface(), check_complete(), check_ga_units(), check_hoep_unit(), check_years(), coverage(), cross_check_hoep() (+11 more)

### Community 113 - "parse_html"
Cohesion: 0.16
Nodes (10): _blocks(), extract_brochure_columns(), find_brochure_url(), _flat(), _iso(), MedicineHatScraper, parse_energy_page(), parse_rates() (+2 more)

### Community 115 - "build_models"
Cohesion: 0.04
Nodes (31): input_checks(), _archetype_summary(), _block_period_problem(), block_periods_config(), _brief(), build_models(), compose_pairs(), coverage_report() (+23 more)

### Community 116 - "chart.js"
Cohesion: 0.17
Nodes (11): files, integrity, license, retrieved, source, version, chart.js/chart.umd.min.js, chart.js/LICENSE.md (+3 more)

### Community 118 - "formatMonthKey"
Cohesion: 0.33
Nodes (11): formatMonthKey(), hasAlbertaMarketData(), hasObservedMarketData(), hasRollingMarketData(), marketDoc(), marketSchema(), monthRuns(), nextMonthKey() (+3 more)

### Community 119 - "french.py"
Cohesion: 0.08
Nodes (13): and_list(), day(), money(), ga_adjustments_fr(), _gap(), _heatmap_basis_fr(), load_ga(), load_ga_reports() (+5 more)

### Community 120 - "describe_downloads.py"
Cohesion: 0.19
Nodes (8): build(), describe(), DescribeError, fetch_releases(), _get(), main(), published_packages(), releases_page()

### Community 121 - "s"
Cohesion: 0.07
Nodes (19): As, average(), cs(), dataset(), ds(), fr(), fs(), gr() (+11 more)

### Community 122 - "json"
Cohesion: 0.12
Nodes (17): format_summary(), load_config(), load_json(), main(), write_archetype_costs(), export_representative_models(), start_model_receipt(), format_coverage() (+9 more)

### Community 123 - "renderHeatmapBasis"
Cohesion: 0.40
Nodes (5): dayAfter(), monthNotes(), renderHeatmapBasis(), rollingHoursText(), unobservedHoepMonths()

### Community 126 - "parse_manual"
Cohesion: 0.16
Nodes (5): _iso(), manual_effective(), parse_manual(), record(), SummersideElectricScraper

### Community 128 - "french_of"
Cohesion: 0.21
Nodes (8): runs_in_band(), _energy_estimate(), failed(), unavailable(), _estimate_info(), french_of(), market_reason_fr(), _no_estimate()

### Community 129 - "saint_john_energy.py"
Cohesion: 0.12
Nodes (12): _applicability(), _cents(), _Class, _class_blocks(), _energy_rows(), find_manual_url(), _iso(), manual_revision() (+4 more)

### Community 130 - "write_json"
Cohesion: 0.21
Nodes (5): read_evidence_archive(), _replace_text(), save_cost_quarterly(), save_generation_receipt(), write_json()

### Community 131 - "parse_bylaw"
Cohesion: 0.20
Nodes (4): _iso(), parse_bylaw(), schedule_a_effective(), SummerlandScraper

### Community 132 - "downloads.js"
Cohesion: 0.48
Nodes (11): checkHelp(), count(), el(), filesTable(), link(), load(), notice(), releasesFallback() (+3 more)

### Community 133 - "_method_text"
Cohesion: 0.22
Nodes (6): percent(), _decided_fr(), _method_text(), _rates_text(), _rates_text_fr(), _territorial_method_parts()

### Community 135 - "apply_usage_bounds"
Cohesion: 0.29
Nodes (4): apply_usage_bounds(), bands_for_demand(), _kw(), resolve_size_band()

### Community 136 - "parse_hoep_averages"
Cohesion: 0.40
Nodes (3): _find_text(), parse_hoep_averages(), _parse_xml()

### Community 137 - "_regex_ok"
Cohesion: 0.40
Nodes (4): _compiled(), _program_problem(), _regex_ok(), _selector_ok()

### Community 138 - "class_loss_factors"
Cohesion: 0.40
Nodes (4): _energy_loss_factors(), class_loss_factors(), LossFactor, add_loss()

### Community 140 - "main"
Cohesion: 0.50
Nodes (3): http_get(), main(), parse_args()

## Knowledge Gaps
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TariffRecord` connect `TariffRecord` to `re`, `saint_john_energy.py`, `enmax_power.py`, `parse_bylaw`, `nb_power.py`, `ontario_ldc.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `validate_tariff`, `EnergirScraper`, `.fetch_page`, `build_demand_records`, `.parse_pages`, `parse_rates`, `naka_power.py`, `maritime_electric.py`, `lethbridge.py`, `QulliqScraper`, `oeb_tariff.py`, `DocumentPage`, `ManitobaHydroScraper`, `.__init__`, `run_scrape.py`, `red_deer.py`, `new_westminster.py`, `HeritageGasScraper`, `OntarioLDCScraper`, `._try_live_scrape`, `parse_html`, `parse_manual`?**
  _High betweenness centrality (0.127) - this node is a cross-community bridge._
- **Are the 78 inferred relationships involving `TariffRecord` (e.g. with `canonical_snapshot()` and `main()`) actually correct?**
  _`TariffRecord` has 78 INFERRED edges - model-reasoned connections that need verification._
- **Should `re` be split into smaller, more focused modules?**
  _Cohesion score 0.033540575916230365 - nodes in this community are weakly interconnected._
- **Why does `RateComponent` connect `DocumentPage` to `re`, `saint_john_energy.py`, `enmax_power.py`, `parse_bylaw`, `nb_power.py`, `ontario_ldc.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `TariffRecord`, `validate_tariff`, `EnergirScraper`, `.fetch_page`, `build_demand_records`, `.parse_pages`, `parse_rates`, `naka_power.py`, `maritime_electric.py`, `lethbridge.py`, `QulliqScraper`, `oeb_tariff.py`, `ManitobaHydroScraper`, `.__init__`, `red_deer.py`, `new_westminster.py`, `HeritageGasScraper`, `OntarioLDCScraper`, `._try_live_scrape`, `parse_html`, `parse_manual`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `RateComponent` (e.g. with `AESOScraper` and `ATCOElectricScraper`) actually correct?**
  _`RateComponent` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `Any` be split into smaller, more focused modules?**
  _Cohesion score 0.04949698189134809 - nodes in this community are weakly interconnected._
- **Why does `BaseScraper` connect `re` to `saint_john_energy.py`, `enmax_power.py`, `parse_bylaw`, `nb_power.py`, `ontario_ldc.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `TariffRecord`, `EnergirScraper`, `.fetch_page`, `.parse_pages`, `parse_rates`, `naka_power.py`, `maritime_electric.py`, `lethbridge.py`, `QulliqScraper`, `DocumentPage`, `ManitobaHydroScraper`, `.__init__`, `run_scrape.py`, `red_deer.py`, `new_westminster.py`, `HeritageGasScraper`, `OntarioLDCScraper`, `._try_live_scrape`, `parse_html`, `parse_manual`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._