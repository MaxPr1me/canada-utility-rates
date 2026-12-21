/**
 * Canada Utility Rates — Static Site JavaScript
 *
 * This script powers the GitHub Pages interface. It:
 *   1. Loads JSON data exported by the pipeline
 *   2. Populates filter dropdowns from the data
 *   3. Renders rate cards based on active filters
 *   4. Shows detailed tariff info in a modal (with enhanced source & confidence)
 *   5. Provides a Market Pricing tab with a rolling five-year Ontario market history (legacy HOEP, then the Ontario Price, plus Class B GA)
 *
 * No build tools needed — this is plain JS that runs in any modern browser.
 */

(function () {
    "use strict";

    // Interface text and formats follow the page language (site/js/i18n.js; brief section 11, 2026-12-09). Source
    // evidence (tariff and charge names, stored values and units, eligibility, notes, ISO dates) stays as stored and
    // is marked lang="en" on French pages.
    const { t, tp, lang, locale, numberFormat, monthName, formatMonth, formatDay, dayNumber, markSource, sourceAttr,
        dataText } = window.CUC_I18N;

    // ── State ─────────────────────────────────────────────────
    let allRates = [];
    let summaryData = {};
    let missingData = [];
    let sourceReviewData = [];
    let marketPricingON = {};
    let marketPricingAB = {};
    let sourceLookup = {};
    let marketChart = null;
    let currentView = "rates";
    let utilityProvinceMap = {};
    const comparison = [];
    // Every stored tariff version as exported (before the newest-only deduplication), for the Rate History view
    // (owner decision 48, 2026-11-23). It always resolves, with an empty array when rates.json cannot be read.
    let resolveRawRates;
    const rawRatesPromise = new Promise(resolve => { resolveRawRates = resolve; });

    // Multi-select filter state: each key holds a Set of selected values
    const filterState = {
        province: new Set(),
        utility: new Set(),
        fuel: new Set(),
        class: new Set(),
        structure: new Set(),
    };

    // Province display names
    const PROVINCE_NAMES = {
        BC: t("British Columbia"), AB: t("Alberta"), SK: t("Saskatchewan"),
        MB: t("Manitoba"), ON: t("Ontario"), QC: t("Quebec"),
        NB: t("New Brunswick"), NS: t("Nova Scotia"), PE: t("Prince Edward Island"),
        NL: t("Newfoundland & Labrador"), YT: t("Yukon"),
        NT: t("Northwest Territories"), NU: t("Nunavut"),
    };

    // Display names of the stored codes, shared by the cards, filters, details, Compare and the copied text. A code
    // without a name shows its capitalized identifier.
    const FUEL_LABELS = { electricity: t("Electricity"), gas: t("Natural gas") };
    const CLASS_LABELS = {
        residential: t("Residential"), commercial: t("Commercial"), industrial: t("Industrial"),
        institutional: t("Institutional"), agricultural: t("Agricultural"), general: t("General"), other: t("Other"),
    };
    const STRUCTURE_LABELS = {
        flat: t("Flat"), tiered: t("Tiered"), tou: t("Time-of-use"), demand: t("Demand"), market: t("Market"),
        mixed: t("Mixed"), seasonal: t("Seasonal"), other: t("Other"),
    };
    // Charge types keep their stored lower-case form in English.
    const COMPONENT_TYPE_LABELS = {
        energy: t("energy"), fixed: t("fixed"), demand: t("demand"), rider: t("rider"), transmission: t("transmission"),
        distribution: t("distribution"), delivery: t("delivery"), regulatory: t("regulatory"), carbon: t("carbon"),
        commodity: t("commodity"), rebate: t("rebate"), adjustment: t("adjustment"), other: t("other"),
    };
    const CONFIDENCE_NAMES = { high: t("High"), medium: t("Medium"), low: t("Low"), unverified: t("Unverified") };
    const CONFIDENCE_LABELS = {
        high: t("High confidence"), medium: t("Medium confidence"), low: t("Low confidence"),
        unverified: t("Unverified confidence"),
    };

    function codeName(labels, value) {
        return labels[value] || capitalize(value);
    }

    const CONFIDENCE_DESC = {
        high: t("Official published rates from a direct utility or regulator source."),
        medium: t("Regulatory or market-variable source; values may change periodically."),
        low: t("Approximate, limited, or indirectly derived data."),
        unverified: t("Data has not yet been independently verified against the primary source."),
    };

    // An English source text inside an HTML string: marked lang="en" on French pages (WCAG 3.1.2).
    function sourceHtml(text) {
        const html = escapeHtml(text);
        return html && sourceAttr ? `<span${sourceAttr}>${html}</span>` : html;
    }

    // A translated sentence inside an HTML string: the translation is escaped, then each {name} receives HTML the
    // caller built safely (escaped data, a link).
    function fillHtml(text, htmlParams) {
        return escapeHtml(text).replace(/\{(\w+)\}/g, (match, name) =>
            (Object.prototype.hasOwnProperty.call(htmlParams || {}, name) ? htmlParams[name] : match));
    }

    // ── Data loading ──────────────────────────────────────────

    async function loadData() {
        try {
            const [ratesRes, summaryRes, missingRes, sourceRes, marketRes, albertaRes] = await Promise.allSettled([
                fetch("data/rates.json").then(r => r.ok ? r.json() : []),
                fetch("data/summary.json").then(r => r.ok ? r.json() : {}),
                fetch("data/missing.json").then(r => r.ok ? r.json() : []),
                fetch("data/source_review_report.json").then(r => r.ok ? r.json() : []),
                fetch("data/market_pricing_ontario.json").then(r => r.ok ? r.json() : {}),
                fetch("data/market_pricing_alberta.json").then(r => r.ok ? r.json() : {}),
            ]);

            allRates = ratesRes.status === "fulfilled" ? ratesRes.value : [];
            summaryData = summaryRes.status === "fulfilled" ? summaryRes.value : {};
            missingData = missingRes.status === "fulfilled" ? missingRes.value : [];
            sourceReviewData = sourceRes.status === "fulfilled" ? sourceRes.value : [];
            marketPricingON = marketRes.status === "fulfilled" ? marketRes.value : {};
            marketPricingAB = albertaRes.status === "fulfilled" ? albertaRes.value : {};
            if (currentView === "market") renderMarketPricing();
            resolveRawRates(Array.isArray(allRates) ? allRates : []);

            // Keep the newest effective_date per utility+tariff, then only live records. Estimates (seed fallbacks)
            // stay in the database and its exports but never appear in the public rate views (owner decision of
            // 2026-12-08). The order matches the representative models ("the site's dedupe, then live"), so a tariff
            // whose newest stored version is an estimate is not shown at all.
            allRates = deduplicateRates(allRates).filter(isLiveRate);

            sourceLookup = buildSourceLookup();

            if (allRates.length === 0) {
                document.getElementById("results-count").textContent =
                    t("No live-verified rate data loaded yet. Run the scraper and export JSON first.");
                return;
            }

            populateFilters();

            // Build utility → province mapping for cascading filter
            utilityProvinceMap = {};
            allRates.forEach(r => {
                if (!utilityProvinceMap[r.utility_name]) {
                    utilityProvinceMap[r.utility_name] = r.province;
                }
            });

            initMultiSelects();
            updateSummary();
            renderRates();
            showMissingNotice();
        } catch (err) {
            console.error("Failed to load data:", err);
            resolveRawRates([]);
            document.getElementById("results-count").textContent =
                t("Error loading data. Check the browser console for details.");
        }
    }

    /**
     * Deduplicate rates: when the same utility+tariff has multiple effective dates
     * (historical snapshots), keep only the most recent one per combination.
     */
    function deduplicateRates(rates) {
        const latest = {};
        rates.forEach(r => {
            const key = (r.utility_name || "") + "|" + (r.name || "") + "|" + (r.customer_class || "");
            const existing = latest[key];
            if (!existing || (r.effective_date || "") > (existing.effective_date || "")) {
                latest[key] = r;
            }
        });
        return Object.values(latest);
    }

    // Live = read from, or checked against, the official source (export_json.derive_provenance); anything else,
    // including a record without a provenance label, is an estimate.
    function isLiveRate(rate) {
        return Boolean(rate) && rate.provenance === "live";
    }

    function buildSourceLookup() {
        const map = {};
        sourceReviewData.forEach(entry => {
            const key = entry.utility_name + "|" + entry.province + "|" + entry.utility_type;
            map[key] = entry;
        });
        return map;
    }

    // ── View switching ────────────────────────────────────────

    function switchView(viewName) {
        currentView = viewName;
        document.querySelectorAll(".view-panel").forEach(el => {
            el.classList.toggle("hidden", el.id !== "view-" + viewName);
        });
        document.querySelectorAll(".nav-tab").forEach(btn => {
            const active = btn.dataset.view === viewName;
            btn.classList.toggle("active", active);
            // The selected view is announced as the current page, not only shown by colour (WCAG 1.4.1, 4.1.2).
            if (active) btn.setAttribute("aria-current", "page");
            else btn.removeAttribute("aria-current");
        });
        if (viewName === "market") {
            renderMarketPricing();
        }
    }

    // ── Summary stats ─────────────────────────────────────────

    // Counts describe what the Rate Browser shows: the newest live version of each tariff (summary.json counts every
    // stored version and registered utility, estimates included).
    function updateSummary() {
        const el = (id) => document.getElementById(id);
        el("stat-utilities").textContent = new Set(allRates.map(r => r.utility_name)).size;
        el("stat-tariffs").textContent = allRates.length;
        el("stat-provinces").textContent = new Set(allRates.map(r => r.province)).size;
        if (summaryData.last_updated) {
            const d = new Date(summaryData.last_updated);
            el("stat-updated").textContent = d.toLocaleDateString(locale);
        }
    }

    // ── Filter population ─────────────────────────────────────

    function populateFilters() {
        const provinces = [...new Set(allRates.map(r => r.province))].sort();
        const utilities = [...new Set(allRates.map(r => r.utility_name))].sort();
        const fuelTypes = [...new Set(allRates.map(r => r.utility_type))].sort();
        const custClasses = [...new Set(allRates.map(r => r.customer_class))].sort();
        const structures = [...new Set(allRates.map(r => r.rate_structure))].sort();

        fillMultiSelect("filter-province", provinces.map(p => ({ value: p, label: PROVINCE_NAMES[p] || p })));
        fillMultiSelect("filter-utility", utilities.map(u => ({ value: u, label: u })));
        fillMultiSelect("filter-fuel", fuelTypes.map(f => ({ value: f, label: codeName(FUEL_LABELS, f) })));
        fillMultiSelect("filter-class", custClasses.map(c => ({ value: c, label: codeName(CLASS_LABELS, c) })));
        fillMultiSelect("filter-structure", structures.map(s => ({ value: s, label: codeName(STRUCTURE_LABELS, s) })));
    }

    function fillMultiSelect(containerId, items) {
        const container = document.getElementById(containerId);
        const optionsDiv = container.querySelector(".ms-options");
        optionsDiv.innerHTML = items.map(item => `
            <label class="ms-option">
                <input type="checkbox" value="${escapeHtml(item.value)}">
                <span>${escapeHtml(item.label)}</span>
            </label>
        `).join("");
    }

    // ── Multi-select UI management ────────────────────────────

    // Opening or closing a filter list keeps its button's aria-expanded in step, so screen readers hear the state.
    function setDropdown(ms, open) {
        ms.querySelector(".multi-select-dropdown").classList.toggle("hidden", !open);
        ms.querySelector(".multi-select-btn").setAttribute("aria-expanded", String(open));
    }

    function closeDropdowns(except) {
        document.querySelectorAll(".multi-select").forEach(ms => {
            if (ms !== except) setDropdown(ms, false);
        });
    }

    // Escape closes an open filter list and returns focus to its button (WCAG 2.1.1, 2.4.3). Returns false when no
    // list was open.
    function closeOpenDropdown() {
        const open = [...document.querySelectorAll(".multi-select")]
            .find(ms => !ms.querySelector(".multi-select-dropdown").classList.contains("hidden"));
        if (!open) return false;
        setDropdown(open, false);
        open.querySelector(".multi-select-btn").focus();
        return true;
    }

    function initMultiSelects() {
        document.querySelectorAll(".multi-select").forEach(ms => {
            const btn = ms.querySelector(".multi-select-btn");
            const dropdown = ms.querySelector(".multi-select-dropdown");
            const filterKey = ms.dataset.filter;
            const searchInput = ms.querySelector(".ms-search-input");

            // Toggle dropdown
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                // Close all other dropdowns first
                closeDropdowns(ms);
                const open = dropdown.classList.contains("hidden");
                setDropdown(ms, open);
                if (open && searchInput) {
                    searchInput.focus();
                }
            });

            // A keyboard user tabbing out of an open list closes it, so it never covers the next focused control
            // (WCAG 2.4.11). A click on the list's own blank space moves focus nowhere (no related target) and keeps it open.
            ms.addEventListener("focusout", (e) => {
                if (e.relatedTarget && !ms.contains(e.relatedTarget)) setDropdown(ms, false);
            });

            // Search filtering
            if (searchInput) {
                searchInput.addEventListener("input", () => {
                    const query = searchInput.value.toLowerCase();
                    ms.querySelectorAll(".ms-option").forEach(opt => {
                        const text = opt.textContent.toLowerCase();
                        const matchesSearch = text.includes(query);

                        // For utility filter, also respect province filtering
                        if (filterKey === "utility" && filterState.province.size > 0) {
                            const utilName = opt.querySelector("input").value;
                            const utilProvince = utilityProvinceMap[utilName];
                            opt.style.display = (matchesSearch && filterState.province.has(utilProvince)) ? "" : "none";
                        } else {
                            opt.style.display = matchesSearch ? "" : "none";
                        }
                    });
                });
            }

            // Check/uncheck handlers
            ms.addEventListener("change", (e) => {
                if (e.target.type !== "checkbox") return;
                const val = e.target.value;
                if (e.target.checked) {
                    filterState[filterKey].add(val);
                } else {
                    filterState[filterKey].delete(val);
                }
                updateMultiSelectLabel(ms, filterKey);
                if (filterKey === "province") {
                    filterUtilitiesByProvince();
                }
                renderRates();
            });
        });

        // Close dropdowns when clicking elsewhere
        document.addEventListener("click", () => closeDropdowns());

        // Stop clicks inside dropdowns from closing them
        document.querySelectorAll(".multi-select-dropdown").forEach(d => {
            d.addEventListener("click", (e) => e.stopPropagation());
        });
    }

    function updateMultiSelectLabel(ms, filterKey) {
        const btn = ms.querySelector(".multi-select-btn");
        const selected = filterState[filterKey];
        const allLabels = {
            province: t("All Provinces"),
            utility: t("All Utilities"),
            fuel: t("All Types"),
            class: t("All Classes"),
            structure: t("All Structures"),
        };
        const names = { province: PROVINCE_NAMES, fuel: FUEL_LABELS, class: CLASS_LABELS, structure: STRUCTURE_LABELS };
        if (selected.size === 0) {
            btn.textContent = allLabels[filterKey] || "";
            btn.classList.remove("has-selection");
        } else if (selected.size === 1) {
            const val = [...selected][0];
            // A utility is shown by its own name; codes by their display names.
            btn.textContent = filterKey === "utility" ? val : codeName(names[filterKey] || {}, val);
            btn.classList.add("has-selection");
        } else {
            btn.textContent = tp("{n} selected", "{n} selected", selected.size);
            btn.classList.add("has-selection");
        }
    }

    function clearAllFilters() {
        Object.keys(filterState).forEach(key => filterState[key].clear());
        document.querySelectorAll(".multi-select").forEach(ms => {
            ms.querySelectorAll("input[type=checkbox]").forEach(cb => { cb.checked = false; });
            const filterKey = ms.dataset.filter;
            updateMultiSelectLabel(ms, filterKey);
            const searchInput = ms.querySelector(".ms-search-input");
            if (searchInput) {
                searchInput.value = "";
                ms.querySelectorAll(".ms-option").forEach(opt => { opt.style.display = ""; });
            }
        });
        filterUtilitiesByProvince();
        renderRates();
    }

    function filterUtilitiesByProvince() {
        const utilityContainer = document.getElementById("filter-utility");
        const options = utilityContainer.querySelectorAll(".ms-option");
        const selectedProvs = filterState.province;

        options.forEach(opt => {
            const cb = opt.querySelector("input");
            const utilName = cb.value;
            const utilProvince = utilityProvinceMap[utilName];
            if (selectedProvs.size === 0 || selectedProvs.has(utilProvince)) {
                opt.style.display = "";
            } else {
                opt.style.display = "none";
                if (cb.checked) {
                    cb.checked = false;
                    filterState.utility.delete(utilName);
                }
            }
        });
        updateMultiSelectLabel(
            document.querySelector("#filter-utility"),
            "utility"
        );
    }

    // ── Filtering ─────────────────────────────────────────────

    function getFilteredRates() {
        return allRates.filter(r => {
            if (filterState.province.size > 0 && !filterState.province.has(r.province)) return false;
            if (filterState.utility.size > 0 && !filterState.utility.has(r.utility_name)) return false;
            if (filterState.fuel.size > 0 && !filterState.fuel.has(r.utility_type)) return false;
            if (filterState.class.size > 0 && !filterState.class.has(r.customer_class)) return false;
            if (filterState.structure.size > 0 && !filterState.structure.has(r.rate_structure)) return false;
            return true;
        });
    }

    // ── Card rendering ────────────────────────────────────────

    function renderRates() {
        const container = document.getElementById("rates-container");
        const visible = getFilteredRates();

        document.getElementById("results-count").textContent =
            t("Showing {shown} of {total} live-verified tariffs", { shown: visible.length, total: allRates.length });

        container.innerHTML = "";
        if (!visible.length) {
            const empty = document.createElement("p");
            empty.className = "rates-empty";
            empty.textContent = t("No live-verified tariffs match these filters.");
            container.appendChild(empty);
            return;
        }

        visible.forEach((rate, idx) => {
            const card = document.createElement("div");
            card.className = "rate-card";
            card.dataset.index = idx;
            // The whole card opens the details for a mouse; its title is a real button so a keyboard or screen
            // reader user can open them too, and focus returns to that title when the details close (WCAG 2.1.1).
            card.addEventListener("click", () => showModal(rate, card.querySelector(".card-title")));

            const fuelBadge = rate.utility_type === "gas"
                ? `<span class="card-badge badge-gas">${escapeHtml(t("Gas"))}</span>`
                : `<span class="card-badge badge-electricity">${escapeHtml(t("Elec"))}</span>`;

            // The dot's colour is repeated in words: colour alone must not carry the confidence (WCAG 1.4.1).
            const confidence = rate.confidence || "high";
            const confLabel = `<span class="card-confidence"><span class="conf-dot conf-dot-${escapeHtml(confidence)}" `
                + `aria-hidden="true"></span>${escapeHtml(CONFIDENCE_LABELS[confidence]
                    || t("{level} confidence", { level: capitalize(confidence) }))}</span>`;

            const components = (rate.components || []).slice(0, 4);
            const moreCount = (rate.components || []).length - 4;

            const compRows = components.map(c => `
                <div class="component-row">
                    <span class="comp-name"${sourceAttr}>${escapeHtml(c.component_name)}</span>
                    <span class="comp-value">${chargeHtml(c)}${endedBadge(c)}</span>
                </div>
            `).join("");

            const moreText = moreCount > 0
                ? `<div class="card-more">${escapeHtml(tp("+ {n} more component — click for details",
                    "+ {n} more components — click for details", moreCount))}</div>`
                : "";

            card.innerHTML = `
                <div class="card-header">
                    <h3 class="card-heading"><button type="button" class="card-title"${rate.name || rate.tariff_name ? sourceAttr : ""}>${escapeHtml(rate.name || rate.tariff_name || t("Unnamed Tariff"))}</button></h3>
                    ${fuelBadge}
                </div>
                <div class="card-meta">
                    ${confLabel}
                    <span>${escapeHtml(rate.utility_name || "")}</span>
                    <span>${escapeHtml(PROVINCE_NAMES[rate.province] || rate.province || "")}</span>
                    <span>${escapeHtml(codeName(CLASS_LABELS, rate.customer_class || ""))}</span>
                    <span>${escapeHtml(codeName(STRUCTURE_LABELS, rate.rate_structure || ""))}</span>
                </div>
                <div class="card-components">
                    ${compRows}
                    ${moreText}
                </div>
                <div class="card-actions">
                    <button type="button" class="btn-secondary compare-add">${escapeHtml(t("Compare"))}</button>
                </div>
            `;

            // A toggle: its pressed state shows whether this tariff is in Compare; the name says which tariff it is.
            const compareButton = card.querySelector(".compare-add");
            compareButton.dataset.identity = tariffIdentity(rate);
            compareButton.setAttribute("aria-label", t("Compare {tariff} ({utility})", tariffNames(rate)));
            compareButton.setAttribute("aria-pressed",
                String(comparison.some(item => tariffIdentity(item) === compareButton.dataset.identity)));
            compareButton.addEventListener("click", (event) => {
                event.stopPropagation();
                addToComparison(rate);
            });
            card.querySelector(".card-actions").append(copyButton(rate));

            container.appendChild(card);
        });
    }

    // ── Compare ───────────────────────────────────────────────

    function tariffIdentity(rate) {
        return [rate.utility_name, rate.tariff_code || rate.name || rate.tariff_name, rate.effective_date].join("|");
    }

    // Expanded tariff comparison (owner's completion brief of 2026-12-08, section 9): up to four live tariffs side by
    // side. It stays a comparison of published charges: nothing is added up, converted between units (m³ and GJ,
    // per day and per month) or turned into a bill, and a charge type a tariff does not list is named as absent,
    // never shown as a zero. Four columns still fit a desktop screen; phones scroll the table sideways.
    const COMPARE_LIMIT = 4;
    // The order of the charge-type rows; a stored type not listed here follows in alphabetical order.
    const COMPARE_TYPE_ORDER = ["fixed", "energy", "commodity", "demand", "delivery", "distribution", "transmission",
        "regulatory", "carbon", "rider", "adjustment", "rebate", "other"];

    function tariffNames(rate) {
        return { tariff: rate.name || rate.tariff_name || t("Unnamed Tariff"), utility: rate.utility_name || "" };
    }

    // The Compare tab's count and every card's toggle state follow the selection.
    function syncComparisonState() {
        document.getElementById("compare-count").textContent = `${comparison.length}/${COMPARE_LIMIT}`;
        const chosen = new Set(comparison.map(tariffIdentity));
        document.querySelectorAll(".compare-add").forEach(button =>
            button.setAttribute("aria-pressed", String(chosen.has(button.dataset.identity))));
    }

    // Choosing Compare on a card adds its tariff, or removes it when it is already there. A fifth tariff replaces the
    // oldest, and the status line says which one went. Focus moves to the view's heading, not a hidden card.
    function addToComparison(rate) {
        if (!isLiveRate(rate)) return;
        const names = tariffNames(rate);
        const existing = comparison.findIndex(item => tariffIdentity(item) === tariffIdentity(rate));
        let status;
        if (existing >= 0) {
            comparison.splice(existing, 1);
            status = t("{tariff} ({utility}) removed from Compare.", names);
        } else {
            const replaced = comparison.length === COMPARE_LIMIT ? tariffNames(comparison.shift()) : null;
            comparison.push(rate);
            status = replaced
                ? t("Compare holds up to {max} tariffs: {old} ({oldUtility}) was replaced by {tariff} ({utility}).",
                    { max: COMPARE_LIMIT, old: replaced.tariff, oldUtility: replaced.utility, ...names })
                : t("{tariff} ({utility}) added to Compare ({n} of {max}).",
                    { ...names, n: comparison.length, max: COMPARE_LIMIT });
        }
        syncComparisonState();
        renderComparison(status);
        switchView("compare");
        focusViewHeading("compare");
    }

    // A stored demand or usage limit with our labels; the stored unit is source text.
    function limitsHtml(min, max, unit) {
        const has = value => value !== null && value !== undefined && value !== "";
        const unitHtml = unit ? ` ${sourceHtml(unit)}` : "";
        return [has(min) ? `${escapeHtml(t("minimum"))} ${escapeHtml(String(min))}${unitHtml}` : "",
            has(max) ? `${escapeHtml(t("maximum"))} ${escapeHtml(String(max))}${unitHtml}` : ""].filter(Boolean).join(", ");
    }

    // One published charge: its name and value as stored, its qualifiers, and why a value is missing. A market-linked
    // charge says "Variable"; any other charge without a value says so with its notes (for example a negotiated
    // price); a published zero stays a zero.
    function compareChargeHtml(c) {
        const valueless = (c.charge_value === null || c.charge_value === undefined) && !c.market_reference;
        const details = formatDetailsHtml(c);
        const notes = valueless ? cleanNotes(c.notes) : "";
        return `<li><span class="compare-charge-name">${c.component_name ? sourceHtml(c.component_name)
            : escapeHtml(t("Unnamed charge"))}</span> <span class="compare-charge-value">${valueless
            ? escapeHtml(t("No value stored")) : chargeHtml(c, true)}</span>${c.market_reference
            ? ` <span class="market-ref-badge">${escapeHtml(t("Market-indexed"))}</span>` : ""}${endedBadge(c)}${details
            ? `<small class="compare-charge-details">${details}</small>` : ""}${notes
            ? `<small class="compare-charge-details">${sourceHtml(notes)}</small>` : ""}</li>`;
    }

    function renderComparison(status) {
        const container = document.getElementById("comparison-container");
        if (status !== undefined) document.getElementById("comparison-status").textContent = status;
        document.getElementById("comparison-empty").classList.toggle("hidden", comparison.length > 0);
        if (!comparison.length) { container.innerHTML = ""; return; }
        // [label, field, optional]: an optional row appears only when at least one compared tariff stores a value.
        const metadata = [
            [t("Utility"), "utility_name"], [t("Province"), "province"], [t("Fuel"), "utility_type"],
            [t("Tariff"), "name"], [t("Tariff code"), "tariff_code", true], [t("Customer class"), "customer_class"],
            [t("Subclass"), "sub_class", true], [t("Eligibility"), "eligibility", true],
            [t("Stored demand limits"), "demand_limits", true], [t("Stored usage limits"), "usage_limits", true],
            [t("Effective date"), "effective_date"], [t("End date"), "end_date", true],
            [t("Structure"), "rate_structure"], [t("Confidence"), "confidence"], [t("Source"), "source_url"],
            [t("Notes"), "notes", true],
        ];
        const fieldValue = (rate, key) => {
            if (key === "demand_limits") return limitsHtml(rate.demand_min_kw, rate.demand_max_kw, "kW");
            if (key === "usage_limits") return limitsHtml(rate.usage_min, rate.usage_max, rate.usage_unit);
            if (key === "notes") return cleanNotes(rate.notes);
            return rate[key] || "";
        };
        // Stored codes show their display names; stored wording (names, eligibility, notes) is source text. Notes can
        // run to pages, so they open on request.
        const fieldHtml = (rate, key) => {
            const value = fieldValue(rate, key);
            if (!value) return ["demand_limits", "usage_limits", "end_date"].includes(key) ? escapeHtml(t("None stored")) : "—";
            if (key === "demand_limits" || key === "usage_limits") return value;
            if (key === "source_url") {
                return `<a href="${escapeHtml(value)}" target="_blank" rel="noopener">${escapeHtml(t("Official source"))}</a>`;
            }
            if (key === "end_date") return `${escapeHtml(String(value).slice(0, 10))}${endedBadge(rate)}`;
            if (key === "notes") {
                return `<details class="compare-notes"><summary>${escapeHtml(t("Show notes"))}</summary><p>${sourceHtml(value)}</p></details>`;
            }
            const labels = { province: PROVINCE_NAMES, utility_type: FUEL_LABELS, customer_class: CLASS_LABELS,
                rate_structure: STRUCTURE_LABELS, confidence: CONFIDENCE_NAMES }[key];
            if (labels) return escapeHtml(codeName(labels, value));
            return ["name", "sub_class", "eligibility"].includes(key) ? sourceHtml(value) : escapeHtml(value);
        };
        const metadataRows = metadata
            .filter(([, key, optional]) => !optional || comparison.some(rate => fieldValue(rate, key)))
            .map(([label, key]) => `<tr><th scope="row">${escapeHtml(label)}</th>${comparison.map(rate =>
                `<td>${fieldHtml(rate, key)}</td>`).join("")}</tr>`).join("");

        // The boundaries of a tariff comparison, then what differs between these tariffs.
        const notes = [
            t("Each charge is shown as its tariff publishes it, in its own unit: nothing is converted, added up or "
                + "turned into a bill."),
            t("Prices are before sales taxes and bill rebates such as the Ontario Electricity Rebate; territorial "
                + "subsidies are not applied."),
            t("A tariff may cover delivery only or energy only (in Alberta, for example, the wires company and the "
                + "energy seller publish separate tariffs), so a charge missing from one column may be billed under "
                + "another tariff."),
        ];
        const differs = key => new Set(comparison.map(rate => rate[key] || "")).size > 1;
        const cautions = [
            differs("utility_type") ? t("These tariffs are for different fuels: electricity and natural gas charges "
                + "are not comparable.") : "",
            differs("customer_class") ? t("These tariffs serve different customer classes: check the eligibility and "
                + "size limits of each.") : "",
            differs("rate_structure") ? t("These tariffs have different rate structures: a price per unit can mean "
                + "different things under each.") : "",
            differs("province") ? t("These tariffs are in different provinces or territories, whose sales taxes and "
                + "rebates differ.") : "",
        ].filter(Boolean);

        // One row per charge type. A row whose tariffs use different units says so: the values stay as published.
        const typeOf = c => c.component_type || "other";
        const rank = type => (COMPARE_TYPE_ORDER.includes(type) ? COMPARE_TYPE_ORDER.indexOf(type) : COMPARE_TYPE_ORDER.length);
        const types = [...new Set(comparison.flatMap(rate => (rate.components || []).map(typeOf)))]
            .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
        const chargeRows = types.map(type => {
            const lists = comparison.map(rate => (rate.components || []).filter(c => typeOf(c) === type));
            const unitSets = lists.filter(list => list.length)
                .map(list => [...new Set(list.map(c => c.charge_unit || ""))].sort().join("|"));
            const unitsDiffer = new Set(unitSets).size > 1;
            return `<tr><th scope="row"><span class="compare-type">${escapeHtml(codeName(COMPONENT_TYPE_LABELS, type))}</span>`
                + `${unitsDiffer ? ` <span class="compare-units-differ">${escapeHtml(t("Units differ: not converted"))}</span>` : ""}</th>`
                + lists.map(list => `<td>${list.length ? `<ul class="compare-charges">${list.map(compareChargeHtml).join("")}</ul>`
                    : `<span class="compare-none">${escapeHtml(t("None in this tariff"))}</span>`}</td>`).join("")
                + "</tr>";
        }).join("");

        const headings = comparison.map(rate => `<th scope="col"><span class="compare-col-tariff">${rate.name
            ? sourceHtml(rate.name) : escapeHtml(tariffNames(rate).tariff)}</span> <span class="compare-col-utility">${
            escapeHtml(rate.utility_name || "")}</span></th>`).join("");
        container.innerHTML = `
            <ul class="comparison-notes">${notes.map(text => `<li>${escapeHtml(text)}</li>`).join("")}</ul>
            ${cautions.length ? `<ul class="comparison-warning">${cautions.map(text => `<li>${escapeHtml(text)}</li>`).join("")}</ul>` : ""}
            <div class="comparison-actions">${comparison.map((rate, index) => `<button type="button" class="btn-secondary compare-remove" data-index="${index}">${escapeHtml(t("Remove {tariff} ({utility})", tariffNames(rate)))}</button>`).join("")}</div>
            <div class="comparison-scroll"><table class="comparison-table">
            <caption class="sr-only">${escapeHtml(t("Published charges of the selected tariffs, side by side"))}</caption>
            <thead><tr><th scope="col">${escapeHtml(t("Field / charge type"))}</th>${headings}</tr></thead><tbody>
            ${metadataRows}
            <tr class="comparison-section"><th colspan="${comparison.length + 1}">${escapeHtml(t("Published charges, grouped by type (no total is calculated)"))}</th></tr>
            ${chargeRows}</tbody></table></div>`;
        container.querySelectorAll(".compare-remove").forEach(button => button.addEventListener("click", () => {
            const index = Number(button.dataset.index);
            const [removed] = comparison.splice(index, 1);
            syncComparisonState();
            renderComparison(t("{tariff} ({utility}) removed from Compare.", tariffNames(removed)));
            // Focus stays in the list of Remove buttons, or returns to the heading once Compare is empty.
            const remaining = container.querySelectorAll(".compare-remove");
            if (remaining.length) remaining[Math.min(index, remaining.length - 1)].focus();
            else focusViewHeading("compare");
        }));
        container.append(...compareTariffCharts());
    }

    // ── Time-of-use hours and energy blocks (owner decision 180, 2026-12-11) ──

    // site/js/tariff-charts.js draws a tariff's time-of-use strip and energy block chart from its stored components
    // and withholds them whenever the data leaves a doubt; the prices keep this script's formatting, with the "Ended"
    // tag of a price whose end date has passed.
    const TARIFF_CHART_PRICES = {
        priceText: c => formatCharge(c, true),
        priceNode: c => {
            const span = document.createElement("span");
            span.innerHTML = chargeHtml(c, true) + endedBadge(c);
            return span;
        },
        ended: c => componentEnded(c),
    };

    function tariffCharts(rate, level) {
        const charts = window.CanadaUtilityTariffCharts;
        return charts ? charts.sections(rate, Object.assign({ level }, TARIFF_CHART_PRICES)) : [];
    }

    // Below the Compare table: each compared tariff's own pictures under its name, never merged across tariffs. A
    // tariff without any is left out, and the section only appears when one tariff has some.
    function compareTariffCharts() {
        const groups = comparison.map(rate => ({ rate, parts: tariffCharts(rate, 5) }))
            .filter(group => group.parts.length);
        if (!groups.length) return [];
        const section = document.createElement("section");
        section.className = "compare-charts";
        const heading = document.createElement("h3");
        heading.textContent = t("Time-of-use hours and energy blocks");
        const note = document.createElement("p");
        note.className = "tariff-chart-note";
        note.textContent = t("Shown for each compared tariff whose hours match a reviewed schedule or whose energy "
            + "blocks are complete and consistent; nothing is added up.");
        section.append(heading, note);
        groups.forEach(({ rate, parts }) => {
            const group = document.createElement("div");
            group.className = "compare-chart-group";
            const title = document.createElement("h4");
            title.innerHTML = `${rate.name ? sourceHtml(rate.name) : escapeHtml(tariffNames(rate).tariff)} `
                + `<span class="compare-chart-utility">(${escapeHtml(rate.utility_name || "")})</span>`;
            group.append(title, ...parts);
            section.append(group);
        });
        return [section];
    }

    // ── Modal ─────────────────────────────────────────────────

    function showModal(rate, trigger) {
        const overlay = document.getElementById("modal-overlay");
        const content = document.getElementById("modal-content");

        const components = rate.components || [];

        // Component table — show market_reference for market-based components
        const componentTable = components.length > 0 ? `
            <table>
                <thead>
                    <tr>
                        <th>${escapeHtml(t("Type"))}</th>
                        <th>${escapeHtml(t("Component"))}</th>
                        <th>${escapeHtml(t("Charge"))}</th>
                        <th>${escapeHtml(t("Details"))}</th>
                    </tr>
                </thead>
                <tbody>
                    ${components.map(c => `
                        <tr>
                            <td>${escapeHtml(codeName(COMPONENT_TYPE_LABELS, c.component_type || ""))}</td>
                            <td>${sourceHtml(c.component_name || "")}${c.market_reference ? ` <span class="market-ref-badge">${escapeHtml(t("Market"))}</span>` : ""}</td>
                            <td>${c.charge_value == null && c.market_reference ? `<em>${escapeHtml(t("Variable"))}</em>` : chargeHtml(c, true)}${endedBadge(c)}</td>
                            <td>${formatDetailsHtml(c)}</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        ` : `<p>${escapeHtml(t("No rate components available."))}</p>`;

        // Confidence and what it means, always shown: a hover or focus tooltip vanished when the pointer moved onto
        // it, so its text was unreachable (WCAG 1.4.13).
        const conf = rate.confidence || "high";
        const confClass = `confidence-${conf}`;
        const confDesc = CONFIDENCE_DESC[conf] || "";
        const confHtml = `
            <span class="confidence-badge ${escapeHtml(confClass)}">${escapeHtml(codeName(CONFIDENCE_NAMES, conf))}</span>
            ${confDesc ? `<span class="confidence-desc">${escapeHtml(confDesc)}</span>` : ""}
        `;

        // Source section — primary + backup from source review
        const reviewKey = (rate.utility_name || "") + "|" + (rate.province || "") + "|" + (rate.utility_type || "");
        const review = sourceLookup[reviewKey];
        const sourceHtmlBlock = buildSourceSection(rate.source_url, review);

        // Market callout
        const marketCallout = buildMarketCallout(components);

        // Owner decision 48 (2026-11-23): every live tariff opens its price history (only live tariffs reach the modal).
        const historyButton = isLiveRate(rate)
            ? `<button type="button" class="btn-secondary btn-rate-history" title="${escapeHtml(t("Open this tariff's price lines in the Rate History view"))}">${escapeHtml(t("History"))}</button>`
            : "";

        const tariffName = rate.name || rate.tariff_name;
        content.innerHTML = `
            <h2 id="modal-title"${tariffName ? sourceAttr : ""}>${escapeHtml(tariffName || t("Tariff Details"))}</h2>
            <p class="modal-subtitle">${escapeHtml(rate.utility_name || "")} \u2014 ${escapeHtml(PROVINCE_NAMES[rate.province] || rate.province || "")}</p>
            <div class="modal-actions">${historyButton}</div>

            <div class="meta-grid">
                <span class="meta-label">${escapeHtml(t("Fuel Type"))}</span>
                <span>${escapeHtml(codeName(FUEL_LABELS, rate.utility_type || ""))}</span>

                <span class="meta-label">${escapeHtml(t("Customer Class"))}</span>
                <span>${escapeHtml(codeName(CLASS_LABELS, rate.customer_class || ""))}</span>

                <span class="meta-label">${escapeHtml(t("Rate Structure"))}</span>
                <span>${escapeHtml(codeName(STRUCTURE_LABELS, rate.rate_structure || ""))}</span>

                <span class="meta-label">${escapeHtml(t("Tariff Code"))}</span>
                <span>${escapeHtml(rate.tariff_code || "\u2014")}</span>

                <span class="meta-label">${escapeHtml(t("Effective Date"))}</span>
                <span>${escapeHtml(rate.effective_date || t("Unknown"))}</span>

                <span class="meta-label">${escapeHtml(t("Confidence"))}</span>
                <span class="confidence-cell">${confHtml}</span>
            </div>

            ${sourceHtmlBlock}

            ${rate.eligibility ? `<p><strong>${escapeHtml(t("Eligibility:"))}</strong> ${sourceHtml(rate.eligibility)}</p>` : ""}
            ${rate.notes ? `<p><strong>${escapeHtml(t("Notes:"))}</strong> ${sourceHtml(rate.notes)}</p>` : ""}

            <h3 style="margin-top: 1.5rem; margin-bottom: 0.5rem;">${escapeHtml(t("Charge Components"))}</h3>
            ${componentTable}
            <div class="tariff-charts-slot"></div>
            ${marketCallout}
        `;
        // Owner decision 180 (2026-12-11): the time-of-use hours and energy blocks follow the charge table, when the
        // tariff's data allows them.
        content.querySelector(".tariff-charts-slot").replaceWith(...tariffCharts(rate, 3));

        // Attach market link click handler
        const marketLink = content.querySelector(".btn-market-link");
        if (marketLink) {
            marketLink.addEventListener("click", (e) => {
                e.preventDefault();
                hideModal({ restoreFocus: false });
                switchView("market");
                focusViewHeading("market");
            });
        }

        const historyLink = content.querySelector(".btn-rate-history");
        if (historyLink) {
            historyLink.addEventListener("click", () => {
                // Rate History moves focus to the chart it opens.
                hideModal({ restoreFocus: false });
                if (window.CanadaUtilityRateHistory) window.CanadaUtilityRateHistory.openTariff(rate);
            });
        }
        content.querySelector(".modal-actions").append(copyButton(rate));

        // A named modal dialog: focus moves into it and returns to the control that opened it (WCAG 2.4.3, 4.1.2).
        const dialog = overlay.querySelector(".modal");
        dialog.setAttribute("aria-labelledby", "modal-title");
        if (!modalOpen()) modalReturnFocus = trigger || (document.activeElement !== document.body ? document.activeElement : null);
        overlay.classList.remove("hidden");
        dialog.scrollTop = 0;
        document.getElementById("modal-close").focus();
    }

    let modalReturnFocus = null;

    function modalOpen() {
        return !document.getElementById("modal-overlay").classList.contains("hidden");
    }

    // Moves focus to a view's main heading after a control switches views, so keyboard and screen reader users
    // start reading there instead of at the top of the page.
    function focusViewHeading(viewName) {
        const heading = document.querySelector(`#view-${viewName} h2`);
        if (!heading) return;
        if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
        heading.focus();
    }

    function buildSourceSection(sourceUrl, review) {
        const items = [];

        if (sourceUrl) {
            items.push(`
                <div class="source-item">
                    <span class="source-label">${escapeHtml(t("Data Source"))}</span>
                    <a class="source-link" href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(truncateUrl(sourceUrl))}</a>
                </div>
            `);
        }

        if (review && review.backup_url && review.backup_url !== sourceUrl) {
            items.push(`
                <div class="source-item">
                    <span class="source-label">${escapeHtml(t("Utility Website"))}</span>
                    <a class="source-link" href="${escapeHtml(review.backup_url)}" target="_blank" rel="noopener">${escapeHtml(truncateUrl(review.backup_url))}</a>
                </div>
            `);
        }

        if (items.length === 0) {
            items.push(`<div class="source-item"><span class="source-label">${escapeHtml(t("Source"))}</span><span>${escapeHtml(t("Not available"))}</span></div>`);
        }

        return `<div class="source-section">${items.join("")}</div>`;
    }

    function buildMarketCallout(components) {
        const marketRefs = components
            .filter(c => c.market_reference)
            .map(c => c.market_reference);

        if (marketRefs.length === 0) return "";

        const unique = [...new Set(marketRefs)];
        const parts = [];

        const hasIESO = unique.some(r => r.includes("IESO"));
        const hasAESO = unique.some(r => r.includes("AESO"));
        const hasGas = unique.some(r => /portfolio|gas supply/i.test(r));

        if (hasIESO) {
            parts.push(`
                <div class="callout-item">
                    <strong>${escapeHtml(t("Ontario Electricity Market Price:"))}</strong>
                    ${escapeHtml(t("Market-billed customers now pay the IESO Ontario Electricity Market Price (the Ontario Price) "
                        + "for each hour, plus the Global Adjustment: Class B customers pay the monthly Class B rate per kWh; "
                        + "Class A customers pay by their peak demand factor. Actual costs vary by hour and month. For context, "
                        + "the Market Pricing view shows the last five years of market prices plus Class B Global Adjustment: "
                        + "legacy HOEP history (the Hourly Ontario Energy Price, which the Ontario Price replaced after it "
                        + "retired on April 30, 2025) and the Ontario Price since May 1, 2025."))}
                    <a href="#" class="btn-market-link" data-market="ontario">${escapeHtml(t("View Ontario market history"))} &rarr;</a>
                </div>
            `);
        }

        if (hasAESO) {
            parts.push(`
                <div class="callout-item">
                    <strong>${escapeHtml(t("Alberta Electricity Market Pricing:"))}</strong>
                    ${escapeHtml(t("This component is indexed to the AESO wholesale pool price, so actual charges vary with market conditions."))}
                </div>
            `);
        }

        if (hasGas) {
            const gasRefs = unique.filter(r => /portfolio|gas supply/i.test(r));
            parts.push(`
                <div class="callout-item">
                    <strong>${escapeHtml(t("Gas Commodity Pricing:"))}</strong>
                    ${fillHtml(t("The commodity/supply component references: {references}. Rates are adjusted periodically "
                        + "based on wholesale gas market conditions."),
                        { references: gasRefs.map(r => `<em${sourceAttr}>${escapeHtml(r)}</em>`).join(", ") })}
                </div>
            `);
        }

        return `<div class="market-callout"><div class="callout-header">&#9889; ${escapeHtml(t("Market-Based Pricing"))}</div>${parts.join("")}</div>`;
    }

    function hideModal({ restoreFocus = true } = {}) {
        if (!modalOpen()) return;
        document.getElementById("modal-overlay").classList.add("hidden");
        const target = modalReturnFocus;
        modalReturnFocus = null;
        if (restoreFocus && target && document.contains(target) && target.getClientRects().length) target.focus();
    }

    // Keeps keyboard focus inside the open details window; Escape or Close leaves it (WCAG 2.1.2, 2.4.3).
    function trapModalFocus(event) {
        if (event.key !== "Tab") return;
        const dialog = event.currentTarget;
        const focusable = [...dialog.querySelectorAll(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea, summary, '
            + '[tabindex]:not([tabindex="-1"])')].filter(el => el.getClientRects().length);
        if (!focusable.length) return;
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }

    // ── Copy tariff details ───────────────────────────────────

    // Owner decision of 2026-12-08: a Copy control on every Rate Browser card and in its details copies the whole
    // selected tariff as readable plain text (never JSON or HTML): every stored field that qualifies it and every
    // charge as published, with its unit, scope, dates and notes. Nothing is totalled; a market-linked "Variable"
    // charge, a published zero and a charge without a stored value stay distinct, and the copy date is labelled as
    // such, never as a verification date. "Copied" is shown only after the browser confirms the copy; otherwise the
    // text is offered for manual copying. Labels and feedback follow the page language (English or French).
    const COPY_UI = {
        button: t("Copy"),
        label: (name, utility) => t("Copy all details of {name} ({utility}) as text", { name, utility }),
        copied: t("Copied"),
        announceCopied: name => t("Copied the details of {name}.", { name }),
        failed: t("Automatic copy did not work: this browser blocked or does not offer clipboard access. The text "
            + "is selected below; press Ctrl+C (\u2318C on a Mac) to copy it."),
        announceFailed: t("Copy did not work. The text is shown for manual copying."),
        dialogTitle: t("Copy tariff details"),
        close: t("Close"),
    };
    // The copied text's own labels: a plain-text format with its own spacing (" : " in French), kept apart from the
    // interface dictionaries so the copied text stays stable. Code names come from the shared display tables above.
    const COPY_TEXT = {
        en: {
            heading: "Tariff details from Canada Utility Rates (published charges only; not a bill)",
            sep: ": ",
            tariff: "Tariff", utility: "Utility", province: "Province or territory", fuel: "Fuel",
            customerClass: "Customer class", subClass: "Subclass", structure: "Rate structure", code: "Tariff code",
            description: "Description", eligibility: "Eligibility and service conditions",
            demandLimits: "Stored demand limits", usageLimits: "Stored usage limits", minimum: "minimum",
            maximum: "maximum", effective: "Effective date", end: "End date", noEnd: "none stored",
            endedTariff: "ended; a newer version has not been stored yet", confidence: "Confidence",
            provenance: "Provenance", live: "live: read from the official source by this project's scraper",
            firstStored: "First stored", lastStored: "Last stored by", run: "scrape run", on: "on",
            source: "Source", notes: "Notes",
            currency: "Currency: Canadian dollars (CAD) unless a charge says otherwise.",
            charges: count => `Charges (${count}), each as published; no total is calculated:`,
            noCharges: "No charges are stored for this tariff.",
            unnamed: "Unnamed charge",
            variable: reference => `Variable: follows ${reference}; no fixed value is published`,
            noValue: "No value stored (see the notes)",
            subComponent: "Subcomponent", tier: "Tier", threshold: "threshold", touPeriod: "Time-of-use period",
            hours: "hours", season: "Season", months: "months", demandAbove: "Applies above",
            demandUnit: "Demand unit", marketSource: "Market source", effectiveFrom: "Effective", ends: "ends",
            ended: "ended", noEndStored: "no end date stored",
            copied: (url, date) => `Copied from ${url} on ${date}. This is the copy date, not a verification date.`,
            caveat: "Charges are listed one by one as published. A bill also depends on usage, conditions, taxes "
                + "and rebates.",
        },
        fr: {
            heading: "Détails du tarif de Canada Utility Rates (frais publiés seulement; pas une facture)",
            sep: " : ",
            tariff: "Tarif", utility: "Distributeur", province: "Province ou territoire", fuel: "Énergie",
            customerClass: "Catégorie de clients", subClass: "Sous-catégorie", structure: "Structure tarifaire",
            code: "Code du tarif", description: "Description", eligibility: "Admissibilité et conditions de service",
            demandLimits: "Limites de puissance enregistrées", usageLimits: "Limites de consommation enregistrées",
            minimum: "minimum", maximum: "maximum", effective: "Date d\u2019entrée en vigueur", end: "Date de fin",
            noEnd: "aucune enregistrée",
            endedTariff: "terminé; aucune version plus récente n\u2019est encore enregistrée",
            confidence: "Confiance", provenance: "Provenance",
            live: "en direct : lu à la source officielle par l\u2019outil de collecte du projet",
            firstStored: "Enregistré pour la première fois", lastStored: "Dernier enregistrement par",
            run: "la collecte no", on: "le", source: "Source", notes: "Notes",
            currency: "Devise : dollars canadiens (CAD), sauf indication contraire pour un frais.",
            charges: count => `Frais (${count}), chacun tel que publié; aucun total n\u2019est calculé :`,
            noCharges: "Aucun frais n\u2019est enregistré pour ce tarif.",
            unnamed: "Frais sans nom",
            variable: reference => `Variable : suit ${reference}; aucune valeur fixe n\u2019est publiée`,
            noValue: "Aucune valeur enregistrée (voir les notes)",
            subComponent: "Sous-composante", tier: "Palier", threshold: "seuil", touPeriod: "Période tarifaire",
            hours: "heures", season: "Saison", months: "mois", demandAbove: "S\u2019applique au-delà de",
            demandUnit: "Unité de puissance", marketSource: "Source du marché", effectiveFrom: "En vigueur le",
            ends: "se termine le", ended: "terminé le", noEndStored: "aucune date de fin enregistrée",
            copied: (url, date) => `Copié de ${url} le ${date}. Il s\u2019agit de la date de copie, pas d\u2019une `
                + "date de vérification.",
            caveat: "Les frais sont énumérés un par un, tels que publiés. Une facture dépend aussi de la consommation, "
                + "des conditions, des taxes et des remises.",
        },
    };

    // The copied labels follow the page language, like the rest of the interface.
    function copyLanguage() {
        return lang === "fr" ? "fr" : "en";
    }

    // The stored notes begin with an internal provenance marker; the copy states provenance once instead.
    function cleanNotes(text) {
        return String(text || "").replace(/^\s*Provenance:\s*[a-z_]+\.\s*/i, "").replace(/\s+/g, " ").trim();
    }

    function storedLimits(labels, min, max, unit) {
        const has = value => value !== null && value !== undefined && value !== "";
        const suffix = unit ? ` ${unit}` : "";
        return [has(min) ? `${labels.minimum} ${min}${suffix}` : "", has(max) ? `${labels.maximum} ${max}${suffix}` : ""]
            .filter(Boolean).join(", ");
    }

    // A readable label for a stored identifier, keeping the identifier itself when the label differs from it, so
    // the copied text stays unambiguous in both languages ("Time-of-use (tou)", "Résidentiel (residential)").
    function codeLabel(names, value) {
        if (!value) return "";
        const label = codeName(names, value);
        return label.toLowerCase() === String(value).replace(/_/g, " ").toLowerCase() ? label : `${label} (${value})`;
    }

    function tariffCopyText(rate, copiedOn = localToday(), pageUrl = location.origin + location.pathname) {
        const L = COPY_TEXT[copyLanguage()];
        const lines = [L.heading, ""];
        const add = (label, value) => {
            if (value !== null && value !== undefined && String(value).trim() !== "") lines.push(`${label}${L.sep}${value}`);
        };
        const conf = rate.confidence || "high";
        add(L.tariff, rate.name || rate.tariff_name);
        add(L.utility, rate.utility_name);
        add(L.province, rate.province ? `${PROVINCE_NAMES[rate.province] || rate.province} (${rate.province})` : "");
        add(L.fuel, codeLabel(FUEL_LABELS, rate.utility_type));
        add(L.customerClass, codeLabel(CLASS_LABELS, rate.customer_class));
        add(L.subClass, rate.sub_class);
        add(L.structure, codeLabel(STRUCTURE_LABELS, rate.rate_structure));
        add(L.code, rate.tariff_code);
        add(L.description, rate.description);
        add(L.eligibility, rate.eligibility);
        add(L.demandLimits, storedLimits(L, rate.demand_min_kw, rate.demand_max_kw, "kW"));
        add(L.usageLimits, storedLimits(L, rate.usage_min, rate.usage_max, rate.usage_unit));
        add(L.effective, rate.effective_date);
        const tariffEnd = isoParts(rate.end_date) ? String(rate.end_date).slice(0, 10) : "";
        add(L.end, !tariffEnd ? L.noEnd : tariffEnd < copiedOn ? `${tariffEnd} (${L.endedTariff})` : tariffEnd);
        add(L.confidence, `${codeName(CONFIDENCE_NAMES, conf)} (${CONFIDENCE_DESC[conf] || ""})`);
        add(L.provenance, L.live);
        if (rate.created_at) add(L.firstStored, `${String(rate.created_at).slice(0, 16)} UTC`);
        if (rate.scrape_run_id !== null && rate.scrape_run_id !== undefined) {
            const run = summaryData.last_scrape_run || {};
            const runDate = run.id === rate.scrape_run_id && run.started_at ? ` ${L.on} ${String(run.started_at).slice(0, 10)}` : "";
            add(L.lastStored, `${L.run} ${rate.scrape_run_id}${runDate}`);
        }
        add(L.source, rate.source_url ? `${rate.source_url}${rate.source_page ? ` (${rate.source_page})` : ""}` : "");
        add(L.notes, cleanNotes(rate.notes));
        lines.push(L.currency, "");

        const components = rate.components || [];
        lines.push(components.length ? L.charges(components.length) : L.noCharges);
        components.forEach((c, index) => {
            const currency = c.charge_currency && c.charge_currency !== "CAD" ? ` ${c.charge_currency}` : "";
            const value = c.charge_value === null || c.charge_value === undefined
                ? (c.market_reference ? L.variable(c.market_reference) : L.noValue)
                : `${formatCharge(c, true)}${currency}`;
            lines.push(`${index + 1}. ${c.component_name || L.unnamed} (${c.component_type || "?"})${L.sep}${value}`);
            const details = [];
            if (c.sub_component) details.push(`${L.subComponent}${L.sep}${String(c.sub_component).replace(/_/g, " ")}`);
            const tier = [c.tier_number !== null && c.tier_number !== undefined ? `${L.tier} ${c.tier_number}` : "",
                c.tier_threshold !== null && c.tier_threshold !== undefined
                    ? `${L.threshold} ${c.tier_threshold}${c.tier_unit ? ` ${c.tier_unit}` : ""}` : ""].filter(Boolean);
            if (tier.length) details.push(tier.join("; "));
            if (c.tou_period || c.tou_hours) {
                details.push([c.tou_period ? `${L.touPeriod}${L.sep}${c.tou_period}` : "",
                    c.tou_hours ? `${L.hours}${L.sep}${c.tou_hours}` : ""].filter(Boolean).join("; "));
            }
            if (c.season) details.push(`${L.season}${L.sep}${c.season}${c.season_months ? ` (${L.months} ${c.season_months})` : ""}`);
            if (c.demand_threshold_kw !== null && c.demand_threshold_kw !== undefined) {
                details.push(`${L.demandAbove} ${c.demand_threshold_kw} kW`);
            }
            if (c.demand_unit) details.push(`${L.demandUnit}${L.sep}${c.demand_unit}`);
            if (c.market_source_url) details.push(`${L.marketSource}${L.sep}${c.market_source_url}`);
            const end = isoParts(c.end_date) ? String(c.end_date).slice(0, 10) : "";
            details.push([c.effective_date ? `${L.effectiveFrom} ${String(c.effective_date).slice(0, 10)}` : "",
                end ? `${end < copiedOn ? L.ended : L.ends} ${end}` : L.noEndStored].filter(Boolean).join("; "));
            if ((c.source_url && c.source_url !== rate.source_url) || (c.source_detail && c.source_detail !== rate.source_page)) {
                details.push(`${L.source}${L.sep}${c.source_url || rate.source_url || ""}${c.source_detail ? ` (${c.source_detail})` : ""}`.trim());
            }
            const notes = cleanNotes(c.notes);
            if (notes) details.push(`${L.notes}${L.sep}${notes}`);
            details.forEach(detail => lines.push(`   ${detail}`));
        });
        lines.push("", L.copied(pageUrl, copiedOn), L.caveat);
        return lines.join("\n");
    }

    function copyButton(rate) {
        const ui = COPY_UI;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn-secondary copy-tariff";
        button.textContent = ui.button;
        button.setAttribute("aria-label", ui.label(rate.name || rate.tariff_name || "", rate.utility_name || ""));
        button.addEventListener("click", (event) => {
            event.stopPropagation();
            copyTariff(rate, button);
        });
        return button;
    }

    function announceCopy(text) {
        const region = document.getElementById("copy-status");
        if (!region) return;
        region.textContent = "";
        // A new text node after clearing makes screen readers announce a repeated message.
        setTimeout(() => { region.textContent = text; }, 50);
    }

    async function copyTariff(rate, button) {
        const ui = COPY_UI;
        const text = tariffCopyText(rate);
        let copied = false;
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            try {
                await navigator.clipboard.writeText(text);
                copied = true;
            } catch (err) {
                console.warn("Clipboard write refused; offering the text for manual copying.", err);
            }
        }
        if (!copied) {
            announceCopy(ui.announceFailed);
            showCopyDialog(text, button);
            return;
        }
        announceCopy(ui.announceCopied(rate.name || rate.tariff_name || ""));
        button.textContent = ui.copied;
        button.classList.add("copied");
        clearTimeout(button._copyTimer);
        button._copyTimer = setTimeout(() => {
            button.textContent = COPY_UI.button;
            button.classList.remove("copied");
        }, 2500);
    }

    let copyReturnFocus = null;

    function copyDialogOpen() {
        const overlay = document.getElementById("copy-overlay");
        return Boolean(overlay) && !overlay.classList.contains("hidden");
    }

    function showCopyDialog(text, trigger) {
        const ui = COPY_UI;
        let overlay = document.getElementById("copy-overlay");
        if (!overlay) {
            overlay = document.createElement("div");
            overlay.id = "copy-overlay";
            overlay.className = "modal-overlay copy-overlay hidden";
            const dialog = document.createElement("div");
            dialog.className = "modal copy-modal";
            dialog.setAttribute("role", "dialog");
            dialog.setAttribute("aria-modal", "true");
            dialog.setAttribute("aria-labelledby", "copy-title");
            dialog.setAttribute("aria-describedby", "copy-message");
            const title = document.createElement("h2");
            title.id = "copy-title";
            const message = document.createElement("p");
            message.id = "copy-message";
            message.className = "copy-message";
            const area = document.createElement("textarea");
            area.id = "copy-text";
            area.readOnly = true;
            area.rows = 14;
            area.spellcheck = false;
            const close = document.createElement("button");
            close.type = "button";
            close.id = "copy-close";
            close.className = "btn-secondary";
            close.addEventListener("click", hideCopyDialog);
            dialog.append(title, message, area, close);
            overlay.append(dialog);
            overlay.addEventListener("click", (event) => {
                if (event.target === overlay) hideCopyDialog();
            });
            // Keep keyboard focus inside the dialog while it is open (its only controls: the text and Close).
            dialog.addEventListener("keydown", (event) => {
                if (event.key !== "Tab") return;
                const first = area, last = close;
                if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
            });
            document.body.append(overlay);
        }
        overlay.querySelector("#copy-title").textContent = ui.dialogTitle;
        overlay.querySelector("#copy-message").textContent = ui.failed;
        overlay.querySelector("#copy-close").textContent = ui.close;
        const area = overlay.querySelector("#copy-text");
        area.setAttribute("aria-label", ui.dialogTitle);
        area.value = text;
        copyReturnFocus = trigger || null;
        overlay.classList.remove("hidden");
        area.focus();
        area.select();
    }

    function hideCopyDialog() {
        const overlay = document.getElementById("copy-overlay");
        if (!overlay) return;
        overlay.classList.add("hidden");
        if (copyReturnFocus && document.contains(copyReturnFocus)) copyReturnFocus.focus();
        copyReturnFocus = null;
    }

    // ── Missing data ──────────────────────────────────────────

    function showMissingNotice() {
        if (missingData.length === 0) return;
        const section = document.getElementById("missing-notice");
        const list = document.getElementById("missing-list");
        list.innerHTML = missingData.slice(0, 10).map(m =>
            `<li>${sourceHtml(m.description || "")} ${m.utility_name ? "(" + escapeHtml(m.utility_name) + ")" : ""}</li>`
        ).join("");
        if (missingData.length > 10) {
            list.innerHTML += `<li><em>${escapeHtml(tp("...and {n} more", "...and {n} more", missingData.length - 10))}</em></li>`;
        }
        section.classList.remove("hidden");
    }

    // ── Market Pricing View ───────────────────────────────────

    // Legacy files (e.g. "observed_legacy_hoep_2020_2024_average") and rolling 60-month files (schema 2).
    const OBSERVED_MARKET_METHOD = /^observed_(?:legacy_hoep_\d{4}_\d{4}_average|rolling_60m_hoep_oemp_ga)$/;
    const ROLLING_MARKET_PREFIX = "observed_rolling_";
    const ONTARIO_PRICE_START = "2025-05-01";
    const MARKET_FIELD_LABELS = {
        combined: t("Combined: HOEP (legacy) + Class B GA (actual)"),
        avg_energy_price: t("HOEP (legacy)"),
        avg_ga_class_b: t("Class B GA (actual)"),
    };
    // Display option text per file type: rolling energy mixes legacy HOEP and Ontario Price hours.
    const MARKET_DISPLAY_OPTIONS = {
        legacy: { avg_energy_price: t("HOEP (legacy)"), avg_ga_class_b: t("Class B GA (actual)"), combined: t("Combined") },
        rolling: {
            avg_energy_price: t("Energy (legacy HOEP, then Ontario Price)"),
            avg_ga_class_b: t("Class B GA (actual)"),
            combined: t("Combined (energy + Class B GA)"),
        },
    };
    const MARKET_NOTE_SCOPE = {
        legacy: t("This view shows legacy HOEP history only, not the Ontario Price."),
        rolling: t("This view uses the legacy HOEP up to April 2025 and the Ontario Price from May 2025, "
            + "each plus the actual Class B GA."),
    };
    const ERA_NAMES = { hoep: t("Legacy HOEP"), oemp: t("Ontario Price") };
    // Short table labels for the monthly source codes; metadata.source_codes holds the full descriptions.
    const MARKET_SOURCE_LABELS = {
        hoep_hourly: t("Hourly legacy HOEP"),
        hoep_monthly_report: t("Legacy HOEP monthly report"),
        oemp_monthly_table: t("Ontario Price monthly table"),
        ga_workbook: t("GA workbook"),
        ga_monthly_report: t("GA monthly report"),
    };
    const MONTH_KEY = /^(\d{4})-(0[1-9]|1[0-2])$/;
    const ISO_DAY = /^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
    let marketRenderedFor = null;

    function marketDoc() {
        const doc = document.getElementById("market-region").value === "alberta" ? marketPricingAB : marketPricingON;
        return doc && typeof doc === "object" ? doc : {};
    }

    // String children become text nodes, never HTML.
    function marketEl(tag, className, ...children) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        children.forEach(child => {
            if (child === null || child === undefined || child === false || child === "") return;
            node.append(child instanceof Node ? child : String(child));
        });
        return node;
    }

    // Links only for http(s) URLs; anything else stays plain text.
    function marketSourceLink(url, text) {
        const href = String(url || "");
        const label = String(text || href);
        if (!/^https?:\/\//i.test(href)) return document.createTextNode(label);
        const link = marketEl("a", "source-link", label);
        link.href = href;
        link.target = "_blank";
        link.rel = "noopener";
        return link;
    }

    function marketLines(lines) {
        const fragment = document.createDocumentFragment();
        lines.forEach((line, i) => {
            if (i > 0) fragment.append(document.createElement("br"));
            fragment.append(line instanceof Node ? line : String(line));
        });
        return fragment;
    }

    function marketTexts(...items) {
        return items.filter(item => typeof item === "string" && item);
    }

    // A text a market file supplies for display (a method, a time basis, a reason): its French sibling "<key>_fr"
    // when the file has one, otherwise the English text, marked lang="en" on French pages.
    function marketData(record, key) {
        return dataSpan(dataText(record, key));
    }

    // A dataText() result as a span: the file's French text, or its English text marked lang="en" on French pages.
    // English pages get the same plain span as sourceSpan(), so their markup is unchanged.
    function dataSpan(found) {
        if (!found || !found.text) return "";
        const span = marketEl("span", null, found.text);
        if (found.source) markSource(span);
        return span;
    }

    // English source text (a file's own wording, joined) marked lang="en" on French pages.
    function sourceSpan(text) {
        const value = String(text == null ? "" : text);
        return value ? markSource(marketEl("span", null, value)) : "";
    }

    // Our own numbers in the page language: "12.34" / "12,34".
    function fixed(value, digits) {
        return numberFormat({ minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
    }

    function methodologyGrid(rows) {
        const grid = marketEl("div", "methodology-grid");
        rows.filter(Boolean).forEach(([label, value]) => {
            grid.append(marketEl("span", "meta-label", label), marketEl("span", null, value));
        });
        return grid;
    }

    function headerRow(labels, numeric) {
        const row = document.createElement("tr");
        labels.forEach(label => {
            const cell = marketEl("th", numeric && numeric.includes(label) ? "market-num" : null, label);
            cell.scope = "col";
            row.append(cell);
        });
        return row;
    }

    // "legacy" (HOEP 2020-2024 bins), "rolling" (schema 2) or null when the file cannot be shown.
    function marketSchema() {
        if (document.getElementById("market-region").value === "alberta") {
            return hasAlbertaMarketData() ? "alberta" : null;
        }
        const method = String((marketDoc().metadata || {}).derivation_method || "");
        if (!OBSERVED_MARKET_METHOD.test(method)) return null;
        if (method.startsWith(ROLLING_MARKET_PREFIX)) return hasRollingMarketData() ? "rolling" : null;
        return hasObservedMarketData() ? "legacy" : null;
    }

    // Only surfaces built from IESO observations are shown; anything else gets a notice instead.
    function hasObservedMarketData() {
        const meta = marketDoc().metadata || {};
        const surface = marketDoc().hourly_surface;
        return OBSERVED_MARKET_METHOD.test(meta.derivation_method || "")
            && meta.province === "ON"
            && Array.isArray(meta.years) && meta.years.length > 0
            && Array.isArray(surface) && surface.length === 576
            && surface.every(b => b && b.hours_count > 0 && Number.isFinite(b.avg_energy_price)
                && Number.isFinite(b.avg_ga_class_b) && Number.isFinite(b.combined));
    }

    function nextMonthKey(key) {
        const [year, month] = key.split("-").map(Number);
        return month === 12 ? `${year + 1}-01` : `${year}-${String(month + 1).padStart(2, "0")}`;
    }

    function sortedMonthly() {
        return [...marketDoc().monthly].sort((a, b) => String(a && a.month).localeCompare(String(b && b.month)));
    }

    // Schema 2 needs every window month (consecutive, era by the May 1, 2025 change) and 576 observed-hour bins.
    function hasRollingMarketData() {
        const doc = marketDoc();
        const meta = doc.metadata || {};
        const win = meta.window || {};
        const gap = meta.gap || {};
        const surface = doc.hourly_surface;
        if (meta.province !== "ON" || meta.schema_version !== 2 || meta.change_date !== ONTARIO_PRICE_START) return false;
        if (!ISO_DAY.test(gap.from || "") || !ISO_DAY.test(gap.to || "") || gap.from > gap.to) return false;
        if (!MONTH_KEY.test(win.start_month || "") || !MONTH_KEY.test(win.end_month || "")) return false;
        if (!Array.isArray(doc.monthly) || !Number.isInteger(win.months) || win.months < 1
            || doc.monthly.length !== win.months) return false;
        const changeMonth = ONTARIO_PRICE_START.slice(0, 7);
        let expected = win.start_month;
        for (const entry of sortedMonthly()) {
            if (!entry || entry.month !== expected) return false;
            if (entry.era !== (entry.month < changeMonth ? "hoep" : "oemp")) return false;
            const { energy_arithmetic: energy, ga_class_b: ga, total_arithmetic: total } = entry;
            if (![energy, ga, total].every(Number.isFinite) || Math.abs(energy + ga - total) > 0.0005) return false;
            expected = nextMonthKey(expected);
        }
        if (expected !== nextMonthKey(win.end_month)) return false;
        if (!Array.isArray(surface) || surface.length !== 576) return false;
        const seen = new Set();
        let observed = 0;
        for (const bin of surface) {
            if (!bin || !Number.isInteger(bin.month) || bin.month < 1 || bin.month > 12
                || !Number.isInteger(bin.hour) || bin.hour < 0 || bin.hour > 23
                || (bin.day_type !== "weekday" && bin.day_type !== "weekend")) return false;
            const key = `${bin.month}|${bin.day_type}|${bin.hour}`;
            if (seen.has(key)) return false;
            seen.add(key);
            if (![bin.hours_hoep, bin.hours_oemp].every(n => Number.isInteger(n) && n >= 0)
                || bin.hours_count !== bin.hours_hoep + bin.hours_oemp) return false;
            if (bin.hours_count > 0
                && ![bin.avg_energy_price, bin.avg_ga_class_b, bin.combined].every(Number.isFinite)) return false;
            observed += bin.hours_count;
        }
        return observed > 0;
    }

    function hasAlbertaMarketData() {
        const doc = marketDoc(), meta = doc.metadata || {}, win = meta.window || {};
        if (meta.schema_version !== 2 || meta.province !== "AB" || meta.unit !== "$/kWh (CAD)"
            || meta.derivation_method !== "observed_rolling_60m_aeso_pool" || win.months !== 60
            || !MONTH_KEY.test(win.start_month || "") || !MONTH_KEY.test(win.end_month || "")
            || !ISO_DAY.test(meta.as_of || "") || win.end_month >= meta.as_of.slice(0, 7)
            || !Array.isArray(doc.monthly) || doc.monthly.length !== 60
            || !Array.isArray(doc.hourly_surface) || doc.hourly_surface.length !== 576
            || typeof meta.method !== "string" || typeof meta.time_basis !== "string"
            || !Array.isArray(meta.sources) || !meta.sources.length
            || !meta.sources.every(s => s && /^https?:\/\//i.test(String(s.url || "")))) return false;
        const checks = meta.cross_check || {};
        if (!Number.isInteger(checks.months_checked) || checks.months_checked < 60
            || checks.tolerance_per_mwh !== 0.01 || !Number.isFinite(checks.max_abs_difference_per_mwh)
            || checks.max_abs_difference_per_mwh < 0 || checks.max_abs_difference_per_mwh > 0.01000001) return false;
        let expected = win.start_month, observed = 0;
        for (const row of doc.monthly) {
            if (!row || row.month !== expected || "ga_class_b" in row
                || !Number.isFinite(row.energy_arithmetic) || row.total_arithmetic !== row.energy_arithmetic
                || !Number.isInteger(row.observed_hours) || row.observed_hours < 1
                || !/^https?:\/\//i.test(String(row.source_url || ""))) return false;
            observed += row.observed_hours;
            expected = nextMonthKey(expected);
        }
        if (expected !== nextMonthKey(win.end_month)) return false;
        const seen = new Set();
        let binned = 0;
        for (const bin of doc.hourly_surface) {
            if (!bin || !Number.isInteger(bin.month) || bin.month < 1 || bin.month > 12
                || !Number.isInteger(bin.hour) || bin.hour < 0 || bin.hour > 23
                || !["weekday", "weekend"].includes(bin.day_type)
                || !Number.isInteger(bin.hours_count) || bin.hours_count < 1
                || !Number.isFinite(bin.avg_energy_price) || bin.combined !== bin.avg_energy_price
                || "avg_ga_class_b" in bin) return false;
            const key = `${bin.month}|${bin.day_type}|${bin.hour}`;
            if (seen.has(key)) return false;
            seen.add(key);
            binned += bin.hours_count;
        }
        const coverage = meta.coverage || {};
        return binned === observed && coverage.observed_hours === observed
            && coverage.calendar_hours === observed && coverage.unobserved_hours === 0;
    }

    function renderAlbertaMarket() {
        const doc = marketDoc(), meta = doc.metadata, months = doc.monthly;
        const mean = months.reduce((sum, row) => sum + row.energy_arithmetic, 0) / months.length;
        document.getElementById("market-intro").textContent =
            t("Observed Alberta wholesale pool energy for the latest 60 complete months. "
            + "No customer load weighting, retail fees, losses, delivery or taxes. Not a tariff, a bill or a forecast.");
        document.getElementById("market-window").textContent =
            t("Window: {window} (60 complete months), as of {date}; generated {generated}.",
                { window: rollingWindowLabel(), date: formatMarketDay(meta.as_of), generated: formatGeneratedAt(meta.generated_at) });
        document.getElementById("market-headline-body").replaceChildren(
            marketEl("p", "market-headline-figure",
                marketEl("span", "market-headline-value", centsText(mean)),
                marketEl("span", "market-headline-unit", "\u00a2/kWh")),
            marketEl("p", "market-headline-desc",
                t("Equal-weight mean of 60 monthly arithmetic pool prices. Every month counts once; "
                + "each month's energy price includes every observed hour, including clock changes.")));
        renderRollingChart();
        const body = document.createElement("tbody");
        [...months].reverse().forEach(row => {
            const heading = marketEl("th", null, formatMonthKey(row.month, true));
            heading.scope = "row";
            body.append(marketEl("tr", null, heading,
                marketEl("td", "market-num", centsText(row.energy_arithmetic)),
                marketEl("td", "market-num", formatCount(row.observed_hours)),
                marketEl("td", null, marketSourceLink(row.source_url, t("AESO monthly summary")))));
        });
        const poolEnergy = t("Pool energy"), observedHours = t("Observed hours");
        document.getElementById("market-table-container").replaceChildren(
            marketEl("table", "market-monthly-table",
                marketEl("caption", null, t("Alberta pool energy in cents/kWh, newest first (60 months).")),
                marketEl("thead", null, headerRow([t("Month"), poolEnergy, observedHours, t("Source")],
                    [poolEnergy, observedHours])), body));
        document.getElementById("market-heatmap-basis").replaceChildren(
            t("Observed hours only: {hours} hours; none invented.", { hours: formatCount(meta.coverage.observed_hours) }),
            " ", marketData(meta, "time_basis"));
        const incomplete = albertaPending(meta.incomplete_months);
        document.getElementById("methodology-container").replaceChildren(
            methodologyGrid([
                [t("Market"), t("Alberta Electric System Operator (AESO) wholesale pool energy")],
                [t("Method"), marketData(meta, "method")], [t("Time basis"), marketData(meta, "time_basis")],
                [t("Day types"), marketData(meta, "day_type_rule")],
                [t("Cross-checks"), t("{months} monthly means match official AESO summaries within $0.01/MWh; "
                    + "largest difference ${difference}/MWh.", { months: meta.cross_check.months_checked,
                    difference: numberFormat({ maximumFractionDigits: 10 }).format(meta.cross_check.max_abs_difference_per_mwh) })],
                [t("Historical corrections"), marketData(meta, "revisions")],
                [t("Publication permission"), marketData(meta, "permission")],
                [t("Not complete yet"), incomplete || t("None.")],
            ]),
            sourcesTitle(), marketSourcesList(meta.sources));
    }

    // Alberta's months that are not complete yet, "YYYY-MM: reason" (the month as stored) joined by spaces. When no
    // reason needs its own language mark (an English page, or every reason in French) they are one text as before;
    // otherwise each English reason is marked lang="en".
    function albertaPending(list) {
        const items = (list || []).map(m => ({ month: m.month, reason: dataText(m, "reason") }));
        if (!items.length) return "";
        if (items.every(item => !item.reason.source)) {
            return marketEl("span", null, items.map(item => t("{label}: {value}",
                { label: item.month, value: item.reason.text })).join(" "));
        }
        return inline(...items.map((item, index) => inline(index ? " " : "",
            ...templateParts(t("{label}: {value}"), { label: item.month, value: dataSpan(item.reason) }))));
    }

    // A translated template's pieces in order, with the given strings or nodes for its {names} (a node keeps its own
    // lang mark); a name without a part stays as written.
    function templateParts(template, parts) {
        return template.split(/(\{\w+\})/).map(piece => {
            const name = /^\{(\w+)\}$/.exec(piece);
            return name && Object.prototype.hasOwnProperty.call(parts, name[1]) ? parts[name[1]] : piece;
        });
    }

    function renderMarketPricing() {
        const schema = marketSchema();
        const notice = document.getElementById("market-notice");
        document.getElementById("market-content").classList.toggle("hidden", !schema);
        notice.classList.toggle("hidden", Boolean(schema));
        applyMarketSchema(schema);
        if (!schema) {
            resetMarketChart();
            marketRenderedFor = null;
            document.getElementById("market-window").textContent = "";
            const alberta = document.getElementById("market-region").value === "alberta";
            notice.textContent = alberta
                ? t("Observed Alberta pool-price history is not available. This view requires 60 complete months "
                    + "of official AESO observations and independently checked monthly averages.")
                : t("Observed Ontario market price and Global Adjustment averages are not available. "
                    + "This view only shows values built from official IESO observations.");
            return;
        }
        if (schema === "alberta") {
            if (marketRenderedFor !== marketPricingAB) {
                renderAlbertaMarket();
                marketRenderedFor = marketPricingAB;
            }
            renderMarketHeatmap(schema);
            return;
        }
        if (schema === "rolling") {
            // The monthly parts do not depend on the heatmap controls: build them once per loaded file.
            if (marketRenderedFor !== marketPricingON) {
                renderRollingWindow();
                renderRollingHeadline();
                renderRollingChart();
                renderRollingTable();
                renderRollingMethodology();
                marketRenderedFor = marketPricingON;
            }
            renderMarketHeatmap(schema);
            return;
        }
        renderMarketWindow();
        renderMarketHeatmap(schema);
        renderMarketChart();
        renderMarketTable();
        renderMarketMethodology();
    }

    function applyMarketSchema(schema) {
        const alberta = document.getElementById("market-region").value === "alberta";
        document.querySelectorAll("#view-market [data-market-schema]").forEach(el => {
            el.classList.toggle("hidden", el.dataset.marketSchema !== (schema === "alberta" ? "rolling" : schema));
        });
        document.getElementById("market-note-ontario").classList.toggle("hidden", alberta);
        document.getElementById("market-note-alberta").classList.toggle("hidden", !alberta);
        document.getElementById("market-headline-title").textContent = alberta
            ? t("Average Wholesale Pool Energy") : t("Average Full Cost (Energy + Class B GA)");
        document.getElementById("market-monthly-title").textContent = alberta
            ? t("Monthly Pool Energy") : t("Monthly Energy, Class B GA and Total");
        document.getElementById("market-monthly-description").textContent = alberta
            ? t("Arithmetic monthly pool prices in cents/kWh. The Monthly Summary table lists the same values.")
            : t("Monthly averages in cents/kWh. The dark vertical line marks May 2025, the first Ontario Price month; "
                + "earlier months use the legacy HOEP, which retired on April 30, 2025.");
        document.getElementById("market-monthly-canvas").setAttribute("aria-label", alberta
            ? t("Monthly Alberta pool prices in cents per kWh. The Monthly Summary table lists the same values.")
            : t("Monthly Ontario energy, Class B GA and total in cents per kWh. The Monthly Summary table lists the same values."));
        document.getElementById("market-heatmap-description").textContent = alberta
            ? t("Rows = calendar months; columns = AESO hour-ending labels (HE1-24). Hover a cell for its value and "
                + "observed hours, or open the values table below the heatmap. "
                + "Repeated autumn HE02 observations share one bin; the skipped spring hour is never invented.")
            : t("Rows = calendar months; columns = hour beginning (EST). Hover a cell for its value and observed hours, "
                + "or open the values table below the heatmap.");
        if (!schema) document.getElementById("market-intro").textContent = alberta
            ? t("Observed Alberta wholesale pool energy: not a tariff, a bill or a forecast.")
            : t("Observed Ontario energy plus Class B Global Adjustment: not a tariff, a bill or a forecast.");
        const labels = MARKET_DISPLAY_OPTIONS[schema] || MARKET_DISPLAY_OPTIONS.legacy;
        document.querySelectorAll("#market-display option").forEach(option => {
            option.hidden = alberta && option.value !== "avg_energy_price";
            option.disabled = option.hidden;
            if (alberta) option.textContent = t("Pool energy");
            else if (labels[option.value]) option.textContent = labels[option.value];
        });
        if (alberta) document.getElementById("market-display").value = "avg_energy_price";
        document.getElementById("market-note-scope").textContent = MARKET_NOTE_SCOPE[schema] || "";
    }

    // Each bin averages one calendar month over every observed year.
    function marketMonths() {
        return Array.from({ length: 12 }, (_, i) => ({ month: i + 1 }));
    }

    function monthLabel(entry) {
        return monthName(entry.month);
    }

    // "YYYY-MM-DD" is read by hand (formatDay) so the browser time zone cannot shift the day.
    function formatIsoDate(iso) {
        return formatDay(iso) || iso || "";
    }

    function formatGeneratedAt(iso) {
        const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(iso || "");
        return match ? `${match[1]} ${match[2]} UTC` : (iso || "");
    }

    function marketWindowLabel() {
        const years = (marketPricingON.metadata || {}).years || [];
        if (years.length === 0) return "";
        const first = years[0], last = years[years.length - 1];
        return first === last ? String(first) : `${first}\u2013${last}`;
    }

    function formatCount(value) {
        return Number.isFinite(value) ? numberFormat().format(value) : "\u2014";
    }

    function renderMarketWindow() {
        const meta = marketPricingON.metadata;
        const coverage = meta.coverage || {};
        document.getElementById("market-intro").textContent =
            t("Observed historical averages of the legacy Hourly Ontario Energy Price (HOEP, {years}; "
            + "retired April 30, 2025) and the Class B Global Adjustment (actual monthly rates) by month, "
            + "weekday/weekend and hour. For comparison only: not a tariff, a bill or a forecast.", { years: marketWindowLabel() });
        document.getElementById("market-window").textContent =
            t("Observed {start} \u2013 {end}: {days} days, {hours} hours (generated {generated}).", {
                start: formatIsoDate(meta.window_start), end: formatIsoDate(meta.window_end), days: formatCount(coverage.days),
                hours: formatCount(coverage.hours), generated: formatGeneratedAt(meta.generated_at),
            });
    }

    function hourLabel(hour) {
        return `${String(hour).padStart(2, "0")}:00`;
    }

    function getMarketControls() {
        return {
            dayType: document.getElementById("market-day-type").value,
            field: document.getElementById("market-display").value,
        };
    }

    function getFilteredSurface(dayType) {
        return (marketDoc().hourly_surface || []).filter(b => b.day_type === dayType);
    }

    // ── Heatmap ───────────────────────────────────────────────

    function renderMarketHeatmap(schema) {
        const container = document.getElementById("heatmap-container");
        const { dayType, field } = getMarketControls();
        const bins = getFilteredSurface(dayType);
        const rolling = schema === "rolling";
        const alberta = schema === "alberta";
        if (rolling) renderHeatmapBasis();

        // Value range for color normalization; bins without observed hours stay grey (rolling files only).
        const values = bins.filter(b => b.hours_count > 0).map(b => b[field]).filter(Number.isFinite);
        if (values.length === 0) {
            container.replaceChildren(marketEl("p", null, t("No data available for this selection.")));
            return;
        }
        const minVal = Math.min(...values);
        const maxVal = Math.max(...values);

        // Build grid: rows = calendar months, cols = hours of day
        const grid = marketEl("div", "heatmap-grid", marketEl("div", "heatmap-corner"));
        for (let h = 0; h < 24; h++) {
            grid.append(marketEl("div", "heatmap-hour-label", alberta ? h + 1 : h));
        }

        const period = rolling || alberta ? "" : marketWindowLabel();
        marketMonths().forEach(entry => {
            grid.append(marketEl("div", "heatmap-month-label", monthLabel(entry)));
            for (let h = 0; h < 24; h++) {
                const bin = bins.find(b => b.month === entry.month && b.hour === h);
                const val = bin && bin.hours_count > 0 ? bin[field] : NaN;
                const where = alberta ? t("{month} HE{hour} (AESO labels)", { month: monthLabel(entry), hour: h + 1 })
                    : t("{month} {hour} EST", { month: monthLabel(entry), hour: hourLabel(h) });
                const cell = marketEl("div", "heatmap-cell");
                if (!Number.isFinite(val)) {
                    cell.style.background = "#e5e7eb";
                    cell.title = t("{where} \u2014 no observations", { where });
                } else {
                    const pct = maxVal > minVal ? (val - minVal) / (maxVal - minVal) : 0.5;
                    const cents = fixed(val * 100, 2);
                    cell.style.background = heatmapColor(pct);
                    cell.title = alberta
                        ? t("{where} \u2014 {cents} \u00a2/kWh, average of {hours} observed hours",
                            { where, cents, hours: formatCount(bin.hours_count) })
                        : rolling
                        ? t("{where} \u2014 {cents} \u00a2/kWh, average of {hours} observed hours: "
                            + "{hoep} legacy HOEP, {oemp} Ontario Price", { where, cents, hours: formatCount(bin.hours_count),
                            hoep: formatCount(bin.hours_hoep), oemp: formatCount(bin.hours_oemp) })
                        : t("{where} \u2014 {cents} \u00a2/kWh ({hours} hours, {period})",
                            { where, cents, hours: bin.hours_count, period });
                }
                grid.append(cell);
            }
        });

        const legend = marketEl("div", "heatmap-legend",
            marketEl("span", null, `${fixed(minVal * 100, 2)}\u00a2`),
            marketEl("div", "heatmap-legend-bar"),
            marketEl("span", null, `${fixed(maxVal * 100, 2)}\u00a2`),
            marketEl("span", "legend-unit", "/kWh"));
        // The coloured cells show their values only on hover, so the grid is one labelled image and the same values
        // follow as a table: the text alternative for keyboard, touch and screen reader users (WCAG 1.1.1, 1.3.1).
        const what = `${selectedText("market-display")}, ${selectedText("market-day-type").toLowerCase()}`;
        grid.setAttribute("role", "img");
        grid.setAttribute("aria-label", t("Heatmap of the average price ({what}) by month and hour. "
            + "The values table below lists every cell.", { what }));
        const previous = container.querySelector(".heatmap-values");
        container.replaceChildren(grid, legend, heatmapValuesTable(bins, field, alberta, what, previous && previous.open));
    }

    function selectedText(id) {
        const select = document.getElementById(id);
        const option = select && select.selectedOptions[0];
        return option ? option.textContent.trim() : "";
    }

    // Rows are the heatmap's months, columns its hours; a bin without observed hours is a dash, never zero.
    function heatmapValuesTable(bins, field, alberta, what, open) {
        const table = marketEl("table", "heatmap-table");
        table.append(marketEl("caption", null, alberta
            ? t("Average price ({what}) in \u00a2/kWh by month and hour ending (HE, AESO labels). A dash means no observed hours.", { what })
            : t("Average price ({what}) in \u00a2/kWh by month and hour beginning (EST). A dash means no observed hours.", { what })));
        const headRow = marketEl("tr", null, marketEl("th", null, t("Month")));
        for (let h = 0; h < 24; h++) headRow.append(marketEl("th", null, alberta ? `HE${h + 1}` : String(h)));
        headRow.querySelectorAll("th").forEach(th => th.setAttribute("scope", "col"));
        const body = marketEl("tbody");
        marketMonths().forEach(entry => {
            const month = marketEl("th", null, monthLabel(entry));
            month.setAttribute("scope", "row");
            const row = marketEl("tr", null, month);
            for (let h = 0; h < 24; h++) {
                const bin = bins.find(b => b.month === entry.month && b.hour === h);
                const val = bin && bin.hours_count > 0 ? bin[field] : NaN;
                row.append(marketEl("td", null, Number.isFinite(val) ? fixed(val * 100, 2) : "\u2013"));
            }
            body.append(row);
        });
        table.append(marketEl("thead", null, headRow), body);
        const details = marketEl("details", "heatmap-values",
            marketEl("summary", null, t("Show the heatmap values as a table")),
            marketEl("div", "heatmap-table-wrap", table));
        details.open = Boolean(open);
        return details;
    }

    function heatmapColor(pct) {
        // Blue (low) -> Yellow (mid) -> Red (high)
        let r, g, b;
        if (pct < 0.5) {
            const f = pct * 2;
            r = Math.round(30 + f * 225);
            g = Math.round(100 + f * 155);
            b = Math.round(200 - f * 160);
        } else {
            const f = (pct - 0.5) * 2;
            r = Math.round(255);
            g = Math.round(255 - f * 200);
            b = Math.round(40 - f * 40);
        }
        return `rgb(${r},${g},${b})`;
    }

    // ── Line Chart ────────────────────────────────────────────

    function resetMarketChart() {
        if (marketChart) {
            marketChart.destroy();
            marketChart = null;
        }
    }

    // Keep the canvas mounted so region switches still work when the chart library fails to load.
    function marketChartCanvas(id, fallback) {
        const canvas = document.getElementById(id);
        if (!canvas) return null;
        const notice = canvas.parentElement.querySelector(".market-chart-notice");
        if (typeof Chart === "undefined") {
            canvas.classList.add("hidden");
            if (!notice) canvas.parentElement.append(marketEl("p", "market-chart-notice", fallback));
            return null;
        }
        canvas.classList.remove("hidden");
        if (notice) notice.remove();
        return canvas;
    }

    function renderMarketChart() {
        resetMarketChart();
        const canvas = marketChartCanvas("market-chart-canvas",
            t("Chart.js failed to load. Heatmap and table are still available above."));
        if (!canvas) return;

        const { dayType, field } = getMarketControls();
        const bins = getFilteredSurface(dayType);

        // 12 datasets, one per calendar month
        const colors = [
            "#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd", "#8c564b",
            "#e377c2", "#7f7f7f", "#bcbd22", "#17becf", "#aec7e8", "#ffbb78",
        ];

        const datasets = marketMonths().map((entry, i) => {
            const monthBins = bins.filter(b => b.month === entry.month).sort((a, b) => a.hour - b.hour);
            return {
                label: monthLabel(entry),
                data: monthBins.map(b => +(b[field] * 100).toFixed(2)),
                borderColor: colors[i],
                backgroundColor: colors[i] + "33",
                borderWidth: 1.5,
                pointRadius: 2,
                tension: 0.3,
            };
        });

        marketChart = new Chart(canvas, {
            type: "line",
            data: {
                labels: Array.from({ length: 24 }, (_, i) => hourLabel(i)),
                datasets: datasets,
            },
            options: {
                locale,
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: dayType === "weekend"
                            ? t("{field}, weekends \u2014 observed legacy-market averages, {years}",
                                { field: MARKET_FIELD_LABELS[field] || field, years: marketWindowLabel() })
                            : t("{field}, weekdays \u2014 observed legacy-market averages, {years}",
                                { field: MARKET_FIELD_LABELS[field] || field, years: marketWindowLabel() }),
                    },
                    legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 11 } } },
                    tooltip: {
                        callbacks: {
                            label: (ctx) => `${ctx.dataset.label}: ${fixed(ctx.parsed.y, 2)} \u00a2/kWh`,
                        },
                    },
                },
                scales: {
                    x: { title: { display: true, text: t("Hour beginning (EST)") } },
                    y: { title: { display: true, text: "\u00a2/kWh" }, beginAtZero: false },
                },
            },
        });
    }

    // ── Summary Table ─────────────────────────────────────────

    function renderMarketTable() {
        const container = document.getElementById("market-table-container");
        const { dayType } = getMarketControls();
        const bins = getFilteredSurface(dayType);

        if (bins.length === 0) {
            container.replaceChildren(marketEl("p", null, t("No data available.")));
            return;
        }

        const cents = value => `${fixed(value * 100, 2)}\u00a2`;
        const body = document.createElement("tbody");

        marketMonths().forEach(entry => {
            const monthBins = bins.filter(b => b.month === entry.month);
            const hours = monthBins.reduce((s, b) => s + b.hours_count, 0);
            if (hours === 0) return;
            const average = key => monthBins.reduce((s, b) => s + b[key] * b.hours_count, 0) / hours;

            let highBin = monthBins[0], lowBin = monthBins[0];
            monthBins.forEach(b => {
                if (b.combined > highBin.combined) highBin = b;
                if (b.combined < lowBin.combined) lowBin = b;
            });

            body.append(marketEl("tr", null,
                marketEl("td", null, monthLabel(entry)),
                marketEl("td", null, cents(average("avg_energy_price"))),
                marketEl("td", null, cents(average("avg_ga_class_b"))),
                marketEl("td", null, marketEl("strong", null, cents(average("combined")))),
                marketEl("td", null, `${hourLabel(highBin.hour)} (${cents(highBin.combined)})`),
                marketEl("td", null, `${hourLabel(lowBin.hour)} (${cents(lowBin.combined)})`)));
        });

        const header = headerRow([t("Month"), t("HOEP (legacy)"), t("Class B GA (actual)"), t("Combined"), t("Highest Hour"),
            t("Lowest Hour")]);
        container.replaceChildren(
            marketEl("p", "section-desc", dayType === "weekend"
                ? t("Observed weekend averages, {years}, in \u00a2/kWh, weighted by observed hours. Hours are hour "
                    + "beginning, EST.", { years: marketWindowLabel() })
                : t("Observed weekday averages, {years}, in \u00a2/kWh, weighted by observed hours. Hours are hour "
                    + "beginning, EST.", { years: marketWindowLabel() })),
            marketEl("table", null, marketEl("thead", null, header), body));
    }

    // ── Methodology ───────────────────────────────────────────

    // Text and nodes side by side, without line breaks (marketLines puts each on its own line).
    function inline(...parts) {
        const fragment = document.createDocumentFragment();
        parts.forEach(part => {
            if (part !== null && part !== undefined && part !== "") fragment.append(part instanceof Node ? part : String(part));
        });
        return fragment;
    }

    // "weekday 18–23" / "weekend 6–10": the observed hours in each heatmap bin of that day type.
    function binRangeText(kind, range) {
        return kind === "weekend" ? t("weekend {min}\u2013{max}", range) : t("weekday {min}\u2013{max}", range);
    }

    function renderMarketMethodology() {
        const container = document.getElementById("methodology-container");
        const meta = marketPricingON.metadata;

        if (!meta) {
            container.replaceChildren(marketEl("p", null, t("Methodology information not available.")));
            return;
        }

        const checks = meta.cross_check || {};
        const coverage = meta.coverage || {};
        const perBin = coverage.hours_per_bin || {};
        const binRange = kind => perBin[kind] ? binRangeText(kind, perBin[kind]) : "";
        const checkLines = [];
        const arithmetic = checks.hoep_monthly_arithmetic;
        if (arithmetic) {
            checkLines.push(t("Monthly legacy HOEP averages match the IESO published arithmetic averages for {months} months "
                + "within {tolerance} $/MWh (largest difference {difference} $/MWh).", { months: arithmetic.months_checked,
                tolerance: arithmetic.tolerance, difference: arithmetic.max_abs_difference }));
        }
        if (checks.hoep_unit) {
            checkLines.push(t("Unit check: the published weighted legacy HOEP averages match the IESO \u00a2/kWh table for "
                + "{months} months within {tolerance} \u00a2/kWh.", { months: checks.hoep_unit.months_checked,
                tolerance: checks.hoep_unit.tolerance }));
        }
        if (checks.ga_class_b_units) {
            checkLines.push(t("Class B GA rates in $/MWh match the IESO \u00a2/kWh workbook for {months} months within "
                + "{tolerance} $/MWh.", { months: checks.ga_class_b_units.months_checked,
                tolerance: checks.ga_class_b_units.tolerance }));
        }
        const gaPrograms = (meta.ga_adjustments || []).filter(a => a && a.description)
            .map(a => marketData(a, "description"));
        const retirement = (meta.hoep_retirement || {}).statement || "";

        container.replaceChildren(...[
            methodologyGrid([
                [t("Market Operator"), marketData(meta, "market_operator")],
                [t("Province"), PROVINCE_NAMES[meta.province] || meta.province || ""],
                [t("Market"), inline(t("Legacy IESO market (before May 1, 2025)."), " ", sourceSpan(retirement))],
                [t("Observation Window"), `${formatIsoDate(meta.window_start)} \u2013 ${formatIsoDate(meta.window_end)}`],
                [t("Coverage"), t("{days} days, {hours} hours; hours per bin: {bins}", { days: formatCount(coverage.days),
                    hours: formatCount(coverage.hours), bins: [binRange("weekday"), binRange("weekend")].filter(Boolean).join(", ") })],
                [t("Generated"), formatGeneratedAt(meta.generated_at)],
                [t("Derivation Method"), sourceSpan((meta.derivation_method || "").replace(/_/g, " "))],
                [t("Energy Price"), marketData(meta, "price_basis")],
                [t("Global Adjustment"), marketLines([marketData(meta, "ga_basis"), ...gaPrograms])],
                [t("Hours"), marketData(meta, "hour_convention")],
                [t("Day Types"), marketData(meta, "day_type_rule")],
                [t("Binning"), t("Month (1\u201312) \u00d7 Day Type (weekday/weekend) \u00d7 Hour (0\u201323) = 576 bins, "
                    + "each averaging every observed hour of {years} and showing its number of observed hours",
                    { years: marketWindowLabel() })],
                checkLines.length ? [t("Cross-checks"), marketLines(checkLines)] : null,
            ]),
            sourcesTitle(),
            marketSourcesList(meta.sources),
            marketNotes(meta),
            marketEl("p", "methodology-summary",
                t("Observed legacy-market averages, {years}, binned by month, weekday/weekend and hour of day. "
                + "Combined = legacy Hourly Ontario Energy Price (HOEP, retired April 30, 2025) + Class B Global Adjustment actual rate. "
                + "For comparison only: not a tariff, a bill or a forecast. Since May 1, 2025, market-billed customers pay the "
                + "Ontario Electricity Market Price (the Ontario Price) plus Global Adjustment.", { years: marketWindowLabel() })),
        ].filter(Boolean));
    }

    function sourcesTitle() {
        const title = marketEl("h4", null, t("Data Sources"));
        title.style.marginTop = "1rem";
        return title;
    }

    function marketSourcesList(sources) {
        const list = marketEl("ul", "methodology-sources");
        (Array.isArray(sources) ? sources : []).forEach(source => {
            if (!source || typeof source !== "object") return;
            const link = marketSourceLink(source.url, source.name);
            if (link.nodeType === 1) markSource(link);
            const item = marketEl("li", null, link.nodeType === 1 ? link : sourceSpan(link.textContent));
            if (typeof source.type === "string" && source.type) {
                item.append(" ", markSource(marketEl("small", null, `(${source.type.replace(/_/g, " ")})`)));
            }
            list.append(item);
        });
        return list;
    }

    // The file's notes (a text, or a list of texts joined): "notes_fr" on French pages when the file has it, else the
    // English notes marked lang="en".
    function marketNotes(meta) {
        const joinedText = notes => (Array.isArray(notes) ? marketTexts(...notes).join(" ")
            : (typeof notes === "string" ? notes : ""));
        const found = dataText({ notes: joinedText(meta.notes), notes_fr: joinedText(meta.notes_fr) }, "notes");
        if (!found.text) return null;
        const paragraph = marketEl("p", "methodology-notes", found.text);
        return found.source ? markSource(paragraph) : paragraph;
    }

    // ── Rolling 60-month window (schema 2) ────────────────────

    function formatMonthKey(key, short) {
        const match = MONTH_KEY.exec(String(key || ""));
        if (!match) return String(key || "");
        return formatMonth(match[1], Number(match[2]), short ? "short" : "long");
    }

    function formatMarketDay(iso) {
        return ISO_DAY.test(String(iso || "")) ? formatDay(iso, "long") : String(iso || "");
    }

    function formatMarketDate(value) {
        return MONTH_KEY.test(String(value || "")) ? formatMonthKey(value) : formatMarketDay(value);
    }

    function dayAfter(iso) {
        const [year, month, day] = iso.split("-").map(Number);
        return new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
    }

    // Cents per kWh with two decimals; a rounded "-0.00" shows as "0.00".
    function centsText(value) {
        const rounded = Number((value * 100).toFixed(2));
        return fixed(Object.is(rounded, -0) ? 0 : rounded, 2);
    }

    function rollingWindowLabel(short) {
        const win = marketDoc().metadata.window;
        return `${formatMonthKey(win.start_month, short)} \u2013 ${formatMonthKey(win.end_month, short)}`;
    }

    function sourceLabel(code) {
        return Object.prototype.hasOwnProperty.call(MARKET_SOURCE_LABELS, code)
            ? MARKET_SOURCE_LABELS[code] : code.replace(/_/g, " ");
    }

    // A monthly source code's full description from the file, as a dataText() result: the "source_codes_fr" text on
    // French pages when the file has one, else the English description (source: true on French pages).
    function sourceDescription(code) {
        const pick = codes => (codes && typeof codes === "object" && typeof codes[code] === "string" ? codes[code] : "");
        return dataText({ text: pick(marketPricingON.metadata.source_codes),
            text_fr: pick(marketPricingON.metadata.source_codes_fr) }, "text");
    }

    function sourceCodes(entry) {
        return [entry.energy_source, entry.ga_source].filter(code => typeof code === "string" && code);
    }

    // Consecutive month keys as runs, e.g. "Sep 2021 – Mar 2025, Jan 2026".
    function monthRuns(keys) {
        const runs = [];
        keys.forEach(key => {
            const last = runs[runs.length - 1];
            if (last && nextMonthKey(last[1]) === key) last[1] = key;
            else runs.push([key, key]);
        });
        return runs.map(([first, last]) => first === last ? formatMonthKey(first, true)
            : `${formatMonthKey(first, true)} \u2013 ${formatMonthKey(last, true)}`).join(", ");
    }

    // Valid {month, reason} entries of a metadata month list; reason is a dataText() result ("reason_fr" on French pages).
    function monthNotes(list) {
        return (Array.isArray(list) ? list : [])
            .filter(item => item && typeof item === "object" && MONTH_KEY.test(String(item.month)))
            .map(item => ({ month: item.month, reason: dataText({ reason: typeof item.reason === "string" ? item.reason : "",
                reason_fr: item.reason_fr }, "reason") }));
    }

    function describeMonthNotes(notes) {
        return notes.map(note => inline(formatMonthKey(note.month), note.reason.text ? " \u2014 " : "",
            dataSpan({ text: note.reason.text.replace(/[.\s]+$/, ""), source: note.reason.source })));
    }

    // Nodes (or texts) joined by a separator, e.g. month notes joined by "; ".
    function joinNodes(items, separator) {
        const fragment = document.createDocumentFragment();
        items.forEach((item, index) => {
            if (index) fragment.append(separator);
            fragment.append(item);
        });
        return fragment;
    }

    // Window months whose hourly legacy HOEP could not be validated (monthly values only).
    function unobservedHoepMonths() {
        const win = marketPricingON.metadata.window;
        return monthNotes(marketPricingON.metadata.unobserved_hoep_months)
            .filter(note => note.month >= win.start_month && note.month <= win.end_month);
    }

    // Months after the window that are not complete yet, with the file's reason.
    function pendingMonths() {
        const end = marketPricingON.metadata.window.end_month;
        return describeMonthNotes(monthNotes(marketPricingON.metadata.incomplete_months).filter(note => note.month > end));
    }

    function rollingAsOf() {
        const asOf = marketPricingON.metadata.as_of;
        return ISO_DAY.test(String(asOf)) ? t(", as of {date}", { date: formatMarketDay(asOf) }) : "";
    }

    function rollingHoursText() {
        let hoep = 0, oemp = 0;
        marketPricingON.hourly_surface.forEach(bin => {
            hoep += bin.hours_hoep;
            oemp += bin.hours_oemp;
        });
        const total = hoep + oemp;
        const percent = numberFormat({ style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 });
        let text = t("Of the {total} observed hours in the heatmap, {hoep} ({hoepShare}) are legacy HOEP hours "
            + "and {oemp} ({oempShare}) are Ontario Price hours.", { total: formatCount(total), hoep: formatCount(hoep),
            hoepShare: percent.format(hoep / total), oemp: formatCount(oemp), oempShare: percent.format(oemp / total) });
        // Only when the file's hour counts agree with its bins.
        const { calendar_hours: calendar, unobserved_hours: missing } = marketPricingON.metadata.coverage || {};
        if (Number.isInteger(missing) && missing > 0 && calendar === total + missing) {
            text += " " + t("The other {missing} of the window's {calendar} hours ({share}) "
                + "have no observed hourly price and are left out.", { missing: formatCount(missing), calendar: formatCount(calendar),
                share: percent.format(missing / calendar) });
        }
        return text;
    }

    function renderRollingWindow() {
        const meta = marketPricingON.metadata;
        const pending = pendingMonths();
        document.getElementById("market-intro").textContent =
            t("Observed Ontario wholesale electricity prices plus the Class B Global Adjustment (GA) for the latest "
            + "{months} complete months: "
            + "the legacy Hourly Ontario Energy Price (HOEP, retired April 30, 2025) up to April 2025, "
            + "then the Ontario Price (Ontario Electricity Market Price) from May 1, 2025. "
            + "Full cost = energy + Class B GA, the market energy cost per kWh of a market-billed Class B customer "
            + "before delivery, regulatory charges, losses and taxes. For comparison only: not a tariff, a bill or a forecast.",
            { months: meta.window.months });
        document.getElementById("market-window").replaceChildren(
            t("Window: {window} ({months} complete months){asOf}; generated {generated}.", { window: rollingWindowLabel(),
                months: meta.window.months, asOf: rollingAsOf(), generated: formatGeneratedAt(meta.generated_at) }),
            ...(pending.length ? [" ", t("Not complete yet:"), " ", joinNodes(pending, "; "), "."] : []));
    }

    function renderRollingHeadline() {
        const months = sortedMonthly();
        const mean = (list, key) => list.reduce((sum, m) => sum + m[key], 0) / list.length;
        const eras = ["hoep", "oemp"].map(era => {
            const list = months.filter(m => m.era === era);
            if (list.length === 0) return null;
            return t("{era} months ({first} \u2013 {last}, {count}): {cents} \u00a2/kWh", { era: ERA_NAMES[era],
                first: formatMonthKey(list[0].month, true), last: formatMonthKey(list[list.length - 1].month, true),
                count: list.length, cents: centsText(mean(list, "total_arithmetic")) });
        }).filter(Boolean);
        document.getElementById("market-headline-body").replaceChildren(
            marketEl("p", "market-headline-figure",
                marketEl("span", "market-headline-value", centsText(mean(months, "total_arithmetic"))),
                marketEl("span", "market-headline-unit", "\u00a2/kWh")),
            marketEl("p", "market-headline-parts",
                t("= energy {energy} \u00a2/kWh + Class B GA {ga} \u00a2/kWh", {
                    energy: centsText(mean(months, "energy_arithmetic")), ga: centsText(mean(months, "ga_class_b")) })),
            marketEl("p", "market-headline-desc",
                t("Simple average of the {count} monthly full costs, {window}: every month counts once "
                + "and each month's energy is the average of all its hours (a flat load). By era: {eras}.",
                { count: months.length, window: rollingWindowLabel(), eras: eras.join("; ") })));
    }

    function renderRollingChart() {
        resetMarketChart();
        const canvas = marketChartCanvas("market-monthly-canvas",
            t("Chart.js failed to load. The Monthly Summary table below has the same values."));
        if (!canvas) return;

        const months = sortedMonthly();
        const alberta = marketDoc().metadata.province === "AB";
        const changeIndex = months.findIndex(m => m.era === "oemp");
        const series = (label, key, color, width) => ({
            label,
            data: months.map(m => +(m[key] * 100).toFixed(2)),
            borderColor: color,
            backgroundColor: color + "33",
            borderWidth: width,
            pointRadius: 1.5,
            tension: 0,
        });

        marketChart = new Chart(canvas, {
            type: "line",
            data: {
                labels: months.map(m => formatMonthKey(m.month, true)),
                datasets: alberta ? [series(t("Alberta pool energy"), "energy_arithmetic", "#1f77b4", 2.5)] : [
                    series(t("Energy (legacy HOEP, then Ontario Price)"), "energy_arithmetic", "#1f77b4", 1.5),
                    series(t("Class B GA (actual)"), "ga_class_b", "#2ca02c", 1.5),
                    series(t("Total (energy + Class B GA)"), "total_arithmetic", "#d62728", 2.5),
                ],
            },
            options: {
                locale,
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: "index", intersect: false },
                plugins: {
                    title: { display: true, text: t("Monthly averages, {window}", { window: rollingWindowLabel(true) }) },
                    legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 11 } } },
                    tooltip: {
                        callbacks: {
                            title: items => {
                                const month = items.length ? months[items[0].dataIndex] : null;
                                if (!month) return "";
                                return alberta ? t("{month} (AESO pool)", { month: formatMonthKey(month.month) })
                                    : t("{month} ({era} era)", { month: formatMonthKey(month.month), era: ERA_NAMES[month.era] });
                            },
                            label: ctx => `${ctx.dataset.label}: ${fixed(ctx.parsed.y, 2)} \u00a2/kWh`,
                        },
                    },
                },
                scales: {
                    x: {
                        title: { display: true, text: t("Month (years at January)") },
                        ticks: {
                            autoSkip: false,
                            maxRotation: 0,
                            // An empty label (not null) keeps the grid line that marks the market change.
                            callback: (value, index) => months[index] && months[index].month.endsWith("-01")
                                ? months[index].month.slice(0, 4) : "",
                        },
                        grid: {
                            color: ctx => ctx.index === changeIndex ? "#111827" : "rgba(0, 0, 0, 0.06)",
                            lineWidth: ctx => ctx.index === changeIndex ? 2.5 : 1,
                        },
                    },
                    y: { title: { display: true, text: "\u00a2/kWh" } },
                },
            },
        });
    }

    function renderRollingTable() {
        const changeMonth = ONTARIO_PRICE_START.slice(0, 7);
        const number = value => marketEl("td", "market-num", centsText(value));
        const sources = entry => {
            const cell = marketEl("td", "market-source");
            sourceCodes(entry).forEach((code, i) => {
                const label = marketEl("span", null, sourceLabel(code));
                const description = sourceDescription(code).text;
                if (description) label.title = description;
                if (i > 0) cell.append("; ");
                cell.append(label);
            });
            return cell;
        };
        const body = document.createElement("tbody");
        sortedMonthly().reverse().forEach(m => {
            const month = marketEl("th", null, formatMonthKey(m.month, true));
            month.scope = "row";
            body.append(marketEl("tr", m.month === changeMonth ? "market-row-change" : null,
                month,
                marketEl("td", null, ERA_NAMES[m.era]),
                number(m.energy_arithmetic),
                number(m.ga_class_b),
                marketEl("td", "market-num", marketEl("strong", null, centsText(m.total_arithmetic))),
                sources(m)));
        });
        const energy = t("Energy"), ga = t("Class B GA"), total = t("Total");
        const header = headerRow([t("Month"), t("Era"), energy, ga, total, t("Sources")], [energy, ga, total]);
        document.getElementById("market-table-container").replaceChildren(marketEl("table", "market-monthly-table",
            marketEl("caption", null, t("Monthly averages in \u00a2/kWh, newest first ({count} months). "
                + "Energy is the average of every hour of the month: the legacy HOEP up to April 2025, then the Ontario Price. "
                + "Total = energy + Class B GA. Sources: energy source; Class B GA source (described under Methodology & Sources).",
                { count: body.rows.length })),
            marketEl("thead", null, header),
            body));
    }

    function renderHeatmapBasis() {
        const meta = marketPricingON.metadata;
        const gap = meta.gap;
        const parts = [t("Observed hours only: each cell averages the hourly prices actually observed in the window, legacy HOEP "
            + "hours (the HOEP retired on April 30, 2025) and archived Ontario Price hours from {date}.",
            { date: formatMarketDay(dayAfter(gap.to)) })];
        if (meta.window.start_month <= gap.to.slice(0, 7)) {
            parts.push(t("The IESO no longer publishes the hourly Ontario Price for {from} \u2013 {to}, so those hours are "
                + "left out of the heatmap and never filled in; the monthly chart and table still cover every month.",
                { from: formatMarketDay(gap.from), to: formatMarketDay(gap.to) }));
        }
        const unobserved = unobservedHoepMonths().map(note => formatMonthKey(note.month));
        if (unobserved.length) {
            parts.push(t("The hourly legacy HOEP of {months} is not used either, because it has no validated "
                + "hourly values; the monthly chart and table still include it.", { months: unobserved.join(", ") }));
        }
        parts.push(rollingHoursText());
        document.getElementById("market-heatmap-basis").textContent = parts.join(" ");
    }

    // Each cross-check of the file: its name as stored (source text), its wording ("description" and "basis", in French
    // when the file gives "<key>_fr"), then our own counts.
    function describeMarketChecks(checks) {
        if (!checks || typeof checks !== "object") return [];
        return Object.entries(checks).map(([key, check]) => {
            const label = key.replace(/_/g, " ");
            if (typeof check === "string") return inline(sourceSpan(`${label}: ${check}`));
            if (!check || typeof check !== "object") return null;
            const unit = typeof check.unit === "string" ? ` ${check.unit}` : "";
            // Our own numbers follow the page language ("0,01" in French); English keeps every published decimal.
            const amount = value => `${numberFormat({ maximumFractionDigits: 20 }).format(value)}${unit}`;
            const parts = ["description", "basis"].filter(name => typeof check[name] === "string" && check[name])
                .map(name => marketData(check, name));
            if (Number.isFinite(check.months_checked)) {
                parts.push(tp("{n} month checked", "{n} months checked", check.months_checked));
            }
            if (Number.isFinite(check.tolerance)) parts.push(t("tolerance {value}", { value: amount(check.tolerance) }));
            if (Number.isFinite(check.max_abs_difference)) {
                parts.push(t("largest difference {value}", { value: amount(check.max_abs_difference) }));
            }
            return parts.length
                ? inline(...templateParts(t("{label}: {value}"), { label: sourceSpan(label), value: joinNodes(parts, "; ") }))
                : null;
        }).filter(Boolean);
    }

    // The file's revision records, field by field as stored.
    function describeRevisions(revisions) {
        if (!Array.isArray(revisions)) return null;
        if (revisions.length === 0) return t("None recorded.");
        return marketLines(revisions.map(revision => {
            if (!revision || typeof revision !== "object") return sourceSpan(String(revision));
            return sourceSpan(Object.entries(revision).filter(([, value]) => value !== null && typeof value !== "object")
                .map(([key, value]) => `${key.replace(/_/g, " ")}: ${value}`).join("; "));
        }));
    }

    // An era's name: the file's own (a French one when it has one), else ours.
    function eraName(era) {
        const name = dataText(era, "name");
        if (name.text && !name.source) return name.text;
        return ERA_NAMES[era.id] || (name.text ? sourceSpan(name.text) : String(era.id || ""));
    }

    function renderRollingMethodology() {
        const meta = marketPricingON.metadata;
        const win = meta.window;
        const gap = meta.gap;
        const retirement = meta.hoep_retirement && typeof meta.hoep_retirement === "object" ? meta.hoep_retirement : {};
        const eras = (Array.isArray(meta.eras) ? meta.eras : []).filter(era => era && typeof era === "object")
            .map(era => inline(...templateParts(t("{label}: {value}"), { label: eraName(era),
                value: `${formatMarketDate(era.from)} \u2013 ${era.to ? formatMarketDate(era.to) : t("present")}` })));
        const checks = describeMarketChecks(meta.cross_check);
        const revisions = describeRevisions(meta.revisions);
        const coverage = meta.coverage && typeof meta.coverage === "object" ? meta.coverage : {};
        const ranged = item => item && Number.isFinite(item.min) && Number.isFinite(item.max);
        const perBin = coverage.hours_per_bin && typeof coverage.hours_per_bin === "object" ? coverage.hours_per_bin : {};
        const binText = ["weekday", "weekend"].filter(kind => ranged(perBin[kind])).map(kind => binRangeText(kind, perBin[kind]));
        const oempRange = ranged(coverage.hours_oemp_per_bin)
            ? `${coverage.hours_oemp_per_bin.min}\u2013${coverage.hours_oemp_per_bin.max}` : "";
        const coverageText = marketTexts(
            Number.isFinite(coverage.days) && Number.isFinite(coverage.calendar_hours)
                ? t("{days} days, {hours} hours.", { days: formatCount(coverage.days), hours: formatCount(coverage.calendar_hours) })
                : "",
            !binText.length ? "" : oempRange
                ? t("Observed hours per heatmap bin: {bins}; Ontario Price hours per bin: {range}.",
                    { bins: binText.join(", "), range: oempRange })
                : t("Observed hours per heatmap bin: {bins}.", { bins: binText.join(", ") })).join(" ");
        const gaNotes = (Array.isArray(meta.ga_adjustments) ? meta.ga_adjustments : [])
            .filter(item => item && typeof item === "object" && typeof item.description === "string" && item.description)
            .map(item => marketData(item, "description"));
        const sourceLines = [];
        ["energy_source", "ga_source"].forEach(field => {
            const byCode = new Map();
            sortedMonthly().forEach(entry => {
                const code = entry[field];
                if (typeof code !== "string" || !code) return;
                if (!byCode.has(code)) byCode.set(code, []);
                byCode.get(code).push(entry.month);
            });
            byCode.forEach((months, code) => {
                const description = sourceDescription(code);
                const line = tp("{label} ({n} month: {months})", "{label} ({n} months: {months})", months.length,
                    { label: sourceLabel(code), months: monthRuns(months) });
                sourceLines.push(description.text
                    ? inline(...templateParts(t("{label}: {value}"), { label: line, value: dataSpan(description) })) : line);
            });
        });
        const unobserved = describeMonthNotes(unobservedHoepMonths())
            .map(note => inline(t("Hourly legacy HOEP not used:"), " ", note, "."));
        const pending = pendingMonths().map(note => inline(t("Not complete yet:"), " ", note, "."));
        const market = marketLines([t("Legacy Hourly Ontario Energy Price (HOEP) up to April 30, 2025, when it retired; "
            + "since May 1, 2025 the Ontario Price (Ontario Electricity Market Price = Day-Ahead Ontario Zonal Price "
            + "+ Load Forecast Deviation Adjustment)."), ...eras, ...[marketData(retirement, "statement")].filter(Boolean)]);
        if (/^https?:\/\//i.test(String(retirement.source_url || ""))) {
            market.append(" ", marketSourceLink(retirement.source_url, t("IESO notice")));
        }

        document.getElementById("methodology-container").replaceChildren(...[
            methodologyGrid([
                [t("Market Operator"), marketData(meta, "market_operator")],
                [t("Province"), PROVINCE_NAMES[meta.province] || meta.province || ""],
                [t("Market"), market],
                [t("Window"), marketLines([t("{window} ({months} months){asOf}",
                    { window: rollingWindowLabel(), months: win.months, asOf: rollingAsOf() }),
                    ...[marketData(win, "complete_rule")].filter(Boolean), ...pending])],
                coverageText ? [t("Coverage"), coverageText] : null,
                [t("Generated"), formatGeneratedAt(meta.generated_at)],
                [t("Derivation Method"), sourceSpan(String(meta.derivation_method).replace(/_/g, " "))],
                [t("Energy Price"), marketData(meta, "price_basis")],
                [t("Global Adjustment"), marketLines([...[marketData(meta, "ga_basis")].filter(Boolean), ...gaNotes,
                    t("Class B customers pay the actual monthly Class B rate per kWh, which is used here. Class A customers "
                    + "pay the Global Adjustment by their peak demand factor instead; that is not modelled.")])],
                sourceLines.length ? [t("Monthly Sources"), marketLines(sourceLines)] : null,
                [t("Heatmap"), marketLines([...[marketData(meta, "heatmap_basis")].filter(Boolean), ...unobserved,
                    rollingHoursText()])],
                [t("Gap"), inline(t("{from} \u2013 {to}: the hourly Ontario Price is no longer published, so these hours are "
                    + "never filled in; monthly values exist for every month.",
                    { from: formatMarketDay(gap.from), to: formatMarketDay(gap.to) }),
                    typeof gap.reason === "string" && gap.reason ? " " : "", marketData(gap, "reason"))],
                [t("Hours"), marketData(meta, "hour_convention")],
                [t("Day Types"), marketData(meta, "day_type_rule")],
                checks.length ? [t("Cross-checks"), marketLines(checks)] : null,
                revisions ? [t("Revisions"), revisions] : null,
            ]),
            sourcesTitle(),
            marketSourcesList(meta.sources),
            marketNotes(meta),
            marketEl("p", "methodology-summary",
                t("Rolling window of the latest {months} complete months ({window}). "
                + "Full cost = energy + Class B Global Adjustment: the legacy Hourly Ontario Energy Price (HOEP, retired "
                + "April 30, 2025) up to April 2025, then the Ontario Price from May 1, 2025, plus the actual Class B rate "
                + "of the same month. Class A customers pay the Global Adjustment by their peak demand factor instead. "
                + "For comparison only: not a tariff, a bill or a forecast.", { months: win.months, window: rollingWindowLabel() })),
        ].filter(Boolean));
    }

    // ── Helpers ───────────────────────────────────────────────

    function escapeHtml(text) {
        if (!text) return "";
        const div = document.createElement("div");
        div.appendChild(document.createTextNode(text));
        return div.innerHTML;
    }

    function capitalize(str) {
        if (!str) return "";
        return str.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
    }

    // "$" prefixes the amount only for dollar units ("$/kWh" -> "$0.0500/kWh"); other units follow the number.
    // exact = true keeps the published precision (detail view), with at least two decimals for dollar amounts.
    function formatCharge(comp, exact) {
        if (comp.charge_value == null) {
            if (comp.market_reference) return t("Variable");
            return "\u2014";
        }
        const val = Number(comp.charge_value);
        const unit = String(comp.charge_unit || "").trim();
        if (unit.startsWith("$")) {
            const magnitude = Math.abs(val);
            const text = String(magnitude);
            const decimals = (text.split(".")[1] || "").length;
            const amount = !exact ? magnitude.toFixed(magnitude < 1 ? 4 : 2)
                : /e/i.test(text) ? magnitude.toFixed(8) : (decimals < 2 ? magnitude.toFixed(2) : text);
            return `${val < 0 ? "-" : ""}$${amount}${unit.slice(1)}`;
        }
        const number = exact ? String(val) : String(Number(val.toFixed(4)));
        if (!unit) return number;
        return unit.startsWith("%") ? `${number}${unit}` : `${number} ${unit}`;
    }

    // A charge as published inside an HTML string: the stored value with its unit is source text; a market-linked
    // charge without a value says "Variable" in the page language.
    function chargeHtml(comp, exact) {
        const text = formatCharge(comp, exact);
        return comp.charge_value == null ? escapeHtml(text) : sourceHtml(text);
    }

    // The qualifiers of a charge for the details and Compare: our labels in the page language, stored wording (periods,
    // hours, seasons, market references) as source text.
    function formatDetailsHtml(comp) {
        const parts = [];
        if (comp.tier_number) parts.push(escapeHtml(t("Tier {n}", { n: comp.tier_number })));
        if (comp.tier_threshold) {
            parts.push(fillHtml(t("threshold: {value}"), { value: sourceHtml(`${comp.tier_threshold} ${comp.tier_unit || ""}`) }));
        }
        if (comp.tou_period) parts.push(sourceHtml(comp.tou_period));
        if (comp.tou_hours) parts.push(sourceHtml(comp.tou_hours));
        if (comp.season) parts.push(sourceHtml(comp.season));
        if (comp.demand_threshold_kw) parts.push(escapeHtml(`>${comp.demand_threshold_kw} kW`));
        if (comp.market_reference) parts.push(sourceHtml(comp.market_reference));
        const period = componentPeriod(comp);
        if (period) parts.push(escapeHtml(period));
        return parts.join(" | ");
    }

    // Owner decision 34 (2026-11-23): a component with an end date shows its period, and an "Ended" tag once that
    // date has passed by the visitor's own date (the end date is the last day the price applies). Nothing is hidden:
    // an ended price stays visible until a newer one is stored.
    function isoParts(value) {
        const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ""));
        return match ? { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) } : null;
    }

    function partsIso(parts) {
        return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
    }

    function shortDate(parts, withYear) {
        return formatDay(partsIso(parts), "short", withYear);
    }

    // "Nov 1-30, 2026", "Nov 1 - Dec 15, 2026" or "until Dec 31, 2026"; bare leaves out "until".
    function componentPeriod(comp, bare) {
        const end = isoParts(comp.end_date);
        if (!end) return "";
        const start = isoParts(comp.effective_date);
        if (!start) return bare ? shortDate(end, true) : t("until {date}", { date: shortDate(end, true) });
        if (start.year === end.year && start.month === end.month) {
            return t("{month} {start}-{end}, {year}", { month: monthName(start.month), start: dayNumber(start.day),
                end: end.day, year: end.year });
        }
        return `${shortDate(start, start.year !== end.year)} - ${shortDate(end, true)}`;
    }

    function localToday() {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    }

    function componentEnded(comp) {
        return Boolean(isoParts(comp.end_date)) && String(comp.end_date).slice(0, 10) < localToday();
    }

    function endedBadge(comp) {
        if (!componentEnded(comp)) return "";
        return ` <span class="ended-badge" title="${escapeHtml(t("This price applied until {date}; a newer price has not been "
            + "stored yet", { date: componentPeriod(comp, true) }))}">${escapeHtml(t("Ended"))}</span>`;
    }

    function truncateUrl(url) {
        try {
            const u = new URL(url);
            const host = u.hostname.replace(/^www\./, "");
            const path = u.pathname.length > 30 ? u.pathname.substring(0, 28) + "\u2026" : u.pathname;
            return host + (path && path !== "/" ? path : "");
        } catch {
            return url;
        }
    }

    // ── Event listeners ───────────────────────────────────────

    // Clear filters button
    document.getElementById("btn-clear-filters").addEventListener("click", clearAllFilters);

    // Modal
    document.getElementById("modal-close").addEventListener("click", () => hideModal());
    document.getElementById("modal-overlay").addEventListener("click", (e) => {
        if (e.target === e.currentTarget) hideModal();
    });
    document.querySelector("#modal-overlay .modal").addEventListener("keydown", trapModalFocus);
    document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        // The manual-copy dialog sits above the details window: Escape closes only the dialog first. An open filter
        // list closes before anything else on the page.
        if (copyDialogOpen()) hideCopyDialog();
        else if (!closeOpenDropdown()) hideModal();
    });

    // Navigation tabs
    document.querySelectorAll(".nav-tab").forEach(btn => {
        btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    // The skip link moves focus without changing the address, which keeps a Rate History chart's #rate-history/...
    // address (the plain anchor still works without scripts).
    document.querySelector(".skip-link").addEventListener("click", (event) => {
        event.preventDefault();
        document.getElementById("main-content").focus();
    });

    // Market pricing controls
    document.getElementById("market-day-type").addEventListener("change", renderMarketPricing);
    document.getElementById("market-region").addEventListener("change", () => {
        marketRenderedFor = null;
        document.getElementById("market-display").value =
            document.getElementById("market-region").value === "alberta" ? "avg_energy_price" : "combined";
        renderMarketPricing();
    });
    document.getElementById("market-display").addEventListener("change", renderMarketPricing);

    // The Rate History view (site/js/rate-history.js) reads every stored version and switches views through this API.
    window.CanadaUtilitySite = Object.freeze({ rates: () => rawRatesPromise, switchView });

    // Footer links come from js/site-config.js, which Deploy Site writes for the repository it publishes (fork
    // portability, 2026-12-08). Without a setting the repository link stays hidden and the licence name stays
    // plain text: the site never points at a repository it cannot confirm.
    function applySiteConfig() {
        const config = window.CUC_SITE_CONFIG || {};
        const https = url => (typeof url === "string" && /^https:\/\/[^\s"<>]+$/i.test(url) ? url : null);
        const repository = https(config.repositoryUrl);
        const repositoryLink = document.getElementById("repository-link");
        if (repositoryLink && repository) {
            repositoryLink.href = repository;
            repositoryLink.hidden = false;
        }
        const licence = https(config.licenceUrl);
        const licenceLink = document.getElementById("licence-link");
        if (licenceLink && licence) licenceLink.href = licence;
        applyBranding(config, https);
    }

    // Branding and contact slots (brief section 11, 2026-12-09): empty until the deployment settings supply an
    // approved organization name, link, logo or contact address. Government wordmarks need permission, so nothing is
    // shown in their place. Texts come as { en, fr }; a text missing in the page language shows the other one,
    // marked with its language.
    function applyBranding(config, https) {
        const pick = value => {
            if (!value || typeof value !== "object") return { text: "", lang: null };
            const own = typeof value[lang] === "string" ? value[lang].trim() : "";
            if (own) return { text: own, lang: null };
            const other = lang === "fr" ? "en" : "fr";
            const fallback = typeof value[other] === "string" ? value[other].trim() : "";
            return { text: fallback, lang: fallback ? other : null };
        };
        const labelled = (node, value) => {
            node.textContent = value.text;
            if (value.lang) node.lang = value.lang;
            return node;
        };
        // A logo is an https address or an image path inside the site, never a script or another scheme.
        const image = src => (typeof src === "string" && (https(src)
            || /^(?!.*\.\.)[A-Za-z0-9][\w./-]*\.(?:svg|png|webp|jpe?g)$/i.test(src)) ? src : null);

        // Up to two organizations side by side (owner decision 196, 2026-12-11: LEEP and CanmetENERGY-Ottawa), each
        // linked to its page in the page language; an older single "organization" setting still works.
        const organizations = (Array.isArray(config.organizations) ? config.organizations : [config.organization])
            .filter(entry => entry && typeof entry === "object").slice(0, 2);
        const signature = organization => {
            const name = pick(organization.name);
            const logo = organization.logo && typeof organization.logo === "object" ? organization.logo : {};
            const alt = pick(logo.alt);
            const src = image(logo.src);
            const parts = [];
            // A logo needs its own text alternative, unless the organization's name is written beside it.
            if (src && (alt.text || name.text)) {
                const img = document.createElement("img");
                img.className = "site-brand-logo";
                img.src = src;
                img.alt = alt.text;
                if (alt.lang) img.lang = alt.lang;
                parts.push(img);
            }
            if (name.text) parts.push(labelled(Object.assign(document.createElement("span"), { className: "site-brand-name" }), name));
            if (!parts.length) return null;
            const target = typeof organization.url === "string" ? { text: organization.url, lang: null } : pick(organization.url);
            const url = https(target.text);
            const item = document.createElement(url ? "a" : "span");
            item.className = "site-brand-item";
            if (url) {
                item.href = url;
                if (target.lang) item.hreflang = target.lang;
            }
            item.append(...parts);
            return item;
        };
        const brand = document.getElementById("site-brand");
        const items = organizations.map(signature).filter(Boolean);
        if (brand && items.length) {
            brand.replaceChildren(...items);
            brand.hidden = false;
        }

        const contact = config.contact && typeof config.contact === "object" ? config.contact : null;
        const contactLink = document.getElementById("contact-link");
        const address = contact && typeof contact.url === "string"
            && /^(?:https:\/\/|mailto:)[^\s"<>]+$/i.test(contact.url) ? contact.url : null;
        if (contactLink && address) {
            const label = pick(contact.label);
            labelled(contactLink, label.text ? label : { text: t("Contact us"), lang: null });
            contactLink.href = address;
            contactLink.hidden = false;
        }
    }

    // ── Initialize ────────────────────────────────────────────
    applySiteConfig();
    loadData();
})();
