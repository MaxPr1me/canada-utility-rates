/**
 * Across-Canada Typical Costs comparisons consume published model totals only; no bill calculation, unit conversion,
 * or synthetic sidecar (owner decisions 177-179, 2026-12-11).
 *
 * - Default view: electricity, residential, 1,000 kWh, with tax and rebates.
 * - Electricity rows stay alphabetical by jurisdiction (no cross-structure ranking); Ontario and Alberta 50 kW+
 *   models appear with their labelled estimated market energy (decision 178).
 * - Natural gas rows rank lowest-to-highest by the pipeline's published $/GJ median (decision 179), while monthly
 *   costs stay in each utility's native billing unit (m³ or GJ) with labelled heating-value conversions.
 * - Missing or uncomputable states are named explicitly, never drawn as zero bars.
 *
 * Interface text, numbers and dates follow the page language (site/js/i18n.js; brief section 11, 2026-12-09). Utility
 * names and the texts the pipeline writes without a French version ("<key>_fr") stay as published and are marked
 * lang="en" on French pages.
 */
(function () {
    "use strict";

    const { t, lang, numberFormat, collator, markSource, dataText } = window.CUC_I18N;
    const shared = window.CanadaUtilityModels;
    const list = value => Array.isArray(value) ? value.filter(item => item != null) : [];
    const finite = value => typeof value === "number" && Number.isFinite(value);
    const byId = id => document.getElementById(id);
    const HUES = { AB: 28, BC: 208, MB: 155, NB: 350, NL: 185, NS: 275, ON: 235,
        PE: 8, QC: 305, SK: 85, NT: 60, NU: 120, YT: 325 };
    const SHADES = { flat: 38, tiered: 49, tou: 30, ulo: 60, demand: 42 };
    let data = null;
    let loading = null;

    // Customer & usage definitions per fuel (owner decisions 177-179). Keys stay in code; display labels go through t().
    const CATALOG = {
        electricity: [
            {
                id: "residential", label: () => t("Residential"), sector: "residential", band: null,
                levels: [
                    { value: "500", label: () => t("500 kWh"), match: lv => lv.kwh === 500 },
                    { value: "1000", label: () => t("1,000 kWh"), match: lv => lv.kwh === 1000, isDefault: true },
                    { value: "2000", label: () => t("2,000 kWh"), match: lv => lv.kwh === 2000 },
                ],
            },
            {
                id: "commercial_small", label: () => t("Small business (< 50 kW)"), sector: "commercial",
                band: "commercial_small",
                levels: [
                    { value: "s1", label: () => t("2,000 kWh, 14 kW"), match: lv => lv.id === "s1" },
                    { value: "s2", label: () => t("10,000 kWh, 40 kW"), match: lv => lv.id === "s2", isDefault: true },
                ],
            },
            {
                id: "commercial_medium", label: () => t("Medium business (50\u2013499 kW)"), sector: "commercial",
                band: "commercial_medium",
                levels: [
                    { value: "m1", label: () => t("25,000 kWh, 100 kW"), match: lv => lv.id === "m1", isDefault: true },
                ],
            },
            {
                id: "commercial_large", label: () => t("Large business (500\u20134,999 kW)"), sector: "commercial",
                band: "commercial_large",
                levels: [
                    { value: "l1", label: () => t("250,000 kWh, 1,000 kW"), match: lv => lv.id === "l1", isDefault: true },
                ],
            },
            {
                id: "commercial_xlarge", label: () => t("Large users (5,000 kW and over)"), sector: "commercial",
                band: "commercial_xlarge",
                levels: [
                    { value: "x1", label: () => t("2,570,500 kWh, 5,000 kW"), match: lv => lv.id === "x1", isDefault: true },
                ],
            },
        ],
        gas: [
            {
                id: "residential", label: () => t("Residential"), sector: "residential", band: null,
                levels: [
                    { value: "low", label: () => t("Low (100 m\u00b3 / 4 GJ)"),
                      match: lv => lv.id === "m3_low" || lv.id === "gj_low" },
                    { value: "reference", label: () => t("Reference (200 m\u00b3 / 8 GJ)"),
                      match: lv => lv.id === "m3_reference" || lv.id === "gj_reference", isDefault: true },
                    { value: "high", label: () => t("High (400 m\u00b3 / 16 GJ)"),
                      match: lv => lv.id === "m3_high" || lv.id === "gj_high" },
                ],
            },
            {
                id: "commercial_small", label: () => t("Small commercial"), sector: "commercial",
                band: "commercial_small",
                levels: [
                    { value: "low", label: () => t("Low (500 m\u00b3 / 15 GJ)"),
                      match: lv => lv.id === "m3_small_low" || lv.id === "gj_small_low" },
                    { value: "reference", label: () => t("Reference (1,000 m\u00b3 / 30 GJ)"),
                      match: lv => lv.id === "m3_small_reference" || lv.id === "gj_small_reference", isDefault: true },
                    { value: "high", label: () => t("High (2,000 m\u00b3 / 60 GJ)"),
                      match: lv => lv.id === "m3_small_high" || lv.id === "gj_small_high" },
                ],
            },
            {
                id: "commercial_medium", label: () => t("Mid-size commercial"), sector: "commercial",
                band: "commercial_medium",
                levels: [
                    { value: "low", label: () => t("Low (2,500 m\u00b3 / 100 GJ)"),
                      match: lv => lv.id === "m3_medium_low" || lv.id === "gj_medium_low" },
                    { value: "reference", label: () => t("Reference (5,000 m\u00b3 / 200 GJ)"),
                      match: lv => lv.id === "m3_medium_reference" || lv.id === "gj_medium_reference", isDefault: true },
                    { value: "high", label: () => t("High (10,000 m\u00b3 / 400 GJ)"),
                      match: lv => lv.id === "m3_medium_high" || lv.id === "gj_medium_high" },
                ],
            },
        ],
    };

    function currentSelection() {
        const fuel = byId("across-fuel") && byId("across-fuel").value === "gas" ? "gas" : "electricity";
        const customers = CATALOG[fuel];
        const custId = byId("across-customer") ? byId("across-customer").value : "residential";
        const customer = customers.find(c => c.id === custId) || customers[0];
        const usageVal = byId("across-usage") ? byId("across-usage").value : "";
        const levelDef = customer.levels.find(lv => lv.value === usageVal)
            || customer.levels.find(lv => lv.isDefault) || customer.levels[0];
        return { fuel, customer, levelDef };
    }

    function populateCustomerOptions(fuel, preferredId) {
        const select = byId("across-customer");
        if (!select) return;
        const customers = CATALOG[fuel] || CATALOG.electricity;
        const chosen = customers.find(c => c.id === preferredId) ? preferredId : customers[0].id;
        select.replaceChildren(...customers.map(c => {
            const option = el("option", c.label());
            option.value = c.id;
            if (c.id === chosen) option.selected = true;
            return option;
        }));
        select.value = chosen;
    }

    function populateUsageOptions(customer, preferredValue) {
        const select = byId("across-usage");
        if (!select) return;
        const fallback = (customer.levels.find(lv => lv.isDefault) || customer.levels[0]).value;
        const chosen = customer.levels.find(lv => lv.value === preferredValue) ? preferredValue : fallback;
        select.replaceChildren(...customer.levels.map(lv => {
            const option = el("option", lv.label());
            option.value = lv.value;
            if (lv.value === chosen) option.selected = true;
            return option;
        }));
        select.value = chosen;
    }

    function nodes(value) {
        return [value].flat(Infinity).filter(item => item != null);
    }

    // text: a string, an element, or a list of both (from fill()).
    function el(tag, text) {
        const node = document.createElement(tag);
        if (Array.isArray(text) || text instanceof Node) node.append(...nodes(text));
        else if (text != null) node.textContent = text;
        return node;
    }

    // Source text inside interface text: on a French page its own element, marked lang="en" (WCAG 3.1.2).
    function src(text, source = true) {
        const value = text == null ? "" : String(text);
        return source && lang !== "en" && value ? markSource(el("span", value)) : value;
    }

    // A text the pipeline writes for this page: its French version ("<key>_fr") when there is one, else the English text.
    function dataNode(record, key) {
        const value = dataText(record, key);
        return src(value.text, value.source);
    }

    function dataEl(tag, record, key) {
        const value = dataText(record, key);
        const node = el(tag, value.text);
        if (value.source) markSource(node);
        return node;
    }

    // The texts of a list the pipeline writes; its French version is the list "<key>_fr", item for item.
    function dataItems(record, key) {
        const english = record && Array.isArray(record[key]) ? record[key] : [];
        const french = record && Array.isArray(record[`${key}_fr`]) && record[`${key}_fr`].length === english.length
            ? record[`${key}_fr`] : [];
        return english.map((text, index) => (typeof text === "string" && text
            ? dataText({ text, text_fr: french[index] }, "text") : null)).filter(Boolean);
    }

    // A translated sentence (t() without params) as text and elements: each {name} placeholder receives text, an element
    // (source text in its own language) or a list of both, so a sentence that quotes a name is still translated whole.
    function fill(text, params) {
        const out = [];
        let run = "";
        const put = value => {
            if (Array.isArray(value)) {
                value.forEach(put);
            } else if (value instanceof Node) {
                if (run) out.push(run);
                run = "";
                out.push(value);
            } else if (value != null) {
                run += String(value);
            }
        };
        text.split(/(\{\w+\})/).forEach(part => {
            const name = /^\{(\w+)\}$/.exec(part);
            put(name && params && Object.prototype.hasOwnProperty.call(params, name[1]) ? params[name[1]] : part);
        });
        if (run) out.push(run);
        return out;
    }

    function joinWith(items, separator) {
        return items.flatMap((item, index) => (index ? [separator, item] : [item]));
    }

    function badge(text) {
        const node = el("span", text);
        node.className = "across-badge";
        return node;
    }

    function perGjMoney(value) {
        return t("{amount}/GJ", { amount: shared.money(value) });
    }

    function unitDisplay(unit) {
        return unit === "m3" ? "m\u00b3" : unit;
    }

    function conversionText(perGj) {
        if (!perGj) return "\u2014";
        if (perGj.basis === "native_gj") return t("Billed in GJ (no conversion)");
        const items = list(perGj.conversions);
        if (!items.length) return "\u2014";
        return items.map(entry => {
            const value = numberFormat({ maximumFractionDigits: 4 }).format(entry.mj_per_m3);
            const factor = entry.fallback ? t("{value} MJ/m\u00b3 (CER factor)", { value }) : t("{value} MJ/m\u00b3", { value });
            return items.length > 1 && entry.utility ? `${entry.utility}: ${factor}` : factor;
        }).join("; ");
    }

    function context(model) {
        const details = el("details");
        details.append(el("summary", t("Method, assumptions and sources")));
        details.append(model.method ? dataEl("p", model, "method") : el("p", t("No method was published for this model.")));
        const coverage = model.coverage || {};
        const names = list(coverage.contributing_utilities).filter(name => typeof name === "string");
        if (names.length) {
            details.append(el("p", fill(t("Contributors: {names}"), { names: joinWith(names.map(name => src(name)), ", ") })));
        }
        const dates = list(coverage.effective_dates);
        if (dates.length) details.append(el("p", t("Tariffs effective: {dates}", { dates: dates.join(", ") })));
        list(model.fixed_charge_variants).forEach(item => {
            if (typeof item.reference === "string") {
                details.append(el("p", fill(t("Model assumption: {assumption}"), { assumption: dataNode(item, "reference") })));
            }
        });
        dataItems(model, "warnings").forEach(warning => {
            const note = el("p", warning.text);
            if (warning.source) markSource(note);
            details.append(note);
        });
        const sources = el("ul");
        const seen = new Set();
        list(model.utilities).forEach(utility => list(utility.records).forEach(record => {
            const key = `${utility.utility}|${record.source_url}`;
            const link = shared.sourceLink(record.source_url);
            if (!link || seen.has(key)) return;
            seen.add(key);
            const item = el("li", [utility.utility ? src(utility.utility) : t("Utility"), " "]);
            item.append(link);
            sources.append(item);
        }));
        if (sources.childElementCount) details.append(sources);
        return details;
    }

    function rowData(province, model, selection) {
        const { fuel, levelDef } = selection;
        const key = model && model.key;
        const structure = key ? key.structure : "";
        const label = key ? (shared.structureLabels[structure] || structure) : "\u2014";
        const level = model && list(model.levels).find(levelDef.match);
        const before = level && level.without_tax;
        const after = level && level.with_tax;
        // Decision 178: ON/AB 50 kW+ models with labelled estimated market energy are included and clearly tagged.
        const estimated = Boolean(model && model.state === "market_energy_estimated"
            && model.cost_basis === "delivery_and_estimated_market_energy");
        const baseComplete = Boolean(model
            && (estimated || (["modeled", "single_source"].includes(model.state)
                && model.cost_basis === "delivery_and_energy" && !list((model.energy || {}).market_pending).length))
            && level && !level.withheld && finite((before || {}).median) && finite((after || {}).median)
            && finite(before.n) && before.n > 0);
        const perGj = fuel === "gas" && level && level.per_gj && typeof level.per_gj === "object"
            && finite((level.per_gj.without_tax || {}).median) && finite((level.per_gj.with_tax || {}).median)
            ? level.per_gj : null;
        const complete = fuel === "gas" ? Boolean(baseComplete && perGj) : baseComplete;
        const unverified = Boolean(model && model.large_user && list(model.large_user.unverified).length);
        // Method 7T-1 (owner decisions 67 and 74, 2026-11-24): a territorial model's totals are before subsidies.
        const subsidies = model && model.subsidies && typeof model.subsidies === "object" ? model.subsidies : null;
        let state = ["YT", "NT", "NU"].includes(province)
            ? t("Not modelled yet (live tariffs are separate)") : t("No representative model");
        if (model && complete) {
            if (estimated) {
                state = before.n === 1 ? t("Single source - estimated market energy")
                    : t("Modeled - estimated market energy");
            } else if (model.state === "single_source") {
                state = subsidies ? t("Single source - before subsidies") : t("Single source");
            } else {
                state = subsidies ? t("Modeled - before subsidies") : t("Modeled");
            }
        } else if (model && fuel === "gas" && baseComplete && !perGj) {
            state = t("Not comparable (no $/GJ published)");
        } else if (model) {
            state = model.state === "market_energy_pending" ? t("Market energy pending - not a full cost")
                : t("Not computable at this usage - not a full cost");
        }
        return {
            province, model, structure, label, complete, estimated, unverified, state,
            before, after, level, subsidies, perGj, rank: null,
        };
    }

    // The published cost after automatic subsidies (before tax only), or why there is none; never recalculated here.
    function subsidyNote(item) {
        const { subsidies, level, complete } = item;
        if (!subsidies || !complete) return null;
        const afterSubsidy = (level && level.after_subsidy) || {};
        const stats = afterSubsidy.without_tax || {};
        let text;
        if (subsidies.after_subsidy !== true) {
            text = fill(t("Before subsidies only: {reason}"), { reason: subsidies.reason
                ? dataNode(subsidies, "reason") : t("no automatic subsidy with a published price applies.") });
        } else if (afterSubsidy.available === true && finite(stats.median)) {
            const amount = shared.money(stats.median);
            text = finite(stats.n)
                ? t("After automatic subsidies: {amount} before tax (median of {n}). Tax on subsidised bills is not shown "
                    + "yet.", { amount, n: stats.n })
                : t("After automatic subsidies: {amount} before tax. Tax on subsidised bills is not shown yet.", { amount });
        } else if (afterSubsidy.reason) {
            text = fill(t("After automatic subsidies: not available at this usage ({reason})."),
                { reason: dataNode(afterSubsidy, "reason") });
        } else {
            text = t("After automatic subsidies: not available at this usage.");
        }
        const note = el("p", text);
        note.className = "across-subsidy";
        return note;
    }

    function electricityRow(item) {
        const { province, model, label, complete, estimated, unverified, state, before, after } = item;
        const tr = el("tr");
        tr.dataset.province = province;
        const heading = el("th", shared.provinceNames[province]);
        heading.scope = "row";
        tr.append(heading, el("td", label));
        tr.append(el("td", complete ? shared.money(before.median) : "\u2014"),
            el("td", complete ? shared.money(after.median) : "\u2014"),
            el("td", finite((before || {}).n) ? String(before.n) : "\u2014"));
        const status = el("td", state);
        if (!complete) status.className = "across-incomplete";
        if (estimated && complete) status.append(" ", badge(t("Estimated energy")));
        if (unverified && complete) status.append(" ", badge(t("Unverified at 5 MW and above")));
        tr.append(status);
        const notes = el("td");
        const subsidy = subsidyNote(item);
        if (subsidy) notes.append(subsidy);
        if (model) notes.append(context(model));
        tr.append(notes);
        return tr;
    }

    function gasRow(item) {
        const { province, model, label, complete, state, before, after, level, perGj, rank } = item;
        const tr = el("tr");
        tr.dataset.province = province;
        if (rank != null) tr.dataset.rank = String(rank);
        tr.append(el("td", rank != null ? `#${rank}` : "\u2014"));
        const heading = el("th", shared.provinceNames[province]);
        heading.scope = "row";
        tr.append(heading, el("td", label));
        tr.append(
            el("td", complete ? perGjMoney(perGj.without_tax.median) : "\u2014"),
            el("td", complete ? perGjMoney(perGj.with_tax.median) : "\u2014"),
        );
        const nativeText = complete && level && finite(level.quantity) && level.unit
            ? t("{before} / {after} ({quantity} {unit})", {
                before: shared.money(before.median),
                after: shared.money(after.median),
                quantity: numberFormat().format(level.quantity),
                unit: unitDisplay(level.unit),
            })
            : "\u2014";
        tr.append(el("td", nativeText), el("td", complete ? conversionText(perGj) : "\u2014"),
            el("td", finite((before || {}).n) ? String(before.n) : "\u2014"));
        const status = el("td", state);
        if (!complete) status.className = "across-incomplete";
        tr.append(status);
        const notes = el("td");
        if (model) notes.append(context(model));
        tr.append(notes);
        return tr;
    }

    function axisStep(maxAbs, isGas) {
        if (isGas) return maxAbs <= 20 ? 5 : 10;
        if (maxAbs <= 500) return 50;
        if (maxAbs <= 5000) return 500;
        if (maxAbs <= 50000) return 5000;
        return 50000;
    }

    function chartTitleText(selection, taxed) {
        const { fuel, customer, levelDef } = selection;
        if (fuel === "electricity" && customer.id === "residential") {
            const usage = numberFormat().format(Number(levelDef.value));
            return taxed ? t("Monthly cost after tax and rebates at {kwh} kWh", { kwh: usage })
                : t("Monthly cost before tax and rebates at {kwh} kWh", { kwh: usage });
        }
        if (fuel === "gas") {
            const params = { customer: customer.label(), level: levelDef.label() };
            return taxed ? t("Natural gas price per GJ after tax and rebates: {customer}, {level}", params)
                : t("Natural gas price per GJ before tax and rebates: {customer}, {level}", params);
        }
        const params = { customer: customer.label(), level: levelDef.label() };
        return taxed ? t("Monthly electricity cost after tax and rebates: {customer} ({level})", params)
            : t("Monthly electricity cost before tax and rebates: {customer} ({level})", params);
    }

    function renderChart(rows, selection) {
        const taxed = byId("across-tax").value === "with_tax";
        const isGas = selection.fuel === "gas";
        const value = item => isGas
            ? (taxed ? item.perGj.with_tax : item.perGj.without_tax).median
            : (taxed ? item.after : item.before).median;
        const values = rows.filter(item => item.complete).map(value);
        const maxAbs = Math.max(0, ...values.map(v => Math.abs(v)));
        const step = axisStep(maxAbs, isGas);
        const lower = Math.floor(Math.min(0, ...values) / step) * step;
        const upper = Math.max(step, Math.ceil(Math.max(0, ...values) / step) * step);
        const span = upper - lower;
        const title = el("h3", chartTitleText(selection, taxed));
        title.id = "across-chart-title";
        const note = el("p", isGas
            ? t("CAD per GJ, ranked lowest to highest. All provinces use the same $/GJ scale. Monthly costs stay in "
                + "each utility's native billing unit (m\u00b3 or GJ) in the table below, with the heating value used.")
            : t("CAD per month. All provinces use the same dollar scale. Shades distinguish rate structures; "
                + "labels give their exact costs. Details and both tax amounts are below."));
        // One note per distinct explanation, with the rebate names in their own language (models.js rebateNote).
        const explained = new Map();
        rows.filter(item => item.complete).forEach(item => {
            const text = shared.rebateExplanation(item.level);
            if (text && !explained.has(text)) explained.set(text, item.level);
        });
        const extraNotes = [...explained.values()].map(level => shared.rebateNote(level));
        if (rows.some(item => item.complete && item.subsidies)) {
            const sub = el("p", t("Territorial bars show the published tariff cost before territorial subsidies (with tax "
                + "where selected). The cost after automatic subsidies, before tax, is in the table below."));
            sub.className = "rm-note across-subsidy-note";
            extraNotes.push(sub);
        }
        if (rows.some(item => item.complete && item.estimated)) {
            const est = el("p", t("Ontario and Alberta bars at this size include labelled estimated market energy from "
                + "the Representative Models view (not a billed tariff or retail quote)."));
            est.className = "rm-note across-estimated-note";
            extraNotes.push(est);
        }
        if (rows.some(item => item.complete && item.unverified)) {
            const unv = el("p", t("New Brunswick and Prince Edward Island classes at 5,000 kW and over are residual "
                + "general-service classes labelled unverified at 5 MW and above."));
            unv.className = "rm-note across-unverified-note";
            extraNotes.push(unv);
        }
        const axis = el("div");
        axis.className = "across-axis";
        axis.append(el("span", isGas ? perGjMoney(lower) : shared.money(lower)),
            el("span", isGas ? perGjMoney(upper) : shared.money(upper)));

        const groups = [];
        if (isGas) {
            // Gas: ranked order (one card per model row so rank #1, #2... stays visually unambiguous), then unmodelled.
            rows.forEach(item => {
                const group = el("section");
                group.className = "across-group";
                group.dataset.province = item.province;
                if (item.rank != null) group.dataset.rank = String(item.rank);
                group.style.setProperty("--province-color", `hsl(${HUES[item.province]}, 60%, 38%)`);
                const heading = el("h4");
                heading.className = "across-rank-heading";
                if (item.rank != null) {
                    const num = el("span", `#${item.rank}`);
                    num.className = "across-rank-num";
                    heading.append(num);
                }
                heading.append(el("span", shared.provinceNames[item.province]));
                group.append(heading);
                const line = el("div");
                line.className = "across-chart-row";
                line.dataset.structure = item.structure;
                line.append(el("span", item.label));
                if (!item.complete) {
                    const unavailable = el("span", item.state);
                    unavailable.className = "across-chart-unavailable";
                    line.append(unavailable);
                } else {
                    const amount = value(item);
                    const track = el("div");
                    track.className = "across-track";
                    track.setAttribute("aria-hidden", "true");
                    track.style.setProperty("--zero", `${-lower / span * 100}%`);
                    const bar = el("div");
                    bar.className = "across-bar";
                    bar.dataset.value = String(amount);
                    bar.style.left = `${(Math.min(0, amount) - lower) / span * 100}%`;
                    bar.style.width = `${Math.abs(amount) / span * 100}%`;
                    bar.style.backgroundColor = `hsl(${HUES[item.province]}, 60%, ${SHADES[item.structure] ?? 45}%)`;
                    track.append(bar);
                    const cost = el("span", perGjMoney(amount));
                    cost.className = "across-chart-value";
                    line.append(track, cost);
                }
                group.append(line);
                groups.push(group);
            });
        } else {
            for (const province of [...new Set(rows.map(item => item.province))]) {
                const group = el("section");
                group.className = "across-group";
                group.dataset.province = province;
                group.style.setProperty("--province-color", `hsl(${HUES[province]}, 60%, 38%)`);
                group.append(el("h4", shared.provinceNames[province]));
                for (const item of rows.filter(entry => entry.province === province)) {
                    const line = el("div");
                    line.className = "across-chart-row";
                    line.dataset.structure = item.structure;
                    const labelSpan = el("span", item.complete && item.subsidies
                        ? fill(t("{name} (before subsidies)"), { name: item.label }) : item.label);
                    if (item.complete && item.estimated) labelSpan.append(" ", badge(t("Estimated energy")));
                    line.append(labelSpan);
                    if (!item.complete) {
                        const unavailable = el("span", item.state);
                        unavailable.className = "across-chart-unavailable";
                        line.append(unavailable);
                    } else {
                        const amount = value(item);
                        const track = el("div");
                        track.className = "across-track";
                        track.setAttribute("aria-hidden", "true");
                        track.style.setProperty("--zero", `${-lower / span * 100}%`);
                        const bar = el("div");
                        bar.className = "across-bar";
                        bar.dataset.value = String(amount);
                        bar.style.left = `${(Math.min(0, amount) - lower) / span * 100}%`;
                        bar.style.width = `${Math.abs(amount) / span * 100}%`;
                        bar.style.backgroundColor = `hsl(${HUES[province]}, 60%, ${SHADES[item.structure] ?? 45}%)`;
                        track.append(bar);
                        const cost = el("span", shared.money(amount));
                        cost.className = "across-chart-value";
                        line.append(track, cost);
                    }
                    group.append(line);
                }
                groups.push(group);
            }
        }
        byId("across-chart").replaceChildren(title, note, ...extraNotes, axis, ...groups);
        // Named by its title only once the title exists: an empty section never points at a missing element.
        byId("across-chart").setAttribute("aria-labelledby", "across-chart-title");
    }

    function render() {
        const selection = currentSelection();
        const { fuel, customer, levelDef } = selection;
        const isGas = fuel === "gas";
        const taxed = byId("across-tax").value === "with_tax";
        const table = el("table");
        table.className = "rm-table across-table";
        const caption = isGas
            ? t("Natural gas ({customer}, {level}); ranked by published price per GJ, monthly costs in each "
                + "utility's native unit.", { customer: customer.label(), level: levelDef.label() })
            : customer.id === "residential"
                ? t("Residential electricity at {kwh} kWh/month; one row per jurisdiction and published "
                    + "rate structure. No cross-structure ranking.", { kwh: numberFormat().format(Number(levelDef.value)) })
                : t("Electricity ({customer}, {level}); one row per jurisdiction and published rate structure. "
                    + "No cross-structure ranking.", { customer: customer.label(), level: levelDef.label() });
        table.append(el("caption", caption));
        const thead = el("thead");
        const headers = el("tr");
        const headerTexts = isGas
            ? [t("Rank"), t("Jurisdiction"), t("Rate structure"), t("Before tax ($/GJ)"), t("With tax ($/GJ)"),
                t("Monthly cost (native unit)"), t("Conversion"), t("Contributors"), t("Status"), t("Context")]
            : [t("Jurisdiction"), t("Rate structure"), t("Before tax and rebates"), t("With tax and rebates"),
                t("Contributors"), t("Status"), t("Context")];
        headerTexts.forEach(text => {
            const th = el("th", text);
            th.scope = "col";
            headers.append(th);
        });
        thead.append(headers);
        const tbody = el("tbody");
        const rows = [];
        const models = list(data.models).filter(model => {
            const k = model && model.key;
            if (!k || k.fuel !== fuel || k.sector !== customer.sector || typeof k.structure !== "string") return false;
            return customer.band ? k.size_band === customer.band : !k.size_band;
        });
        // Jurisdictions in the alphabetical order of their names in the page language.
        const order = collator();
        const sortedProvinces = Object.keys(shared.provinceNames).sort((a, b) =>
            order.compare(shared.provinceNames[a], shared.provinceNames[b]));
        sortedProvinces.forEach(province => {
            const matches = models.filter(model => model.key.province === province)
                .sort((a, b) => order.compare(a.key.structure, b.key.structure));
            if (matches.length) matches.forEach(model => rows.push(rowData(province, model, selection)));
            else rows.push(rowData(province, null, selection));
        });
        let displayRows = rows;
        if (isGas) {
            const rankVal = item => (taxed ? item.perGj.with_tax : item.perGj.without_tax).median;
            const ranked = rows.filter(item => item.complete).sort((a, b) =>
                rankVal(a) - rankVal(b)
                || order.compare(shared.provinceNames[a.province], shared.provinceNames[b.province])
                || order.compare(a.label, b.label));
            ranked.forEach((item, index) => { item.rank = index + 1; });
            const unranked = rows.filter(item => !item.complete);
            displayRows = [...ranked, ...unranked];
        }
        displayRows.forEach(item => tbody.append(isGas ? gasRow(item) : electricityRow(item)));
        table.append(thead, tbody);
        byId("across-content").replaceChildren(table);
        renderChart(displayRows, selection);
        byId("across-asof").textContent = t("Data as of {date}; method version {version}.",
            { date: shared.formatDate(data.as_of), version: data.method_version });
    }

    function initSelectors() {
        const fuel = byId("across-fuel") && byId("across-fuel").value === "gas" ? "gas" : "electricity";
        populateCustomerOptions(fuel, "residential");
        const { customer } = currentSelection();
        populateUsageOptions(customer, fuel === "electricity" ? "1000" : "reference");
    }

    function load() {
        if (data) return;
        if (loading) return loading;
        byId("across-status").textContent = t("Loading representative models...");
        loading = shared.load().then(json => {
            data = json;
            render();
            byId("across-status").textContent = "";
        }).catch(error => {
            data = null;
            console.warn("Across-Canada models unavailable:", error);
            byId("across-content").replaceChildren();
            byId("across-chart").replaceChildren();
            byId("across-chart").removeAttribute("aria-labelledby");
            byId("across-status").textContent = t("Across-Canada comparisons are not available: the model file could not "
                + "be read. Reopen this tab to retry. Other views are not affected.");
        }).finally(() => { loading = null; });
        return loading;
    }

    initSelectors();
    document.querySelectorAll('[data-view="across-canada"]').forEach(button => button.addEventListener("click", load));
    if (byId("across-fuel")) {
        byId("across-fuel").addEventListener("change", () => {
            const fuel = byId("across-fuel").value === "gas" ? "gas" : "electricity";
            populateCustomerOptions(fuel, byId("across-customer").value);
            populateUsageOptions(currentSelection().customer);
            if (data) render();
        });
    }
    if (byId("across-customer")) {
        byId("across-customer").addEventListener("change", () => {
            populateUsageOptions(currentSelection().customer);
            if (data) render();
        });
    }
    byId("across-usage").addEventListener("change", () => { if (data) render(); });
    byId("across-tax").addEventListener("change", () => { if (data) render(); });
})();
