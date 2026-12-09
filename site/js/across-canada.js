/**
 * Residential comparisons consume published model totals only; no bill calculation or synthetic sidecar.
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
    const SHADES = { flat: 38, tiered: 49, tou: 30, ulo: 60 };
    let data = null;
    let loading = null;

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

    function rowData(province, model, kwh) {
        const key = model && model.key;
        const structure = key ? key.structure : "";
        const label = key ? (shared.structureLabels[structure] || structure) : "\u2014";
        const level = model && list(model.levels).find(item => item.kwh === kwh);
        const before = level && level.without_tax;
        const after = level && level.with_tax;
        const complete = model && ["modeled", "single_source"].includes(model.state)
            && model.cost_basis === "delivery_and_energy" && !list((model.energy || {}).market_pending).length
            && level && !level.withheld && finite((before || {}).median) && finite((after || {}).median)
            && finite(before.n) && before.n > 0;
        // Method 7T-1 (owner decisions 67 and 74, 2026-11-24): a territorial model's totals are before subsidies.
        const subsidies = model && model.subsidies && typeof model.subsidies === "object" ? model.subsidies : null;
        let state = ["YT", "NT", "NU"].includes(province)
            ? t("Not modelled yet (live tariffs are separate)") : t("No representative model");
        if (model && complete) {
            if (model.state === "single_source") state = subsidies ? t("Single source - before subsidies") : t("Single source");
            else state = subsidies ? t("Modeled - before subsidies") : t("Modeled");
        } else if (model) {
            state = model.state === "market_energy_pending" ? t("Market energy pending - not a full cost")
                : t("Not computable at this usage - not a full cost");
        }
        return { province, model, structure, label, complete: Boolean(complete), state, before, after, level, subsidies };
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

    function row(item) {
        const { province, model, label, complete, state, before, after } = item;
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
        tr.append(status);
        const notes = el("td");
        const subsidy = subsidyNote(item);
        if (subsidy) notes.append(subsidy);
        if (model) notes.append(context(model));
        tr.append(notes);
        return tr;
    }

    function renderChart(rows, kwh) {
        const taxed = byId("across-tax").value === "with_tax";
        const value = item => (taxed ? item.after : item.before).median;
        const values = rows.filter(item => item.complete).map(value);
        const lower = Math.floor(Math.min(0, ...values) / 50) * 50;
        const upper = Math.max(50, Math.ceil(Math.max(0, ...values) / 50) * 50);
        const span = upper - lower;
        const usage = numberFormat().format(kwh);
        const title = el("h3", taxed ? t("Monthly cost after tax and rebates at {kwh} kWh", { kwh: usage })
            : t("Monthly cost before tax and rebates at {kwh} kWh", { kwh: usage }));
        title.id = "across-chart-title";
        const note = el("p", t("CAD per month. All provinces use the same dollar scale. Shades distinguish rate structures; "
            + "labels give their exact costs. Details and both tax amounts are below."));
        // One note per distinct explanation, with the rebate names in their own language (models.js rebateNote).
        const explained = new Map();
        rows.filter(item => item.complete).forEach(item => {
            const text = shared.rebateExplanation(item.level);
            if (text && !explained.has(text)) explained.set(text, item.level);
        });
        const rebateNotes = [...explained.values()].map(level => shared.rebateNote(level));
        if (rows.some(item => item.complete && item.subsidies)) {
            const note = el("p", t("Territorial bars show the published tariff cost before territorial subsidies (with tax "
                + "where selected). The cost after automatic subsidies, before tax, is in the table below."));
            note.className = "rm-note across-subsidy-note";
            rebateNotes.push(note);
        }
        const axis = el("div");
        axis.className = "across-axis";
        axis.append(el("span", shared.money(lower)), el("span", shared.money(upper)));
        const groups = [];
        for (const province of [...new Set(rows.map(item => item.province))]) {
            const group = el("section");
            group.className = "across-group";
            group.dataset.province = province;
            group.style.setProperty("--province-color", `hsl(${HUES[province]}, 60%, 38%)`);
            group.append(el("h4", shared.provinceNames[province]));
            for (const item of rows.filter(item => item.province === province)) {
                const line = el("div");
                line.className = "across-chart-row";
                line.dataset.structure = item.structure;
                line.append(el("span", item.complete && item.subsidies
                    ? fill(t("{name} (before subsidies)"), { name: item.label }) : item.label));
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
        byId("across-chart").replaceChildren(title, note, ...rebateNotes, axis, ...groups);
        // Named by its title only once the title exists: an empty section never points at a missing element.
        byId("across-chart").setAttribute("aria-labelledby", "across-chart-title");
    }

    function render() {
        const kwh = Number(byId("across-usage").value);
        const table = el("table");
        table.className = "rm-table across-table";
        table.append(el("caption", t("Residential electricity at {kwh} kWh/month; one row per jurisdiction and published "
            + "rate structure. No cross-structure ranking.", { kwh: numberFormat().format(kwh) })));
        const thead = el("thead");
        const headers = el("tr");
        [t("Jurisdiction"), t("Rate structure"), t("Before tax and rebates"), t("With tax and rebates"), t("Contributors"),
            t("Status"), t("Context")]
            .forEach(text => {
                const th = el("th", text);
                th.scope = "col";
                headers.append(th);
            });
        thead.append(headers);
        const tbody = el("tbody");
        const rows = [];
        const models = list(data.models).filter(model => model.key && model.key.fuel === "electricity"
            && model.key.sector === "residential" && typeof model.key.structure === "string");
        // Jurisdictions in the alphabetical order of their names in the page language.
        const order = collator();
        Object.keys(shared.provinceNames).sort((a, b) =>
            order.compare(shared.provinceNames[a], shared.provinceNames[b])).forEach(province => {
            const matches = models.filter(model => model.key.province === province)
                .sort((a, b) => order.compare(a.key.structure, b.key.structure));
            if (matches.length) matches.forEach(model => rows.push(rowData(province, model, kwh)));
            else rows.push(rowData(province, null, kwh));
        });
        rows.forEach(item => tbody.append(row(item)));
        table.append(thead, tbody);
        byId("across-content").replaceChildren(table);
        renderChart(rows, kwh);
        byId("across-asof").textContent = t("Data as of {date}; method version {version}.",
            { date: shared.formatDate(data.as_of), version: data.method_version });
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

    document.querySelectorAll('[data-view="across-canada"]').forEach(button => button.addEventListener("click", load));
    byId("across-usage").addEventListener("change", () => { if (data) render(); });
    byId("across-tax").addEventListener("change", () => { if (data) render(); });
})();
