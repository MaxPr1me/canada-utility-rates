// Interval file parsers, scenario-year mapper, monthly aggregator and demand-peak derivation
// for the Cost Calculator (owner decisions 185-189, 2026-12-11; interval contract D1-D17).
//
// Formats supported:
//   1. Green Button Download My Data / ESPI XML (import-delta electricity; D1-D8, decision 188-189)
//   2. BTAP timestep.csv (1:1 port of pipeline/archetype_profiles.py; BT-1..BT-7)
//   3. EnergyPlus ReadVarsESO eplusmtr.csv / eplusout.csv (EP-1..EP-11, D14)
//
// Privacy (CR-1, brief section 10): pure in-memory processing, zero DOMParser, zero network,
// zero storage, zero logging of user data or identifiers.
(function (root) {
    "use strict";

    const LIMITS = Object.freeze({
        gbBytes: 256 * 1024 * 1024,
        btapBytes: 16 * 1024 * 1024,
        energyPlusBytes: 256 * 1024 * 1024,
        gbMaxTotalReadings: 1000000,
        gbMaxSelectedReadings: 400000,
        xmlMaxDepth: 32,
        xmlMaxTokenChars: 65536,
        epMaxCols: 2000,
        epMaxRowBytes: 1048576,
        epMaxRows: 600000,
        minAvgWatts: 5,
        maxAvgWatts: 20e6,
    });

    const VALID_POM = new Set([-12, -9, -6, -3, -2, -1, 0, 1, 2, 3, 6, 9]);
    const FINAL_QUALITIES = new Set([0, 17, 18, 19]);
    const FLAGGED_QUALITIES = new Set([7, 8, 9, 11, 14]);
    const POWER_UOM_NAMES = { 38: "power (W)", 61: "apparent power (VA)", 63: "reactive power (VAr)", 42: "volume (m³)", 31: "energy (J)", 169: "energy (therm)" };
    const FLOW_NAMES = { 0: "none", 1: "forward", 4: "net", 19: "reverse", 20: "total" };
    const ACCUM_NAMES = { 0: "none", 1: "bulk/cumulative", 3: "cumulative", 4: "deltaData", 6: "indicating", 9: "summation" };
    const DECLARED_UNIT_KWH_FACTOR = { Wh: 1e-3, mWh: 1e-6, uWh: 1e-9, kWh: 1 };

    const INT48_RE = /^-?[0-9]{1,15}$/;
    const INT48_MAX = 140737488355328; // 2^47 exact in IEEE-754 double
    const CSV_NUM_RE = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const EP_COL_RE = /^(Electricity|ElectricityPurchased|NaturalGas|Gas):Facility \[J\]\((TimeStep|Hourly)\)$/;
    const EP_DT_RE = /^\s*(\d{2})\/(\d{2})\s+(\d{2}):(\d{2}):00$/;

    const FLAG_ESTIMATED = 1;
    const FLAG_OTHER = 2;
    const FLAG_CONFLICTED = 4;
    const FLAG_DUP_COLLAPSED = 8;

    const ATOM_NS = "http://www.w3.org/2005/Atom";
    const ESPI_NS = "http://naesb.org/espi";
    const CUST_NS_FRAG = "cust";

    function makeError(code, location, message, extra) {
        return Object.assign({ ok: false, code, location, message, formatted: `${code} · ${location} · ${message}` }, extra || {});
    }

    function checkArchiveMagic(bytes) {
        if (!bytes || bytes.length < 4) return null;
        if (bytes[0] === 0x50 && bytes[1] === 0x4b && (bytes[2] === 0x03 || bytes[2] === 0x05 || bytes[2] === 0x07)) {
            return makeError("CM-E03", "file header", "This is a ZIP archive; unzip it and choose the file inside.");
        }
        if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
            return makeError("CM-E03", "file header", "This is a GZIP archive; unzip it and choose the file inside.");
        }
        return null;
    }

    function decodeUtf8Strict(bytes) {
        const archiveErr = checkArchiveMagic(bytes);
        if (archiveErr) return archiveErr;
        try {
            const dec = new TextDecoder("utf-8", { fatal: true });
            let text = dec.decode(bytes);
            if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
            return { ok: true, text };
        } catch (_err) {
            return makeError("CM-E02", "byte stream", "File is not valid UTF-8.");
        }
    }

    function isLeapYear(year) {
        return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    }

    function daysInMonth(year, month) {
        if (month === 2) return isLeapYear(year) ? 29 : 28;
        return [4, 6, 9, 11].includes(month) ? 30 : 31;
    }

    function pad2(n) {
        return String(n).padStart(2, "0");
    }

    function jan1Weekday(year) {
        return new Date(Date.UTC(year, 0, 1)).getUTCDay();
    }

    function equivalentYears(sourceYear, fromYear, toYear) {
        const w = jan1Weekday(sourceYear);
        const leap = isLeapYear(sourceYear);
        const out = [];
        for (let y = fromYear; y <= toYear; y += 1) {
            if (y !== sourceYear && jan1Weekday(y) === w && isLeapYear(y) === leap) out.push(y);
        }
        return out;
    }

    // ---------------------------------------------------------------------------------------------------------------
    // Minimal strict XML tokenizer (D16, RS-2, RS-3, GB-2): no DOMParser, depth <= 32, token <= 64 KiB,
    // rejects DOCTYPE/ENTITY, ignores PIs without fetching, supports namespaces (default, prefixed, inline).
    // ---------------------------------------------------------------------------------------------------------------
    function decodeEntities(raw, line, col) {
        if (raw.indexOf("&") === -1) return { ok: true, value: raw };
        let out = "";
        let idx = 0;
        while (idx < raw.length) {
            const amp = raw.indexOf("&", idx);
            if (amp === -1) {
                out += raw.slice(idx);
                break;
            }
            out += raw.slice(idx, amp);
            const semi = raw.indexOf(";", amp + 1);
            if (semi === -1 || semi - amp > 12) {
                return makeError("GB-E04", `line ${line}, col ${col}`, "XML error: unterminated entity reference.");
            }
            const name = raw.slice(amp + 1, semi);
            if (name === "amp") out += "&";
            else if (name === "lt") out += "<";
            else if (name === "gt") out += ">";
            else if (name === "quot") out += '"';
            else if (name === "apos") out += "'";
            else if (name.startsWith("#x") || name.startsWith("#X")) {
                const cp = parseInt(name.slice(2), 16);
                if (!Number.isFinite(cp) || cp < 0 || cp > 0x10ffff) {
                    return makeError("GB-E04", `line ${line}, col ${col}`, `XML error: invalid character reference &${name};.`);
                }
                out += String.fromCodePoint(cp);
            } else if (name.startsWith("#")) {
                const cp = parseInt(name.slice(1), 10);
                if (!Number.isFinite(cp) || cp < 0 || cp > 0x10ffff) {
                    return makeError("GB-E04", `line ${line}, col ${col}`, `XML error: invalid character reference &${name};.`);
                }
                out += String.fromCodePoint(cp);
            } else {
                return makeError("GB-E02", `line ${line}, col ${col}`, `Custom XML entity &${name}; is not allowed.`);
            }
            idx = semi + 1;
        }
        return { ok: true, value: out };
    }

    function streamXml(text, handlers) {
        const len = text.length;
        let i = 0;
        let line = 1;
        let col = 1;
        const stack = [];
        const nsStack = [{ xml: "http://www.w3.org/XML/1998/namespace", "": "" }];

        function advanceTo(nextIdx) {
            for (let k = i; k < nextIdx; k += 1) {
                if (text.charCodeAt(k) === 10) { line += 1; col = 1; }
                else col += 1;
            }
            i = nextIdx;
        }

        function resolveName(qname, nsMap, isAttr) {
            const colon = qname.indexOf(":");
            if (colon === -1) {
                return { prefix: "", local: qname, ns: isAttr ? "" : (nsMap[""] || "") };
            }
            const prefix = qname.slice(0, colon);
            const local = qname.slice(colon + 1);
            return { prefix, local, ns: nsMap[prefix] || "" };
        }

        while (i < len) {
            const lt = text.indexOf("<", i);
            if (lt === -1) {
                const tail = text.slice(i);
                if (tail.trim() && stack.length === 0) {
                    return makeError("GB-E04", `line ${line}, col ${col}`, "XML error: trailing text outside root element.");
                }
                if (stack.length > 0 && handlers.onText) {
                    const dec = decodeEntities(tail, line, col);
                    if (!dec.ok) return dec;
                    const r = handlers.onText(dec.value);
                    if (r && r.ok === false) return r;
                }
                break;
            }
            if (lt > i) {
                const chunk = text.slice(i, lt);
                if (chunk.length > LIMITS.xmlMaxTokenChars) {
                    return makeError("GB-E04", `line ${line}, col ${col}`, "XML error: text token exceeds 64 KiB limit.");
                }
                if (stack.length > 0 && handlers.onText) {
                    const dec = decodeEntities(chunk, line, col);
                    if (!dec.ok) return dec;
                    const r = handlers.onText(dec.value);
                    if (r && r.ok === false) return r;
                } else if (chunk.trim()) {
                    return makeError("GB-E04", `line ${line}, col ${col}`, "XML error: unexpected text outside root element.");
                }
                advanceTo(lt);
            }

            // Now text[i] === '<'
            if (text.startsWith("<!--", i)) {
                const end = text.indexOf("-->", i + 4);
                if (end === -1) return makeError("GB-E04", `line ${line}, col ${col}`, "XML error: unterminated comment.");
                advanceTo(end + 3);
                continue;
            }
            if (text.startsWith("<![CDATA[", i)) {
                const end = text.indexOf("]]>", i + 9);
                if (end === -1) return makeError("GB-E04", `line ${line}, col ${col}`, "XML error: unterminated CDATA.");
                const cdata = text.slice(i + 9, end);
                if (cdata.length > LIMITS.xmlMaxTokenChars) {
                    return makeError("GB-E04", `line ${line}, col ${col}`, "XML error: CDATA token exceeds 64 KiB limit.");
                }
                if (stack.length > 0 && handlers.onText) {
                    const r = handlers.onText(cdata);
                    if (r && r.ok === false) return r;
                }
                advanceTo(end + 3);
                continue;
            }
            if (text.startsWith("<?", i)) {
                const end = text.indexOf("?>", i + 2);
                if (end === -1) return makeError("GB-E04", `line ${line}, col ${col}`, "XML error: unterminated processing instruction.");
                // Processing instructions (e.g. xml-stylesheet) are ignored and never fetched (GB-2).
                advanceTo(end + 2);
                continue;
            }
            if (text.startsWith("<!", i)) {
                return makeError("GB-E02", `line ${line}, col ${col}`, "DOCTYPE/entity declarations are not allowed.");
            }
            if (text.startsWith("</", i)) {
                const gt = text.indexOf(">", i + 2);
                if (gt === -1) return makeError("GB-E04", `line ${line}, col ${col}`, "XML error: unterminated closing tag.");
                const qname = text.slice(i + 2, gt).trim();
                if (!stack.length || stack[stack.length - 1].qname !== qname) {
                    const exp = stack.length ? stack[stack.length - 1].qname : "(none)";
                    return makeError("GB-E04", `line ${line}, col ${col}`, `XML error: mismatched closing tag </${qname}>, expected </${exp}>.`);
                }
                const closed = stack.pop();
                nsStack.pop();
                advanceTo(gt + 1);
                if (handlers.onClose) {
                    const r = handlers.onClose(closed);
                    if (r && r.ok === false) return r;
                }
                continue;
            }

            // Start tag
            let p = i + 1;
            let inQuote = 0;
            while (p < len) {
                const ch = text.charCodeAt(p);
                if (inQuote) {
                    if (ch === inQuote) inQuote = 0;
                } else if (ch === 34 || ch === 39) {
                    inQuote = ch;
                } else if (ch === 62) { // '>'
                    break;
                }
                if (p - i > LIMITS.xmlMaxTokenChars) {
                    return makeError("GB-E04", `line ${line}, col ${col}`, "XML error: tag exceeds 64 KiB limit.");
                }
                p += 1;
            }
            if (p >= len) return makeError("GB-E04", `line ${line}, col ${col}`, "XML error: unterminated start tag.");

            let inner = text.slice(i + 1, p);
            const selfClosing = inner.endsWith("/");
            if (selfClosing) inner = inner.slice(0, -1);
            const nameMatch = /^([^\s/>]+)/.exec(inner);
            if (!nameMatch) return makeError("GB-E04", `line ${line}, col ${col}`, "XML error: missing element name.");
            const qname = nameMatch[1];
            const attrText = inner.slice(qname.length);
            const rawAttrs = {};
            const attrRe = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
            let am;
            while ((am = attrRe.exec(attrText)) !== null) {
                const val = am[2] !== undefined ? am[2] : am[3];
                const dec = decodeEntities(val, line, col);
                if (!dec.ok) return dec;
                rawAttrs[am[1]] = dec.value;
            }

            const nsMap = Object.assign({}, nsStack[nsStack.length - 1]);
            const attrs = {};
            for (const [k, v] of Object.entries(rawAttrs)) {
                if (k === "xmlns") nsMap[""] = v;
                else if (k.startsWith("xmlns:")) nsMap[k.slice(6)] = v;
                else attrs[k] = v;
            }

            const info = Object.assign(resolveName(qname, nsMap, false), { qname, attrs, line, col });
            if (stack.length + 1 > LIMITS.xmlMaxDepth) {
                return makeError("GB-E04", `line ${line}, col ${col}`, `XML error: nesting depth exceeds ${LIMITS.xmlMaxDepth}.`);
            }
            advanceTo(p + 1);
            if (handlers.onOpen) {
                const r = handlers.onOpen(info, stack.length);
                if (r && r.ok === false) return r;
            }
            if (selfClosing) {
                if (handlers.onClose) {
                    const r = handlers.onClose(info);
                    if (r && r.ok === false) return r;
                }
            } else {
                stack.push(info);
                nsStack.push(nsMap);
            }
        }
        if (stack.length > 0) {
            return makeError("GB-E04", `line ${line}, col ${col}`, `XML error: unclosed element <${stack[stack.length - 1].qname}>.`);
        }
        return { ok: true };
    }

    // ---------------------------------------------------------------------------------------------------------------
    // Green Button Download-My-Data ESPI XML parser (GB-1..GB-13, D2-D8, decisions 188-189)
    //
    // Adapted from LEEP's SPARK Tool (hydro-xml-to-excel, panel-checker/src/lib/parse.ts), reused with its author's
    // permission (owner decision 189, 2026-12-11); changed to follow interval decisions D1-D17:
    // - typed exact-href link binding (no regex guessing)
    // - no silent fallback to all readings, no unit-scale heuristic (-6), no silent duplicate/grid dropping
    // - full Int48, duration, grid, ReadingQuality, UsagePoint, LocalTimeParameters and plausibility checks.
    // ---------------------------------------------------------------------------------------------------------------
    function parseInt48(raw, loc, field) {
        const s = String(raw == null ? "" : raw).trim();
        if (s === "") return makeError("GB-E10", loc, `<${field}> is empty; blank is not zero.`);
        if (!INT48_RE.test(s)) return makeError("GB-E11", loc, `<${field}> '${s}' is not an integer (ESPI Int48).`);
        const n = Number(s);
        if (!Number.isSafeInteger(n) || Math.abs(n) > INT48_MAX) {
            return makeError("GB-E11", loc, `<${field}> '${s}' is outside ESPI Int48 range.`);
        }
        return { ok: true, value: n };
    }

    function parseOptInt(raw) {
        if (raw == null || String(raw).trim() === "") return null;
        const s = String(raw).trim();
        if (!/^-?\d+$/.test(s)) return NaN;
        return Number(s);
    }

    function formatUtcInstant(sec) {
        return new Date(sec * 1000).toISOString().replace(".000Z", "Z");
    }

    function getLocalParts(utcSec, timeZone) {
        const dtf = new Intl.DateTimeFormat("en-CA", {
            timeZone, year: "numeric", month: "2-digit", day: "2-digit",
            hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
        });
        const parts = {};
        for (const p of dtf.formatToParts(new Date(utcSec * 1000))) {
            if (p.type !== "literal") parts[p.type] = Number(p.value);
        }
        return parts;
    }

    function formatLocalInstant(utcSec, timeZone) {
        const p = getLocalParts(utcSec, timeZone);
        return `${p.year}-${pad2(p.month)}-${pad2(p.day)} ${pad2(p.hour)}:${pad2(p.minute)}:${pad2(p.second)}`;
    }

    function parseGreenButtonText(text, options) {
        const opts = options || {};
        const tzInfo = opts.tzInfo || { iana: "America/Toronto", std_offset_s: -18000, observes_dst: true };
        const selectedStreamId = opts.selectedStreamId || null;
        const declaredUnit = opts.declaredUnit || null;

        let rootChecked = false;
        let entryIndex = 0;
        let totalReadingsSeen = 0;
        const seenAtomIds = new Set();

        const usagePoints = [];
        const readingTypes = new Map(); // selfHref -> rt
        const localTimeParams = new Map(); // selfHref -> ltp
        const meterReadings = [];
        const intervalBlocks = [];

        // Streaming entry state
        let inEntry = false;
        let entry = null;
        let currentResource = null; // "UsagePoint" | "ReadingType" | "MeterReading" | "IntervalBlock" | "LocalTimeParameters"
        let resourceObj = null;
        let inIntervalReading = false;
        let irObj = null;
        let inTimePeriod = false;
        let inBlockInterval = false;
        let inReadingQuality = false;
        let inServiceCategory = false;
        let textBuf = "";
        let captureTag = null;

        const parseRes = streamXml(text, {
            onOpen(info, depth) {
                const local = info.local;
                const ns = info.ns || "";
                // GB-1 / GB-E03: Reject RetailCustomer PII namespace or cust: prefix anywhere in file.
                if (info.prefix === CUST_NS_FRAG || ns.toLowerCase().includes("cust") || local === "Customer" || local === "CustomerAccount") {
                    return makeError("GB-E03", `entry ${entryIndex || 0}, line ${info.line}`,
                        "Retail Customer data (cust:) found; this file holds personal information. Choose the Usage file.");
                }
                if (!rootChecked) {
                    rootChecked = true;
                    if (local !== "feed" || (ns && ns !== ATOM_NS)) {
                        return makeError("GB-E01", `line ${info.line}`, `Root element is <${info.qname}>, expected Atom <feed> (a Usage file).`);
                    }
                    return;
                }
                if (depth === 1 && local === "entry") {
                    entryIndex += 1;
                    inEntry = true;
                    entry = { index: entryIndex, id: null, links: [], line: info.line };
                    return;
                }
                if (!inEntry) return;

                if (depth === 2 && local === "link") {
                    entry.links.push({
                        rel: info.attrs.rel || "",
                        href: info.attrs.href || "",
                        type: info.attrs.type || "",
                    });
                    return;
                }
                if (depth === 2 && local === "id") {
                    captureTag = "entry:id";
                    textBuf = "";
                    return;
                }

                // Inside <content> (depth >= 3): recognize ESPI resources regardless of prefix or inline default xmlns
                const isEspi = !ns || ns === ESPI_NS;
                if (depth === 3 && isEspi) {
                    if (local === "UsagePoint") {
                        currentResource = "UsagePoint";
                        resourceObj = { entryIndex, links: entry.links, serviceCategoryKind: null, roleFlags: null };
                    } else if (local === "ReadingType") {
                        currentResource = "ReadingType";
                        resourceObj = { entryIndex, links: entry.links, fields: {} };
                    } else if (local === "MeterReading") {
                        currentResource = "MeterReading";
                        resourceObj = { entryIndex, links: entry.links };
                    } else if (local === "IntervalBlock") {
                        currentResource = "IntervalBlock";
                        resourceObj = { entryIndex, links: entry.links, blockStart: null, blockDuration: null, readings: [], line: info.line };
                    } else if (local === "LocalTimeParameters") {
                        currentResource = "LocalTimeParameters";
                        resourceObj = { entryIndex, links: entry.links, fields: {} };
                    } else {
                        currentResource = null;
                    }
                    return;
                }

                if (!currentResource || !isEspi) return;

                if (currentResource === "UsagePoint") {
                    if (local === "ServiceCategory") inServiceCategory = true;
                    else if (inServiceCategory && local === "kind") { captureTag = "up:kind"; textBuf = ""; }
                    else if (local === "roleFlags") { captureTag = "up:roleFlags"; textBuf = ""; }
                } else if (currentResource === "ReadingType") {
                    if (depth === 4) { captureTag = `rt:${local}`; textBuf = ""; }
                } else if (currentResource === "LocalTimeParameters") {
                    if (depth === 4) { captureTag = `ltp:${local}`; textBuf = ""; }
                } else if (currentResource === "IntervalBlock") {
                    if (depth === 4 && local === "interval") {
                        inBlockInterval = true;
                    } else if (inBlockInterval && depth === 5 && (local === "start" || local === "duration")) {
                        captureTag = `blk:${local}`;
                        textBuf = "";
                    } else if (depth === 4 && local === "IntervalReading") {
                        totalReadingsSeen += 1;
                        if (totalReadingsSeen > LIMITS.gbMaxTotalReadings) {
                            return makeError("CM-E01", `IntervalBlock entry ${entryIndex}`,
                                `File exceeds the ${LIMITS.gbMaxTotalReadings.toLocaleString()} IntervalReading limit.`);
                        }
                        inIntervalReading = true;
                        irObj = { startRaw: null, durationRaw: null, valueRaw: null, hasValueTag: false, hasTimePeriod: false, qualities: [], line: info.line, idx: resourceObj.readings.length + 1 };
                    } else if (inIntervalReading) {
                        if (depth === 5 && local === "timePeriod") {
                            inTimePeriod = true;
                            irObj.hasTimePeriod = true;
                        } else if (inTimePeriod && depth === 6 && (local === "start" || local === "duration")) {
                            captureTag = `ir:${local}`;
                            textBuf = "";
                        } else if (depth === 5 && local === "value") {
                            irObj.hasValueTag = true;
                            captureTag = "ir:value";
                            textBuf = "";
                        } else if (depth === 5 && local === "ReadingQuality") {
                            inReadingQuality = true;
                        } else if (inReadingQuality && depth === 6 && local === "quality") {
                            captureTag = "ir:quality";
                            textBuf = "";
                        }
                    }
                }
            },
            onText(str) {
                if (captureTag !== null) textBuf += str;
            },
            onClose(info) {
                const local = info.local;
                if (captureTag !== null) {
                    const val = textBuf;
                    const tag = captureTag;
                    captureTag = null;
                    textBuf = "";
                    if (tag === "entry:id") {
                        const trimmed = val.trim();
                        if (trimmed) {
                            if (seenAtomIds.has(trimmed)) {
                                return makeError("GB-E07", `entry ${entryIndex}`, `Duplicate Atom <id> '${trimmed}'.`);
                            }
                            seenAtomIds.add(trimmed);
                            entry.id = trimmed;
                        }
                    } else if (tag === "up:kind") resourceObj.serviceCategoryKind = parseOptInt(val);
                    else if (tag === "up:roleFlags") resourceObj.roleFlags = val.trim();
                    else if (tag.startsWith("rt:")) resourceObj.fields[tag.slice(3)] = val.trim();
                    else if (tag.startsWith("ltp:")) resourceObj.fields[tag.slice(4)] = val.trim();
                    else if (tag === "blk:start") resourceObj.blockStart = parseOptInt(val);
                    else if (tag === "blk:duration") resourceObj.blockDuration = parseOptInt(val);
                    else if (tag === "ir:start") irObj.startRaw = val;
                    else if (tag === "ir:duration") irObj.durationRaw = val;
                    else if (tag === "ir:value") irObj.valueRaw = val;
                    else if (tag === "ir:quality") irObj.qualities.push(parseOptInt(val));
                }

                if (local === "ServiceCategory") inServiceCategory = false;
                else if (local === "interval" && inBlockInterval) inBlockInterval = false;
                else if (local === "timePeriod" && inTimePeriod) inTimePeriod = false;
                else if (local === "ReadingQuality" && inReadingQuality) inReadingQuality = false;
                else if (local === "IntervalReading" && inIntervalReading) {
                    resourceObj.readings.push(irObj);
                    inIntervalReading = false;
                    irObj = null;
                } else if (currentResource && local === currentResource) {
                    const selfLink = (resourceObj.links.find(l => l.rel === "self") || {}).href || "";
                    if (currentResource === "UsagePoint") usagePoints.push(Object.assign(resourceObj, { selfHref: selfLink }));
                    else if (currentResource === "ReadingType") readingTypes.set(selfLink, Object.assign(resourceObj, { selfHref: selfLink }));
                    else if (currentResource === "LocalTimeParameters") localTimeParams.set(selfLink, Object.assign(resourceObj, { selfHref: selfLink }));
                    else if (currentResource === "MeterReading") meterReadings.push(Object.assign(resourceObj, { selfHref: selfLink }));
                    else if (currentResource === "IntervalBlock") intervalBlocks.push(resourceObj);
                    currentResource = null;
                    resourceObj = null;
                } else if (local === "entry" && inEntry) {
                    inEntry = false;
                    entry = null;
                }
            },
        });

        if (!parseRes.ok) return parseRes;
        if (!rootChecked) return makeError("GB-E01", "file", "Empty XML document; expected Atom <feed>.");

        // GB-3: Typed exact-href link resolution
        const mrByBlockFeedHref = new Map();
        const upByMrFeedHref = new Map();
        for (const up of usagePoints) {
            for (const lk of up.links) {
                if (lk.rel === "related" && lk.type === "espi-feed/MeterReading" && lk.href) {
                    if (upByMrFeedHref.has(lk.href)) {
                        return makeError("GB-E07", `UsagePoint entry ${up.entryIndex}`, `Multiple UsagePoints share MeterReading feed href (${lk.href}).`);
                    }
                    upByMrFeedHref.set(lk.href, up);
                }
            }
        }

        // Check gas UsagePoint explicitly (GB-13)
        if (usagePoints.length > 0 && usagePoints.every(up => up.serviceCategoryKind === 1)) {
            return makeError("GB-E09", "UsagePoint", "Gas Green Button is not supported yet (only electricity ServiceCategory kind 0 is supported).");
        }

        const streams = [];
        for (const mr of meterReadings) {
            const rtLinks = mr.links.filter(l => l.rel === "related" && l.type === "espi-entry/ReadingType");
            if (rtLinks.length !== 1 || !readingTypes.has(rtLinks[0].href)) {
                const href = rtLinks[0] ? rtLinks[0].href : "(missing)";
                return makeError("GB-E07", `MeterReading entry ${mr.entryIndex}`, `link espi-entry/ReadingType does not resolve (${href}).`);
            }
            const rt = readingTypes.get(rtLinks[0].href);
            const blkLinks = mr.links.filter(l => l.rel === "related" && l.type === "espi-feed/IntervalBlock");
            const blkHref = blkLinks.length === 1 ? blkLinks[0].href : "";
            const upLinks = mr.links.filter(l => l.rel === "up");
            let ownerUp = null;
            if (upLinks.length === 1 && upByMrFeedHref.has(upLinks[0].href)) {
                ownerUp = upByMrFeedHref.get(upLinks[0].href);
            }
            let ltp = null;
            if (ownerUp) {
                const ltpLinks = ownerUp.links.filter(l => l.rel === "related" && l.type === "espi-entry/LocalTimeParameters");
                if (ltpLinks.length === 1) {
                    if (!localTimeParams.has(ltpLinks[0].href)) {
                        return makeError("GB-E07", `UsagePoint entry ${ownerUp.entryIndex}`,
                            `link espi-entry/LocalTimeParameters does not resolve (${ltpLinks[0].href}).`);
                    }
                    ltp = localTimeParams.get(ltpLinks[0].href);
                }
            }
            if (!ltp && localTimeParams.size === 1) {
                ltp = Array.from(localTimeParams.values())[0];
            }

            const streamObj = { id: mr.selfHref || `mr-${mr.entryIndex}`, mr, rt, ownerUp, ltp, blkHref, blocks: [] };
            streams.push(streamObj);
            if (blkHref) mrByBlockFeedHref.set(blkHref, streamObj);
        }

        for (const blk of intervalBlocks) {
            const upLinks = blk.links.filter(l => l.rel === "up");
            if (upLinks.length !== 1 || !mrByBlockFeedHref.has(upLinks[0].href)) {
                const href = upLinks[0] ? upLinks[0].href : "(missing)";
                return makeError("GB-E07", `IntervalBlock entry ${blk.entryIndex}`, `link up does not resolve to a MeterReading (${href}).`);
            }
            mrByBlockFeedHref.get(upLinks[0].href).blocks.push(blk);
        }

        // GB-4: Qualify every stream strictly; never drop silently or substitute net/reverse/cumulative.
        const candidates = [];
        const rejectedSummaries = [];
        let hasExportOrNet = false;

        for (const st of streams) {
            const f = st.rt.fields;
            const uom = parseOptInt(f.uom);
            const flow = parseOptInt(f.flowDirection);
            const accum = parseOptInt(f.accumulationBehaviour);
            const commodity = parseOptInt(f.commodity);
            const kind = parseOptInt(f.kind);
            const pom = f.powerOfTenMultiplier !== undefined ? parseOptInt(f.powerOfTenMultiplier) : null;
            const ivLen = parseOptInt(f.intervalLength);
            const dataQual = f.dataQualifier !== undefined ? parseOptInt(f.dataQualifier) : 0;
            const tou = f.tou !== undefined ? parseOptInt(f.tou) : 0;
            const tier = f.consumptionTier !== undefined ? parseOptInt(f.consumptionTier) : 0;
            const cpp = f.cpp !== undefined ? parseOptInt(f.cpp) : 0;
            const defaultQuality = f.defaultQuality !== undefined ? parseOptInt(f.defaultQuality) : 0;

            if (flow === 4 || flow === 19) hasExportOrNet = true;

            const fails = [];
            if (st.ownerUp && st.ownerUp.serviceCategoryKind !== null && st.ownerUp.serviceCategoryKind !== 0) {
                fails.push(`ServiceCategory.kind ${st.ownerUp.serviceCategoryKind} (expected 0 electricity)`);
            }
            if (f.uom === undefined || Number.isNaN(uom)) {
                return makeError("GB-E08", `ReadingType entry ${st.rt.entryIndex}`, "<uom> is missing.");
            }
            if (uom !== 72) {
                const uName = POWER_UOM_NAMES[uom] || `uom ${uom}`;
                if (streams.length === 1) {
                    return makeError("GB-E09", `ReadingType entry ${st.rt.entryIndex}`, `uom ${uom} is ${uName}; only uom 72 (Wh) is accepted.`);
                }
                fails.push(`uom ${uom} (${uName})`);
            }
            if (commodity !== 1) fails.push(`commodity ${commodity} (expected 1)`);
            if (kind !== 12) fails.push(`kind ${kind} (expected 12 energy)`);
            if (flow !== 1) fails.push(`flowDirection ${flow} (${FLOW_NAMES[flow] || "other"})`);
            if (accum !== 4) fails.push(`accumulationBehaviour ${accum} (${ACCUM_NAMES[accum] || "other"})`);
            if (pom === null || Number.isNaN(pom) || !VALID_POM.has(pom)) fails.push(`invalid powerOfTenMultiplier ${f.powerOfTenMultiplier}`);
            if (!Number.isInteger(ivLen) || ivLen < 60 || 3600 % ivLen !== 0) fails.push(`intervalLength ${f.intervalLength}s not a divisor of 3600 >= 60`);
            if (![0, 12].includes(dataQual)) fails.push(`dataQualifier ${dataQual}`);
            if (tou !== 0 || tier !== 0 || cpp !== 0) fails.push("pre-bucketed TOU/tier/CPP stream");

            if (fails.length === 0) {
                candidates.push({ st, uom, pom, ivLen, defaultQuality });
            } else {
                rejectedSummaries.push(`${FLOW_NAMES[flow] || `flow=${flow}`}/${ACCUM_NAMES[accum] || `accum=${accum}`}/${ivLen || "?"}s (${fails.join(", ")})`);
            }
        }

        if (candidates.length === 0) {
            return makeError("GB-E05", "feed",
                `No import (flowDirection 1) energy delta stream. Found: ${rejectedSummaries.join("; ") || "none"}. Net, reverse, total and cumulative streams are never substituted.`);
        }

        if (candidates.length > 1 && !selectedStreamId) {
            const summaries = candidates.map((c, idx) => {
                let count = 0;
                let minStart = Infinity;
                let maxStart = -Infinity;
                let sumKwh = 0;
                let estKwh = 0;
                const scale = Math.pow(10, c.pom) / 1000;
                for (const blk of c.st.blocks) {
                    for (const r of blk.readings) {
                        const s = parseOptInt(r.startRaw);
                        const v = parseOptInt(r.valueRaw);
                        if (Number.isFinite(s) && Number.isFinite(v)) {
                            count += 1;
                            if (s < minStart) minStart = s;
                            if (s > maxStart) maxStart = s;
                            const kwh = v * scale;
                            sumKwh += kwh;
                            const qs = r.qualities.length ? r.qualities : [c.defaultQuality];
                            if (qs.some(q => FLAGGED_QUALITIES.has(q))) estKwh += kwh;
                        }
                    }
                }
                const spanHours = count > 0 ? Math.max(c.ivLen / 3600, (maxStart - minStart + c.ivLen) / 3600) : 0;
                return {
                    id: c.st.id,
                    index: idx + 1,
                    delta_s: c.ivLen,
                    count,
                    first_local: Number.isFinite(minStart) ? formatLocalInstant(minStart, tzInfo.iana) : null,
                    last_local: Number.isFinite(maxStart) ? formatLocalInstant(maxStart, tzInfo.iana) : null,
                    estimated_share: sumKwh > 0 ? estKwh / sumKwh : 0,
                    avg_kw: spanHours > 0 ? sumKwh / spanHours : 0,
                };
            });
            return makeError("GB-E06", "feed",
                `${candidates.length} streams qualify. Choose one; none was picked automatically.`,
                { chooseStream: true, candidates: summaries });
        }

        const chosen = candidates.length === 1
            ? candidates[0]
            : candidates.find(c => c.st.id === selectedStreamId);
        if (!chosen) {
            return makeError("GB-E06", "feed", "Selected stream was not found among qualifying import-delta streams.");
        }

        // GB-8 / D7: Cross-check LocalTimeParameters tzOffset against reviewed tariff timezone standard offset.
        let fileTzOffset = tzInfo.std_offset_s;
        if (chosen.st.ltp) {
            const lf = chosen.st.ltp.fields;
            const parsedTz = parseOptInt(lf.tzOffset);
            if (!Number.isFinite(parsedTz)) {
                return makeError("GB-E16", `LocalTimeParameters entry ${chosen.st.ltp.entryIndex}`, "Missing or invalid <tzOffset>.");
            }
            if (parsedTz !== tzInfo.std_offset_s) {
                return makeError("GB-E16", `LocalTimeParameters entry ${chosen.st.ltp.entryIndex}`,
                    `tzOffset ${parsedTz} differs from ${tzInfo.iana} standard offset ${tzInfo.std_offset_s}.`);
            }
            fileTzOffset = parsedTz;
            if (lf.dstOffset !== undefined) {
                const dstOff = parseOptInt(lf.dstOffset);
                if (dstOff !== 0 && dstOff !== 3600) {
                    return makeError("GB-E16", `LocalTimeParameters entry ${chosen.st.ltp.entryIndex}`, `dstOffset ${dstOff} must be 0 or 3600.`);
                }
            }
        }

        // Extract and validate every IntervalReading in the selected stream (GB-6, GB-9).
        const deltaS = chosen.ivLen;
        const rawRows = [];
        for (const blk of chosen.st.blocks) {
            for (const r of blk.readings) {
                const loc = `IntervalBlock ${blk.entryIndex}, IntervalReading ${r.idx}`;
                if (!r.hasTimePeriod) return makeError("GB-E08", loc, "<timePeriod> is missing.");
                if (!r.hasValueTag) return makeError("GB-E10", loc, "<value> is missing; blank is not zero.");
                const sRes = parseInt48(r.startRaw, loc, "start");
                if (!sRes.ok) return sRes;
                const dRes = parseInt48(r.durationRaw, loc, "duration");
                if (!dRes.ok) return dRes;
                const vRes = parseInt48(r.valueRaw, loc, "value");
                if (!vRes.ok) return vRes;

                if (sRes.value < 0) return makeError("GB-E11", loc, `<start> ${sRes.value} must be >= 0.`);
                if (dRes.value !== deltaS) {
                    return makeError("GB-E12", loc, `<duration> ${dRes.value} differs from ReadingType intervalLength ${deltaS}.`);
                }
                if (vRes.value < 0) {
                    return makeError("GB-E11", loc, `Negative forward value ${vRes.value} is not allowed.`);
                }
                const rem = (((sRes.value + fileTzOffset) % deltaS) + deltaS) % deltaS;
                if (rem !== 0) {
                    return makeError("GB-E13", loc, `start ${sRes.value} is not on the ${deltaS} s clock grid ((start+tzOffset) mod ${deltaS} = ${rem}).`);
                }
                if (Number.isFinite(blk.blockStart) && Number.isFinite(blk.blockDuration) && blk.blockDuration > 0) {
                    if (sRes.value < blk.blockStart || sRes.value + dRes.value > blk.blockStart + blk.blockDuration) {
                        return makeError("GB-E13", loc, `reading [${sRes.value}, ${sRes.value + dRes.value}) lies outside block interval.`);
                    }
                }

                // GB-9 / D3: Quality flags (worst class wins).
                const qs = r.qualities.length ? r.qualities : [chosen.defaultQuality];
                let flag = 0;
                for (const q of qs) {
                    if (FINAL_QUALITIES.has(q)) continue;
                    if (FLAGGED_QUALITIES.has(q)) flag |= FLAG_ESTIMATED;
                    else return makeError("GB-E17", loc, `quality ${q} is not accepted.`);
                }

                rawRows.push({ start: sRes.value, raw: vRes.value, flag, srcRef: r.line });
                if (rawRows.length > LIMITS.gbMaxSelectedReadings) {
                    return makeError("CM-E01", loc, `Selected stream exceeds ${LIMITS.gbMaxSelectedReadings.toLocaleString()} readings.`);
                }
            }
        }

        if (rawRows.length === 0) {
            return makeError("GB-E05", "feed", "Qualifying stream contains zero IntervalReadings.");
        }

        // GB-10 / D4: Sort by start; collapse identical duplicates (warn), mark conflicting duplicates unusable (bit4).
        rawRows.sort((a, b) => a.start - b.start);
        const warnings = [];
        if (hasExportOrNet) {
            warnings.push("Export or net stream present in file; only import energy is priced and exports are not credited.");
        }

        const deduped = [];
        let identicalDups = 0;
        let conflictedSlots = 0;
        let idx = 0;
        while (idx < rawRows.length) {
            let end = idx + 1;
            while (end < rawRows.length && rawRows[end].start === rawRows[idx].start) end += 1;
            if (end - idx === 1) {
                deduped.push(rawRows[idx]);
            } else {
                const firstVal = rawRows[idx].raw;
                let allSame = true;
                let mergedFlag = rawRows[idx].flag;
                for (let k = idx + 1; k < end; k += 1) {
                    if (rawRows[k].raw !== firstVal) allSame = false;
                    mergedFlag |= rawRows[k].flag;
                }
                if (allSame) {
                    identicalDups += (end - idx - 1);
                    deduped.push({ start: rawRows[idx].start, raw: firstVal, flag: mergedFlag | FLAG_DUP_COLLAPSED, srcRef: rawRows[idx].srcRef });
                } else {
                    conflictedSlots += 1;
                    warnings.push(`GB-W14 · ${formatLocalInstant(rawRows[idx].start, tzInfo.iana)} · Conflicting duplicate values; both intervals set aside and the month is marked incomplete.`);
                    deduped.push({ start: rawRows[idx].start, raw: 0, flag: mergedFlag | FLAG_CONFLICTED, srcRef: rawRows[idx].srcRef });
                }
            }
            idx = end;
        }
        if (identicalDups > 0) {
            warnings.push(`${identicalDups} identical duplicate reading(s) collapsed.`);
        }

        // GB-7 / D6 / owner decision 188: Exact literal scale, plausibility gate [5 W, 20 MW], explicit unit override.
        const useDeclared = declaredUnit && Object.prototype.hasOwnProperty.call(DECLARED_UNIT_KWH_FACTOR, declaredUnit);
        const kwhFactor = useDeclared ? DECLARED_UNIT_KWH_FACTOR[declaredUnit] : Math.pow(10, chosen.pom) / 1000;

        const n = deduped.length;
        const starts = new Float64Array(n);
        const raws = new Float64Array(n);
        const kwhs = new Float64Array(n);
        const flags = new Uint8Array(n);
        const srcRefs = new Uint32Array(n);

        let totalKwh = 0;
        let estKwh = 0;
        let validCount = 0;
        for (let k = 0; k < n; k += 1) {
            const row = deduped[k];
            starts[k] = row.start;
            raws[k] = row.raw;
            flags[k] = row.flag;
            srcRefs[k] = row.srcRef;
            if ((row.flag & FLAG_CONFLICTED) === 0) {
                const v = row.raw * kwhFactor;
                kwhs[k] = v;
                totalKwh += v;
                if (row.flag & FLAG_ESTIMATED) estKwh += v;
                validCount += 1;
            } else {
                kwhs[k] = NaN;
            }
        }

        const spanHours = validCount > 0 ? (validCount * deltaS) / 3600 : 0;
        const avgWatts = spanHours > 0 ? (totalKwh * 1000) / spanHours : 0;
        if (!useDeclared && validCount > 0 && totalKwh > 0 && (avgWatts < LIMITS.minAvgWatts || avgWatts > LIMITS.maxAvgWatts)) {
            const days = (validCount * deltaS) / 86400;
            return makeError("GB-E15", "scale check",
                `Literal scale (uom ${chosen.uom}, multiplier ${chosen.pom}) gives ${avgWatts.toFixed(2)} W average over ${days.toFixed(1)} days (allowed ${LIMITS.minAvgWatts} W to ${LIMITS.maxAvgWatts / 1e6} MW). Values are not rescaled silently; declare the raw unit explicitly if your utility's multiplier is wrong.`,
                { needsUnitDeclaration: true, avgWatts, days, uom: chosen.uom, pom: chosen.pom });
        }

        const firstStart = starts[0];
        const lastStart = starts[n - 1];
        return {
            ok: true,
            schema: "cis/1",
            source: {
                format: "green_button",
                simulated: false,
                first_utc: formatUtcInstant(firstStart),
                last_utc: formatUtcInstant(lastStart),
                first_local: formatLocalInstant(firstStart, tzInfo.iana),
                last_local: formatLocalInstant(lastStart, tzInfo.iana),
                unit_declaration: useDeclared ? { declared_unit: declaredUnit, file_pom: chosen.pom, file_uom: chosen.uom } : null,
            },
            commodity: "electricity",
            direction: "import",
            unit: "kWh",
            delta_s: deltaS,
            clock: { basis: "utc_instant", tz: tzInfo.iana, std_offset_s: fileTzOffset, observes_dst: Boolean(tzInfo.observes_dst), calendar_year: null },
            start: starts,
            raw: raws,
            kwh: kwhs,
            flag: flags,
            src_ref: srcRefs,
            counts: {
                present: validCount,
                conflicted: conflictedSlots,
                estimated_kwh: estKwh,
                total_kwh: totalKwh,
                estimated_share: totalKwh > 0 ? estKwh / totalKwh : 0,
                identical_duplicates: identicalDups,
            },
            warnings,
        };
    }

    // ---------------------------------------------------------------------------------------------------------------
    // BTAP timestep.csv parser (BT-1..BT-7): 1:1 port of pipeline/archetype_profiles.py
    // ---------------------------------------------------------------------------------------------------------------
    function splitCsvLine(line) {
        const fields = [];
        let cur = "";
        let inQuotes = false;
        for (let i = 0; i < line.length; i += 1) {
            const ch = line[i];
            if (inQuotes) {
                if (ch === '"') {
                    if (i + 1 < line.length && line[i + 1] === '"') { cur += '"'; i += 1; }
                    else inQuotes = false;
                } else {
                    cur += ch;
                }
            } else if (ch === '"') {
                inQuotes = true;
            } else if (ch === ",") {
                fields.push(cur);
                cur = "";
            } else {
                cur += ch;
            }
        }
        fields.push(cur);
        return fields;
    }

    function expectedBtapLabel(step) {
        // 2006-01-01 00:00 + 15 min * step in standard time (non-leap 2006 calendar)
        const d = new Date(Date.UTC(2006, 0, 1, 0, 0, 0) + step * 900 * 1000);
        return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())} ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
    }

    function parseBtapCsvText(text, options) {
        const opts = options || {};
        const targetFuel = opts.fuel === "gas" ? "gas" : "electricity";
        const tzInfo = opts.tzInfo || { iana: "America/Toronto", std_offset_s: -18000, observes_dst: true };
        const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
        while (lines.length && lines[lines.length - 1] === "") lines.pop();
        if (!lines.length || lines[0] !== "Index,Timestep,datapoint_id,Name,KeyValue,Units,Value") {
            return makeError("BT-E01", "line 1", "unexpected header (expected Index,Timestep,datapoint_id,Name,KeyValue,Units,Value).");
        }

        const STEPS = 35040;
        const elec = new Float64Array(STEPS);
        let gas = null;
        let datapointId = null;
        let currentMeter = null;
        let elecCount = 0;
        let gasCount = 0;
        let seenGas = false;

        for (let lineNo = 2; lineNo <= lines.length; lineNo += 1) {
            const fields = splitCsvLine(lines[lineNo - 1]);
            if (fields.length !== 7) {
                return makeError("BT-E02", `line ${lineNo}`, `${fields.length} fields (expected 7).`);
            }
            const [idxStr, tsStr, dpId, name, keyVal, units, valStr] = fields;
            if ((name !== "Electricity:Facility" && name !== "NaturalGas:Facility") || keyVal !== "" || units !== "J" || !UUID_RE.test(dpId)) {
                return makeError("BT-E03", `line ${lineNo}`, `unexpected meter, key, unit or datapoint (${name}, '${keyVal}', ${units}, ${dpId}).`);
            }
            if (datapointId === null) datapointId = dpId;
            else if (dpId !== datapointId) {
                return makeError("BT-E03", `line ${lineNo}`, `datapoint_id '${dpId}' differs from '${datapointId}'.`);
            }

            if (name === "Electricity:Facility") {
                if (seenGas) return makeError("BT-E06", `line ${lineNo}`, "Electricity:Facility rows must come before NaturalGas:Facility.");
                currentMeter = "electricity";
                const expectedStep = elecCount;
                const parsedIdx = parseOptInt(idxStr);
                const expLabel = expectedBtapLabel(expectedStep);
                if (parsedIdx !== expectedStep || tsStr !== expLabel) {
                    return makeError("BT-E04", `line ${lineNo}`, `step ${idxStr} '${tsStr}' is not the expected 15-minute step ${expectedStep} (${expLabel}).`);
                }
                if (!CSV_NUM_RE.test(valStr.trim())) {
                    return makeError("BT-E05", `line ${lineNo}`, `value '${valStr}' is negative or not finite.`);
                }
                const val = Number(valStr.trim());
                if (!Number.isFinite(val) || val < 0) {
                    return makeError("BT-E05", `line ${lineNo}`, `value '${valStr}' is negative or not finite.`);
                }
                if (elecCount >= STEPS) return makeError("BT-E06", `line ${lineNo}`, "Electricity:Facility has more than 35040 steps.");
                elec[elecCount] = val / 3.6e6;
                elecCount += 1;
            } else {
                seenGas = true;
                if (gas === null) gas = new Float64Array(STEPS);
                currentMeter = "gas";
                const expectedStep = gasCount;
                const parsedIdx = parseOptInt(idxStr);
                const expLabel = expectedBtapLabel(expectedStep);
                if (parsedIdx !== expectedStep || tsStr !== expLabel) {
                    return makeError("BT-E04", `line ${lineNo}`, `step ${idxStr} '${tsStr}' is not the expected 15-minute step ${expectedStep} (${expLabel}).`);
                }
                if (!CSV_NUM_RE.test(valStr.trim())) {
                    return makeError("BT-E05", `line ${lineNo}`, `value '${valStr}' is negative or not finite.`);
                }
                const val = Number(valStr.trim());
                if (!Number.isFinite(val) || val < 0) {
                    return makeError("BT-E05", `line ${lineNo}`, `value '${valStr}' is negative or not finite.`);
                }
                if (gasCount >= STEPS) return makeError("BT-E06", `line ${lineNo}`, "NaturalGas:Facility has more than 35040 steps.");
                gas[gasCount] = val / 1e9;
                gasCount += 1;
            }
        }

        if (elecCount !== STEPS || (seenGas && gasCount !== STEPS)) {
            return makeError("BT-E06", "file",
                `needs Electricity:Facility first and 35040 steps per meter (found Electricity:Facility ${elecCount}${seenGas ? `, NaturalGas:Facility ${gasCount}` : ""}).`);
        }

        if (targetFuel === "gas" && !seenGas) {
            return makeError("BT-E06", "file", "This BTAP timestep.csv has Electricity:Facility only and no NaturalGas:Facility block.");
        }

        const chosenArr = targetFuel === "gas" ? gas : elec;
        const starts = new Float64Array(STEPS);
        const flags = new Uint8Array(STEPS);
        const srcRefs = new Uint32Array(STEPS);
        let total = 0;
        const baseSec = Date.UTC(2006, 0, 1, 0, 0, 0) / 1000;
        for (let k = 0; k < STEPS; k += 1) {
            starts[k] = baseSec + k * 900;
            srcRefs[k] = (targetFuel === "gas" ? STEPS : 0) + k + 2;
            total += chosenArr[k];
        }

        const warnings = ["Simulated BTAP timestep.csv (not cross-checked against output.xlsx)."];
        if (targetFuel === "gas") warnings.push("NaturalGas:Facility converted as GJ = J / 1e9 (higher heating value assumption).");

        return {
            ok: true,
            schema: "cis/1",
            source: {
                format: "btap",
                simulated: true,
                datapoint_id: datapointId,
                first_local: "2006-01-01 00:00:00",
                last_local: "2006-12-31 23:45:00",
                available_commodities: seenGas ? ["electricity", "gas"] : ["electricity"],
            },
            commodity: targetFuel === "gas" ? "natural_gas" : "electricity",
            direction: "import",
            unit: targetFuel === "gas" ? "GJ" : "kWh",
            delta_s: 900,
            clock: { basis: "standard_clock_label", tz: tzInfo.iana, std_offset_s: tzInfo.std_offset_s, observes_dst: Boolean(tzInfo.observes_dst), calendar_year: 2006 },
            start: starts,
            kwh: chosenArr,
            flag: flags,
            src_ref: srcRefs,
            counts: { present: STEPS, conflicted: 0, estimated_kwh: 0, total_kwh: total, estimated_share: 0, identical_duplicates: 0 },
            warnings,
        };
    }

    // ---------------------------------------------------------------------------------------------------------------
    // EnergyPlus ReadVarsESO eplusmtr.csv / eplusout.csv parser (EP-1..EP-11, D14)
    // ---------------------------------------------------------------------------------------------------------------
    function parseEnergyPlusCsvText(text, options) {
        const opts = options || {};
        const targetFuel = opts.fuel === "gas" ? "gas" : "electricity";
        const tzInfo = opts.tzInfo || { iana: "America/Toronto", std_offset_s: -18000, observes_dst: true };
        const declaredYear = Number(opts.declaredYear);
        const dstObserved = opts.dstObserved !== false;
        const noOnsiteGen = Boolean(opts.noOnsiteGen);
        const selectedColIndex = opts.selectedColIndex != null ? Number(opts.selectedColIndex) : null;
        const selectedSegmentIndex = opts.selectedSegmentIndex != null ? Number(opts.selectedSegmentIndex) : null;

        const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
        while (lines.length && lines[lines.length - 1] === "") lines.pop();
        if (lines.length < 2) return makeError("EP-E01", "file", "EnergyPlus CSV is empty.");
        if (lines.length - 1 > LIMITS.epMaxRows) {
            return makeError("CM-E01", "file", `EnergyPlus CSV exceeds ${LIMITS.epMaxRows.toLocaleString()} rows.`);
        }

        const header = splitCsvLine(lines[0]).map(h => h.trim());
        if (header.length > LIMITS.epMaxCols) {
            return makeError("CM-E01", "line 1", `Header has ${header.length} columns (limit ${LIMITS.epMaxCols}).`);
        }
        if (header[0] !== "Date/Time") {
            return makeError("EP-E01", "line 1", `Header cell 1 is '${header[0]}', expected 'Date/Time'.`);
        }

        const eligible = [];
        const rejectedCols = [];
        for (let c = 1; c < header.length; c += 1) {
            const h = header[c];
            if (!h) continue;
            if (/^Cumulative\b/i.test(h)) {
                rejectedCols.push({ code: "EP-E12", col: h, msg: `Column '${h}' is a Cumulative meter; only plain meters are accepted.` });
                continue;
            }
            const m = EP_COL_RE.exec(h);
            if (!m) {
                if (/Facility/i.test(h)) {
                    rejectedCols.push({ code: "EP-E04", col: h, msg: `Column '${h}': unit or frequency is not supported (only [J] with TimeStep or Hourly).` });
                }
                continue;
            }
            const meter = m[1];
            const freq = m[2];
            const fuel = (meter === "NaturalGas" || meter === "Gas") ? "gas" : "electricity";
            if (fuel === targetFuel) {
                eligible.push({ colIndex: c, header: h, meter, freq, fuel });
            }
        }

        if (eligible.length === 0) {
            if (rejectedCols.length === 1) {
                return makeError(rejectedCols[0].code, "line 1", rejectedCols[0].msg);
            }
            return makeError("EP-E02", "line 1",
                "No supported meter column for this fuel (expected Electricity/ElectricityPurchased/NaturalGas:Facility [J](TimeStep|Hourly)). ReadVarsESO writes at most 255 columns by default.");
        }

        if (eligible.length > 1 && selectedColIndex === null) {
            return makeError("EP-E03", "line 1",
                `${eligible.length} eligible columns found (${eligible.map(e => e.header).join(", ")}); choose one.`,
                { chooseColumn: true, columns: eligible });
        }

        const col = eligible.length === 1 ? eligible[0] : eligible.find(e => e.colIndex === selectedColIndex);
        if (!col) return makeError("EP-E03", "line 1", "Selected meter column was not found.");

        if (col.meter === "Electricity" && !noOnsiteGen) {
            return makeError("EP-E03", "column " + col.header,
                "Electricity:Facility measures total consumption rather than grid import when on-site generation is present; tick “No on-site generation” to confirm.",
                { needsNoOnsiteGen: true, column: col });
        }

        if (!Number.isInteger(declaredYear) || declaredYear < 1900 || declaredYear > 2100) {
            return makeError("EP-E09", "year", "Declare a 4-digit calendar year for this EnergyPlus file (ReadVarsESO Date/Time omits the year).",
                { needsDeclaredYear: true });
        }

        // Parse rows for the chosen column, enforcing EP-4, EP-5, EP-6, EP-7, EP-8, EP-9, EP-10.
        const rawEntries = [];
        let sawFeb29 = false;
        for (let r = 1; r < lines.length; r += 1) {
            const line = lines[r];
            if (line.length > LIMITS.epMaxRowBytes) {
                return makeError("CM-E01", `row ${r + 1}`, "Row exceeds 1 MiB limit.");
            }
            const cells = splitCsvLine(line);
            const dtRaw = cells[0] || "";
            const dm = EP_DT_RE.exec(dtRaw);
            if (!dm) {
                return makeError("EP-E05", `row ${r + 1}`,
                    `'${dtRaw}' is not the default EnergyPlus ' MM/DD  hh:mm:ss' end-of-interval format; ISO and beginning-of-interval variants cannot be told apart.`);
            }
            const mo = Number(dm[1]);
            const dy = Number(dm[2]);
            const hr = Number(dm[3]);
            const mn = Number(dm[4]);
            if (mo < 1 || mo > 12 || dy < 1 || dy > 31 || hr > 24 || mn > 59 || (hr === 24 && mn !== 0)) {
                return makeError("EP-E05", `row ${r + 1}`, `Invalid EnergyPlus date/time '${dtRaw}'.`);
            }
            if (r === 1 && hr === 0 && mn === 0) {
                return makeError("EP-E10", `row 2`, `First label '${dtRaw}' is 00:00:00; this is a beginning-of-interval export.`);
            }
            if (mo === 2 && dy === 29) sawFeb29 = true;

            const cellStr = (cells[col.colIndex] || "").trim();
            if (cellStr === "") {
                // In mixed-frequency files an Hourly column is blank on sub-hourly rows; for TimeStep any blank is EP-E07.
                if (col.freq === "TimeStep") {
                    return makeError("EP-E07", `row ${r + 1}, column '${col.header}'`, "empty cell (blank is not zero).");
                }
                continue;
            }
            if (!CSV_NUM_RE.test(cellStr)) {
                return makeError("EP-E08", `row ${r + 1}`, `value '${cellStr}' is negative or not finite.`);
            }
            const val = Number(cellStr);
            if (!Number.isFinite(val) || val < 0) {
                return makeError("EP-E08", `row ${r + 1}`, `value '${cellStr}' is negative or not finite.`);
            }
            // Convert end-of-interval label (MM/DD hh:mm where 24:00 = next day 00:00) into UTC seconds on declaredYear
            const endSec = Date.UTC(declaredYear, mo - 1, dy, hr, mn, 0) / 1000;
            rawEntries.push({ rowNo: r + 1, label: dtRaw.trim(), mo, dy, hr, mn, endSec, val });
        }

        if (rawEntries.length < 2) {
            return makeError("EP-E06", "file", "EnergyPlus file has fewer than 2 readings in the selected column.");
        }

        // EP-6 / EP-E09: Leap-year consistency
        const yearIsLeap = isLeapYear(declaredYear);
        if (sawFeb29 && !yearIsLeap) {
            return makeError("EP-E09", "year", `02/29 is present but ${declaredYear} is not leap.`);
        }
        // Only require 02/29 on a leap declared year if the data spans across Feb 28 -> Mar 1
        const spansFebMar = rawEntries.some(e => e.mo === 2 && e.dy === 28) && rawEntries.some(e => e.mo === 3 && e.dy === 1);
        if (yearIsLeap && spansFebMar && !sawFeb29) {
            return makeError("EP-E09", "year", `02/29 is absent but ${declaredYear} is leap.`);
        }

        // EP-7: Determine delta_s
        let deltaS = col.freq === "Hourly" ? 3600 : (rawEntries[1].endSec - rawEntries[0].endSec);
        if (!Number.isInteger(deltaS) || deltaS < 60 || 3600 % deltaS !== 0) {
            return makeError("EP-E06", "row 3", `Derived step ${deltaS} s is not a divisor of 3600 >= 60.`);
        }

        // EP-5: Split into contiguous segments (EnergyPlus concatenates design days + run period with no env column)
        const segments = [];
        let segStart = 0;
        for (let k = 1; k < rawEntries.length; k += 1) {
            if (rawEntries[k].endSec - rawEntries[k - 1].endSec !== deltaS) {
                segments.push(rawEntries.slice(segStart, k));
                segStart = k;
            }
        }
        segments.push(rawEntries.slice(segStart));

        let chosenSeg = null;
        if (segments.length === 1) {
            chosenSeg = segments[0];
        } else if (selectedSegmentIndex !== null && segments[selectedSegmentIndex]) {
            chosenSeg = segments[selectedSegmentIndex];
        } else {
            const fullYearSegs = segments.filter(s => (s.length * deltaS) / 86400 >= 360);
            if (fullYearSegs.length === 1) {
                chosenSeg = fullYearSegs[0];
            } else {
                const segInfo = segments.map((s, idx) => ({
                    index: idx,
                    rows: s.length,
                    days: Number(((s.length * deltaS) / 86400).toFixed(2)),
                    first_label: s[0].label,
                    last_label: s[s.length - 1].label,
                }));
                return makeError("EP-E06", "segments",
                    `Found ${segments.length} non-contiguous segments (design days and run periods share one CSV); choose a segment.`,
                    { chooseSegment: true, segments: segInfo });
            }
        }

        const n = chosenSeg.length;
        const starts = new Float64Array(n);
        const vals = new Float64Array(n);
        const flags = new Uint8Array(n);
        const srcRefs = new Uint32Array(n);
        const divisor = col.fuel === "gas" ? 1e9 : 3.6e6;
        let total = 0;
        for (let k = 0; k < n; k += 1) {
            starts[k] = chosenSeg[k].endSec - deltaS; // EP-4: interval start = end label - delta
            const v = chosenSeg[k].val / divisor;
            vals[k] = v;
            srcRefs[k] = chosenSeg[k].rowNo;
            total += v;
        }

        const firstD = new Date(starts[0] * 1000);
        const lastD = new Date(starts[n - 1] * 1000);
        const fmtStd = (d) => `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())} ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}:${pad2(d.getUTCSeconds())}`;

        const warnings = ["Simulated EnergyPlus ReadVarsESO CSV (standard-time timestamps)."];
        if (col.fuel === "gas") warnings.push("NaturalGas:Facility converted as GJ = J / 1e9 (higher heating value assumption).");

        return {
            ok: true,
            schema: "cis/1",
            source: {
                format: "energyplus",
                simulated: true,
                column: col.header,
                first_local: fmtStd(firstD),
                last_local: fmtStd(lastD),
                segments_in_file: segments.length,
            },
            commodity: col.fuel === "gas" ? "natural_gas" : "electricity",
            direction: "import",
            unit: col.fuel === "gas" ? "GJ" : "kWh",
            delta_s: deltaS,
            clock: { basis: "standard_clock_label", tz: tzInfo.iana, std_offset_s: tzInfo.std_offset_s, observes_dst: dstObserved, calendar_year: declaredYear },
            start: starts,
            kwh: vals,
            flag: flags,
            src_ref: srcRefs,
            counts: { present: n, conflicted: 0, estimated_kwh: 0, total_kwh: total, estimated_share: 0, identical_duplicates: 0 },
            warnings,
        };
    }

    // ---------------------------------------------------------------------------------------------------------------
    // Scenario-year mapping (Modes P and C; §3, D12, SY-1..SY-9)
    // ---------------------------------------------------------------------------------------------------------------
    function mapScenarioYear(cis, mode, targetYear) {
        if (!mode || mode === "P") {
            return { ok: true, mode: "P", yearShift: 0, sourceYear: cis.clock.calendar_year, scenarioYear: cis.clock.calendar_year, cis };
        }
        if (mode !== "C") {
            return makeError("SY-E01", "scenario year", `Scenario mode '${mode}' is not supported (only Mode P pass-through and Mode C calendar-equivalent).`);
        }
        const tgt = Number(targetYear);
        if (!Number.isInteger(tgt) || tgt < 1900 || tgt > 2100) {
            return makeError("SY-E02", "scenario year", "Enter a valid 4-digit target scenario year for Mode C.");
        }
        // Determine source civil year from first valid reading
        let srcYear = cis.clock.calendar_year;
        if (!srcYear) {
            const p = cis.clock.basis === "utc_instant" ? getLocalParts(cis.start[0], cis.clock.tz) : { year: new Date(cis.start[0] * 1000).getUTCFullYear() };
            srcYear = p.year;
        }
        if (jan1Weekday(srcYear) !== jan1Weekday(tgt) || isLeapYear(srcYear) !== isLeapYear(tgt)) {
            const equiv = equivalentYears(srcYear, 2015, 2060);
            return makeError("SY-E03", "scenario year",
                `Year ${tgt} is not calendar-equivalent to ${srcYear} (Jan 1 weekday or leap status differs). Equivalent years for ${srcYear}: ${equiv.join(", ")}.`,
                { equivalentYears: equiv });
        }
        // Calendar-equivalent bijection: every month/day/weekday/DST rule aligns exactly; energy is conserved 100%.
        return { ok: true, mode: "C", yearShift: tgt - srcYear, sourceYear: srcYear, scenarioYear: tgt, cis };
    }

    // ---------------------------------------------------------------------------------------------------------------
    // Monthly aggregation, DST-exact completeness, Ontario OEB TOU bucketing & demand-peak derivation (D5, 186, 187)
    // ---------------------------------------------------------------------------------------------------------------
    function findUtcMonthBoundary(year, month, timeZone) {
        // Find exact UTC second where local wall clock reaches YYYY-MM-01 00:00:00 in timeZone.
        let guess = Date.UTC(year, month - 1, 1, 5, 0, 0) / 1000;
        for (let iter = 0; iter < 5; iter += 1) {
            const p = getLocalParts(guess, timeZone);
            const want = Date.UTC(year, month - 1, 1, 0, 0, 0) / 1000;
            const got = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) / 1000;
            const diff = want - got;
            if (diff === 0) break;
            guess += diff;
        }
        return guess;
    }

    // Ontario statutory holidays observed by OEB RPP TOU / ULO (New Year's, Family Day, Good Friday, Victoria Day,
    // Canada Day, Civic Holiday, Labour Day, Thanksgiving, Christmas, Boxing Day; weekday observance when on weekend).
    function easterSunday(year) {
        const a = year % 19;
        const b = Math.floor(year / 100);
        const c = year % 100;
        const d = Math.floor(b / 4);
        const e = b % 4;
        const f = Math.floor((b + 8) / 25);
        const g = Math.floor((b - f + 1) / 3);
        const h = (19 * a + b - d - g + 15) % 30;
        const i = Math.floor(c / 4);
        const k = c % 4;
        const l = (32 + 2 * e + 2 * i - h - k) % 7;
        const m = Math.floor((a + 11 * h + 22 * l) / 451);
        const month = Math.floor((h + l - 7 * m + 114) / 31);
        const day = ((h + l - 7 * m + 114) % 31) + 1;
        return new Date(Date.UTC(year, month - 1, day));
    }

    function nthWeekday(year, month, weekday, n) {
        const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
        const day = 1 + ((weekday - first + 7) % 7) + (n - 1) * 7;
        return `${year}-${pad2(month)}-${pad2(day)}`;
    }

    function ontarioHolidays(year) {
        const set = new Set();
        const observe = (m, d) => {
            const dt = new Date(Date.UTC(year, m - 1, d));
            const wd = dt.getUTCDay();
            if (wd === 6) dt.setUTCDate(dt.getUTCDate() + 2);
            else if (wd === 0) dt.setUTCDate(dt.getUTCDate() + 1);
            set.add(`${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`);
        };
        observe(1, 1); // New Year's
        if (year >= 2008) set.add(nthWeekday(year, 2, 1, 3)); // Family Day (3rd Mon Feb)
        const gf = easterSunday(year);
        gf.setUTCDate(gf.getUTCDate() - 2);
        set.add(`${gf.getUTCFullYear()}-${pad2(gf.getUTCMonth() + 1)}-${pad2(gf.getUTCDate())}`); // Good Friday
        // Victoria Day: Monday on or before May 24
        const may24 = new Date(Date.UTC(year, 4, 24));
        may24.setUTCDate(24 - ((may24.getUTCDay() + 6) % 7));
        set.add(`${may24.getUTCFullYear()}-${pad2(may24.getUTCMonth() + 1)}-${pad2(may24.getUTCDate())}`);
        observe(7, 1); // Canada Day
        set.add(nthWeekday(year, 8, 1, 1)); // Civic Holiday (1st Mon Aug)
        set.add(nthWeekday(year, 9, 1, 1)); // Labour Day (1st Mon Sep)
        set.add(nthWeekday(year, 10, 1, 2)); // Thanksgiving (2nd Mon Oct)
        // Christmas & Boxing Day observance
        const dec25 = new Date(Date.UTC(year, 11, 25)).getUTCDay();
        if (dec25 === 6) { set.add(`${year}-12-27`); set.add(`${year}-12-28`); }
        else if (dec25 === 0) { set.add(`${year}-12-26`); set.add(`${year}-12-27`); }
        else if (dec25 === 5) { set.add(`${year}-12-25`); set.add(`${year}-12-28`); }
        else { set.add(`${year}-12-25`); set.add(`${year}-12-26`); }
        return set;
    }

    // North American DST bounds (2nd Sunday March 02:00 -> 1st Sunday November 02:00) for standard-clock simulations (D13).
    function isInsideDst(year, month, day, hour) {
        if (month < 3 || month > 11) return false;
        if (month > 3 && month < 11) return true;
        if (month === 3) {
            const firstWd = new Date(Date.UTC(year, 2, 1)).getUTCDay();
            const secondSun = 1 + ((7 - firstWd) % 7) + 7;
            return day > secondSun || (day === secondSun && hour >= 2);
        }
        const firstWd = new Date(Date.UTC(year, 10, 1)).getUTCDay();
        const firstSun = 1 + ((7 - firstWd) % 7);
        return day < firstSun || (day === firstSun && hour < 1);
    }

    function ontarioTouPeriod(year, month, day, hour, holidays, isUlo) {
        const wd = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
        const dateKey = `${year}-${pad2(month)}-${pad2(day)}`;
        const isOffDay = wd === 0 || wd === 6 || holidays.has(dateKey);
        if (isUlo) {
            if (hour >= 23 || hour < 7) return "ultra-low-overnight";
            if (isOffDay) return "off-peak";
            if (hour >= 16 && hour < 21) return "on-peak";
            return "mid-peak";
        }
        if (isOffDay || hour >= 19 || hour < 7) return "off-peak";
        const isWinter = month >= 11 || month <= 4;
        if (isWinter) {
            return (hour >= 7 && hour < 11) || (hour >= 17 && hour < 19) ? "on-peak" : "mid-peak";
        }
        return hour >= 11 && hour < 17 ? "on-peak" : "mid-peak";
    }

    function aggregateMonths(mapping, options) {
        const opts = options || {};
        const cis = mapping.cis;
        const deltaS = cis.delta_s;
        const deltaMin = deltaS / 60;
        const demandIntervalMin = opts.demandIntervalMinutes != null ? Number(opts.demandIntervalMinutes) : null;
        const allowCoarserLowerBound = Boolean(opts.allowCoarserLowerBound);
        const touMode = opts.touMode || null; // null | "on_tou" | "on_ulo"
        const isUtc = cis.clock.basis === "utc_instant";
        const timeZone = cis.clock.tz;
        const yearShift = mapping.yearShift || 0;

        const monthsMap = new Map();
        const holidayCache = new Map();
        const getHolidays = (y) => {
            if (!holidayCache.has(y)) holidayCache.set(y, ontarioHolidays(y));
            return holidayCache.get(y);
        };

        // Determine peak derivation rule (owner decisions 186 and 187).
        let peakMode = "none";
        if (demandIntervalMin !== null && cis.commodity === "electricity") {
            if (deltaMin <= demandIntervalMin && demandIntervalMin % deltaMin === 0) {
                peakMode = "exact_block";
            } else if (deltaMin > demandIntervalMin) {
                peakMode = allowCoarserLowerBound ? "coarser_lower_bound" : "coarser_blocked";
            } else {
                // Non-dividing finer interval (e.g. 15-min file vs 32-min New Westminster ceiling):
                // 30-min block is <= 32 min (conservative); if deltaMin <= demandIntervalMin, use floor(N/delta)*delta.
                peakMode = deltaMin <= demandIntervalMin ? "exact_block" : (allowCoarserLowerBound ? "coarser_lower_bound" : "coarser_blocked");
            }
        }
        const blockS = demandIntervalMin ? Math.max(deltaS, Math.floor(demandIntervalMin / deltaMin) * deltaS) : deltaS;

        let sourceSum = 0;
        let mappedSum = 0;

        for (let k = 0; k < cis.start.length; k += 1) {
            const s = cis.start[k];
            const f = cis.flag[k];
            const v = cis.kwh[k];
            let y, m, d, hr, mn;
            if (isUtc) {
                const p = getLocalParts(s, timeZone);
                y = p.year + yearShift;
                m = p.month;
                d = p.day;
                hr = p.hour;
                mn = p.minute;
            } else {
                const dt = new Date(s * 1000);
                y = dt.getUTCFullYear() + yearShift;
                m = dt.getUTCMonth() + 1;
                d = dt.getUTCDate();
                hr = dt.getUTCHours();
                mn = dt.getUTCMinutes();
            }
            const key = `${y}-${pad2(m)}`;
            let bucket = monthsMap.get(key);
            if (!bucket) {
                const actualDays = daysInMonth(y, m);
                let expectedSlots;
                if (isUtc) {
                    const srcY = y - yearShift;
                    const startUtc = findUtcMonthBoundary(srcY, m, timeZone);
                    const nextY = m === 12 ? srcY + 1 : srcY;
                    const nextM = m === 12 ? 1 : m + 1;
                    const endUtc = findUtcMonthBoundary(nextY, nextM, timeZone);
                    expectedSlots = Math.round((endUtc - startUtc) / deltaS);
                } else {
                    expectedSlots = Math.round((actualDays * 86400) / deltaS);
                }
                bucket = {
                    key, year: y, month: m, days: actualDays,
                    expected_slots: expectedSlots, present_valid: 0, conflicted: 0,
                    estimated_kwh: 0, total: 0,
                    tou: touMode ? {} : null,
                    blockSums: (peakMode === "exact_block" || peakMode === "coarser_lower_bound") ? new Map() : null,
                };
                monthsMap.set(key, bucket);
            }

            if (f & FLAG_CONFLICTED) {
                bucket.conflicted += 1;
                continue;
            }
            sourceSum += v;
            mappedSum += v;
            bucket.present_valid += 1;
            bucket.total += v;
            if (f & FLAG_ESTIMATED) bucket.estimated_kwh += v;

            if (touMode) {
                let clockHr = hr;
                let clockDay = d;
                let clockMonth = m;
                let clockYear = y;
                // Decision 95/112 & D13: standard-time simulation applies +1 h clock shift during DST for tariff clock rules.
                if (!isUtc && cis.clock.observes_dst && isInsideDst(y, m, d, hr)) {
                    const shifted = new Date(Date.UTC(y, m - 1, d, hr + 1, mn));
                    clockYear = shifted.getUTCFullYear();
                    clockMonth = shifted.getUTCMonth() + 1;
                    clockDay = shifted.getUTCDate();
                    clockHr = shifted.getUTCHours();
                }
                const period = ontarioTouPeriod(clockYear, clockMonth, clockDay, clockHr, getHolidays(clockYear), touMode === "on_ulo");
                bucket.tou[period] = (bucket.tou[period] || 0) + v;
            }

            if (bucket.blockSums) {
                const slot = peakMode === "exact_block" ? Math.floor((s + cis.clock.std_offset_s) / blockS) : s;
                bucket.blockSums.set(slot, (bucket.blockSums.get(slot) || 0) + v);
            }
        }

        const months = Array.from(monthsMap.values()).sort((a, b) => a.key.localeCompare(b.key)).map(b => {
            const missing = Math.max(0, b.expected_slots - b.present_valid - b.conflicted);
            const complete = b.present_valid === b.expected_slots && b.conflicted === 0;
            let peakKw = null;
            if (complete && b.blockSums && b.blockSums.size > 0) {
                const denomHours = (peakMode === "exact_block" ? blockS : deltaS) / 3600;
                let maxE = 0;
                for (const val of b.blockSums.values()) if (val > maxE) maxE = val;
                peakKw = maxE / denomHours;
            }
            let touConservationOk = true;
            if (b.tou) {
                const touSum = Object.values(b.tou).reduce((a, x) => a + x, 0);
                touConservationOk = Math.abs(touSum - b.total) <= 1e-9 * Math.max(1, b.total);
            }
            return {
                key: b.key,
                year: b.year,
                month: b.month,
                days: b.days,
                expected_slots: b.expected_slots,
                present_valid: b.present_valid,
                missing_slots: missing,
                conflicted_slots: b.conflicted,
                complete,
                total: b.total,
                estimated_kwh: b.estimated_kwh,
                estimated_share: b.total > 0 ? b.estimated_kwh / b.total : 0,
                tou: b.tou,
                tou_conservation_ok: touConservationOk,
                peak_kw: peakKw,
                peak_mode: peakMode,
                peak_is_lower_bound: peakMode === "coarser_lower_bound",
            };
        });

        const conservationOk = Math.abs(sourceSum - mappedSum) <= 1e-9 * Math.max(1, sourceSum);
        return {
            ok: true,
            mode: mapping.mode,
            source_year: mapping.sourceYear,
            scenario_year: mapping.scenarioYear,
            peak_mode: peakMode,
            demand_interval_minutes: demandIntervalMin,
            file_interval_minutes: deltaMin,
            conservation_ok: conservationOk && months.every(m => m.tou_conservation_ok),
            months,
        };
    }

    const api = Object.freeze({
        LIMITS,
        checkArchiveMagic,
        decodeUtf8Strict,
        isLeapYear,
        equivalentYears,
        parseGreenButtonText,
        parseBtapCsvText,
        parseEnergyPlusCsvText,
        mapScenarioYear,
        aggregateMonths,
    });

    root.CanadaUtilityCalcIntervals = api;
    if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof self !== "undefined" ? self : (typeof window !== "undefined" ? window : globalThis));
