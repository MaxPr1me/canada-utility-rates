# Graph Report - canada-utility-costs  (2026-12-08)

## Corpus Check
- 89 files · ~379,288 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .css 6, (none) 4)

## Summary
- 3571 nodes · 10579 edges · 119 communities (97 shown, 22 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 354 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `00648213`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- BaseScraper
- fortisbc_electric.py
- generate_market_pricing.py
- app.js
- rate-history.js
- build_ontario_market.py
- graphify_hook.py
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
- enmax_power.py
- build_alberta_market.py
- nl_hydro.py
- FortisBCEnergyScraper
- NBPowerScraper
- _build_model
- RateComponent
- YukonEnergyScraper
- export_packages.py
- TariffRecord
- preserve_ieso_reports.py
- check_db_history.py
- el
- coverage_gate.py
- representative_models.py
- registry.py
- json
- market_pricing.py
- archetype_profiles.py
- _energy_tier_scale
- EnergirScraper
- Classification
- oeb_tariff.py
- HeritageGasScraper
- extract_pdf_pages
- build_demand_records
- .parse_pages
- .price_fuel
- naka_power.py
- re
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
- ontario_ldc.py
- _actual_rates
- new_westminster.py
- os
- .now_iso
- semantic_models
- QulliqScraper
- oeb_tariff.py
- spark_gap.py
- model_cost_quarterly
- model_monitoring.py
- ATCOElectricScraper
- DirectEnergyRegulatedScraper
- market_quarterly.py
- extract_schedule_pages
- ManitobaHydroScraper
- _yearly_files
- export_json.py
- run_scrape.py
- ENMAXEnergyScraper
- ._energy_entries
- rate_history.py
- .fetch_rendered_page
- grand_forks.py
- export_ontario_totals.py
- parse_pool_price_csv
- parse_manual
- build_archetype_costs
- OntarioLDCScraper
- maritime_electric.py
- EPCOREnergyAlbertaScraper
- holiday_dates
- _energy_estimate
- EPCORGasScraper
- record_refresh
- SaintJohnEnergyScraper
- validation.py
- _fixed_variant_groups
- parse_hoep_csv
- ._try_live_scrape
- medicine_hat.py
- _method_text
- parse_hoep_averages
- ._parse_residential_tariffs
- _strings
- FortisBCElectricScraper

## God Nodes (most connected - your core abstractions)
1. `TariffRecord` - 423 edges
2. `RateComponent` - 287 edges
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

## Communities (119 total, 22 thin omitted)

### Community 0 - "BaseScraper"
Cohesion: 0.05
Nodes (22): BaseScraper, metadata_document(), _parse_date(), _schedule_date(), _schedule_sections(), find_bylaw_url(), _Class, find_manual_url() (+14 more)

### Community 1 - "fortisbc_electric.py"
Cohesion: 0.17
Nodes (33): _adopted_customer_charge(), _cents_to_dollars(), _component(), _customer_charge_component(), _flatten(), _page_source(), _PageSource, _parse_commercial() (+25 more)

### Community 2 - "generate_market_pricing.py"
Cohesion: 0.12
Nodes (16): api_get(), build_document(), check_complete(), check_ga_units(), check_hoep_unit(), check_years(), coverage(), http_get() (+8 more)

### Community 3 - "app.js"
Cohesion: 0.06
Nodes (104): addToComparison(), announceCopy(), applyMarketSchema(), buildMarketCallout(), buildSourceLookup(), buildSourceSection(), capitalize(), centsText() (+96 more)

### Community 4 - "rate-history.js"
Cohesion: 0.06
Nodes (67): applyRoute(), attachRevisions(), buildIndex(), buildLines(), buildSeries(), chartSpecFor(), checkEvents(), checkKind() (+59 more)

### Community 5 - "build_ontario_market.py"
Cohesion: 0.07
Nodes (45): assemble(), build(), Build, build_bins(), add(), _cents(), _check_hoep_days(), choose_window() (+37 more)

### Community 6 - "graphify_hook.py"
Cohesion: 0.07
Nodes (38): build(), callflow_sections(), changed_in_head(), check_no_local_paths(), commit_outputs(), community_labels(), digest(), directory_rules() (+30 more)

### Community 7 - "archive_ontario_price.py"
Cohesion: 0.07
Nodes (43): ApiResult, apply_lfda(), _by_month(), _check_days(), _check_hours(), _days(), describe_month(), download_reports() (+35 more)

### Community 8 - "epcor_energy_alberta.py"
Cohesion: 0.08
Nodes (31): parse_ders_page(), parse_sources(), _next_data_strings(), parse_enmax_page(), parse_rate_schedule(), parse_schedule_charges(), parse_sources(), parse_business_page() (+23 more)

### Community 9 - "NovaScotiaPowerScraper"
Cohesion: 0.05
Nodes (4): NovaScotiaPowerScraper, tiers(), demand_component(), transformer_credit()

### Community 10 - "ontario_ldc.py"
Cohesion: 0.13
Nodes (8): clean_zone(), _criteria_text(), _is_conditional_credit(), _is_regulatory_rider(), _slug(), _split_criteria(), split_oeb_distributor(), validate_energy_charges()

### Community 11 - "epcor_distribution.py"
Cohesion: 0.10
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
Cohesion: 0.14
Nodes (20): _add(), blank_overlap_indexes(), check_complete(), ClassSpec, _Context, cra_carbon_evidence(), _dec(), _dollars() (+12 more)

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
Cohesion: 0.11
Nodes (26): _applicable(), _balancing_pool_rider(), _base_rider(), _charge(), _ClassSpec, _date(), _demand_rules(), _Document (+18 more)

### Community 21 - "enmax_power.py"
Cohesion: 0.13
Nodes (29): _build_record(), _class_pages(), _class_values(), _ClassSpec, _component(), _date(), _flat(), _log_exclusions() (+21 more)

### Community 22 - "build_alberta_market.py"
Cohesion: 0.12
Nodes (21): report_csv_url(), build(), get_hours(), get_summary(), check_hours(), csv_bytes(), expected_labels(), _load() (+13 more)

### Community 23 - "nl_hydro.py"
Cohesion: 0.12
Nodes (24): _basic_components(), _billing_conditions(), _cents(), _clean(), _demand_components(), _diesel_energy(), _eligibility(), _energy_components() (+16 more)

### Community 24 - "FortisBCEnergyScraper"
Cohesion: 0.10
Nodes (7): AreaClassSpec, FortisBCEnergyScraper, comp(), comp(), comp(), comp(), comp()

### Community 25 - "NBPowerScraper"
Cohesion: 0.07
Nodes (21): _cents_total(), _cents_triplet(), _clean(), _component(), _extract_total_from_merged_cell(), _money(), NBPowerScraper, _page_effective_date() (+13 more)

### Community 26 - "_build_model"
Cohesion: 0.06
Nodes (27): _after_subsidy_level(), apply_tax_lines(), _band_limits(), _benchmark(), _bucket_stats(), _build_model(), cheapest_elective_rows(), closest_to_median() (+19 more)

### Community 27 - "RateComponent"
Cohesion: 0.07
Nodes (13): RateComponent, add(), HydroQuebecScraper, domestic_supply_credit(), finish(), flex_components(), g9_common(), positive() (+5 more)

### Community 29 - "export_packages.py"
Cohesion: 0.07
Nodes (31): build_files(), entry(), build_package(), check_generation(), component_rows(), content_digest(), correction_documents(), _csv() (+23 more)

### Community 30 - "TariffRecord"
Cohesion: 0.06
Nodes (6): TariffRecord, BCHydroScraper, schedule(), schedule(), section(), TorontoHydroScraper

### Community 31 - "preserve_ieso_reports.py"
Cohesion: 0.12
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
Cohesion: 0.05
Nodes (36): apply_usage_bounds(), _archetype_context(), _archetype_summary(), bands_for_demand(), _block_period_problem(), block_periods_config(), _brief(), build_models() (+28 more)

### Community 36 - "registry.py"
Cohesion: 0.14
Nodes (8): dispatch_input_errors(), find_utility(), get_utilities_by_province(), get_utility(), load_registry(), main(), normalize_name(), suggest_names()

### Community 37 - "json"
Cohesion: 0.17
Nodes (9): _digest(), download(), empty_document(), main(), merge(), parse(), refresh(), RevisionError (+1 more)

### Community 38 - "market_pricing.py"
Cohesion: 0.15
Nodes (11): _as_date(), get_market_tariff_metadata(), get_monthly_average(), get_monthly_series(), get_observed_bin(), historical_market_price(), load_ontario_market_pricing(), load_shape_price() (+3 more)

### Community 39 - "archetype_profiles.py"
Cohesion: 0.11
Nodes (17): _aeso_bin_moment(), ArchetypeDataError, ArchetypeSet, _calendar(), key(), hour_calendar(), _load(), load_archetypes() (+9 more)

### Community 40 - "_energy_tier_scale"
Cohesion: 0.12
Nodes (9): block_period_entry(), _block_windows(), _demand_tier_factor(), _demand_windows(), _energy_tier_scale(), _note_body(), _period_and_tier_checks(), reference_customer_match() (+1 more)

### Community 41 - "EnergirScraper"
Cohesion: 0.12
Nodes (9): EnergirScraper, component(), component(), component(), _long(), _month(), _month_end(), _quarter_end() (+1 more)

### Community 42 - "Classification"
Cohesion: 0.20
Nodes (7): _component(), _connection_pair(), _connection_part(), _deinterleave_heading(), close_class(), _separate_connection_pair(), _single_connection_standard()

### Community 43 - "oeb_tariff.py"
Cohesion: 0.11
Nodes (16): _alternatives(), _class_title(), _cls_title(), _condition(), _cover_case_number(), extract_tariff_pages(), _iso(), _kind() (+8 more)

### Community 44 - "HeritageGasScraper"
Cohesion: 0.17
Nodes (4): _gcrr_end(), HeritageGasScraper, comp(), _month_end()

### Community 45 - "extract_pdf_pages"
Cohesion: 0.06
Nodes (6): describe_response(), GrandForksScraper, MedicineHatScraper, NelsonHydroScraper, PentictonScraper, SummersideElectricScraper

### Community 46 - "build_demand_records"
Cohesion: 0.13
Nodes (19): _add_footnote_credits(), _allowance_applies(), build_demand_records(), Classification, classify_classification(), connection_printed(), _demand_bounds(), exclusion_reason() (+11 more)

### Community 47 - ".parse_pages"
Cohesion: 0.15
Nodes (3): LibertyGasNBScraper, comp(), _month_end()

### Community 48 - ".price_fuel"
Cohesion: 0.14
Nodes (8): _check_demand_wording(), enmax_class(), _Fail, _norm(), price_electricity(), Pricer, toronto_class(), _wording()

### Community 49 - "naka_power.py"
Cohesion: 0.10
Nodes (16): _base_components(), _between(), _communities(), find_rate_update_url(), find_schedule(), _iso(), NakaPowerScraper, parse_rate_update() (+8 more)

### Community 50 - "re"
Cohesion: 0.04
Nodes (33): extract_handbook_pages(), current_tariff_link(), _amounts(), _tier_from_label(), _iso(), parse_rates(), comp(), parse_rates_page() (+25 more)

### Community 51 - "lethbridge.py"
Cohesion: 0.11
Nodes (10): _component(), find_link(), _flat(), _iso(), LethbridgeScraper, parse_bylaw(), parse_rate_table(), parse_rates_page() (+2 more)

### Community 52 - "spark-gap.js"
Cohesion: 0.27
Nodes (18): chart(), copText(), customer(), detailsFor(), el(), lines(), link(), load() (+10 more)

### Community 53 - "DocumentPage"
Cohesion: 0.20
Nodes (3): NewfoundlandPowerScraper, add(), DocumentPage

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
Cohesion: 0.05
Nodes (38): _after_subsidy_record(), _annual_band_groups(), _as_date(), _as_of(), bucket_of(), _clean(), _compiled(), component_exclusion() (+30 more)

### Community 59 - "write_spark_gap"
Cohesion: 0.11
Nodes (19): format_summary(), load_config(), load_json(), main(), write_archetype_costs(), format_coverage(), load_crosswalk(), load_rates() (+11 more)

### Community 60 - "archetype_costs.py"
Cohesion: 0.13
Nodes (14): archetype_costs_problems(), _band(), _brief(), config_problems(), _days(), enbridge_heating_value(), _fuel_out(), _hour_ranges_problem() (+6 more)

### Community 61 - "main"
Cohesion: 0.16
Nodes (9): input_checks(), main(), observe_previous(), read_evidence_archive(), read_json(), _replace_text(), save_cost_quarterly(), save_generation_receipt() (+1 more)

### Community 62 - "parse_rolr_page"
Cohesion: 0.20
Nodes (9): build_records(), _flat(), _iso(), parse_delivery_page(), parse_rolr_page(), parse_schedule_a(), parse_schedule_d(), _quarter() (+1 more)

### Community 63 - "ArchetypeRun"
Cohesion: 0.26
Nodes (4): _effective(), price_gas(), price_run(), ArchetypeRun

### Community 64 - "across-canada.js"
Cohesion: 0.53
Nodes (8): context(), el(), load(), render(), renderChart(), row(), rowData(), subsidyNote()

### Community 66 - "model_monitoring_issue.js"
Cohesion: 0.18
Nodes (12): collectContext(), freshnessRegion(), fs, managedRegion(), path, reportWorkflow(), runPython(), { spawnSync } (+4 more)

### Community 67 - "ontario_ldc.py"
Cohesion: 0.16
Nodes (11): _cents(), _kwh_threshold(), _num(), OEBDataError, parse_bill_data(), _parse_rpp_date(), parse_rpp_page(), season() (+3 more)

### Community 68 - "_actual_rates"
Cohesion: 0.13
Nodes (17): _actual_rates(), _cell(), _cell_number(), _clean(), ga_adjustments(), _join(), MarketDataError, _month_columns() (+9 more)

### Community 69 - "new_westminster.py"
Cohesion: 0.21
Nodes (9): _body(), find_bylaw_url(), _iso(), _one(), parse_schedule(), add(), comp(), rider_components() (+1 more)

### Community 70 - "os"
Cohesion: 0.17
Nodes (8): content_hash(), backup_path(), download(), file_sha256(), main(), pull(), PullError, resolve_asset()

### Community 72 - "semantic_models"
Cohesion: 0.19
Nodes (10): _check_benchmark(), fingerprint(), generation_receipt(), input_fingerprints(), _json(), _model_view(), _normalize(), run_identity() (+2 more)

### Community 74 - "oeb_tariff.py"
Cohesion: 0.11
Nodes (13): _approved_copies(), _dedupe_classifications(), parse_tariff_pages(), add_line(), extend_tail(), flush_allowance(), start_class(), parse_tariff_zones() (+5 more)

### Community 76 - "spark_gap.py"
Cohesion: 0.06
Nodes (42): gas_volume_unit(), _band(), _brief_utility(), build_spark_gap(), _cents_per_kwh(), _choices(), compare(), config_problems() (+34 more)

### Community 80 - "model_cost_quarterly"
Cohesion: 0.18
Nodes (8): _break_reasons(), _example_customer(), history_states(), _median(), model_cost_quarterly(), _quarter(), _quarter_values(), _usage_text()

### Community 81 - "model_monitoring.py"
Cohesion: 0.14
Nodes (14): _evidence(), freshness_report(), _held_until_monthly_price(), manual_update_reviews(), _monthly_occurrences(), _monthly_price_check(), next_scheduled(), _quarter_end() (+6 more)

### Community 84 - "market_quarterly.py"
Cohesion: 0.15
Nodes (10): build_document(), complete_quarters(), hour_weighted_mean(), _month(), _number(), quarter_months(), quarter_of(), QuarterlyError (+2 more)

### Community 85 - "extract_schedule_pages"
Cohesion: 0.29
Nodes (4): _cells(), extract_schedule_pages(), render_page_words(), _within()

### Community 86 - "ManitobaHydroScraper"
Cohesion: 0.08
Nodes (12): ManitobaHydroScraper, _mb_assign_blocks(), _mb_assign_demand_blocks(), _mb_component(), _mb_effective(), _mb_flat(), _mb_lines(), _mb_number() (+4 more)

### Community 87 - "_yearly_files"
Cohesion: 0.23
Nodes (7): _best_versions(), _cache_folder(), load_hoep(), load_hoep_averages(), parse_listing(), ReportSource, _yearly_files()

### Community 88 - "export_json.py"
Cohesion: 0.11
Nodes (12): build_revisions(), derive_provenance(), export_all(), export_archetype_costs(), export_rate_history_revisions(), export_representative_models(), export_spark_gap(), _none_first() (+4 more)

### Community 89 - "run_scrape.py"
Cohesion: 0.05
Nodes (24): diff_runs(), get_snapshots_for_run(), main(), print_diff_report(), append_step_summary(), canonical_snapshot(), emit_github_notice(), format_github_notice() (+16 more)

### Community 91 - "._energy_entries"
Cohesion: 0.12
Nodes (10): _connection_optional(), _energy_loss_factors(), _norm_class_name(), select_energy_classification(), _split_seasonal(), _zone_default(), class_loss_factors(), connection_not_printed_note() (+2 more)

### Community 92 - "rate_history.py"
Cohesion: 0.26
Nodes (6): _check_list(), _component_matches(), _full(), line_components(), record_selected(), series_problems()

### Community 94 - "grand_forks.py"
Cohesion: 0.14
Nodes (9): amendment_effective(), amendment_pattern(), _iso(), newest_document_url(), newest_media_url(), parse_schedule(), comp(), _prices() (+1 more)

### Community 95 - "export_ontario_totals.py"
Cohesion: 0.20
Nodes (7): build(), cents(), check_no_loss(), _csv(), load_supplement(), main(), parse_args()

### Community 97 - "parse_pool_price_csv"
Cohesion: 0.20
Nodes (5): AESOVerificationError, parse_metadata(), parse_pool_price_csv(), _today(), verify_recent_prices()

### Community 98 - "parse_manual"
Cohesion: 0.25
Nodes (4): _iso(), manual_effective(), parse_manual(), record()

### Community 99 - "build_archetype_costs"
Cohesion: 0.20
Nodes (5): build_archetype_costs(), hourly_fingerprint(), load_market_documents(), method_text(), archetype_fingerprint()

### Community 100 - "OntarioLDCScraper"
Cohesion: 0.10
Nodes (4): oeb_distributor_for_registry(), OntarioLDCScraper, energy(), make_vol_delivery()

### Community 101 - "maritime_electric.py"
Cohesion: 0.10
Nodes (7): _expect_amounts(), _extract_pages(), MaritimeElectricScraper, component(), record(), _require(), _section()

### Community 103 - "holiday_dates"
Cohesion: 0.28
Nodes (4): clock_labels(), _easter(), holiday_date(), holiday_dates()

### Community 104 - "_energy_estimate"
Cohesion: 0.22
Nodes (5): runs_in_band(), _archetype_set(), _energy_estimate(), _estimate_info(), _no_estimate()

### Community 106 - "record_refresh"
Cohesion: 0.25
Nodes (6): compare_models(), _cost_change(), _level_summary(), _pick(), record_refresh(), validate_history()

### Community 108 - "validation.py"
Cohesion: 0.32
Nodes (3): _validate_charge_value(), validate_tariff(), ValidationResult

### Community 111 - "parse_hoep_csv"
Cohesion: 0.24
Nodes (8): build_surface(), cross_check_hoep(), day_type(), describe_months(), month_dates(), monthly_hoep_mean(), _parse_date(), parse_hoep_csv()

### Community 113 - "medicine_hat.py"
Cohesion: 0.20
Nodes (9): _blocks(), extract_brochure_columns(), find_brochure_url(), _flat(), _iso(), parse_energy_page(), parse_rates(), _prices() (+1 more)

### Community 114 - "_method_text"
Cohesion: 0.29
Nodes (4): _estimate_method_text(), _method_text(), _rates_text(), _territorial_method_parts()

### Community 115 - "parse_hoep_averages"
Cohesion: 0.40
Nodes (3): _find_text(), parse_hoep_averages(), _parse_xml()

### Community 116 - "._parse_residential_tariffs"
Cohesion: 0.47
Nodes (3): amounts(), numeric_line(), rider_row()

## Knowledge Gaps
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TariffRecord` connect `TariffRecord` to `BaseScraper`, `fortisbc_electric.py`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `ontario_ldc.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `enmax_power.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `RateComponent`, `YukonEnergyScraper`, `EnergirScraper`, `oeb_tariff.py`, `HeritageGasScraper`, `extract_pdf_pages`, `build_demand_records`, `.parse_pages`, `naka_power.py`, `re`, `lethbridge.py`, `DocumentPage`, `SaskEnergyScraper`, `parse_rolr_page`, `.__init__`, `new_westminster.py`, `.now_iso`, `QulliqScraper`, `ATCOElectricScraper`, `DirectEnergyRegulatedScraper`, `ManitobaHydroScraper`, `run_scrape.py`, `ENMAXEnergyScraper`, `._energy_entries`, `.fetch_rendered_page`, `grand_forks.py`, `find_text_near_label`, `parse_manual`, `OntarioLDCScraper`, `maritime_electric.py`, `EPCOREnergyAlbertaScraper`, `EPCORGasScraper`, `SaintJohnEnergyScraper`, `validation.py`, `._try_live_scrape`, `medicine_hat.py`, `._parse_residential_tariffs`, `FortisBCElectricScraper`?**
  _High betweenness centrality (0.165) - this node is a cross-community bridge._
- **Are the 77 inferred relationships involving `TariffRecord` (e.g. with `canonical_snapshot()` and `main()`) actually correct?**
  _`TariffRecord` has 77 INFERRED edges - model-reasoned connections that need verification._
- **Should `BaseScraper` be split into smaller, more focused modules?**
  _Cohesion score 0.053077058719802506 - nodes in this community are weakly interconnected._
- **Why does `RateComponent` connect `RateComponent` to `BaseScraper`, `fortisbc_electric.py`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `ontario_ldc.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `enmax_power.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `YukonEnergyScraper`, `TariffRecord`, `EnergirScraper`, `Classification`, `oeb_tariff.py`, `HeritageGasScraper`, `.parse_pages`, `naka_power.py`, `re`, `lethbridge.py`, `DocumentPage`, `SaskEnergyScraper`, `parse_rolr_page`, `new_westminster.py`, `.now_iso`, `QulliqScraper`, `ATCOElectricScraper`, `DirectEnergyRegulatedScraper`, `ManitobaHydroScraper`, `ENMAXEnergyScraper`, `.fetch_rendered_page`, `grand_forks.py`, `find_text_near_label`, `parse_manual`, `OntarioLDCScraper`, `maritime_electric.py`, `EPCOREnergyAlbertaScraper`, `EPCORGasScraper`, `validation.py`, `._try_live_scrape`, `medicine_hat.py`, `._parse_residential_tariffs`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `RateComponent` (e.g. with `AESOScraper` and `ATCOElectricScraper`) actually correct?**
  _`RateComponent` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `generate_market_pricing.py` be split into smaller, more focused modules?**
  _Cohesion score 0.1225071225071225 - nodes in this community are weakly interconnected._
- **Why does `DocumentPage` connect `DocumentPage` to `BaseScraper`, `fortisbc_electric.py`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `enmax_power.py`, `nl_hydro.py`, `RateComponent`, `YukonEnergyScraper`, `TariffRecord`, `oeb_tariff.py`, `naka_power.py`, `re`, `lethbridge.py`, `parse_rolr_page`, `new_westminster.py`, `.now_iso`, `oeb_tariff.py`, `ATCOElectricScraper`, `extract_schedule_pages`, `ManitobaHydroScraper`, `ENMAXEnergyScraper`, `grand_forks.py`, `parse_manual`, `maritime_electric.py`, `EPCOREnergyAlbertaScraper`, `medicine_hat.py`, `._parse_residential_tariffs`, `FortisBCElectricScraper`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._