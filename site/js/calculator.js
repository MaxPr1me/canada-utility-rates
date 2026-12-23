// Monthly Cost Calculator tab (owner decisions 182-184, 2026-12-11).
//
// Reuses window.CanadaUtilityCalcEngine (verified bit-for-bit against pipeline/representative_models.py) and
// data/calculator_config.json (loaded lazily on first open). Before pricing any user input on a tariff, runs
// that tariff's Python golden self-check and fails closed on mismatch.
//
// Privacy (brief section 10): inputs live in browser memory only. Never written to localStorage, sessionStorage,
// indexedDB, cookies, URL query/hash, or network requests, and never logged. Clear inputs erases all state.
(function () {
    "use strict";

    const I18N = window.CUC_I18N;
    const t = I18N.t;
    const tp = I18N.tp;
    const CONFIG_URL = "data/calculator_config.json";

    const PROVINCE_NAMES = {
        BC: t("British Columbia"), AB: t("Alberta"), SK: t("Saskatchewan"), MB: t("Manitoba"),
        ON: t("Ontario"), QC: t("Quebec"), NB: t("New Brunswick"), NS: t("Nova Scotia"),
        PE: t("Prince Edward Island"), NL: t("Newfoundland & Labrador"),
        YT: t("Yukon"), NT: t("Northwest Territories"), NU: t("Nunavut"),
    };

    const FUEL_LABELS = { electricity: t("Electricity"), gas: t("Natural gas") };
    const CLASS_LABELS = {
        residential: t("Residential"), commercial: t("Commercial"), industrial: t("Industrial"),
        institutional: t("Institutional"), agricultural: t("Agricultural"), general: t("General"), other: t("Other"),
    };
    const STRUCTURE_LABELS = {
        flat: t("Flat"), tiered: t("Tiered"), tou: t("Time-of-use"),
        demand: t("Demand"), mixed: t("Mixed"), seasonal: t("Seasonal"),
    };
    const BUCKET_LABELS = {
        fixed: t("Fixed charge"),
        energy: t("Energy"),
        distribution_volumetric: t("Distribution (volumetric)"),
        demand: t("Demand"),
        transmission: t("Transmission"),
        regulatory: t("Regulatory"),
        riders: t("Riders & adjustments"),
        carbon: t("Carbon charge"),
        other: t("Other charge"),
    };
    const TOU_PERIOD_LABELS = {
        "off-peak": t("Off-peak"),
        "mid-peak": t("Mid-peak"),
        "on-peak": t("On-peak"),
        "overnight": t("Overnight"),
        "ultra-low": t("Ultra-low overnight"),
        "ultra-low overnight": t("Ultra-low overnight"),
        "ultra-low-overnight": t("Ultra-low overnight"),
        "weekend off-peak": t("Weekend off-peak"),
        "critical peak": t("Critical peak"),
        "critical-peak": t("Critical peak"),
    };
    const EXCLUSION_LABELS = {
        expired: t("Rate ended before the calculation date"),
        future: t("Rate not yet in effect"),
        conditional: t("Conditional charge (applies only in specific circumstances)"),
        optional: t("Optional service charge"),
        alternative: t("Alternative rate option not selected"),
        variant_not_selected: t("Other service option not selected"),
        market_pending: t("Variable market energy (no fixed published price)"),
        market_indexed_non_energy: t("Variable market-indexed charge"),
        percentage_base_not_computable: t("Percentage adjustment not applied in model"),
        percentage_excluded: t("Percentage adjustment excluded by tariff review"),
        percentage_subsidy: t("Automatic territorial subsidy (shown separately)"),
        percentage_unreviewed: t("Unreviewed percentage charge"),
        unsupported_unit: t("Charge unit not supported by the engine"),
        no_value: t("No numeric rate value published"),
        not_a_rate: t("Informational line, not a billable rate"),
    };

    let configPromise = null;
    let configDoc = null;
    let liveTariffs = [];
    let liveById = new Map();
    let initialized = false;
    let pendingTariffId = null;
    let activeWorker = null;

    // Memory-only calculator state (cleared completely on Clear inputs).
    let state = {
        inputMode: "manual", // "manual" | "interval"
        province: "",
        fuel: "",
        utility: "",
        tariffId: "",
        includeRolr: false,
        energy: "",
        touKwh: {},
        kw: "",
        pf: "",
        days: "",
        variantLevel: "",
        optOntTou: false,
        optPf: false,
        optDays: false,
        // Interval-upload state (memory-only; never persisted or uploaded)
        fileFormat: "green_button",
        selectedFile: null,
        scenarioMode: "P",
        scenarioYear: "",
        epYear: "2026",
        epDst: true,
        epNoOnsiteGen: false,
        optCoarserPeak: false,
        gbStreamId: "",
        gbCandidates: null,
        gbDeclaredUnit: "",
        gbNeedsUnitDecl: false,
        epColIndex: "",
        epColumns: null,
        epSegIndex: "",
        epSegments: null,
        lastResult: null,
    };

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    function money(value) {
        if (typeof value !== "number" || !Number.isFinite(value)) return "\u2014";
        return I18N.numberFormat({ style: "currency", currency: "CAD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
    }

    function formatNum(value, maxDecimals) {
        if (typeof value !== "number" || !Number.isFinite(value)) return "\u2014";
        return I18N.numberFormat({ maximumFractionDigits: maxDecimals == null ? 4 : maxDecimals }).format(value);
    }

    function labelCode(table, code) {
        return table[code] || String(code || "");
    }

    function touLabel(period) {
        return TOU_PERIOD_LABELS[String(period || "").toLowerCase()] || String(period || "");
    }

    function engineText(val) {
        const ENG = window.CanadaUtilityCalcEngine;
        const en = val == null ? "" : String(val);
        const fr = ENG && ENG.frenchOf ? ENG.frenchOf(val) : null;
        return I18N.dataText({ text: en, text_fr: fr }, "text");
    }

    function engineNode(tag, className, val) {
        const picked = engineText(val);
        const node = el(tag, className, picked.text);
        if (picked.source) I18N.markSource(node);
        return node;
    }

    // Same deduplication + live filter as app.js and representative_models.latest_live_records.
    function extractLatestLive(rawRates) {
        const latest = new Map();
        (rawRates || []).forEach(r => {
            if (!r || (r.utility_type !== "electricity" && r.utility_type !== "gas")) return;
            const key = `${r.utility_name || ""}|${r.name || ""}|${r.customer_class || ""}`;
            const prev = latest.get(key);
            if (!prev || (r.effective_date || "") > (prev.effective_date || "")) {
                latest.set(key, r);
            }
        });
        return Array.from(latest.values())
            .filter(r => r.provenance === "live")
            .sort((a, b) =>
                (a.province || "").localeCompare(b.province || "")
                || (a.utility_name || "").localeCompare(b.utility_name || "")
                || (a.name || "").localeCompare(b.name || ""));
    }

    function prepareRecord(rawRec, meta) {
        return Object.assign({}, rawRec, meta.bounds || {}, { interim: Boolean(meta.interim) });
    }

    // Build an Alberta wires + Rate of Last Resort composite record matching representative_models._pair_composite.
    function buildPairedRecord(wiresRec, wiresMeta, rolrRec, rolrMeta) {
        const wires = prepareRecord(wiresRec, wiresMeta);
        const retail = prepareRecord(rolrRec, rolrMeta);
        const components = []
            .concat((wires.components || []).map(c => Object.assign({}, c, { pair_part: "wires", source_url: c.source_url || wires.source_url })))
            .concat((retail.components || []).map(c => Object.assign({}, c, { pair_part: "retail", source_url: c.source_url || retail.source_url })));
        return Object.assign({}, wires, {
            id: `${wires.id}+${retail.id}`,
            utility_name: (wiresMeta.pair_rolr && wiresMeta.pair_rolr.unit_label) || `${wires.utility_name} + ${retail.utility_name}`,
            name: `${wires.name} + ${retail.name}`,
            tariff_code: `${wires.tariff_code || ""}+${retail.tariff_code || ""}`,
            components,
        });
    }

    // Golden self-check: before showing any user estimate on a tariff, confirm the browser engine reproduces
    // Python's golden result bit-for-bit on the same tariff and documents; fail closed on any disagreement.
    function verifyGolden(rawRec, meta, cfg) {
        const ENG = window.CanadaUtilityCalcEngine;
        if (!ENG || !meta || !meta.golden || !cfg || !cfg.documents) {
            return { ok: false, detail: t("Calculator configuration or pricing engine is unavailable.") };
        }
        const g = meta.golden;
        const docs = cfg.documents;
        const rec = prepareRecord(rawRec, meta);
        let usageLevels = docs.usage_levels;
        if (g.tou_shares) {
            usageLevels = Object.assign({}, usageLevels, {
                tou_shares: {
                    calculator_golden_tou: {
                        applies_to: {
                            province: rec.province,
                            fuel: rec.utility_type,
                            structure: [g.structure],
                            sectors: [g.sector],
                        },
                        shares: g.tou_shares,
                    },
                },
            });
        }
        const res = ENG.recordMonthlyCost(rec, g.kwh, g.kw, {
            sector: g.sector,
            structure: g.structure,
            usage_levels: usageLevels,
            as_of: cfg.as_of,
            block_periods: docs.block_periods,
            level: g.level,
            percentage_riders: docs.percentage_riders,
            subsidies: docs.subsidies,
        });
        if (!res || res.status !== g.status) {
            return { ok: false, detail: t("Engine status did not match the Python reference.") };
        }
        if (g.status === "ok") {
            if (ENG.floatHex(res.cost) !== g.cost_hex || ENG.floatHex(res.energy_charge_subtotal) !== g.energy_subtotal_hex) {
                return { ok: false, detail: t("Engine pre-tax total did not match the Python reference.") };
            }
            const tax = ENG.applyTaxes(
                docs.taxes, rec.province, rec.utility_type, g.sector,
                rec.utility_type === "gas" ? null : g.kwh, g.kw, cfg.as_of,
                res.cost, res.energy_charge_subtotal
            );
            if (!tax || tax.status !== "ok" || ENG.floatHex(tax.with_tax) !== g.with_tax_hex) {
                return { ok: false, detail: t("Engine after-tax total did not match the Python reference.") };
            }
        } else if ((res.reasons || []).length !== g.reason_count) {
            return { ok: false, detail: t("Engine non-computable reasons did not match the Python reference.") };
        }
        return { ok: true };
    }

    function parseStrictNumber(raw) {
        const s = String(raw == null ? "" : raw).trim().replace(",", ".");
        if (s === "") return { empty: true, value: null };
        if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s)) return { empty: false, invalid: true, value: null };
        const n = Number(s);
        if (!Number.isFinite(n)) return { empty: false, invalid: true, value: null };
        return { empty: false, invalid: false, value: n };
    }

    function getSelected() {
        if (!state.tariffId || !configDoc) return { rec: null, meta: null };
        const rec = liveById.get(String(state.tariffId)) || null;
        const meta = rec ? (configDoc.records || {})[String(rec.id)] || null : null;
        return { rec, meta };
    }

    function filteredTariffs() {
        return liveTariffs.filter(r => {
            if (state.province && r.province !== state.province) return false;
            if (state.fuel && r.utility_type !== state.fuel) return false;
            if (state.utility && r.utility_name !== state.utility) return false;
            return true;
        });
    }

    function terminateWorker() {
        if (activeWorker) {
            try { activeWorker.terminate(); } catch (_e) { /* ignore */ }
            activeWorker = null;
        }
    }

    function resetIntervalDisambiguation() {
        state.gbStreamId = "";
        state.gbCandidates = null;
        state.gbDeclaredUnit = "";
        state.gbNeedsUnitDecl = false;
        state.epColIndex = "";
        state.epColumns = null;
        state.epSegIndex = "";
        state.epSegments = null;
    }

    function resetInputsOnly() {
        terminateWorker();
        state.energy = "";
        state.touKwh = {};
        state.kw = "";
        state.pf = "";
        state.days = "";
        state.variantLevel = "";
        state.optOntTou = false;
        state.optPf = false;
        state.optDays = false;
        state.includeRolr = false;
        state.selectedFile = null;
        state.scenarioMode = "P";
        state.scenarioYear = "";
        state.epNoOnsiteGen = false;
        state.optCoarserPeak = false;
        resetIntervalDisambiguation();
        state.lastResult = null;
    }

    function renderErrorBox(container, title, lines, kind) {
        const box = el("div", "calc-notice " + (kind === "warn" ? "calc-notice-warn" : kind === "error" ? "calc-notice-error" : ""));
        box.setAttribute("role", kind === "error" ? "alert" : "status");
        box.append(el("strong", null, title));
        if (lines && lines.length) {
            const ul = el("ul");
            lines.forEach(item => {
                if (typeof item === "string") ul.append(el("li", null, item));
                else ul.append(engineNode("li", null, item));
            });
            box.append(ul);
        }
        container.replaceChildren(box);
    }

    function runCalculation(resultsBox) {
        const ENG = window.CanadaUtilityCalcEngine;
        const { rec, meta } = getSelected();
        if (!rec || !meta || !configDoc) {
            renderErrorBox(resultsBox, t("Select a tariff to calculate an estimate."), [], "info");
            return;
        }

        // Step 1: Golden self-check on the selected tariff (and paired RoLR tariff when opted in).
        const check = verifyGolden(rec, meta, configDoc);
        if (!check.ok) {
            renderErrorBox(
                resultsBox,
                t("Self-check failed: the browser pricing engine did not match the reference model for this tariff."),
                [check.detail],
                "error"
            );
            state.lastResult = null;
            return;
        }

        let targetRec = prepareRecord(rec, meta);
        let pairedInfo = null;
        if (state.includeRolr && meta.pair_rolr) {
            const rolrRec = liveById.get(String(meta.pair_rolr.retail_record_id));
            const rolrMeta = rolrRec ? (configDoc.records || {})[String(rolrRec.id)] : null;
            if (!rolrRec || !rolrMeta) {
                renderErrorBox(resultsBox, t("The paired Rate of Last Resort tariff is not available."), [], "error");
                return;
            }
            const rolrCheck = verifyGolden(rolrRec, rolrMeta, configDoc);
            if (!rolrCheck.ok) {
                renderErrorBox(
                    resultsBox,
                    t("Self-check failed: the browser pricing engine did not match the reference model for this tariff."),
                    [rolrCheck.detail],
                    "error"
                );
                state.lastResult = null;
                return;
            }
            targetRec = buildPairedRecord(rec, meta, rolrRec, rolrMeta);
            pairedInfo = meta.pair_rolr;
        }

        // Step 2: Validate manual inputs strictly — never apply any opt-in assumption unless checked (decision 184).
        const errors = [];
        const activeAssumptions = [];
        const docs = configDoc.documents;
        const isGas = rec.utility_type === "gas";
        const volumeUnit = meta.volume_unit || (isGas ? "m3" : "kwh");
        const hasTou = Array.isArray(meta.tou_periods) && meta.tou_periods.length > 0;

        let totalEnergy = null;
        let manualTouShares = null;

        if (hasTou && !(meta.ontario_tou_eligible && state.optOntTou)) {
            const perPeriod = {};
            let sum = 0;
            let anyMissing = false;
            meta.tou_periods.forEach(period => {
                const parsed = parseStrictNumber(state.touKwh[period]);
                if (parsed.empty) {
                    anyMissing = true;
                    errors.push(t("Enter monthly energy (kWh) for {period}.", { period: touLabel(period) }));
                } else if (parsed.invalid || parsed.value < 0) {
                    anyMissing = true;
                    errors.push(t("Monthly energy for {period} must be zero or greater.", { period: touLabel(period) }));
                } else {
                    perPeriod[period] = parsed.value;
                    sum += parsed.value;
                }
            });
            if (!anyMissing) {
                totalEnergy = sum;
                manualTouShares = {};
                if (sum === 0) {
                    const equal = 1 / meta.tou_periods.length;
                    meta.tou_periods.forEach(p => { manualTouShares[p] = equal; });
                } else {
                    meta.tou_periods.forEach(p => { manualTouShares[p] = perPeriod[p] / sum; });
                }
            }
        } else {
            const parsed = parseStrictNumber(state.energy);
            if (parsed.empty) {
                errors.push(isGas
                    ? t("Enter monthly gas volume ({unit}).", { unit: volumeUnit === "m3" ? "m\u00b3" : volumeUnit })
                    : t("Enter monthly electricity use (kWh)."));
            } else if (parsed.invalid || parsed.value < 0) {
                errors.push(t("Monthly energy must be zero or greater."));
            } else {
                totalEnergy = parsed.value;
            }
            if (hasTou && meta.ontario_tou_eligible && state.optOntTou) {
                const shares = configDoc.assumptions && configDoc.assumptions.ontario_tou && configDoc.assumptions.ontario_tou.shares;
                const eff = configDoc.assumptions && configDoc.assumptions.ontario_tou && configDoc.assumptions.ontario_tou.effective_date;
                const pctText = shares
                    ? Object.entries(shares).map(([k, v]) => `${touLabel(k)} ${formatNum(v * 100, 1)}%`).join(", ")
                    : "";
                activeAssumptions.push(t("Ontario dated time-of-use split assumption applied ({shares}; effective {date}).", {
                    shares: pctText, date: eff ? I18N.formatDay(eff) : configDoc.as_of,
                }));
            }
        }

        let peakKw = null;
        if (meta.needs_kw) {
            const parsedKw = parseStrictNumber(state.kw);
            if (parsedKw.empty) {
                errors.push(t("Enter monthly peak demand (kW)."));
            } else if (parsedKw.invalid || parsedKw.value < 0) {
                errors.push(t("Monthly peak demand (kW) must be zero or greater."));
            } else {
                peakKw = parsedKw.value;
            }
        }

        let chosenPf = docs.usage_levels.power_factor_for_kva || 0.90;
        if (meta.needs_kva) {
            if (state.optPf) {
                chosenPf = (configDoc.assumptions && configDoc.assumptions.power_factor) || 0.90;
                activeAssumptions.push(t("0.90 power factor assumption applied to convert kW to kVA (kVA = kW / 0.90)."));
            } else {
                const parsedPf = parseStrictNumber(state.pf);
                if (parsedPf.empty) {
                    errors.push(t("Enter a power factor between 0.01 and 1.00, or switch on the 0.90 power factor assumption."));
                } else if (parsedPf.invalid || parsedPf.value <= 0 || parsedPf.value > 1) {
                    errors.push(t("Power factor must be greater than 0 and at most 1.00."));
                } else {
                    chosenPf = parsedPf.value;
                }
            }
        }

        let chosenDays = docs.usage_levels.days_per_month || 30.4375;
        if (meta.has_daily_charges) {
            if (state.optDays) {
                chosenDays = (configDoc.assumptions && configDoc.assumptions.average_month_days) || 30.4375;
                activeAssumptions.push(t("30.4375-day average month assumption applied to per-day charges (365.25 / 12 days)."));
            } else {
                const parsedDays = parseStrictNumber(state.days);
                if (parsedDays.empty) {
                    errors.push(t("Enter the number of days in the billing period, or switch on the 30.4375-day average month assumption."));
                } else if (parsedDays.invalid || parsedDays.value <= 0 || parsedDays.value > 366) {
                    errors.push(t("Days in billing period must be between 1 and 366."));
                } else {
                    chosenDays = parsedDays.value;
                }
            }
        }

        let chosenLevel = null;
        if (meta.variant_options && meta.variant_options.length > 0) {
            if (!state.variantLevel) {
                errors.push(t("Select a service option for this tariff's fixed charge."));
            } else {
                chosenLevel = state.variantLevel;
            }
        } else if (meta.has_annual_volume_variant) {
            chosenLevel = "g1";
        }

        if (errors.length > 0) {
            renderErrorBox(resultsBox, t("More information is needed before estimating this tariff:"), errors, "warn");
            state.lastResult = null;
            return;
        }

        // Step 3: Build custom usage_levels copy carrying ONLY explicit user values or opted-in assumptions.
        const customUsageLevels = Object.assign({}, docs.usage_levels, {
            days_per_month: chosenDays,
            power_factor_for_kva: chosenPf,
        });
        if (manualTouShares) {
            customUsageLevels.tou_shares = {
                user_manual_tou: {
                    applies_to: {
                        province: targetRec.province,
                        fuel: targetRec.utility_type,
                        structure: [meta.structure],
                        sectors: [meta.sector],
                    },
                    shares: manualTouShares,
                },
            };
        } else if (hasTou && !(meta.ontario_tou_eligible && state.optOntTou)) {
            customUsageLevels.tou_shares = {};
        }

        // Step 4: Check eligibility bounds and run the parity-verified engine.
        const elig = ENG.checkEligibility(targetRec, totalEnergy, peakKw, {
            sector: meta.sector,
            volume_unit: volumeUnit,
            usage_levels: customUsageLevels,
        });

        const priced = ENG.recordMonthlyCost(targetRec, totalEnergy, peakKw, {
            sector: meta.sector,
            structure: meta.structure,
            usage_levels: customUsageLevels,
            as_of: configDoc.as_of,
            block_periods: docs.block_periods,
            level: chosenLevel,
            percentage_riders: docs.percentage_riders,
            subsidies: docs.subsidies,
        });

        if (!priced || priced.status !== "ok") {
            const title = priced && priced.status === "engine_error"
                ? t("The browser pricing engine could not evaluate this tariff:")
                : t("This tariff cannot be estimated automatically with the current inputs:");
            renderErrorBox(resultsBox, title, (priced && priced.reasons) || [t("No pricing reasons returned.")], "warn");
            state.lastResult = null;
            return;
        }

        const tax = ENG.applyTaxes(
            docs.taxes, targetRec.province, targetRec.utility_type, meta.sector,
            isGas ? null : totalEnergy, peakKw, configDoc.as_of,
            priced.cost, priced.energy_charge_subtotal
        );
        if (!tax || tax.status !== "ok") {
            renderErrorBox(resultsBox, t("Tax calculation failed for this tariff."), (tax && tax.reasons) || [], "error");
            state.lastResult = null;
            return;
        }

        const snapshot = {
            tariffName: targetRec.name,
            utilityName: targetRec.utility_name,
            province: targetRec.province,
            tariffCode: targetRec.tariff_code,
            fuel: targetRec.utility_type,
            volumeUnit,
            asOf: configDoc.as_of,
            totalEnergy,
            peakKw,
            chosenDays,
            chosenPf,
            activeAssumptions,
            pairedInfo,
            hasSeasonal: Boolean(meta.has_seasonal),
            interim: Boolean(meta.interim),
            elig,
            priced,
            tax,
        };
        state.lastResult = snapshot;
        renderResults(resultsBox, snapshot);
    }

    function renderResults(container, snap) {
        const frag = document.createDocumentFragment();

        // Top disclosure banner: never a utility bill.
        const banner = el("div", "calc-notice");
        banner.setAttribute("role", "status");
        banner.append(
            el("strong", null, t("Monthly cost estimate — comparison aid, not a utility bill.")),
            document.createTextNode(" " + t("Calculated from current stored tariff data as of {date}. Always verify rates and bill totals directly with your utility.", {
                date: I18N.formatDay(snap.asOf),
            }))
        );
        frag.append(banner);

        // Eligibility warning (if outside reviewed tariff bounds).
        if (snap.elig && snap.elig.eligible === false) {
            const warn = el("div", "calc-notice calc-notice-warn");
            warn.style.marginTop = "0.75rem";
            warn.setAttribute("role", "alert");
            warn.append(el("strong", null, t("Eligibility notice:") + " "));
            warn.append(engineNode("span", null, snap.elig.reason));
            frag.append(warn);
        }

        // Totals summary grid.
        const totals = el("div", "calc-totals-grid");
        const beforeBox = el("div", "calc-total-box");
        beforeBox.append(
            el("span", "calc-total-label", t("Before tax and rebates")),
            el("span", "calc-total-value", money(snap.priced.cost))
        );
        if (snap.priced.energy_status === "market_pending") {
            beforeBox.append(el("span", "calc-total-sub", t("Delivery & fixed charges only (variable market energy not included)")));
        }
        totals.append(beforeBox);

        const afterBox = el("div", "calc-total-box calc-total-box-primary");
        afterBox.append(
            el("span", "calc-total-label", t("With tax and rebates")),
            el("span", "calc-total-value", money(snap.tax.with_tax))
        );
        if (snap.tax.with_tax < snap.priced.cost) {
            afterBox.append(el("span", "calc-total-sub", t("Lower than pre-tax because an automatic rebate exceeds sales tax.")));
        }
        totals.append(afterBox);

        // Territorial cost after automatic subsidies (before tax).
        if (snap.priced.after_subsidy) {
            const subBox = el("div", "calc-total-box");
            subBox.append(el("span", "calc-total-label", t("After automatic subsidies (before tax)")));
            if (snap.priced.after_subsidy.status === "ok") {
                subBox.append(
                    el("span", "calc-total-value", money(snap.priced.after_subsidy.cost)),
                    el("span", "calc-total-sub", t("Territorial subsidy applied before tax."))
                );
            } else {
                subBox.append(
                    el("span", "calc-total-value", t("Not published")),
                    engineNode("span", "calc-total-sub", snap.priced.after_subsidy.reason || "")
                );
            }
            totals.append(subBox);
        }
        frag.append(totals);

        // Active assumptions & important caveats.
        const notes = [];
        snap.activeAssumptions.forEach(a => notes.push(el("li", null, a)));
        if (snap.pairedInfo) {
            const li = el("li", null, t("Includes paired Rate of Last Resort supply ({utility}, {code}).", {
                utility: snap.pairedInfo.retail_utility,
                code: snap.pairedInfo.retail_tariff_code || "",
            }));
            notes.push(li);
        }
        if (snap.priced.energy_status === "market_pending") {
            notes.push(el("li", null, t("This tariff bills energy at variable wholesale market prices with no fixed published rate. Only published fixed, delivery, demand and rider charges are included above.")));
        }
        if (snap.hasSeasonal) {
            notes.push(el("li", null, t("Seasonal charges are weighted across the 12 months of the year to match the representative-model pricing engine.")));
        }
        if (snap.interim) {
            notes.push(el("li", null, t("Interim rate: this tariff carries temporary regulatory approval and may be adjusted.")));
        }
        if (notes.length > 0) {
            const disc = el("div", "calc-disclosures");
            disc.append(el("h4", null, t("Assumptions and disclosures")));
            const ul = el("ul");
            notes.forEach(li => ul.append(li));
            disc.append(ul);
            frag.append(disc);
        }

        // Itemized charge breakdown table.
        const included = (snap.priced.items || []).filter(item => item.status === "included");
        const excluded = (snap.priced.items || []).filter(item => item.status !== "included");

        const wrap = el("div", "rm-table-wrap");
        wrap.tabIndex = 0;
        wrap.setAttribute("role", "region");
        wrap.setAttribute("aria-label", t("Itemized monthly charge breakdown"));

        const table = el("table", "rm-table calc-table");
        table.append(el("caption", null, t("Itemized charges for {tariff} ({utility})", {
            tariff: snap.tariffName, utility: snap.utilityName,
        })));
        const thead = el("thead");
        const hr = el("tr");
        [t("Charge"), t("Category"), t("Published rate"), t("Notes"), t("Monthly amount")].forEach(h => {
            const th = el("th", null, h);
            th.scope = "col";
            hr.append(th);
        });
        thead.append(hr);
        table.append(thead);

        const tbody = el("tbody");
        included.forEach(item => {
            const tr = el("tr");
            const nameCell = el("th");
            nameCell.scope = "row";
            nameCell.append(I18N.markSource(el("span", null, item.component || t("Unnamed charge"))));
            tr.append(nameCell);
            tr.append(el("td", null, labelCode(BUCKET_LABELS, item.bucket || item.type)));

            const rateStr = item.value != null ? `${formatNum(item.value, 6)} ${item.unit || ""}`.trim() : "\u2014";
            const rateTd = el("td", "rm-num");
            rateTd.append(I18N.markSource(el("span", null, rateStr)));
            tr.append(rateTd);

            const notesTd = el("td");
            const convs = Array.isArray(item.conversions) ? item.conversions : [];
            if (convs.length) {
                convs.forEach((c, idx) => {
                    if (idx > 0) notesTd.append(document.createTextNode("; "));
                    notesTd.append(engineNode("span", null, c));
                });
            } else if (item.tou_period) {
                notesTd.textContent = touLabel(item.tou_period);
            } else {
                notesTd.textContent = "\u2014";
            }
            tr.append(notesTd);
            tr.append(el("td", "rm-num", money(item.amount)));
            tbody.append(tr);
        });

        // Subtotal row.
        const subTr = el("tr", "rm-row-highlight");
        const subTh = el("th", null, t("Subtotal before tax and rebates"));
        subTh.scope = "row";
        subTh.colSpan = 4;
        subTr.append(subTh, el("td", "rm-num", money(snap.priced.cost)));
        tbody.append(subTr);

        // Applied taxes & rebates.
        (snap.tax.tax_lines || []).forEach((line, idx) => {
            const tr = el("tr");
            const th = el("th");
            th.scope = "row";
            const namePicked = I18N.dataText(line, "name");
            const span = el("span", null, namePicked.text || line.id || t("Tax or rebate"));
            if (namePicked.source) I18N.markSource(span);
            th.append(span);
            tr.append(th);
            tr.append(el("td", null, line.kind === "rebate" ? t("Rebate") : t("Tax")));
            tr.append(el("td", "rm-num", `${formatNum((line.rate || 0) * 100, 3)}%`));
            tr.append(el("td", null, line.base === "energy_only" ? t("Energy charges only") : t("Pre-tax subtotal")));
            tr.append(el("td", "rm-num", money((snap.tax.tax_amounts || [])[idx])));
            tbody.append(tr);
        });

        // Final total row.
        const totTr = el("tr", "rm-row-highlight");
        const totTh = el("th", null, t("Estimated monthly total (with tax and rebates)"));
        totTh.scope = "row";
        totTh.colSpan = 4;
        totTr.append(totTh, el("td", "rm-num", money(snap.tax.with_tax)));
        tbody.append(totTr);

        table.append(tbody);
        wrap.append(table);
        frag.append(wrap);

        // Explicit user-triggered CSV export button (in-memory only, never uploaded).
        const actRow = el("div", "calc-result-actions");
        const csvBtn = el("button", "btn-secondary", t("Download breakdown (CSV)"));
        csvBtn.type = "button";
        csvBtn.addEventListener("click", () => downloadCsv(snap, included));
        actRow.append(csvBtn);
        frag.append(actRow);

        // Excluded / not-applied components disclosure.
        if (excluded.length > 0) {
            const details = el("details", "calc-excluded-details");
            details.append(el("summary", null, tp(
                "Excluded or unapplied component ({n})",
                "Excluded or unapplied components ({n})",
                excluded.length
            )));
            const ul = el("ul", "calc-excluded-list");
            excluded.forEach(item => {
                const li = el("li");
                li.append(I18N.markSource(el("strong", null, item.component || t("Unnamed charge"))));
                li.append(document.createTextNode(" — "));
                li.append(el("span", null, EXCLUSION_LABELS[item.reason] || String(item.reason || t("Not applied"))));
                ul.append(li);
            });
            details.append(ul);
            frag.append(details);
        }

        container.replaceChildren(frag);
    }

    function csvCell(val) {
        const s = String(val == null ? "" : val);
        return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    }

    function downloadCsv(snap, included) {
        const rows = [
            ["Notice", "Monthly cost estimate (comparison aid, not a utility bill)"],
            ["As of", snap.asOf],
            ["Utility", snap.utilityName],
            ["Province", snap.province],
            ["Tariff", snap.tariffName],
            ["Tariff Code", snap.tariffCode || ""],
            ["Energy", `${snap.totalEnergy} ${snap.volumeUnit === "m3" ? "m3" : snap.volumeUnit}`],
            ["Peak Demand (kW)", snap.peakKw == null ? "" : snap.peakKw],
            [],
            ["Charge", "Category", "Published Rate", "Unit", "Monthly CAD"],
        ];
        included.forEach(item => {
            rows.push([item.component || "", item.bucket || item.type || "", item.value == null ? "" : item.value, item.unit || "", Number(item.amount).toFixed(4)]);
        });
        rows.push(["Subtotal before tax and rebates", "", "", "", Number(snap.priced.cost).toFixed(2)]);
        (snap.tax.tax_lines || []).forEach((line, idx) => {
            rows.push([line.name || line.id || "", line.kind || "tax", `${((line.rate || 0) * 100).toFixed(3)}%`, "", Number((snap.tax.tax_amounts || [])[idx]).toFixed(2)]);
        });
        rows.push(["Estimated monthly total (with tax and rebates)", "", "", "", Number(snap.tax.with_tax).toFixed(2)]);

        const csv = rows.map(r => r.map(csvCell).join(",")).join("\n") + "\n";
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "monthly-cost-estimate.csv";
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function detectOntarioTouMode(rec, meta) {
        if (!rec || !meta || rec.province !== "ON" || rec.utility_type !== "electricity") return null;
        const periods = Array.isArray(meta.tou_periods) ? meta.tou_periods : [];
        if (!periods.length) return null;
        if (periods.includes("ultra-low-overnight")) return "on_ulo";
        if (meta.ontario_tou_eligible) return "on_tou";
        return null;
    }

    function formatBytesSize(bytes) {
        if (!Number.isFinite(bytes)) return "\u2014";
        if (bytes >= 1024 * 1024) return `${formatNum(bytes / (1024 * 1024), 2)} MB`;
        if (bytes >= 1024) return `${formatNum(bytes / 1024, 1)} kB`;
        return `${bytes} B`;
    }

    function runIntervalParse(resultsBox, statusEl, cancelBtn, onNeedRedraw) {
        const ENG = window.CanadaUtilityCalcEngine;
        const { rec, meta } = getSelected();
        if (!rec || !meta || !configDoc) {
            renderErrorBox(resultsBox, t("Select a tariff to calculate an estimate."), [], "info");
            return;
        }
        if (!state.selectedFile) {
            renderErrorBox(resultsBox, t("Choose a local interval file before parsing."), [], "warn");
            return;
        }

        // Validate golden self-check BEFORE running interval pricing.
        const check = verifyGolden(rec, meta, configDoc);
        if (!check.ok) {
            renderErrorBox(
                resultsBox,
                t("Self-check failed: the browser pricing engine did not match the reference model for this tariff."),
                [check.detail],
                "error"
            );
            return;
        }

        let targetRec = prepareRecord(rec, meta);
        let pairedInfo = null;
        if (state.includeRolr && meta.pair_rolr) {
            const rolrRec = liveById.get(String(meta.pair_rolr.retail_record_id));
            const rolrMeta = rolrRec ? (configDoc.records || {})[String(rolrRec.id)] : null;
            if (!rolrRec || !rolrMeta || !verifyGolden(rolrRec, rolrMeta, configDoc).ok) {
                renderErrorBox(resultsBox, t("The paired Rate of Last Resort tariff failed self-check or is unavailable."), [], "error");
                return;
            }
            targetRec = buildPairedRecord(rec, meta, rolrRec, rolrMeta);
            pairedInfo = meta.pair_rolr;
        }

        // Validate power factor and service variant if required by the selected tariff.
        const preErrors = [];
        const docs = configDoc.documents;
        let chosenPf = docs.usage_levels.power_factor_for_kva || 0.90;
        if (meta.needs_kva) {
            if (state.optPf) {
                chosenPf = (configDoc.assumptions && configDoc.assumptions.power_factor) || 0.90;
            } else {
                const parsedPf = parseStrictNumber(state.pf);
                if (parsedPf.empty) preErrors.push(t("Enter a power factor between 0.01 and 1.00, or switch on the 0.90 power factor assumption."));
                else if (parsedPf.invalid || parsedPf.value <= 0 || parsedPf.value > 1) preErrors.push(t("Power factor must be greater than 0 and at most 1.00."));
                else chosenPf = parsedPf.value;
            }
        }
        let chosenLevel = null;
        if (meta.variant_options && meta.variant_options.length > 0) {
            if (!state.variantLevel) preErrors.push(t("Select a service option for this tariff's fixed charge."));
            else chosenLevel = state.variantLevel;
        } else if (meta.has_annual_volume_variant) {
            chosenLevel = "g1";
        }
        if (preErrors.length > 0) {
            renderErrorBox(resultsBox, t("More information is needed before estimating this tariff:"), preErrors, "warn");
            return;
        }

        // Non-Ontario TOU tariffs lack reviewed hour-to-period maps for interval files -> fail closed cleanly.
        const hasTou = Array.isArray(meta.tou_periods) && meta.tou_periods.length > 0;
        const touMode = detectOntarioTouMode(rec, meta);
        if (hasTou && !touMode) {
            renderErrorBox(
                resultsBox,
                t("Interval pricing is not yet available for this time-of-use tariff."),
                [t("Reviewed hourly period rules for interval files currently cover Ontario RPP TOU and Ultra-Low Overnight tariffs. Use manual monthly entry for this tariff.")],
                "warn"
            );
            return;
        }

        const tzMap = configDoc.timezones || {};
        const tzInfo = tzMap[rec.province] || { iana: "America/Toronto", std_offset_s: -18000, observes_dst: true };
        const demandIntervalMinutes = meta.demand_interval ? meta.demand_interval.interval_minutes : null;

        const workerOptions = {
            fuel: rec.utility_type,
            tzInfo,
            selectedStreamId: state.gbStreamId || null,
            declaredUnit: state.gbDeclaredUnit || null,
            declaredYear: state.epYear ? Number(state.epYear) : null,
            dstObserved: Boolean(state.epDst),
            noOnsiteGen: Boolean(state.epNoOnsiteGen),
            selectedColIndex: state.epColIndex !== "" ? Number(state.epColIndex) : null,
            selectedSegmentIndex: state.epSegIndex !== "" ? Number(state.epSegIndex) : null,
            scenarioMode: state.scenarioMode || "P",
            scenarioYear: state.scenarioYear ? Number(state.scenarioYear) : null,
            demandIntervalMinutes,
            allowCoarserLowerBound: Boolean(state.optCoarserPeak),
            touMode,
        };

        terminateWorker();
        if (cancelBtn) cancelBtn.disabled = false;
        if (statusEl) statusEl.textContent = t("Reading interval file in browser memory…");

        function handleWorkerOutcome(outcome) {
            if (cancelBtn) cancelBtn.disabled = true;
            if (statusEl) statusEl.textContent = "";
            if (!outcome || !outcome.ok) {
                if (outcome && outcome.chooseStream && outcome.candidates) {
                    state.gbCandidates = outcome.candidates;
                    onNeedRedraw();
                } else if (outcome && outcome.needsUnitDeclaration) {
                    state.gbNeedsUnitDecl = true;
                    onNeedRedraw();
                } else if (outcome && outcome.chooseColumn && outcome.columns) {
                    state.epColumns = outcome.columns;
                    onNeedRedraw();
                } else if (outcome && outcome.chooseSegment && outcome.segments) {
                    state.epSegments = outcome.segments;
                    onNeedRedraw();
                }
                const errLine = outcome
                    ? `${outcome.code || "ERR"} · ${outcome.location || "file"} · ${outcome.message || t("Parsing failed.")}`
                    : t("Interval file parsing failed.");
                renderErrorBox(resultsBox, t("Interval file could not be priced:"), [errLine], "error");
                return;
            }

            // Commodity / unit compatibility check (G-1 / D11: never convert GJ <-> m3 silently).
            const isGas = rec.utility_type === "gas";
            const expectedUnit = isGas ? (meta.volume_unit === "GJ" ? "GJ" : "m3") : "kWh";
            if (outcome.unit !== expectedUnit) {
                renderErrorBox(
                    resultsBox,
                    t("File unit does not match the selected tariff unit."),
                    [t("The uploaded file provides {fileUnit}, whereas this tariff bills in {tariffUnit}. Units are never converted silently without a reviewed heating value.", {
                        fileUnit: outcome.unit,
                        tariffUnit: expectedUnit === "m3" ? "m\u00b3" : expectedUnit,
                    })],
                    "warn"
                );
                return;
            }

            const agg = outcome.aggregation;
            if (!agg.conservation_ok) {
                renderErrorBox(resultsBox, t("Energy conservation check failed; pricing withheld."), [], "error");
                return;
            }

            // If demand tariff + coarser file + lower-bound opt-in is OFF, explain clearly and withhold totals (decision 186).
            if (meta.needs_kw && agg.peak_mode === "coarser_blocked") {
                renderErrorBox(
                    resultsBox,
                    t("Peak demand cannot be derived from a coarser interval file without opting in."),
                    [t("This file's interval ({fileMin} min) is coarser than the tariff's demand interval ({tariffMin} min). Switch on “Use coarser-interval peak as lower bound (assumption)” to estimate a lower bound, or use manual entry with your metered kW.", {
                        fileMin: formatNum(agg.file_interval_minutes, 1),
                        tariffMin: formatNum(agg.demand_interval_minutes, 0),
                    })],
                    "warn"
                );
                return;
            }

            // Price each complete month with actual month days (SY-2 / D13) through calc-engine.js!
            const pricedMonths = agg.months.map(m => {
                if (!m.complete) {
                    return Object.assign({}, m, { priced: null, tax: null, status: "incomplete" });
                }
                const customUL = Object.assign({}, docs.usage_levels, {
                    days_per_month: m.days,
                    power_factor_for_kva: chosenPf,
                });
                if (m.tou && m.total > 0) {
                    const shares = {};
                    Object.keys(m.tou).forEach(p => { shares[p] = m.tou[p] / m.total; });
                    customUL.tou_shares = {
                        interval_tou: {
                            applies_to: {
                                province: targetRec.province,
                                fuel: targetRec.utility_type,
                                structure: [meta.structure],
                                sectors: [meta.sector],
                            },
                            shares,
                        },
                    };
                } else if (m.tou) {
                    const shares = {};
                    const ks = meta.tou_periods || ["off-peak"];
                    ks.forEach(p => { shares[p] = 1 / ks.length; });
                    customUL.tou_shares = {
                        interval_tou: {
                            applies_to: { province: targetRec.province, fuel: targetRec.utility_type, structure: [meta.structure], sectors: [meta.sector] },
                            shares,
                        },
                    };
                }

                const kwVal = meta.needs_kw ? m.peak_kw : null;
                const priced = ENG.recordMonthlyCost(targetRec, m.total, kwVal, {
                    sector: meta.sector,
                    structure: meta.structure,
                    usage_levels: customUL,
                    as_of: configDoc.as_of,
                    block_periods: docs.block_periods,
                    level: chosenLevel,
                    percentage_riders: docs.percentage_riders,
                    subsidies: docs.subsidies,
                });
                if (!priced || priced.status !== "ok") {
                    return Object.assign({}, m, { priced, tax: null, status: "not_computable" });
                }
                const tax = ENG.applyTaxes(
                    docs.taxes, targetRec.province, targetRec.utility_type, meta.sector,
                    isGas ? null : m.total, kwVal, configDoc.as_of,
                    priced.cost, priced.energy_charge_subtotal
                );
                const elig = ENG.checkEligibility(targetRec, m.total, kwVal, {
                    sector: meta.sector, volume_unit: meta.volume_unit, usage_levels: customUL,
                });
                return Object.assign({}, m, { priced, tax, elig, status: (tax && tax.status === "ok") ? "ok" : "error" });
            });

            renderIntervalResults(resultsBox, {
                rec: targetRec,
                meta,
                pairedInfo,
                outcome,
                agg,
                pricedMonths,
                chosenPf,
                optPf: Boolean(state.optPf),
                asOf: configDoc.as_of,
            });
        }

        if (typeof Worker !== "undefined") {
            try {
                const worker = new Worker("js/calc-intervals-worker.js");
                activeWorker = worker;
                worker.onmessage = (ev) => {
                    const data = ev.data || {};
                    if (data.type === "progress" && statusEl) {
                        const pct = data.total > 0 ? Math.min(100, Math.round((data.received / data.total) * 100)) : 0;
                        statusEl.textContent = data.phase === "parsing"
                            ? t("Validating intervals and computing monthly totals…")
                            : t("Reading file ({pct}%)…", { pct });
                    } else if (data.type === "result") {
                        terminateWorker();
                        handleWorkerOutcome(data.result);
                    }
                };
                worker.onerror = (err) => {
                    terminateWorker();
                    handleWorkerOutcome({ ok: false, code: "CM-E99", location: "worker", message: err && err.message ? err.message : t("Worker execution failed.") });
                };
                worker.postMessage({ type: "parse", format: state.fileFormat, file: state.selectedFile, options: workerOptions });
                return;
            } catch (_err) {
                terminateWorker();
            }
        }
        handleWorkerOutcome({ ok: false, code: "CM-E99", location: "browser", message: t("Web Workers are unavailable in this browser.") });
    }

    function renderIntervalResults(container, data) {
        const frag = document.createDocumentFragment();
        const { rec, meta, pairedInfo, outcome, agg, pricedMonths, chosenPf, optPf, asOf } = data;
        const isLowerBound = agg.peak_mode === "coarser_lower_bound";

        const banner = el("div", "calc-notice" + (isLowerBound ? " calc-notice-warn" : ""));
        banner.setAttribute("role", "status");
        banner.append(
            el("strong", null, isLowerBound
                ? t("Lower-bound monthly cost estimate — comparison aid, not a utility bill.")
                : t("Interval monthly cost estimate — comparison aid, not a utility bill.")),
            document.createTextNode(" " + t("Priced with current stored tariffs as of {date} using actual month day counts.", {
                date: I18N.formatDay(asOf),
            }))
        );
        frag.append(banner);

        // Provenance & disclosures card (D3, D6, D8, 186, 187, 188, BT-6, SY-4).
        const disc = el("div", "calc-disclosures");
        disc.append(el("h4", null, t("File provenance and assumptions")));
        const ul = el("ul");
        ul.append(el("li", null, t("Cadence: {min} min intervals · Scenario mode: {mode} · Energy conservation verified.", {
            min: formatNum(agg.file_interval_minutes, 1),
            mode: agg.mode === "C" ? t("Mode C (calendar-equivalent year {year})", { year: agg.scenario_year }) : t("Mode P (pass-through)"),
        })));
        if (outcome.source.first_utc && outcome.source.last_utc) {
            ul.append(el("li", null, t("Time span (UTC): {first} to {last} · Local ({tz}): {firstLocal} to {lastLocal}.", {
                first: outcome.source.first_utc, last: outcome.source.last_utc,
                tz: outcome.clock.tz, firstLocal: outcome.source.first_local, lastLocal: outcome.source.last_local,
            })));
        } else if (outcome.source.first_local) {
            ul.append(el("li", null, t("Simulated time span (standard clock): {first} to {last}.", {
                first: outcome.source.first_local, last: outcome.source.last_local,
            })));
        }
        if (outcome.source.simulated) {
            ul.append(el("li", null, t("Simulated input: not cross-checked against an external workbook.")));
        }
        if (outcome.counts.estimated_share > 0) {
            ul.append(el("li", null, t("Utility-estimated or flagged readings account for {pct}% of total energy.", {
                pct: formatNum(outcome.counts.estimated_share * 100, 2),
            })));
        }
        if (outcome.source.unit_declaration) {
            ul.append(el("li", null, t("Explicit user unit declaration applied: {unit} (overriding file multiplier 10^{pom}; recorded in provenance).", {
                unit: outcome.source.unit_declaration.declared_unit,
                pom: outcome.source.unit_declaration.file_pom,
            })));
        }
        if (meta.demand_interval) {
            const diNode = el("li");
            diNode.append(document.createTextNode(t("Demand interval rule:") + " "));
            const diText = I18N.lang === "fr" ? meta.demand_interval.label_fr : meta.demand_interval.label_en;
            diNode.append(el("span", null, diText));
            ul.append(diNode);
        }
        if (isLowerBound) {
            ul.append(el("li", null, t("Lower bound: peaks are derived from a coarser interval ({fileMin} min vs {tariffMin} min); the billed peak and total may be higher.", {
                fileMin: formatNum(agg.file_interval_minutes, 1),
                tariffMin: formatNum(agg.demand_interval_minutes, 0),
            })));
        }
        if (meta.needs_kva && optPf) {
            ul.append(el("li", null, t("0.90 power factor assumption applied to convert kW to kVA (kVA = kW / 0.90).")));
        }
        if (outcome.warnings && outcome.warnings.length) {
            outcome.warnings.forEach(w => {
                const li = el("li");
                li.append(I18N.markSource(el("span", null, w)));
                ul.append(li);
            });
        }
        disc.append(ul);
        frag.append(disc);

        // Month-by-month summary table
        const wrap = el("div", "rm-table-wrap");
        wrap.tabIndex = 0;
        wrap.setAttribute("role", "region");
        wrap.setAttribute("aria-label", t("Monthly interval estimates"));
        const table = el("table", "rm-table calc-table");
        table.append(el("caption", null, t("Monthly estimates from uploaded interval data ({tariff})", { tariff: rec.name || "" })));
        const thead = el("thead");
        const hr = el("tr");
        [t("Month"), t("Status"), t("Energy ({unit})", { unit: outcome.unit }), t("Derived peak (kW)"),
         t("Before tax and rebates"), t("With tax and rebates"), t("Details")].forEach(h => {
            const th = el("th", null, h);
            th.scope = "col";
            hr.append(th);
        });
        thead.append(hr);
        table.append(thead);

        const detailSlot = el("div", "calc-month-detail hidden");
        const tbody = el("tbody");
        let pricedCount = 0;
        let sumBefore = 0;
        let sumAfter = 0;

        pricedMonths.forEach(m => {
            const tr = el("tr");
            const mTh = el("th", null, m.key);
            mTh.scope = "row";
            tr.append(mTh);

            if (!m.complete) {
                tr.append(
                    el("td", null, t("Incomplete — not priced ({missing} missing, {conflicted} conflicted)", {
                        missing: m.missing_slots, conflicted: m.conflicted_slots,
                    })),
                    el("td", "rm-num", formatNum(m.total, 2)),
                    el("td", "rm-num", "\u2014"),
                    el("td", "rm-num", t("Not priced")),
                    el("td", "rm-num", t("Not priced")),
                    el("td", null, "\u2014")
                );
            } else if (m.status !== "ok") {
                tr.append(
                    el("td", null, t("Not computable")),
                    el("td", "rm-num", formatNum(m.total, 2)),
                    el("td", "rm-num", m.peak_kw != null ? formatNum(m.peak_kw, 2) : "\u2014"),
                    el("td", "rm-num", "\u2014"),
                    el("td", "rm-num", "\u2014"),
                    el("td", null, "\u2014")
                );
            } else {
                pricedCount += 1;
                sumBefore += m.priced.cost;
                sumAfter += m.tax.with_tax;
                const peakText = m.peak_kw == null
                    ? "\u2014"
                    : (m.peak_is_lower_bound
                        ? t("at least {kw} kW (billed peak may be higher)", { kw: formatNum(m.peak_kw, 2) })
                        : formatNum(m.peak_kw, 2));
                const afterText = m.peak_is_lower_bound
                    ? t("{amount} (lower bound)", { amount: money(m.tax.with_tax) })
                    : money(m.tax.with_tax);
                const btn = el("button", "btn-secondary", t("View breakdown"));
                btn.type = "button";
                btn.addEventListener("click", () => {
                    detailSlot.classList.remove("hidden");
                    const monthSnap = {
                        tariffName: `${rec.name} (${m.key})`,
                        utilityName: rec.utility_name,
                        province: rec.province,
                        tariffCode: rec.tariff_code,
                        fuel: rec.utility_type,
                        volumeUnit: meta.volume_unit,
                        asOf,
                        totalEnergy: m.total,
                        peakKw: meta.needs_kw ? m.peak_kw : null,
                        chosenDays: m.days,
                        chosenPf,
                        activeAssumptions: m.peak_is_lower_bound
                            ? [t("Lower bound: peaks are derived from a coarser interval ({fileMin} min vs {tariffMin} min); the billed peak and total may be higher.", {
                                fileMin: formatNum(agg.file_interval_minutes, 1), tariffMin: formatNum(agg.demand_interval_minutes, 0),
                            })] : [],
                        pairedInfo,
                        hasSeasonal: Boolean(meta.has_seasonal),
                        interim: Boolean(meta.interim),
                        elig: m.elig,
                        priced: m.priced,
                        tax: m.tax,
                    };
                    renderResults(detailSlot, monthSnap);
                });
                const btnTd = el("td");
                btnTd.append(btn);
                tr.append(
                    el("td", null, t("Complete ({days} d)", { days: m.days })),
                    el("td", "rm-num", formatNum(m.total, 2)),
                    el("td", "rm-num", peakText),
                    el("td", "rm-num", money(m.priced.cost)),
                    el("td", "rm-num", afterText),
                    btnTd
                );
            }
            tbody.append(tr);
        });

        if (pricedCount > 1) {
            const sumTr = el("tr", "rm-row-highlight");
            const sumTh = el("th", null, tp(
                "Total across {n} complete priced month",
                "Total across {n} complete priced months",
                pricedCount
            ));
            sumTh.scope = "row";
            sumTh.colSpan = 4;
            sumTr.append(
                sumTh,
                el("td", "rm-num", money(sumBefore)),
                el("td", "rm-num", isLowerBound ? t("{amount} (lower bound)", { amount: money(sumAfter) }) : money(sumAfter)),
                el("td", null, "")
            );
            tbody.append(sumTr);
        }

        table.append(tbody);
        wrap.append(table);
        frag.append(wrap);
        frag.append(detailSlot);
        container.replaceChildren(frag);
    }

    function renderApp(root) {
        const layout = el("div", "calc-layout");

        // ── Card 1: Tariff selection ──
        const selCard = el("section", "calc-card");
        selCard.append(el("h3", null, t("1. Choose a current live tariff")));
        const grid = el("div", "calc-selector-grid");

        // Province select
        const provGroup = el("div", "calc-field");
        const provLabel = el("label", null, t("Province or territory"));
        provLabel.htmlFor = "calc-province";
        const provSelect = el("select");
        provSelect.id = "calc-province";
        provSelect.append(new Option(t("All provinces and territories"), ""));
        const provCodes = [...new Set(liveTariffs.map(r => r.province))].sort();
        provCodes.forEach(code => provSelect.append(new Option(labelCode(PROVINCE_NAMES, code), code)));
        provSelect.value = state.province;
        provGroup.append(provLabel, provSelect);

        // Fuel select
        const fuelGroup = el("div", "calc-field");
        const fuelLabel = el("label", null, t("Fuel"));
        fuelLabel.htmlFor = "calc-fuel";
        const fuelSelect = el("select");
        fuelSelect.id = "calc-fuel";
        fuelSelect.append(new Option(t("All fuels"), ""));
        fuelSelect.append(new Option(t("Electricity"), "electricity"));
        fuelSelect.append(new Option(t("Natural gas"), "gas"));
        fuelSelect.value = state.fuel;
        fuelGroup.append(fuelLabel, fuelSelect);

        // Utility select
        const utilGroup = el("div", "calc-field");
        const utilLabel = el("label", null, t("Utility"));
        utilLabel.htmlFor = "calc-utility";
        const utilSelect = el("select");
        utilSelect.id = "calc-utility";
        utilGroup.append(utilLabel, utilSelect);

        // Tariff select
        const tariffGroup = el("div", "calc-field calc-field-wide");
        const tariffLabel = el("label", null, t("Tariff"));
        tariffLabel.htmlFor = "calc-tariff";
        const tariffSelect = el("select");
        tariffSelect.id = "calc-tariff";
        tariffGroup.append(tariffLabel, tariffSelect);

        grid.append(provGroup, fuelGroup, utilGroup, tariffGroup);
        selCard.append(grid);

        const metaBox = el("div", "calc-tariff-meta hidden");
        metaBox.id = "calc-tariff-meta";
        selCard.append(metaBox);
        layout.append(selCard);

        // ── Card 2: Usage inputs & opt-in assumptions (Manual monthly entry OR Interval file upload) ──
        const formCard = el("section", "calc-card");
        formCard.append(el("h3", null, t("2. Enter monthly usage")));

        const modeBar = el("div", "calc-mode-switch");
        modeBar.setAttribute("role", "group");
        modeBar.setAttribute("aria-label", t("Input method"));
        const manualBtn = el("button", "calc-mode-btn", t("Manual monthly entry"));
        manualBtn.type = "button";
        manualBtn.id = "calc-mode-manual";
        manualBtn.setAttribute("aria-pressed", state.inputMode === "manual" ? "true" : "false");
        const intervalBtn = el("button", "calc-mode-btn", t("Upload interval file"));
        intervalBtn.type = "button";
        intervalBtn.id = "calc-mode-interval";
        intervalBtn.setAttribute("aria-pressed", state.inputMode === "interval" ? "true" : "false");
        modeBar.append(manualBtn, intervalBtn);
        formCard.append(modeBar);

        const form = el("form");
        form.id = "calc-form";
        form.noValidate = true;

        const dynamicFields = el("div");
        dynamicFields.id = "calc-dynamic-fields";
        form.append(dynamicFields);

        const actBar = el("div", "calc-actions");
        const submitBtn = el("button", "btn-primary-calc", t("Calculate estimate"));
        submitBtn.type = "submit";
        submitBtn.id = "calc-submit";
        const cancelBtn = el("button", "btn-secondary hidden", t("Cancel"));
        cancelBtn.type = "button";
        cancelBtn.id = "calc-interval-cancel";
        cancelBtn.disabled = true;
        const clearBtn = el("button", "btn-secondary", t("Clear inputs"));
        clearBtn.type = "button";
        clearBtn.id = "calc-clear";
        actBar.append(submitBtn, cancelBtn, clearBtn);
        form.append(actBar);

        const progressEl = el("p", "calc-progress");
        progressEl.id = "calc-interval-status";
        progressEl.setAttribute("role", "status");
        form.append(progressEl);

        form.append(el("p", "calc-privacy-note", t("Private in-browser calculation: your numbers stay in this tab's memory, are never saved or sent anywhere, and are erased when you clear or close the tab.")));
        formCard.append(form);
        layout.append(formCard);

        // ── Card 3: Results ──
        const resCard = el("section", "calc-card");
        resCard.append(el("h3", null, t("3. Monthly cost estimate")));
        const resultsBox = el("div");
        resultsBox.id = "calc-results";
        resultsBox.append(el("p", "calc-help", t("Choose a tariff, enter your monthly usage and select “Calculate estimate”.")));
        resCard.append(resultsBox);
        layout.append(resCard);

        root.replaceChildren(layout);

        function repopulateUtilities() {
            const matching = liveTariffs.filter(r =>
                (!state.province || r.province === state.province)
                && (!state.fuel || r.utility_type === state.fuel)
            );
            const names = [...new Set(matching.map(r => r.utility_name))].sort();
            if (state.utility && !names.includes(state.utility)) state.utility = "";
            utilSelect.replaceChildren(new Option(t("All Utilities"), ""));
            names.forEach(name => {
                const opt = new Option(name, name);
                I18N.markSource(opt);
                utilSelect.append(opt);
            });
            utilSelect.value = state.utility;
        }

        function repopulateTariffs() {
            const list = filteredTariffs();
            if (state.tariffId && !list.some(r => String(r.id) === String(state.tariffId))) {
                state.tariffId = list.length ? String(list[0].id) : "";
                resetInputsOnly();
            } else if (!state.tariffId && list.length) {
                state.tariffId = String(list[0].id);
            }
            tariffSelect.replaceChildren();
            if (!list.length) {
                tariffSelect.append(new Option(t("No matching live tariffs"), ""));
            } else {
                list.forEach(r => {
                    const code = r.tariff_code ? ` [${r.tariff_code}]` : "";
                    const opt = new Option(`${r.utility_name} — ${r.name}${code}`, String(r.id));
                    I18N.markSource(opt);
                    tariffSelect.append(opt);
                });
                tariffSelect.value = state.tariffId;
            }
        }

        function renderSelectedMetaAndFields() {
            const { rec, meta } = getSelected();
            if (!rec || !meta) {
                metaBox.classList.add("hidden");
                dynamicFields.replaceChildren(el("p", "calc-help", t("Select a tariff above to see the required inputs.")));
                return;
            }

            // Selected tariff summary strip
            metaBox.classList.remove("hidden");
            const frag = document.createDocumentFragment();
            const titleDiv = el("div", "calc-tariff-title");
            titleDiv.append(I18N.markSource(el("span", null, rec.name || t("Unnamed Tariff"))));
            frag.append(titleDiv);

            const badges = el("div", "calc-meta-badges");
            badges.append(el("span", "calc-badge", labelCode(FUEL_LABELS, rec.utility_type)));
            badges.append(el("span", "calc-badge", labelCode(CLASS_LABELS, rec.customer_class)));
            badges.append(el("span", "calc-badge", labelCode(STRUCTURE_LABELS, meta.structure || rec.rate_structure)));
            if (rec.tariff_code) badges.append(I18N.markSource(el("span", "calc-badge", rec.tariff_code)));
            if (meta.interim) badges.append(el("span", "calc-badge calc-badge-warn", t("Interim rates")));
            if (rec.end_date && String(rec.end_date).slice(0, 10) < configDoc.as_of) {
                badges.append(el("span", "calc-badge calc-badge-ended", t("Ended")));
            }
            frag.append(badges);

            const subLine = el("p", "calc-help");
            subLine.append(
                I18N.markSource(el("span", null, rec.utility_name || "")),
                document.createTextNode(` · ${labelCode(PROVINCE_NAMES, rec.province)} · `),
                document.createTextNode(t("Effective {date}", { date: rec.effective_date ? I18N.formatDay(rec.effective_date) : t("Unknown") }))
            );
            frag.append(subLine);

            if (rec.eligibility) {
                const eligP = el("p", "calc-help");
                eligP.style.marginTop = "0.35rem";
                eligP.append(el("strong", null, t("Eligibility:") + " "), I18N.markSource(el("span", null, rec.eligibility)));
                frag.append(eligP);
            }

            // Alberta wires + RoLR pairing selector (when applicable).
            if (meta.pair_rolr) {
                const supplyBox = el("div", "calc-supply-box");
                const row = el("div", "calc-check-row");
                const cb = document.createElement("input");
                cb.type = "checkbox";
                cb.id = "calc-include-rolr";
                cb.checked = Boolean(state.includeRolr);
                cb.addEventListener("change", () => {
                    state.includeRolr = cb.checked;
                    state.lastResult = null;
                    resultsBox.replaceChildren(el("p", "calc-help", t("Select “Calculate estimate” to update the breakdown.")));
                });
                const lbl = el("label");
                lbl.htmlFor = "calc-include-rolr";
                lbl.append(document.createTextNode(t("Include area Rate of Last Resort energy supply")));
                const detail = el("span", "calc-check-detail");
                detail.append(
                    I18N.markSource(el("span", null, `${meta.pair_rolr.retail_utility} (${meta.pair_rolr.retail_tariff_code || ""})`)),
                    document.createTextNode(" — " + t("Leave unchecked to estimate wires delivery charges only."))
                );
                lbl.append(detail);
                row.append(cb, lbl);
                supplyBox.append(row);
                frag.append(supplyBox);
            }
            metaBox.replaceChildren(frag);

            // Dynamic form fields
            const fFrag = document.createDocumentFragment();
            manualBtn.setAttribute("aria-pressed", state.inputMode === "manual" ? "true" : "false");
            intervalBtn.setAttribute("aria-pressed", state.inputMode === "interval" ? "true" : "false");
            cancelBtn.classList.toggle("hidden", state.inputMode !== "interval");
            submitBtn.textContent = state.inputMode === "interval" ? t("Parse & estimate") : t("Calculate estimate");

            if (state.inputMode === "interval") {
                const ig = el("div", "calc-inputs-grid");

                // Format selector (CR-2: user chooses format, no content sniffing)
                const fmtField = el("div", "calc-field");
                const fmtLbl = el("label", null, t("File format"));
                fmtLbl.htmlFor = "calc-file-format";
                const fmtSel = el("select");
                fmtSel.id = "calc-file-format";
                fmtSel.append(
                    new Option(t("Green Button ESPI XML (electricity)"), "green_button"),
                    new Option(t("BTAP timestep.csv"), "btap"),
                    new Option(t("EnergyPlus CSV (eplusmtr.csv / eplusout.csv)"), "energyplus")
                );
                fmtSel.value = state.fileFormat;
                fmtSel.addEventListener("change", () => {
                    state.fileFormat = fmtSel.value;
                    resetIntervalDisambiguation();
                    renderSelectedMetaAndFields();
                });
                fmtField.append(fmtLbl, fmtSel);
                ig.append(fmtField);

                // Local file picker (RS-7: shows size before parsing)
                const fileField = el("div", "calc-field");
                const fileLbl = el("label", null, t("Local interval file"));
                fileLbl.htmlFor = "calc-file-input";
                const fileInp = document.createElement("input");
                fileInp.type = "file";
                fileInp.id = "calc-file-input";
                fileInp.className = "calc-file-input";
                fileInp.accept = state.fileFormat === "green_button" ? ".xml,application/xml,text/xml" : ".csv,text/csv";
                const sizeNote = el("span", "calc-help", state.selectedFile
                    ? t("Selected file size: {size}", { size: formatBytesSize(state.selectedFile.size) })
                    : t("Parsed only in your browser (Web Worker); never uploaded."));
                fileInp.addEventListener("change", () => {
                    state.selectedFile = (fileInp.files && fileInp.files[0]) || null;
                    resetIntervalDisambiguation();
                    sizeNote.textContent = state.selectedFile
                        ? t("Selected file size: {size}", { size: formatBytesSize(state.selectedFile.size) })
                        : t("Parsed only in your browser (Web Worker); never uploaded.");
                });
                fileField.append(fileLbl, fileInp, sizeNote);
                ig.append(fileField);

                // Scenario-year mode (D12: P default, C calendar-equivalent)
                const scField = el("div", "calc-field");
                const scLbl = el("label", null, t("Scenario year mapping"));
                scLbl.htmlFor = "calc-scenario-mode";
                const scSel = el("select");
                scSel.id = "calc-scenario-mode";
                scSel.append(
                    new Option(t("Mode P — Pass-through (original dates)"), "P"),
                    new Option(t("Mode C — Calendar-equivalent year"), "C")
                );
                scSel.value = state.scenarioMode;
                scSel.addEventListener("change", () => {
                    state.scenarioMode = scSel.value;
                    renderSelectedMetaAndFields();
                });
                scField.append(scLbl, scSel);
                ig.append(scField);

                if (state.scenarioMode === "C") {
                    const syField = el("div", "calc-field");
                    const syLbl = el("label", null, t("Target scenario year"));
                    syLbl.htmlFor = "calc-scenario-year";
                    const syInp = document.createElement("input");
                    syInp.type = "number";
                    syInp.id = "calc-scenario-year";
                    syInp.min = "1900";
                    syInp.max = "2100";
                    syInp.step = "1";
                    syInp.value = state.scenarioYear;
                    syInp.addEventListener("input", () => { state.scenarioYear = syInp.value; });
                    syField.append(syLbl, syInp);
                    ig.append(syField);
                }

                // EnergyPlus explicit declarations (EP-3, EP-6, EP-10)
                if (state.fileFormat === "energyplus") {
                    const epYField = el("div", "calc-field");
                    const epYLbl = el("label", null, t("EnergyPlus calendar year"));
                    epYLbl.htmlFor = "calc-ep-year";
                    const epYInp = document.createElement("input");
                    epYInp.type = "number";
                    epYInp.id = "calc-ep-year";
                    epYInp.min = "1900";
                    epYInp.max = "2100";
                    epYInp.step = "1";
                    epYInp.value = state.epYear;
                    epYInp.addEventListener("input", () => { state.epYear = epYInp.value; });
                    epYField.append(epYLbl, epYInp);
                    ig.append(epYField);

                    if (state.epColumns && state.epColumns.length > 1) {
                        const colField = el("div", "calc-field");
                        const colLbl = el("label", null, t("Meter column"));
                        colLbl.htmlFor = "calc-ep-col";
                        const colSel = el("select");
                        colSel.id = "calc-ep-col";
                        colSel.append(new Option(t("Choose meter column"), ""));
                        state.epColumns.forEach(c => {
                            const o = new Option(c.header, String(c.colIndex));
                            I18N.markSource(o);
                            colSel.append(o);
                        });
                        colSel.value = state.epColIndex;
                        colSel.addEventListener("change", () => { state.epColIndex = colSel.value; });
                        colField.append(colLbl, colSel);
                        ig.append(colField);
                    }
                    if (state.epSegments && state.epSegments.length > 1) {
                        const segField = el("div", "calc-field");
                        const segLbl = el("label", null, t("Simulation segment"));
                        segLbl.htmlFor = "calc-ep-seg";
                        const segSel = el("select");
                        segSel.id = "calc-ep-seg";
                        segSel.append(new Option(t("Choose segment"), ""));
                        state.epSegments.forEach(s => {
                            segSel.append(new Option(t("Segment {n}: {first} to {last} ({days} days)", {
                                n: s.index + 1, first: s.first_label, last: s.last_label, days: s.days,
                            }), String(s.index)));
                        });
                        segSel.value = state.epSegIndex;
                        segSel.addEventListener("change", () => { state.epSegIndex = segSel.value; });
                        segField.append(segLbl, segSel);
                        ig.append(segField);
                    }
                }

                // Green Button stream chooser (D2 / GB-E06)
                if (state.fileFormat === "green_button" && state.gbCandidates && state.gbCandidates.length > 1) {
                    const stField = el("div", "calc-field calc-field-wide");
                    const stLbl = el("label", null, t("Qualifying import-delta stream"));
                    stLbl.htmlFor = "calc-gb-stream";
                    const stSel = el("select");
                    stSel.id = "calc-gb-stream";
                    stSel.append(new Option(t("Choose stream"), ""));
                    state.gbCandidates.forEach(c => {
                        stSel.append(new Option(t("Stream {n}: {min} min, {count} readings ({first} to {last}, avg {kw} kW)", {
                            n: c.index, min: formatNum(c.delta_s / 60, 0), count: c.count,
                            first: c.first_local || "", last: c.last_local || "", kw: formatNum(c.avg_kw, 3),
                        }), c.id));
                    });
                    stSel.value = state.gbStreamId;
                    stSel.addEventListener("change", () => { state.gbStreamId = stSel.value; });
                    stField.append(stLbl, stSel);
                    ig.append(stField);
                }

                // Green Button explicit unit declaration override (D6 / owner decision 188)
                if (state.fileFormat === "green_button" && state.gbNeedsUnitDecl) {
                    const uField = el("div", "calc-field calc-field-wide");
                    const uLbl = el("label", null, t("Explicit raw unit declaration (decision 188)"));
                    uLbl.htmlFor = "calc-gb-unit";
                    const uSel = el("select");
                    uSel.id = "calc-gb-unit";
                    uSel.append(
                        new Option(t("Use file multiplier (strict default)"), ""),
                        new Option(t("Raw values are in Wh (÷ 1,000 for kWh)"), "Wh"),
                        new Option(t("Raw values are in mWh (÷ 1,000,000 for kWh)"), "mWh"),
                        new Option(t("Raw values are in kWh (× 1)"), "kWh"),
                        new Option(t("Raw values are in µWh (÷ 1,000,000,000 for kWh)"), "uWh")
                    );
                    uSel.value = state.gbDeclaredUnit;
                    uSel.addEventListener("change", () => { state.gbDeclaredUnit = uSel.value; });
                    uField.append(uLbl, uSel);
                    ig.append(uField);
                }

                if (meta.needs_kva) {
                    const pfField = el("div", "calc-field");
                    const pfLbl = el("label", null, t("Power factor (0.01 to 1.00)"));
                    pfLbl.htmlFor = "calc-pf";
                    const pfInp = document.createElement("input");
                    pfInp.type = "number";
                    pfInp.id = "calc-pf";
                    pfInp.min = "0.01";
                    pfInp.max = "1";
                    pfInp.step = "0.01";
                    pfInp.disabled = Boolean(state.optPf);
                    pfInp.value = state.optPf ? String((configDoc.assumptions && configDoc.assumptions.power_factor) || 0.90) : state.pf;
                    pfInp.addEventListener("input", () => { state.pf = pfInp.value; });
                    pfField.append(pfLbl, pfInp);
                    ig.append(pfField);
                }

                if (meta.variant_options && meta.variant_options.length > 0) {
                    const vField = el("div", "calc-field");
                    const vLbl = el("label", null, t("Service option"));
                    vLbl.htmlFor = "calc-variant";
                    const vSel = el("select");
                    vSel.id = "calc-variant";
                    vSel.append(new Option(t("Choose service option"), ""));
                    meta.variant_options.forEach(opt => {
                        const o = new Option(opt.component, opt.level);
                        I18N.markSource(o);
                        vSel.append(o);
                    });
                    vSel.value = state.variantLevel;
                    vSel.addEventListener("change", () => { state.variantLevel = vSel.value; });
                    vField.append(vLbl, vSel);
                    ig.append(vField);
                }

                fFrag.append(ig);

                // Interval checkboxes (EnergyPlus declarations + opt-in coarser lower-bound peak [186] + 0.90 PF [184])
                const ivChecks = [];
                if (state.fileFormat === "energyplus") {
                    const dstRow = el("div", "calc-check-row");
                    const dstCb = document.createElement("input");
                    dstCb.type = "checkbox";
                    dstCb.id = "calc-ep-dst";
                    dstCb.checked = Boolean(state.epDst);
                    dstCb.addEventListener("change", () => { state.epDst = dstCb.checked; });
                    const dstLbl = el("label", null, t("DST was observed in this EnergyPlus simulation (clock rules +1 h during DST)"));
                    dstLbl.htmlFor = "calc-ep-dst";
                    dstRow.append(dstCb, dstLbl);
                    ivChecks.push(dstRow);

                    const genRow = el("div", "calc-check-row");
                    const genCb = document.createElement("input");
                    genCb.type = "checkbox";
                    genCb.id = "calc-ep-no-onsite";
                    genCb.checked = Boolean(state.epNoOnsiteGen);
                    genCb.addEventListener("change", () => { state.epNoOnsiteGen = genCb.checked; });
                    const genLbl = el("label", null, t("No on-site generation (required when pricing Electricity:Facility as grid import)"));
                    genLbl.htmlFor = "calc-ep-no-onsite";
                    genRow.append(genCb, genLbl);
                    ivChecks.push(genRow);
                }

                if (meta.needs_kw) {
                    const cRow = el("div", "calc-check-row");
                    const cCb = document.createElement("input");
                    cCb.type = "checkbox";
                    cCb.id = "calc-opt-coarser-peak";
                    cCb.checked = Boolean(state.optCoarserPeak);
                    cCb.addEventListener("change", () => { state.optCoarserPeak = cCb.checked; });
                    const cLbl = el("label");
                    cLbl.htmlFor = "calc-opt-coarser-peak";
                    const diRule = meta.demand_interval
                        ? (I18N.lang === "fr" ? meta.demand_interval.label_fr : meta.demand_interval.label_en)
                        : "";
                    cLbl.append(
                        document.createTextNode(t("Use coarser-interval peak as lower bound (assumption)")),
                        el("span", "calc-check-detail", t("Only used if the file's interval is coarser than the tariff's demand interval ({rule}). Labels peaks “at least” and totals as a lower bound.", { rule: diRule }))
                    );
                    cRow.append(cCb, cLbl);
                    ivChecks.push(cRow);
                }

                if (meta.needs_kva) {
                    const pfRow = el("div", "calc-check-row");
                    const pfCb = document.createElement("input");
                    pfCb.type = "checkbox";
                    pfCb.id = "calc-opt-pf";
                    pfCb.checked = Boolean(state.optPf);
                    pfCb.addEventListener("change", () => {
                        state.optPf = pfCb.checked;
                        renderSelectedMetaAndFields();
                    });
                    const pfLbl = el("label");
                    pfLbl.htmlFor = "calc-opt-pf";
                    pfLbl.append(
                        document.createTextNode(t("Assume 0.90 power factor (assumption)")),
                        el("span", "calc-check-detail", t("Converts peak kW to kVA as kW / 0.90 instead of using a metered power factor."))
                    );
                    pfRow.append(pfCb, pfLbl);
                    ivChecks.push(pfRow);
                }

                if (ivChecks.length > 0) {
                    const fs = el("fieldset", "calc-assumptions");
                    fs.append(el("legend", null, t("Interval options and optional assumptions")));
                    ivChecks.forEach(r => fs.append(r));
                    fFrag.append(fs);
                }

                dynamicFields.replaceChildren(fFrag);
                return;
            }

            const inputsGrid = el("div", "calc-inputs-grid");
            const isGas = rec.utility_type === "gas";
            const unitLabel = isGas ? (meta.volume_unit === "m3" ? "m\u00b3" : (meta.volume_unit || "GJ")) : "kWh";
            const hasTou = Array.isArray(meta.tou_periods) && meta.tou_periods.length > 0;

            if (hasTou && !(meta.ontario_tou_eligible && state.optOntTou)) {
                const fs = el("fieldset", "calc-tou-group");
                fs.append(el("legend", null, t("Monthly electricity use by time-of-use period (kWh)")));
                const tGrid = el("div", "calc-tou-fields");
                const totalLine = el("p", "calc-tou-total");

                function updateTouSum() {
                    let s = 0;
                    let valid = true;
                    meta.tou_periods.forEach(p => {
                        const parsed = parseStrictNumber(state.touKwh[p]);
                        if (parsed.empty || parsed.invalid || parsed.value < 0) valid = false;
                        else s += parsed.value;
                    });
                    totalLine.textContent = valid
                        ? t("Total monthly energy: {value} kWh", { value: formatNum(s, 2) })
                        : t("Enter kWh for each period to calculate the total.");
                }

                meta.tou_periods.forEach(period => {
                    const f = el("div", "calc-field");
                    const id = `calc-tou-${period.replace(/[^a-z0-9]+/gi, "-")}`;
                    const lbl = el("label", null, t("{period} (kWh)", { period: touLabel(period) }));
                    lbl.htmlFor = id;
                    const inp = document.createElement("input");
                    inp.type = "number";
                    inp.id = id;
                    inp.min = "0";
                    inp.step = "any";
                    inp.inputMode = "decimal";
                    inp.value = state.touKwh[period] != null ? state.touKwh[period] : "";
                    inp.addEventListener("input", () => {
                        state.touKwh[period] = inp.value;
                        updateTouSum();
                    });
                    f.append(lbl, inp);
                    tGrid.append(f);
                });
                updateTouSum();
                fs.append(tGrid, totalLine);
                inputsGrid.append(fs);
            } else {
                const eField = el("div", "calc-field");
                const eLbl = el("label", null, isGas
                    ? t("Monthly gas volume ({unit})", { unit: unitLabel })
                    : t("Monthly electricity use (kWh)"));
                eLbl.htmlFor = "calc-energy";
                const eInp = document.createElement("input");
                eInp.type = "number";
                eInp.id = "calc-energy";
                eInp.min = "0";
                eInp.step = "any";
                eInp.inputMode = "decimal";
                eInp.value = state.energy;
                eInp.addEventListener("input", () => { state.energy = eInp.value; });
                eField.append(eLbl, eInp);
                inputsGrid.append(eField);
            }

            if (meta.needs_kw) {
                const kwField = el("div", "calc-field");
                const kwLbl = el("label", null, t("Monthly peak demand (kW)"));
                kwLbl.htmlFor = "calc-kw";
                const kwInp = document.createElement("input");
                kwInp.type = "number";
                kwInp.id = "calc-kw";
                kwInp.min = "0";
                kwInp.step = "any";
                kwInp.inputMode = "decimal";
                kwInp.value = state.kw;
                kwInp.addEventListener("input", () => { state.kw = kwInp.value; });
                kwField.append(kwLbl, kwInp);
                inputsGrid.append(kwField);
            }

            if (meta.needs_kva) {
                const pfField = el("div", "calc-field");
                const pfLbl = el("label", null, t("Power factor (0.01 to 1.00)"));
                pfLbl.htmlFor = "calc-pf";
                const pfInp = document.createElement("input");
                pfInp.type = "number";
                pfInp.id = "calc-pf";
                pfInp.min = "0.01";
                pfInp.max = "1";
                pfInp.step = "0.01";
                pfInp.inputMode = "decimal";
                pfInp.disabled = Boolean(state.optPf);
                pfInp.value = state.optPf ? String((configDoc.assumptions && configDoc.assumptions.power_factor) || 0.90) : state.pf;
                pfInp.addEventListener("input", () => { state.pf = pfInp.value; });
                pfField.append(pfLbl, pfInp);
                inputsGrid.append(pfField);
            }

            if (meta.has_daily_charges) {
                const dField = el("div", "calc-field");
                const dLbl = el("label", null, t("Days in billing period"));
                dLbl.htmlFor = "calc-days";
                const dInp = document.createElement("input");
                dInp.type = "number";
                dInp.id = "calc-days";
                dInp.min = "1";
                dInp.max = "366";
                dInp.step = "any";
                dInp.inputMode = "decimal";
                dInp.disabled = Boolean(state.optDays);
                dInp.value = state.optDays ? String((configDoc.assumptions && configDoc.assumptions.average_month_days) || 30.4375) : state.days;
                dInp.addEventListener("input", () => { state.days = dInp.value; });
                dField.append(dLbl, dInp);
                inputsGrid.append(dField);
            }

            if (meta.variant_options && meta.variant_options.length > 0) {
                const vField = el("div", "calc-field");
                const vLbl = el("label", null, t("Service option"));
                vLbl.htmlFor = "calc-variant";
                const vSel = el("select");
                vSel.id = "calc-variant";
                vSel.append(new Option(t("Choose service option"), ""));
                meta.variant_options.forEach(opt => {
                    const o = new Option(opt.component, opt.level);
                    I18N.markSource(o);
                    vSel.append(o);
                });
                vSel.value = state.variantLevel;
                vSel.addEventListener("change", () => { state.variantLevel = vSel.value; });
                vField.append(vLbl, vSel);
                inputsGrid.append(vField);
            }

            fFrag.append(inputsGrid);

            // Opt-in labelled assumptions fieldset (owner decision 184): show only applicable switches, always unchecked by default.
            const assumptionRows = [];
            if (meta.ontario_tou_eligible) {
                const shares = configDoc.assumptions && configDoc.assumptions.ontario_tou && configDoc.assumptions.ontario_tou.shares;
                const eff = configDoc.assumptions && configDoc.assumptions.ontario_tou && configDoc.assumptions.ontario_tou.effective_date;
                const splitSummary = shares
                    ? Object.entries(shares).map(([k, v]) => `${touLabel(k)} ${formatNum(v * 100, 1)}%`).join(", ")
                    : "";
                const row = el("div", "calc-check-row");
                const cb = document.createElement("input");
                cb.type = "checkbox";
                cb.id = "calc-opt-ont-tou";
                cb.checked = Boolean(state.optOntTou);
                cb.addEventListener("change", () => {
                    state.optOntTou = cb.checked;
                    renderSelectedMetaAndFields();
                });
                const lbl = el("label");
                lbl.htmlFor = "calc-opt-ont-tou";
                lbl.append(
                    document.createTextNode(t("Use Ontario's dated time-of-use split (assumption)")),
                    el("span", "calc-check-detail", t("Splits total kWh using the OEB's published shares ({shares}, effective {date}).", {
                        shares: splitSummary, date: eff ? I18N.formatDay(eff) : configDoc.as_of,
                    }))
                );
                row.append(cb, lbl);
                assumptionRows.push(row);
            }

            if (meta.needs_kva) {
                const row = el("div", "calc-check-row");
                const cb = document.createElement("input");
                cb.type = "checkbox";
                cb.id = "calc-opt-pf";
                cb.checked = Boolean(state.optPf);
                cb.addEventListener("change", () => {
                    state.optPf = cb.checked;
                    renderSelectedMetaAndFields();
                });
                const lbl = el("label");
                lbl.htmlFor = "calc-opt-pf";
                lbl.append(
                    document.createTextNode(t("Assume 0.90 power factor (assumption)")),
                    el("span", "calc-check-detail", t("Converts peak kW to kVA as kW / 0.90 instead of using a metered power factor."))
                );
                row.append(cb, lbl);
                assumptionRows.push(row);
            }

            if (meta.has_daily_charges) {
                const row = el("div", "calc-check-row");
                const cb = document.createElement("input");
                cb.type = "checkbox";
                cb.id = "calc-opt-days";
                cb.checked = Boolean(state.optDays);
                cb.addEventListener("change", () => {
                    state.optDays = cb.checked;
                    renderSelectedMetaAndFields();
                });
                const lbl = el("label");
                lbl.htmlFor = "calc-opt-days";
                lbl.append(
                    document.createTextNode(t("Use 30.4375-day average month (assumption)")),
                    el("span", "calc-check-detail", t("Multiplies per-day charges by 30.4375 days (365.25 / 12) instead of a specific billing period."))
                );
                row.append(cb, lbl);
                assumptionRows.push(row);
            }

            if (assumptionRows.length > 0) {
                const fs = el("fieldset", "calc-assumptions");
                fs.append(el("legend", null, t("Optional assumptions (off by default)")));
                assumptionRows.forEach(r => fs.append(r));
                fFrag.append(fs);
            }

            dynamicFields.replaceChildren(fFrag);
        }

        provSelect.addEventListener("change", () => {
            state.province = provSelect.value;
            repopulateUtilities();
            repopulateTariffs();
            resetInputsOnly();
            renderSelectedMetaAndFields();
            resultsBox.replaceChildren(el("p", "calc-help", t("Enter your monthly usage and select “Calculate estimate”.")));
        });

        fuelSelect.addEventListener("change", () => {
            state.fuel = fuelSelect.value;
            repopulateUtilities();
            repopulateTariffs();
            resetInputsOnly();
            renderSelectedMetaAndFields();
            resultsBox.replaceChildren(el("p", "calc-help", t("Enter your monthly usage and select “Calculate estimate”.")));
        });

        utilSelect.addEventListener("change", () => {
            state.utility = utilSelect.value;
            repopulateTariffs();
            resetInputsOnly();
            renderSelectedMetaAndFields();
            resultsBox.replaceChildren(el("p", "calc-help", t("Enter your monthly usage and select “Calculate estimate”.")));
        });

        tariffSelect.addEventListener("change", () => {
            state.tariffId = tariffSelect.value;
            resetInputsOnly();
            renderSelectedMetaAndFields();
            resultsBox.replaceChildren(el("p", "calc-help", t("Enter your monthly usage and select “Calculate estimate”.")));
        });

        manualBtn.addEventListener("click", () => {
            if (state.inputMode === "manual") return;
            terminateWorker();
            state.inputMode = "manual";
            renderSelectedMetaAndFields();
            resultsBox.replaceChildren(el("p", "calc-help", t("Enter your monthly usage and select “Calculate estimate”.")));
        });

        intervalBtn.addEventListener("click", () => {
            if (state.inputMode === "interval") return;
            state.inputMode = "interval";
            renderSelectedMetaAndFields();
            resultsBox.replaceChildren(el("p", "calc-help", t("Choose an interval file and select “Parse & estimate”.")));
        });

        cancelBtn.addEventListener("click", () => {
            terminateWorker();
            cancelBtn.disabled = true;
            progressEl.textContent = "";
            renderErrorBox(resultsBox, t("Parsing cancelled."), [t("CM-E04 · Cancelled; nothing was kept.")], "info");
        });

        form.addEventListener("submit", e => {
            e.preventDefault();
            if (state.inputMode === "interval") {
                runIntervalParse(resultsBox, progressEl, cancelBtn, () => renderSelectedMetaAndFields());
            } else {
                runCalculation(resultsBox);
            }
        });

        clearBtn.addEventListener("click", () => {
            resetInputsOnly();
            cancelBtn.disabled = true;
            progressEl.textContent = "";
            renderSelectedMetaAndFields();
            resultsBox.replaceChildren(el("p", "calc-help", t("Inputs cleared. Enter your monthly usage and select “Calculate estimate”.")));
        });

        // Apply any tariff requested from the Rate Browser details modal before initial load finished.
        if (pendingTariffId) {
            selectTariffById(pendingTariffId);
            pendingTariffId = null;
        }
        repopulateUtilities();
        repopulateTariffs();
        renderSelectedMetaAndFields();
    }

    function selectTariffById(id) {
        const rec = liveById.get(String(id));
        if (!rec) return false;
        state.province = rec.province || "";
        state.fuel = rec.utility_type || "";
        state.utility = rec.utility_name || "";
        state.tariffId = String(rec.id);
        resetInputsOnly();
        return true;
    }

    function loadOnce() {
        const root = document.getElementById("calculator-root");
        if (!root) return Promise.resolve();
        if (initialized) return Promise.resolve();
        if (configPromise) return configPromise;

        root.replaceChildren(el("p", "calc-help", t("Loading calculator configuration…")));
        const ratesPromise = window.CanadaUtilitySite && window.CanadaUtilitySite.rates
            ? window.CanadaUtilitySite.rates()
            : fetch("data/rates.json").then(r => (r.ok ? r.json() : []));

        configPromise = Promise.all([
            ratesPromise,
            fetch(CONFIG_URL).then(r => (r.ok ? r.json() : null)),
        ]).then(([rawRates, cfg]) => {
            if (!cfg || cfg.kind !== "calculator_config" || !cfg.documents || !cfg.records) {
                renderErrorBox(
                    root,
                    t("Calculator configuration could not be loaded."),
                    [t("The other views continue to work normally. Reload or try again after the next data export.")],
                    "error"
                );
                configPromise = null;
                return;
            }
            configDoc = cfg;
            liveTariffs = extractLatestLive(rawRates);
            liveById = new Map(liveTariffs.map(r => [String(r.id), r]));
            initialized = true;
            renderApp(root);
        }).catch(() => {
            renderErrorBox(
                root,
                t("Calculator configuration could not be loaded."),
                [t("The other views continue to work normally. Reload or try again after the next data export.")],
                "error"
            );
            configPromise = null;
        });
        return configPromise;
    }

    function openTariff(rate) {
        if (window.CanadaUtilitySite && window.CanadaUtilitySite.switchView) {
            window.CanadaUtilitySite.switchView("calculator");
        }
        const id = rate && rate.id != null ? String(rate.id) : null;
        if (id) {
            if (initialized) {
                selectTariffById(id);
                const root = document.getElementById("calculator-root");
                if (root) renderApp(root);
            } else {
                pendingTariffId = id;
            }
        }
        loadOnce().then(() => {
            const heading = document.querySelector("#view-calculator h2");
            if (heading) {
                heading.tabIndex = -1;
                heading.focus();
            }
        });
    }

    // Load lazily when the user clicks the Calculator nav tab.
    document.querySelectorAll('.nav-tab[data-view="calculator"]').forEach(btn => {
        btn.addEventListener("click", () => { loadOnce(); });
    });

    window.CanadaUtilityCalculator = Object.freeze({ openTariff, load: loadOnce });
})();
