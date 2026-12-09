/**
 * Page language and interface translation (English/French; project completion brief section 11, 2026-12-09).
 *
 * The language comes from the address: "?lang=fr" shows French, anything else English (one static page, no
 * stored preference). English text stays in the code and is its own lookup key: t("Rate Browser") returns the
 * French entry of the dictionaries in js/i18n/ on a French page and the key itself in English. A key without a
 * French entry falls back to English and is listed by CUC_I18N.missing(); tests/test_site_i18n.py fails on it.
 *
 * Source evidence never goes through t(): tariff, charge and utility names, units, stored values, dates,
 * eligibility wording and quoted source text stay as published. On a French page such English text is marked
 * lang="en" (markSource, sourceAttr) so screen readers pronounce it correctly (WCAG 3.1.2).
 *
 * Static text in index.html is marked data-i18n (its own text is the key), data-i18n-html (its inner HTML is
 * the key and the dictionary holds the French HTML; maintainer-written content only, never data) and
 * data-i18n-attr ("aria-label placeholder ..."); js/i18n-apply.js translates them once every dictionary is
 * loaded, before the view scripts run.
 */
(function () {
    "use strict";

    const query = new URLSearchParams(window.location.search);
    const lang = (query.get("lang") || "").toLowerCase() === "fr" ? "fr" : "en";
    const locale = lang === "fr" ? "fr-CA" : "en-CA";
    // Tests only (tests/test_site_i18n.py sets it before the page loads): every translated text is wrapped in
    // markers, so any visible interface text without them bypassed t().
    const pseudo = window.CUC_I18N_PSEUDO === true;
    const french = Object.create(null);
    const missing = new Set();
    const conflicts = [];
    document.documentElement.lang = lang;

    function normalize(text) {
        return String(text == null ? "" : text).replace(/\s+/g, " ").trim();
    }

    function fill(text, params) {
        if (!params) return text;
        return text.replace(/\{(\w+)\}/g, (match, name) =>
            (Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match));
    }

    function lookup(english) {
        if (pseudo) return "\u27e6" + english + "\u27e7";
        if (lang !== "fr") return english;
        const found = french[english];
        if (typeof found === "string") return found;
        missing.add(english);
        return english;
    }

    /** The interface text for an English key, with {name} placeholders filled from params. */
    function t(english, params) {
        return fill(lookup(english), params);
    }

    const pluralRules = new Intl.PluralRules(locale);
    const formats = new Map();

    function numberFormat(options) {
        const key = JSON.stringify(options || {});
        if (!formats.has(key)) formats.set(key, new Intl.NumberFormat(locale, options || {}));
        return formats.get(key);
    }

    /**
     * Singular or plural form by the page language's rules (French uses the singular for 0 and 1): tp("{n} month",
     * "{n} months", count). {n} is the count formatted for the page language unless params give their own.
     */
    function tp(one, other, count, params) {
        const form = pluralRules.select(Number(count)) === "one" ? one : other;
        return t(form, Object.assign({ n: numberFormat().format(count) }, params));
    }

    /** Adds French entries; the same key with a different text in two dictionaries is reported by tests. */
    function addFrench(entries) {
        Object.keys(entries).forEach(key => {
            const value = frenchSpacing(entries[key]);
            if (key in french && french[key] !== value) conflicts.push(key);
            french[key] = value;
        });
    }

    // French spacing (Translation Bureau, "Le guide du rédacteur"): the dictionaries are typed with ordinary spaces
    // and a line never breaks before : ; ! ? » % $, after «, inside a number ("1 000") or after a number or a
    // count placeholder ("30 avril", "{n} mois").
    function frenchSpacing(text) {
        return String(text)
            .replace(/ (?=[:;!?»%$])/g, "\u00a0")
            .replace(/« /g, "«\u00a0")
            .replace(/([\d}]) (?=[\d\p{L}¢$%])/gu, "$1\u00a0");
    }

    /**
     * Interface text that a pipeline file supplies (a model's method, an exclusion reason): its French version is the
     * sibling field "<key>_fr" when the pipeline wrote one (pipeline/french.py), given the same French spacing as the
     * dictionaries. Without it the English text is shown and source is true, so the caller marks it lang="en"
     * (markSource). Source evidence (names, quoted wording) never has a French field.
     */
    function dataText(record, key) {
        const english = record && record[key] != null ? String(record[key]) : "";
        const translated = lang === "fr" && record ? record[key + "_fr"] : null;
        if (typeof translated === "string" && translated.trim()) {
            const text = frenchSpacing(translated);
            // In the test-only pseudo language a translated data text is marked like a dictionary text.
            return { text: pseudo ? "\u27e6" + text + "\u27e7" : text, source: false };
        }
        return { text: english, source: lang !== "en" && english !== "" };
    }

    function dateFormat(options) {
        return new Intl.DateTimeFormat(locale, options || {});
    }

    // Fixed month names (not the browser's), so English dates stay exactly as before ("Jan 5, 2026") and French
    // ones follow the Translation Bureau ("5 janv. 2026", "1er janvier 2026").
    const MONTH_NAMES = {
        en: {
            short: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
            long: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October",
                "November", "December"],
        },
        fr: {
            short: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juill.", "août", "sept.", "oct.", "nov.", "déc."],
            long: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre",
                "novembre", "décembre"],
        },
    };

    /** The name of month 1-12 in the page language; style "short" (default) or "long". */
    function monthName(month, style) {
        const names = MONTH_NAMES[lang][style === "long" ? "long" : "short"];
        return names[Number(month) - 1] || "";
    }

    /** "Jan 2026" / "janv. 2026" (style "long": "January 2026" / "janvier 2026"). */
    function formatMonth(year, month, style) {
        return `${monthName(month, style)} ${year}`;
    }

    /**
     * An ISO date "YYYY-MM-DD" as "Jan 5, 2026" / "5 janv. 2026" (style "long": "January 5, 2026" / "5 janvier 2026");
     * withYear false leaves the year out ("Jan 5" / "5 janv.").
     */
    function formatDay(iso, style, withYear) {
        const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
        if (!match || !monthName(Number(match[2]))) return String(iso || "");
        const day = dayNumber(Number(match[3]));
        const year = withYear === false ? "" : match[1];
        if (lang === "fr") return `${day}\u00a0${monthName(match[2], style)}${year ? ` ${year}` : ""}`;
        return `${monthName(match[2], style)} ${day}${year ? `, ${year}` : ""}`;
    }

    /** A day of the month as written in a date: "1er" for the first in French, otherwise the number. */
    function dayNumber(day) {
        return lang === "fr" && Number(day) === 1 ? "1er" : String(day);
    }

    function collator(options) {
        return new Intl.Collator(locale, options || {});
    }

    // English source text shown on a French page keeps its own language (WCAG 3.1.2). The attribute, not the HTML
    // lang property, so SVG text is marked too.
    function markSource(node) {
        if (lang !== "en" && node && node.nodeType === 1) node.setAttribute("lang", "en");
        return node;
    }

    const sourceAttr = lang === "en" ? "" : ' lang="en"';

    function applyStatic(root) {
        const scope = root || document;
        scope.querySelectorAll("[data-i18n]").forEach(node => {
            node.textContent = t(node.getAttribute("data-i18n") || normalize(node.textContent));
        });
        if (lang !== "en" || pseudo) {
            // Maintainer-written index.html content and its dictionary entries only: never data or user input.
            scope.querySelectorAll("[data-i18n-html]").forEach(node => {
                node.innerHTML = lookup(normalize(node.innerHTML));
            });
        }
        scope.querySelectorAll("[data-i18n-attr]").forEach(node => {
            node.getAttribute("data-i18n-attr").split(/\s+/).filter(Boolean).forEach(name => {
                const value = node.getAttribute(name);
                if (value) node.setAttribute(name, t(normalize(value)));
            });
        });
        if (scope === document) {
            document.title = t(normalize(document.title));
            updateLanguageLink();
        }
    }

    // The other language's address: same view and chart (the hash), every other query parameter kept.
    function otherLanguageUrl() {
        const url = new URL(window.location.href);
        if (lang === "fr") url.searchParams.delete("lang");
        else url.searchParams.set("lang", "fr");
        return url.pathname + url.search + url.hash;
    }

    // GCWeb pattern: the link names the other language in that language. It stays hidden (index.html) until every
    // view is translated and its placement is confirmed (brief section 11: navigation changes need approval).
    let linkWatched = false;
    function updateLanguageLink() {
        const link = document.getElementById("lang-toggle");
        if (!link) return;
        if (!linkWatched) {
            linkWatched = true;
            // Rate History rewrites the address with history.replaceState, which fires no event: the address is
            // refreshed whenever the link is about to be used (a click navigates to the href set by its handlers).
            ["focus", "mouseenter", "contextmenu", "click"].forEach(type => link.addEventListener(type, updateLanguageLink));
        }
        const other = lang === "fr" ? "en" : "fr";
        link.textContent = other === "fr" ? "Français" : "English";
        link.lang = other;
        link.hreflang = other;
        link.href = otherLanguageUrl();
    }

    window.addEventListener("hashchange", updateLanguageLink);
    window.addEventListener("popstate", updateLanguageLink);

    window.CUC_I18N = Object.freeze({
        lang,
        locale,
        t,
        tp,
        addFrench,
        applyStatic,
        normalize,
        numberFormat,
        dateFormat,
        monthName,
        formatMonth,
        formatDay,
        dayNumber,
        collator,
        markSource,
        sourceAttr,
        otherLanguageUrl,
        missing: () => [...missing],
        conflicts: () => [...conflicts],
        frenchKeys: () => Object.keys(french),
        dataText,
    });
})();
