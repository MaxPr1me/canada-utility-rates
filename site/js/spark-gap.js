/**
 * Across-Canada "Spark gap" sub-tab (method SG-1; owner decisions 118 and 124-165, 2026-11-25 and 2026-11-26).
 *
 * Reads data/spark_gap.json, built by pipeline/spark_gap.py from the stored tariffs and official heating-oil prices.
 * Nothing is recalculated here. It compares running costs only: never a bill, a savings estimate or a forecast, and
 * it never feeds model medians, the change log or Rate History (decision 143).
 *
 * Interface text, numbers and dates follow the page language (site/js/i18n.js; brief section 11, 2026-12-09). Utility
 * names, source titles and the texts the pipeline writes without a French version ("<key>_fr") stay as published and
 * are marked lang="en" on French pages.
 */
(function () {
    "use strict";

    const { t, lang, numberFormat, formatMonth, markSource, dataText } = window.CUC_I18N;
    const byId = id => document.getElementById(id);
    const list = value => Array.isArray(value) ? value.filter(item => item != null) : [];
    const finite = value => typeof value === "number" && Number.isFinite(value);
    const shared = () => window.CanadaUtilityModels || {};
    const HUES = { AB: 28, BC: 208, MB: 155, NB: 350, NL: 185, NS: 275, ON: 235,
        PE: 8, QC: 305, SK: 85, NT: 60, NU: 120, YT: 325 };
    const LABELS = {
        estimated_energy: t("Estimated energy"),
        interim_rates: t("Interim rates"),
        before_subsidies: t("Before subsidies"),
        oil_use_with_caution: t("Oil price: use with caution"),
    };
    // The file names its regions, fuels and customers by code; their names follow the page language. A code not listed
    // here shows the file's own name.
    const REGION_NAMES = {
        BC: t("British Columbia"), AB: t("Alberta"), SK: t("Saskatchewan"), MB: t("Manitoba"), ON: t("Ontario"),
        QC: t("Quebec"), NB: t("New Brunswick"), NS: t("Nova Scotia"), PE: t("Prince Edward Island"),
        NL: t("Newfoundland and Labrador"), YT: t("Yukon"), NT: t("Northwest Territories"), NU: t("Nunavut"),
    };
    const FUEL_NAMES = { gas: t("Natural gas"), heating_oil: t("Heating oil") };
    const CUSTOMER_NAMES = {
        residential: t("Home"), commercial_small: t("Small building"), commercial_medium: t("Mid-size building"),
    };
    const one = numberFormat({ minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const two = numberFormat({ minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const whole = numberFormat({ maximumFractionDigits: 1 });
    let data = null;
    let loading = null;

    function nodes(value) {
        return [value].flat(Infinity).filter(item => item != null);
    }

    // text: a string, an element, or a list of both (from fill()).
    function el(tag, text, className) {
        const node = document.createElement(tag);
        if (Array.isArray(text) || text instanceof Node) node.append(...nodes(text));
        else if (text != null) node.textContent = text;
        if (className) node.className = className;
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

    function link(url, text) {
        if (typeof url !== "string" || !/^https?:\/\//i.test(url)) return null;
        const anchor = el("a", text || t("(source)"));
        anchor.href = url;
        anchor.target = "_blank";
        anchor.rel = "noopener";
        return anchor;
    }

    function month(key) {
        const match = /^(\d{4})-(\d{2})/.exec(String(key || ""));
        const number = match ? Number(match[2]) : 0;
        return number >= 1 && number <= 12 ? formatMonth(match[1], number, "long") : String(key || "");
    }

    function regionName(row) {
        return REGION_NAMES[row.region] || dataNode(row, "region_name");
    }

    function fuelName(row) {
        return FUEL_NAMES[row.fuel] || dataNode(row, "fuel_label");
    }

    function customerName(item) {
        return CUSTOMER_NAMES[item.id] || dataNode(item, "label");
    }

    function price(item) {
        if (!item || !finite(item.cents_per_kwh)) return "\u2014";
        return t("{cents}\u00a2/kWh (${dollars}/GJ)", {
            cents: one.format(item.cents_per_kwh), dollars: two.format(item.dollars_per_gj),
        });
    }

    function ratio(value) {
        return finite(value) ? two.format(value) : "\u2014";
    }

    function copText(values, efficiency) {
        if (!values) return "\u2014";
        const items = list(efficiency);
        if (items.length === 1) return ratio(values[items[0].id]);
        return joinWith(items.map(item => (item.id === "commercial_boiler"
            ? t("boiler {cop}", { cop: ratio(values[item.id]) }) : t("furnace {cop}", { cop: ratio(values[item.id]) }))),
        " \u00b7 ");
    }

    function lines(cell, entries) {
        entries.filter(Boolean).forEach(([text, className]) => cell.append(el("span", text, `spark-line ${className || ""}`.trim())));
        return cell;
    }

    // ── Sub-tabs ──────────────────────────────────────────────

    function showTab(name) {
        document.querySelectorAll("[data-across-tab]").forEach(button =>
            button.setAttribute("aria-pressed", String(button.dataset.acrossTab === name)));
        byId("across-residential").classList.toggle("hidden", name !== "residential");
        byId("across-spark").classList.toggle("hidden", name !== "spark");
        if (name === "spark") load();
    }

    // ── Loading ───────────────────────────────────────────────

    function load() {
        if (data) return Promise.resolve(data);
        if (loading) return loading;
        byId("spark-status").textContent = t("Loading the spark gap comparison...");
        loading = fetch("data/spark_gap.json", { cache: "no-cache" }).then(response => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return response.json();
        }).then(json => {
            if (!json || json.kind !== "spark_gap" || !Array.isArray(json.customers) || !json.customers.length) {
                throw new Error("unexpected spark gap file");
            }
            data = json;
            render();
            byId("spark-status").textContent = "";
            return data;
        }).catch(error => {
            data = null;
            console.warn("Spark gap unavailable:", error);
            ["spark-explain", "spark-chart", "spark-content", "spark-notes"].forEach(id => byId(id).replaceChildren());
            byId("spark-chart").removeAttribute("aria-labelledby");
            byId("spark-status").textContent = t("The spark gap comparison is not available: its file could not be read. "
                + "Open this sub-tab again to retry. Other views are not affected.");
        }).finally(() => { loading = null; });
        return loading;
    }

    // ── Rendering ─────────────────────────────────────────────

    function customer() {
        const wanted = byId("spark-customer").value;
        return list(data.customers).find(item => item.id === wanted) || data.customers[0];
    }

    function pointText(item) {
        const point = item.point || {};
        const marginal = point.gas_marginal || {};
        const kw = finite(point.electricity_kw);
        const params = {
            kwh: whole.format(point.electricity_kwh), kw: kw ? whole.format(point.electricity_kw) : "",
            energy: whole.format(point.average_energy_gj), m3: whole.format(marginal.m3), gj: whole.format(marginal.GJ),
        };
        let average;
        if (item.id === "residential") {
            average = kw
                ? t("Average price: the whole monthly bill, fixed charges included, divided by its energy, for {kwh} kWh at "
                    + "{kw} kW of electricity and {energy} GJ of the fuel (the same energy).", params)
                : t("Average price: the whole monthly bill, fixed charges included, divided by its energy, for {kwh} kWh of "
                    + "electricity and {energy} GJ of the fuel (the same energy).", params);
        } else {
            average = kw
                ? t("Average price: the whole monthly bill, fixed charges included, divided by its energy, for {kwh} kWh at "
                    + "{kw} kW of electricity and {energy} GJ of gas (the same energy).", params)
                : t("Average price: the whole monthly bill, fixed charges included, divided by its energy, for {kwh} kWh of "
                    + "electricity and {energy} GJ of gas (the same energy).", params);
        }
        const next = kw
            ? t("Marginal price: the cost of the next kWh at the same load factor, and of the next m\u00b3 or GJ of gas above "
                + "{m3} m\u00b3 or {gj} GJ a month; heating oil has no fixed charge, so its two prices are equal.", params)
            : t("Marginal price: the cost of the next kWh, and of the next m\u00b3 or GJ of gas above {m3} m\u00b3 or {gj} GJ "
                + "a month; heating oil has no fixed charge, so its two prices are equal.", params);
        return `${average} ${next}`;
    }

    function renderExplain(item) {
        const section = byId("spark-explain");
        const intro = [
            t("Spark gap = the price of a kWh of electricity \u00f7 the price of a kWh of the heating fuel, before "
                + "equipment efficiency. Above 1, electricity costs more per kWh of energy."),
            item.id === "residential"
                ? t("Break-even heat pump COP = spark gap \u00d7 the efficiency of a new furnace. A heat pump whose "
                    + "seasonal COP is higher costs less to run than that furnace; a lower one costs more.")
                : t("Break-even heat pump COP = spark gap \u00d7 the efficiency of new commercial gas equipment, shown "
                    + "for a furnace (80%) and a hot-water boiler (90%), both thermal efficiencies. No seasonal COP is "
                    + "published for commercial heat pumps, so no result in words is given."),
            pointText(item),
            t("Running cost only: equipment, installation, maintenance and the electricity system's winter peak are "
                + "left out. Each fuel's price is the median across the region's utilities, each counted once."),
        ];
        section.replaceChildren(...intro.map(text => el("p", text, "rm-note spark-explain")));
    }

    function chart(item, view) {
        const rows = list(item.rows);
        const value = row => ((row.views || {})[view] || {}).spark_gap;
        const values = rows.map(row => (value(row) || {}).average).filter(finite);
        const upper = Math.max(2, Math.ceil(Math.max(0, ...values)));
        const title = el("h3", fill(view === "without_tax"
            ? t("Spark gap at the average price, before tax and rebates: {customer}")
            : t("Spark gap at the average price, with tax and rebates: {customer}"), { customer: customerName(item) }));
        title.id = "spark-chart-title";
        const note = el("p", t("Electricity price \u00f7 heating-fuel price per kWh of energy. The line marks 1 (the same "
            + "price per kWh); every region uses the same scale, 0 to {upper}.", { upper }), "rm-note");
        const body = rows.map(row => {
            const line = el("div", null, "spark-chart-row");
            line.dataset.region = row.region;
            line.style.setProperty("--region-color", `hsl(${HUES[row.region] ?? 200}, 60%, 38%)`);
            const territory = list(row.labels).includes("before_subsidies");
            const region = regionName(row);
            line.append(el("span", [territory ? fill(t("{name} (before subsidies)"), { name: region }) : region,
                " \u00b7 ", fuelName(row)]));
            const gap = (value(row) || {}).average;
            if (row.status !== "ok" || !finite(gap)) {
                line.append(el("span", t("Not available"), "spark-chart-unavailable"));
                return line;
            }
            const track = el("div", null, "spark-track");
            track.setAttribute("aria-hidden", "true");
            track.style.setProperty("--one", `${100 / upper}%`);
            const bar = el("div", null, "spark-bar");
            bar.dataset.value = String(gap);
            bar.style.width = `${Math.min(gap, upper) / upper * 100}%`;
            bar.style.backgroundColor = `hsl(${HUES[row.region] ?? 200}, 60%, 45%)`;
            track.append(bar);
            line.append(track, el("span", ratio(gap), "spark-chart-value"));
            return line;
        });
        byId("spark-chart").replaceChildren(title, note, ...body);
        // Named by its title only once the title exists: an empty section never points at a missing element.
        byId("spark-chart").setAttribute("aria-labelledby", "spark-chart-title");
    }

    function detailsFor(row) {
        const details = el("details");
        details.append(el("summary", t("Utilities and sources")));
        const groups = [[t("Electricity"), row.electricity]];
        if (row.fuel === "gas") groups.push([t("Natural gas"), row.fuel_prices]);
        groups.forEach(([label, prices]) => {
            if (!prices) return;
            const names = list(prices.utilities).map(utility => {
                const heat = list(utility.heating_values).map(value => (value.id === "cer_fallback"
                    ? t("{value} MJ/m\u00b3 (CER factor)", { value: two.format(value.mj_per_m3) })
                    : t("{value} MJ/m\u00b3", { value: two.format(value.mj_per_m3) })));
                return [src(utility.utility), heat.length ? [" (", joinWith(heat, ", "), ")"] : null];
            });
            if (names.length) {
                details.append(el("p", fill(t("{fuel}: {utilities}"), { fuel: label, utilities: joinWith(names, "; ") })));
            }
            dataItems(prices, "notes").forEach(note => {
                const paragraph = el("p", note.text);
                if (note.source) markSource(paragraph);
                details.append(paragraph);
            });
            dataItems(prices, "marginal_left_out").forEach(item => details.append(el("p",
                fill(t("Left out of the marginal: {reason}"), { reason: src(item.text, item.source) }))));
        });
        if (row.fuel === "heating_oil" && row.fuel_prices && row.fuel_prices.available) {
            const oil = row.fuel_prices;
            const taxes = list(oil.tax_lines).map(line => fill(line.kind === "rebate" ? t("{name} {rate}% rebate")
                : t("{name} {rate}%"), { name: dataNode(line, "name"), rate: whole.format(line.rate * 100) }));
            details.append(el("p", fill(t("Heating oil: {cents}\u00a2/L in {place}, {month} (Statistics Canada, as paid; "
                + "{kwh} kWh per litre). Taxes removed for the before-tax view: {taxes}."), {
                cents: one.format(oil.cents_per_litre), place: src(oil.geo), month: month(oil.month),
                kwh: two.format(oil.kwh_per_litre), taxes: taxes.length ? joinWith(taxes, ", ") : t("none reviewed"),
            })));
        }
        return details;
    }

    function table(item, view) {
        const residential = item.id === "residential";
        const average = text => fill(t("Average {value}"), { value: text });
        const marginal = text => fill(t("Marginal {value}"), { value: text });
        const tableNode = el("table", null, "rm-table spark-table");
        tableNode.append(el("caption", fill(view === "without_tax"
            ? t("{customer}: prices before tax and rebates, average and marginal; one row per region. Running cost only.")
            : t("{customer}: prices with tax and rebates, average and marginal; one row per region. Running cost only."),
        { customer: customerName(item) })));
        const head = el("tr");
        [t("Region and fuel"), t("Electricity"), t("Heating fuel"), t("Spark gap"), t("Break-even heat pump COP")]
            .concat(residential ? [t("Realistic heat pump COP"), t("Result (running cost only)")] : [])
            .concat([t("Notes")]).forEach(text => {
                const th = el("th", text);
                th.scope = "col";
                head.append(th);
            });
        const thead = el("thead");
        thead.append(head);
        const tbody = el("tbody");
        list(item.rows).forEach(row => {
            const tr = el("tr");
            tr.dataset.region = row.region;
            const th = el("th");
            th.scope = "row";
            lines(th, [[regionName(row)], [fuelName(row), "spark-sub"]]);
            tr.append(th);
            const parts = (row.views || {})[view];
            const columns = residential ? 6 : 4;
            if (row.status !== "ok" || !parts) {
                const td = el("td", null, "spark-unavailable");
                td.colSpan = columns;
                lines(td, [[t("Not available")]].concat(dataItems(row, "reasons")
                    .map(reason => [src(reason.text, reason.source), "spark-sub"])));
                tr.append(td);
            } else {
                tr.append(lines(el("td"), [[average(price(parts.electricity.average))],
                    [marginal(price(parts.electricity.marginal)), "spark-sub"]]));
                tr.append(lines(el("td"), [[average(price(parts.fuel.average))],
                    [marginal(price(parts.fuel.marginal)), "spark-sub"]]));
                tr.append(lines(el("td"), [[average(ratio(parts.spark_gap.average)), "spark-headline"],
                    [marginal(ratio(parts.spark_gap.marginal)), "spark-sub"]]));
                tr.append(lines(el("td"), [[average(copText(parts.break_even_cop.average, row.efficiency))],
                    [marginal(copText(parts.break_even_cop.marginal, row.efficiency)), "spark-sub"]]));
                if (residential) {
                    const cop = row.realistic_cop;
                    tr.append(lines(el("td"), cop ? [[t("Standard {cop}", { cop: one.format(cop.standard) })],
                        [t("Cold-climate {cop}", { cop: one.format(cop.cold_climate) })],
                        [fill(t("{city} climate (approximate)"), { city: src(cop.city) }), "spark-sub"]]
                        : [[t("No modelled city"), "spark-sub"]]));
                    const verdict = parts.verdict;
                    tr.append(lines(el("td", null, verdict ? `spark-verdict spark-${verdict.code}` : ""), verdict
                        ? [[dataNode(verdict, "text")],
                            [verdict.marginal_note ? dataNode(verdict, "marginal_note") : null, "spark-sub"]]
                        : [[t("Break-even only"), "spark-sub"]]));
                }
                if (list(parts.missing).length) {
                    tr.lastChild.append(el("span", fill(t("Not available: {missing}"), {
                        missing: joinWith(dataItems(parts, "missing").map(item => src(item.text, item.source)), "; "),
                    }), "spark-line spark-sub"));
                }
            }
            const notes = el("td");
            const tags = list(row.labels).map(label => LABELS[label]).filter(Boolean);
            if (tags.length) notes.append(lines(el("span"), tags.map(tag => [tag, "spark-tag"])));
            const after = (row.views || {}).after_subsidy;
            if (after && row.status === "ok") {
                notes.append(el("span", fill(t("After automatic subsidies, before tax: spark gap {gap} (marginal "
                    + "{marginal}), break-even COP {cop}."), {
                    gap: ratio(after.spark_gap.average), marginal: ratio(after.spark_gap.marginal),
                    cop: copText(after.break_even_cop.average, row.efficiency),
                }), "spark-line spark-subsidy"));
            }
            if (row.fuel === "heating_oil" && row.fuel_prices && row.fuel_prices.month) {
                notes.append(el("span", t("Oil price: {month}.", { month: month(row.fuel_prices.month) }), "spark-line spark-sub"));
            }
            notes.append(detailsFor(row));
            tr.append(notes);
            tbody.append(tr);
        });
        tableNode.append(thead, tbody);
        byId("spark-content").replaceChildren(tableNode);
    }

    function sourceItem(parent, text, url) {
        const item = el("li", text);
        item.append(" ");
        const anchor = link(url);
        if (anchor) item.append(anchor);
        parent.append(item);
    }

    // The keys of a map the pipeline writes (oil.not_available: region code -> text), without their "<code>_fr" French.
    function textKeys(map) {
        return Object.keys(map || {}).filter(key => !key.endsWith("_fr") && typeof map[key] === "string");
    }

    function renderNotes(item) {
        const assumptions = data.assumptions || {};
        const section = byId("spark-notes");
        const heading = el("h3", t("Method and sources"));
        const items = el("ul", null, "spark-sources");
        const fuels = assumptions.comparison_fuels || {};
        if (fuels.rule) sourceItem(items, fill(t("Comparison fuel: {rule}"), { rule: dataNode(fuels, "rule") }));
        if (fuels.left_out) sourceItem(items, [dataNode(fuels, "left_out")]);
        list((fuels.shares || {}).sources).forEach(source => sourceItem(items, [src(source.title)], source.url));
        const oil = assumptions.heating_oil || {};
        if (item.id === "residential" && oil.price_basis) {
            sourceItem(items, fill(t("Heating oil: {basis}"), { basis: dataNode(oil, "price_basis") }),
                (oil.price_basis_source || {}).url);
            sourceItem(items, [fill(t("Oil energy: {value} MJ per litre ({label})."), {
                value: two.format(oil.energy_mj_per_litre), label: dataNode(oil, "energy_label"),
            }), " ", oil.energy_derivation ? dataNode(oil, "energy_derivation") : ""], (list(oil.energy_sources)[0] || {}).url);
            textKeys(oil.not_available).forEach(code => sourceItem(items, [dataNode(oil.not_available, code)]));
        }
        const values = assumptions.gas_heating_values || {};
        list(values.entries).forEach(entry => sourceItem(items, fill(t("Gas heating value, {utility}: {value} MJ/m\u00b3 "
            + "({kind})."), { utility: src(entry.utility), value: two.format(entry.mj_per_m3), kind: dataNode(entry, "kind") }),
        (entry.source || {}).url));
        if (values.fallback) {
            sourceItem(items, fill(t("Other gas billed in m\u00b3: {value} MJ/m\u00b3, {label} ({note})"), {
                value: two.format(values.fallback.mj_per_m3), label: dataNode(values.fallback, "label"),
                note: dataNode(values.fallback, "applies_to_note"),
            }), (values.fallback.source || {}).url);
        }
        const efficiency = assumptions.efficiency || {};
        const homes = efficiency.residential || {};
        const business = list((efficiency.commercial || {}).gas);
        (item.id === "residential" ? Object.values(homes) : business).forEach(entry =>
            sourceItem(items, fill(t("Efficiency: {label}. {source}."), {
                label: dataNode(entry, "label"), source: src((entry.source || {}).title || ""),
            }), (entry.source || {}).url));
        if (item.id !== "residential" && (efficiency.commercial || {}).note) {
            sourceItem(items, [dataNode(efficiency.commercial, "note")]);
        }
        const cop = assumptions.realistic_cop || {};
        if (item.id === "residential" && cop.source) {
            sourceItem(items, fill(t("Realistic heat pump COP: {measure} {note}"), {
                measure: dataNode(cop, "measure"), note: cop.note ? dataNode(cop, "note") : "",
            }), cop.source.url);
        }
        if (item.id !== "residential") {
            sourceItem(items, t("Business prices with tax are as billed; GST/HST registrants can generally recover "
                + "GST/HST through input tax credits (not modelled)."));
        }
        if (list(item.rows).some(row => list(row.labels).includes("estimated_energy"))) {
            sourceItem(items, t("Ontario and Alberta mid-size buildings: the electricity includes the estimated market "
                + "energy of the Representative Models page (labelled Estimated energy)."));
        }
        if (list(item.rows).some(row => list(row.labels).includes("before_subsidies"))) {
            sourceItem(items, t("Territories: prices before territorial subsidies; the figures after automatic "
                + "subsidies are before tax."));
        }
        section.replaceChildren(heading, items);
    }

    function render() {
        if (!data) return;
        const item = customer();
        const view = byId("spark-tax").value === "without_tax" ? "without_tax" : "with_tax";
        const shared_ = shared();
        const date = shared_.formatDate ? shared_.formatDate(data.as_of) : data.as_of;
        const months = list(((data.input || {}).oil_prices || {}).months).map(month);
        byId("spark-asof").textContent = item.id === "residential" && months.length
            ? t("Prices as of {date}; heating oil {months}. Method {method}.",
                { date, months: months.join(", "), method: data.method })
            : t("Prices as of {date}. Method {method}.", { date, method: data.method });
        renderExplain(item);
        chart(item, view);
        table(item, view);
        renderNotes(item);
    }

    document.querySelectorAll("[data-across-tab]").forEach(button =>
        button.addEventListener("click", () => showTab(button.dataset.acrossTab)));
    byId("spark-customer").addEventListener("change", render);
    byId("spark-tax").addEventListener("change", render);
})();
