/**
 * Canada Utility Rates — Representative Models view (Phase 7F)
 *
 * Loads data/representative_models.json the first time the tab is opened and shows one model at a time:
 * cascading selectors, a state badge, a usage-level table with range bars, tax lines, method and coverage.
 * Models are comparison indicators (medians across utilities), never a rate anyone is billed.
 * Method 7S-2: the Ontario and Alberta 50-499 kW and 500-4,999 kW models include estimated market energy in the table,
 * labelled estimated, with an always-visible note on its price and assumptions (owner decisions 119-123, 2026-11-25).
 * Method 7S-3 (owner decisions 190-192, 2026-12-11): the 5,000 kW and over reference customer x1, with the same note for
 * Ontario and Alberta (the 500-4,999 kW shape scaled to x1, Ontario's Class B basis), an "unverified at 5 MW and above"
 * badge for the New Brunswick and PEI residual classes and a section with the disclosed ratchets and unpriced classes.
 * The DOM is built with createElement/textContent only, so no JSON string is ever parsed as HTML.
 *
 * Interface text, numbers and dates follow the page language (site/js/i18n.js; brief section 11, 2026-12-09). Source
 * evidence (utility, tariff and charge names, codes, quoted wording) and the texts the pipeline writes without a French
 * version ("<key>_fr") stay as published and are marked lang="en" on French pages.
 */

