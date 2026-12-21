/**
 * Time-of-use strip and energy block step chart (owner decision 180, 2026-12-11), drawn in the tariff details window
 * and below the Compare table from a tariff's stored components alone. Decision 180 reopened 7F's "no new charts" for
 * these two pictures only: there is no demand ladder, and median time-of-use periods, median tier curves and demand
 * bands stay parked (decision 181).
 *
 * Both fail closed: when a tariff's hours or blocks leave any doubt, nothing is drawn, never a guess.
 * - The strip draws only hour descriptions reviewed against their official schedule (REVIEWED_HOURS: Ontario's seven
 *   standard Regulated Price Plan descriptions; other utilities' hours join only after their own review). Every
 *   component with a time-of-use period or hours must match one, all of one schedule, and together they must cover
 *   every hour of every row exactly once.
 * - The step chart draws per-unit energy prices (per kWh, MWh, GJ or m³) published in blocks: tier numbers 1, 2, 3...
 *   with one price each, one charge type, price unit and limit unit, increasing upper limits and an open last block,
 *   and any limit a charge name states ("First 500 m³", "Next 1,050 m³", "Over 28,300 m³") agreeing with the stored
 *   one. Demand and fixed charges never enter it, and a conditional, qualified, market-linked or time-of-use block
 *   price withholds it.
 *
 * Prices keep the site's own formatting (app.js passes formatCharge); values, units, names and seasons stay as stored
 * and are marked lang="en" on French pages. Nothing is added up or converted. Built with DOM methods only.
 */
