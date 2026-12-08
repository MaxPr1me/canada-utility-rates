# Graph Report - canada-utility-costs  (2026-12-08)

## Corpus Check
- 92 files · ~385,652 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .css 6, (none) 4)

## Summary
- 3666 nodes · 10808 edges · 88 communities (78 shown, 10 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 361 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ffb68388`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- re
- HeritageGasScraper
- enmax_power.py
- app.js
- rate-history.js
- build_ontario_market.py
- validation.py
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
- fortisbc_electric.py
- build_alberta_market.py
- nl_hydro.py
- FortisBCEnergyScraper
- NBPowerScraper
- _build_model
- saint_john_energy.py
- YukonEnergyScraper
- export_packages.py
- RateComponent
- preserve_ieso_reports.py
- check_db_history.py
- el
- coverage_gate.py
- representative_models.py
- Any
- argparse
- market_pricing.py
- math
- _energy_tier_scale
- EnergirScraper
- TariffCharge
- extract_tariff_pages
- resource_monitor.py
- extract_pdf_pages
- build_demand_records
- .parse_pages
- registry.py
- naka_power.py
- hashlib
- lethbridge.py
- spark-gap.js
- _fixed_variant_groups
- SaskEnergyScraper
- render
- archetypes.js
- json
- archetype_costs.py
- main
- across-canada.js
- .__init__
- model_monitoring_issue.js
- graphify_hook.py
- os
- oeb_tariff.py
- spark_gap.py
- market_quarterly.py
- model_monitoring.py
- ManitobaHydroScraper
- argparse
- run_scrape.py
- parse_schedule
- model_monitoring.py
- rate_history.py
- maritime_electric.py
- parse_manual
- OntarioLDCScraper
- model_cost_quarterly
- generate_market_pricing.py
- _strings
- medicine_hat.py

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

## Communities (88 total, 10 thin omitted)

### Community 0 - "re"
Cohesion: 0.03
Nodes (65): BaseScraper, _flat(), _grid(), _soup_text(), _order_numbers(), _order_periods(), _order_section(), _period() (+57 more)

### Community 1 - "HeritageGasScraper"
Cohesion: 0.21
Nodes (4): _gcrr_end(), HeritageGasScraper, comp(), _month_end()

### Community 2 - "enmax_power.py"
Cohesion: 0.10
Nodes (34): _build_record(), _cells(), _class_pages(), _class_values(), _ClassSpec, _component(), current_tariff_link(), _date() (+26 more)

### Community 3 - "app.js"
Cohesion: 0.06
Nodes (104): addToComparison(), announceCopy(), applyMarketSchema(), buildMarketCallout(), buildSourceLookup(), buildSourceSection(), capitalize(), centsText() (+96 more)

### Community 4 - "rate-history.js"
Cohesion: 0.06
Nodes (67): applyRoute(), attachRevisions(), buildIndex(), buildLines(), buildSeries(), chartSpecFor(), checkEvents(), checkKind() (+59 more)

### Community 5 - "build_ontario_market.py"
Cohesion: 0.07
Nodes (45): assemble(), build(), Build, build_bins(), add(), _cents(), _check_hoep_days(), choose_window() (+37 more)

### Community 6 - "validation.py"
Cohesion: 0.33
Nodes (3): _validate_charge_value(), validate_tariff(), ValidationResult

### Community 7 - "archive_ontario_price.py"
Cohesion: 0.07
Nodes (43): ApiResult, apply_lfda(), _by_month(), _check_days(), _check_hours(), _days(), describe_month(), download_reports() (+35 more)

### Community 8 - "epcor_energy_alberta.py"
Cohesion: 0.07
Nodes (33): DirectEnergyRegulatedScraper, parse_ders_page(), parse_sources(), _next_data_strings(), parse_enmax_page(), parse_rate_schedule(), parse_schedule_charges(), parse_sources() (+25 more)

### Community 9 - "NovaScotiaPowerScraper"
Cohesion: 0.03
Nodes (9): TariffRecord, AESOScraper, EPCORGasScraper, ManitobaHydroScraper, NovaScotiaPowerScraper, amounts(), numeric_line(), rider_row() (+1 more)

### Community 10 - "ontario_ldc.py"
Cohesion: 0.07
Nodes (24): _cents(), _connection_optional(), _criteria_text(), _is_conditional_credit(), _is_regulatory_rider(), _kwh_threshold(), _norm_class_name(), _num() (+16 more)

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
Cohesion: 0.14
Nodes (20): _add(), blank_overlap_indexes(), check_complete(), ClassSpec, _Context, cra_carbon_evidence(), _dec(), _dollars() (+12 more)

### Community 16 - "re"
Cohesion: 0.09
Nodes (21): _days(), ATCOElectricScraper, _billing_demand_rules(), _Cell, _Column, discover_documents(), _flat(), _footer_date() (+13 more)

### Community 17 - "CentraGasScraper"
Cohesion: 0.07
Nodes (6): CentraGasScraper, build(), headline_for(), _cents(), GasClassSpec, _quarterly_rate_end()

### Community 18 - "ATCOGasScraper"
Cohesion: 0.08
Nodes (16): _amount(), ATCOGasScraper, comp(), _class_key(), ClassSpec, Commodity, _date(), DeemedValue (+8 more)

### Community 19 - "EPCOROntarioGasScraper"
Cohesion: 0.08
Nodes (20): _cell_values(), _cents_to_dollars(), ClassSpec, _display(), EPCOROntarioGasScraper, comp(), find_rate_order_url(), _Line (+12 more)

### Community 20 - "fortisalberta.py"
Cohesion: 0.13
Nodes (25): _applicable(), _balancing_pool_rider(), _base_rider(), _charge(), _ClassSpec, _date(), _demand_rules(), _Document (+17 more)

### Community 21 - "fortisbc_electric.py"
Cohesion: 0.13
Nodes (35): _adopted_customer_charge(), _cents_to_dollars(), _component(), _customer_charge_component(), extract_schedule_pages(), _flatten(), FortisBCElectricScraper, _page_source() (+27 more)

### Community 22 - "build_alberta_market.py"
Cohesion: 0.06
Nodes (34): AESOVerificationError, metadata_document(), parse_metadata(), parse_pool_price_csv(), report_csv_url(), _today(), verify_recent_prices(), build() (+26 more)

### Community 23 - "nl_hydro.py"
Cohesion: 0.10
Nodes (24): _basic_components(), _billing_conditions(), _cents(), _clean(), _demand_components(), _diesel_energy(), _eligibility(), _energy_components() (+16 more)

### Community 24 - "FortisBCEnergyScraper"
Cohesion: 0.10
Nodes (7): AreaClassSpec, FortisBCEnergyScraper, comp(), comp(), comp(), comp(), comp()

### Community 25 - "NBPowerScraper"
Cohesion: 0.08
Nodes (10): _cents_total(), _clean(), _component(), _extract_total_from_merged_cell(), _money(), NBPowerScraper, _page_effective_date(), _section_rows() (+2 more)

### Community 26 - "_build_model"
Cohesion: 0.04
Nodes (45): _after_subsidy_level(), apply_tax_lines(), _archetype_context(), _archetype_set(), _band_limits(), _benchmark(), _bounds_text(), _bucket_stats() (+37 more)

### Community 27 - "saint_john_energy.py"
Cohesion: 0.12
Nodes (12): _applicability(), _cents(), _Class, _class_blocks(), _energy_rows(), find_manual_url(), _iso(), manual_revision() (+4 more)

### Community 28 - "YukonEnergyScraper"
Cohesion: 0.10
Nodes (4): YukonElectricalScraper, parse_joint_schedules(), rider_a_terms(), YukonEnergyScraper

### Community 29 - "export_packages.py"
Cohesion: 0.08
Nodes (28): build_files(), entry(), build_package(), check_generation(), component_rows(), content_digest(), correction_documents(), _csv() (+20 more)

### Community 30 - "RateComponent"
Cohesion: 0.03
Nodes (29): RateComponent, BCHydroScraper, schedule(), schedule(), value(), add(), section(), HydroQuebecScraper (+21 more)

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
Nodes (25): enbridge_heating_value(), apply_usage_bounds(), _archetype_summary(), bands_for_demand(), _brief(), build_models(), compose_pairs(), coverage_report() (+17 more)

### Community 36 - "Any"
Cohesion: 0.04
Nodes (46): _after_subsidy_record(), _annual_band_groups(), _as_date(), _as_of(), _block_period_problem(), block_periods_config(), bucket_of(), _clean() (+38 more)

### Community 37 - "argparse"
Cohesion: 0.13
Nodes (9): diff_runs(), get_snapshots_for_run(), main(), print_diff_report(), generate_missing_classes_report(), main(), print_issues(), run_validation() (+1 more)

### Community 38 - "market_pricing.py"
Cohesion: 0.14
Nodes (11): _as_date(), get_market_tariff_metadata(), get_monthly_average(), get_monthly_series(), get_observed_bin(), historical_market_price(), load_ontario_market_pricing(), load_shape_price() (+3 more)

### Community 39 - "math"
Cohesion: 0.08
Nodes (22): clock_labels(), _aeso_bin_moment(), archetype_fingerprint(), ArchetypeDataError, ArchetypeSet, _calendar(), key(), _easter() (+14 more)

### Community 40 - "_energy_tier_scale"
Cohesion: 0.15
Nodes (7): block_period_entry(), _block_windows(), _demand_tier_factor(), _demand_windows(), _energy_tier_scale(), _period_and_tier_checks(), _tier_windows()

### Community 41 - "EnergirScraper"
Cohesion: 0.13
Nodes (9): EnergirScraper, component(), component(), component(), _long(), _month(), _month_end(), _quarter_end() (+1 more)

### Community 42 - "TariffCharge"
Cohesion: 0.11
Nodes (12): _add_footnote_credits(), _alternatives(), _component(), _connection_pair(), _connection_part(), _deinterleave_heading(), close_class(), _promote_interval_transmission() (+4 more)

### Community 44 - "resource_monitor.py"
Cohesion: 0.07
Nodes (18): api_get(), _available_memory(), _cpu_counters(), Decision, _FileTime, Gate, no(), _kernel32() (+10 more)

### Community 45 - "extract_pdf_pages"
Cohesion: 0.03
Nodes (21): describe_response(), extract_handbook_pages(), ENMAXEnergyScraper, EPCOREnergyAlbertaScraper, amendment_pattern(), GrandForksScraper, newest_media_url(), LethbridgeScraper (+13 more)

### Community 46 - "build_demand_records"
Cohesion: 0.12
Nodes (22): _energy_loss_factors(), _allowance_applies(), build_demand_records(), class_loss_factors(), Classification, classify_classification(), connection_printed(), _dedupe_classifications() (+14 more)

### Community 47 - ".parse_pages"
Cohesion: 0.09
Nodes (5): LibertyGasNBScraper, comp(), _month_end(), _iso(), QulliqScraper

### Community 48 - "registry.py"
Cohesion: 0.12
Nodes (10): dispatch_input_errors(), find_utility(), get_active_utilities(), get_utilities_by_province(), get_utility(), load_registry(), main(), monthly_price_utilities() (+2 more)

### Community 49 - "naka_power.py"
Cohesion: 0.10
Nodes (16): _base_components(), _between(), _communities(), find_rate_update_url(), find_schedule(), _iso(), NakaPowerScraper, parse_rate_update() (+8 more)

### Community 50 - "hashlib"
Cohesion: 0.14
Nodes (12): main(), release_notes(), api_url(), content_hash(), backup_path(), download(), download_prefix(), file_sha256() (+4 more)

### Community 51 - "lethbridge.py"
Cohesion: 0.12
Nodes (12): _amount(), _component(), find_link(), _flat(), _iso(), parse_bylaw(), parse_price(), parse_rate_table() (+4 more)

### Community 52 - "spark-gap.js"
Cohesion: 0.27
Nodes (18): chart(), copText(), customer(), detailsFor(), el(), lines(), link(), load() (+10 more)

### Community 56 - "render"
Cohesion: 0.21
Nodes (28): buildMarketChooser(), buildModelChooser(), buildRegulatedChooser(), buildTariffChooser(), byId(), clearChart(), compare(), defaultLevel() (+20 more)

### Community 57 - "archetypes.js"
Cohesion: 0.23
Nodes (26): badge(), cell(), chart(), el(), electricCents(), fillFilters(), filtered(), formatDate() (+18 more)

### Community 59 - "json"
Cohesion: 0.09
Nodes (20): format_summary(), load_config(), load_json(), load_market_documents(), main(), write_archetype_costs(), input_checks(), format_coverage() (+12 more)

### Community 60 - "archetype_costs.py"
Cohesion: 0.06
Nodes (30): archetype_costs_problems(), _band(), _brief(), build_archetype_costs(), _check_demand_wording(), config_problems(), _digest(), _effective() (+22 more)

### Community 61 - "main"
Cohesion: 0.12
Nodes (15): fingerprint(), generation_receipt(), input_fingerprints(), _json(), main(), _model_view(), _normalize(), observe_previous() (+7 more)

### Community 64 - "across-canada.js"
Cohesion: 0.53
Nodes (8): context(), el(), load(), render(), renderChart(), row(), rowData(), subsidyNote()

### Community 65 - ".__init__"
Cohesion: 0.05
Nodes (6): ENMAXPowerScraper, FortisAlbertaScraper, NelsonHydroScraper, build_records(), _quarter(), RedDeerScraper

### Community 66 - "model_monitoring_issue.js"
Cohesion: 0.18
Nodes (12): collectContext(), freshnessRegion(), fs, managedRegion(), path, reportWorkflow(), runPython(), { spawnSync } (+4 more)

### Community 69 - "graphify_hook.py"
Cohesion: 0.07
Nodes (38): build(), callflow_sections(), changed_in_head(), check_no_local_paths(), commit_outputs(), community_labels(), digest(), directory_rules() (+30 more)

### Community 70 - "os"
Cohesion: 0.08
Nodes (17): _git_commit(), origin_repository(), parse_remote(), repository_or_none(), RepositoryError, resolve_repository(), server_url(), _user_agent() (+9 more)

### Community 74 - "oeb_tariff.py"
Cohesion: 0.09
Nodes (23): _approved_copies(), _class_title(), _cls_title(), _condition(), _cover_case_number(), _iso(), _kind(), LossFactor (+15 more)

### Community 76 - "spark_gap.py"
Cohesion: 0.07
Nodes (44): _band(), _brief_utility(), build_spark_gap(), _cents_per_kwh(), _choices(), compare(), config_problems(), _date_ok() (+36 more)

### Community 84 - "market_quarterly.py"
Cohesion: 0.15
Nodes (10): build_document(), complete_quarters(), hour_weighted_mean(), _month(), _number(), quarter_months(), quarter_of(), QuarterlyError (+2 more)

### Community 85 - "model_monitoring.py"
Cohesion: 0.15
Nodes (13): _break_reasons(), _check_benchmark(), compare_models(), _cost_change(), _example_customer(), history_states(), _level_summary(), _median() (+5 more)

### Community 86 - "ManitobaHydroScraper"
Cohesion: 0.11
Nodes (8): _mb_assign_blocks(), _mb_assign_demand_blocks(), _mb_component(), _mb_effective(), _mb_number(), _mb_pairs(), _mb_section(), _mb_stamp()

### Community 88 - "argparse"
Cohesion: 0.11
Nodes (12): build_revisions(), derive_provenance(), export_all(), export_archetype_costs(), export_rate_history_revisions(), export_representative_models(), export_spark_gap(), _none_first() (+4 more)

### Community 89 - "run_scrape.py"
Cohesion: 0.09
Nodes (14): utc_now(), append_step_summary(), canonical_snapshot(), emit_github_notice(), format_github_notice(), format_summary_markdown(), init_db(), load_scraper() (+6 more)

### Community 90 - "parse_schedule"
Cohesion: 0.33
Nodes (5): _iso(), parse_schedule(), add(), comp(), rider_components()

### Community 91 - "model_monitoring.py"
Cohesion: 0.14
Nodes (12): _evidence(), freshness_report(), _held_until_monthly_price(), _monthly_occurrences(), _monthly_price_check(), next_scheduled(), _report_run(), scheduled_due() (+4 more)

### Community 92 - "rate_history.py"
Cohesion: 0.26
Nodes (6): _check_list(), _component_matches(), _full(), line_components(), record_selected(), series_problems()

### Community 94 - "maritime_electric.py"
Cohesion: 0.10
Nodes (11): _amounts(), _expect_amounts(), MaritimeElectricScraper, component(), record(), _parse_date(), _require(), _schedule_date() (+3 more)

### Community 97 - "parse_manual"
Cohesion: 0.25
Nodes (4): _iso(), manual_effective(), parse_manual(), record()

### Community 100 - "OntarioLDCScraper"
Cohesion: 0.10
Nodes (4): clean_zone(), OntarioLDCScraper, energy(), _slug()

### Community 107 - "model_cost_quarterly"
Cohesion: 0.25
Nodes (5): manual_update_reviews(), model_cost_quarterly(), _quarter(), _quarter_end(), validate_history()

### Community 111 - "generate_market_pricing.py"
Cohesion: 0.06
Nodes (50): _actual_rates(), _best_versions(), build_document(), build_surface(), _cache_folder(), _cell(), _cell_number(), check_complete() (+42 more)

### Community 113 - "medicine_hat.py"
Cohesion: 0.17
Nodes (9): _blocks(), find_brochure_url(), _flat(), _iso(), MedicineHatScraper, parse_energy_page(), parse_rates(), _prices() (+1 more)

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TariffRecord` connect `NovaScotiaPowerScraper` to `re`, `HeritageGasScraper`, `enmax_power.py`, `validation.py`, `epcor_energy_alberta.py`, `ontario_ldc.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `build_alberta_market.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `saint_john_energy.py`, `YukonEnergyScraper`, `RateComponent`, `EnergirScraper`, `extract_pdf_pages`, `build_demand_records`, `.parse_pages`, `naka_power.py`, `lethbridge.py`, `SaskEnergyScraper`, `.__init__`, `oeb_tariff.py`, `ManitobaHydroScraper`, `run_scrape.py`, `parse_schedule`, `maritime_electric.py`, `parse_manual`, `OntarioLDCScraper`, `medicine_hat.py`?**
  _High betweenness centrality (0.154) - this node is a cross-community bridge._
- **Are the 77 inferred relationships involving `TariffRecord` (e.g. with `canonical_snapshot()` and `main()`) actually correct?**
  _`TariffRecord` has 77 INFERRED edges - model-reasoned connections that need verification._
- **Should `re` be split into smaller, more focused modules?**
  _Cohesion score 0.02777298602725548 - nodes in this community are weakly interconnected._
- **Why does `RateComponent` connect `RateComponent` to `re`, `HeritageGasScraper`, `enmax_power.py`, `validation.py`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `ontario_ldc.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `build_alberta_market.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `saint_john_energy.py`, `YukonEnergyScraper`, `EnergirScraper`, `TariffCharge`, `extract_pdf_pages`, `.parse_pages`, `naka_power.py`, `lethbridge.py`, `SaskEnergyScraper`, `.__init__`, `oeb_tariff.py`, `ManitobaHydroScraper`, `parse_schedule`, `maritime_electric.py`, `parse_manual`, `OntarioLDCScraper`, `medicine_hat.py`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `RateComponent` (e.g. with `AESOScraper` and `ATCOElectricScraper`) actually correct?**
  _`RateComponent` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `enmax_power.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09803921568627451 - nodes in this community are weakly interconnected._
- **Why does `DocumentPage` connect `RateComponent` to `re`, `enmax_power.py`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `saint_john_energy.py`, `YukonEnergyScraper`, `extract_tariff_pages`, `extract_pdf_pages`, `naka_power.py`, `lethbridge.py`, `.__init__`, `oeb_tariff.py`, `parse_schedule`, `maritime_electric.py`, `parse_manual`, `medicine_hat.py`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._