# Graph Report - canada-utility-costs  (2026-12-11)

## Corpus Check
- 107 files · ~446,129 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: .css 7, (none) 4)

## Summary
- 4774 nodes · 13725 edges · 158 communities (120 shown, 38 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 450 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5108901f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- BaseScraper
- Any
- enmax_power.py
- app.js
- rate-history.js
- ._try_live_scrape
- chart.umd.min.js
- archive_ontario_price.py
- nb_power.py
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
- .fetch_page
- build_demand_records
- .parse_pages
- TariffRecord
- naka_power.py
- os
- Cr
- spark-gap.js
- NewfoundlandPowerScraper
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
- .mark_live_parsed
- model_monitoring_issue.js
- model_monitoring.py
- QulliqScraper
- graphify_hook.py
- fetch_heating_oil.py
- n
- TariffCharge
- spark_gap.py
- DocumentPage
- market_quarterly.py
- ManitobaHydroScraper
- .__init__
- parse_tariff_pages
- registry.py
- pa
- showModal
- rate_history.py
- migrate_history.py
- Cn
- red_deer.py
- parse_schedule
- compareBlock
- HeritageGasScraper
- wa
- OntarioLDCScraper
- MarketDataError
- renderMarketPricing
- SaskEnergyScraper
- ._try_live_scrape
- ReportSource
- _o
- build
- build_ontario_market.py
- generate_market_pricing.py
- _strings
- parse_html
- ro
- build_models
- chart.js
- export_json.py
- formatMonthKey
- ga_adjustments_fr
- ._try_live_scrape
- s
- json
- renderHeatmapBasis
- MarketDataError
- .update
- workflow_checks
- .fetch_bytes
- french_of
- re
- Yn
- parse_rpp_page
- downloads.js
- _method_text
- sys
- model_cost_quarterly
- parse_hoep_averages
- ATCOElectricScraper
- yt
- clean_zone
- main
- ENMAXPowerScraper
- .getDatasetMeta
- Se
- ._parse_gs1
- compare_to_seed
- _new_charge
- DirectEnergyRegulatedScraper
- ENMAXEnergyScraper
- ._parse_residential
- SaintJohnEnergyScraper
- On
- compose_pairs
- validate_tariff
- .buildOrUpdateControllers
- extract_handbook_pages
- extract_schedule_pages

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

## Communities (158 total, 38 thin omitted)

### Community 0 - "BaseScraper"
Cohesion: 0.04
Nodes (34): BaseScraper, RateComponent, _flat(), _grid(), _soup_text(), _extract_pages(), _schedule_sections(), find_bylaw_url() (+26 more)

### Community 1 - "Any"
Cohesion: 0.04
Nodes (36): day(), _after_subsidy_record(), skip(), _annual_band_groups(), _as_date(), _as_of(), block_period_entry(), bucket_of() (+28 more)

### Community 2 - "enmax_power.py"
Cohesion: 0.10
Nodes (33): _build_record(), _cells(), _class_pages(), _class_values(), _ClassSpec, _component(), _date(), extract_schedule_pages() (+25 more)

### Community 3 - "app.js"
Cohesion: 0.10
Nodes (38): announceCopy(), applyBranding(), applySiteConfig(), buildSourceLookup(), capitalize(), centsText(), clearAllFilters(), closeDropdowns() (+30 more)

### Community 4 - "rate-history.js"
Cohesion: 0.08
Nodes (42): andList(), applyRoute(), attachRevisions(), buildLines(), buildSeries(), chargeName(), checkEvents(), checkKind() (+34 more)

### Community 5 - "._try_live_scrape"
Cohesion: 0.06
Nodes (11): HydroQuebecScraper, domestic_supply_credit(), finish(), flex_components(), g9_common(), positive(), voltage_credits(), build() (+3 more)

### Community 6 - "chart.umd.min.js"
Cohesion: 0.02
Nodes (94): addElements(), ae(), Ai(), an(), as(), average(), beforeDatasetDraw(), beforeDatasetsDraw() (+86 more)

### Community 7 - "archive_ontario_price.py"
Cohesion: 0.07
Nodes (43): ApiResult, apply_lfda(), _by_month(), _check_days(), _check_hours(), _days(), describe_month(), download_reports() (+35 more)

### Community 8 - "nb_power.py"
Cohesion: 0.11
Nodes (8): _cents_total(), _clean(), _component(), _money(), NBPowerScraper, _page_effective_date(), _section_rows(), _table_after()

### Community 9 - "a"
Cohesion: 0.05
Nodes (24): a(), afterDatasetsUpdate(), bo(), determineDataLimits(), Eo(), fe(), getLabelAndValue(), j() (+16 more)

### Community 10 - "._energy_entries"
Cohesion: 0.10
Nodes (11): _connection_optional(), _criteria_text(), _is_conditional_credit(), _is_regulatory_rider(), _norm_class_name(), select_energy_classification(), _split_criteria(), _split_seasonal() (+3 more)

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
Nodes (84): andList(), benchmarkUsable(), buildingName(), buildingsDetails(), byId(), cell(), cents(), changeText() (+76 more)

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
Nodes (16): _amount(), ATCOGasScraper, comp(), _class_key(), ClassSpec, Commodity, _date(), DeemedValue (+8 more)

### Community 19 - "EPCOROntarioGasScraper"
Cohesion: 0.09
Nodes (20): _cell_values(), _cents_to_dollars(), ClassSpec, _display(), EPCOROntarioGasScraper, comp(), find_rate_order_url(), _Line (+12 more)

### Community 20 - "fortisalberta.py"
Cohesion: 0.15
Nodes (25): _applicable(), _balancing_pool_rider(), _base_rider(), _charge(), _ClassSpec, _date(), _demand_rules(), _Document (+17 more)

### Community 21 - "fortisbc_electric.py"
Cohesion: 0.17
Nodes (33): _adopted_customer_charge(), _cents_to_dollars(), _component(), _customer_charge_component(), _flatten(), _page_source(), _PageSource, _parse_commercial() (+25 more)

### Community 22 - "build_alberta_market.py"
Cohesion: 0.08
Nodes (27): AESOVerificationError, metadata_document(), parse_metadata(), parse_pool_price_csv(), report_csv_url(), _today(), verify_recent_prices(), build() (+19 more)

### Community 23 - "nl_hydro.py"
Cohesion: 0.08
Nodes (27): _basic_components(), _billing_conditions(), _cents(), _clean(), _demand_components(), _diesel_energy(), _eligibility(), _energy_components() (+19 more)

### Community 24 - "FortisBCEnergyScraper"
Cohesion: 0.11
Nodes (7): AreaClassSpec, FortisBCEnergyScraper, comp(), comp(), comp(), comp(), comp()

### Community 25 - "extract_effective_date"
Cohesion: 0.06
Nodes (11): BCHydroScraper, schedule(), schedule(), value(), add(), section(), amounts(), numeric_line() (+3 more)

### Community 26 - "_build_model"
Cohesion: 0.05
Nodes (42): _band(), _after_subsidy_level(), apply_tax_lines(), _archetype_context(), _band_limits(), _benchmark(), _bucket_stats(), _build_model() (+34 more)

### Community 27 - "Dn"
Cohesion: 0.07
Nodes (8): d(), Dn, ei(), jo(), kn(), q(), wn(), Ze()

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
Cohesion: 0.16
Nodes (17): _blob(), _check_integrity(), _columns(), _connect_readonly(), _escape(), _file_sha256(), format_error(), format_notice() (+9 more)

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
Cohesion: 0.05
Nodes (17): _calculateBarValuePixels(), cn(), ct(), en(), fn, g(), fo(), hn() (+9 more)

### Community 37 - "drawPricePanel"
Cohesion: 0.15
Nodes (27): addYears(), chartSvg(), dateTicks(), dayNumber(), drawEvents(), drawPricePanel(), drawQuarterPanel(), gapLabel() (+19 more)

### Community 38 - "market_pricing.py"
Cohesion: 0.16
Nodes (11): _as_date(), get_market_tariff_metadata(), get_monthly_average(), get_monthly_series(), get_observed_bin(), historical_market_price(), load_ontario_market_pricing(), load_shape_price() (+3 more)

### Community 39 - "math"
Cohesion: 0.10
Nodes (18): _aeso_bin_moment(), ArchetypeDataError, _calendar(), key(), _easter(), holiday_date(), holiday_dates(), hour_calendar() (+10 more)

### Community 40 - "_EnFr"
Cohesion: 0.07
Nodes (21): money(), number(), apply_usage_bounds(), _archetype_set(), _block_windows(), _bounds_text(), _demand_tier_factor(), _demand_windows() (+13 more)

### Community 41 - "EnergirScraper"
Cohesion: 0.12
Nodes (9): EnergirScraper, component(), component(), component(), _long(), _month(), _month_end(), _quarter_end() (+1 more)

### Community 42 - "resource_monitor.py"
Cohesion: 0.07
Nodes (18): api_get(), _available_memory(), _cpu_counters(), Decision, _FileTime, Gate, no(), _kernel32() (+10 more)

### Community 43 - "no"
Cohesion: 0.10
Nodes (3): no, oo(), so()

### Community 44 - "l"
Cohesion: 0.16
Nodes (18): _calculateBarIndexPixels(), co(), dt(), _getAxis(), _getAxisCount(), getFirstScaleIdForIndexAxis(), getMaxOverflow(), _getRuler() (+10 more)

### Community 45 - ".fetch_page"
Cohesion: 0.08
Nodes (5): describe_response(), GrandForksScraper, PentictonScraper, SummerlandScraper, SummersideElectricScraper

### Community 46 - "build_demand_records"
Cohesion: 0.13
Nodes (21): _energy_loss_factors(), _allowance_applies(), build_demand_records(), class_loss_factors(), _class_title(), Classification, classify_classification(), _cls_title() (+13 more)

### Community 47 - ".parse_pages"
Cohesion: 0.18
Nodes (3): LibertyGasNBScraper, comp(), _month_end()

### Community 48 - "TariffRecord"
Cohesion: 0.06
Nodes (8): TariffRecord, AESOScraper, EPCORGasScraper, MedicineHatScraper, NakaPowerScraper, NelsonHydroScraper, record(), TorontoHydroScraper

### Community 49 - "naka_power.py"
Cohesion: 0.12
Nodes (15): _base_components(), _between(), _communities(), find_rate_update_url(), find_schedule(), _iso(), parse_rate_update(), parse_schedule() (+7 more)

### Community 50 - "os"
Cohesion: 0.09
Nodes (18): api_url(), origin_repository(), parse_remote(), repository_or_none(), RepositoryError, resolve_repository(), server_url(), _user_agent() (+10 more)

### Community 51 - "Cr"
Cohesion: 0.09
Nodes (19): afterInit(), Bi(), br(), Cr, f(), fa(), $i(), ii() (+11 more)

### Community 52 - "spark-gap.js"
Cohesion: 0.21
Nodes (28): chart(), copText(), customer(), customerName(), dataItems(), dataNode(), detailsFor(), el() (+20 more)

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
Cohesion: 0.04
Nodes (45): archetype_costs_problems(), _brief(), build_archetype_costs(), _check_demand_wording(), clock_labels(), config_problems(), _days(), _digest() (+37 more)

### Community 60 - "o"
Cohesion: 0.08
Nodes (43): b(), ci(), e(), fi(), Fn(), g(), gi(), Gn() (+35 more)

### Community 61 - "renderRollingMethodology"
Cohesion: 0.16
Nodes (33): albertaPending(), binRangeText(), dataSpan(), describeMarketChecks(), describeMonthNotes(), describeRevisions(), eraName(), formatCount() (+25 more)

### Community 63 - "run_scrape.py"
Cohesion: 0.08
Nodes (17): derive_provenance(), utc_now(), append_step_summary(), canonical_snapshot(), emit_github_notice(), format_github_notice(), format_summary_markdown(), init_db() (+9 more)

### Community 64 - "across-canada.js"
Cohesion: 0.33
Nodes (15): context(), dataEl(), dataItems(), dataNode(), el(), fill(), joinWith(), load() (+7 more)

### Community 65 - ".mark_live_parsed"
Cohesion: 0.13
Nodes (6): _expect_amounts(), MaritimeElectricScraper, component(), record(), _require(), _section()

### Community 66 - "model_monitoring_issue.js"
Cohesion: 0.18
Nodes (12): collectContext(), freshnessRegion(), fs, managedRegion(), path, reportWorkflow(), runPython(), { spawnSync } (+4 more)

### Community 67 - "model_monitoring.py"
Cohesion: 0.09
Nodes (28): _check_benchmark(), compare_models(), _cost_change(), fingerprint(), generation_receipt(), input_fingerprints(), _json(), _level_summary() (+20 more)

### Community 69 - "graphify_hook.py"
Cohesion: 0.07
Nodes (38): build(), callflow_sections(), changed_in_head(), check_no_local_paths(), commit_outputs(), community_labels(), digest(), directory_rules() (+30 more)

### Community 70 - "fetch_heating_oil.py"
Cohesion: 0.17
Nodes (8): download(), empty_document(), main(), merge(), parse(), refresh(), RevisionError, write()

### Community 73 - "n"
Cohesion: 0.12
Nodes (8): ar(), configure(), er(), ir(), lr, nr, or(), start()

### Community 74 - "TariffCharge"
Cohesion: 0.20
Nodes (5): _add_footnote_credits(), _alternatives(), _promote_interval_transmission(), _size_range(), TariffCharge

### Community 76 - "spark_gap.py"
Cohesion: 0.05
Nodes (51): _band(), _brief_utility(), build_spark_gap(), _cents_per_kwh(), _choices(), compare(), config_problems(), _date_ok() (+43 more)

### Community 82 - "DocumentPage"
Cohesion: 0.05
Nodes (4): NovaScotiaPowerScraper, tiers(), demand_component(), transformer_credit()

### Community 84 - "market_quarterly.py"
Cohesion: 0.15
Nodes (10): build_document(), complete_quarters(), hour_weighted_mean(), _month(), _number(), quarter_months(), quarter_of(), QuarterlyError (+2 more)

### Community 86 - "ManitobaHydroScraper"
Cohesion: 0.09
Nodes (12): ManitobaHydroScraper, _mb_assign_blocks(), _mb_assign_demand_blocks(), _mb_component(), _mb_effective(), _mb_flat(), _mb_lines(), _mb_number() (+4 more)

### Community 88 - "parse_tariff_pages"
Cohesion: 0.09
Nodes (17): _approved_copies(), _cover_case_number(), _dedupe_classifications(), _deinterleave_heading(), _iso(), LossFactor, parse_tariff_pages(), add_loss() (+9 more)

### Community 89 - "registry.py"
Cohesion: 0.14
Nodes (8): dispatch_input_errors(), find_utility(), get_utilities_by_province(), get_utility(), load_registry(), main(), normalize_name(), suggest_names()

### Community 90 - "pa"
Cohesion: 0.11
Nodes (11): aa(), ca(), da(), ga(), ha(), K(), la(), pa (+3 more)

### Community 91 - "showModal"
Cohesion: 0.18
Nodes (26): addToComparison(), buildMarketCallout(), buildSourceSection(), chargeHtml(), cleanNotes(), compareChargeHtml(), componentPeriod(), endedBadge() (+18 more)

### Community 92 - "rate_history.py"
Cohesion: 0.26
Nodes (6): _check_list(), _component_matches(), _full(), line_components(), record_selected(), series_problems()

### Community 93 - "migrate_history.py"
Cohesion: 0.11
Nodes (11): _assets(), check_database(), copy_packages(), fetch(), GitHub, main(), migrate(), MigrationError (+3 more)

### Community 95 - "red_deer.py"
Cohesion: 0.20
Nodes (9): build_records(), _flat(), _iso(), parse_delivery_page(), parse_rolr_page(), parse_schedule_a(), parse_schedule_d(), _quarter() (+1 more)

### Community 96 - "parse_schedule"
Cohesion: 0.24
Nodes (8): _body(), _iso(), _one(), parse_schedule(), add(), comp(), rider_components(), _riders()

### Community 97 - "compareBlock"
Cohesion: 0.38
Nodes (7): compareBlock(), fillSelect(), lineOption(), orList(), sortedLines(), syncTariffChooser(), typeRank()

### Community 98 - "HeritageGasScraper"
Cohesion: 0.17
Nodes (4): _gcrr_end(), HeritageGasScraper, comp(), _month_end()

### Community 99 - "wa"
Cohesion: 0.07
Nodes (18): ba(), buildLookupTable(), buildTicks(), et(), _generate(), getLabels(), getPixelForTick(), getPixelForValue() (+10 more)

### Community 100 - "OntarioLDCScraper"
Cohesion: 0.08
Nodes (7): clear_oeb_cache(), oeb_distributor_for_registry(), OntarioLDCScraper, energy(), make_vol_delivery(), preview(), _slug()

### Community 101 - "MarketDataError"
Cohesion: 0.17
Nodes (10): _actual_rates(), _cell(), _clean(), _month_columns(), parse_ga_deferral(), parse_ga_kwh(), parse_ga_mwh(), parse_ga_recovery() (+2 more)

### Community 102 - "renderMarketPricing"
Cohesion: 0.25
Nodes (18): applyMarketSchema(), fixed(), getFilteredSurface(), getMarketControls(), heatmapColor(), heatmapValuesTable(), hourLabel(), marketChartCanvas() (+10 more)

### Community 105 - "._try_live_scrape"
Cohesion: 0.14
Nodes (9): amendment_effective(), amendment_pattern(), _iso(), newest_document_url(), newest_media_url(), parse_schedule(), comp(), _prices() (+1 more)

### Community 106 - "ReportSource"
Cohesion: 0.24
Nodes (6): _best_versions(), _cache_folder(), load_hoep_averages(), parse_listing(), ReportSource, _yearly_files()

### Community 107 - "_o"
Cohesion: 0.09
Nodes (7): getCenterPoint(), gn, inRange(), No(), _o, tooltipPosition(), tt()

### Community 108 - "build"
Cohesion: 0.11
Nodes (28): assemble(), build(), build_bins(), add(), _cents(), _check_hoep_days(), choose_window(), describe_months() (+20 more)

### Community 109 - "build_ontario_market.py"
Cohesion: 0.10
Nodes (18): Build, coverage(), _limits(), _load(), load_ga_reports(), main(), _mean(), _notes_fr() (+10 more)

### Community 111 - "generate_market_pricing.py"
Cohesion: 0.16
Nodes (18): build_document(), build_surface(), check_complete(), check_ga_units(), check_hoep_unit(), coverage(), cross_check_hoep(), day_type() (+10 more)

### Community 113 - "parse_html"
Cohesion: 0.19
Nodes (9): _blocks(), extract_brochure_columns(), find_brochure_url(), _flat(), _iso(), parse_energy_page(), parse_rates(), _prices() (+1 more)

### Community 115 - "build_models"
Cohesion: 0.05
Nodes (36): input_checks(), _archetype_summary(), bands_for_demand(), _block_period_problem(), block_periods_config(), _brief(), build_models(), coverage_report() (+28 more)

### Community 116 - "chart.js"
Cohesion: 0.17
Nodes (11): files, integrity, license, retrieved, source, version, chart.js/chart.umd.min.js, chart.js/LICENSE.md (+3 more)

### Community 117 - "export_json.py"
Cohesion: 0.12
Nodes (10): build_revisions(), export_all(), export_archetype_costs(), export_rate_history_revisions(), export_spark_gap(), _none_first(), _number_or_none(), _same_value() (+2 more)

### Community 118 - "formatMonthKey"
Cohesion: 0.33
Nodes (11): formatMonthKey(), hasAlbertaMarketData(), hasObservedMarketData(), hasRollingMarketData(), marketDoc(), marketSchema(), monthRuns(), nextMonthKey() (+3 more)

### Community 119 - "ga_adjustments_fr"
Cohesion: 0.18
Nodes (6): and_list(), ga_adjustments_fr(), _heatmap_basis_fr(), _month_fr(), _rates_fr(), _with_french()

### Community 121 - "s"
Cohesion: 0.07
Nodes (17): As, Ce(), cs(), dataset(), ds(), fs(), ft(), gs() (+9 more)

### Community 122 - "json"
Cohesion: 0.09
Nodes (23): load_config(), load_json(), main(), write_archetype_costs(), export_representative_models(), format_coverage(), load_crosswalk(), load_rates() (+15 more)

### Community 123 - "renderHeatmapBasis"
Cohesion: 0.40
Nodes (5): dayAfter(), monthNotes(), renderHeatmapBasis(), rollingHoursText(), unobservedHoepMonths()

### Community 124 - "MarketDataError"
Cohesion: 0.22
Nodes (9): _cell_number(), check_years(), load_hoep(), MarketDataError, _number(), _parse_date(), parse_hoep_csv(), parse_hoep_page() (+1 more)

### Community 126 - "workflow_checks"
Cohesion: 0.16
Nodes (9): _evidence(), freshness_report(), _held_until_monthly_price(), _monthly_occurrences(), _monthly_price_check(), next_scheduled(), _report_run(), scheduled_due() (+1 more)

### Community 127 - ".fetch_bytes"
Cohesion: 0.07
Nodes (3): FortisBCElectricScraper, YukonElectricalScraper, YukonEnergyScraper

### Community 128 - "french_of"
Cohesion: 0.21
Nodes (8): runs_in_band(), _energy_estimate(), failed(), unavailable(), _estimate_info(), french_of(), market_reason_fr(), _no_estimate()

### Community 129 - "re"
Cohesion: 0.03
Nodes (43): group_schedules(), _heading(), current_tariff_link(), _order_numbers(), _order_periods(), _order_section(), _period(), _amounts() (+35 more)

### Community 131 - "parse_rpp_page"
Cohesion: 0.19
Nodes (11): _cents(), _kwh_threshold(), _num(), OEBDataError, parse_bill_data(), _parse_rpp_date(), parse_rpp_page(), season() (+3 more)

### Community 132 - "downloads.js"
Cohesion: 0.48
Nodes (11): checkHelp(), count(), el(), filesTable(), link(), load(), notice(), releasesFallback() (+3 more)

### Community 133 - "_method_text"
Cohesion: 0.22
Nodes (6): percent(), _decided_fr(), _method_text(), _rates_text(), _rates_text_fr(), _territorial_method_parts()

### Community 134 - "sys"
Cohesion: 0.13
Nodes (9): diff_runs(), get_snapshots_for_run(), main(), print_diff_report(), generate_missing_classes_report(), main(), print_issues(), run_validation() (+1 more)

### Community 135 - "model_cost_quarterly"
Cohesion: 0.16
Nodes (9): _break_reasons(), customer(), _example_customer(), history_states(), model_cost_quarterly(), _quarter(), _quarter_end(), _quarter_values() (+1 more)

### Community 136 - "parse_hoep_averages"
Cohesion: 0.40
Nodes (3): _find_text(), parse_hoep_averages(), _parse_xml()

### Community 139 - "clean_zone"
Cohesion: 0.18
Nodes (4): clean_zone(), split_oeb_distributor(), _complete_run(), numbering_gap()

### Community 140 - "main"
Cohesion: 0.33
Nodes (4): http_get(), main(), parse_args(), write_document()

### Community 144 - "Se"
Cohesion: 0.31
Nodes (4): ke(), Me(), Se, ye()

### Community 146 - "compare_to_seed"
Cohesion: 0.20
Nodes (5): _classify_severity(), _compare_components(), compare_to_seed(), _match_key(), _pair_records()

### Community 147 - "_new_charge"
Cohesion: 0.22
Nodes (8): _condition(), _kind(), _new_charge(), add_line(), extend_tail(), _parse_value(), _tail_split(), _unit()

### Community 153 - "compose_pairs"
Cohesion: 0.33
Nodes (3): compose_pairs(), _pair_composite(), pair_config()

### Community 154 - "validate_tariff"
Cohesion: 0.33
Nodes (3): _validate_charge_value(), validate_tariff(), ValidationResult

## Knowledge Gaps
- **38 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TariffRecord` connect `TariffRecord` to `BaseScraper`, `re`, `enmax_power.py`, `._try_live_scrape`, `nb_power.py`, `ATCOElectricScraper`, `epcor_distribution.py`, `ENMAXPowerScraper`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `DirectEnergyRegulatedScraper`, `ENMAXEnergyScraper`, `build_alberta_market.py`, `fortisalberta.py`, `fortisbc_electric.py`, `extract_effective_date`, `FortisBCEnergyScraper`, `nl_hydro.py`, `._parse_residential`, `SaintJohnEnergyScraper`, `validate_tariff`, `epcor_energy_alberta.py`, `EnergirScraper`, `.fetch_page`, `build_demand_records`, `.parse_pages`, `naka_power.py`, `NewfoundlandPowerScraper`, `lethbridge.py`, `run_scrape.py`, `.mark_live_parsed`, `QulliqScraper`, `DocumentPage`, `ManitobaHydroScraper`, `.__init__`, `._parse_gs1`, `red_deer.py`, `parse_schedule`, `compare_to_seed`, `HeritageGasScraper`, `OntarioLDCScraper`, `SaskEnergyScraper`, `._try_live_scrape`, `parse_html`, `._try_live_scrape`, `.fetch_bytes`?**
  _High betweenness centrality (0.126) - this node is a cross-community bridge._
- **Are the 78 inferred relationships involving `TariffRecord` (e.g. with `canonical_snapshot()` and `main()`) actually correct?**
  _`TariffRecord` has 78 INFERRED edges - model-reasoned connections that need verification._
- **Should `BaseScraper` be split into smaller, more focused modules?**
  _Cohesion score 0.042450507239239633 - nodes in this community are weakly interconnected._
- **Why does `RateComponent` connect `BaseScraper` to `re`, `enmax_power.py`, `._try_live_scrape`, `nb_power.py`, `ATCOElectricScraper`, `._energy_entries`, `epcor_distribution.py`, `ENMAXPowerScraper`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `DirectEnergyRegulatedScraper`, `ENMAXEnergyScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `FortisBCEnergyScraper`, `extract_effective_date`, `._parse_gs1`, `nl_hydro.py`, `._parse_residential`, `validate_tariff`, `epcor_energy_alberta.py`, `EnergirScraper`, `.parse_pages`, `TariffRecord`, `naka_power.py`, `NewfoundlandPowerScraper`, `lethbridge.py`, `.mark_live_parsed`, `QulliqScraper`, `DocumentPage`, `ManitobaHydroScraper`, `.__init__`, `red_deer.py`, `parse_schedule`, `HeritageGasScraper`, `OntarioLDCScraper`, `SaskEnergyScraper`, `._try_live_scrape`, `parse_html`, `._try_live_scrape`, `.fetch_bytes`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `RateComponent` (e.g. with `AESOScraper` and `ATCOElectricScraper`) actually correct?**
  _`RateComponent` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `Any` be split into smaller, more focused modules?**
  _Cohesion score 0.044755244755244755 - nodes in this community are weakly interconnected._
- **Why does `BaseScraper` connect `BaseScraper` to `re`, `enmax_power.py`, `._try_live_scrape`, `nb_power.py`, `ATCOElectricScraper`, `epcor_distribution.py`, `ENMAXPowerScraper`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `DirectEnergyRegulatedScraper`, `ENMAXEnergyScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `FortisBCEnergyScraper`, `extract_effective_date`, `nl_hydro.py`, `SaintJohnEnergyScraper`, `epcor_energy_alberta.py`, `EnergirScraper`, `.fetch_page`, `.parse_pages`, `TariffRecord`, `naka_power.py`, `NewfoundlandPowerScraper`, `lethbridge.py`, `run_scrape.py`, `.mark_live_parsed`, `QulliqScraper`, `DocumentPage`, `ManitobaHydroScraper`, `.__init__`, `red_deer.py`, `HeritageGasScraper`, `OntarioLDCScraper`, `SaskEnergyScraper`, `._try_live_scrape`, `parse_html`, `._try_live_scrape`, `.fetch_bytes`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._