(function () {
    "use strict";

    const { t, markSource } = window.CUC_I18N;
    const SVG_NS = "http://www.w3.org/2000/svg";
    const HOURS = 24;

    // Our name of each period and the short code every strip cell shows beside its colour (never colour alone,
    // WCAG 1.4.1), in legend order.
    const PERIODS = {
        "on-peak": { name: t("On-peak"), code: t("On"), css: "tou-on" },
        "mid-peak": { name: t("Mid-peak"), code: t("Mid"), css: "tou-mid" },
        "off-peak": { name: t("Off-peak"), code: t("Off"), css: "tou-off" },
        "ultra-low-overnight": { name: t("Ultra-low overnight"), code: t("ULO"), css: "tou-ulo" },
    };
    const PERIOD_ORDER = Object.keys(PERIODS);

    // The rows of each schedule: season by type of day. Holidays share the weekend row, as the descriptions say.
    const SCHEDULE_ROWS = {
        tou: [
            { key: "winter-weekday", label: t("Winter, weekdays") },
            { key: "winter-weekend", label: t("Winter, weekends and holidays") },
            { key: "summer-weekday", label: t("Summer, weekdays") },
            { key: "summer-weekend", label: t("Summer, weekends and holidays") },
        ],
        ulo: [
            { key: "all-weekday", label: t("All year, weekdays") },
            { key: "all-weekend", label: t("All year, weekends and holidays") },
        ],
    };

    // The reviewed hour descriptions (decision 180): the seven texts the Ontario scrapers store for the Regulated Price
    // Plan, checked against the OEB's time-of-use and ultra-low overnight schedules
    // (https://www.oeb.ca/consumer-information-and-protection/electricity-rates), each with the hours it covers in
    // each row. Hours are hour-beginning (7 is 7 a.m. to 8 a.m.); a range [start, end) stops before `end`. A new entry
    // needs the same review of its official source.
    const REVIEWED_HOURS = [
        {
            province: "ON", schedule: "tou", period: "on-peak",
            text: "Winter (November 1 - April 30): Weekdays 7 a.m. \u2013 11 a.m. and 5 p.m. \u2013 7 p.m.; "
                + "Summer (May 1 - October 31): Weekdays 11 a.m. \u2013 5 p.m.",
            hours: { "winter-weekday": [[7, 11], [17, 19]], "summer-weekday": [[11, 17]] },
        },
        {
            province: "ON", schedule: "tou", period: "mid-peak",
            text: "Winter (November 1 - April 30): Weekdays 11 a.m. \u2013 5 p.m.; "
                + "Summer (May 1 - October 31): Weekdays 7 a.m. \u2013 11 a.m. and 5 p.m. \u2013 7 p.m.",
            hours: { "winter-weekday": [[11, 17]], "summer-weekday": [[7, 11], [17, 19]] },
        },
        {
            province: "ON", schedule: "tou", period: "off-peak",
            text: "Winter (November 1 - April 30): Weekdays 7 p.m. \u2013 7 a.m. Weekends and holidays all day; "
                + "Summer (May 1 - October 31): Weekdays 7 p.m. \u2013 7 a.m. Weekends and holidays all day",
            hours: {
                "winter-weekday": [[0, 7], [19, 24]], "winter-weekend": [[0, 24]],
                "summer-weekday": [[0, 7], [19, 24]], "summer-weekend": [[0, 24]],
            },
        },
        {
            province: "ON", schedule: "ulo", period: "on-peak",
            text: "All year: Weekdays 4 p.m. \u2013 9 p.m.",
            hours: { "all-weekday": [[16, 21]] },
        },
        {
            province: "ON", schedule: "ulo", period: "mid-peak",
            text: "All year: Weekdays 7 a.m. \u2013 4 p.m. and 9 p.m. to 11 p.m.",
            hours: { "all-weekday": [[7, 16], [21, 23]] },
        },
        {
            province: "ON", schedule: "ulo", period: "off-peak",
            text: "All year: Weekends and holidays 7 a.m. \u2013 11 p.m.",
            hours: { "all-weekend": [[7, 23]] },
        },
        {
            province: "ON", schedule: "ulo", period: "ultra-low-overnight",
            text: "All year: Every day 11 p.m. - 7 a.m.",
            hours: { "all-weekday": [[0, 7], [23, 24]], "all-weekend": [[0, 7], [23, 24]] },
        },
    ];

    // The stored texts differ only in spacing and in the dash of a range (an en dash in most, a hyphen in "11 p.m. -
    // 7 a.m."), so matching treats every dash alike and every run of spaces as one space; any other difference in
    // wording fails closed.
    function normalizeHours(text) {
        return String(text).replace(/[\u2010-\u2015\u2212]/g, "-").replace(/\s+/g, " ").trim();
    }

    const REVIEWED_INDEX = new Map(REVIEWED_HOURS.map(entry =>
        [`${entry.province}|${normalizeHours(entry.text)}`, entry]));

    // Per-unit energy prices: the step chart's price axis. Per-day, per-kW and percentage charges are not energy blocks.
    const ENERGY_PRICE_UNIT = /^(?:\$|¢)\s*\/\s*(?:kWh|MWh|GJ|m³|m3)$/i;
    const NOT_ENERGY_TYPES = new Set(["demand", "fixed"]);
    // A limit stated in a charge name must agree with the stored limits of its block (a stored block size read as a
    // limit, or a shifted tier, then fails closed).
    const NAME_NUMBER = "(\\d[\\d,]*(?:\\.\\d+)?)";
    const NAME_LIMITS = [
        [new RegExp(`\\bfirst\\s+${NAME_NUMBER}`, "i"), (value, lower, upper) => lower === 0 && upper === value],
        [new RegExp(`\\bnext\\s+${NAME_NUMBER}`, "i"),
            (value, lower, upper) => upper !== null && Math.abs(upper - lower - value) < 1e-9],
        [new RegExp(`\\bup to\\s+${NAME_NUMBER}`, "i"), (value, lower, upper) => upper === value],
        [new RegExp(`\\b(?:over|above|exceeding|(?:in )?excess of)\\s+${NAME_NUMBER}`, "i"),
            (value, lower) => lower === value],
    ];

    function list(value) {
        return Array.isArray(value) ? value : [];
    }

    function textOf(value) {
        return value === null || value === undefined ? "" : String(value).trim();
    }

    function present(value) {
        return value !== null && value !== undefined && value !== "";
    }

    function finite(value) {
        return typeof value === "number" && Number.isFinite(value);
    }

    // A stored limit as stored (1350.0 shows as 1350): source evidence keeps its published form.
    function stored(value) {
        return String(Number(value));
    }

    // ── Time-of-use strip ─────────────────────────────────────

    /**
     * The tariff's hour grid, or null. Every component carrying a time-of-use period or hours must match a reviewed
     * description of the tariff's province with the same period, without its own season, tier, demand threshold or
     * qualifier; all must belong to one schedule; and every hour of every row must be covered exactly once.
     */
    function touGrid(rate) {
        const timed = list(rate && rate.components).filter(c => c && (textOf(c.tou_period) || textOf(c.tou_hours)));
        if (!timed.length) return null;
        const matched = [];
        const cells = {};
        for (const component of timed) {
            const entry = REVIEWED_INDEX.get(`${textOf(rate.province)}|${normalizeHours(textOf(component.tou_hours))}`);
            if (!entry || textOf(component.tou_period).toLowerCase() !== entry.period) return null;
            if (textOf(component.season) || textOf(component.season_months) || present(component.tier_number)
                || present(component.tier_threshold) || present(component.demand_threshold_kw)
                || textOf(component.sub_component)) return null;
            if (matched.length && entry.schedule !== matched[0].entry.schedule) return null;
            matched.push({ component, entry });
            Object.keys(entry.hours).forEach(row => {
                const hours = cells[row] || (cells[row] = Array.from({ length: HOURS }, () => []));
                entry.hours[row].forEach(([start, end]) => {
                    for (let hour = start; hour < end; hour += 1) hours[hour].push({ component, period: entry.period });
                });
            });
        }
        const schedule = matched[0].entry.schedule;
        const rows = SCHEDULE_ROWS[schedule].map(row => ({ key: row.key, label: row.label, cells: cells[row.key] || [] }));
        if (rows.some(row => row.cells.length !== HOURS || row.cells.some(cell => cell.length !== 1))) return null;
        return {
            schedule,
            rows: rows.map(row => ({ key: row.key, label: row.label, cells: row.cells.map(cell => cell[0]) })),
            periods: matched.map(({ component, entry }) => ({ component, period: entry.period }))
                .sort((a, b) => PERIOD_ORDER.indexOf(a.period) - PERIOD_ORDER.indexOf(b.period)),
        };
    }

    // ── Energy blocks ─────────────────────────────────────────

    function nameAgrees(name, lower, upper) {
        const text = String(name || "");
        return NAME_LIMITS.every(([pattern, agrees]) => {
            const match = pattern.exec(text);
            return !match || agrees(Number(match[1].replace(/,/g, "")), lower, upper);
        });
    }

    // One season's blocks in tier order with their limits, or null. Each stored threshold below the last block is the
    // block's upper limit (cumulative, as the scrapers store "Next 400 m³" after "First 100 m³" as 500); the last block
    // is open, its threshold empty or equal to the limit it starts at.
    function ladder(components) {
        if (components.length < 2 || components.some(c => !Number.isInteger(c.tier_number))) return null;
        const sorted = components.slice().sort((a, b) => a.tier_number - b.tier_number);
        const first = sorted[0];
        if (sorted.some((c, index) => c.tier_number !== index + 1 || textOf(c.charge_unit) !== textOf(first.charge_unit)
            || c.component_type !== first.component_type)) return null;
        const units = [...new Set(sorted.map(c => textOf(c.tier_unit)).filter(Boolean))];
        if (units.length !== 1) return null;
        const blocks = [];
        let lower = 0;
        for (let index = 0; index < sorted.length; index += 1) {
            const component = sorted[index];
            const limit = component.tier_threshold;
            let upper = null;
            if (index < sorted.length - 1) {
                if (!finite(limit) || limit <= lower) return null;
                upper = limit;
            } else if (present(limit) && limit !== lower) {
                return null;
            }
            if (!nameAgrees(component.component_name, lower, upper)) return null;
            blocks.push({ component, lower, upper });
            if (upper !== null) lower = upper;
        }
        return { blocks, unit: units[0] };
    }

    /**
     * The tariff's energy block charts, one per stored season (blocks without a season belong to every season), or
     * null when it has no energy blocks or any of them cannot be drawn.
     */
    function energyBlocks(rate) {
        const candidates = list(rate && rate.components).filter(c => c
            && (present(c.tier_number) || present(c.tier_threshold))
            && !NOT_ENERGY_TYPES.has(c.component_type) && ENERGY_PRICE_UNIT.test(textOf(c.charge_unit)));
        if (!candidates.length) return null;
        // A block price every customer of the block does not pay as stored (a conditional or otherwise qualified price,
        // a market-linked or value-less one, a time-of-use or demand-dependent one) withholds the chart.
        if (candidates.some(c => !finite(c.charge_value) || c.charge_value < 0 || present(c.market_reference)
            || textOf(c.sub_component) || textOf(c.tou_period) || textOf(c.tou_hours)
            || present(c.demand_threshold_kw))) return null;
        const keyOf = c => `${textOf(c.season)}|${textOf(c.season_months)}`;
        const seasons = [];
        candidates.forEach(c => {
            const key = keyOf(c);
            if (key !== "|" && !seasons.some(season => season.key === key)) {
                seasons.push({ key, name: textOf(c.season), months: textOf(c.season_months) });
            }
        });
        const groups = seasons.length
            ? seasons.map(season => ({ season, components: candidates.filter(c => [season.key, "|"].includes(keyOf(c))) }))
            : [{ season: null, components: candidates }];
        const charts = [];
        for (const group of groups) {
            const chart = ladder(group.components);
            if (!chart) return null;
            charts.push(Object.assign({ season: group.season }, chart));
        }
        return charts;
    }

    // ── Rendering ─────────────────────────────────────────────

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;
        return node;
    }

    function svgEl(tag, attributes, text) {
        const node = document.createElementNS(SVG_NS, tag);
        Object.keys(attributes || {}).forEach(name => node.setAttribute(name, String(attributes[name])));
        if (text !== undefined) node.textContent = text;
        return node;
    }

    // Stored text (a value with its unit, a name, a season) in its own language on a French page (WCAG 3.1.2).
    function source(text) {
        return markSource(el("span", null, text));
    }

    // A translated template's pieces in order, with the given text or nodes for its {names}, so a sentence that
    // quotes stored text is still translated whole.
    function fill(template, parts) {
        return template.split(/(\{\w+\})/).filter(piece => piece !== "").map(piece => {
            const name = /^\{(\w+)\}$/.exec(piece);
            return name && Object.prototype.hasOwnProperty.call(parts, name[1]) ? parts[name[1]] : piece;
        });
    }

    function sentence(tag, className, template, parts) {
        const node = el(tag, className);
        node.append(...fill(template, parts));
        return node;
    }

    // A box that scrolls its picture sideways on a narrow screen instead of the page (WCAG 1.4.10); focusable so a
    // keyboard can scroll it (2.1.1), named for screen readers.
    function scrollRegion(className, label) {
        const wrap = el("div", className);
        wrap.tabIndex = 0;
        wrap.setAttribute("role", "region");
        wrap.setAttribute("aria-label", label);
        return wrap;
    }

    function touSection(grid, options) {
        const section = el("section", "tariff-chart-section tou-section");
        section.append(el(`h${options.level}`, null, t("Time-of-use hours")));
        section.append(el("p", "tariff-chart-note", t("Hours reviewed against the Ontario Energy Board's Regulated Price "
            + "Plan schedule. Each column is one hour of local time, starting at the hour shown (0 is midnight to "
            + "1 a.m.).")));
        if (grid.schedule === "tou") {
            section.append(el("p", "tariff-chart-note", t("Winter is November 1 to April 30; summer is May 1 to "
                + "October 31.")));
        }
        section.append(el("p", "tariff-chart-note", t("Holidays follow the weekends and holidays row.")));

        const table = el("table", "tou-strip");
        table.append(el("caption", "sr-only", t("Time-of-use period in each hour of the day, by season and type of day")));
        const head = el("tr");
        const corner = el("th", null, t("Season and days"));
        corner.scope = "col";
        head.append(corner);
        for (let hour = 0; hour < HOURS; hour += 1) {
            const th = el("th", null, String(hour));
            th.scope = "col";
            head.append(th);
        }
        const thead = el("thead");
        thead.append(head);
        const tbody = el("tbody");
        grid.rows.forEach(row => {
            const tr = el("tr");
            tr.dataset.row = row.key;
            const th = el("th", null, row.label);
            th.scope = "row";
            tr.append(th);
            row.cells.forEach((cell, hour) => {
                const period = PERIODS[cell.period];
                const td = el("td", `tou-cell ${period.css}`);
                td.dataset.hour = String(hour);
                td.dataset.period = cell.period;
                // The code is what the eye reads beside the colour; a screen reader reads the period's name instead.
                const code = el("span", null, period.code);
                code.setAttribute("aria-hidden", "true");
                td.append(code, el("span", "sr-only", period.name));
                tr.append(td);
            });
            tbody.append(tr);
        });
        table.append(thead, tbody);
        const wrap = scrollRegion("tou-scroll", t("Time-of-use periods by hour"));
        wrap.append(table);
        section.append(wrap);

        section.append(el("p", "tou-legend-label", t("Periods and prices as published:")));
        const legend = el("ul", "tou-legend");
        grid.periods.forEach(({ component, period }) => {
            const info = PERIODS[period];
            const item = el("li");
            item.dataset.period = period;
            const key = el("span", `tou-key ${info.css}`, info.code);
            key.setAttribute("aria-hidden", "true");
            item.append(key, ...fill(t("{period}: {price}"), { period: info.name, price: options.priceNode(component) }));
            legend.append(item);
        });
        section.append(legend);
        return section;
    }

    function seasonText(season) {
        if (season.name && season.months) return `${season.name} (${season.months})`;
        return season.name || season.months;
    }

    // The price written on a step: the site's formatting, with "(ended)" once its end date has passed.
    function stepLabel(component, options) {
        const price = options.priceText(component);
        return { price, text: options.ended(component) ? t("{price} (ended)", { price }) : price };
    }

    // The steps at equal widths (block sizes differ by orders of magnitude, so a true scale would hide the first
    // blocks), the price axis from zero, each price written on its step and the open last block ending in an arrow.
    // Drawn at its natural size: a wide chart scrolls in its region rather than shrinking its text.
    function stepChart(chart, options) {
        const labels = chart.blocks.map(block => stepLabel(block.component, options));
        const count = chart.blocks.length;
        const longest = Math.max(...labels.map(label => label.text.length));
        const blockWidth = Math.round(Math.max(96, 360 / count, longest * 7 + 16));
        const left = 24;
        const right = 30;
        const top = 28;
        const plot = 110;
        const base = top + plot;
        const width = left + count * blockWidth + right;
        const height = base + 48;
        const highest = Math.max(...chart.blocks.map(block => block.component.charge_value)) || 1;
        const x = index => left + index * blockWidth;
        const y = value => Number((base - (value / highest) * plot).toFixed(1));
        const root = svgEl("svg", { class: "tier-chart", width, height, viewBox: `0 0 ${width} ${height}`, role: "img",
            "aria-label": t("Step chart of the energy block prices; the table below lists each block.") });
        root.append(svgEl("line", { class: "tier-axis", x1: left, y1: base, x2: width - 6, y2: base }));
        const points = [];
        chart.blocks.forEach((block, index) => {
            const level = y(block.component.charge_value);
            if (index) {
                const previous = y(chart.blocks[index - 1].component.charge_value);
                root.append(svgEl("line", { class: "tier-guide", x1: x(index), y1: Math.min(level, previous), x2: x(index),
                    y2: base }));
            }
            points.push(`${x(index)},${level}`, `${x(index + 1)},${level}`);
            const tick = svgEl("text", { class: "tier-tick", x: x(index), y: base + 16, "text-anchor": "middle" },
                index ? stored(block.lower) : "0");
            root.append(svgEl("line", { class: "tier-axis", x1: x(index), y1: base, x2: x(index), y2: base + 4 }), tick);
            const label = svgEl("text", { class: "tier-price", x: x(index) + blockWidth / 2, y: level - 8,
                "text-anchor": "middle" });
            const price = markSource(svgEl("tspan", {}, labels[index].price));
            label.append(...(labels[index].text === labels[index].price ? [price]
                : fill(t("{price} (ended)"), { price })));
            root.append(label);
        });
        root.append(svgEl("polyline", { class: "tier-step", points: points.join(" ") }));
        const end = x(count);
        const last = y(chart.blocks[count - 1].component.charge_value);
        root.append(svgEl("polygon", { class: "tier-arrow",
            points: `${end},${last - 5} ${end + 10},${last} ${end},${last + 5}` }));
        const title = svgEl("text", { class: "tier-axis-title", x: left + (count * blockWidth) / 2, y: base + 38,
            "text-anchor": "middle" });
        title.append(...fill(t("Consumption ({unit})"), { unit: markSource(svgEl("tspan", {}, chart.unit)) }));
        root.append(title);
        return root;
    }

    function rangeNodes(block, unit) {
        const limit = value => source(`${stored(value)} ${unit}`);
        if (block.upper === null) return fill(t("Above {limit}"), { limit: limit(block.lower) });
        if (block.lower === 0) return fill(t("Up to {limit}"), { limit: limit(block.upper) });
        return fill(t("Above {from}, up to {to}"), { from: source(stored(block.lower)), to: limit(block.upper) });
    }

    function blockTable(chart, options) {
        const table = el("table", "tier-table");
        const caption = el("caption", "sr-only");
        caption.append(...(chart.season ? fill(t("Energy blocks, {season}"), { season: source(seasonText(chart.season)) })
            : [t("Energy blocks")]));
        table.append(caption);
        const head = el("tr");
        [t("Block"), t("Consumption"), t("Price"), t("Charge")].forEach(label => {
            const th = el("th", null, label);
            th.scope = "col";
            head.append(th);
        });
        const thead = el("thead");
        thead.append(head);
        const tbody = el("tbody");
        chart.blocks.forEach((block, index) => {
            const tr = el("tr");
            const number = el("th", null, String(index + 1));
            number.scope = "row";
            const range = el("td", "tier-range");
            range.append(...rangeNodes(block, chart.unit));
            const price = el("td", "tier-price-cell");
            price.append(options.priceNode(block.component));
            const name = el("td");
            name.append(source(textOf(block.component.component_name)));
            tr.append(number, range, price, name);
            tbody.append(tr);
        });
        table.append(thead, tbody);
        return table;
    }

    function blockSection(charts, options) {
        const section = el("section", "tariff-chart-section tier-section");
        section.append(el(`h${options.level}`, null, t("Energy blocks")));
        section.append(el("p", "tariff-chart-note", t("Each block's price applies only to the consumption within that "
            + "block. The steps are drawn at equal widths, not to scale.")));
        section.append(el("p", "tariff-chart-note", t("Block limits are shown in the unit the tariff publishes, without "
            + "conversion: check the tariff for the billing period they apply to.")));
        charts.forEach(chart => {
            const figure = el("figure", "tier-figure");
            if (chart.season) {
                figure.append(sentence("figcaption", null, t("Season: {season}"),
                    { season: source(seasonText(chart.season)) }));
            }
            // The chart and its table scroll together on a narrow screen, one keyboard stop per season.
            const wrap = scrollRegion("tier-chart-scroll", chart.season
                ? t("Energy block chart and table, {season}", { season: seasonText(chart.season) })
                : t("Energy block chart and table"));
            wrap.append(stepChart(chart, options), blockTable(chart, options));
            figure.append(wrap);
            section.append(figure);
        });
        return section;
    }

    /**
     * The sections to show for a tariff: its time-of-use strip and its energy blocks, each only when its data allows
     * (an empty list otherwise). options: level (heading level), priceText(component) (the price as text, for the
     * chart), priceNode(component) (the price as an element, with the "Ended" tag) and ended(component).
     */
    function sections(rate, options) {
        const settings = Object.assign({ level: 3 }, options);
        try {
            const out = [];
            const grid = touGrid(rate);
            if (grid) out.push(touSection(grid, settings));
            const charts = energyBlocks(rate);
            if (charts) out.push(blockSection(charts, settings));
            return out;
        } catch (error) {
            // A failure leaves the details and Compare as they were, without these pictures (fail closed).
            console.error("Time-of-use or energy block chart not drawn:", error);
            return [];
        }
    }

    window.CanadaUtilityTariffCharts = Object.freeze({ sections, touGrid, energyBlocks });
})();
