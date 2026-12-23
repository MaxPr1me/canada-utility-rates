# Graph Report - canada-utility-costs  (2026-12-23)

## Corpus Check
- 115 files · ~502,506 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .css 9, (none) 4)

## Summary
- 5111 nodes · 14871 edges · 153 communities (124 shown, 29 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 506 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0e861dad`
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
- _build_model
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
- naka_power.py
- os
- Cr
- spark-gap.js
- pathlib
- lethbridge.py
- render
- archetypes.js
- .__init__
- calc-intervals.js
- o
- renderRollingMethodology
- Gs
- parse_manual
- across-canada.js
- .mark_live_parsed
- model_monitoring_issue.js
- model_monitoring.py
- QulliqScraper
- graphify_hook.py
- calc_parity.py
- n
- TariffCharge
- spark_gap.py
- .__init__
- migrate_history.py
- parse_pool_price_csv
- ENMAXPowerScraper
- oeb_tariff.py
- generate_market_pricing.py
- pa
- showModal
- rate_history.py
- check_db_history.py
- Cn
- NewfoundlandPowerScraper
- .fetch_page
- compareBlock
- gas_runs
- wa
- OntarioLDCScraper
- red_deer.py
- renderMarketPricing
- HeritageGasScraper
- ._try_live_scrape
- main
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
- workflow_checks
- As
- GitHub
- renderHeatmapBasis
- _actual_rates
- parse_bylaw
- market_quarterly.py
- electricity_region
- french_of
- saint_john_energy.py
- registry.py
- fetch_heating_oil.py
- downloads.js
- Any
- ManitobaHydroScraper
- _fixed_variant_groups
- describe_downloads.py
- spark_gap_problems
- argparse
- medicine_hat.py
- build_spark_gap
- main
- ga_adjustments_fr
- Path
- write_spark_gap
- http_get
- Js
- hashlib
- load_ga_reports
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
- `price_electricity()` --indirect_call--> `fail()`  [INFERRED]
  pipeline/archetype_costs.py → scrapers/utils/market_pricing.py
- `price_gas()` --indirect_call--> `fail()`  [INFERRED]
  pipeline/archetype_costs.py → scrapers/utils/market_pricing.py
- `load_scraper()` --uses--> `BaseScraper`  [INFERRED]
  pipeline/run_scrape.py → scrapers/base.py
- `canonical_snapshot()` --uses--> `TariffRecord`  [INFERRED]
  pipeline/run_scrape.py → scrapers/base.py

## Import Cycles
- None detected.

## Communities (153 total, 29 thin omitted)

### Community 0 - "BaseScraper"
Cohesion: 0.03
Nodes (42): BaseScraper, metadata_document(), _flat(), _grid(), _soup_text(), blank_overlap_indexes(), extract_handbook_pages(), _mb_lines() (+34 more)

### Community 1 - "export_calculator.py"
Cohesion: 0.12
Nodes (17): _active_components(), build_calculator_config(), _compute_golden(), demand_interval_for_record(), _detect_input_flags(), _has_annual_volume_variant(), _hex_or_none(), load_demand_intervals() (+9 more)

### Community 2 - "enmax_power.py"
Cohesion: 0.13
Nodes (30): _build_record(), _class_pages(), _class_values(), _ClassSpec, _component(), _date(), _flat(), _log_exclusions() (+22 more)

### Community 3 - "app.js"
Cohesion: 0.14
Nodes (24): announceCopy(), applyBranding(), applySiteConfig(), buildSourceLookup(), clearAllFilters(), closeDropdowns(), closeOpenDropdown(), copyButton() (+16 more)

### Community 4 - "rate-history.js"
Cohesion: 0.08
Nodes (42): andList(), applyRoute(), attachRevisions(), buildLines(), buildSeries(), chargeName(), checkEvents(), checkKind() (+34 more)

### Community 5 - "calc-engine.js"
Cohesion: 0.06
Nodes (120): addUnique(), afterSubsidyRecord(), annualBandGroups(), applyTaxesRaw(), applyTaxLines(), asDate(), asOf(), blockPeriodEntry() (+112 more)

### Community 6 - "chart.umd.min.js"
Cohesion: 0.02
Nodes (109): addElements(), ae(), Ai(), an(), average(), beforeLayout(), bn(), bs() (+101 more)

### Community 7 - "archive_ontario_price.py"
Cohesion: 0.07
Nodes (43): ApiResult, apply_lfda(), _by_month(), _check_days(), _check_hours(), _days(), describe_month(), download_reports() (+35 more)

### Community 8 - "TariffRecord"
Cohesion: 0.04
Nodes (20): TariffRecord, AESOScraper, _today(), DirectEnergyRegulatedScraper, EPCORGasScraper, _cents_total(), _cents_triplet(), _clean() (+12 more)

### Community 9 - "a"
Cohesion: 0.05
Nodes (22): a(), afterDatasetsUpdate(), bo(), determineDataLimits(), Eo(), getLabelAndValue(), j(), ja() (+14 more)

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
Cohesion: 0.08
Nodes (32): _base_components(), _Block, build_interruptible_record(), build_records(), _content(), _dollars_per_kwh(), _flat(), _Interruptible (+24 more)

### Community 14 - "models.js"
Cohesion: 0.10
Nodes (86): andList(), benchmarkUsable(), buildingName(), buildingsDetails(), byId(), cell(), cents(), changeText() (+78 more)

### Community 15 - "EnbridgeGasScraper"
Cohesion: 0.16
Nodes (17): _add(), check_complete(), ClassSpec, _Context, cra_carbon_evidence(), _dec(), _dollars(), Edition (+9 more)

### Community 16 - "re"
Cohesion: 0.08
Nodes (20): ATCOElectricScraper, _billing_demand_rules(), _Cell, _Column, discover_documents(), _flat(), _footer_date(), _html_fragments() (+12 more)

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
Cohesion: 0.14
Nodes (25): _applicable(), _balancing_pool_rider(), _base_rider(), _charge(), _ClassSpec, _date(), _demand_rules(), _Document (+17 more)

### Community 21 - "fortisbc_electric.py"
Cohesion: 0.17
Nodes (33): _adopted_customer_charge(), _cents_to_dollars(), _component(), _customer_charge_component(), _flatten(), _page_source(), _PageSource, _parse_commercial() (+25 more)

### Community 22 - "build_alberta_market.py"
Cohesion: 0.13
Nodes (19): build(), get_summary(), check_hours(), csv_bytes(), expected_labels(), _load(), load_summary(), main() (+11 more)

### Community 23 - "nl_hydro.py"
Cohesion: 0.07
Nodes (33): parse_metadata(), group_schedules(), _heading(), parse_rates(), comp(), _schedule(), _schedule_years(), _basic_components() (+25 more)

### Community 24 - "FortisBCEnergyScraper"
Cohesion: 0.12
Nodes (7): AreaClassSpec, FortisBCEnergyScraper, comp(), comp(), comp(), comp(), comp()

### Community 25 - "RateComponent"
Cohesion: 0.04
Nodes (27): RateComponent, BCHydroScraper, schedule(), schedule(), value(), add(), section(), HydroQuebecScraper (+19 more)

### Community 26 - "_build_model"
Cohesion: 0.06
Nodes (28): _after_subsidy_level(), apply_tax_lines(), _band_limits(), _benchmark(), _bucket_stats(), _build_model(), cheapest_elective_rows(), closest_to_median() (+20 more)

### Community 27 - "Dn"
Cohesion: 0.06
Nodes (9): d(), Dn, Fn(), In(), kn(), q(), vn(), wn() (+1 more)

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

### Community 32 - "os"
Cohesion: 0.11
Nodes (13): build_revisions(), derive_provenance(), export_all(), export_archetype_costs(), export_calculator_config(), export_rate_history_revisions(), export_representative_models(), export_spark_gap() (+5 more)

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
Cohesion: 0.06
Nodes (15): _calculateBarValuePixels(), cn(), ct(), en(), fn, g(), fo(), hn() (+7 more)

### Community 37 - "drawPricePanel"
Cohesion: 0.15
Nodes (27): addYears(), chartSvg(), dateTicks(), dayNumber(), drawEvents(), drawPricePanel(), drawQuarterPanel(), gapLabel() (+19 more)

### Community 38 - "market_pricing.py"
Cohesion: 0.15
Nodes (12): _as_date(), get_market_tariff_metadata(), get_monthly_average(), get_monthly_series(), get_observed_bin(), historical_market_price(), load_ontario_market_pricing(), load_shape_price() (+4 more)

### Community 39 - "math"
Cohesion: 0.07
Nodes (25): build_archetype_costs(), _digest(), hourly_fingerprint(), _texts(), _aeso_bin_moment(), archetype_fingerprint(), ArchetypeDataError, ArchetypeSet (+17 more)

### Community 40 - "calculator.js"
Cohesion: 0.16
Nodes (34): buildPairedRecord(), csvCell(), detectOntarioTouMode(), downloadCsv(), el(), engineNode(), engineText(), extractLatestLive() (+26 more)

### Community 41 - "EnergirScraper"
Cohesion: 0.13
Nodes (9): EnergirScraper, component(), component(), component(), _long(), _month(), _month_end(), _quarter_end() (+1 more)

### Community 42 - "resource_monitor.py"
Cohesion: 0.07
Nodes (18): api_get(), _available_memory(), _cpu_counters(), Decision, _FileTime, Gate, no(), _kernel32() (+10 more)

### Community 43 - "no"
Cohesion: 0.05
Nodes (7): Be(), Gn(), Jn(), no, oo(), u(), yt

### Community 44 - "s"
Cohesion: 0.10
Nodes (20): _calculateBarIndexPixels(), co(), dt(), _getAxis(), _getAxisCount(), getFirstScaleIdForIndexAxis(), getMaxOverflow(), _getRuler() (+12 more)

### Community 45 - "parse_schedule"
Cohesion: 0.15
Nodes (10): _body(), find_bylaw_url(), _iso(), NewWestminsterScraper, _one(), parse_schedule(), add(), comp() (+2 more)

### Community 46 - "build_demand_records"
Cohesion: 0.14
Nodes (19): _energy_loss_factors(), _allowance_applies(), build_demand_records(), class_loss_factors(), Classification, classify_classification(), connection_printed(), _demand_bounds() (+11 more)

### Community 47 - ".parse_pages"
Cohesion: 0.18
Nodes (3): LibertyGasNBScraper, comp(), _month_end()

### Community 48 - "archetype_costs.py"
Cohesion: 0.04
Nodes (45): archetype_costs_problems(), _band(), _brief(), _check_demand_wording(), config_problems(), _effective(), enbridge_heating_value(), enmax_class() (+37 more)

### Community 49 - "naka_power.py"
Cohesion: 0.10
Nodes (16): _base_components(), _between(), _communities(), find_rate_update_url(), find_schedule(), _iso(), NakaPowerScraper, parse_rate_update() (+8 more)

### Community 50 - "os"
Cohesion: 0.10
Nodes (17): api_url(), origin_repository(), parse_remote(), repository_or_none(), RepositoryError, resolve_repository(), server_url(), _user_agent() (+9 more)

### Community 51 - "Cr"
Cohesion: 0.10
Nodes (17): afterInit(), Bi(), br(), C(), Cr, f(), fa(), $i() (+9 more)

### Community 52 - "spark-gap.js"
Cohesion: 0.11
Nodes (51): chart(), copText(), customer(), customerName(), dataItems(), dataNode(), detailsFor(), el() (+43 more)

### Community 54 - "pathlib"
Cohesion: 0.13
Nodes (9): diff_runs(), get_snapshots_for_run(), main(), print_diff_report(), generate_missing_classes_report(), main(), print_issues(), run_validation() (+1 more)

### Community 55 - "lethbridge.py"
Cohesion: 0.09
Nodes (16): _amount(), _component(), find_link(), find_rate_table_link(), _flat(), _iso(), LethbridgeScraper, parse_bylaw() (+8 more)

### Community 56 - "render"
Cohesion: 0.22
Nodes (26): buildMarketChooser(), buildModelChooser(), buildTariffChooser(), byId(), chooseModel(), clearChart(), defaultLevel(), ensureChooser() (+18 more)

### Community 57 - "archetypes.js"
Cohesion: 0.17
Nodes (37): badge(), buildingName(), cell(), chart(), chartLabel(), codeLabel(), compose(), dataElement() (+29 more)

### Community 58 - ".__init__"
Cohesion: 0.09
Nodes (13): clock_labels(), apply_usage_bounds(), bands_for_demand(), compose_pairs(), _kw(), _large_user_fields(), hits(), _large_user_match() (+5 more)

### Community 59 - "calc-intervals.js"
Cohesion: 0.16
Nodes (28): aggregateMonths(), checkArchiveMagic(), daysInMonth(), decodeEntities(), decodeUtf8Strict(), easterSunday(), equivalentYears(), expectedBtapLabel() (+20 more)

### Community 60 - "o"
Cohesion: 0.05
Nodes (37): b(), ci(), e(), fi(), g(), gi(), hi(), hs() (+29 more)

### Community 61 - "renderRollingMethodology"
Cohesion: 0.19
Nodes (28): albertaPending(), binRangeText(), dataSpan(), describeMarketChecks(), describeMonthNotes(), describeRevisions(), eraName(), formatCount() (+20 more)

### Community 63 - "parse_manual"
Cohesion: 0.16
Nodes (5): _iso(), manual_effective(), parse_manual(), record(), SummersideElectricScraper

### Community 64 - "across-canada.js"
Cohesion: 0.19
Nodes (26): axisStep(), badge(), chartTitleText(), context(), conversionText(), currentSelection(), dataEl(), dataItems() (+18 more)

### Community 65 - ".mark_live_parsed"
Cohesion: 0.07
Nodes (9): _amounts(), _expect_amounts(), _extract_pages(), MaritimeElectricScraper, component(), record(), _require(), _section() (+1 more)

### Community 66 - "model_monitoring_issue.js"
Cohesion: 0.18
Nodes (12): collectContext(), freshnessRegion(), fs, managedRegion(), path, reportWorkflow(), runPython(), { spawnSync } (+4 more)

### Community 67 - "model_monitoring.py"
Cohesion: 0.12
Nodes (16): _break_reasons(), customer(), compare_models(), _cost_change(), _example_customer(), history_states(), _level_summary(), manual_update_reviews() (+8 more)

### Community 69 - "graphify_hook.py"
Cohesion: 0.07
Nodes (37): build(), callflow_sections(), changed_in_head(), check_no_local_paths(), commit_outputs(), community_labels(), directory_rules(), existing_hook() (+29 more)

### Community 70 - "calc_parity.py"
Cohesion: 0.08
Nodes (19): build_cases(), canonical(), digest(), engine_record(), _first_diff(), load_documents(), main(), model_groups() (+11 more)

### Community 73 - "n"
Cohesion: 0.08
Nodes (20): ar(), configure(), ei(), er(), gn, ir(), ko(), lr (+12 more)

### Community 74 - "TariffCharge"
Cohesion: 0.11
Nodes (12): _add_footnote_credits(), _alternatives(), _component(), _connection_pair(), _connection_part(), _deinterleave_heading(), close_class(), _promote_interval_transmission() (+4 more)

### Community 76 - "spark_gap.py"
Cohesion: 0.16
Nodes (14): _brief_utility(), compare(), _efficiencies(), _median_or_none(), _pairs(), _price(), _prices_out(), _ratio() (+6 more)

### Community 82 - ".__init__"
Cohesion: 0.05
Nodes (5): ATCOGasScraper, ENMAXEnergyScraper, EPCOREnergyAlbertaScraper, schedule_candidates(), FortisAlbertaScraper

### Community 84 - "migrate_history.py"
Cohesion: 0.18
Nodes (10): _assets(), check_database(), copy_packages(), fetch(), main(), migrate(), MigrationError, plan_target() (+2 more)

### Community 86 - "parse_pool_price_csv"
Cohesion: 0.22
Nodes (5): AESOVerificationError, parse_pool_price_csv(), report_csv_url(), verify_recent_prices(), get_hours()

### Community 87 - "ENMAXPowerScraper"
Cohesion: 0.12
Nodes (5): _cells(), current_tariff_link(), ENMAXPowerScraper, extract_schedule_pages(), render_page_words()

### Community 88 - "oeb_tariff.py"
Cohesion: 0.08
Nodes (28): _approved_copies(), _class_title(), _cls_title(), _complete_run(), _condition(), _cover_case_number(), _dedupe_classifications(), _iso() (+20 more)

### Community 89 - "generate_market_pricing.py"
Cohesion: 0.13
Nodes (23): build_document(), build_surface(), check_complete(), check_ga_units(), check_hoep_unit(), check_years(), coverage(), cross_check_hoep() (+15 more)

### Community 90 - "pa"
Cohesion: 0.15
Nodes (4): aa(), ga(), pa, za()

### Community 91 - "showModal"
Cohesion: 0.13
Nodes (36): addToComparison(), buildMarketCallout(), buildSourceSection(), capitalize(), cardCopyText(), chargeHtml(), cleanNotes(), codeName() (+28 more)

### Community 92 - "rate_history.py"
Cohesion: 0.26
Nodes (6): _check_list(), _component_matches(), _full(), line_components(), record_selected(), series_problems()

### Community 93 - "check_db_history.py"
Cohesion: 0.17
Nodes (17): _blob(), _check_integrity(), _columns(), _connect_readonly(), _escape(), _file_sha256(), format_error(), format_notice() (+9 more)

### Community 96 - ".fetch_page"
Cohesion: 0.06
Nodes (6): describe_response(), PentictonScraper, YukonElectricalScraper, parse_joint_schedules(), rider_a_terms(), YukonEnergyScraper

### Community 97 - "compareBlock"
Cohesion: 0.38
Nodes (7): compareBlock(), fillSelect(), lineOption(), orList(), sortedLines(), syncTariffChooser(), typeRank()

### Community 98 - "gas_runs"
Cohesion: 0.20
Nodes (5): electricity_levels(), gas_levels(), gas_runs(), heating_value(), _same_number()

### Community 99 - "wa"
Cohesion: 0.07
Nodes (18): ba(), buildLookupTable(), buildTicks(), et(), _generate(), getLabels(), getPixelForTick(), getPixelForValue() (+10 more)

### Community 100 - "OntarioLDCScraper"
Cohesion: 0.09
Nodes (4): clean_zone(), OntarioLDCScraper, energy(), _slug()

### Community 101 - "red_deer.py"
Cohesion: 0.15
Nodes (10): build_records(), _flat(), _iso(), parse_delivery_page(), parse_rolr_page(), parse_schedule_a(), parse_schedule_d(), _quarter() (+2 more)

### Community 102 - "renderMarketPricing"
Cohesion: 0.35
Nodes (13): fixed(), getFilteredSurface(), getMarketControls(), heatmapColor(), heatmapValuesTable(), hourLabel(), marketMonths(), marketWindowLabel() (+5 more)

### Community 104 - "HeritageGasScraper"
Cohesion: 0.17
Nodes (4): _gcrr_end(), HeritageGasScraper, comp(), _month_end()

### Community 105 - "._try_live_scrape"
Cohesion: 0.11
Nodes (10): amendment_effective(), amendment_pattern(), GrandForksScraper, _iso(), newest_document_url(), newest_media_url(), parse_schedule(), comp() (+2 more)

### Community 106 - "main"
Cohesion: 0.16
Nodes (14): _check_benchmark(), fingerprint(), generation_receipt(), input_fingerprints(), _json(), main(), _normalize(), observe_previous() (+6 more)

### Community 107 - "_o"
Cohesion: 0.07
Nodes (9): Ce(), fe(), ft(), js(), No(), numeric(), _o, ue() (+1 more)

### Community 108 - "build_ontario_market.py"
Cohesion: 0.10
Nodes (36): assemble(), build(), Build, build_bins(), add(), _cents(), _check_hoep_days(), choose_window() (+28 more)

### Community 109 - "DocumentPage"
Cohesion: 0.04
Nodes (8): extract_schedule_pages(), FortisBCElectricScraper, NovaScotiaPowerScraper, amounts(), numeric_line(), rider_row(), DocumentPage, find_pdf_section()

### Community 111 - "ReportSource"
Cohesion: 0.17
Nodes (10): _best_versions(), _cache_folder(), load_hoep(), load_hoep_averages(), _parse_date(), parse_hoep_csv(), parse_listing(), ReportSource (+2 more)

### Community 115 - "Any"
Cohesion: 0.05
Nodes (47): main(), write_archetype_costs(), _load_documents(), input_checks(), _archetype_context(), _archetype_summary(), _block_period_problem(), block_periods_config() (+39 more)

### Community 116 - "chart.js"
Cohesion: 0.17
Nodes (11): files, integrity, license, retrieved, source, version, chart.js/chart.umd.min.js, chart.js/LICENSE.md (+3 more)

### Community 117 - "run_scrape.py"
Cohesion: 0.08
Nodes (17): utc_now(), append_step_summary(), canonical_snapshot(), emit_github_notice(), format_github_notice(), format_summary_markdown(), init_db(), load_scraper() (+9 more)

### Community 118 - "renderMarketPricing"
Cohesion: 0.16
Nodes (22): applyMarketSchema(), centsText(), formatMonthKey(), hasAlbertaMarketData(), hasObservedMarketData(), hasRollingMarketData(), marketChartCanvas(), marketDoc() (+14 more)

### Community 120 - "workflow_checks"
Cohesion: 0.14
Nodes (12): _evidence(), freshness_report(), _held_until_monthly_price(), _monthly_occurrences(), _monthly_price_check(), next_scheduled(), _report_run(), scheduled_due() (+4 more)

### Community 121 - "As"
Cohesion: 0.12
Nodes (10): as(), As, beforeDatasetDraw(), beforeDatasetsDraw(), beforeDraw(), Ge(), os(), qa() (+2 more)

### Community 123 - "renderHeatmapBasis"
Cohesion: 0.22
Nodes (10): dayAfter(), formatMarketDate(), formatMarketDay(), joinNodes(), monthNotes(), pendingMonths(), renderHeatmapBasis(), renderRollingWindow() (+2 more)

### Community 124 - "_actual_rates"
Cohesion: 0.14
Nodes (13): _actual_rates(), _cell(), _cell_number(), _clean(), ga_adjustments(), _join(), _month_columns(), parse_ga_deferral() (+5 more)

### Community 125 - "parse_bylaw"
Cohesion: 0.20
Nodes (4): _iso(), parse_bylaw(), schedule_a_effective(), SummerlandScraper

### Community 126 - "market_quarterly.py"
Cohesion: 0.15
Nodes (10): build_document(), complete_quarters(), hour_weighted_mean(), _month(), _number(), quarter_months(), quarter_of(), QuarterlyError (+2 more)

### Community 127 - "electricity_region"
Cohesion: 0.15
Nodes (14): _band(), _cents_per_kwh(), _choices(), electricity_region(), gas_region(), _level(), _model_problem(), _models() (+6 more)

### Community 128 - "french_of"
Cohesion: 0.11
Nodes (12): percent(), _decided_fr(), _estimate_assumptions(), _estimate_method_text(), _fr_count(), _fr_month(), _large_user_method_parts(), _method_text() (+4 more)

### Community 129 - "saint_john_energy.py"
Cohesion: 0.12
Nodes (12): _applicability(), _cents(), _Class, _class_blocks(), _energy_rows(), find_manual_url(), _iso(), manual_revision() (+4 more)

### Community 130 - "registry.py"
Cohesion: 0.15
Nodes (7): dispatch_input_errors(), find_utility(), get_utilities_by_province(), get_utility(), main(), normalize_name(), suggest_names()

### Community 131 - "fetch_heating_oil.py"
Cohesion: 0.18
Nodes (8): download(), empty_document(), main(), merge(), parse(), refresh(), RevisionError, write()

### Community 132 - "downloads.js"
Cohesion: 0.48
Nodes (11): checkHelp(), count(), el(), filesTable(), link(), load(), notice(), releasesFallback() (+3 more)

### Community 133 - "Any"
Cohesion: 0.04
Nodes (58): price_record_at_level(), finish(), day(), _after_subsidy_record(), skip(), _annual_band_groups(), _archetype_set(), _as_date() (+50 more)

### Community 134 - "ManitobaHydroScraper"
Cohesion: 0.07
Nodes (11): ManitobaHydroScraper, _mb_assign_blocks(), _mb_assign_demand_blocks(), _mb_component(), _mb_effective(), _mb_flat(), _mb_number(), _mb_pairs() (+3 more)

### Community 135 - "_fixed_variant_groups"
Cohesion: 0.40
Nodes (3): _fixed_variant_groups(), _unmarked_fixed_variants(), _variants_blocker()

### Community 136 - "describe_downloads.py"
Cohesion: 0.19
Nodes (8): build(), describe(), DescribeError, fetch_releases(), _get(), main(), published_packages(), releases_page()

### Community 137 - "spark_gap_problems"
Cohesion: 0.17
Nodes (9): latest_oil_month(), months_between(), _not_available(), oil_region(), _oil_tax_factor(), spark_gap_problems(), stale_reviews(), walk() (+1 more)

### Community 138 - "argparse"
Cohesion: 0.21
Nodes (7): build(), cents(), check_no_loss(), _csv(), load_supplement(), main(), parse_args()

### Community 140 - "medicine_hat.py"
Cohesion: 0.15
Nodes (11): _days(), _blocks(), extract_brochure_columns(), find_brochure_url(), _flat(), _iso(), MedicineHatScraper, parse_energy_page() (+3 more)

### Community 141 - "build_spark_gap"
Cohesion: 0.29
Nodes (8): build_spark_gap(), config_problems(), _date_ok(), _fraction(), _oil_out(), _oil_price_problem_texts(), oil_price_problems(), _positive()

### Community 144 - "main"
Cohesion: 0.20
Nodes (7): main(), parse_args(), _read(), render_document(), serialize_hoep(), serialize_monthly(), write_outputs()

### Community 145 - "ga_adjustments_fr"
Cohesion: 0.18
Nodes (6): and_list(), ga_adjustments_fr(), _heatmap_basis_fr(), _month_fr(), _rates_fr(), _with_french()

### Community 146 - "Path"
Cohesion: 0.22
Nodes (4): read_evidence_archive(), _replace_text(), save_cost_quarterly(), save_generation_receipt()

### Community 147 - "write_spark_gap"
Cohesion: 0.33
Nodes (6): format_summary(), load_config(), load_json(), main(), _oil_file_problem(), write_spark_gap()

### Community 148 - "http_get"
Cohesion: 0.25
Nodes (5): http_get(), main(), parse_args(), retry_delay(), write_document()

## Knowledge Gaps
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TariffRecord` connect `TariffRecord` to `BaseScraper`, `saint_john_energy.py`, `enmax_power.py`, `ManitobaHydroScraper`, `ontario_ldc.py`, `epcor_distribution.py`, `medicine_hat.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `RateComponent`, `epcor_energy_alberta.py`, `EnergirScraper`, `parse_schedule`, `build_demand_records`, `.parse_pages`, `naka_power.py`, `lethbridge.py`, `parse_manual`, `.mark_live_parsed`, `QulliqScraper`, `.__init__`, `ENMAXPowerScraper`, `oeb_tariff.py`, `NewfoundlandPowerScraper`, `.fetch_page`, `OntarioLDCScraper`, `red_deer.py`, `HeritageGasScraper`, `._try_live_scrape`, `DocumentPage`, `.parse_pages`, `run_scrape.py`, `parse_bylaw`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Are the 78 inferred relationships involving `TariffRecord` (e.g. with `canonical_snapshot()` and `main()`) actually correct?**
  _`TariffRecord` has 78 INFERRED edges - model-reasoned connections that need verification._
- **Should `BaseScraper` be split into smaller, more focused modules?**
  _Cohesion score 0.031909456005841545 - nodes in this community are weakly interconnected._
- **Why does `RateComponent` connect `RateComponent` to `BaseScraper`, `saint_john_energy.py`, `enmax_power.py`, `ManitobaHydroScraper`, `TariffRecord`, `ontario_ldc.py`, `epcor_distribution.py`, `medicine_hat.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `epcor_energy_alberta.py`, `EnergirScraper`, `parse_schedule`, `.parse_pages`, `naka_power.py`, `lethbridge.py`, `parse_manual`, `.mark_live_parsed`, `QulliqScraper`, `TariffCharge`, `.__init__`, `ENMAXPowerScraper`, `oeb_tariff.py`, `NewfoundlandPowerScraper`, `.fetch_page`, `OntarioLDCScraper`, `red_deer.py`, `HeritageGasScraper`, `._try_live_scrape`, `DocumentPage`, `.parse_pages`, `parse_bylaw`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `RateComponent` (e.g. with `AESOScraper` and `ATCOElectricScraper`) actually correct?**
  _`RateComponent` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `export_calculator.py` be split into smaller, more focused modules?**
  _Cohesion score 0.12473118279569892 - nodes in this community are weakly interconnected._
- **Why does `DocumentPage` connect `DocumentPage` to `BaseScraper`, `saint_john_energy.py`, `enmax_power.py`, `ManitobaHydroScraper`, `epcor_distribution.py`, `medicine_hat.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `RateComponent`, `epcor_energy_alberta.py`, `parse_schedule`, `naka_power.py`, `lethbridge.py`, `parse_manual`, `.mark_live_parsed`, `.__init__`, `ENMAXPowerScraper`, `oeb_tariff.py`, `NewfoundlandPowerScraper`, `.fetch_page`, `red_deer.py`, `._try_live_scrape`, `extract_tariff_pages`, `parse_bylaw`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._