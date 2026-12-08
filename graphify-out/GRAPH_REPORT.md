# Graph Report - canada-utility-costs  (2026-12-08)

## Corpus Check
- 92 files · ~385,838 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .css 6, (none) 4)

## Summary
- 3668 nodes · 10809 edges · 110 communities (83 shown, 27 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 363 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1ac536de`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- BaseScraper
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
- re
- YukonEnergyScraper
- export_packages.py
- ._try_live_scrape
- preserve_ieso_reports.py
- check_db_history.py
- el
- coverage_gate.py
- apply_usage_bounds
- Any
- TariffRecord
- market_pricing.py
- math
- _energy_tier_scale
- EnergirScraper
- build_archetype_costs
- extract_tariff_pages
- resource_monitor.py
- .fetch_page
- build_demand_records
- .parse_pages
- extract_effective_date
- naka_power.py
- hashlib
- lethbridge.py
- spark-gap.js
- DocumentPage
- SaskEnergyScraper
- red_deer.py
- render
- archetypes.js
- io
- json
- archetype_costs.py
- main
- grand_forks.py
- ReportSource
- across-canada.js
- .__init__
- model_monitoring_issue.js
- _actual_rates
- QulliqScraper
- graphify_hook.py
- fetch_heating_oil.py
- ATCOElectricScraper
- ManitobaHydroScraper
- ENMAXPowerScraper
- oeb_tariff.py
- spark_gap.py
- FortisAlbertaScraper
- find_text_near_label
- ENMAXEnergyScraper
- DirectEnergyRegulatedScraper
- market_quarterly.py
- model_monitoring.py
- ManitobaHydroScraper
- ._log_response
- argparse
- run_scrape.py
- new_westminster.py
- model_monitoring.py
- rate_history.py
- _pair_records
- maritime_electric.py
- load_ga_reports
- parse_manual
- OntarioLDCScraper
- normalize_province
- _load_generator
- _load
- model_cost_quarterly
- generate_market_pricing.py
- _strings
- medicine_hat.py

## God Nodes (most connected - your core abstractions)
1. `TariffRecord` - 424 edges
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

## Communities (110 total, 27 thin omitted)

### Community 0 - "BaseScraper"
Cohesion: 0.06
Nodes (18): BaseScraper, _Class, ChangeAlert, _classify_severity(), _compare_components(), compare_to_seed(), has_critical_alerts(), log_change_alerts() (+10 more)

### Community 1 - "HeritageGasScraper"
Cohesion: 0.19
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
Cohesion: 0.08
Nodes (41): assemble(), build(), Build, build_bins(), add(), _cents(), _check_hoep_days(), choose_window() (+33 more)

### Community 6 - "validation.py"
Cohesion: 0.33
Nodes (3): _validate_charge_value(), validate_tariff(), ValidationResult

### Community 7 - "archive_ontario_price.py"
Cohesion: 0.08
Nodes (41): ApiResult, apply_lfda(), _by_month(), _check_days(), _check_hours(), _days(), describe_month(), download_reports() (+33 more)

### Community 8 - "epcor_energy_alberta.py"
Cohesion: 0.08
Nodes (32): parse_ders_page(), parse_sources(), _next_data_strings(), parse_enmax_page(), parse_rate_schedule(), parse_schedule_charges(), parse_sources(), parse_business_page() (+24 more)

### Community 9 - "NovaScotiaPowerScraper"
Cohesion: 0.04
Nodes (11): RateComponent, NovaScotiaPowerScraper, tiers(), demand_component(), transformer_credit(), amounts(), numeric_line(), rider_row() (+3 more)

### Community 10 - "ontario_ldc.py"
Cohesion: 0.07
Nodes (27): _cents(), clean_zone(), clear_oeb_cache(), _connection_optional(), _criteria_text(), _energy_loss_factors(), _is_conditional_credit(), _is_regulatory_rider() (+19 more)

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
Nodes (19): _billing_demand_rules(), _Cell, _Column, discover_documents(), _flat(), _footer_date(), _html_fragments(), _iso() (+11 more)

### Community 17 - "CentraGasScraper"
Cohesion: 0.08
Nodes (6): CentraGasScraper, build(), headline_for(), _cents(), GasClassSpec, _quarterly_rate_end()

### Community 18 - "ATCOGasScraper"
Cohesion: 0.10
Nodes (19): _amount(), ATCOGasScraper, comp(), _class_key(), ClassSpec, Commodity, _date(), DeemedValue (+11 more)

### Community 19 - "EPCOROntarioGasScraper"
Cohesion: 0.08
Nodes (24): _cell_values(), _cents_to_dollars(), ClassSpec, _display(), EPCOROntarioGasScraper, comp(), find_rate_order_url(), _Line (+16 more)

### Community 20 - "fortisalberta.py"
Cohesion: 0.15
Nodes (25): _applicable(), _balancing_pool_rider(), _base_rider(), _charge(), _ClassSpec, _date(), _demand_rules(), _Document (+17 more)

### Community 21 - "fortisbc_electric.py"
Cohesion: 0.16
Nodes (34): _adopted_customer_charge(), _cents_to_dollars(), _component(), _customer_charge_component(), extract_schedule_pages(), _flatten(), _page_source(), _PageSource (+26 more)

### Community 22 - "build_alberta_market.py"
Cohesion: 0.08
Nodes (27): AESOVerificationError, metadata_document(), parse_metadata(), parse_pool_price_csv(), report_csv_url(), _today(), verify_recent_prices(), build() (+19 more)

### Community 23 - "nl_hydro.py"
Cohesion: 0.11
Nodes (24): _basic_components(), _billing_conditions(), _cents(), _clean(), _demand_components(), _diesel_energy(), _eligibility(), _energy_components() (+16 more)

### Community 24 - "FortisBCEnergyScraper"
Cohesion: 0.11
Nodes (7): AreaClassSpec, FortisBCEnergyScraper, comp(), comp(), comp(), comp(), comp()

### Community 25 - "NBPowerScraper"
Cohesion: 0.08
Nodes (10): _cents_total(), _clean(), _component(), _extract_total_from_merged_cell(), _money(), NBPowerScraper, _page_effective_date(), _section_rows() (+2 more)

### Community 26 - "_build_model"
Cohesion: 0.04
Nodes (45): _after_subsidy_level(), apply_tax_lines(), _archetype_context(), _band_limits(), _benchmark(), _bounds_text(), _bucket_stats(), _build_model() (+37 more)

### Community 27 - "re"
Cohesion: 0.04
Nodes (38): _schedule_pages(), _mb_flat(), _mb_schedule_effective(), _amounts(), _parse_date(), _schedule_date(), _schedule_sections(), _tier_from_label() (+30 more)

### Community 29 - "export_packages.py"
Cohesion: 0.07
Nodes (31): build_files(), entry(), build_package(), check_generation(), component_rows(), content_digest(), correction_documents(), _csv() (+23 more)

### Community 30 - "._try_live_scrape"
Cohesion: 0.06
Nodes (11): HydroQuebecScraper, domestic_supply_credit(), finish(), flex_components(), g9_common(), positive(), voltage_credits(), build() (+3 more)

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

### Community 35 - "apply_usage_bounds"
Cohesion: 0.15
Nodes (8): apply_usage_bounds(), bands_for_demand(), _kw(), matching_outcomes(), _outcome(), resolve(), resolve_size_band(), rule_matches()

### Community 36 - "Any"
Cohesion: 0.04
Nodes (47): _after_subsidy_record(), _annual_band_groups(), _as_date(), _as_of(), _block_period_problem(), block_periods_config(), bucket_of(), _clean() (+39 more)

### Community 37 - "TariffRecord"
Cohesion: 0.07
Nodes (4): TariffRecord, AESOScraper, BCHydroScraper, TorontoHydroScraper

### Community 38 - "market_pricing.py"
Cohesion: 0.14
Nodes (11): _as_date(), get_market_tariff_metadata(), get_monthly_average(), get_monthly_series(), get_observed_bin(), historical_market_price(), load_ontario_market_pricing(), load_shape_price() (+3 more)

### Community 39 - "math"
Cohesion: 0.07
Nodes (23): clock_labels(), _aeso_bin_moment(), ArchetypeDataError, _calendar(), key(), _easter(), holiday_date(), holiday_dates() (+15 more)

### Community 40 - "_energy_tier_scale"
Cohesion: 0.15
Nodes (7): block_period_entry(), _block_windows(), _demand_tier_factor(), _demand_windows(), _energy_tier_scale(), _period_and_tier_checks(), _tier_windows()

### Community 41 - "EnergirScraper"
Cohesion: 0.13
Nodes (9): EnergirScraper, component(), component(), component(), _long(), _month(), _month_end(), _quarter_end() (+1 more)

### Community 42 - "build_archetype_costs"
Cohesion: 0.08
Nodes (17): archetype_costs_problems(), build_archetype_costs(), config_problems(), _digest(), enbridge_heating_value(), _hour_ranges_problem(), hourly_fingerprint(), method_text() (+9 more)

### Community 44 - "resource_monitor.py"
Cohesion: 0.07
Nodes (18): api_get(), _available_memory(), _cpu_counters(), Decision, _FileTime, Gate, no(), _kernel32() (+10 more)

### Community 45 - ".fetch_page"
Cohesion: 0.04
Nodes (9): GrandForksScraper, _extract_pages(), extract_brochure_columns(), MedicineHatScraper, NakaPowerScraper, NelsonHydroScraper, NewWestminsterScraper, PentictonScraper (+1 more)

### Community 46 - "build_demand_records"
Cohesion: 0.08
Nodes (36): _add_footnote_credits(), _allowance_applies(), _alternatives(), build_demand_records(), class_loss_factors(), _class_title(), Classification, classify_classification() (+28 more)

### Community 47 - ".parse_pages"
Cohesion: 0.16
Nodes (3): LibertyGasNBScraper, comp(), _month_end()

### Community 48 - "extract_effective_date"
Cohesion: 0.10
Nodes (6): schedule(), schedule(), add(), section(), SaskPowerScraper, extract_effective_date()

### Community 49 - "naka_power.py"
Cohesion: 0.12
Nodes (15): _base_components(), _between(), _communities(), find_rate_update_url(), find_schedule(), _iso(), parse_rate_update(), parse_schedule() (+7 more)

### Community 50 - "hashlib"
Cohesion: 0.09
Nodes (19): api_url(), origin_repository(), parse_remote(), repository_or_none(), RepositoryError, resolve_repository(), server_url(), _user_agent() (+11 more)

### Community 51 - "lethbridge.py"
Cohesion: 0.10
Nodes (14): _amount(), _component(), find_link(), _flat(), _iso(), LethbridgeScraper, parse_bylaw(), parse_price() (+6 more)

### Community 52 - "spark-gap.js"
Cohesion: 0.27
Nodes (18): chart(), copText(), customer(), detailsFor(), el(), lines(), link(), load() (+10 more)

### Community 53 - "DocumentPage"
Cohesion: 0.12
Nodes (5): extract_handbook_pages(), FortisBCElectricScraper, NewfoundlandPowerScraper, add(), DocumentPage

### Community 55 - "red_deer.py"
Cohesion: 0.15
Nodes (10): build_records(), _flat(), _iso(), parse_delivery_page(), parse_rolr_page(), parse_schedule_a(), parse_schedule_d(), _quarter() (+2 more)

### Community 56 - "render"
Cohesion: 0.21
Nodes (28): buildMarketChooser(), buildModelChooser(), buildRegulatedChooser(), buildTariffChooser(), byId(), clearChart(), compare(), defaultLevel() (+20 more)

### Community 57 - "archetypes.js"
Cohesion: 0.23
Nodes (26): badge(), cell(), chart(), el(), electricCents(), fillFilters(), filtered(), formatDate() (+18 more)

### Community 58 - "io"
Cohesion: 0.14
Nodes (10): extract_pdf_tables(), read_csv_rows(), serialize_hoep(), build(), cents(), check_no_loss(), _csv(), load_supplement() (+2 more)

### Community 59 - "json"
Cohesion: 0.06
Nodes (31): format_summary(), load_config(), load_json(), load_market_documents(), main(), write_archetype_costs(), input_checks(), _brief() (+23 more)

### Community 60 - "archetype_costs.py"
Cohesion: 0.09
Nodes (20): _band(), _brief(), _check_demand_wording(), _days(), _effective(), enmax_class(), _Fail, _fuel_out() (+12 more)

### Community 61 - "main"
Cohesion: 0.12
Nodes (15): fingerprint(), generation_receipt(), input_fingerprints(), _json(), main(), _model_view(), _normalize(), observe_previous() (+7 more)

### Community 62 - "grand_forks.py"
Cohesion: 0.14
Nodes (9): amendment_effective(), amendment_pattern(), _iso(), newest_document_url(), newest_media_url(), parse_schedule(), comp(), _prices() (+1 more)

### Community 63 - "ReportSource"
Cohesion: 0.17
Nodes (7): SiteApiSource, _best_versions(), _cache_folder(), load_hoep_averages(), parse_listing(), ReportSource, _yearly_files()

### Community 64 - "across-canada.js"
Cohesion: 0.53
Nodes (8): context(), el(), load(), render(), renderChart(), row(), rowData(), subsidyNote()

### Community 65 - ".__init__"
Cohesion: 0.07
Nodes (3): EPCOREnergyAlbertaScraper, EPCORGasScraper, SaintJohnEnergyScraper

### Community 66 - "model_monitoring_issue.js"
Cohesion: 0.18
Nodes (12): collectContext(), freshnessRegion(), fs, managedRegion(), path, reportWorkflow(), runPython(), { spawnSync } (+4 more)

### Community 67 - "_actual_rates"
Cohesion: 0.17
Nodes (10): _actual_rates(), _cell(), _clean(), _month_columns(), parse_ga_deferral(), parse_ga_kwh(), parse_ga_mwh(), parse_ga_recovery() (+2 more)

### Community 69 - "graphify_hook.py"
Cohesion: 0.07
Nodes (38): build(), callflow_sections(), changed_in_head(), check_no_local_paths(), commit_outputs(), community_labels(), digest(), directory_rules() (+30 more)

### Community 70 - "fetch_heating_oil.py"
Cohesion: 0.18
Nodes (8): download(), empty_document(), main(), merge(), parse(), refresh(), RevisionError, write()

### Community 74 - "oeb_tariff.py"
Cohesion: 0.08
Nodes (20): _approved_copies(), _condition(), _cover_case_number(), _iso(), _kind(), LossFactor, _new_charge(), parse_tariff_pages() (+12 more)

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
Nodes (9): _mb_assign_blocks(), _mb_assign_demand_blocks(), _mb_component(), _mb_effective(), _mb_lines(), _mb_number(), _mb_pairs(), _mb_section() (+1 more)

### Community 88 - "argparse"
Cohesion: 0.07
Nodes (20): diff_runs(), get_snapshots_for_run(), main(), print_diff_report(), build_revisions(), export_all(), export_archetype_costs(), export_rate_history_revisions() (+12 more)

### Community 89 - "run_scrape.py"
Cohesion: 0.05
Nodes (25): derive_provenance(), utc_now(), append_step_summary(), canonical_snapshot(), emit_github_notice(), format_github_notice(), format_summary_markdown(), init_db() (+17 more)

### Community 90 - "new_westminster.py"
Cohesion: 0.13
Nodes (12): _body(), find_bylaw_url(), _iso(), _one(), parse_schedule(), add(), comp(), rider_components() (+4 more)

### Community 91 - "model_monitoring.py"
Cohesion: 0.14
Nodes (12): _evidence(), freshness_report(), _held_until_monthly_price(), _monthly_occurrences(), _monthly_price_check(), next_scheduled(), _report_run(), scheduled_due() (+4 more)

### Community 92 - "rate_history.py"
Cohesion: 0.26
Nodes (6): _check_list(), _component_matches(), _full(), line_components(), record_selected(), series_problems()

### Community 94 - "maritime_electric.py"
Cohesion: 0.17
Nodes (6): _expect_amounts(), MaritimeElectricScraper, component(), record(), _require(), _section()

### Community 97 - "parse_manual"
Cohesion: 0.22
Nodes (3): parse_manual(), record(), SummersideElectricScraper

### Community 100 - "OntarioLDCScraper"
Cohesion: 0.09
Nodes (4): oeb_distributor_for_registry(), OntarioLDCScraper, energy(), _slug()

### Community 107 - "model_cost_quarterly"
Cohesion: 0.25
Nodes (5): manual_update_reviews(), model_cost_quarterly(), _quarter(), _quarter_end(), validate_history()

### Community 111 - "generate_market_pricing.py"
Cohesion: 0.10
Nodes (33): build_document(), build_surface(), _cell_number(), check_complete(), check_ga_units(), check_hoep_unit(), check_years(), coverage() (+25 more)

### Community 113 - "medicine_hat.py"
Cohesion: 0.23
Nodes (8): _blocks(), find_brochure_url(), _flat(), _iso(), parse_energy_page(), parse_rates(), _prices(), _tables()

## Knowledge Gaps
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TariffRecord` connect `TariffRecord` to `BaseScraper`, `HeritageGasScraper`, `enmax_power.py`, `validation.py`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `ontario_ldc.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `build_alberta_market.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `re`, `YukonEnergyScraper`, `._try_live_scrape`, `EnergirScraper`, `.fetch_page`, `build_demand_records`, `.parse_pages`, `extract_effective_date`, `naka_power.py`, `lethbridge.py`, `DocumentPage`, `SaskEnergyScraper`, `red_deer.py`, `grand_forks.py`, `.__init__`, `QulliqScraper`, `ATCOElectricScraper`, `ManitobaHydroScraper`, `ENMAXPowerScraper`, `FortisAlbertaScraper`, `ENMAXEnergyScraper`, `DirectEnergyRegulatedScraper`, `ManitobaHydroScraper`, `run_scrape.py`, `new_westminster.py`, `_pair_records`, `maritime_electric.py`, `parse_manual`, `.scrape`, `OntarioLDCScraper`, `medicine_hat.py`?**
  _High betweenness centrality (0.164) - this node is a cross-community bridge._
- **Are the 78 inferred relationships involving `TariffRecord` (e.g. with `canonical_snapshot()` and `main()`) actually correct?**
  _`TariffRecord` has 78 INFERRED edges - model-reasoned connections that need verification._
- **Should `BaseScraper` be split into smaller, more focused modules?**
  _Cohesion score 0.05858585858585859 - nodes in this community are weakly interconnected._
- **Why does `RateComponent` connect `NovaScotiaPowerScraper` to `BaseScraper`, `HeritageGasScraper`, `enmax_power.py`, `validation.py`, `epcor_energy_alberta.py`, `ontario_ldc.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `build_alberta_market.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `re`, `YukonEnergyScraper`, `._try_live_scrape`, `TariffRecord`, `EnergirScraper`, `build_demand_records`, `.parse_pages`, `extract_effective_date`, `naka_power.py`, `lethbridge.py`, `DocumentPage`, `SaskEnergyScraper`, `red_deer.py`, `grand_forks.py`, `.__init__`, `QulliqScraper`, `ATCOElectricScraper`, `ManitobaHydroScraper`, `ENMAXPowerScraper`, `FortisAlbertaScraper`, `ENMAXEnergyScraper`, `DirectEnergyRegulatedScraper`, `ManitobaHydroScraper`, `new_westminster.py`, `maritime_electric.py`, `parse_manual`, `OntarioLDCScraper`, `medicine_hat.py`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `RateComponent` (e.g. with `AESOScraper` and `ATCOElectricScraper`) actually correct?**
  _`RateComponent` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `enmax_power.py` be split into smaller, more focused modules?**
  _Cohesion score 0.09803921568627451 - nodes in this community are weakly interconnected._
- **Why does `DocumentPage` connect `DocumentPage` to `BaseScraper`, `enmax_power.py`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `re`, `YukonEnergyScraper`, `._try_live_scrape`, `TariffRecord`, `extract_tariff_pages`, `.fetch_page`, `build_demand_records`, `extract_effective_date`, `naka_power.py`, `lethbridge.py`, `red_deer.py`, `grand_forks.py`, `.__init__`, `ATCOElectricScraper`, `ManitobaHydroScraper`, `oeb_tariff.py`, `FortisAlbertaScraper`, `ENMAXEnergyScraper`, `new_westminster.py`, `maritime_electric.py`, `parse_manual`, `medicine_hat.py`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._