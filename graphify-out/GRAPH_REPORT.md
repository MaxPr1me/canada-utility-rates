# Graph Report - canada-utility-costs  (2026-12-08)

## Corpus Check
- 90 files · ~381,843 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .css 6, (none) 4)

## Summary
- 3602 nodes · 10656 edges · 101 communities (83 shown, 18 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 355 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5fb6a857`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- BaseScraper
- DocumentPage
- main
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
- ManitobaHydroScraper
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
- percentage_riders_config
- json
- market_pricing.py
- archetype_profiles.py
- _energy_tier_scale
- EnergirScraper
- Classification
- extract_tariff_pages
- HeritageGasScraper
- .fetch_page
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
- model_monitoring.py
- parse_rolr_page
- ArchetypeRun
- across-canada.js
- .__init__
- model_monitoring_issue.js
- _load
- _actual_rates
- os
- extract_effective_date
- QulliqScraper
- oeb_tariff.py
- spark_gap.py
- model_monitoring.py
- ATCOElectricScraper
- DirectEnergyRegulatedScraper
- market_quarterly.py
- ManitobaHydroScraper
- _yearly_files
- argparse
- run_scrape.py
- ENMAXEnergyScraper
- rate_history.py
- grand_forks.py
- export_ontario_totals.py
- find_text_near_label
- parse_pool_price_csv
- parse_manual
- OntarioLDCScraper
- maritime_electric.py
- EPCOREnergyAlbertaScraper
- holiday_dates
- validation.py
- parse_hoep_csv
- parse_html

## God Nodes (most connected - your core abstractions)
1. `TariffRecord` - 423 edges
2. `RateComponent` - 288 edges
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

## Communities (101 total, 18 thin omitted)

### Community 0 - "BaseScraper"
Cohesion: 0.06
Nodes (18): BaseScraper, _flat(), _grid(), _soup_text(), ChangeAlert, _classify_severity(), _compare_components(), compare_to_seed() (+10 more)

### Community 1 - "DocumentPage"
Cohesion: 0.06
Nodes (69): _build_record(), _cells(), _class_pages(), _class_values(), _ClassSpec, _component(), _date(), extract_schedule_pages() (+61 more)

### Community 2 - "main"
Cohesion: 0.20
Nodes (6): main(), parse_args(), _read(), render_document(), serialize_monthly(), write_outputs()

### Community 3 - "app.js"
Cohesion: 0.06
Nodes (104): addToComparison(), announceCopy(), applyMarketSchema(), buildMarketCallout(), buildSourceLookup(), buildSourceSection(), capitalize(), centsText() (+96 more)

### Community 4 - "rate-history.js"
Cohesion: 0.06
Nodes (67): applyRoute(), attachRevisions(), buildIndex(), buildLines(), buildSeries(), chartSpecFor(), checkEvents(), checkKind() (+59 more)

### Community 5 - "build_ontario_market.py"
Cohesion: 0.09
Nodes (37): assemble(), build(), Build, build_bins(), add(), _cents(), _check_hoep_days(), choose_window() (+29 more)

### Community 6 - "graphify_hook.py"
Cohesion: 0.07
Nodes (39): content_hash(), build(), callflow_sections(), changed_in_head(), check_no_local_paths(), commit_outputs(), community_labels(), digest() (+31 more)

### Community 7 - "archive_ontario_price.py"
Cohesion: 0.07
Nodes (44): api_get(), ApiResult, apply_lfda(), _by_month(), _check_days(), _check_hours(), _days(), describe_month() (+36 more)

### Community 8 - "epcor_energy_alberta.py"
Cohesion: 0.09
Nodes (31): parse_ders_page(), parse_sources(), _next_data_strings(), parse_enmax_page(), parse_rate_schedule(), parse_schedule_charges(), parse_sources(), parse_business_page() (+23 more)

### Community 9 - "NovaScotiaPowerScraper"
Cohesion: 0.05
Nodes (4): NovaScotiaPowerScraper, amounts(), numeric_line(), rider_row()

### Community 10 - "ontario_ldc.py"
Cohesion: 0.07
Nodes (24): _cents(), clean_zone(), _connection_optional(), _criteria_text(), _is_conditional_credit(), _is_regulatory_rider(), _kwh_threshold(), _norm_class_name() (+16 more)

### Community 11 - "epcor_distribution.py"
Cohesion: 0.09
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
Cohesion: 0.13
Nodes (21): _add(), blank_overlap_indexes(), check_complete(), ClassSpec, _Context, cra_carbon_evidence(), _dec(), _dollars() (+13 more)

### Community 16 - "re"
Cohesion: 0.14
Nodes (20): _billing_demand_rules(), _Cell, _Column, discover_documents(), _flat(), _footer_date(), _html_fragments(), _iso() (+12 more)

### Community 17 - "CentraGasScraper"
Cohesion: 0.07
Nodes (6): CentraGasScraper, build(), headline_for(), _cents(), GasClassSpec, _quarterly_rate_end()

### Community 18 - "ATCOGasScraper"
Cohesion: 0.08
Nodes (16): _amount(), ATCOGasScraper, comp(), _class_key(), ClassSpec, Commodity, _date(), DeemedValue (+8 more)

### Community 19 - "EPCOROntarioGasScraper"
Cohesion: 0.08
Nodes (24): _cell_values(), _cents_to_dollars(), ClassSpec, _display(), EPCOROntarioGasScraper, comp(), find_rate_order_url(), _Line (+16 more)

### Community 20 - "fortisalberta.py"
Cohesion: 0.11
Nodes (26): _applicable(), _balancing_pool_rider(), _base_rider(), _charge(), _ClassSpec, _date(), _demand_rules(), _Document (+18 more)

### Community 22 - "build_alberta_market.py"
Cohesion: 0.14
Nodes (17): build(), get_summary(), check_hours(), expected_labels(), _load(), load_summary(), main(), MarketDataError (+9 more)

### Community 23 - "nl_hydro.py"
Cohesion: 0.11
Nodes (24): _basic_components(), _billing_conditions(), _cents(), _clean(), _demand_components(), _diesel_energy(), _eligibility(), _energy_components() (+16 more)

### Community 25 - "NBPowerScraper"
Cohesion: 0.08
Nodes (12): _cents_total(), _clean(), _component(), _extract_total_from_merged_cell(), _money(), NBPowerScraper, _page_effective_date(), _section_rows() (+4 more)

### Community 26 - "_build_model"
Cohesion: 0.06
Nodes (27): _after_subsidy_level(), apply_tax_lines(), _band_limits(), _benchmark(), _bucket_stats(), _build_model(), cheapest_elective_rows(), closest_to_median() (+19 more)

### Community 27 - "RateComponent"
Cohesion: 0.05
Nodes (25): RateComponent, comp(), comp(), comp(), comp(), comp(), comp(), HydroQuebecScraper (+17 more)

### Community 28 - "YukonEnergyScraper"
Cohesion: 0.08
Nodes (6): YukonElectricalScraper, joint_schedule_editions(), parse_joint_schedules(), rider_a_terms(), _strings(), YukonEnergyScraper

### Community 29 - "export_packages.py"
Cohesion: 0.07
Nodes (31): build_files(), entry(), build_package(), check_generation(), component_rows(), content_digest(), correction_documents(), _csv() (+23 more)

### Community 30 - "TariffRecord"
Cohesion: 0.06
Nodes (7): TariffRecord, AESOScraper, BCHydroScraper, EPCORGasScraper, TorontoHydroScraper, _match_key(), _pair_records()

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
Cohesion: 0.04
Nodes (46): archetype_fingerprint(), ArchetypeSet, runs_in_band(), apply_usage_bounds(), _archetype_context(), _archetype_set(), _archetype_summary(), bands_for_demand() (+38 more)

### Community 36 - "percentage_riders_config"
Cohesion: 0.25
Nodes (6): _compiled(), _percentage_entry_problem(), percentage_riders_config(), _program_problem(), _regex_ok(), _selector_ok()

### Community 37 - "json"
Cohesion: 0.16
Nodes (9): download(), empty_document(), main(), merge(), parse(), refresh(), RevisionError, write() (+1 more)

### Community 38 - "market_pricing.py"
Cohesion: 0.15
Nodes (11): _as_date(), get_market_tariff_metadata(), get_monthly_average(), get_monthly_series(), get_observed_bin(), historical_market_price(), load_ontario_market_pricing(), load_shape_price() (+3 more)

### Community 39 - "archetype_profiles.py"
Cohesion: 0.12
Nodes (16): _aeso_bin_moment(), ArchetypeDataError, _calendar(), key(), hour_calendar(), _load(), load_archetypes(), _nth_sunday() (+8 more)

### Community 40 - "_energy_tier_scale"
Cohesion: 0.10
Nodes (12): block_period_entry(), _block_windows(), _demand_tier_factor(), _demand_windows(), _energy_tier_scale(), _fullmatch(), _note_body(), percentage_entries_for() (+4 more)

### Community 41 - "EnergirScraper"
Cohesion: 0.11
Nodes (10): EnergirScraper, component(), component(), component(), _long(), _month(), _month_end(), _quarter_end() (+2 more)

### Community 42 - "Classification"
Cohesion: 0.11
Nodes (12): _add_footnote_credits(), _alternatives(), _component(), _connection_pair(), _connection_part(), _deinterleave_heading(), close_class(), _promote_interval_transmission() (+4 more)

### Community 44 - "HeritageGasScraper"
Cohesion: 0.21
Nodes (4): _gcrr_end(), HeritageGasScraper, comp(), _month_end()

### Community 45 - ".fetch_page"
Cohesion: 0.06
Nodes (7): describe_response(), MedicineHatScraper, NelsonHydroScraper, NewWestminsterScraper, PentictonScraper, parse_bylaw(), SummerlandScraper

### Community 46 - "build_demand_records"
Cohesion: 0.12
Nodes (22): _energy_loss_factors(), _allowance_applies(), build_demand_records(), class_loss_factors(), Classification, classify_classification(), connection_printed(), _dedupe_classifications() (+14 more)

### Community 47 - ".parse_pages"
Cohesion: 0.16
Nodes (3): LibertyGasNBScraper, comp(), _month_end()

### Community 48 - ".price_fuel"
Cohesion: 0.11
Nodes (15): _band(), _brief(), _check_demand_wording(), _days(), enmax_class(), _Fail, _fuel_out(), _loss_factor() (+7 more)

### Community 49 - "naka_power.py"
Cohesion: 0.10
Nodes (16): _base_components(), _between(), _communities(), find_rate_update_url(), find_schedule(), _iso(), NakaPowerScraper, parse_rate_update() (+8 more)

### Community 50 - "re"
Cohesion: 0.05
Nodes (36): _mb_flat(), _mb_schedule_effective(), _amounts(), _parse_date(), _schedule_date(), _tier_from_label(), _cents_triplet(), _iso() (+28 more)

### Community 51 - "lethbridge.py"
Cohesion: 0.10
Nodes (14): _amount(), _component(), find_link(), _flat(), _iso(), LethbridgeScraper, parse_bylaw(), parse_price() (+6 more)

### Community 52 - "spark-gap.js"
Cohesion: 0.27
Nodes (18): chart(), copText(), customer(), detailsFor(), el(), lines(), link(), load() (+10 more)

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
Cohesion: 0.06
Nodes (30): _after_subsidy_record(), _annual_band_groups(), _as_date(), _as_of(), _block_period_problem(), block_periods_config(), bucket_of(), _clean() (+22 more)

### Community 59 - "write_spark_gap"
Cohesion: 0.11
Nodes (17): export_representative_models(), start_model_receipt(), format_coverage(), load_block_periods(), load_crosswalk(), load_percentage_riders(), load_rates(), load_subsidies() (+9 more)

### Community 60 - "archetype_costs.py"
Cohesion: 0.13
Nodes (17): archetype_costs_problems(), build_archetype_costs(), config_problems(), _digest(), enbridge_heating_value(), format_summary(), _hour_ranges_problem(), hourly_fingerprint() (+9 more)

### Community 61 - "model_monitoring.py"
Cohesion: 0.07
Nodes (34): _break_reasons(), _check_benchmark(), compare_models(), _cost_change(), _example_customer(), fingerprint(), freshness_report(), generation_receipt() (+26 more)

### Community 62 - "parse_rolr_page"
Cohesion: 0.15
Nodes (10): build_records(), _flat(), _iso(), parse_delivery_page(), parse_rolr_page(), parse_schedule_a(), parse_schedule_d(), _quarter() (+2 more)

### Community 63 - "ArchetypeRun"
Cohesion: 0.18
Nodes (5): _effective(), price_run(), simulation_links(), toronto_class(), ArchetypeRun

### Community 64 - "across-canada.js"
Cohesion: 0.53
Nodes (8): context(), el(), load(), render(), renderChart(), row(), rowData(), subsidyNote()

### Community 66 - "model_monitoring_issue.js"
Cohesion: 0.18
Nodes (12): collectContext(), freshnessRegion(), fs, managedRegion(), path, reportWorkflow(), runPython(), { spawnSync } (+4 more)

### Community 68 - "_actual_rates"
Cohesion: 0.09
Nodes (31): _actual_rates(), build_document(), _cell(), _cell_number(), check_complete(), check_ga_units(), check_hoep_unit(), check_years() (+23 more)

### Community 70 - "os"
Cohesion: 0.10
Nodes (17): api_url(), origin_repository(), parse_remote(), repository_or_none(), RepositoryError, resolve_repository(), server_url(), _user_agent() (+9 more)

### Community 71 - "extract_effective_date"
Cohesion: 0.10
Nodes (7): schedule(), schedule(), add(), section(), ENMAXPowerScraper, SaskPowerScraper, extract_effective_date()

### Community 74 - "oeb_tariff.py"
Cohesion: 0.09
Nodes (23): _approved_copies(), _class_title(), _cls_title(), _condition(), _cover_case_number(), _iso(), _kind(), LossFactor (+15 more)

### Community 76 - "spark_gap.py"
Cohesion: 0.06
Nodes (43): gas_volume_unit(), _band(), _brief_utility(), build_spark_gap(), _cents_per_kwh(), _choices(), compare(), config_problems() (+35 more)

### Community 81 - "model_monitoring.py"
Cohesion: 0.13
Nodes (12): _evidence(), _held_until_monthly_price(), _monthly_occurrences(), _monthly_price_check(), next_scheduled(), _quarter_end(), _report_run(), scheduled_due() (+4 more)

### Community 84 - "market_quarterly.py"
Cohesion: 0.15
Nodes (10): build_document(), complete_quarters(), hour_weighted_mean(), _month(), _number(), quarter_months(), quarter_of(), QuarterlyError (+2 more)

### Community 86 - "ManitobaHydroScraper"
Cohesion: 0.11
Nodes (9): _mb_assign_blocks(), _mb_assign_demand_blocks(), _mb_component(), _mb_effective(), _mb_lines(), _mb_number(), _mb_pairs(), _mb_section() (+1 more)

### Community 87 - "_yearly_files"
Cohesion: 0.16
Nodes (10): _best_versions(), _cache_folder(), load_hoep(), load_hoep_averages(), main(), parse_args(), parse_listing(), ReportSource (+2 more)

### Community 88 - "argparse"
Cohesion: 0.07
Nodes (18): diff_runs(), get_snapshots_for_run(), main(), print_diff_report(), build_revisions(), export_all(), export_archetype_costs(), export_rate_history_revisions() (+10 more)

### Community 89 - "run_scrape.py"
Cohesion: 0.05
Nodes (25): derive_provenance(), utc_now(), append_step_summary(), canonical_snapshot(), emit_github_notice(), format_github_notice(), format_summary_markdown(), init_db() (+17 more)

### Community 92 - "rate_history.py"
Cohesion: 0.26
Nodes (6): _check_list(), _component_matches(), _full(), line_components(), record_selected(), series_problems()

### Community 94 - "grand_forks.py"
Cohesion: 0.13
Nodes (9): amendment_effective(), amendment_pattern(), GrandForksScraper, _iso(), newest_document_url(), newest_media_url(), parse_schedule(), _prices() (+1 more)

### Community 95 - "export_ontario_totals.py"
Cohesion: 0.14
Nodes (12): extract_pdf_tables(), read_csv_rows(), csv_bytes(), output_bytes(), serialize_hoep(), build(), cents(), check_no_loss() (+4 more)

### Community 97 - "parse_pool_price_csv"
Cohesion: 0.18
Nodes (8): AESOVerificationError, metadata_document(), parse_metadata(), parse_pool_price_csv(), report_csv_url(), _today(), verify_recent_prices(), get_hours()

### Community 98 - "parse_manual"
Cohesion: 0.22
Nodes (3): parse_manual(), record(), SummersideElectricScraper

### Community 100 - "OntarioLDCScraper"
Cohesion: 0.09
Nodes (4): oeb_distributor_for_registry(), OntarioLDCScraper, energy(), _slug()

### Community 101 - "maritime_electric.py"
Cohesion: 0.11
Nodes (7): _expect_amounts(), _extract_pages(), MaritimeElectricScraper, component(), record(), _require(), _section()

### Community 103 - "holiday_dates"
Cohesion: 0.28
Nodes (4): clock_labels(), _easter(), holiday_date(), holiday_dates()

### Community 108 - "validation.py"
Cohesion: 0.33
Nodes (3): _validate_charge_value(), validate_tariff(), ValidationResult

### Community 111 - "parse_hoep_csv"
Cohesion: 0.24
Nodes (8): build_surface(), cross_check_hoep(), day_type(), describe_months(), month_dates(), monthly_hoep_mean(), _parse_date(), parse_hoep_csv()

### Community 113 - "parse_html"
Cohesion: 0.08
Nodes (19): current_tariff_link(), _schedule_sections(), _blocks(), extract_brochure_columns(), find_brochure_url(), _flat(), _iso(), parse_energy_page() (+11 more)

## Knowledge Gaps
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TariffRecord` connect `TariffRecord` to `BaseScraper`, `DocumentPage`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `ontario_ldc.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `ManitobaHydroScraper`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `RateComponent`, `YukonEnergyScraper`, `EnergirScraper`, `HeritageGasScraper`, `.fetch_page`, `build_demand_records`, `.parse_pages`, `naka_power.py`, `re`, `lethbridge.py`, `DocumentPage`, `SaskEnergyScraper`, `parse_rolr_page`, `.__init__`, `extract_effective_date`, `QulliqScraper`, `oeb_tariff.py`, `ATCOElectricScraper`, `DirectEnergyRegulatedScraper`, `ManitobaHydroScraper`, `run_scrape.py`, `ENMAXEnergyScraper`, `grand_forks.py`, `find_text_near_label`, `parse_pool_price_csv`, `parse_manual`, `OntarioLDCScraper`, `maritime_electric.py`, `EPCOREnergyAlbertaScraper`, `validation.py`, `parse_html`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **Are the 77 inferred relationships involving `TariffRecord` (e.g. with `canonical_snapshot()` and `main()`) actually correct?**
  _`TariffRecord` has 77 INFERRED edges - model-reasoned connections that need verification._
- **Should `BaseScraper` be split into smaller, more focused modules?**
  _Cohesion score 0.05742393045069778 - nodes in this community are weakly interconnected._
- **Why does `RateComponent` connect `RateComponent` to `BaseScraper`, `DocumentPage`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `ontario_ldc.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `ManitobaHydroScraper`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `YukonEnergyScraper`, `TariffRecord`, `EnergirScraper`, `Classification`, `HeritageGasScraper`, `.fetch_page`, `.parse_pages`, `naka_power.py`, `re`, `lethbridge.py`, `DocumentPage`, `SaskEnergyScraper`, `parse_rolr_page`, `extract_effective_date`, `QulliqScraper`, `oeb_tariff.py`, `ATCOElectricScraper`, `DirectEnergyRegulatedScraper`, `ManitobaHydroScraper`, `ENMAXEnergyScraper`, `grand_forks.py`, `find_text_near_label`, `parse_pool_price_csv`, `parse_manual`, `OntarioLDCScraper`, `maritime_electric.py`, `EPCOREnergyAlbertaScraper`, `validation.py`, `parse_html`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `RateComponent` (e.g. with `AESOScraper` and `ATCOElectricScraper`) actually correct?**
  _`RateComponent` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `DocumentPage` be split into smaller, more focused modules?**
  _Cohesion score 0.06224651736907071 - nodes in this community are weakly interconnected._
- **Why does `DocumentPage` connect `DocumentPage` to `BaseScraper`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `ManitobaHydroScraper`, `nl_hydro.py`, `RateComponent`, `YukonEnergyScraper`, `TariffRecord`, `extract_tariff_pages`, `.fetch_page`, `naka_power.py`, `re`, `lethbridge.py`, `DocumentPage`, `parse_rolr_page`, `extract_effective_date`, `oeb_tariff.py`, `ATCOElectricScraper`, `ENMAXEnergyScraper`, `grand_forks.py`, `parse_manual`, `maritime_electric.py`, `EPCOREnergyAlbertaScraper`, `parse_html`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._