/**
 * Building Archetypes tab (method AC-1; owner decisions 86-114, 2026-11-24, and 166-167, 2026-11-26).
 *
 * Reads data/archetype_costs.json, built by pipeline/archetype_costs.py: the owner's simulated NECB 2020 buildings
 * (NRCan BTAP, CWEC 2020 weather) priced month by month at the tariffs stored today. Nothing is recalculated here.
 * These are SIMULATED comparison aids (AGENTS.md safeguard 8): never a bill, never live coverage, and never mixed into
 * the representative models, Across-Canada, Compare, Rate History or the model change log (decisions 104-105).
 *
 * English or French (?lang=fr; brief section 11, 2026-12-09): interface text goes through t(). Source evidence stays as
 * stored and is marked lang="en" on a French page: utility names, rate class codes, tariff and file names, stored
 * values. Texts the pipeline writes for display (class and supply reasons, notes, method) show their "<key>_fr" field
 * when it exists (dataText), otherwise the English, marked.
 */
(function () {
    "use strict";

    const { t, tp, lang, numberFormat, monthName, formatDay, collator, markSource, dataText } = window.CUC_I18N;
    const DATA_URL = "data/archetype_costs.json";
    const SVG_NS = "http://www.w3.org/2000/svg";
    const byId = id => document.getElementById(id);
    const list = value => Array.isArray(value) ? value.filter(item => item != null) : [];
    const finite = value => typeof value === "number" && Number.isFinite(value);
    const own = (table, code) => (Object.prototype.hasOwnProperty.call(table, code) ? table[code] : undefined);
    const DASH = "\u2014";
    const HEATING = { Electricity: t("Electric heating"), NaturalGas: t("Natural gas heating") };
    const SUPPLY = {
        rpp_tou: t("Regulated Price Plan, time-of-use"),
        market: t("Market price plus Class B Global Adjustment (estimated)"),
        rate_of_last_resort: t("Rate of Last Resort"),
        pool: t("Alberta pool price (estimated)"),
        utility: t("Default gas supply"),
    };
    // The French names of the NRCan BTAP building types and of the charge groups. English pages show the labels the
    // pipeline writes (data/models/archetypes.json building_labels, archetype_costs.py GROUP_TEXT); these keys repeat
    // them, and a pipeline "label_fr" or "<group>_fr" takes precedence (codeLabel).
    const BUILDINGS = {
        FullServiceRestaurant: t("Full-service restaurant"),
        HighriseApartment: t("High-rise apartment"),
        Hospital: t("Hospital"),
        LargeHotel: t("Large hotel"),
        LargeOffice: t("Large office"),
        LowriseApartment: t("Low-rise apartment"),
        MediumOffice: t("Medium office"),
        MidriseApartment: t("Mid-rise apartment"),
        Outpatient: t("Outpatient clinic"),
        PrimarySchool: t("Primary school"),
        QuickServiceRestaurant: t("Quick-service restaurant"),
        RetailStandalone: t("Stand-alone retail"),
        RetailStripmall: t("Strip mall"),
        SecondarySchool: t("Secondary school"),
        SmallHotel: t("Small hotel"),
        SmallOffice: t("Small office"),
        Warehouse: t("Warehouse"),
    };
    const GROUPS = {
        fixed: t("Fixed charges (service, administration)"),
        energy: t("Energy (supply or commodity)"),
        distribution_volumetric: t("Delivery charges per unit used"),
        demand: t("Demand charges (per kW or kVA)"),
        transmission: t("Transmission charges"),
        regulatory: t("Regulatory charges"),
        riders: t("Rate riders"),
        carbon: t("Carbon charges"),
        other: t("Other charges"),
    };
    const whole = numberFormat({ style: "currency", currency: "CAD", maximumFractionDigits: 0 });
    const cents = numberFormat({ style: "currency", currency: "CAD", minimumFractionDigits: 2,
        maximumFractionDigits: 2 });
    const one = numberFormat({ minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const count = numberFormat({ maximumFractionDigits: 0 });
    const compareText = collator().compare;
    let data = null;
    let loading = null;
    let sort = { key: "total", direction: "desc" };
    let selected = null;

    function el(tag, text, className) {
        const node = document.createElement(tag);
        if (text != null) node.textContent = text;
        if (className) node.className = className;
        return node;
    }

    /** A link to an http(s) address; content is text or the parts of compose(). */
    function link(url, content) {
        if (typeof url !== "string" || !/^https?:\/\//i.test(url)) return null;
        const parts = [].concat(content == null ? [] : content).filter(part => part !== "");
        const anchor = el("a");
        anchor.append(...(parts.length ? parts : [t("(source)")]));
        anchor.href = url;
        anchor.target = "_blank";
        anchor.rel = "noopener";
        return anchor;
    }

    function badge(text, extra) {
        return el("span", text, `arch-badge${extra ? ` ${extra}` : ""}`);
    }

    function money(value) {
        return finite(value) ? whole.format(value) : DASH;
    }

    // These values have always been shown with toFixed (its rounding, no digit grouping), so English stays exactly as
    // it was; French takes a decimal comma.
    function fixed(value, digits) {
        const text = Number(value).toFixed(digits);
        return lang === "fr" ? text.replace(".", ",") : text;
    }

    /** Source text inside interface text: its own lang="en" span on a French page (WCAG 3.1.2), plain text in English. */
    function sourceNode(text, source = true) {
        return source && lang !== "en" ? markSource(el("span", text)) : String(text);
    }

    /** An element holding only a dataText() result, marked lang="en" when the English is shown on a French page. */
    function dataElement(tag, entry, className) {
        const node = el(tag, entry.text, className);
        return entry.source ? markSource(node) : node;
    }

    /**
     * The parts (text and nodes) of a translated sentence whose {placeholders} hold nodes, such as source text in its
     * own marked span (sourceNode): pass it the template that t() returns without params.
     */
    function compose(template, parts) {
        return template.split(/\{(\w+)\}/).map((piece, index) => {
            if (index % 2 === 0) return piece;
            if (!Object.prototype.hasOwnProperty.call(parts, piece)) return `{${piece}}`;
            return parts[piece] instanceof Node ? parts[piece] : String(parts[piece]);
        }).filter(part => part !== "");
    }

    /**
     * A list the pipeline writes for display (fuel reasons, method notes, exclusions) as dataText() entries: item by
     * item, its "<key>_fr" list when the pipeline writes one.
     */
    function dataList(record, key) {
        const french = record && Array.isArray(record[`${key}_fr`]) ? record[`${key}_fr`] : [];
        return (record && Array.isArray(record[key]) ? record[key] : [])
            .map((text, index) => (text == null ? null : dataText({ text, text_fr: french[index] }, "text")))
            .filter(Boolean);
    }

    /**
     * A label the pipeline writes for a code (a building type, a charge group). English pages show the pipeline's
     * text; French pages its "<key>_fr" when it writes one, else this view's translation of the code, else the
     * English, marked as source.
     */
    function codeLabel(record, key, translated) {
        const entry = dataText(record, key);
        if (lang === "en" || (entry.text && !entry.source) || !translated) return entry;
        return { text: translated, source: false };
    }

    function buildingName(run) {
        const name = codeLabel(run, "label", own(BUILDINGS, run.building_type));
        if (name.text) return name;
        return { text: String(run.building_type == null ? "" : run.building_type), source: lang !== "en" };
    }

    // A heating code without a label here (never expected: BTAP runs heat with electricity or natural gas) stays as
    // stored.
    function heatingLabel(code) {
        return own(HEATING, code) || (code == null ? "" : sourceNode(String(code)));
    }

    function view() {
        return byId("arch-tax").value === "without_tax" ? "without_tax" : "with_tax";
    }

    function total(run) {
        const value = (run.total || {})[view()];
        return run.total && run.total.status === "ok" && finite(value) ? value : null;
    }

    function perM2(run) {
        const value = (run.total || {})[view() === "with_tax" ? "per_m2_with_tax" : "per_m2_without_tax"];
        return finite(value) ? value : null;
    }

    function electricCents(run) {
        const effective = ((run.electricity || {}).effective) || {};
        const value = effective[view() === "with_tax" ? "cents_per_kwh_with_tax" : "cents_per_kwh_without_tax"];
        return finite(value) ? value : null;
    }

    const SORTS = { total, per_m2: perM2, cents: electricCents };

    // ── Loading ───────────────────────────────────────────────

    function usable(json) {
        return json && typeof json === "object" && typeof json.method_version === "string" && json.method_version
            && json.label === "SIMULATED" && Array.isArray(json.runs);
    }

    function load() {
        if (loading) return loading;
        byId("arch-loading").classList.remove("hidden");
        loading = fetch(DATA_URL)
            .then(response => {
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                return response.json();
            })
            .then(json => {
                if (!usable(json)) throw new Error("not a simulated archetype cost file");
                data = json;
                byId("arch-loading").classList.add("hidden");
                byId("arch-notice").classList.add("hidden");
                byId("arch-content").classList.remove("hidden");
                fillFilters();
                render();
                renderNotes();
            })
            .catch(error => {
                loading = null;
                console.warn("Building archetype costs unavailable:", error);
                const notice = byId("arch-notice");
                notice.textContent = t("Building archetype costs are not available: the file is missing or could not "
                    + "be read. The other views are not affected; open this tab again to retry.");
                notice.classList.remove("hidden");
                byId("arch-content").classList.add("hidden");
            })
            .finally(() => byId("arch-loading").classList.add("hidden"));
        return loading;
    }

    function fillFilters() {
        const types = [...new Map(list(data.runs).map(run => [run.building_type, buildingName(run)]))]
            .sort((a, b) => compareText(a[1].text, b[1].text));
        const select = byId("arch-type");
        select.replaceChildren(new Option(t("All building types"), ""));
        types.forEach(([value, name]) => {
            const option = new Option(name.text, value);
            select.append(name.source ? markSource(option) : option);
        });
        const cities = [...new Set(list(data.runs).map(run => run.city))].sort();
        const city = byId("arch-city");
        city.replaceChildren(new Option(t("Toronto and Calgary"), ""));
        cities.forEach(name => city.append(new Option(name, name)));
    }

    function filtered() {
        const city = byId("arch-city").value;
        const type = byId("arch-type").value;
        const fuel = byId("arch-fuel").value;
        return list(data.runs).filter(run => (!city || run.city === city) && (!type || run.building_type === type)
            && (!fuel || run.heating_fuel === fuel));
    }

    // ── Table ─────────────────────────────────────────────────

    function sortedRuns() {
        const value = SORTS[sort.key] || total;
        const sign = sort.direction === "asc" ? 1 : -1;
        return filtered().sort((a, b) => {
            const left = value(a);
            const right = value(b);
            if (left == null && right == null) return compareText(buildingName(a).text, buildingName(b).text);
            if (left == null) return 1;
            if (right == null) return -1;
            return sign * (left - right);
        });
    }

    function header(label, key) {
        const th = el("th");
        th.scope = "col";
        if (!key) {
            th.textContent = label;
            return th;
        }
        const button = el("button", label, "arch-sort");
        button.type = "button";
        button.dataset.sort = key;
        th.setAttribute("aria-sort", sort.key === key ? (sort.direction === "asc" ? "ascending" : "descending") : "none");
        button.addEventListener("click", () => {
            sort = { key, direction: sort.key === key && sort.direction === "desc" ? "asc" : "desc" };
            render();
        });
        th.append(button);
        return th;
    }

    function cell(text, label, className) {
        const td = el("td", text, className);
        td.dataset.label = label;
        return td;
    }

    // The accessible name of a row's Details button: one sentence per heating fuel, so French keeps its own word order.
    function detailsLabel(run, building) {
        const parts = { building: building.text, city: run.city };
        if (run.heating_fuel === "Electricity") return t("Details for {building}, {city}, Electric heating", parts);
        if (run.heating_fuel === "NaturalGas") return t("Details for {building}, {city}, Natural gas heating", parts);
        return t("Details for {building}, {city}, {heating}", { ...parts, heating: "" });
    }

    function render() {
        if (!data) return;
        const runs = sortedRuns();
        const withTax = view() === "with_tax";
        const table = el("table", null, "arch-table");
        const caption = el("caption", withTax
            ? tp("{n} simulated building, with tax and rebates", "{n} simulated buildings, with tax and rebates", runs.length)
            : tp("{n} simulated building, before tax and rebates", "{n} simulated buildings, before tax and rebates",
                runs.length));
        const labels = {
            building: t("Simulated building"), heating: t("Heating"), cost: t("Annual cost"), area: t("Per m\u00b2"),
            cents: t("Electricity \u00a2/kWh"), classes: t("Rate classes"), details: t("Details"),
        };
        const thead = el("thead");
        const head = el("tr");
        head.append(header(labels.building), header(labels.heating), header(labels.cost, "total"),
            header(labels.area, "per_m2"), header(labels.cents, "cents"), header(labels.classes),
            header(labels.details));
        thead.append(head);
        const tbody = el("tbody");
        runs.forEach(run => {
            const tr = el("tr");
            tr.dataset.run = run.id;
            if (selected === run.id) tr.classList.add("arch-selected");
            const building = buildingName(run);
            const name = cell(null, labels.building, "arch-name");
            const title = el("strong");
            title.append(sourceNode(building.text, building.source), ` \u00b7 ${run.city}`);
            name.append(title, " ", badge(t("Simulated")));
            const tags = el("span", null, "arch-tags");
            if ((run.electricity || {}).supply && run.electricity.supply.estimated) {
                tags.append(badge(t("Estimated energy"), "arch-badge-caution"));
            }
            if ((run.quality || {}).flagged) tags.append(badge(t("Quality flag"), "arch-badge-caution"));
            if (run.apartment) tags.append(badge(t("Bulk-metered building")));
            if (tags.childNodes.length) name.append(tags);
            const costText = total(run) == null ? t("Not computable") : money(total(run));
            // Rate class codes are source evidence; a fuel without one shows a dash or "not computable".
            const classes = cell(null, labels.classes);
            [run.electricity, run.gas].filter(Boolean).forEach((fuel, index) => {
                const code = (fuel.class || {}).code;
                if (index) classes.append(" + ");
                classes.append(code ? sourceNode(code) : (fuel.status === "ok" ? DASH : t("not computable")));
            });
            const heating = cell(null, labels.heating);
            heating.append(heatingLabel(run.heating_fuel));
            const open = el("button", labels.details, "arch-open");
            open.type = "button";
            open.setAttribute("aria-label", detailsLabel(run, building));
            open.addEventListener("click", () => showDetail(run.id));
            const action = cell(null, labels.details);
            action.append(open);
            tr.append(name, heating,
                cell(costText, labels.cost, "rm-num"),
                cell(perM2(run) == null ? DASH : cents.format(perM2(run)), labels.area, "rm-num"),
                cell(electricCents(run) == null ? DASH : t("{value}\u00a2", { value: one.format(electricCents(run)) }),
                    labels.cents, "rm-num"),
                classes, action);
            tbody.append(tr);
        });
        table.append(caption, thead, tbody);
        byId("arch-table-wrap").replaceChildren(table);
        const summary = data.summary || {};
        byId("arch-asof").textContent = t("Tariffs and market history as of {date}; {computable} of {runs} simulated "
            + "buildings priced. Method {method}.", { date: formatDay(data.as_of, "long"),
            computable: summary.computable || 0, runs: summary.runs || 0, method: data.method_version });
        if (selected) showDetail(selected, false);
    }

    // ── Detail ────────────────────────────────────────────────

    /** A label/value row; label and value are text, a node or compose() parts. Returns the value cell. */
    function row(table, label, value) {
        const tr = el("tr");
        const th = el("th");
        th.scope = "row";
        th.append(...[].concat(label));
        const td = el("td");
        if (value instanceof Node) td.append(value);
        else if (Array.isArray(value) && value.length) td.append(...value);
        else td.textContent = value == null || value === "" || Array.isArray(value) ? DASH : String(value);
        tr.append(th, td);
        table.append(tr);
        return td;
    }

    function keyValues(title) {
        const section = el("div", null, "arch-block");
        section.append(el("h4", title));
        const table = el("table", null, "arch-kv");
        section.append(table);
        return [section, table];
    }

    function fuelMonths(fuel) {
        const key = view();
        return Array.from({ length: 12 }, (_, index) => {
            const month = list((fuel || {}).months)[index];
            return month && finite(month[key]) ? month[key] : 0;
        });
    }

    function chartLabel(withTax, gas) {
        if (withTax) {
            return gas ? t("Monthly cost, with tax and rebates: electricity and natural gas stacked")
                : t("Monthly cost, with tax and rebates: electricity");
        }
        return gas ? t("Monthly cost, before tax and rebates: electricity and natural gas stacked")
            : t("Monthly cost, before tax and rebates: electricity");
    }

    function chart(run) {
        const electric = run.electricity && run.electricity.status === "ok" ? fuelMonths(run.electricity) : null;
        const gas = run.gas && run.gas.status === "ok" ? fuelMonths(run.gas) : null;
        const wrap = el("div", null, "arch-chart-wrap");
        if (!electric) {
            wrap.append(el("p", t("No monthly chart: the building's electricity is not computable."), "section-desc"));
            return wrap;
        }
        const totals = electric.map((value, index) => value + (gas ? gas[index] : 0));
        const top = Math.max(...totals, 1);
        const width = 600;
        const height = 220;
        const left = 8;
        const bottom = 20;
        const step = (width - left) / 12;
        const svg = document.createElementNS(SVG_NS, "svg");
        svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
        svg.setAttribute("class", "arch-chart");
        svg.setAttribute("role", "img");
        svg.setAttribute("aria-label", chartLabel(view() === "with_tax", Boolean(gas)));
        totals.forEach((sum, index) => {
            const x = left + index * step + step * 0.15;
            const barWidth = step * 0.7;
            const month = monthName(index + 1);
            let y = height - bottom;
            [["arch-bar-electricity", electric[index]], ["arch-bar-gas", gas ? gas[index] : 0]]
                .forEach(([className, value]) => {
                    if (!(value > 0)) return;
                    const h = (height - bottom - 10) * value / top;
                    y -= h;
                    const rect = document.createElementNS(SVG_NS, "rect");
                    rect.setAttribute("x", x.toFixed(1));
                    rect.setAttribute("y", y.toFixed(1));
                    rect.setAttribute("width", barWidth.toFixed(1));
                    rect.setAttribute("height", h.toFixed(1));
                    rect.setAttribute("class", className);
                    rect.dataset.value = String(value);
                    const title = document.createElementNS(SVG_NS, "title");
                    title.textContent = className === "arch-bar-gas"
                        ? t("{month}: Gas {amount}", { month, amount: money(value) })
                        : t("{month}: Electricity {amount}", { month, amount: money(value) });
                    rect.append(title);
                    svg.append(rect);
                });
            const label = document.createElementNS(SVG_NS, "text");
            label.setAttribute("x", (x + barWidth / 2).toFixed(1));
            label.setAttribute("y", String(height - 5));
            label.setAttribute("text-anchor", "middle");
            label.setAttribute("class", "arch-axis");
            label.textContent = month;
            svg.append(label);
        });
        wrap.append(svg);
        const legend = el("p", null, "arch-legend");
        legend.append(el("span", t("Electricity"), "arch-key arch-key-electricity"));
        if (gas) legend.append(el("span", t("Natural gas"), "arch-key arch-key-gas"));
        wrap.append(legend);
        return wrap;
    }

    function monthlyTable(run) {
        const details = el("details", null, "arch-block");
        details.append(el("summary", t("Monthly costs (table)")));
        const table = el("table", null, "arch-months");
        const head = el("tr");
        [t("Month"), t("Electricity"), t("Natural gas"), t("Total")].forEach(text => {
            const th = el("th", text);
            th.scope = "col";
            head.append(th);
        });
        const thead = el("thead");
        thead.append(head);
        const tbody = el("tbody");
        const electric = run.electricity && run.electricity.status === "ok" ? fuelMonths(run.electricity) : null;
        const gas = run.gas && run.gas.status === "ok" ? fuelMonths(run.gas) : null;
        Array.from({ length: 12 }, (_, index) => monthName(index + 1)).forEach((name, index) => {
            const tr = el("tr");
            const sum = (electric ? electric[index] : 0) + (gas ? gas[index] : 0);
            tr.append(el("td", name), el("td", electric ? money(electric[index]) : DASH, "rm-num"),
                el("td", run.gas ? (gas ? money(gas[index]) : DASH) : t("none"), "rm-num"),
                el("td", electric && (!run.gas || gas) ? money(sum) : DASH, "rm-num"));
            tbody.append(tr);
        });
        table.append(thead, tbody);
        details.append(table);
        return details;
    }

    function fuelBlock(run, fuel, title) {
        const [section, table] = keyValues(title);
        if (!fuel) return null;
        if (fuel.status !== "ok") {
            row(table, t("Status"), t("Not computable"));
            const reasons = el("ul");
            dataList(fuel, "reasons").forEach(reason => reasons.append(dataElement("li", reason)));
            row(table, t("Why"), reasons);
            if (fuel.class && fuel.class.code) {
                markSource(row(table, t("Rate class"), `${fuel.utility} ${fuel.class.code}`));
            }
            return section;
        }
        markSource(row(table, t("Rate class"), `${fuel.utility} ${(fuel.class || {}).code || ""}`));
        const why = dataText(fuel.class, "reason");
        const whyCell = row(table, t("Why this class"), why.text);
        if (why.source) markSource(whyCell);
        const supply = fuel.supply || {};
        const reason = dataText(supply, "reason");
        const supplyParts = [own(SUPPLY, supply.kind) || (supply.kind ? sourceNode(String(supply.kind)) : ""),
            reason.text ? sourceNode(reason.text, reason.source) : ""].filter(Boolean);
        row(table, t("Supply"), supplyParts.flatMap((part, index) => (index ? [". ", part] : [part])));
        row(table, t("Annual cost"), t("{withTax} with tax and rebates; {beforeTax} before tax and rebates",
            { withTax: money(fuel.annual.with_tax), beforeTax: money(fuel.annual.without_tax) }));
        const effective = fuel.effective || {};
        if (fuel.unit === "kWh") {
            row(table, t("Effective rate"), t("{withTax}\u00a2/kWh with tax and rebates; {beforeTax}\u00a2/kWh before", {
                withTax: one.format(effective.cents_per_kwh_with_tax),
                beforeTax: one.format(effective.cents_per_kwh_without_tax),
            }));
        } else {
            // The dollar sign stays in the sentence: French writes it after the number ("9,53 $/GJ").
            const values = { withTax: fixed(effective.dollars_per_gj_with_tax || 0, 2),
                beforeTax: fixed(effective.dollars_per_gj_without_tax || 0, 2) };
            row(table, t("Effective rate"), finite(effective.cents_per_m3_with_tax)
                ? t("${withTax}/GJ with tax; ${beforeTax}/GJ before ({m3}\u00a2/m\u00b3 with tax)",
                    { ...values, m3: one.format(effective.cents_per_m3_with_tax) })
                : t("${withTax}/GJ with tax; ${beforeTax}/GJ before", values));
        }
        const groups = el("table", null, "arch-groups");
        Object.entries(fuel.annual.groups || {}).forEach(([key, value]) => {
            if (!finite(value) || Math.abs(value) < 0.005) return;
            const tr = el("tr");
            const name = codeLabel(data.buckets, key, own(GROUPS, key));
            const label = el("td", name.text || key);
            tr.append(name.source || !name.text ? markSource(label) : label, el("td", money(value), "rm-num"));
            groups.append(tr);
        });
        list(fuel.annual.tax_lines).forEach(line => {
            const tr = el("tr");
            const name = dataText(line, "name");
            const label = el("td");
            label.append(...compose(line.kind === "rebate" ? t("{name} ({rate}%, rebate)") : t("{name} ({rate}%)"),
                { name: sourceNode(name.text, name.source), rate: fixed(line.rate * 100, 1) }));
            tr.append(label, el("td", `${line.kind === "rebate" ? "\u2212" : ""}${money(line.amount)}`, "rm-num"));
            groups.append(tr);
        });
        row(table, t("Cost by charge group (a year)"), groups);
        if (fuel.loss_factor) {
            // The stored factor as published (1.0295), in both languages.
            row(table, t("Loss factor"), t("{factor} on energy, per-kWh transmission and regulatory charges",
                { factor: fuel.loss_factor }));
        }
        if (fuel.estimated_energy) {
            row(table, t("Estimated energy"), t("{price}\u00a2/kWh from this building's own load shape and the observed "
                + "market history (an estimate, not a retail price)",
                { price: one.format(fuel.estimated_energy.price_per_kwh * 100) }));
        }
        list(fuel.tax_not_applied).forEach(item => {
            const name = dataText(item, "name");
            const because = dataText(item, "reason");
            const reasonCell = row(table, compose(t("Not applied: {name}"), { name: sourceNode(name.text, name.source) }),
                because.text);
            if (because.source) markSource(reasonCell);
        });
        const sources = el("span");
        list(fuel.records).forEach(record => {
            const anchor = link(record.source_url, `${record.tariff_code} (${record.utility})`);
            if (anchor) sources.append(markSource(anchor), " ");
        });
        if (sources.childNodes.length) row(table, t("Tariff sources"), sources);
        return section;
    }

    function pairText(cost, withTax, values) {
        if (cost == null) {
            return withTax ? t("Not computable a year (with tax and rebates); {kwh} kWh, {gj} GJ gas", values)
                : t("Not computable a year (before tax and rebates); {kwh} kWh, {gj} GJ gas", values);
        }
        return withTax ? t("{cost} a year (with tax and rebates); {kwh} kWh, {gj} GJ gas", values)
            : t("{cost} a year (before tax and rebates); {kwh} kWh, {gj} GJ gas", values);
    }

    function pairBlock(run) {
        const other = list(data.runs).find(item => item.pair === run.pair && item.id !== run.id);
        if (!other) return null;
        const [section, table] = keyValues(t("Electric versus gas heating (same building, same city)"));
        const withTax = view() === "with_tax";
        [run, other].sort((a, b) => (a.heating_fuel === "Electricity" ? -1 : 1) - (b.heating_fuel === "Electricity" ? -1 : 1))
            .forEach(item => {
                const cost = total(item);
                const load = item.load || {};
                row(table, heatingLabel(item.heating_fuel), pairText(cost, withTax, {
                    cost: cost == null ? "" : money(cost), kwh: count.format(load.annual_kwh || 0),
                    gj: one.format(load.annual_gas_gj || 0),
                }));
            });
        return section;
    }

    // The detail heading: one sentence per heating fuel, so French keeps its own word order and lower case.
    function detailTitle(run, building) {
        const parts = { building: sourceNode(building.text, building.source), city: run.city };
        if (run.heating_fuel === "Electricity") return compose(t("{building}, {city}: Electric heating"), parts);
        if (run.heating_fuel === "NaturalGas") return compose(t("{building}, {city}: Natural gas heating"), parts);
        return compose(t("{building}, {city}: {heating}"), { ...parts, heating: heatingLabel(run.heating_fuel) });
    }

    function showDetail(id, scroll = true) {
        const run = list(data.runs).find(item => item.id === id);
        const panel = byId("arch-detail");
        if (!run) return;
        selected = id;
        document.querySelectorAll(".arch-table tbody tr").forEach(tr =>
            tr.classList.toggle("arch-selected", tr.dataset.run === id));
        const heading = el("div", null, "rm-heading");
        const title = el("h3");
        title.append(...detailTitle(run, buildingName(run)));
        heading.append(title, badge(t("Simulated")));
        const close = el("button", t("Close"), "arch-close");
        close.type = "button";
        close.addEventListener("click", () => {
            selected = null;
            panel.classList.add("hidden");
            render();
        });
        heading.append(close);
        const nodes = [heading];
        const runTotal = run.total || {};
        const summary = el("p", null, "section-desc");
        summary.textContent = runTotal.status === "ok"
            ? t("{withTax} a year with tax and rebates ({beforeTax} before), ${perM2}/m\u00b2 with tax, at today's "
                + "stored tariffs. A simulated comparison, not a bill.", { withTax: money(runTotal.with_tax),
                beforeTax: money(runTotal.without_tax), perM2: fixed(runTotal.per_m2_with_tax || 0, 2) })
            : t("Not computable: one of its fuels cannot be priced (reasons below).");
        nodes.push(summary, chart(run), monthlyTable(run));
        const [load, table] = keyValues(t("Simulated load"));
        const l = run.load || {};
        row(table, t("Floor area"), t("{area} m\u00b2", { area: count.format(run.floor_area_m2) }));
        row(table, t("Electricity"), t("{kwh} kWh a year; highest 15-minute demand {peak} kW; average monthly peak "
            + "{average} kW", { kwh: count.format(l.annual_kwh), peak: one.format(l.max_peak_kw),
            average: one.format(l.average_monthly_peak_kw) }));
        if (run.heating_fuel === "NaturalGas") {
            row(table, t("Natural gas"), finite(l.annual_gas_m3)
                ? t("{gj} GJ a year ({m3} m\u00b3)", { gj: one.format(l.annual_gas_gj), m3: count.format(l.annual_gas_m3) })
                : t("{gj} GJ a year", { gj: one.format(l.annual_gas_gj) }));
        }
        row(table, t("Energy use intensity"), t("{eui} ekWh/m\u00b2 a year", { eui: count.format(l.eui_ekwh_per_m2) }));
        const quality = run.quality || {};
        const hours = count.format(quality.unmet_occupied_hours);
        row(table, t("Simulation quality"), quality.flagged
            ? t("Flagged: {hours} occupied hours with unmet heating or cooling (above 300), so the simulated building "
                + "does not always hold its setpoints and its energy use may be understated.", { hours })
            : t("{hours} occupied unmet hours (300 or fewer).", { hours }));
        if (run.apartment) {
            const note = dataText(run.apartment, "note");
            row(table, t("Apartment building"), compose(t("{units} dwelling units. {note}"),
                { units: run.apartment.dwelling_units, note: sourceNode(note.text, note.source) }));
        }
        nodes.push(load);
        [fuelBlock(run, run.electricity, t("Electricity")), fuelBlock(run, run.gas, t("Natural gas")), pairBlock(run)]
            .filter(Boolean).forEach(node => nodes.push(node));
        const [files, filesTable] = keyValues(t("Simulation files"));
        const sources = run.sources || {};
        const csv = link(sources.timestep_csv,
            compose(t("15-minute electricity and gas ({file})"), { file: sourceNode("timestep.csv") }));
        const workbook = link(sources.results_workbook,
            compose(t("BTAP results workbook ({file})"), { file: sourceNode("output.xlsx") }));
        if (csv) row(filesTable, t("Run"), csv);
        if (workbook) row(filesTable, t("All runs"), workbook);
        markSource(row(filesTable, t("Run id"), run.id));
        nodes.push(files);
        panel.replaceChildren(...nodes);
        panel.classList.remove("hidden");
        if (scroll) panel.scrollIntoView({ block: "nearest" });
    }

    function renderNotes() {
        const section = byId("arch-notes");
        const heading = el("h3", t("How the simulated buildings are priced"));
        const items = el("ul", null, "rm-notes");
        dataList(data, "method").forEach(entry => items.append(dataElement("li", entry)));
        const missing = el("ul", null, "rm-notes");
        dataList(data, "not_applied").forEach(entry => missing.append(dataElement("li", entry)));
        section.replaceChildren(heading, dataElement("p", dataText(data, "caveat"), "section-desc"), items,
            el("h4", t("Not applied")), missing);
    }

    document.querySelectorAll('[data-view="archetypes"]').forEach(button => button.addEventListener("click", load));
    ["arch-city", "arch-type", "arch-fuel", "arch-tax"].forEach(id => byId(id).addEventListener("change", render));
})();