(function () {
    "use strict";

    const { t, tp, lang, locale, numberFormat, formatDay, formatMonth: monthYear, markSource, dataText } = window.CUC_I18N;

    const DATA_URL = "data/representative_models.json";
    const HISTORY_URL = "data/model_change_history.json";
    const FIELDS = ["province", "fuel", "segment", "structure"];
    const SELECT_IDS = {
        province: "models-province", fuel: "models-fuel", segment: "models-segment", structure: "models-structure",
    };
    const DEFAULTS = { province: "ON", fuel: "electricity", segment: "residential", structure: "tou" };
    const DEFAULT_LEVEL_ID = "typical";

    const PROVINCE_NAMES = {
        BC: t("British Columbia"), AB: t("Alberta"), SK: t("Saskatchewan"),
        MB: t("Manitoba"), ON: t("Ontario"), QC: t("Quebec"),
        NB: t("New Brunswick"), NS: t("Nova Scotia"), PE: t("Prince Edward Island"),
        NL: t("Newfoundland & Labrador"), YT: t("Yukon"),
        NT: t("Northwest Territories"), NU: t("Nunavut"),
    };
    const FUEL_LABELS = { electricity: t("Electricity"), gas: t("Natural gas") };
    // The fuel inside a sentence ("7 Ontario electricity utilities have live tariffs").
    const FUEL_WORDS = { electricity: t("electricity"), gas: t("gas") };
    // Names of the model key's codes: the selector options when a model label does not read
    // "<province fuel> - <sector> - <structure>", and every name on a French page without the pipeline's French label.
    const SEGMENT_LABELS = {
        residential: t("Residential"),
        commercial_small: t("Commercial under 50 kW"),
        commercial_medium: t("Commercial 50-499 kW"),
        commercial_large: t("Commercial 500-4,999 kW"),
        commercial_xlarge: t("Commercial 5,000 kW and over"),
    };
    // Commercial gas models are sized by building (method 7D-2), not by kW.
    const GAS_SEGMENT_LABELS = {
        commercial_small: t("Commercial small building"), commercial_medium: t("Commercial mid-size building"),
    };
    const STRUCTURE_LABELS = {
        tou: t("Time-of-use (TOU)"), ulo: t("Ultra-low overnight (ULO)"), tiered: t("Tiered"), flat: t("Flat"),
        demand: t("Demand-billed"),
    };
    const STATE_BADGE_CLASS = {
        modeled: "rm-badge",
        single_source: "rm-badge rm-badge-caution",
        market_energy_pending: "rm-badge rm-badge-caution",
        market_energy_estimated: "rm-badge rm-badge-caution",
    };
    // The cost basis in words; a not-computable model's basis is "none".
    const COST_BASIS_LABELS = {
        delivery_and_energy: t("Delivery and energy charges"),
        delivery_only_market_energy_pending: t("Delivery charges only; market-priced energy is pending"),
        delivery_and_estimated_market_energy: t("Delivery charges plus estimated market energy (not live)"),
        delivery_only_no_energy_component: t("Delivery charges only; the tariffs publish no energy charge"),
        none: t("None"),
    };
    const TAX_BASE_TEXT = {
        pre_tax_subtotal: t("pre-tax subtotal"),
        pre_rebate_subtotal: t("pre-rebate subtotal"),
        energy_charge_subtotal: t("energy charge subtotal"),
    };
    const DEFAULT_NOUN = { singular: "utility", plural: "utilities" };
    // coverage.contributor_noun is one of these words (pipeline/representative_models.py); another word shows as written.
    const NOUN_LABELS = {
        utility: t("utility"), utilities: t("utilities"), distributor: t("distributor"), distributors: t("distributors"),
        "service area": t("service area"), "service areas": t("service areas"),
    };
    const HEATING_TEXT = { Electricity: t("Electric"), NaturalGas: t("Natural gas") };
    // The model change log's codes (pipeline/model_monitoring.py) in words; another code shows humanized.
    const CHANGE_CATEGORY_LABELS = {
        inputs: t("Inputs"), structure: t("Structure"), level: t("Level"), model_added: t("Model added"),
        model_removed: t("Model removed"),
    };
    const COMPARISON_LABELS = {
        comparable: t("Comparable"), basis_changed: t("Basis changed"), availability_changed: t("Availability changed"),
        from_zero: t("From zero"), unchanged_zero: t("Unchanged zero"),
    };
    const FIELD_LABELS = {
        after_subsidy: t("After subsidy"), assumptions: t("Assumptions"), available: t("Available"),
        block_periods: t("Block periods"), buckets: t("Buckets"), closest_utility: t("Closest utility"),
        cost_basis: t("Cost basis"), coverage: t("Coverage"), energy: t("Energy"), exclusions: t("Exclusions"),
        fixed_charge_variants: t("Fixed charge variants"), id: t("Id"), input_fingerprints: t("Input fingerprints"),
        interim: t("Interim"), key: t("Key"), kw: t("Kw"), kwh: t("Kwh"), label: t("Label"),
        market_energy_cost: t("Market energy cost"), market_energy_estimate: t("Market energy estimate"),
        market_energy_per_kwh: t("Market energy per kwh"), metadata: t("Metadata"), method: t("Method"),
        method_version: t("Method version"), outliers: t("Outliers"), percentage_riders: t("Percentage riders"),
        price_per_kwh: t("Price per kwh"), profile_backed: t("Profile backed"), province: t("Province"),
        provenance: t("Provenance"), quantity: t("Quantity"), reason: t("Reason"),
        reference_customer: t("Reference customer"), required_contributors: t("Required contributors"), role: t("Role"),
        scope: t("Scope"), shared_rate_books: t("Shared rate books"), sources: t("Sources"), state: t("State"),
        subsidies: t("Subsidies"), tiers: t("Tiers"), tou: t("Tou"), unit: t("Unit"), utilities: t("Utilities"),
        warnings: t("Warnings"), window: t("Window"), with_tax: t("With tax"), withheld: t("Withheld"),
        without_tax: t("Without tax"),
    };
    const DASH = "\u2014";

    const moneyFormat = numberFormat({ style: "currency", currency: "CAD" });
    const decimalFormat = numberFormat({ maximumFractionDigits: 2 });
    const centsFormat = numberFormat({ minimumFractionDigits: 2, maximumFractionDigits: 2 });
    // A load factor in percent with one decimal ("70.4").
    const tenthFormat = numberFormat({ minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const deviationFormat = numberFormat({ minimumFractionDigits: 1, maximumFractionDigits: 2, signDisplay: "exceptZero" });
    // A stored percentage as written (a subsidy's -25), without grouping.
    const plainFormat = numberFormat({ useGrouping: false, maximumFractionDigits: 6 });
    const plural = new Intl.PluralRules(locale);

    let dataLoading = null;
    let loading = null;
    let data = null;
    let models = [];
    let activeModel = null;
    let history = null;
    let historyLoading = null;
    let historyError = null;
    const selection = {};

    // ── Helpers ───────────────────────────────────────────────

    function byId(id) {
        return document.getElementById(id);
    }

    function nodes(value) {
        return [value].flat(Infinity).filter(item => item != null);
    }

    // text: a string, an element, or a list of both (from fill()).
    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (Array.isArray(text) || text instanceof Node) node.append(...nodes(text));
        else if (text != null) node.textContent = text;
        return node;
    }

    function textOf(value) {
        return nodes(value).map(item => (item instanceof Node ? item.textContent : String(item))).join("");
    }

    // Source text inside interface text (a name, a code, wording the pipeline wrote): on a French page its own element,
    // marked lang="en" so screen readers read it in English (WCAG 3.1.2); plain text on an English page.
    function src(text, source = true) {
        const value = text == null ? "" : String(text);
        return source && lang !== "en" && value ? markSource(el("span", null, value)) : value;
    }

    function sourced(node, source = true) {
        if (source) markSource(node);
        return node;
    }

    // A text the pipeline writes for this page: its French version ("<key>_fr") on a French page when the pipeline wrote
    // one, otherwise the English text, marked as source.
    function dataNode(record, key) {
        const value = dataText(record, key);
        return src(value.text, value.source);
    }

    function dataEl(tag, className, record, key) {
        const value = dataText(record, key);
        return sourced(el(tag, className, value.text), value.source);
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

    // "A, B and C" in the page language; the names may be elements (source text).
    function joinNames(names) {
        if (names.length < 2) return names.slice();
        return fill(t("{first} and {second}"), {
            first: joinWith(names.slice(0, -1), ", "), second: names[names.length - 1],
        });
    }

    // "A and B and C", "A or B or C": every pair joined by the word.
    function andList(items) {
        return items.slice(1).reduce((all, item) => fill(t("{first} and {second}"), { first: all, second: item }),
            items.slice(0, 1));
    }

    function orList(items) {
        return items.slice(1).reduce((all, item) => fill(t("{first} or {second}"), { first: all, second: item }),
            items.slice(0, 1));
    }

    function setHidden(id, hidden) {
        const node = byId(id);
        if (node) node.classList.toggle("hidden", hidden);
    }

    function list(value) {
        return Array.isArray(value) ? value.filter(item => item != null) : [];
    }

    function isNum(value) {
        return typeof value === "number" && Number.isFinite(value);
    }

    function money(value) {
        return isNum(value) ? moneyFormat.format(value) : DASH;
    }

    function moneyRange(low, high) {
        return isNum(low) && isNum(high) ? `${money(low)}\u2013${money(high)}` : DASH;
    }

    function deviation(value) {
        return isNum(value) ? t("{value}%", { value: deviationFormat.format(value) }) : t("n/a");
    }

    function sentenceCase(text) {
        const value = String(text || "");
        return value.charAt(0).toUpperCase() + value.slice(1);
    }

    function lowerFirst(text) {
        const value = String(text || "");
        return value.charAt(0).toLocaleLowerCase(locale) + value.slice(1);
    }

    function humanize(text) {
        return sentenceCase(String(text || "").replace(/_/g, " "));
    }

    // "YYYY-MM-DD..." is read by hand (site/js/i18n.js formatDay), so the browser time zone cannot shift the day.
    function formatDate(iso) {
        return formatDay(iso, "long");
    }

    function formatMonth(key) {
        const match = /^(\d{4})-(\d{2})/.exec(String(key || ""));
        const month = match ? Number(match[2]) : 0;
        return month >= 1 && month <= 12 ? monthYear(match[1], month, "long") : String(key || "");
    }

    // Both views explain published reductions using applied lines, without recalculating taxes.
    function rebateParts(level) {
        const withTax = level.with_tax || {};
        const without = (level.without_tax || {}).median;
        const rebates = list(withTax.lines).filter(line => line.kind === "rebate" && line.name)
            .map(line => dataNode(line, "name"));
        if (!rebates.length || !isNum(withTax.median) || !isNum(without) || withTax.median >= without) return null;
        return [t("Rebates can exceed sales taxes, making the total with tax and rebates lower than the amount before tax "
            + "and rebates."), " ", ...fill(t("Applied rebates: {rebates}."), { rebates: joinNames(rebates) })];
    }

    function rebateExplanation(level) {
        const parts = rebateParts(level);
        return parts ? textOf(parts) : "";
    }

    // The explanation as a note beside the prices, the rebate names in their own language.
    function rebateNote(level) {
        const parts = rebateParts(level);
        return parts ? el("p", "rm-note rm-rebate-note", parts) : null;
    }

    // coverage.contributor_noun names what a model counts once (a distributor, an Alberta service area...).
    function nounOf(model) {
        const noun = (model.coverage || {}).contributor_noun || {};
        const ok = value => typeof value === "string" && value.trim() !== "";
        return ok(noun.singular) && ok(noun.plural) ? { singular: noun.singular, plural: noun.plural } : DEFAULT_NOUN;
    }

    function nounText(word) {
        return NOUN_LABELS[word] || word;
    }

    // The singular for one in English, for zero and one in French (the page language's plural rules).
    function nounFor(count, noun) {
        return nounText(plural.select(count) === "one" ? noun.singular : noun.plural);
    }

    function sourceLink(url) {
        if (typeof url !== "string" || !/^https?:\/\//i.test(url)) return null;
        const link = el("a", null, t("(source)"));
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener";
        return link;
    }

    function usageText(level) {
        const parts = [];
        if (isNum(level.kwh)) parts.push(`${decimalFormat.format(level.kwh)} kWh`);
        if (isNum(level.kw)) parts.push(`${decimalFormat.format(level.kw)} kW`);
        if (isNum(level.quantity)) {
            // Phase 7D gas levels are in each utility's native billing unit (never converted between m³ and GJ).
            const quantity = decimalFormat.format(level.quantity);
            if (level.unit === "m3") parts.push(t("{quantity} m\u00b3", { quantity }));
            else if (level.unit === "GJ") parts.push(t("{quantity} GJ", { quantity }));
            else parts.push(`${quantity} ${level.unit || ""}`.trim());
        }
        if (!parts.length) return t("Level {id}", { id: level.id || "?" });
        return parts.reduce((usage, demand) => t("{usage} at {demand}", { usage, demand }));
    }

    // "(reference)" for a reference level (residential electricity since 7D-2 and every gas set), "(typical)" for the
    // electricity default level of a file without roles.
    function levelLabel(level) {
        const usage = usageText(level);
        if (level.role === "reference") return fill(t("{usage} (reference)"), { usage });
        if (level.id === DEFAULT_LEVEL_ID && !level.role) return fill(t("{usage} (typical)"), { usage });
        return [usage];
    }

    // ── Loading ───────────────────────────────────────────────

    function usableModels(json) {
        if (!json || typeof json !== "object" || typeof json.method_version !== "string" || !json.method_version
            || !Array.isArray(json.models)) {
            return [];
        }
        return json.models.filter(model => model && typeof model === "object" && model.key
            && typeof model.key === "object"
            && ["province", "fuel", "sector", "structure"].every(f => typeof model.key[f] === "string" && model.key[f]));
    }

    function loadData() {
        if (dataLoading) return dataLoading;
        dataLoading = fetch(DATA_URL)
            .then(response => {
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                return response.json();
            })
            .then(json => {
                const usable = usableModels(json);
                if (usable.length === 0) throw new Error("missing method_version or models");
                return json;
            })
            .catch(error => {
                dataLoading = null;
                throw error;
            });
        return dataLoading;
    }

    function load() {
        if (loading) return loading;
        setHidden("models-loading", false);
        loading = loadData()
            .then(json => {
                data = json;
                models = usableModels(json);
                setHidden("models-notice", true);
                setHidden("models-content", false);
                renderBanner();
                resetFrom(0);
                renderModel();
                loadHistory();
            })
            .catch(error => {
                loading = null;
                showUnavailable(error);
            })
            .finally(() => setHidden("models-loading", true));
        return loading;
    }

    function showUnavailable(error) {
        console.warn("Representative models unavailable:", error);
        const notice = byId("models-notice");
        if (notice) {
            notice.textContent = t("Representative models are not available: the models file is missing or could not be "
                + "read. The other views are not affected.");
        }
        setHidden("models-notice", false);
        setHidden("models-content", true);
    }

    function renderBanner() {
        const target = byId("models-asof");
        if (!target) return;
        const version = data.method_version;
        target.textContent = ` ${data.as_of
            ? t("Data as of {date}; method version {version}.", { date: formatDate(data.as_of), version })
            : t("method version {version}.", { version })}`;
    }

    function validateHistory(json) {
        const refresh = json && json.last_refresh;
        const snapshot = json && json.baseline && json.baseline.snapshot;
        if (!json || json.version !== 1 || !refresh || !snapshot || !snapshot.models
            || !json.last_changed || !json.policy || json.policy.material_after_tax_percent !== 5
            || json.policy.synthetic_excluded !== true || !Array.isArray(json.events) || !json.events.length
            || refresh.generated_at !== data.generated_at || refresh.as_of !== data.as_of
            || refresh.method_version !== data.method_version
            || !Number.isFinite(Date.parse(refresh.checked_at))
            || !Number.isFinite(Date.parse(json.tracking_started_at))
            || Object.keys(snapshot.models).length !== models.length) {
            throw new Error("history does not match this model generation");
        }
        for (const model of models) {
            const saved = snapshot.models[model.id];
            if (!saved || saved.base.state !== model.state || saved.base.cost_basis !== model.cost_basis
                || ["province", "fuel", "sector", "structure", "size_band"].some(key => saved.base.key[key] !== model.key[key])
                || Object.keys(saved.base.levels).length !== list(model.levels).length) {
                throw new Error("history model identities do not match");
            }
            for (const level of list(model.levels)) {
                const prior = saved.base.levels[level.id];
                if (!prior || ["kwh", "kw", "quantity", "unit", "role"].some(key => prior[key] !== level[key])
                    || ["without_tax", "with_tax"].some(key => !prior[key] || !level[key]
                    || prior[key].median !== level[key].median)) {
                    throw new Error("history usage or costs do not match");
                }
                const benchmark = level.market_benchmark;
                const savedBenchmark = saved.benchmark.levels[level.id];
                if (Boolean(benchmark) !== Boolean(savedBenchmark) || (benchmark
                    && (benchmark.available !== savedBenchmark.available
                        || (benchmark.available && ["without_tax", "with_tax"].some(
                            key => !savedBenchmark[key] || !benchmark[key]
                                || savedBenchmark[key].median !== benchmark[key].median))))) {
                    throw new Error("observed benchmark history does not match");
                }
            }
            if (!(model.id in json.last_changed)
                || (json.last_changed[model.id] !== null && !Number.isFinite(Date.parse(json.last_changed[model.id])))) {
                throw new Error("invalid last-change date");
            }
        }
        const changedDates = Object.fromEntries(models.map(model => [model.id, null]));
        for (const event of json.events) {
            if (!Number.isFinite(Date.parse(event.recorded_at)) || !Array.isArray(event.changes)
                || !["baseline", "refresh"].includes(event.kind)) throw new Error("invalid change event");
            for (const change of event.changes) {
                if (!["inputs", "structure", "level", "model_added", "model_removed"].includes(change.category)
                    || (change.model_id !== null && typeof change.model_id !== "string")
                    || typeof change.material !== "boolean") throw new Error("invalid model change");
                if (change.category === "level" && (!["base", "benchmark"].includes(change.kind)
                    || typeof change.level_id !== "string"
                    || (change.after_tax_percent !== null && !isNum(change.after_tax_percent)))) {
                    throw new Error("invalid level change");
                }
                if (change.model_id !== null) changedDates[change.model_id] = event.recorded_at;
            }
        }
        if (Object.keys(json.last_changed).length !== Object.keys(changedDates).length
            || Object.keys(changedDates).some(id => json.last_changed[id] !== changedDates[id])) {
            throw new Error("last-change dates do not match the events");
        }
        return json;
    }

    function loadHistory() {
        if (historyLoading) return historyLoading;
        historyError = null;
        renderHistory();
        // This optional fetch never participates in the model-data promise shared with Across-Canada.
        historyLoading = fetch(HISTORY_URL, { cache: "no-cache" })
            .then(response => {
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                return response.json();
            })
            .then(json => { history = validateHistory(json); })
            .catch(error => {
                console.warn("Model change history unavailable:", error);
                history = null;
                historyError = t("Change history is unavailable or does not match the loaded models. The model prices "
                    + "remain available. Retry history or reload the page.");
            })
            .finally(() => {
                historyLoading = null;
                renderHistory();
            });
        return historyLoading;
    }

    function renderHistory() {
        if (!activeModel) return;
        const lastChanged = byId("models-last-changed");
        const notice = byId("models-history-notice");
        const target = byId("models-history-events");
        const retry = byId("models-history-retry");
        retry.onclick = loadHistory;
        byId("models-history-scope").onchange = renderHistory;
        target.replaceChildren();
        retry.classList.toggle("hidden", !historyError);
        if (!history) {
            lastChanged.textContent = historyError ? t("Last changed: history unavailable.") : t("Loading change history...");
            notice.textContent = historyError || t("Loading change history...");
            return;
        }
        const changed = history.last_changed[activeModel.id];
        lastChanged.textContent = changed ? t("Last changed: {date}.", { date: formatDate(changed) })
            : t("Last changed: not yet observed; tracking began {date}.", { date: formatDate(history.tracking_started_at) });
        notice.textContent = t("Change comparison last checked {date}. Material means a 5% or greater change in the median "
            + "with tax and rebates. Smaller and structural changes are also recorded. Simulated estimates are excluded.",
        { date: formatDate(history.last_refresh.checked_at) });
        const all = byId("models-history-scope").value === "all";
        for (const event of [...history.events].reverse()) {
            const changes = event.changes.filter(change => all || change.model_id === null || change.model_id === activeModel.id);
            if (!changes.length && event.kind !== "baseline" && !event.history_gap) continue;
            const section = el("section", "rm-history-event");
            section.append(el("h4", null, formatDate(event.recorded_at)));
            if (event.kind === "baseline") section.append(el("p", null, t("Tracking started. Earlier changes are unknown.")));
            if (event.history_gap) section.append(el("p", "rm-history-warning",
                t("History gap: one or more refreshes were not recorded. These changes compare with the last recorded "
                    + "baseline, not every intermediate refresh.")));
            const rows = el("ul");
            for (const change of changes) {
                const row = el("li");
                row.append(el("span", null, changeText(change)));
                if (change.material) row.append(el("strong", "rm-history-material", ` ${t("Material after-tax change")}`));
                rows.append(row);
            }
            section.append(rows);
            const source = sourceLink(event.run && event.run.url);
            if (source) {
                source.textContent = t("Refresh evidence");
                source.className = "rm-evidence-link";
                section.append(source);
            }
            target.append(section);
        }
    }

    // One recorded change in words; amounts are the saved ones, never recalculated.
    function changeText(change) {
        const found = change.model_id ? models.find(model => model.id === change.model_id) : null;
        const id = change.model_id ? change.model_id.replace(/\|/g, " / ") : "";
        const name = !change.model_id ? t("Shared model inputs") : found ? modelTitle(found, id) : id;
        let parts = fill(t("{model}: {change}"), {
            model: name, change: CHANGE_CATEGORY_LABELS[change.category] || humanize(change.category),
        });
        if (change.category === "level") {
            const before = change.before && change.before.with_tax;
            const after = change.after && change.after.with_tax;
            const params = {
                model: name, level: src(change.level_id),
                kind: change.kind === "benchmark" ? t("observed historical benchmark") : t("base model"),
                before: money(before && before.median), after: money(after && after.median),
                percent: isNum(change.after_tax_percent) ? deviation(change.after_tax_percent) : "",
                comparison: COMPARISON_LABELS[change.comparison] || humanize(change.comparison),
            };
            parts = fill(isNum(change.after_tax_percent)
                ? t("{model} - {level} ({kind}): with tax and rebates {before} to {after} ({percent})")
                : t("{model} - {level} ({kind}): with tax and rebates {before} to {after}; {comparison} (no comparable "
                    + "percentage)"), params);
            if (change.before && change.after) {
                parts.push(t("; before tax and rebates {before} to {after}", {
                    before: money((change.before.without_tax || {}).median),
                    after: money((change.after.without_tax || {}).median),
                }));
                if (list(change.fields).some(field => ["kwh", "kw", "quantity", "unit"].includes(field))) {
                    parts.push(...fill(t("; usage {before} to {after}"), {
                        before: usageText(change.before), after: usageText(change.after),
                    }));
                }
            }
        }
        if (list(change.fields).length) {
            parts.push(...fill(t(". Changed: {fields}"), {
                fields: joinWith(change.fields.map(field => FIELD_LABELS[field] || humanize(field)), ", "),
            }));
        }
        parts.push(".");
        return parts;
    }

    // ── Cascading selectors ───────────────────────────────────

    function valueOf(model, field) {
        if (field !== "segment") return model.key[field];
        return model.key.size_band ? `${model.key.sector}|${model.key.size_band}` : model.key.sector;
    }

    function segmentLabel(model) {
        const key = model.key.size_band || model.key.sector;
        return (model.key.fuel === "gas" && GAS_SEGMENT_LABELS[key]) || SEGMENT_LABELS[key] || humanize(key);
    }

    function labelParts(model) {
        // A French page without the pipeline's French label names the options from the model key instead.
        if (dataText(model, "label").source) return {};
        const label = String((lang === "fr" ? model.label_fr : model.label) || "");
        const first = label.indexOf(" - ");
        const last = label.lastIndexOf(" - ");
        if (first < 0 || last <= first) return {};
        // Each part is a pipeline text of its own: it gets the French spacing (and, in the test-only pseudo language, its
        // own markers) once split, so a part never loses them.
        const part = text => (lang === "fr" ? dataText({ text, text_fr: text }, "text").text : text);
        return { segment: part(label.slice(first + 3, last)), structure: part(label.slice(last + 3)) };
    }

    function optionLabel(field, value, model) {
        if (field === "province") return PROVINCE_NAMES[value] || value;
        if (field === "fuel") return FUEL_LABELS[value] || humanize(value);
        const fromLabel = labelParts(model)[field];
        if (fromLabel) return sentenceCase(fromLabel.replace(/>=/g, "\u2265").replace(/<=/g, "\u2264"));
        if (field === "segment") return segmentLabel(model);
        return STRUCTURE_LABELS[value] || humanize(value);
    }

    // The model's name: the pipeline's label (its French "label_fr" on a French page); on a French page without one, the
    // name built from the model key, whose codes all have interface names.
    function modelTitle(model, fallback) {
        const label = dataText(model, "label");
        if (!label.source) return [label.text || fallback];
        const key = model.key;
        return fill(t("{province} {fuel} - {segment} - {structure}"), {
            province: PROVINCE_NAMES[key.province] || key.province,
            fuel: lowerFirst(FUEL_LABELS[key.fuel] || humanize(key.fuel)),
            segment: lowerFirst(segmentLabel(model)),
            structure: lowerFirst(STRUCTURE_LABELS[key.structure] || humanize(key.structure)),
        });
    }

    function optionsAt(depth) {
        const field = FIELDS[depth];
        const options = new Map();
        models
            .filter(model => FIELDS.slice(0, depth).every(f => valueOf(model, f) === selection[f]))
            .forEach(model => {
                const value = valueOf(model, field);
                if (!options.has(value)) options.set(value, optionLabel(field, value, model));
            });
        return options;
    }

    // Lower selectors fall back to the default when it is offered, otherwise to the first option.
    function resetFrom(depth) {
        for (let d = depth; d < FIELDS.length; d += 1) {
            const field = FIELDS[d];
            const options = optionsAt(d);
            selection[field] = options.has(DEFAULTS[field]) ? DEFAULTS[field] : options.keys().next().value;
            const select = byId(SELECT_IDS[field]);
            select.replaceChildren(...[...options].map(([value, label]) => new Option(label, value)));
            select.value = selection[field];
        }
    }

    function onSelect(depth) {
        try {
            selection[FIELDS[depth]] = byId(SELECT_IDS[FIELDS[depth]]).value;
            resetFrom(depth + 1);
            renderModel();
        } catch (error) {
            showUnavailable(error);
        }
    }

    // ── Model rendering ───────────────────────────────────────

    function renderModel() {
        const model = models.find(m => FIELDS.every(f => valueOf(m, f) === selection[f]));
        if (!model) throw new Error("no model matches the selection");
        activeModel = model;
        const levels = list(model.levels).filter(level => typeof level === "object");
        const typical = levels.findIndex(level => level.id === DEFAULT_LEVEL_ID || level.role === "reference");
        const highlight = typical >= 0 ? typical : Math.floor((levels.length - 1) / 2);
        byId("models-title").replaceChildren(...nodes(modelTitle(model, model.id || t("Representative model"))));
        renderBadge(model, levels);
        renderTable(model, levels, highlight);
        renderNotes(model, levels[highlight] || null);
        renderHistory();
    }

    function renderBadge(model, levels) {
        const badge = byId("models-badge");
        badge.className = STATE_BADGE_CLASS[model.state] || "rm-badge rm-badge-alert";
        badge.replaceChildren(...nodes(stateText(model, levels)));
        // Owner decision 72 (2026-11-24): interim rates are included and labelled.
        const interim = byId("models-interim");
        if (interim) {
            const utilities = [...new Set(list(model.interim).map(row => row.utility).filter(Boolean))];
            interim.replaceChildren(...nodes(utilities.length
                ? fill(t("Interim rates: {utilities}"), { utilities: joinNames(utilities.map(name => src(name))) }) : []));
            interim.classList.toggle("hidden", utilities.length === 0);
        }
        // Owner decision 190 (2026-12-11, D10): the New Brunswick and PEI residual classes priced at 5,000 kW and over
        // without evidence of a building that large on them are labelled beside the state badge.
        const unverified = unverifiedBadge(interim);
        if (unverified) {
            const names = [...new Set(list((model.large_user || {}).unverified).map(item => item && item.utility)
                .filter(name => typeof name === "string" && name))];
            unverified.replaceChildren(...nodes(names.length ? fill(t("Unverified at 5 MW and above: {utilities}"), {
                utilities: joinNames(names.map(name => src(name))),
            }) : []));
            unverified.classList.toggle("hidden", names.length === 0);
        }
        const reasons = model.state === "not_computable" ? notComputableReasons(model) : [];
        const target = byId("models-reasons");
        target.replaceChildren(...nodes(reasons.length ? fill(t("Reasons: {reasons}"), {
            reasons: joinWith(reasons.map(reason => src(reason.text, reason.source)), "; "),
        }) : []));
        target.classList.toggle("hidden", reasons.length === 0);
    }

    // The unverified label's badge sits beside the interim one; it is created here so the page markup stays unchanged.
    function unverifiedBadge(after) {
        let badge = byId("models-unverified");
        if (!badge && after && after.parentNode) {
            badge = el("span", "rm-badge rm-badge-caution hidden");
            badge.id = "models-unverified";
            after.after(badge);
        }
        return badge;
    }

    function stateText(model, levels) {
        switch (model.state) {
            case "modeled": {
                const contributing = (model.coverage || {}).utilities_contributing;
                const n = isNum(contributing) ? contributing
                    : Math.max(0, ...levels.map(level => (level.without_tax || {}).n).filter(isNum));
                const noun = nounOf(model);
                return n ? fill(t("Median of {n} {noun}"), { n: String(n), noun: nounFor(n, noun) })
                    : fill(t("Median across {nouns}"), { nouns: nounText(noun.plural) });
            }
            case "single_source":
                return [t("Single source")];
            case "market_energy_pending":
                return [t("Delivery charges only: market energy pending")];
            case "market_energy_estimated": {
                const contributing = (model.coverage || {}).utilities_contributing;
                const noun = nounOf(model);
                return isNum(contributing) && contributing
                    ? fill(t("Median of {n} {noun}, with estimated market energy"), {
                        n: String(contributing), noun: nounFor(contributing, noun),
                    })
                    : [t("Includes estimated market energy")];
            }
            case "not_computable":
                return [t("Not computable")];
            default:
                return [model.state ? humanize(model.state) : t("Unknown state")];
        }
    }

    function notComputableReasons(model) {
        const reasons = [];
        list(model.exclusions).forEach(item => {
            if ((item.scope === "record" || item.scope === "utility") && typeof item.reason === "string" && item.reason) {
                const reason = dataText(item, "reason");
                if (!reasons.some(known => known.text === reason.text)) reasons.push(reason);
            }
        });
        return reasons.slice(0, 3);
    }

    function renderTable(model, levels, highlight) {
        const wrap = byId("models-table-wrap");
        wrap.replaceChildren();
        if (levels.length === 0) {
            wrap.append(el("p", "section-desc", t("No usage level is defined for this group yet, so no monthly cost is "
                + "modeled; see the method below.")));
            return;
        }
        const noun = nounOf(model);
        const explained = new Map();
        levels.forEach(level => {
            const text = rebateExplanation(level);
            if (text && !explained.has(text)) explained.set(text, level);
        });
        explained.forEach(level => wrap.append(rebateNote(level)));
        const table = el("table", "rm-table");
        const caption = fill(t("Modeled monthly cost in Canadian dollars at each usage level. Spread, closest {noun} and "
            + "outliers are based on costs before tax and rebates."), { noun: nounText(noun.singular) });
        // Decision 119: estimated market energy is part of these numbers, so the caption says so.
        if (model.state === "market_energy_estimated") {
            caption.push(" ", t("Includes estimated market energy, not live: see \u201cMarket energy in this model\u201d "
                + "below."));
        }
        table.append(el("caption", null, caption));
        const headRow = el("tr");
        [
            t("Monthly usage"), t("Median before tax and rebates"), t("Median with tax and rebates"),
            fill(t("{nouns} (n)"), { nouns: sentenceCase(nounText(noun.plural)) }),
            t("Middle half (p25\u2013p75)"), t("Range (min\u2013max)"), t("Closest to median"), t("Outliers"),
        ].forEach(text => {
            const th = el("th", null, text);
            th.scope = "col";
            headRow.append(th);
        });
        const thead = el("thead");
        thead.append(headRow);
        const tbody = el("tbody");
        levels.forEach((level, index) => tbody.append(levelRow(level, index === highlight)));
        table.append(thead, tbody);
        wrap.append(table);
        const subsidies = subsidyBlock(model, levels, highlight);
        if (subsidies) wrap.append(subsidies);
    }

    function cell(text, className, column) {
        const td = el("td", className, text);
        if (column) td.dataset.col = column;
        return td;
    }

    function levelRow(level, highlighted) {
        const without = level.without_tax || {};
        const withTax = level.with_tax || {};
        const row = el("tr", highlighted ? "rm-row-highlight" : null);
        const usage = el("th", null, usageText(level));
        usage.scope = "row";
        // Owner decision 29 (2026-11-20): reference and sensitivity tags for every level that has a role.
        if (level.role === "reference") usage.append(" ", el("span", "rm-tag", t("Reference")));
        else if (level.role === "sensitivity") usage.append(" ", el("span", "rm-tag", t("Sensitivity")));
        else if (level.id === DEFAULT_LEVEL_ID) usage.append(" ", el("span", "rm-tag", t("Typical")));
        const estimate = level.market_energy_estimate;
        if (estimate && typeof estimate === "object" && isNum(estimate.cost)) {
            usage.append(" ", el("span", "rm-tag rm-tag-estimated", t("Estimated energy")));
        }
        const range = cell(moneyRange(without.min, without.max), "rm-num");
        const bar = rangeBar(without);
        if (bar) range.append(bar);
        row.append(
            usage,
            cell(money(without.median), "rm-num", "without"),
            cell(money(withTax.median), "rm-num", "with"),
            cell(isNum(without.n) ? String(without.n) : DASH, "rm-num"),
            cell(moneyRange(without.p25, without.p75), "rm-num"),
            range,
            closestCell(level.closest_utility),
            outliersCell(level.outliers),
        );
        return row;
    }

    // Decorative: min-max track, p25-p75 box and median tick, scaled to the level's own range.
    function rangeBar(stats) {
        const { min, p25, median, p75, max } = stats;
        if (![min, p25, median, p75, max].every(isNum)) return null;
        const span = max - min;
        const position = value => (span > 0 ? ((value - min) / span) * 100 : 50);
        const bar = el("span", "rm-bar");
        bar.setAttribute("aria-hidden", "true");
        const box = el("span", "rm-bar-box");
        box.style.left = `${position(p25)}%`;
        box.style.width = `${Math.max(position(p75) - position(p25), 0)}%`;
        const tick = el("span", "rm-bar-median");
        tick.style.left = `${position(median)}%`;
        bar.append(box, tick);
        return bar;
    }

    function closestCell(closest) {
        if (!closest || typeof closest !== "object" || !closest.utility) return cell(DASH);
        return cell([src(closest.utility), ` (${deviation(closest.deviation_pct)})`]);
    }

    function outliersCell(outliers) {
        const items = list(outliers).filter(item => item.utility)
            .sort((a, b) => Math.abs(isNum(b.deviation_pct) ? b.deviation_pct : 0)
                - Math.abs(isNum(a.deviation_pct) ? a.deviation_pct : 0));
        if (items.length === 0) return cell(t("None"));
        const td = cell(null);
        const ul = el("ul", "rm-outliers");
        items.forEach(item => ul.append(el("li", null, [src(item.utility), " ", deviation(item.deviation_pct)])));
        td.append(ul);
        return td;
    }

    // ── Notes below the table ─────────────────────────────────

    function renderNotes(model, level) {
        const box = byId("models-notes");
        box.replaceChildren(...[marketIndexedNote(model), energyNote(model, level)].filter(Boolean));
        const assumptions = fixedChargeAssumptions(model);
        if (assumptions) box.append(assumptions);
        const classes = classSelectionNote(model);
        if (classes) box.append(classes);
        const large = largeUserNotes(model);
        if (large) box.append(large);
        if (level) box.append(...taxBlock(level));
        box.append(...territorialNotes(model));
        box.append(el("h3", null, t("Method")), model.method
            ? dataEl("p", "methodology-summary rm-text", model, "method")
            : el("p", "methodology-summary rm-text", t("No method text was published for this model.")));
        const warnings = dataItems(model, "warnings");
        if (warnings.length) {
            const ul = el("ul", "rm-lines rm-text");
            warnings.forEach(item => ul.append(el("li", null,
                fill(t("Warning: {warning}"), { warning: src(item.text, item.source) }))));
            box.append(ul);
        }
        box.append(factsGrid(model), contributorsDetails(model, level), exclusionsDetails(model));
    }

    function fixedChargeAssumptions(model) {
        const variants = list(model.fixed_charge_variants).filter(item => item && typeof item.reference === "string");
        if (!variants.length) return null;
        const section = el("section", "rm-fixed-assumptions");
        section.append(el("h3", null, t("Fixed-charge model assumptions")),
            el("p", "rm-text", t("These reference services are modeling assumptions, not eligibility rules or a "
                + "description of your actual service.")));
        const entries = el("ul", "rm-lines rm-text");
        variants.forEach(variant => {
            const levels = list(variant.levels).map(id => {
                const level = list(model.levels).find(item => item.id === id);
                return level ? usageText(level) : src(String(id));
            });
            const utilities = list(variant.utilities);
            const components = list(variant.components);
            entries.append(el("li", null, joinWith([
                variant.reference ? [dataNode(variant, "reference")] : null,
                levels.length ? fill(t("Usage: {levels}"), { levels: joinWith(levels, "; ") }) : null,
                utilities.length ? fill(t("Utilities: {utilities}"), {
                    utilities: joinWith(utilities.map(name => src(name)), ", "),
                }) : null,
                components.length ? fill(t("Selected charge: {charges}"), {
                    charges: joinWith(components.map(name => src(name)), "; "),
                }) : null,
                variant.decided ? fill(t("Decision: {decision}"), { decision: dataNode(variant, "decided") }) : null,
            ].filter(Boolean), ". ")));
        });
        section.append(entries);
        return section;
    }

    function isCommercialGas(model) {
        return model.key.fuel === "gas" && model.key.sector === "commercial";
    }

    // ── Method 7S-3: the customer of 5,000 kW and over (owner decisions 190-192, 2026-12-11) ──
    // The reference customer's own note, then the reviewed labels and disclosures of large_user: the unverified residual
    // classes (D10), the ratchets and minimum-demand rules that the flat customer never triggers (D7), the classes open to
    // the same building that are not priced (D1, D6) and the classes whose wording leaves out the level's exact kW.
    function largeUserNotes(model) {
        const info = model.large_user;
        if (!info || typeof info !== "object") return null;
        const section = el("section", "rm-large-user");
        section.append(el("h3", null, t("Customer of 5,000 kW and over")));
        list(info.notes).filter(item => item && typeof item.note === "string" && item.note)
            .forEach(item => section.append(dataEl("p", "rm-text", item, "note")));
        const block = (title, items) => {
            if (!items.length) return;
            const ul = el("ul", "rm-lines rm-text");
            items.forEach(item => ul.append(el("li", null, item)));
            section.append(el("h4", null, title), ul);
        };
        const where = item => [src(item.utility), " ", src(`[${list(item.tariff_codes).join(", ")}]`)];
        block(t("Unverified at 5 MW and above"), list(info.unverified)
            .filter(item => item && item.utility && item.reason)
            .map(item => fill(t("{who}: {reason}"), { who: where(item), reason: dataNode(item, "reason") })));
        const rules = list(info.demand_history).filter(item => item && item.utility && item.rule);
        block(t("Ratchets and minimum demand: disclosed, not applied"), rules.map(item => {
            const parts = fill(t("{who}: {rule}"), { who: where(item), rule: dataNode(item, "rule") });
            const link = sourceLink(item.source_url);
            return link ? [...parts, " ", link] : parts;
        }));
        const none = list(info.no_demand_rule).filter(name => typeof name === "string" && name);
        if (none.length) {
            section.append(el("p", "rm-text", fill(rules.length
                ? t("No ratchet or minimum-demand rule is recorded for: {utilities}.")
                : t("No ratchet or minimum-demand rule is recorded for the contributing classes: {utilities}."),
            { utilities: joinWith(none.map(name => src(name)), ", ") })));
        }
        block(t("Other classes open to the building: disclosed, not priced"), list(info.voltage_variants)
            .filter(item => item && item.utility && item.name)
            .map(item => fill(item.stored === false ? t("{utility} {name} (not stored): {note}")
                : t("{utility} {name}: {note}"), { utility: src(item.utility), name: src(item.name),
                note: dataNode(item, "note") })));
        block(t("Left out at the level's exact kW"), list(info.boundary).filter(item => item && item.utility)
            .map(item => fill(t("{who} at {level}: {quote}"), {
                who: [src(item.utility), " ", src(`[${item.tariff_code}]`)], level: src(item.level),
                quote: src(`\u201c${item.quote}\u201d`),
            })));
        return section;
    }

    // Method 7D-2: a utility's commercial gas classes share one model; the class used depends on the level.
    function classSelectionNote(model) {
        if (!isCommercialGas(model)) return null;
        const section = el("section", "rm-class-selection");
        section.append(el("h3", null, t("Class used at each level")));
        const lines = [t("Each utility is priced on its general-service class whose published limits contain the level: "
            + "the level's annual volume (12 x the monthly level), or its peak month where the class follows the monthly "
            + "peak. The contributing table names the class used at the selected level.")];
        const peak = model.peak_month_factor;
        if (peak && isNum(peak.factor)) {
            const factor = decimalFormat.format(peak.factor);
            lines.push(peak.decided
                ? fill(t("Peak month: {factor} x the level; decided {decided}."), { factor, decided: dataNode(peak, "decided") })
                : t("Peak month: {factor} x the level.", { factor }));
        }
        list(model.elective_classes).filter(entry => entry && entry.utility).forEach(entry => {
            const params = {
                utility: src(entry.utility), classes: orList(list(entry.tariff_codes).map(code => src(code))),
                decided: entry.decided ? dataNode(entry, "decided") : "",
            };
            lines.push(fill(entry.decided
                ? t("{utility}: customers may elect {classes}; the cheaper is used at each level; decided {decided}.")
                : t("{utility}: customers may elect {classes}; the cheaper is used at each level."), params));
        });
        lines.forEach(text => section.append(el("p", "rm-text", text)));
        return section;
    }

    // Tariff codes of the records a utility row used at the level, with the elective choice when there was one.
    function classUsedText(model, row) {
        const briefs = new Map();
        list(model.utilities).forEach(entry => list(entry.records).forEach(record => {
            if (record && record.record_id != null) briefs.set(record.record_id, record.tariff_code || record.name);
        }));
        const codes = [...new Set(list(row.records).map(id => briefs.get(id)).filter(Boolean))];
        const notes = list(row.elective_classes).filter(note => note && note.chosen).map(note =>
            fill(t("cheaper of {options}"), {
                options: andList(list(note.costs).map(item => [src(item.tariff_code), ` ${money(item.cost_without_tax)}`])),
            }));
        const parts = [codes.length ? joinWith(codes.map(code => src(code)), ", ") : null, ...notes].filter(Boolean);
        return parts.length ? joinWith(parts, "; ") : DASH;
    }

    // ── Market energy note (method 7S-2, owner decisions 119-123, 2026-11-25) ──
    // One always-visible note (decision 123) replaces the opt-in simulated block and the separate benchmark block.

    // Fail closed: the estimate is described only when the model says it was applied and the level carries its amount.
    function estimateUsable(model, level) {
        const info = model.energy_estimate;
        const costs = level && level.market_energy_estimate;
        return model.state === "market_energy_estimated" && model.cost_basis === "delivery_and_estimated_market_energy"
            && !!info && typeof info === "object" && info.available === true && isNum(info.price_per_kwh)
            && !!costs && typeof costs === "object" && isNum(costs.price_per_kwh) && isNum(costs.cost);
    }

    function benchmarkUsable(model, level) {
        const info = model.market_benchmark;
        const costs = level && level.market_benchmark;
        return !!info && typeof info === "object" && info.available === true && info.province === model.key.province
            && !!costs && typeof costs === "object" && costs.available === true
            && [costs.market_energy_per_kwh, costs.market_energy_cost, (costs.without_tax || {}).median,
                (costs.with_tax || {}).median].every(isNum);
    }

    function cents(value) {
        return t("{value} cents/kWh", { value: centsFormat.format(value * 100) });
    }

    function windowText(span) {
        const win = span && typeof span === "object" ? span : {};
        if (![win.start_month, win.end_month].every(m => typeof m === "string" && m)) return "";
        const params = { n: win.months, start: formatMonth(win.start_month), end: formatMonth(win.end_month) };
        return isNum(win.months) ? t("the {n} months {start} to {end}", params) : t("the months {start} to {end}", params);
    }

    function energyNote(model, level) {
        const info = model.energy_estimate && typeof model.energy_estimate === "object" ? model.energy_estimate : {};
        const estimated = estimateUsable(model, level);
        const pending = model.state === "market_energy_pending";
        const failed = pending && info.input_problem === true;
        const bench = (pending || estimated) && benchmarkUsable(model, level);
        if (!estimated && !failed && !bench && model.state !== "market_energy_estimated") return null;
        const section = el("section", "rm-energy");
        section.setAttribute("aria-labelledby", "models-energy-title");
        const title = el("h3");
        title.id = "models-energy-title";
        if (estimated) title.append(el("span", "rm-energy-badge", t("Estimated")), " ");
        title.append(t("Market energy in this model"));
        section.append(title);
        const noun = nounOf(model);
        const grid = el("div", "methodology-grid rm-text");
        const add = (label, value) => {
            if (textOf(value)) grid.append(el("span", "meta-label", label), el("span", null, value));
        };
        if (estimated) {
            // Owner decision 192 (2026-12-11): the 5,000 kW and over models price their energy with the general shape
            // of the simulated 500-4,999 kW buildings, scaled to the level; the note says so and states both load factors.
            const scaling = info.scaling && typeof info.scaling === "object" ? info.scaling : null;
            section.append(el("p", "rm-text", scaling
                ? t("These customers buy their energy at market prices, which have no published tariff price. The table "
                    + "above includes an estimate: the market price of the general load shape of simulated 500 to 4,999 kW "
                    + "buildings, scaled to this level's energy (owner decision 192). It is not live and not a bill.")
                : t("These customers buy their energy at market prices, which have no published tariff price. The table "
                    + "above includes an estimate: the market price of the general load shape of simulated buildings of "
                    + "this size. It is not live and not a bill.")));
            const shape = info.shape && typeof info.shape === "object" ? info.shape : {};
            const span = windowText(info.window);
            const costs = level.market_energy_estimate;
            const params = {
                price: cents(info.price_per_kwh), n: isNum(shape.buildings) ? String(shape.buildings) : "", window: span,
            };
            let priceText;
            if (isNum(shape.buildings)) {
                priceText = span ? t("{price}: the general load shape of {n} simulated buildings, priced over {window}")
                    : t("{price}: the general load shape of {n} simulated buildings");
            } else {
                priceText = span ? t("{price}: the general load shape of simulated buildings, priced over {window}")
                    : t("{price}: the general load shape of simulated buildings");
            }
            add(t("Estimated energy price"), fill(priceText, params));
            add(t("Estimated energy amount"), fill(t("{amount} a month ({usage} at that price), included in the table"),
                { amount: money(costs.cost), usage: usageText(level) }));
            const factors = scaling && scaling.shape_load_factor;
            const own = scaling && list(scaling.levels).find(item => item && item.id === level.id);
            if (factors && [factors.min, factors.median, factors.max].every(isNum) && own && isNum(own.load_factor)) {
                add(t("Load factor"), t("Simulated buildings {low}% to {high}% (median {median}%); this level {level}%", {
                    low: tenthFormat.format(factors.min * 100), high: tenthFormat.format(factors.max * 100),
                    median: tenthFormat.format(factors.median * 100), level: tenthFormat.format(own.load_factor * 100),
                }));
            }
            // Owner decision 191: Ontario's Global Adjustment on the Class B basis at 5,000 kW.
            const ga = info.global_adjustment;
            if (ga && typeof ga === "object" && typeof ga.label === "string" && ga.label) {
                add(t("Global Adjustment"), [dataNode(ga, "label")]);
            }
        } else if (pending) {
            const reason = failed && typeof info.reason === "string" && info.reason ? dataText(info, "reason") : null;
            let opening = [t("These customers buy their energy at market prices, which have no published tariff price.")];
            if (failed) {
                opening = reason ? fill(t("Estimated market energy unavailable: {reason}"), {
                    reason: src(reason.text.replace(/\.?$/, "."), reason.source),
                }) : [t("Estimated market energy unavailable.")];
            }
            section.append(el("p", "rm-text", [...opening, " ",
                t("The table shows delivery charges only (market energy pending), never a guessed energy price.")]));
        } else {
            // The export says the energy is estimated, but its details fail the checks: no number is shown.
            section.append(el("p", "rm-text", t("The details of this model's estimated market energy are not available.")));
        }
        if (bench) {
            const costs = level.market_benchmark;
            const counted = isNum(costs.without_tax.n);
            add(t("Same use every hour"), fill(counted
                ? t("{price}, {cost} a month: median {before} before tax and rebates, {withTax} with tax and rebates "
                    + "(historical market benchmark across {n} {nouns}; a comparison, not in the table)")
                : t("{price}, {cost} a month: median {before} before tax and rebates, {withTax} with tax and rebates "
                    + "(historical market benchmark across {nouns}; a comparison, not in the table)"), {
                price: cents(costs.market_energy_per_kwh), cost: money(costs.market_energy_cost),
                before: money(costs.without_tax.median), withTax: money(costs.with_tax.median),
                n: counted ? String(costs.without_tax.n) : "", nouns: nounText(noun.plural),
            }));
        }
        const range = info.price_range && typeof info.price_range === "object" ? info.price_range : {};
        if (estimated && isNum(range.min) && isNum(range.max)) {
            add(t("Simulated buildings' own prices"), t("{low} to {high} cents/kWh", {
                low: centsFormat.format(range.min * 100), high: centsFormat.format(range.max * 100),
            }));
        }
        if (grid.childElementCount) {
            section.append(el("h4", null, levelLabel(level)), grid);
        }
        const assumptions = dataItems(info, "assumptions");
        if (estimated && assumptions.length) {
            const ul = el("ul", "rm-lines rm-text");
            assumptions.forEach(item => ul.append(sourced(el("li", null, item.text), item.source)));
            section.append(el("h4", null, t("Assumptions")), ul);
        }
        if (estimated) section.append(...buildingsDetails(info));
        const shapes = ((data.assumptions || {}).market_energy_shapes || {}).profiles || {};
        const profile = estimated && typeof info.profile_id === "string" ? shapes[info.profile_id] : null;
        const sources = [...list((profile || {}).sources), ...(bench ? list(model.market_benchmark.sources) : [])];
        const details = sourcesDetails(sources);
        if (details) section.append(details);
        return section;
    }

    function sourcesDetails(sources) {
        const ul = el("ul", "rm-lines rm-text");
        const seen = new Set();
        sources.forEach(source => {
            if (!source || typeof source !== "object" || seen.has(source.url)) return;
            const link = sourceLink(source.url);
            if (!link) return;
            seen.add(source.url);
            const title = source.title || source.name;
            link.textContent = title || t("Official source");
            if (title) markSource(link);
            const item = el("li");
            item.append(link);
            ul.append(item);
        });
        if (!ul.childElementCount) return null;
        const details = el("details", "rm-details");
        details.append(el("summary", null, t("Sources ({n})", { n: ul.childElementCount })), ul);
        return details;
    }

    function taxBlock(level) {
        const withTax = level.with_tax || {};
        const lines = list(withTax.lines);
        const skipped = list(withTax.not_applied);
        if (lines.length === 0 && skipped.length === 0) return [];
        const title = fill(t("Taxes and rebates for {level}"), { level: levelLabel(level) });
        const ul = el("ul", "rm-lines rm-text");
        lines.forEach(line => {
            const li = el("li", null, taxLineText(line));
            const link = sourceLink(line.source_url);
            if (link) li.append(" ", link);
            ul.append(li);
        });
        skipped.forEach(line => {
            const name = line.name ? dataNode(line, "name") : t("tax line");
            ul.append(el("li", null, line.reason
                ? fill(t("Not applied: {name} ({reason})."), { name, reason: dataNode(line, "reason") })
                : fill(t("Not applied: {name}."), { name })));
        });
        return [el("h3", null, title), ul];
    }

    function taxLineText(line) {
        const base = TAX_BASE_TEXT[line.base] || humanize(line.base).toLowerCase();
        const rate = isNum(line.rate) ? decimalFormat.format(line.rate * 100) : "";
        let share = [];
        if (rate && base) share = fill(t("{rate}% of the {base}"), { rate, base });
        else if (rate) share = [t("{value}%", { value: rate })];
        else if (base) share = fill(t("of the {base}"), { base });
        const params = {
            name: line.name ? dataNode(line, "name") : t("Tax line"), share,
            amount: isNum(line.median_amount) ? money(line.median_amount) : "",
        };
        const rebate = line.kind === "rebate";
        const median = isNum(line.median_amount);
        if (share.length) {
            if (rebate) {
                return fill(median ? t("{name}: {share}, subtracted; median {amount}.") : t("{name}: {share}, subtracted."),
                    params);
            }
            return fill(median ? t("{name}: {share}; median {amount}.") : t("{name}: {share}."), params);
        }
        if (rebate) return fill(median ? t("{name}, subtracted; median {amount}.") : t("{name}, subtracted."), params);
        return median ? fill(t("{name}; median {amount}."), params) : [params.name, "."];
    }

    function factsGrid(model) {
        const coverage = model.coverage || {};
        const grid = el("div", "methodology-grid rm-text");
        const add = (label, value) => {
            if (textOf(value)) grid.append(el("span", "meta-label", label), el("span", null, value));
        };
        add(t("Cost basis"), COST_BASIS_LABELS[model.cost_basis]
            || (model.cost_basis ? humanize(model.cost_basis) : ""));
        add(t("Coverage"), coverageText(model, coverage));
        if (isNum(coverage.records_used) && isNum(coverage.records_mapped)) {
            add(t("Tariff records"), t("{used} of {mapped} mapped records used", {
                used: coverage.records_used, mapped: coverage.records_mapped,
            }));
        }
        add(t("No mapped record"), joinWith(list(coverage.missing_utilities).map(name => src(name)), ", "));
        add(t("Tariffs effective"), dateSpan(list(coverage.effective_dates).filter(d => typeof d === "string").sort()));
        add(t("Data as of"), data.as_of ? formatDate(data.as_of) : "");
        add(t("Generated"), data.generated_at ? formatDate(data.generated_at) : "");
        add(t("Method version"), data.method_version);
        return grid;
    }

    function coverageText(model, coverage) {
        if (!isNum(coverage.utilities_contributing)) return "";
        const noun = nounOf(model);
        const mapped = coverage.utilities_mapped;
        const contributing = String(coverage.utilities_contributing);
        const parts = isNum(mapped)
            ? fill(t("{contributing} contributing of {mapped} mapped {noun}"), {
                contributing, mapped: String(mapped), noun: nounFor(mapped, noun),
            })
            : fill(t("{contributing} contributing of the mapped {nouns}"), { contributing, nouns: nounText(noun.plural) });
        const total = coverage.utilities_in_province;
        if (isNum(total)) {
            parts.push(...fill(tp("; {n} {province} {fuel} {noun} has live tariffs",
                "; {n} {province} {fuel} {noun} have live tariffs", total), {
                province: PROVINCE_NAMES[model.key.province] || model.key.province,
                fuel: FUEL_WORDS[model.key.fuel] || model.key.fuel, noun: nounFor(total, noun),
            }));
        }
        return parts;
    }

    function dateSpan(dates) {
        if (dates.length === 0) return "";
        if (dates.length === 1) return formatDate(dates[0]);
        return t("{start} to {end}", { start: formatDate(dates[0]), end: formatDate(dates[dates.length - 1]) });
    }

    function contributorsDetails(model, level) {
        const names = list((model.coverage || {}).contributing_utilities).filter(name => typeof name === "string");
        const noun = nounOf(model);
        const details = el("details", "rm-details");
        details.append(el("summary", null, fill(t("Contributing {nouns} ({n})"), {
            nouns: nounText(noun.plural), n: String(names.length),
        })));
        const rows = new Map(list(level && level.utilities).map(row => [row.utility, row]));
        if (names.length === 0 || rows.size === 0) {
            details.append(el("p", "rm-text", names.length
                ? [...joinWith(names.map(name => src(name)), ", "), "."] : t("None.")));
            return details;
        }
        const table = el("table", "rm-table rm-table-compact");
        table.append(el("caption", null, fill(t("Modeled monthly cost for {usage}"), { usage: usageText(level) })));
        const headRow = el("tr");
        const hasVariants = [...rows.values()].some(row => list(row.fixed_charge_variants).length);
        const showClass = isCommercialGas(model);
        // Method 7T-1 (owner decision 67, 2026-11-24): each contributor's cost after automatic subsidies, before tax.
        const showAfter = (model.subsidies || {}).after_subsidy === true;
        const headings = [sentenceCase(nounText(noun.singular)), t("Before tax and rebates"), t("With tax and rebates")];
        if (showAfter) headings.push(t("After automatic subsidies (before tax)"));
        if (showClass) headings.push(t("Class used"));
        if (hasVariants) headings.push(t("Selected fixed charge (model assumption)"));
        headings.forEach(text => {
            const th = el("th", null, text);
            th.scope = "col";
            headRow.append(th);
        });
        const thead = el("thead");
        thead.append(headRow);
        const tbody = el("tbody");
        names.forEach(name => {
            const row = rows.get(name) || {};
            const tr = el("tr");
            const th = sourced(el("th", null, name));
            th.scope = "row";
            tr.append(th, cell(money(row.cost_without_tax), "rm-num"), cell(money(row.cost_with_tax), "rm-num"));
            if (showAfter) tr.append(cell(money(row.cost_after_subsidy), "rm-num"));
            if (showClass) tr.append(cell(row.records ? classUsedText(model, row) : DASH));
            if (hasVariants) {
                const chosen = list(row.fixed_charge_variants).map(item => item.component).filter(Boolean);
                tr.append(cell(chosen.length ? joinWith(chosen.map(component => src(component)), "; ") : DASH));
            }
            tbody.append(tr);
        });
        table.append(thead, tbody);
        const wrap = el("div", "rm-table-wrap");
        wrap.append(table);
        details.append(wrap);
        return details;
    }

    function exclusionsDetails(model) {
        const items = list(model.exclusions).filter(item => typeof item === "object");
        const details = el("details", "rm-details");
        details.append(el("summary", null, t("Exclusions ({n})", { n: items.length })));
        if (items.length === 0) {
            details.append(el("p", null, t("None.")));
            return details;
        }
        const ul = el("ul", "rm-lines rm-text");
        items.forEach(item => ul.append(el("li", null, exclusionText(item))));
        details.append(ul);
        return details;
    }

    function exclusionText(item) {
        if (item.scope === "component") {
            const examples = list(item.examples).filter(example => typeof example === "string" && example);
            const what = item.text ? dataText(item, "text") : { text: humanize(item.reason), source: false };
            const params = {
                text: src(sentenceCase(what.text), what.source),
                count: isNum(item.count) ? tp("{n} component", "{n} components", item.count) : t("components"),
                examples: joinWith(examples.map(example => src(example)), "; "),
            };
            return fill(examples.length ? t("{text}: {count} (e.g. {examples}).") : t("{text}: {count}."), params);
        }
        const who = [
            item.utility ? src(item.utility) : null,
            item.tariff_code ? src(`[${item.tariff_code}]`) : null,
            item.zone && item.zone !== "default" ? t("zone {zone}", { zone: item.zone }) : null,
            item.level ? t("level {level}", { level: item.level }) : null,
        ].filter(Boolean);
        return fill(t("{who}: {reason}"), {
            who: who.length ? joinWith(who, " ") : (item.scope ? humanize(item.scope) : t("Exclusion")),
            reason: item.reason ? dataNode(item, "reason") : t("no reason given"),
        });
    }

    // energy.market_indexed_excluded: value-less market-indexed charges (e.g. a share of a pool price) left out.
    function marketIndexedNote(model) {
        const owners = new Map();
        list((model.energy || {}).market_indexed_excluded).forEach(entry => {
            const names = typeof entry === "string" ? [entry] : list(entry.components);
            names.filter(name => typeof name === "string" && name).forEach(name => {
                if (!owners.has(name)) owners.set(name, []);
                if (typeof entry.utility === "string" && entry.utility && !owners.get(name).includes(entry.utility)) {
                    owners.get(name).push(entry.utility);
                }
            });
        });
        if (owners.size === 0) return null;
        const items = [...owners].map(([name, who]) => (who.length
            ? fill(t("{charge} for {utilities}"), { charge: src(name), utilities: joinNames(who.map(owner => src(owner))) })
            : [src(name)]));
        return el("p", "rm-note rm-text", fill(tp("Market-indexed charge not included (no stored value; the market price "
            + "is not modeled yet): {charges}.", "Market-indexed charges not included (no stored value; the market price "
            + "is not modeled yet): {charges}.", items.length), { charges: joinWith(items, "; ") }));
    }

    // ── Method 7T-1 territorial fields (owner decisions 64-79, 2026-11-24) ──

    const SUBSIDY_STATUS_TEXT = {
        applied: t("applied"), not_applied: t("not applied"), disclosed: t("named only, not applied"),
    };
    const RIDER_TREATMENT_TEXT = {
        apply: t("applied to"),
        subsidy: t("a subsidy, applied only in the after-subsidy cost, to"),
        exclude: t("not applied (a percentage of the whole bill or of revenues)"),
    };

    // The cost after automatic subsidies is published before tax only (decision 74); it never replaces the table above.
    function subsidyBlock(model, levels, highlight) {
        const info = model.subsidies;
        if (!info || typeof info !== "object") return null;
        const section = el("section", "rm-subsidies");
        section.append(el("h4", null, t("After automatic subsidies (before tax)")));
        if (info.after_subsidy !== true) {
            section.append(el("p", "rm-note rm-text", [t("No cost after subsidies is shown."), " ", info.reason
                ? dataNode(info, "reason") : t("No automatic subsidy with a published price applies.")]));
        } else {
            const noun = nounOf(model);
            const table = el("table", "rm-table rm-table-compact");
            table.append(el("caption", null, t("Median monthly cost after the automatic subsidies listed below, before "
                + "tax. The table above is the cost before subsidies.")));
            const headRow = el("tr");
            [t("Monthly usage"), t("Median after automatic subsidies (before tax)"),
                fill(t("{nouns} (n)"), { nouns: sentenceCase(nounText(noun.plural)) }),
                t("Range (min\u2013max)"), t("Closest to median")].forEach(text => {
                const th = el("th", null, text);
                th.scope = "col";
                headRow.append(th);
            });
            const thead = el("thead");
            thead.append(headRow);
            const tbody = el("tbody");
            const reasons = [];
            levels.forEach((level, index) => {
                const after = level.after_subsidy || {};
                const stats = after.without_tax || {};
                const available = after.available === true && isNum(stats.median);
                const row = el("tr", index === highlight ? "rm-row-highlight" : null);
                const usage = el("th", null, usageText(level));
                usage.scope = "row";
                row.append(usage,
                    cell(available ? money(stats.median) : DASH, "rm-num", "after"),
                    cell(available && isNum(stats.n) ? String(stats.n) : DASH, "rm-num"),
                    cell(available ? moneyRange(stats.min, stats.max) : DASH, "rm-num"),
                    available ? closestCell(after.closest_utility) : cell(DASH));
                tbody.append(row);
                if (!available && after.reason) {
                    reasons.push(fill(t("Not available at {usage}: {reason}"), {
                        usage: usageText(level), reason: dataNode(after, "reason"),
                    }));
                }
            });
            table.append(thead, tbody);
            section.append(table);
            reasons.forEach(text => section.append(el("p", "rm-note rm-text", text)));
        }
        if (info.tax_note) section.append(dataEl("p", "rm-note rm-text", info, "tax_note"));
        const lines = el("ul", "rm-lines rm-text");
        list(info.programs).forEach(program => {
            const where = list(program.applied_at).map(id => {
                const level = levels.find(item => String(item.id) === String(id));
                return level ? usageText(level) : src(String(id));
            });
            const params = {
                program: program.name ? dataNode(program, "name") : t("Subsidy"), utility: src(program.utility),
                status: SUBSIDY_STATUS_TEXT[program.status] || humanize(program.status), levels: joinWith(where, "; "),
            };
            let head;
            if (program.utility) {
                head = where.length ? t("{program} ({utility}): {status} at {levels}") : t("{program} ({utility}): {status}");
            } else {
                head = where.length ? t("{program}: {status} at {levels}") : t("{program}: {status}");
            }
            const parts = [fill(head, params)];
            if (program.replaces) parts.push(fill(t("It replaces {replaces}"), { replaces: dataNode(program, "replaces") }));
            const closing = program.reason ? "reason" : program.note ? "note" : null;
            if (closing) parts.push([dataNode(program, closing)]);
            const text = joinWith(parts, ". ");
            const li = el("li", null, textOf(text).endsWith(".") ? text : [text, "."]);
            const link = sourceLink(program.source_url);
            if (link) li.append(" ", link);
            lines.append(li);
        });
        list(info.percentage_subsidies).forEach(entry => {
            let subsidy = t("Percentage subsidy");
            if (entry.name) subsidy = dataNode(entry, "name");
            else if (entry.component) subsidy = src(entry.component);
            const dated = [entry.effective_date, entry.end_date].every(value => typeof value === "string");
            const params = {
                subsidy: entry.utility ? fill(t("{name} ({utility})"), { name: subsidy, utility: src(entry.utility) }) : subsidy,
                rates: list(entry.rates_percent).map(value => (isNum(value) ? plainFormat.format(value) : String(value)))
                    .join(", "),
                start: dated ? formatDate(entry.effective_date) : "", end: dated ? formatDate(entry.end_date) : "",
            };
            let text;
            if (dated) {
                text = entry.in_force ? t("{subsidy}: {rates}% from {start} to {end}; in force on the model date.")
                    : t("{subsidy}: {rates}% from {start} to {end}; not in force on the model date.");
            } else {
                text = entry.in_force ? t("{subsidy}: {rates}%; in force on the model date.")
                    : t("{subsidy}: {rates}%; not in force on the model date.");
            }
            const li = el("li", null, fill(text, params));
            const link = sourceLink(entry.source_url);
            if (link) li.append(" ", link);
            lines.append(li);
        });
        list(info.not_applied).forEach(row => {
            const subsidy = row.name ? dataNode(row, "name") : t("subsidy");
            const name = row.utility ? fill(t("{name} ({utility})"), { name: subsidy, utility: src(row.utility) }) : subsidy;
            lines.append(el("li", null, row.reason
                ? fill(t("Not applied: {name} - {reason}."), { name, reason: dataNode(row, "reason") })
                : fill(t("Not applied: {name}."), { name })));
        });
        if (lines.childElementCount) {
            const details = el("details", "rm-details");
            details.append(el("summary", null, t("Subsidies applied and not applied ({n})", { n: lines.childElementCount })),
                lines);
            section.append(details);
        }
        return section;
    }

    // The joint rate book counted once (decision 66) and the reviewed percentage riders (decisions 64 and 79).
    function territorialNotes(model) {
        const out = [];
        list(model.shared_rate_books).forEach(book => {
            const names = list(book.utilities).filter(name => typeof name === "string");
            const parts = fill(book.counted_as ? t("{utilities} publish one joint rate book, counted once (as {utility}).")
                : t("{utilities} publish one joint rate book, counted once."), {
                utilities: names.length ? joinNames(names.map(name => src(name))) : t("These utilities"),
                utility: src(book.counted_as),
            });
            if (book.note) {
                const note = dataText(book, "note");
                parts.push(" ", src(note.text, note.source));
                if (!note.text.endsWith(".")) parts.push(".");
            }
            const paragraph = el("p", "rm-note rm-text", parts);
            const link = sourceLink(book.source);
            if (link) paragraph.append(" ", link);
            out.push(paragraph);
        });
        const riders = list(model.percentage_riders).filter(entry => entry && entry.component);
        if (riders.length) {
            const lines = el("ul", "rm-lines rm-text");
            riders.forEach(entry => {
                const rates = list(entry.rates_percent).filter(isNum)
                    .map(value => t("{value}%", { value: decimalFormat.format(value) }));
                const charge = src(entry.component);
                const treatment = RIDER_TREATMENT_TEXT[entry.treatment] || humanize(entry.treatment);
                const li = el("li", null, [
                    entry.utility ? fill(t("{utility}: {charge}"), { utility: src(entry.utility), charge }) : charge,
                    rates.length ? ` (${rates.join(", ")})` : "", " - ",
                    entry.treatment !== "exclude" && entry.base
                        ? fill(t("{treatment} {base}"), { treatment, base: dataNode(entry, "base") }) : treatment,
                    ".",
                ]);
                const link = sourceLink(entry.source_url);
                if (link) li.append(" ", link);
                lines.append(li);
            });
            const details = el("details", "rm-details");
            details.append(el("summary", null, t("Percentage riders ({n})", { n: riders.length })), lines);
            out.push(details);
        }
        return out;
    }

    // ── Simulated buildings behind an estimate (method 7S-2) ──

    // "MediumOffice" -> "Medium office": BTAP building type names, read as text only.
    function buildingName(type) {
        const words = type.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
        return words.charAt(0).toUpperCase() + words.slice(1);
    }

    function buildingsDetails(info) {
        const rows = list(info.buildings).filter(b => b && typeof b === "object"
            && typeof b.building_type === "string" && b.building_type && isNum(b.price_per_kwh));
        if (!rows.length) return [];
        const cities = [...new Set(rows.map(b => b.city).filter(c => typeof c === "string" && c))];
        const details = el("details", "rm-energy-buildings");
        details.append(el("summary", null, cities.length
            ? fill(t("Simulated buildings used ({n}, {cities})"), {
                n: String(rows.length), cities: joinWith(cities.map(city => src(city)), ", "),
            })
            : t("Simulated buildings used ({n})", { n: rows.length })));
        const table = el("table", "rm-table rm-table-compact");
        const head = el("tr");
        [t("Building"), t("Space heating"), t("Average monthly peak"), t("kWh per kW"), t("Market energy price")]
            .forEach(text => {
                const th = el("th", null, text);
                th.scope = "col";
                head.append(th);
            });
        const thead = el("thead");
        thead.append(head);
        const tbody = el("tbody");
        rows.forEach(b => {
            const tr = el("tr");
            const heating = HEATING_TEXT[b.heating_fuel] || t("Not stated");
            tr.append(el("td", null, [src(buildingName(b.building_type)), b.quality_flag === true ? " *" : ""]),
                el("td", null, heating),
                el("td", null, isNum(b.average_monthly_peak_kw)
                    ? `${decimalFormat.format(b.average_monthly_peak_kw)} kW` : t("n/a")),
                el("td", null, isNum(b.kwh_per_kw) ? decimalFormat.format(b.kwh_per_kw) : t("n/a")),
                el("td", null, cents(b.price_per_kwh)));
            tbody.append(tr);
        });
        table.append(thead, tbody);
        const wrap = el("div", "rm-table-wrap");
        wrap.append(table);
        details.append(wrap);
        if (rows.some(b => b.quality_flag === true)) {
            details.append(el("p", "rm-note rm-text", t("* More than 300 occupied hours with unmet heating or cooling in "
                + "the simulation (a quality flag).")));
        }
        return [details];
    }

    // ── Event listeners ───────────────────────────────────────

    // Shared with Across-Canada and the spark gap. Labels, amounts and dates follow the page language.
    window.CanadaUtilityModels = Object.freeze({
        load: loadData,
        money,
        formatDate,
        sourceLink,
        rebateExplanation,
        rebateNote,
        provinceNames: Object.freeze(PROVINCE_NAMES),
        structureLabels: Object.freeze(STRUCTURE_LABELS),
    });

    document.querySelectorAll('[data-view="models"]').forEach(button => button.addEventListener("click", load));
    FIELDS.forEach((field, depth) => {
        const select = byId(SELECT_IDS[field]);
        if (select) select.addEventListener("change", () => onSelect(depth));
    });
})();
