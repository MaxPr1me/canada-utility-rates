// Web Worker for streaming interval-file parsing (RS-1..RS-5, owner decisions 185-189).
// Keeps large Green Button XML / BTAP / EnergyPlus parses off the main thread, reports progress,
// and supports immediate cancellation via worker.terminate() with zero persistent state.
/* global importScripts, self, CanadaUtilityCalcIntervals */
"use strict";

importScripts("calc-intervals.js");

const CHUNK_LIMIT = 1024 * 1024; // 1 MiB streaming chunks (RS-2)

async function readBlobChunked(file, maxBytes) {
    if (file.size > maxBytes) {
        const mb = (file.size / (1024 * 1024)).toFixed(1);
        const capMb = Math.round(maxBytes / (1024 * 1024));
        return { ok: false, code: "CM-E01", location: "file", message: `File is ${mb} MB; the limit is ${capMb} MB.` };
    }
    const reader = file.stream().getReader();
    const chunks = [];
    let received = 0;
    let lastReport = 0;
    let checkedMagic = false;

    while (true) {
        const step = await reader.read();
        if (step.done) break;
        const buf = step.value;
        if (!checkedMagic && buf.length >= 4) {
            checkedMagic = true;
            const magicErr = CanadaUtilityCalcIntervals.checkArchiveMagic(buf);
            if (magicErr) {
                try { await reader.cancel(); } catch (_e) { /* ignore */ }
                return magicErr;
            }
        }
        received += buf.byteLength;
        if (received > maxBytes) {
            try { await reader.cancel(); } catch (_e) { /* ignore */ }
            const mb = (received / (1024 * 1024)).toFixed(1);
            const capMb = Math.round(maxBytes / (1024 * 1024));
            return { ok: false, code: "CM-E01", location: "file", message: `File is ${mb} MB; the limit is ${capMb} MB.` };
        }
        chunks.push(buf);
        const now = Date.now();
        if (now - lastReport >= 200) {
            lastReport = now;
            self.postMessage({ type: "progress", received, total: file.size });
        }
    }

    // Reassemble bytes and decode strictly as UTF-8 (CM-E02).
    const all = new Uint8Array(received);
    let offset = 0;
    for (const c of chunks) {
        all.set(c, offset);
        offset += c.byteLength;
    }
    return CanadaUtilityCalcIntervals.decodeUtf8Strict(all);
}

self.onmessage = async (event) => {
    const msg = event.data || {};
    if (msg.type !== "parse") return;
    const format = msg.format;
    const file = msg.file;
    const options = msg.options || {};
    const maxBytes = format === "btap"
        ? CanadaUtilityCalcIntervals.LIMITS.btapBytes
        : (format === "energyplus" ? CanadaUtilityCalcIntervals.LIMITS.energyPlusBytes : CanadaUtilityCalcIntervals.LIMITS.gbBytes);

    try {
        self.postMessage({ type: "progress", received: 0, total: file ? file.size : 0 });
        const decoded = await readBlobChunked(file, maxBytes);
        if (!decoded.ok) {
            self.postMessage({ type: "result", result: decoded });
            return;
        }
        self.postMessage({ type: "progress", received: file.size, total: file.size, phase: "parsing" });

        let cis;
        if (format === "green_button") cis = CanadaUtilityCalcIntervals.parseGreenButtonText(decoded.text, options);
        else if (format === "btap") cis = CanadaUtilityCalcIntervals.parseBtapCsvText(decoded.text, options);
        else if (format === "energyplus") cis = CanadaUtilityCalcIntervals.parseEnergyPlusCsvText(decoded.text, options);
        else cis = { ok: false, code: "CM-E00", location: "format", message: "Unsupported file format." };

        if (!cis.ok) {
            self.postMessage({ type: "result", result: cis });
            return;
        }

        const mapped = CanadaUtilityCalcIntervals.mapScenarioYear(cis, options.scenarioMode || "P", options.scenarioYear);
        if (!mapped.ok) {
            self.postMessage({ type: "result", result: mapped });
            return;
        }

        const agg = CanadaUtilityCalcIntervals.aggregateMonths(mapped, {
            demandIntervalMinutes: options.demandIntervalMinutes,
            allowCoarserLowerBound: Boolean(options.allowCoarserLowerBound),
            touMode: options.touMode || null,
        });

        self.postMessage({
            type: "result",
            result: {
                ok: true,
                source: cis.source,
                commodity: cis.commodity,
                unit: cis.unit,
                delta_s: cis.delta_s,
                clock: cis.clock,
                counts: cis.counts,
                warnings: cis.warnings,
                aggregation: agg,
            },
        });
    } catch (err) {
        self.postMessage({
            type: "result",
            result: { ok: false, code: "CM-E99", location: "worker", message: err && err.message ? err.message : String(err) },
        });
    }
};
