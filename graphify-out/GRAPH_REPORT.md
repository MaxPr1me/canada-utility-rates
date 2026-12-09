# Graph Report - canada-utility-costs  (2026-12-09)

## Corpus Check
- 100 files · ~418,121 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .css 6, (none) 4)

## Summary
- 3787 nodes · 11287 edges · 101 communities (80 shown, 21 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 382 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2aa603f2`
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
- nelson_hydro.py
- phrase
- export_packages.py
- i18n.js
- preserve_ieso_reports.py
- check_db_history.py
- priceChart
- coverage_gate.py
- SiteApiSource
- _prepare
- TariffRecord
- market_pricing.py
- math
- _energy_tier_scale
- EnergirScraper
- Store
- status
- resource_monitor.py
- .fetch_page
- build_demand_records
- .parse_pages
- _load_generator
- naka_power.py
- hashlib
- lethbridge.py
- spark-gap.js
- SaskEnergyScraper
- re
- render
- archetypes.js
- io
- representative_models.py
- archetype_costs.py
- model_monitoring.py
- grand_forks.py
- _after_subsidy_record
- across-canada.js
- .__init__
- model_monitoring_issue.js
- json
- QulliqScraper
- graphify_hook.py
- fetch_heating_oil.py
- FortisAlbertaScraper
- oeb_tariff.py
- spark_gap.py
- Any
- market_quarterly.py
- ManitobaHydroScraper
- run_scrape.py
- new_westminster.py
- rate_history.py
- apply_usage_bounds
- maritime_electric.py
- OntarioLDCScraper
- parse_bylaw
- generate_market_pricing.py
- _strings
- parse_html
- class_loss_factors
- extract_tariff_pages

## God Nodes (most connected - your core abstractions)
1. `TariffRecord` - 425 edges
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

## Communities (101 total, 21 thin omitted)

### Community 0 - "BaseScraper"
Cohesion: 0.04
Nodes (29): BaseScraper, _flat(), _grid(), _soup_text(), SaskPowerScraper, find_manual_url(), ChangeAlert, _classify_severity() (+21 more)

### Community 1 - "HeritageGasScraper"
Cohesion: 0.19
Nodes (4): _gcrr_end(), HeritageGasScraper, comp(), _month_end()

### Community 2 - "enmax_power.py"
Cohesion: 0.10
Nodes (33): _build_record(), _cells(), _class_pages(), _class_values(), _ClassSpec, _component(), _date(), extract_schedule_pages() (+25 more)

### Community 3 - "app.js"
Cohesion: 0.05
Nodes (124): addToComparison(), announceCopy(), applyBranding(), applyMarketSchema(), applySiteConfig(), binRangeText(), buildMarketCallout(), buildSourceLookup() (+116 more)

### Community 4 - "rate-history.js"
Cohesion: 0.07
Nodes (55): applyRoute(), attachRevisions(), buildIndex(), buildLines(), buildSeries(), chargeName(), checkEvents(), checkKind() (+47 more)

### Community 5 - "build_ontario_market.py"
Cohesion: 0.07
Nodes (44): assemble(), build(), Build, build_bins(), add(), _cents(), _check_hoep_days(), choose_window() (+36 more)

### Community 6 - "validation.py"
Cohesion: 0.33
Nodes (3): _validate_charge_value(), validate_tariff(), ValidationResult

### Community 7 - "archive_ontario_price.py"
Cohesion: 0.08
Nodes (41): ApiResult, apply_lfda(), _by_month(), _check_days(), _check_hours(), _days(), describe_month(), download_reports() (+33 more)

### Community 8 - "epcor_energy_alberta.py"
Cohesion: 0.06
Nodes (34): DirectEnergyRegulatedScraper, parse_ders_page(), parse_sources(), _next_data_strings(), parse_enmax_page(), parse_rate_schedule(), parse_schedule_charges(), parse_sources() (+26 more)

### Community 9 - "NovaScotiaPowerScraper"
Cohesion: 0.04
Nodes (10): NewfoundlandPowerScraper, add(), NovaScotiaPowerScraper, tiers(), demand_component(), transformer_credit(), amounts(), numeric_line() (+2 more)

### Community 10 - "ontario_ldc.py"
Cohesion: 0.07
Nodes (26): _cents(), clear_oeb_cache(), _connection_optional(), _criteria_text(), _is_conditional_credit(), _is_regulatory_rider(), _kwh_threshold(), _norm_class_name() (+18 more)

### Community 11 - "epcor_distribution.py"
Cohesion: 0.09
Nodes (33): _billing_demand(), _build_record(), _Cell, _check_eligibility(), _ClassSpec, _decimal(), discover_editions(), Edition (+25 more)

### Community 12 - "isNum"
Cohesion: 0.10
Nodes (57): addDays(), andList(), barTitle(), baseline(), changeCell(), changeText(), chartSvg(), clean() (+49 more)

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
Cohesion: 0.15
Nodes (18): _billing_demand_rules(), _Cell, _Column, discover_documents(), _flat(), _footer_date(), _html_fragments(), _iso() (+10 more)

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

### Community 21 - "fortisbc_electric.py"
Cohesion: 0.13
Nodes (35): _adopted_customer_charge(), _cents_to_dollars(), _component(), _customer_charge_component(), extract_schedule_pages(), _flatten(), FortisBCElectricScraper, _page_source() (+27 more)

### Community 22 - "build_alberta_market.py"
Cohesion: 0.08
Nodes (27): AESOVerificationError, metadata_document(), parse_metadata(), parse_pool_price_csv(), report_csv_url(), _today(), verify_recent_prices(), build() (+19 more)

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
Cohesion: 0.06
Nodes (22): _after_subsidy_level(), apply_tax_lines(), _band_limits(), _benchmark(), _build_model(), cheapest_elective_rows(), closest_to_median(), crosswalk_rule_levels() (+14 more)

### Community 27 - "nelson_hydro.py"
Cohesion: 0.17
Nodes (7): _iso(), NelsonHydroScraper, parse_rates(), comp(), parse_rates_page(), _schedule(), _schedule_years()

### Community 28 - "phrase"
Cohesion: 0.16
Nodes (25): chartSpecFor(), classLabel(), colon(), compareColour(), compareViews(), describeChange(), eventsBlock(), fold() (+17 more)

### Community 29 - "export_packages.py"
Cohesion: 0.07
Nodes (31): build_files(), entry(), build_package(), check_generation(), component_rows(), content_digest(), correction_documents(), _csv() (+23 more)

### Community 30 - "i18n.js"
Cohesion: 0.17
Nodes (15): addFrench(), applyStatic(), dayNumber(), fill(), formatDay(), formatMonth(), frenchSpacing(), lookup() (+7 more)

### Community 31 - "preserve_ieso_reports.py"
Cohesion: 0.12
Nodes (8): _atomic_write(), _descriptor(), main(), preserve(), RawReportSource, RawStore, _read_object(), _report_url()

### Community 32 - "check_db_history.py"
Cohesion: 0.14
Nodes (18): content_hash(), _blob(), _check_integrity(), _columns(), _connect_readonly(), _escape(), _file_sha256(), format_error() (+10 more)

### Community 33 - "priceChart"
Cohesion: 0.18
Nodes (18): addYears(), chartEvents(), chartWidth(), csvCell(), downloadCsv(), explainPrice(), headingNodes(), localToday() (+10 more)

### Community 34 - "coverage_gate.py"
Cohesion: 0.09
Nodes (22): active_utilities(), _day(), document_update_dates(), _escape(), evaluate(), format_report(), format_summary(), freshness_exemption() (+14 more)

### Community 36 - "_prepare"
Cohesion: 0.08
Nodes (19): _annual_band_groups(), _as_date(), _as_of(), component_exclusion(), _context(), find_tou_shares(), _fixed_variant_groups(), _is_percentage() (+11 more)

### Community 37 - "TariffRecord"
Cohesion: 0.03
Nodes (24): RateComponent, TariffRecord, AESOScraper, BCHydroScraper, schedule(), schedule(), value(), add() (+16 more)

### Community 38 - "market_pricing.py"
Cohesion: 0.15
Nodes (11): _as_date(), get_market_tariff_metadata(), get_monthly_average(), get_monthly_series(), get_observed_bin(), historical_market_price(), load_ontario_market_pricing(), load_shape_price() (+3 more)

### Community 39 - "math"
Cohesion: 0.07
Nodes (23): clock_labels(), _aeso_bin_moment(), archetype_fingerprint(), ArchetypeDataError, ArchetypeSet, _calendar(), key(), _easter() (+15 more)

### Community 40 - "_energy_tier_scale"
Cohesion: 0.18
Nodes (6): _block_windows(), _demand_tier_factor(), _demand_windows(), _energy_tier_scale(), _period_and_tier_checks(), _tier_windows()

### Community 41 - "EnergirScraper"
Cohesion: 0.13
Nodes (9): EnergirScraper, component(), component(), component(), _long(), _month(), _month_end(), _quarter_end() (+1 more)

### Community 42 - "Store"
Cohesion: 0.17
Nodes (3): Store, wait_for_admission(), check()

### Community 43 - "status"
Cohesion: 0.13
Nodes (12): existing_hook(), hook_bytes(), hook_command(), install(), is_owned(), main(), make_executable(), Repo (+4 more)

### Community 44 - "resource_monitor.py"
Cohesion: 0.11
Nodes (14): _available_memory(), _cpu_counters(), Decision, _FileTime, Gate, no(), _kernel32(), main() (+6 more)

### Community 45 - ".fetch_page"
Cohesion: 0.06
Nodes (7): describe_response(), blank_overlap_indexes(), extract_handbook_pages(), ENMAXEnergyScraper, find_bylaw_url(), PentictonScraper, SummersideElectricScraper

### Community 46 - "build_demand_records"
Cohesion: 0.12
Nodes (20): build_demand_records(), _class_title(), Classification, classify_classification(), _cls_title(), connection_printed(), _demand_bounds(), exclusion_reason() (+12 more)

### Community 47 - ".parse_pages"
Cohesion: 0.18
Nodes (3): LibertyGasNBScraper, comp(), _month_end()

### Community 49 - "naka_power.py"
Cohesion: 0.10
Nodes (16): _base_components(), _between(), _communities(), find_rate_update_url(), find_schedule(), _iso(), NakaPowerScraper, parse_rate_update() (+8 more)

### Community 50 - "hashlib"
Cohesion: 0.10
Nodes (17): api_url(), origin_repository(), parse_remote(), repository_or_none(), RepositoryError, resolve_repository(), server_url(), _user_agent() (+9 more)

### Community 51 - "lethbridge.py"
Cohesion: 0.10
Nodes (14): _amount(), _component(), find_link(), _flat(), _iso(), LethbridgeScraper, parse_bylaw(), parse_price() (+6 more)

### Community 52 - "spark-gap.js"
Cohesion: 0.21
Nodes (28): chart(), copText(), customer(), customerName(), dataItems(), dataNode(), detailsFor(), el() (+20 more)

### Community 55 - "re"
Cohesion: 0.04
Nodes (37): group_schedules(), _heading(), _cents_triplet(), _pair(), parse_appendix(), comp(), build_records(), _flat() (+29 more)

### Community 56 - "render"
Cohesion: 0.16
Nodes (41): buildMarketChooser(), buildModelChooser(), buildRegulatedChooser(), buildTariffChooser(), button(), byId(), chooseModel(), clearChart() (+33 more)

### Community 57 - "archetypes.js"
Cohesion: 0.17
Nodes (37): badge(), buildingName(), cell(), chart(), chartLabel(), codeLabel(), compose(), dataElement() (+29 more)

### Community 58 - "io"
Cohesion: 0.15
Nodes (10): extract_pdf_tables(), read_csv_rows(), serialize_hoep(), build(), cents(), check_no_loss(), _csv(), load_supplement() (+2 more)

### Community 59 - "representative_models.py"
Cohesion: 0.05
Nodes (39): _archetype_context(), _archetype_set(), _archetype_summary(), _brief(), _bucket_stats(), build_models(), compose_pairs(), coverage_report() (+31 more)

### Community 60 - "archetype_costs.py"
Cohesion: 0.06
Nodes (32): archetype_costs_problems(), _band(), _brief(), build_archetype_costs(), _check_demand_wording(), config_problems(), _digest(), _effective() (+24 more)

### Community 61 - "model_monitoring.py"
Cohesion: 0.06
Nodes (45): _break_reasons(), _check_benchmark(), compare_models(), _cost_change(), _evidence(), _example_customer(), fingerprint(), freshness_report() (+37 more)

### Community 62 - "grand_forks.py"
Cohesion: 0.11
Nodes (10): amendment_effective(), amendment_pattern(), GrandForksScraper, _iso(), newest_document_url(), newest_media_url(), parse_schedule(), comp() (+2 more)

### Community 63 - "_after_subsidy_record"
Cohesion: 0.09
Nodes (13): _after_subsidy_record(), block_period_entry(), _bounds_text(), _compiled(), _dates_text(), _fullmatch(), _note_sentences(), percentage_entries_for() (+5 more)

### Community 64 - "across-canada.js"
Cohesion: 0.33
Nodes (15): context(), dataEl(), dataItems(), dataNode(), el(), fill(), joinWith(), load() (+7 more)

### Community 66 - "model_monitoring_issue.js"
Cohesion: 0.18
Nodes (12): collectContext(), freshnessRegion(), fs, managedRegion(), path, reportWorkflow(), runPython(), { spawnSync } (+4 more)

### Community 67 - "json"
Cohesion: 0.10
Nodes (21): load_config(), load_json(), main(), write_archetype_costs(), export_representative_models(), start_model_receipt(), input_checks(), load_block_periods() (+13 more)

### Community 69 - "graphify_hook.py"
Cohesion: 0.09
Nodes (26): build(), callflow_sections(), changed_in_head(), check_no_local_paths(), commit_outputs(), community_labels(), digest(), directory_rules() (+18 more)

### Community 70 - "fetch_heating_oil.py"
Cohesion: 0.15
Nodes (9): api_get(), download(), empty_document(), main(), merge(), parse(), refresh(), RevisionError (+1 more)

### Community 74 - "oeb_tariff.py"
Cohesion: 0.06
Nodes (34): _add_footnote_credits(), _allowance_applies(), _alternatives(), _approved_copies(), _component(), _condition(), _connection_pair(), _connection_part() (+26 more)

### Community 76 - "spark_gap.py"
Cohesion: 0.06
Nodes (43): _loss_factor_summary(), _band(), _brief_utility(), build_spark_gap(), _cents_per_kwh(), _choices(), compare(), config_problems() (+35 more)

### Community 82 - "Any"
Cohesion: 0.09
Nodes (20): _block_period_problem(), block_periods_config(), bucket_of(), _clean(), fixed_charge_variant_rules(), months_from_text(), _percentage_entry_problem(), percentage_riders_config() (+12 more)

### Community 84 - "market_quarterly.py"
Cohesion: 0.15
Nodes (10): build_document(), complete_quarters(), hour_weighted_mean(), _month(), _number(), quarter_months(), quarter_of(), QuarterlyError (+2 more)

### Community 86 - "ManitobaHydroScraper"
Cohesion: 0.08
Nodes (12): ManitobaHydroScraper, _mb_assign_blocks(), _mb_assign_demand_blocks(), _mb_component(), _mb_effective(), _mb_flat(), _mb_lines(), _mb_number() (+4 more)

### Community 89 - "run_scrape.py"
Cohesion: 0.03
Nodes (43): diff_runs(), get_snapshots_for_run(), main(), print_diff_report(), build_revisions(), derive_provenance(), export_all(), export_archetype_costs() (+35 more)

### Community 90 - "new_westminster.py"
Cohesion: 0.15
Nodes (10): _body(), find_bylaw_url(), _iso(), NewWestminsterScraper, _one(), parse_schedule(), add(), comp() (+2 more)

### Community 92 - "rate_history.py"
Cohesion: 0.26
Nodes (6): _check_list(), _component_matches(), _full(), line_components(), record_selected(), series_problems()

### Community 93 - "apply_usage_bounds"
Cohesion: 0.22
Nodes (5): apply_usage_bounds(), bands_for_demand(), _kw(), record_covers_level(), resolve_size_band()

### Community 94 - "maritime_electric.py"
Cohesion: 0.08
Nodes (12): _amounts(), _expect_amounts(), _extract_pages(), MaritimeElectricScraper, component(), record(), _parse_date(), _require() (+4 more)

### Community 100 - "OntarioLDCScraper"
Cohesion: 0.09
Nodes (5): clean_zone(), OntarioLDCScraper, energy(), make_vol_delivery(), _slug()

### Community 108 - "parse_bylaw"
Cohesion: 0.16
Nodes (6): _Class, find_bylaw_url(), _iso(), parse_bylaw(), schedule_a_effective(), SummerlandScraper

### Community 111 - "generate_market_pricing.py"
Cohesion: 0.06
Nodes (50): _actual_rates(), _best_versions(), build_document(), build_surface(), _cache_folder(), _cell(), _cell_number(), check_complete() (+42 more)

### Community 113 - "parse_html"
Cohesion: 0.15
Nodes (11): _days(), _blocks(), extract_brochure_columns(), find_brochure_url(), _flat(), _iso(), MedicineHatScraper, parse_energy_page() (+3 more)

### Community 116 - "class_loss_factors"
Cohesion: 0.40
Nodes (4): _energy_loss_factors(), class_loss_factors(), LossFactor, add_loss()

## Knowledge Gaps
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TariffRecord` connect `TariffRecord` to `BaseScraper`, `HeritageGasScraper`, `enmax_power.py`, `validation.py`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `ontario_ldc.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `build_alberta_market.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `nelson_hydro.py`, `EnergirScraper`, `.fetch_page`, `build_demand_records`, `.parse_pages`, `naka_power.py`, `lethbridge.py`, `SaskEnergyScraper`, `re`, `grand_forks.py`, `.__init__`, `QulliqScraper`, `FortisAlbertaScraper`, `oeb_tariff.py`, `ManitobaHydroScraper`, `run_scrape.py`, `new_westminster.py`, `maritime_electric.py`, `OntarioLDCScraper`, `parse_bylaw`, `parse_html`?**
  _High betweenness centrality (0.147) - this node is a cross-community bridge._
- **Are the 78 inferred relationships involving `TariffRecord` (e.g. with `canonical_snapshot()` and `main()`) actually correct?**
  _`TariffRecord` has 78 INFERRED edges - model-reasoned connections that need verification._
- **Should `BaseScraper` be split into smaller, more focused modules?**
  _Cohesion score 0.0399332707746846 - nodes in this community are weakly interconnected._
- **Why does `RateComponent` connect `TariffRecord` to `BaseScraper`, `HeritageGasScraper`, `enmax_power.py`, `validation.py`, `epcor_energy_alberta.py`, `NovaScotiaPowerScraper`, `ontario_ldc.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `CentraGasScraper`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `build_alberta_market.py`, `nl_hydro.py`, `FortisBCEnergyScraper`, `NBPowerScraper`, `nelson_hydro.py`, `EnergirScraper`, `.fetch_page`, `build_demand_records`, `.parse_pages`, `naka_power.py`, `lethbridge.py`, `SaskEnergyScraper`, `re`, `grand_forks.py`, `.__init__`, `QulliqScraper`, `FortisAlbertaScraper`, `oeb_tariff.py`, `ManitobaHydroScraper`, `new_westminster.py`, `maritime_electric.py`, `OntarioLDCScraper`, `parse_bylaw`, `parse_html`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `RateComponent` (e.g. with `AESOScraper` and `ATCOElectricScraper`) actually correct?**
  _`RateComponent` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Should `enmax_power.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10459183673469388 - nodes in this community are weakly interconnected._
- **Why does `DocumentPage` connect `NovaScotiaPowerScraper` to `BaseScraper`, `enmax_power.py`, `epcor_energy_alberta.py`, `epcor_distribution.py`, `ntpc.py`, `EnbridgeGasScraper`, `re`, `ATCOGasScraper`, `EPCOROntarioGasScraper`, `fortisalberta.py`, `fortisbc_electric.py`, `nl_hydro.py`, `nelson_hydro.py`, `TariffRecord`, `.fetch_page`, `naka_power.py`, `lethbridge.py`, `re`, `grand_forks.py`, `.__init__`, `oeb_tariff.py`, `ManitobaHydroScraper`, `new_westminster.py`, `maritime_electric.py`, `parse_bylaw`, `parse_html`, `extract_tariff_pages`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._