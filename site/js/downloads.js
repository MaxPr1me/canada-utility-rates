// Downloads tab (owner decision 176, 2026-12-11): the newest published download package, read from
// data/downloads.json, which Deploy Site writes when it publishes the site (scripts/describe_downloads.py). The file
// is read once, the first time the tab opens. Everything is built with DOM methods, and only https addresses from the
// file become links. Without the file (a local copy, or no package published yet) the tab says where the packages
// are listed instead.
(function () {
    "use strict";

    const I18N = window.CUC_I18N;
    const t = I18N.t;
    const tp = I18N.tp;
    const DATA_URL = "data/downloads.json";
    const HTTPS = /^https:\/\/[^\s"<>]+$/;
    // Unit labels written out here so the completeness test finds every key.
    const UNITS = [[1e9, value => t("{value} GB", { value })], [1e6, value => t("{value} MB", { value })],
        [1e3, value => t("{value} kB", { value })]];
    let loading = null;

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    function safeUrl(value) {
        return typeof value === "string" && HTTPS.test(value) ? value : null;
    }

    function link(url, text) {
        const anchor = el("a", null, text);
        anchor.href = url;
        return anchor;
    }

    function count(value) {
        return Number.isFinite(value) ? I18N.numberFormat().format(value) : "\u2014";
    }

    function size(bytes) {
        if (!Number.isFinite(bytes)) return "\u2014";
        const found = UNITS.find(([factor]) => bytes >= factor);
        if (!found) return tp("{n} byte", "{n} bytes", bytes);
        const value = I18N.numberFormat({ maximumFractionDigits: 1 }).format(bytes / found[0]);
        return found[1](value);
    }

    // The repository's release list from the deployment settings, when downloads.json cannot say.
    function releasesFallback() {
        const config = window.CUC_SITE_CONFIG || {};
        const base = safeUrl(config.repositoryUrl);
        return base ? `${base}/releases?q=data-exports&expanded=true` : null;
    }

    function notice(container, doc) {
        const box = el("div", "downloads-notice");
        box.setAttribute("role", "note");
        box.append(el("p", null, t("The newest download package is listed here once the site is published from GitHub, after the first package has been released.")));
        const all = safeUrl(doc && doc.releases_url) || releasesFallback();
        if (all) {
            const p = el("p");
            p.append(link(all, t("See every published download package")));
            box.append(p);
        }
        if (doc && typeof doc.problem === "string" && doc.problem) {
            const p = el("p", "downloads-problem", t("Reason given when the site was published:") + " ");
            p.append(I18N.markSource(el("span", null, doc.problem)));
            box.append(p);
        }
        container.replaceChildren(box);
    }

    function filesTable(latest) {
        const wrap = el("div", "rm-table-wrap downloads-table-wrap");
        // A keyboard user can scroll the table sideways on a narrow screen (WCAG 2.1.1).
        wrap.tabIndex = 0;
        wrap.setAttribute("role", "region");
        wrap.setAttribute("aria-label", t("Files of the package"));
        const table = el("table", "rm-table downloads-table");
        table.append(el("caption", "sr-only", t("Files of package {tag}", { tag: latest.tag })));
        const head = el("tr");
        [t("File"), t("What it holds"), t("Format"), t("Size"), t("Records"), t("SHA-256")].forEach(label => {
            const th = el("th", null, label);
            th.scope = "col";
            head.append(th);
        });
        const thead = el("thead");
        thead.append(head);
        const body = el("tbody");
        (latest.files || []).forEach(file => {
            const row = el("tr");
            const name = el("th");
            name.scope = "row";
            const url = safeUrl(file.url);
            const label = I18N.markSource(el("code", null, String(file.name || "")));
            if (url) {
                const anchor = link(url, "");
                anchor.append(label);
                anchor.setAttribute("download", "");
                name.append(anchor);
            } else {
                name.append(label);
            }
            const what = I18N.markSource(el("td", "downloads-what", String(file.description || "")));
            const format = el("td");
            format.append(I18N.markSource(el("code", null, String(file.format || ""))));
            const hash = el("td");
            hash.append(I18N.markSource(el("code", "downloads-hash", String(file.sha256 || ""))));
            row.append(name, what, format, el("td", "num", size(file.bytes)), el("td", "num", count(file.records)), hash);
            body.append(row);
        });
        table.append(thead, body);
        wrap.append(table);
        return wrap;
    }

    function checkHelp() {
        const details = el("details", "downloads-check");
        details.append(el("summary", null, t("How to check a downloaded file")));
        details.append(el("p", null, t("Compute the file's SHA-256 and compare it with the table: they must be identical.")));
        const list = el("ul");
        [[t("Windows (Command Prompt or PowerShell):"), "certutil -hashfile tariffs-current.csv.gz SHA256"],
            [t("macOS:"), "shasum -a 256 tariffs-current.csv.gz"],
            [t("Linux:"), "sha256sum tariffs-current.csv.gz"]].forEach(([system, command]) => {
            const item = el("li", null, system + " ");
            item.append(I18N.markSource(el("code", null, command)));
            list.append(item);
        });
        details.append(list);
        return details;
    }

    function render(doc) {
        const container = document.getElementById("downloads-content");
        if (!container) return;
        const latest = doc && typeof doc === "object" ? doc.latest : null;
        if (!latest || typeof latest.tag !== "string" || !Array.isArray(latest.files) || !latest.files.length) {
            notice(container, doc);
            return;
        }
        const section = el("section", "downloads-latest");
        section.setAttribute("aria-labelledby", "downloads-latest-title");
        const title = el("h3", null, t("Newest package"));
        title.id = "downloads-latest-title";
        const intro = el("p");
        intro.append(t("Package") + " ", I18N.markSource(el("code", null, latest.tag)), " ");
        intro.append(t("(data as of {date}, published {published}).", {
            date: I18N.formatDay(latest.as_of, "long"),
            published: I18N.formatDay(String(latest.published_at || "").slice(0, 10), "long"),
        }));
        const counts = latest.counts || {};
        const summary = el("p", null, t("It holds {tariffs} current live tariffs with {components} charges, {versions} stored live versions, {corrections} same-date corrections and {models} representative models.", {
            tariffs: count(counts.current_tariffs), components: count(counts.current_components),
            versions: count(counts.tariff_versions), corrections: count(counts.corrections),
            models: count(counts.models),
        }));
        section.append(title, intro, summary, filesTable(latest));
        const links = el("ul", "downloads-links");
        const page = safeUrl(latest.url);
        const manifest = safeUrl(latest.manifest_url);
        const all = safeUrl(doc.releases_url) || releasesFallback();
        if (manifest) {
            const item = el("li");
            item.append(link(manifest, t("Package description (manifest.json): every file with its SHA-256, record count and source")));
            links.append(item);
        }
        if (page) {
            const item = el("li");
            item.append(link(page, t("Release page of this package")));
            links.append(item);
        }
        if (all) {
            const item = el("li");
            const packages = Number.isFinite(doc.packages) && doc.packages > 0 ? doc.packages : null;
            item.append(link(all, packages ? t("Every published package ({n})", { n: count(packages) })
                : t("See every published download package")));
            links.append(item);
        }
        section.append(links, checkHelp());
        container.replaceChildren(section);
    }

    function load() {
        if (!loading) {
            loading = fetch(DATA_URL, { cache: "no-cache" })
                .then(response => (response.ok ? response.json() : null))
                .catch(() => null)
                .then(render);
        }
        return loading;
    }

    document.querySelectorAll('[data-view="downloads"]').forEach(button => button.addEventListener("click", load));
})();
