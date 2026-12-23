/*
 * Calculator pricing engine (owner decision 183, 2026-12-11).
 *
 * A JavaScript port of the per-record pricing in pipeline/representative_models.py
 * (_context, _prepare, _select_variants, _price, the tax lines, the territorial
 * after-subsidy path and record_monthly_cost). Project brief, section 10: reuse the
 * existing pricing rules and prove parity; tests/test_calc_engine_parity.py prices
 * every frozen fixture record in both engines and requires identical JSON results,
 * floats equal bit for bit. A change to the Python pricing rules must be mirrored here.
 *
 * Pure functions only: the records and the data/models/*.json documents are passed
 * in as arguments; nothing is fetched, stored or logged (the site's Content Security
 * Policy also forbids eval and new Function).
 */
(function (root) {
  "use strict";

  // ---------------------------------------------------------------------------------------------------------------
  // Errors, bilingual texts and Python value semantics
  // ---------------------------------------------------------------------------------------------------------------

  // Raised where Python would raise, or where the port cannot prove it behaves like Python (an unsupported regular
  // expression): the public functions turn it into a not-computable result instead of guessing (fail closed).
  class EngineError extends Error {
    constructor(message) {
      super(message);
      this.name = "CalcEngineError";
    }
  }

  // pipeline.representative_models._EnFr: an English text carrying its French. toJSON keeps JSON output identical to
  // Python's (the English string); frenchOf() reads the French back.
  class EnFr {
    constructor(en, fr) {
      this.en = String(en);
      this.fr = fr === undefined ? null : fr;
    }
    toString() {
      return this.en;
    }
    toJSON() {
      return this.en;
    }
  }

  const enfr = (en, fr) => new EnFr(en, fr);

  function frenchOf(text) {
    return text instanceof EnFr && typeof text.fr === "string" && text.fr ? text.fr : null;
  }

  function frenchJoin(texts, separator) {
    const parts = texts.map(frenchOf);
    return parts.length && parts.every(Boolean) ? parts.join(separator) : null;
  }

  const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const isStr = (v) => typeof v === "string" || v instanceof EnFr;
  const txt = (v) => (v instanceof EnFr ? v.en : v);
  const isList = (v) => Array.isArray(v);
  const isDict = (v) => v !== null && typeof v === "object" && !Array.isArray(v) && !(v instanceof EnFr);
  // isinstance(v, (int, float)): JSON numbers, and bool, which Python counts as int.
  const isIntOrFloat = (v) => typeof v === "number" || typeof v === "boolean";

  function truthy(v) {
    if (v === null || v === undefined || v === false) return false;
    if (v === true) return true;
    if (typeof v === "number") return v !== 0; // NaN is true in Python
    if (typeof v === "string") return v.length > 0;
    if (v instanceof EnFr) return v.en.length > 0;
    if (Array.isArray(v)) return v.length > 0;
    if (v instanceof Map || v instanceof Set) return v.size > 0;
    if (typeof v === "object") return Object.keys(v).length > 0;
    return Boolean(v);
  }

  const or = (a, b) => (truthy(a) ? a : b);

  // dict.get: Python raises AttributeError on a non-dict, so this throws instead of returning a default.
  function get(obj, key, dflt) {
    if (obj === null || obj === undefined) throw new EngineError(`'NoneType' object has no attribute 'get' (${key})`);
    if (!isDict(obj)) throw new EngineError(`object has no attribute 'get' (${key})`);
    if (hasOwn(obj, key) && obj[key] !== undefined) return obj[key];
    return dflt === undefined ? null : dflt;
  }

  const has = (obj, key) => isDict(obj) && hasOwn(obj, key) && obj[key] !== undefined;

  // dict.get(key) for a key of any type: a JSON object holds only str keys, so any other key is absent.
  function dget(obj, key, dflt) {
    if (!isDict(obj)) throw new EngineError("object has no attribute 'get'");
    return isStr(key) ? get(obj, txt(key), dflt) : dflt === undefined ? null : dflt;
  }

  function pyEq(a, b) {
    if (a === b) return true;
    if (a === undefined) a = null;
    if (b === undefined) b = null;
    if (a === null || b === null) return a === b;
    if (isStr(a) && isStr(b)) return txt(a) === txt(b);
    if (isIntOrFloat(a) && isIntOrFloat(b)) return Number(a) === Number(b);
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => pyEq(x, b[i]));
    if (isDict(a) && isDict(b)) {
      const ka = Object.keys(a).filter((k) => a[k] !== undefined);
      const kb = Object.keys(b).filter((k) => b[k] !== undefined);
      return ka.length === kb.length && ka.every((k) => hasOwn(b, k) && pyEq(a[k], b[k]));
    }
    return false;
  }

  // x in container: a substring test for str, membership for a list, a key test for a dict.
  function pyIn(x, container) {
    if (isStr(container)) {
      if (!isStr(x)) throw new EngineError("'in <string>' requires string as left operand");
      return txt(container).includes(txt(x));
    }
    if (Array.isArray(container)) return container.some((y) => pyEq(x, y));
    if (isDict(container)) return isStr(x) && hasOwn(container, txt(x)) && container[txt(x)] !== undefined;
    if (container instanceof Set) return Array.from(container).some((y) => pyEq(x, y));
    throw new EngineError("argument of type is not iterable");
  }

  // Python orders str by code point; JavaScript's default sort compares UTF-16 units.
  function cmpCodePoints(a, b) {
    if (a === b) return 0;
    const ia = a[Symbol.iterator]();
    const ib = b[Symbol.iterator]();
    for (;;) {
      const x = ia.next();
      const y = ib.next();
      if (x.done) return y.done ? 0 : -1;
      if (y.done) return 1;
      if (x.value !== y.value) return x.value.codePointAt(0) < y.value.codePointAt(0) ? -1 : 1;
    }
  }

  function pyCmp(a, b) {
    if (isStr(a) && isStr(b)) return cmpCodePoints(txt(a), txt(b));
    if (isIntOrFloat(a) && isIntOrFloat(b)) {
      const x = Number(a);
      const y = Number(b);
      return x < y ? -1 : x > y ? 1 : 0;
    }
    if (Array.isArray(a) && Array.isArray(b)) {
      const n = Math.min(a.length, b.length);
      for (let i = 0; i < n; i += 1) {
        if (!pyEq(a[i], b[i])) return pyCmp(a[i], b[i]);
      }
      return a.length < b.length ? -1 : a.length > b.length ? 1 : 0;
    }
    throw new EngineError("'<' not supported between these types");
  }

  // sorted(values, key=...): stable, Python ordering.
  function pySorted(values, key) {
    const rows = Array.from(values, (v, i) => [key ? key(v) : v, i, v]);
    rows.sort((p, q) => pyCmp(p[0], q[0]) || p[1] - q[1]);
    return rows.map((row) => row[2]);
  }

  // max(a, b) and min(a, b) keep the first argument unless the second is strictly greater (smaller); this matters for
  // signed zeros, which Math.max and Math.min treat differently.
  const pyMax = (a, b) => (b > a ? b : a);
  const pyMin = (a, b) => (b < a ? b : a);

  // str.isspace() and the re module's \s (they are the same set, checked against Python 3.11 and 3.12).
  const PY_SPACE = "\\t\\n\\v\\f\\r\\x1c-\\x20\\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000";
  const STRIP_RE = new RegExp(`^[${PY_SPACE}]+|[${PY_SPACE}]+$`, "gu");
  const SPACE_RUN_RE = new RegExp(`[${PY_SPACE}]+`, "gu");
  const pyStrip = (s) => txt(s).replace(STRIP_RE, "");
  const pyLower = (s) => txt(s).toLowerCase();
  // re.sub(r"\s+", " ", (value or "").strip().lower()): how the engine normalises a unit text.
  const normUnit = (value) => pyLower(pyStrip(or(value, ""))).replace(SPACE_RUN_RE, " ");

  function rstripChars(s, chars) {
    let end = s.length;
    while (end > 0 && chars.includes(s[end - 1])) end -= 1;
    return s.slice(0, end);
  }

  // float(x) for JSON values: numbers, bool and numeric strings; anything else raises in Python.
  const FLOAT_TEXT = /^[+-]?(?:(?:\d(?:_?\d)*)(?:\.(?:\d(?:_?\d)*)?)?|\.\d(?:_?\d)*)(?:[eE][+-]?\d(?:_?\d)*)?$/;
  function pyFloat(v) {
    if (typeof v === "number") return v;
    if (typeof v === "boolean") return v ? 1 : 0;
    if (isStr(v)) {
      const text = pyStrip(v);
      if (FLOAT_TEXT.test(text)) return Number(text.replace(/_/g, ""));
      const word = text.toLowerCase().replace(/^[+-]/, "");
      if (word === "inf" || word === "infinity") return text.startsWith("-") ? -Infinity : Infinity;
      if (word === "nan") return NaN;
      throw new EngineError(`could not convert string to float: '${txt(v)}'`);
    }
    throw new EngineError("float() argument must be a string or a real number");
  }

  // int(x) for a JSON number, bool or decimal string (truncates a float toward zero, as Python does).
  function pyInt(v) {
    if (typeof v === "boolean") return v ? 1 : 0;
    if (typeof v === "number") {
      if (!Number.isFinite(v)) throw new EngineError("cannot convert float NaN or infinity to integer");
      return Math.trunc(v) === 0 ? 0 : Math.trunc(v);
    }
    if (isStr(v)) {
      const text = pyStrip(v);
      if (/^[+-]?\d(?:_?\d)*$/.test(text)) return Number(text.replace(/_/g, ""));
      throw new EngineError(`invalid literal for int() with base 10: '${txt(v)}'`);
    }
    throw new EngineError("int() argument must be a string or a number");
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Exact binary floating point: math.fsum, round() and float formatting, bit for bit as CPython
  // ---------------------------------------------------------------------------------------------------------------

  const BITS = new DataView(new ArrayBuffer(8));

  // A finite double as (-1)^neg * mant * 2^exp, read from its bits (mant a BigInt).
  function decompose(x) {
    BITS.setFloat64(0, x);
    const hi = BITS.getUint32(0);
    const lo = BITS.getUint32(4);
    const biased = (hi >>> 20) & 0x7ff;
    let mant = (BigInt(hi & 0xfffff) << 32n) | BigInt(lo);
    let exp = -1074;
    if (biased !== 0) {
      mant |= 1n << 52n;
      exp = biased - 1075;
    }
    return { neg: hi >>> 31 === 1, mant, exp };
  }

  // 2^e built from its bits, so it is exact (including the subnormal range).
  function pow2(e) {
    if (e < -1074 || e > 1023) throw new EngineError("power of two outside the double range");
    BITS.setUint32(0, 0);
    BITS.setUint32(4, 0);
    if (e >= -1022) {
      BITS.setUint32(0, ((e + 1023) << 20) >>> 0);
    } else {
      const bit = e + 1074;
      if (bit >= 32) BITS.setUint32(0, (1 << (bit - 32)) >>> 0);
      else BITS.setUint32(4, 2 ** bit);
    }
    return BITS.getFloat64(0);
  }

  const bitLength = (n) => (n === 0n ? 0 : n.toString(2).length);

  // m * 2^e (m >= 0n) rounded once to the nearest double, ties to even; overflow raises as Python's OverflowError.
  function scaledToDouble(m, e, negative) {
    if (m === 0n) return negative ? -0 : 0;
    let shift = bitLength(m) - 53;
    if (e + shift < -1074) shift = -1074 - e;
    if (shift > 0) {
      const s = BigInt(shift);
      const rest = m & ((1n << s) - 1n);
      const half = 1n << (s - 1n);
      m >>= s;
      if (rest > half || (rest === half && (m & 1n) === 1n)) m += 1n;
      e += shift;
    }
    if (m === 0n) return negative ? -0 : 0;
    if (bitLength(m) + e > 1024) throw new EngineError("float overflow");
    const value = Number(m) * pow2(e);
    if (!Number.isFinite(value)) throw new EngineError("float overflow");
    return negative ? -value : value;
  }

  // num / den (positive BigInts) correctly rounded: the quotient keeps at least 55 bits and a sticky bit for the rest.
  function ratioToDouble(num, den, negative) {
    if (num === 0n) return negative ? -0 : 0;
    const s = 55 - (bitLength(num) - bitLength(den));
    const n = s > 0 ? num << BigInt(s) : num;
    const d = s < 0 ? den << BigInt(-s) : den;
    const q = n / d;
    const sticky = n % d !== 0n ? 1n : 0n;
    return scaledToDouble((q << 1n) | sticky, -(s + 1), negative);
  }

  // math.fsum (Python 3.11 and 3.12): the exact sum rounded once (ties to even); an all-zero or empty sum is +0.0;
  // infinities and NaN follow CPython's special-value rules. CPython raises on intermediate overflow; this raises
  // when a prefix of the exact sum overflows, the same outcome for every sum a tariff can produce.
  function fsum(values) {
    let posInf = false;
    let negInf = false;
    let nan = false;
    const parts = [];
    let minExp = Infinity;
    let magnitude = 0;
    for (const v of values) {
      if (typeof v !== "number") throw new EngineError("must be real number");
      if (Number.isNaN(v)) nan = true;
      else if (v === Infinity) posInf = true;
      else if (v === -Infinity) negInf = true;
      else if (v !== 0) {
        const d = decompose(v);
        parts.push(d);
        if (d.exp < minExp) minExp = d.exp;
        magnitude += Math.abs(v);
      }
    }
    if (posInf && negInf) throw new EngineError("-inf + inf in fsum");
    if (nan) return NaN;
    if (posInf) return Infinity;
    if (negInf) return -Infinity;
    if (!parts.length) return 0;
    const check = !(magnitude < 2 ** 1020);
    const limit = check ? (1n << BigInt(1024 - minExp)) - (1n << BigInt(970 - minExp)) : 0n;
    let acc = 0n;
    for (const d of parts) {
      const term = d.mant << BigInt(d.exp - minExp);
      acc += d.neg ? -term : term;
      if (check && (acc < 0n ? -acc : acc) >= limit) throw new EngineError("intermediate overflow in fsum");
    }
    if (acc === 0n) return 0;
    return scaledToDouble(acc < 0n ? -acc : acc, minExp, acc < 0n);
  }

  // round(x, ndigits) for a float and 0 <= ndigits: CPython rounds the exact binary value to ndigits decimals, ties to
  // even, then reads the decimal back correctly rounded. Never Math.round or toFixed.
  function pyRound(x, ndigits) {
    if (!Number.isInteger(ndigits) || ndigits < 0) throw new EngineError("pyRound supports ndigits >= 0 only");
    if (!Number.isFinite(x) || x === 0 || ndigits > 323) return x;
    const d = decompose(x);
    if (d.exp >= 0) return x;
    const k = -d.exp;
    if (ndigits >= k) return x;
    const scaled = d.mant * 5n ** BigInt(k);
    const drop = 10n ** BigInt(k - ndigits);
    let q = scaled / drop;
    const rest = scaled % drop;
    const half = drop / 2n;
    if (rest > half || (rest === half && (q & 1n) === 1n)) q += 1n;
    return ratioToDouble(q, 10n ** BigInt(ndigits), d.neg);
  }

  // The exact decimal expansion of |x| (finite, non-zero): x = 0.DIGITS * 10^decpt.
  function exactDecimal(x) {
    const d = decompose(Math.abs(x));
    let digits;
    let decpt;
    if (d.exp >= 0) {
      digits = (d.mant << BigInt(d.exp)).toString();
      decpt = digits.length;
    } else {
      digits = (d.mant * 5n ** BigInt(-d.exp)).toString();
      decpt = digits.length + d.exp;
    }
    return { digits: digits.replace(/0+$/, ""), decpt };
  }

  // Round 0.DIGITS * 10^decpt to nsig significant digits, ties to even (dtoa modes 2 and 3).
  function roundDigits(digits, decpt, nsig) {
    if (nsig >= digits.length) return { digits, decpt };
    if (nsig < 0) return { digits: "", decpt };
    const first = digits.charCodeAt(nsig) - 48;
    const tail = /[1-9]/.test(digits.slice(nsig + 1));
    let kept = digits.slice(0, nsig);
    const lastOdd = nsig > 0 && (kept.charCodeAt(nsig - 1) - 48) % 2 === 1;
    const up = first > 5 || (first === 5 && (tail || lastOdd));
    if (up) {
      if (nsig === 0) return { digits: "1", decpt: decpt + 1 };
      const bumped = (BigInt(kept) + 1n).toString();
      if (bumped.length > kept.length) return { digits: bumped.replace(/0+$/, ""), decpt: decpt + 1 };
      kept = bumped.padStart(nsig, "0");
    }
    kept = kept.replace(/0+$/, "");
    return { digits: kept, decpt };
  }

  // The shortest digits that read back as x (the digits of Python's repr), from JavaScript's own shortest form.
  function shortestDecimal(x) {
    const text = Math.abs(x).toString();
    const at = text.indexOf("e");
    if (at >= 0) {
      const mantissa = text.slice(0, at).replace(".", "");
      return { digits: mantissa.replace(/0+$/, ""), decpt: Number(text.slice(at + 1)) + 1 };
    }
    const [whole, frac = ""] = text.split(".");
    if (whole !== "0") {
      return { digits: (whole + frac).replace(/0+$/, ""), decpt: whole.length };
    }
    const lead = frac.match(/^0*/)[0].length;
    return { digits: frac.slice(lead).replace(/0+$/, ""), decpt: -lead };
  }

  const groupThousands = (whole) => whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const expText = (e) => (e < 0 ? "-" : "+") + String(Math.abs(e)).padStart(2, "0");
  const signOf = (x) => (x < 0 || Object.is(x, -0) ? "-" : "");

  function special(x) {
    if (Number.isNaN(x)) return "nan";
    if (x === Infinity) return "inf";
    if (x === -Infinity) return "-inf";
    return null;
  }

  // Python float repr (and format(x, "") / format(x, ",")): shortest digits, scientific when the decimal exponent is
  // below -4 or at least 16, integral values written "5.0".
  function reprFloat(x, grouping) {
    const odd = special(x);
    if (odd) return odd;
    if (x === 0) return signOf(x) + "0.0";
    const { digits, decpt } = shortestDecimal(x);
    let body;
    if (decpt <= -4 || decpt > 16) {
      body = digits[0] + (digits.length > 1 ? "." + digits.slice(1) : "") + "e" + expText(decpt - 1);
    } else if (decpt <= 0) {
      body = "0." + "0".repeat(-decpt) + digits;
    } else if (decpt >= digits.length) {
      const whole = digits + "0".repeat(decpt - digits.length);
      body = (grouping ? groupThousands(whole) : whole) + ".0";
    } else {
      const whole = digits.slice(0, decpt);
      body = (grouping ? groupThousands(whole) : whole) + "." + digits.slice(decpt);
    }
    return signOf(x) + body;
  }

  // format(x, "[,].Nf"): fixed point, the exact value rounded half-even.
  function formatFixed(x, precision, grouping) {
    const odd = special(x);
    if (odd) return odd;
    let whole = "0";
    let frac = "0".repeat(precision);
    if (x !== 0) {
      const exact = exactDecimal(x);
      const r = roundDigits(exact.digits, exact.decpt, exact.decpt + precision);
      if (r.digits && r.decpt > 0) {
        const all = r.digits.padEnd(r.decpt + precision, "0");
        whole = all.slice(0, r.decpt);
        frac = all.slice(r.decpt);
      } else if (r.digits) {
        frac = ("0".repeat(-r.decpt) + r.digits).padEnd(precision, "0");
      }
    }
    const head = grouping ? groupThousands(whole) : whole;
    return signOf(x) + head + (precision > 0 ? "." + frac : "");
  }

  // format(x, "g") (precision 6 unless given): significant digits half-even, trailing zeros removed.
  function formatGeneral(x, precision) {
    const p = precision === undefined ? 6 : Math.max(precision, 1);
    const odd = special(x);
    if (odd) return odd;
    if (x === 0) return signOf(x) + "0";
    const exact = exactDecimal(x);
    const r = roundDigits(exact.digits, exact.decpt, p);
    const exp10 = r.decpt - 1;
    let body;
    if (exp10 >= -4 && exp10 < p) {
      if (r.decpt <= 0) body = "0." + "0".repeat(-r.decpt) + r.digits;
      else if (r.decpt >= r.digits.length) body = r.digits + "0".repeat(r.decpt - r.digits.length);
      else body = r.digits.slice(0, r.decpt) + "." + r.digits.slice(r.decpt);
    } else {
      body = r.digits[0] + (r.digits.length > 1 ? "." + r.digits.slice(1) : "") + "e" + expText(exp10);
    }
    return signOf(x) + body;
  }

  // An int-typed value (tier numbers, months, ids): Python prints it without ".0".
  function reprInt(x) {
    if (typeof x === "boolean") return x ? "True" : "False";
    if (Number.isInteger(x)) return Object.is(x, -0) ? "0" : BigInt(x).toString();
    return reprFloat(x);
  }

  // format(value, spec) for the specs the ported code uses.
  function pyFormat(value, spec, kind) {
    const x = typeof value === "boolean" ? Number(value) : value;
    if (typeof x !== "number") throw new EngineError(`unsupported format value for '${spec}'`);
    if (spec === "g") return formatGeneral(x);
    const fixed = /^(,?)\.(\d+)f$/.exec(spec);
    if (fixed) return formatFixed(x, Number(fixed[2]), fixed[1] === ",");
    if (spec === "," || spec === "") {
      if (kind === "float" || !Number.isInteger(x)) return reprFloat(x, spec === ",");
      const whole = reprInt(x);
      return spec === "," ? whole.replace(/^(-?)(\d+)$/, (m, s, d) => s + groupThousands(d)) : whole;
    }
    throw new EngineError(`format spec '${spec}' is not ported`);
  }

  // repr(str): Python's quote choice and escapes; printable non-ASCII stays as is (str.isprintable: not Other or
  // Separator, except the ASCII space).
  const NON_PRINTABLE = /^[\p{C}\p{Z}]$/u;
  function reprStr(value) {
    const s = txt(value);
    const quote = s.includes("'") && !s.includes('"') ? '"' : "'";
    let out = quote;
    for (const ch of s) {
      const c = ch.codePointAt(0);
      if (ch === quote || ch === "\\") out += "\\" + ch;
      else if (ch === "\t") out += "\\t";
      else if (ch === "\n") out += "\\n";
      else if (ch === "\r") out += "\\r";
      else if (c < 0x20 || c === 0x7f) out += "\\x" + c.toString(16).padStart(2, "0");
      else if (c < 0x7f || !NON_PRINTABLE.test(ch)) out += ch;
      else if (c <= 0xff) out += "\\x" + c.toString(16).padStart(2, "0");
      else if (c <= 0xffff) out += "\\u" + c.toString(16).padStart(4, "0");
      else out += "\\U" + c.toString(16).padStart(8, "0");
    }
    return out + quote;
  }

  // A JavaScript number does not say whether Python held an int or a float, so each caller names the field's type:
  // "float" for REAL database columns (charge_value, tier_threshold, demand and usage bounds), "int" for INTEGER ones
  // (tier_number) and "auto" (integral values print as ints) for reviewed JSON inputs, whose integers are written as
  // ints. tests/test_calc_engine_parity.py checks these types on every fixture.
  function pyRepr(value, numKind) {
    if (value === null || value === undefined) return "None";
    if (value === true) return "True";
    if (value === false) return "False";
    if (typeof value === "number") {
      if (numKind === "float") return reprFloat(value);
      return Number.isInteger(value) ? reprInt(value) : reprFloat(value);
    }
    if (isStr(value)) return reprStr(value);
    if (Array.isArray(value)) return "[" + value.map((v) => pyRepr(v, numKind)).join(", ") + "]";
    if (value instanceof Map) {
      return "{" + Array.from(value, ([k, v]) => pyRepr(k, numKind) + ": " + pyRepr(v, numKind)).join(", ") + "}";
    }
    if (isDict(value)) {
      return "{" + Object.keys(value).map((k) => reprStr(k) + ": " + pyRepr(value[k], numKind)).join(", ") + "}";
    }
    throw new EngineError("value has no Python repr");
  }

  const reprTuple = (items, numKind) =>
    "(" + items.map((v) => pyRepr(v, numKind)).join(", ") + (items.length === 1 ? ",)" : ")");

  // str(value): text as is, everything else as its repr.
  const pyStr = (value, numKind) => (isStr(value) ? txt(value) : pyRepr(value, numKind));

  // pipeline/french.py: numbers the French way ("1 234,56"), dates as "5 janvier 2026" ("1er" for the first).
  const FR_MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre",
    "novembre", "décembre"];
  const frSwap = (s) => s.replace(/[,.]/g, (c) => (c === "," ? " " : ","));
  const frNumber = (value, spec, kind) => frSwap(pyFormat(value, spec === undefined ? "," : spec, kind));

  function frDay(iso) {
    const text = pyStr(or(iso, ""));
    const parts = Array.from(text).slice(0, 10).join("").split("-");
    if (parts.length !== 3 || !parts.every((part) => /^[0-9]+$/.test(part))) return text;
    const month = Number(parts[1]);
    if (!(month >= 1 && month <= 12)) return text;
    const day = Number(parts[2]);
    return `${day === 1 ? "1er" : day} ${FR_MONTHS[month - 1]} ${parts[0]}`;
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Dates: proleptic Gregorian ordinals (as Python's date.toordinal), never a local-time Date
  // ---------------------------------------------------------------------------------------------------------------

  const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const isLeap = (y) => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  const monthDays = (y, m) => (m === 2 && isLeap(y) ? 29 : MONTH_DAYS[m - 1]);

  function toOrdinal(y, m, d) {
    const y1 = y - 1;
    let before = 0;
    for (let i = 1; i < m; i += 1) before += monthDays(y, i);
    return y1 * 365 + Math.floor(y1 / 4) - Math.floor(y1 / 100) + Math.floor(y1 / 400) + before + d;
  }

  function fromOrdinal(ordinal) {
    let n = ordinal - 1;
    const n400 = Math.floor(n / 146097);
    n -= n400 * 146097;
    let year = n400 * 400 + 1;
    const n100 = Math.floor(n / 36524);
    n -= n100 * 36524;
    const n4 = Math.floor(n / 1461);
    n -= n4 * 1461;
    const n1 = Math.floor(n / 365);
    n -= n1 * 365;
    year += n100 * 100 + n4 * 4 + n1;
    if (n1 === 4 || n100 === 4) return [year - 1, 12, 31];
    let month = 1;
    while (n >= monthDays(year, month)) {
      n -= monthDays(year, month);
      month += 1;
    }
    return [year, month, n + 1];
  }

  function isoformat(ordinal) {
    const [y, m, d] = fromOrdinal(ordinal);
    return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }

  // date.fromisoformat for the 10-character texts _as_date passes it (Python 3.11+): 'YYYY-MM-DD' or 'YYYY-Www-D'.
  function parseIsoDate(text) {
    let m = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(text);
    if (m) {
      const y = Number(m[1]);
      const mo = Number(m[2]);
      const d = Number(m[3]);
      if (y < 1 || mo < 1 || mo > 12 || d < 1 || d > monthDays(y, mo)) return null;
      return toOrdinal(y, mo, d);
    }
    m = /^([0-9]{4})-W([0-9]{2})-([0-9])$/.exec(text);
    if (!m) return null;
    const y = Number(m[1]);
    const week = Number(m[2]);
    const day = Number(m[3]);
    if (y < 1 || day < 1 || day > 7 || week < 1 || week > 53) return null;
    if (week === 53) {
      const first = toOrdinal(y, 1, 1) % 7;
      if (!(first === 4 || (first === 3 && isLeap(y)))) return null;
    }
    const jan4 = toOrdinal(y, 1, 4);
    const ordinal = jan4 - ((jan4 + 6) % 7) + (week - 1) * 7 + (day - 1);
    return ordinal >= 1 && ordinal <= toOrdinal(9999, 12, 31) ? ordinal : null;
  }

  // _as_date: a text of at least 10 characters read from its first 10; anything else is None.
  function asDate(value) {
    if (!isStr(value)) return null;
    const s = txt(value);
    if (Array.from(s).length < 10) return null;
    return parseIsoDate(Array.from(s).slice(0, 10).join(""));
  }

  // _as_of: Python falls back to today's UTC date; the browser engine needs an explicit date instead (pure functions).
  function asOf(value) {
    if (typeof value === "number" && Number.isInteger(value)) return value;
    const parsed = asDate(value);
    if (parsed === null) throw new EngineError("as_of must be an ISO date (YYYY-MM-DD)");
    return parsed;
  }

  // json.dumps(value, sort_keys=...) with Python's default separators and ensure_ascii.
  function jsonString(s) {
    let out = '"';
    for (let i = 0; i < s.length; i += 1) {
      const c = s.charCodeAt(i);
      if (c === 0x22) out += '\\"';
      else if (c === 0x5c) out += "\\\\";
      else if (c === 0x0a) out += "\\n";
      else if (c === 0x0d) out += "\\r";
      else if (c === 0x09) out += "\\t";
      else if (c === 0x08) out += "\\b";
      else if (c === 0x0c) out += "\\f";
      else if (c < 0x20 || c > 0x7e) out += "\\u" + c.toString(16).padStart(4, "0");
      else out += s[i];
    }
    return out + '"';
  }

  function pyJsonDumps(value, sortKeys, numKind) {
    if (value === null || value === undefined) return "null";
    if (value === true) return "true";
    if (value === false) return "false";
    if (typeof value === "number") {
      if (Number.isNaN(value)) return "NaN";
      if (value === Infinity) return "Infinity";
      if (value === -Infinity) return "-Infinity";
      return numKind === "float" || !Number.isInteger(value) ? reprFloat(value) : reprInt(value);
    }
    if (isStr(value)) return jsonString(txt(value));
    if (Array.isArray(value)) return "[" + value.map((v) => pyJsonDumps(v, sortKeys, numKind)).join(", ") + "]";
    const entries = value instanceof Map ? Array.from(value) : Object.keys(value).map((k) => [k, value[k]]);
    const ordered = sortKeys ? pySorted(entries, (row) => row[0]) : entries;
    return "{" + ordered.map(([k, v]) => jsonString(txt(k)) + ": " + pyJsonDumps(v, sortKeys, numKind)).join(", ") + "}";
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Python re -> JavaScript RegExp (the constructs the engine and data/models/*.json use)
  // ---------------------------------------------------------------------------------------------------------------
  // Python's \w, \b, \d and \s are Unicode-aware and its "." and "$" differ from JavaScript's, so each is rewritten
  // with the u flag; any other construct throws, and the caller fails closed rather than change a pattern's meaning.

  const WORD_SET = "\\p{L}\\p{N}_";
  const RE_WORD = `[${WORD_SET}]`;
  const RE_BOUNDARY = `(?:(?<=${RE_WORD})(?!${RE_WORD})|(?<!${RE_WORD})(?=${RE_WORD}))`;
  const RE_NOT_BOUNDARY = `(?:(?<=${RE_WORD})(?=${RE_WORD})|(?<!${RE_WORD})(?!${RE_WORD}))`;
  // Under IGNORECASE Python also matches U+0130 and U+0131 with "i" and "I"; JavaScript's case folding does not.
  const DOTTED_I = "\\u{130}\\u{131}";

  const literal = (c) => (/^[A-Za-z0-9 ]$/.test(String.fromCodePoint(c)) ? String.fromCodePoint(c)
    : `\\u{${c.toString(16)}}`);
  // Python's repeat syntax {m}, {m,}, {,n}, {m,n}, {,}; "{}" or anything else is a literal brace.
  const REPEAT_RE = /^\{([0-9]*)(?:(,)([0-9]*))?\}/;
  const isRepeat = (text) => {
    const m = REPEAT_RE.exec(text);
    return Boolean(m) && !(m[1] === "" && m[2] === undefined);
  };

  function translatePattern(pattern, ignoreCase) {
    const cps = Array.from(pattern);
    const fail = (what) => new EngineError(`regular expression not supported by the browser engine (${what}): ${pattern}`);
    let icase = Boolean(ignoreCase);
    let i = 0;
    const flags = /^\(\?([a-zA-Z]+)\)/.exec(pattern);
    if (flags) {
      if (!/^[iu]+$/.test(flags[1])) throw fail(`inline flags (?${flags[1]})`);
      if (flags[1].includes("i")) icase = true;
      i = Array.from(flags[0]).length;
    }
    // The end of the group that opens at index start (escapes and classes skipped); -1 when unbalanced.
    function groupEnd(start) {
      let depth = 0;
      for (let k = start; k < cps.length; k += 1) {
        const ch = cps[k];
        if (ch === "\\") k += 1;
        else if (ch === "[") {
          k += 1;
          if (cps[k] === "^") k += 1;
          if (cps[k] === "]") k += 1;
          while (k < cps.length && cps[k] !== "]") k += cps[k] === "\\" ? 2 : 1;
        } else if (ch === "(") depth += 1;
        else if (ch === ")") {
          depth -= 1;
          if (depth === 0) return k;
        }
      }
      return -1;
    }
    // A scoped (?i:...) group is accepted only when it spans the whole pattern apart from ^ and $ anchors.
    let wholeGroup = -1;
    const lead = cps[i] === "^" ? i + 1 : i;
    if (cps.slice(lead, lead + 4).join("") === "(?i:") {
      const end = groupEnd(lead);
      const after = cps.slice(end + 1).join("");
      if (end > 0 && (after === "" || after === "$")) {
        wholeGroup = lead;
        icase = true;
      }
    }
    const coversI = (lo, hi) => (lo <= 0x49 && 0x49 <= hi) || (lo <= 0x69 && 0x69 <= hi);
    const coversDotted = (lo, hi) => lo <= 0x131 && 0x130 <= hi;

    function escapeCode(ch, inClass) {
      const simple = { n: 0x0a, t: 0x09, r: 0x0d, f: 0x0c, v: 0x0b, a: 0x07 };
      if (hasOwn(simple, ch)) return simple[ch];
      if (inClass && ch === "b") return 0x08;
      const width = { x: 2, u: 4, U: 8 }[ch];
      if (width) {
        const hex = cps.slice(i, i + width).join("");
        if (!new RegExp(`^[0-9a-fA-F]{${width}}$`).test(hex)) throw fail(`bad escape \\${ch}`);
        i += width;
        const code = parseInt(hex, 16);
        if (code > 0x10ffff) throw fail("bad escape");
        return code;
      }
      if (/[0-9]/.test(ch)) throw fail("backreference or octal escape");
      if (/[A-Za-z]/.test(ch)) throw fail(`escape \\${ch}`);
      return ch.codePointAt(0);
    }

    function parseClass() {
      let negate = false;
      if (cps[i] === "^") {
        negate = true;
        i += 1;
      }
      const parts = [];
      let dotted = false;
      let first = true;
      for (;;) {
        if (i >= cps.length) throw fail("unterminated character set");
        let ch = cps[i];
        i += 1;
        if (ch === "]" && !first) break;
        first = false;
        let code1 = null;
        if (ch === "\\") {
          ch = cps[i];
          i += 1;
          if (ch === undefined) throw fail("bad escape at end");
          if (ch === "d") parts.push("\\p{Nd}");
          else if (ch === "w") parts.push(WORD_SET);
          else if (ch === "s") parts.push(PY_SPACE);
          else if ("DWS".includes(ch)) throw fail(`\\${ch} inside a class`);
          else code1 = escapeCode(ch, true);
          if (code1 === null) {
            if (cps[i] === "-" && cps[i + 1] !== "]") throw fail("bad character range");
            continue;
          }
        } else {
          code1 = ch.codePointAt(0);
        }
        if (cps[i] === "-" && i + 1 < cps.length) {
          const next = cps[i + 1];
          if (next === "]") {
            parts.push(literal(code1), literal(0x2d));
            if (icase && coversI(code1, code1)) dotted = true;
            if (icase && coversDotted(code1, code1)) throw fail("dotted or dotless i under IGNORECASE");
            i += 2;
            break;
          }
          i += 2;
          let code2;
          if (next === "\\") {
            const esc = cps[i];
            i += 1;
            if (esc === undefined || "dwsDWS".includes(esc)) throw fail("bad character range");
            code2 = escapeCode(esc, true);
          } else {
            code2 = next.codePointAt(0);
          }
          if (code2 < code1) throw fail("bad character range");
          parts.push(`${literal(code1)}-${literal(code2)}`);
          if (icase && coversI(code1, code2)) dotted = true;
          if (icase && coversDotted(code1, code2)) throw fail("dotted or dotless i under IGNORECASE");
        } else {
          parts.push(literal(code1));
          if (icase && coversI(code1, code1)) dotted = true;
          if (icase && coversDotted(code1, code1)) throw fail("dotted or dotless i under IGNORECASE");
        }
      }
      return `[${negate ? "^" : ""}${parts.join("")}${dotted ? DOTTED_I : ""}]`;
    }

    function quantifierAfter() {
      // A repeat following an atom: *, +, ? and {m}, {m,}, {,n}, {m,n}; lazy forms kept, possessive ones refused.
      let out = "";
      const ch = cps[i];
      if (ch === "*" || ch === "+" || ch === "?") {
        out = ch;
        i += 1;
      } else if (ch === "{") {
        const m = REPEAT_RE.exec(cps.slice(i).join(""));
        if (!m || (m[1] === "" && m[2] === undefined)) return "";
        const lo = m[1] === "" ? "0" : m[1];
        if (m[2] === undefined) {
          out = `{${lo}}`;
        } else {
          if (m[1] !== "" && m[3] !== "" && Number(m[3]) < Number(m[1])) throw fail("min repeat greater than max");
          out = `{${lo},${m[3]}}`;
        }
        i += m[0].length;
      } else {
        return "";
      }
      if (cps[i] === "?") {
        out += "?";
        i += 1;
      } else if (cps[i] === "+") {
        throw fail("possessive quantifier");
      }
      if (cps[i] === "*" || cps[i] === "+" || cps[i] === "?") throw fail("multiple repeat");
      return out;
    }

    let out = "";
    let depth = 0;
    while (i < cps.length) {
      const ch = cps[i];
      const start = i;
      i += 1;
      let atom = null;
      if (ch === "\\") {
        const e = cps[i];
        i += 1;
        if (e === undefined) throw fail("bad escape at end");
        if (e === "d") atom = "\\p{Nd}";
        else if (e === "D") atom = "\\P{Nd}";
        else if (e === "w") atom = RE_WORD;
        else if (e === "W") atom = `[^${WORD_SET}]`;
        else if (e === "s") atom = `[${PY_SPACE}]`;
        else if (e === "S") atom = `[^${PY_SPACE}]`;
        else if (e === "b") out += RE_BOUNDARY;
        else if (e === "B") out += RE_NOT_BOUNDARY;
        else if (e === "A") out += "^";
        else if (e === "Z") out += "$";
        else {
          const code = escapeCode(e, false);
          atom = icase && (code === 0x49 || code === 0x69) ? `[${literal(code)}${DOTTED_I}]` : literal(code);
          if (icase && (code === 0x130 || code === 0x131)) throw fail("dotted or dotless i under IGNORECASE");
        }
      } else if (ch === "[") {
        atom = parseClass();
      } else if (ch === "(") {
        if (cps[i] === "?") {
          const head = cps.slice(i, i + 3).join("");
          if (start === wholeGroup) {
            i += 3;
            out += "(?:";
          } else if (head.startsWith("?:")) {
            i += 2;
            out += "(?:";
          } else if (head === "?P<") {
            const close = cps.indexOf(">", i);
            const name = close < 0 ? "" : cps.slice(i + 3, close).join("");
            if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) throw fail("group name");
            i = close + 1;
            out += `(?<${name}>`;
          } else if (head.startsWith("?=") || head.startsWith("?!")) {
            out += "(" + head.slice(0, 2);
            i += 2;
          } else if (head === "?<=" || head === "?<!") {
            out += "(" + head;
            i += 3;
          } else if (head.startsWith("?#")) {
            const close = cps.indexOf(")", i);
            if (close < 0) throw fail("missing ), unterminated comment");
            i = close + 1;
            continue;
          } else {
            throw fail(`group (${head}`);
          }
        } else {
          out += "(";
        }
        depth += 1;
        continue;
      } else if (ch === ")") {
        if (depth === 0) throw fail("unbalanced parenthesis");
        depth -= 1;
        out += ")";
        out += quantifierAfter();
        continue;
      } else if (ch === "|") {
        out += "|";
        continue;
      } else if (ch === ".") {
        atom = "[^\\n]";
      } else if (ch === "^") {
        out += "^";
        continue;
      } else if (ch === "$") {
        out += "(?=\\n?$)";
        continue;
      } else if (ch === "*" || ch === "+" || ch === "?") {
        throw fail("nothing to repeat");
      } else if (ch === "{" && isRepeat(cps.slice(start).join(""))) {
        throw fail("nothing to repeat");
      } else {
        const code = ch.codePointAt(0);
        if (icase && (code === 0x130 || code === 0x131)) throw fail("dotted or dotless i under IGNORECASE");
        atom = icase && (code === 0x49 || code === 0x69) ? `[${literal(code)}${DOTTED_I}]` : literal(code);
      }
      if (atom !== null) out += atom + quantifierAfter();
    }
    if (depth !== 0) throw fail("missing ), unterminated subpattern");
    return { source: out, flags: icase ? "iu" : "u" };
  }

  const REGEX_CACHE = new Map();

  // The compiled forms of one Python pattern: fullmatch, match (anchored at the start), search and a global search.
  function compiled(pattern, ignoreCase) {
    const key = (ignoreCase ? "i:" : "-:") + pattern;
    let entry = REGEX_CACHE.get(key);
    if (!entry) {
      const t = translatePattern(pattern, ignoreCase);
      try {
        entry = {
          full: new RegExp(`^(?:${t.source})$`, t.flags),
          start: new RegExp(`^(?:${t.source})`, t.flags),
          search: new RegExp(t.source, t.flags),
          all: new RegExp(t.source, t.flags + "g"),
        };
      } catch (err) {
        throw new EngineError(`regular expression not supported by the browser engine (${err.message}): ${pattern}`);
      }
      REGEX_CACHE.set(key, entry);
    }
    return entry;
  }

  // _fullmatch: a non-str pattern never matches; a non-str value is matched as "".
  function fullmatch(regex, value) {
    if (!isStr(regex)) return false;
    return compiled(txt(regex)).full.test(isStr(value) ? txt(value) : "");
  }

  // _regex_ok: a non-empty str that compiles (here: that the translator proves equivalent, else it throws).
  function regexOk(value) {
    if (!isStr(value) || !txt(value)) return false;
    compiled(txt(value));
    return true;
  }

  const reFull = (pattern, text, icase) => compiled(pattern, icase).full.exec(txt(text));
  const reMatch = (pattern, text, icase) => compiled(pattern, icase).start.exec(txt(text));
  const reSearch = (pattern, text, icase) => compiled(pattern, icase).search.exec(txt(text));
  const reFindAll = (pattern, text, icase) => Array.from(txt(text).matchAll(compiled(pattern, icase).all));
  const reSubFirst = (pattern, text, replacement, icase) =>
    txt(text).replace(compiled(pattern, icase).search, () => replacement);
  const reSplit = (pattern, text, icase) => txt(text).split(compiled(pattern, icase).search);

  // ---------------------------------------------------------------------------------------------------------------
  // Constants of pipeline/representative_models.py
  // ---------------------------------------------------------------------------------------------------------------

  const table = (obj) => Object.freeze(Object.assign(Object.create(null), obj));
  // dict.get(key, default) on a constant table: only str keys can be present.
  const lookup = (tbl, key, dflt) => (isStr(key) && txt(key) in tbl ? tbl[txt(key)] : dflt === undefined ? null : dflt);

  const TERRITORIES = ["YT", "NT", "NU"];
  const PERCENT_TREATMENTS = ["apply", "exclude", "subsidy"];
  const PERCENT_PREFIX = "percentage_rider:";
  const SUBSIDY_TREATMENTS = ["reference_rates", "first_block_price", "per_kwh_credit", "disclose"];
  const GAS_VOLUME_PRICES = table({ m3: ["$/m³", "$/m3"], GJ: ["$/gj"] });
  const GAS_BLOCK_UNITS = table({ m3: ["m³/month", "m3/month"], GJ: ["gj/month"] });
  const GAS_DAILY_BLOCK_UNITS = table({ m3: ["m³/day", "m3/day"], GJ: ["gj/day"] });
  const GAS_ANNUAL_UNITS = table({ m3: ["m³/year", "m3/year"], GJ: ["gj/year"] });
  const VOLUME_LABELS = table({ kwh: "kWh", m3: "m³", GJ: "GJ" });
  const ENERGY_TYPES = ["energy", "commodity"];
  const DEFAULT_DAYS_PER_MONTH = 365.25 / 12;
  const DEFAULT_POWER_FACTOR = 0.9;
  const TAX_BASES = ["pre_tax_subtotal", "pre_rebate_subtotal", "energy_charge_subtotal"];
  const TAX_KINDS = ["sales_tax", "rebate"];
  const EXCLUSION_TEXT = table({
    expired: "expired before the as-of date",
    not_yet_effective: "not yet in effect at the as-of date",
    alternative: "conditional alternative to another charge",
    optional: "optional",
    conditional: "conditional (applies only to some customers)",
    market_pending: "market energy price with no stored value (estimated only where the model's energy basis says so)",
    market_indexed_non_energy: "market-indexed non-energy charge with no stored value (left out until market prices "
      + "are modelled)",
    no_value: "no published value",
    percentage_base_not_computable: "percentage adjustment whose base is not computable",
    percentage_excluded: "percentage of the whole bill or of revenues billed (reviewed: disclosed, not applied)",
    percentage_unreviewed: "percentage rider without a reviewed data/models/percentage_riders.json entry",
    subsidy: "automatic subsidy: left out of the cost before subsidies, applied only in the after-subsidy cost",
    unsupported_unit: "unit not supported by the engine",
    variant_not_selected: "fixed-charge variant for another reference customer",
  });
  const EXCLUSION_TEXT_FR = table({
    expired: "expirée avant la date du modèle",
    not_yet_effective: "pas encore en vigueur à la date du modèle",
    alternative: "alternative conditionnelle à d'autres frais",
    optional: "facultative",
    conditional: "conditionnelle (ne s'applique qu'à certains clients)",
    market_pending: "prix de l'énergie du marché sans valeur enregistrée (estimé seulement là où la base énergétique du "
      + "modèle l'indique)",
    market_indexed_non_energy: "frais non énergétiques indexés sur le marché sans valeur enregistrée (exclus jusqu'à ce "
      + "que les prix du marché soient modélisés)",
    no_value: "aucune valeur publiée",
    percentage_base_not_computable: "ajustement en pourcentage dont la base n'est pas calculable",
    percentage_excluded: "pourcentage de la facture entière ou des revenus facturés (révisé : présenté, non appliqué)",
    percentage_unreviewed: "avenant tarifaire en pourcentage sans entrée révisée dans data/models/percentage_riders.json",
    subsidy: "subvention automatique : exclue du coût avant subventions, appliquée seulement dans le coût après "
      + "subventions",
    unsupported_unit: "unité non prise en charge par le moteur de calcul",
    variant_not_selected: "variante de frais fixes pour un autre client de référence",
  });
  const REFERENCE_PREFIX = "reference_customer:";
  const REFERENCE_MATCH_FIELDS = ["notes_regex", "name_regex"];
  const VARIANT_PREFIX = "fixed_charge_variant:";
  const BLOCK_PERIOD_MATCH_FIELDS = ["tariff_code", "tariff_code_regex", "name_regex"];

  // The module's own patterns, in Python syntax, compiled by translatePattern like the reviewed ones.
  const PROVENANCE_PREFIX = String.raw`^\s*Provenance:\s*[\w-]+\.\s*`;
  const PER_30_DAYS = String.raw`\bper 30 days\b`;
  const STARTS_CONDITIONAL = String.raw`Conditional\b`;
  const STARTS_OPTIONAL = String.raw`Optional\b`;
  const STARTS_ALTERNATIVE = String.raw`Alternative\b`;
  const WORD_ALTERNATIVE = String.raw`\balternative\b`;
  const MONTH_RE = String.raw`\b(january|february|march|april|may|june|july|august|september|october|november|december|`
    + String.raw`jan|feb|mar|apr|jun|jul|aug|sept|sep|oct|nov|dec)\b\.?\s*(\d{1,2})?`;
  const MONTH_INDEX = table({ jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11,
    dec: 12 });
  const TIER_UNITS = ["kwh/month", "kwh per month"];
  const VARIANT_NAME = String.raw`^(.*\S)\s*\(([^()]*)\)\s*$`;
  const CAP_RE = String.raw`\bup to a maximum of\b|\bcapped at\b|\bmaximum of [\d,.]+\s*(?:kilowatt-hours|kwh)`;

  // Iterating a JSON value as Python does: a list's items, a dict's keys, a str's characters.
  function pyIter(value) {
    if (Array.isArray(value)) return value;
    if (isStr(value)) return Array.from(txt(value));
    if (isDict(value)) return Object.keys(value);
    throw new EngineError("object is not iterable");
  }

  function pyItems(value) {
    if (!isDict(value)) throw new EngineError("object has no attribute 'items'");
    return Object.keys(value).map((k) => [k, value[k]]);
  }

  const keysOf = (dict) => Object.keys(dict).filter((k) => dict[k] !== undefined);

  // ---------------------------------------------------------------------------------------------------------------
  // Reviewed configuration documents (block_periods, percentage_riders, subsidies)
  // ---------------------------------------------------------------------------------------------------------------

  function blockPeriodProblem(entry) {
    if (!isDict(entry) || !truthy(get(entry, "id")) || !truthy(get(entry, "utility"))) return "id and utility are required";
    const match = get(entry, "match");
    if (!isDict(match) || !truthy(match) || !keysOf(match).every((k) => BLOCK_PERIOD_MATCH_FIELDS.includes(k))) {
      return "match must use tariff_code, tariff_code_regex or name_regex";
    }
    if (!has(entry, "threshold_period")) return "threshold_period missing";
    if (!truthy(get(entry, "reviewed"))) return "not reviewed";
    return null;
  }

  function entriesConfig(data, problemOf) {
    const doc = isDict(data) ? data : { entries: isList(data) ? data : [] };
    const entries = [];
    const skipped = [];
    for (const entry of pyIter(or(get(doc, "entries"), []))) {
      const problem = problemOf(entry);
      if (truthy(problem)) skipped.push({ id: isDict(entry) ? get(entry, "id") : null, reason: problem });
      else entries.push(entry);
    }
    return { doc, entries, skipped };
  }

  function blockPeriodsConfig(data) {
    const { doc, entries, skipped } = entriesConfig(data, blockPeriodProblem);
    return { version: get(doc, "version"), status: get(doc, "status"), problem: get(doc, "problem"), entries, skipped };
  }

  function percentageEntryProblem(entry) {
    if (!isDict(entry) || !truthy(get(entry, "id")) || !truthy(get(entry, "utility"))) return "id and utility are required";
    const match = get(entry, "match");
    if (!isDict(match) || !regexOk(get(match, "component_name_regex"))
        || !keysOf(match).every((k) => k === "component_name_regex" || k === "tariff_code_regex")
        || !keysOf(match).every((k) => regexOk(match[k]))) {
      return "match needs a valid component_name_regex (and optionally tariff_code_regex)";
    }
    const treatment = get(entry, "treatment");
    if (!pyIn(treatment, PERCENT_TREATMENTS)) return `treatment must be one of ${PERCENT_TREATMENTS.join(", ")}`;
    if (!pyEq(treatment, "exclude") && !regexOk(get(or(get(entry, "base"), {}), "component_name_regex"))) {
      return "base.component_name_regex is required";
    }
    if (pyEq(treatment, "subsidy")) {
      const limit = get(entry, "limit");
      if (limit !== null && (!isDict(limit) || !pyEq(get(limit, "period"), "month")
          || typeof get(limit, "kwh") === "boolean" || !isIntOrFloat(get(limit, "kwh")) || get(limit, "kwh") <= 0)) {
        return "limit needs kwh above 0 and period 'month'";
      }
      if (!isList(get(entry, "with_riders", []))) return "with_riders must be a list of entry ids";
    }
    if (!(truthy(get(entry, "quote")) && truthy(get(entry, "source_url")) && truthy(get(entry, "decided")))) {
      return "quote, source_url and decided are required";
    }
    if (!truthy(get(entry, "reviewed"))) return "not reviewed";
    return null;
  }

  function percentageRidersConfig(data) {
    const { doc, entries, skipped } = entriesConfig(data, percentageEntryProblem);
    return { version: get(doc, "version"), status: get(doc, "status"), rule: get(doc, "rule"),
      problem: get(doc, "problem"), entries, skipped };
  }

  function selectorOk(selector, ...extra) {
    const keys = keysOf(selector).filter((k) => !extra.includes(k));
    return keys.length > 0 && keys.every((k) => k === "tariff_code_regex" || k === "name_regex")
      && keys.every((k) => regexOk(selector[k]));
  }

  function programProblem(program) {
    if (!isDict(program) || !truthy(get(program, "id")) || !truthy(get(program, "province"))
        || !truthy(get(program, "name"))) {
      return enfr("id, province and name are required", "id, province et name sont requis");
    }
    const treatment = get(program, "treatment");
    if (!pyIn(treatment, SUBSIDY_TREATMENTS)) {
      return enfr(`treatment must be one of ${SUBSIDY_TREATMENTS.join(", ")}`,
        `treatment doit être l'une des valeurs suivantes : ${SUBSIDY_TREATMENTS.join(", ")}`);
    }
    if (!regexOk(get(program, "component_name_regex"))) {
      return enfr("component_name_regex is required", "component_name_regex est requis");
    }
    if (!isList(get(program, "sectors")) || !truthy(get(program, "sectors"))) {
      return enfr("sectors are required", "sectors est requis");
    }
    if (pyEq(treatment, "disclose")) {
      if (!truthy(get(program, "reason"))) {
        return enfr("a disclosed program needs a reason", "un programme seulement présenté exige un motif (reason)");
      }
    } else {
      const automatic = get(program, "automatic");
      if (!truthy(get(program, "utility"))) return enfr("utility is required", "utility est requis");
      if (!isDict(automatic) || !truthy(get(automatic, "quote")) || !truthy(get(automatic, "source_url"))) {
        // Owner decision 67 (2026-11-24): a subsidy counts as automatic only where an official source says so.
        return enfr("an applied subsidy needs the official text saying it is automatic (automatic.quote and "
          + "source_url)", "une subvention appliquée exige le texte officiel indiquant qu'elle est "
          + "automatique (automatic.quote et source_url)");
      }
    }
    if (pyEq(treatment, "first_block_price")) {
      if (!isDict(get(program, "replaces")) || get(program.replaces, "all_energy") !== true) {
        return enfr("replaces must state all_energy true (the first-block price replaces the whole per-kWh price)",
          "replaces doit indiquer all_energy true (le prix de la première tranche remplace le prix "
          + "entier par kWh)");
      }
      if (!isStr(get(program, "seasons")) || !truthy(get(program, "seasons"))) {
        return enfr("seasons (a usage_levels.json seasons entry) is required",
          "seasons (une entrée seasons de usage_levels.json) est requis");
      }
    }
    if (pyEq(treatment, "reference_rates")) {
      if (!isDict(get(program, "replaces")) || get(program.replaces, "all_charges") !== true) {
        return enfr("replaces must state all_charges true (reference rates replace the whole tariff)",
          "replaces doit indiquer all_charges true (les tarifs de référence remplacent le tarif entier)");
      }
      const required = get(program, "required_components");
      if (!isList(required) || !truthy(required) || !required.every(regexOk)) {
        return enfr("required_components (component-name regexes) are required",
          "required_components (des expressions régulières de noms de composantes) est requis");
      }
    }
    if (pyEq(treatment, "per_kwh_credit") && typeof get(program, "within_first_block") !== "boolean") {
      return enfr("within_first_block (true or false) is required", "within_first_block (true ou false) est requis");
    }
    const absent = get(program, "absent", []);
    if (!isList(absent) || !absent.every((row) => isDict(row) && truthy(get(row, "reason"))
        && selectorOk(row, "reason", "reason_fr"))) {
      return enfr("absent entries need a tariff_code_regex or name_regex and a reason",
        "les entrées absent exigent un tariff_code_regex ou un name_regex et un motif (reason)");
    }
    if (has(program, "applies_to") && !(isDict(program.applies_to) && selectorOk(program.applies_to, "text"))) {
      return enfr("applies_to needs a tariff_code_regex or name_regex",
        "applies_to exige un tariff_code_regex ou un name_regex");
    }
    if (!(truthy(get(program, "quote")) && truthy(get(program, "source_url")) && truthy(get(program, "decided")))) {
      return enfr("quote, source_url and decided are required", "quote, source_url et decided sont requis");
    }
    if (!truthy(get(program, "reviewed"))) return enfr("not reviewed", "non révisé");
    return null;
  }

  function subsidiesConfig(data) {
    const doc = isDict(data) ? data : {};
    const programs = [];
    const skipped = pyIter(or(get(doc, "skipped"), [])).filter(isDict);
    for (const program of pyIter(or(get(doc, "programs"), []))) {
      const problem = programProblem(program);
      if (truthy(problem)) {
        const row = isDict(program) ? program : {};
        skipped.push({ id: get(row, "id"), province: get(row, "province"), sectors: get(row, "sectors"),
          reason: problem });
      } else {
        programs.push(program);
      }
    }
    const jurisdictions = isDict(get(doc, "jurisdictions")) ? get(doc, "jurisdictions") : {};
    return { version: get(doc, "version"), status: get(doc, "status"), rule: get(doc, "rule"),
      tax_note: get(doc, "tax_note"), tax_note_fr: get(doc, "tax_note_fr"), problem: get(doc, "problem"),
      jurisdictions, programs, skipped };
  }

  function sectorGroup(sector) {
    return pyEq(sector, "residential") ? "residential" : "commercial";
  }

  // subsidy_policy: {after_subsidy, reason, reason_fr[, decided]} for a territorial electricity model, else null.
  function subsidyPolicy(config, province, fuel, sector) {
    if (!pyIn(province, TERRITORIES) || !pyEq(fuel, "electricity")) return null;
    if (config === null || config === undefined) {
      return { after_subsidy: false, reason: "no subsidies configuration was supplied",
        reason_fr: "aucune configuration des subventions n'a été fournie" };
    }
    if (truthy(get(config, "problem"))) {
      const problem = frenchOf(config.problem);
      return { after_subsidy: false, reason: `data/models/subsidies.json: ${pyStr(config.problem)}`,
        reason_fr: problem ? `data/models/subsidies.json : ${problem}` : null };
    }
    const entry = get(or(get(or(get(config, "jurisdictions"), {}), province), {}), sectorGroup(sector));
    if (!isDict(entry) || typeof get(entry, "after_subsidy") !== "boolean") {
      const groupFr = sectorGroup(sector) === "residential" ? "résidentiels" : "commerciaux";
      return { after_subsidy: false,
        reason: `no reviewed subsidies.json entry for ${pyStr(province)} ${sectorGroup(sector)} models`,
        reason_fr: `aucune entrée révisée de subsidies.json pour les modèles ${groupFr} (${pyStr(province)})` };
    }
    if (!entry.after_subsidy) {
      const reason = or(get(entry, "reason"), "no after-subsidy cost is published");
      const reasonFr = truthy(get(entry, "reason")) ? get(entry, "reason_fr") : "aucun coût après subventions n'est publié";
      return { after_subsidy: false, reason, reason_fr: reasonFr, decided: get(entry, "decided") };
    }
    const group = sectorGroup(sector);
    // Fail closed: a program that could apply here but is not usable would otherwise silently drop out of the figure.
    const broken = pyIter(or(get(config, "skipped"), [])).filter((row) =>
      pyIn(get(row, "province"), [province, null])
      && (!isList(get(row, "sectors")) || pyIn(group, row.sectors)));
    if (broken.length) {
      const problems = broken.map((row) => frenchOf(get(row, "reason")));
      return { after_subsidy: false, decided: get(entry, "decided"),
        reason: "data/models/subsidies.json: " + broken.map((row) =>
          `program ${pyStr(get(row, "id"))} is not usable (${pyStr(get(row, "reason"))})`).join("; ")
          + "; no after-subsidy cost is published until it is reviewed",
        reason_fr: problems.every(Boolean) ? "data/models/subsidies.json : " + broken.map((row, k) =>
          `le programme ${pyStr(get(row, "id"))} n'est pas utilisable (${problems[k]})`).join("; ")
          + "; aucun coût après subventions n'est publié tant qu'il n'est pas révisé" : null };
    }
    return { after_subsidy: true, reason: null, reason_fr: null, decided: get(entry, "decided") };
  }

  function subsidyPrograms(config, province, sector, utilities) {
    const names = utilities === undefined || utilities === null ? null : utilities;
    return pyIter(or(get(or(config, {}), "programs"), [])).filter((program) => pyEq(get(program, "province"), province)
      && pyIn(sectorGroup(sector), or(get(program, "sectors"), []))
      && (names === null || get(program, "utility") === null || pyIn(program.utility, names)));
  }

  function recordSelected(record, selector) {
    if (!isDict(selector) || !(has(selector, "tariff_code_regex") || has(selector, "name_regex"))) return false;
    return (!has(selector, "tariff_code_regex") || fullmatch(selector.tariff_code_regex, get(record, "tariff_code")))
      && (!has(selector, "name_regex") || fullmatch(selector.name_regex, get(record, "name")));
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Component classification, units and seasons
  // ---------------------------------------------------------------------------------------------------------------

  const noteBody = (component) => pyStrip(reSubFirst(PROVENANCE_PREFIX, or(get(component, "notes"), ""), ""));

  function componentExclusion(component, asOfOrd) {
    const end = asDate(get(component, "end_date"));
    if (end !== null && end < asOfOrd) return "expired";
    const start = asDate(get(component, "effective_date"));
    if (start !== null && start > asOfOrd) return "not_yet_effective";
    const body = noteBody(component);
    const sub = pyLower(pyStrip(or(get(component, "sub_component"), "")));
    const conditional = ["conditional", "conditional_credit", "conditional alternative"].includes(sub)
      || Boolean(reMatch(STARTS_CONDITIONAL, body));
    if (["alternative", "conditional alternative"].includes(sub) || reMatch(STARTS_ALTERNATIVE, body)
        || (conditional && reSearch(WORD_ALTERNATIVE, body, true))) {
      return "alternative";
    }
    if (sub === "optional" || reMatch(STARTS_OPTIONAL, body)) return "optional";
    if (conditional) return "conditional";
    if (get(component, "charge_value") === null) {
      if (!truthy(get(component, "market_reference"))) return "no_value";
      return pyEq(get(component, "component_type"), "energy") ? "market_pending" : "market_indexed_non_energy";
    }
    return null;
  }

  function referenceCustomerEntries(usageLevels, province, fuel, sector) {
    return pyIter(or(get(or(usageLevels, {}), "reference_customer"), [])).filter((entry) => isDict(entry)
      && truthy(get(entry, "id")) && pyEq(get(entry, "province"), province) && pyEq(get(entry, "fuel", fuel), fuel)
      && pyIn(sector, or(get(entry, "sectors"), [])));
  }

  function referenceCustomerMatch(component, entries, reason) {
    const wanted = reason === undefined ? "conditional" : reason;
    const fields = { notes_regex: noteBody(component), name_regex: or(get(component, "component_name"), "") };
    for (const entry of entries) {
      const match = get(entry, "match");
      if (!pyEq(get(entry, "exclusion", "conditional"), wanted)) continue;
      if (isDict(match) && truthy(match) && keysOf(match).every((k) => REFERENCE_MATCH_FIELDS.includes(k))
          && keysOf(match).every((field) => fullmatch(match[field], fields[field]))) {
        return entry.id;
      }
    }
    return null;
  }

  function within(value, bounds) {
    const lo = get(bounds, "min");
    const hi = get(bounds, "max");
    if (lo !== null && (value < pyFloat(lo) || (value === pyFloat(lo) && !truthy(get(bounds, "min_inclusive", true))))) {
      return false;
    }
    if (hi !== null && (value > pyFloat(hi) || (value === pyFloat(hi) && !truthy(get(bounds, "max_inclusive", true))))) {
      return false;
    }
    return true;
  }

  function boundsText(bounds, unit) {
    const parts = [];
    const partsFr = [];
    const label = pyStr(lookup(VOLUME_LABELS, unit, unit));
    if (get(bounds, "min") !== null) {
      const inclusive = truthy(get(bounds, "min_inclusive", true));
      const value = pyFloat(bounds.min);
      parts.push(`${inclusive ? "at least" : "more than"} ${pyFormat(value, ",.0f")}`);
      partsFr.push(`${inclusive ? "au moins" : "plus de"} ${frNumber(value, ",.0f")}`);
    }
    if (get(bounds, "max") !== null) {
      const inclusive = truthy(get(bounds, "max_inclusive", true));
      const value = pyFloat(bounds.max);
      parts.push(`${inclusive ? "at most" : "less than"} ${pyFormat(value, ",.0f")}`);
      partsFr.push(`${inclusive ? "au plus" : "moins de"} ${frNumber(value, ",.0f")}`);
    }
    if (!parts.length) return enfr("any volume", "tout volume");
    return enfr(parts.join(" and ") + ` ${label}`, partsFr.join(" et ") + ` ${label}`);
  }

  function variantRuleKind(rule) {
    const match = get(rule, "match");
    if (!isDict(match) || !has(match, "name_regex")) return null;
    const keys = keysOf(match);
    if (pyEq(get(rule, "select"), "annual_volume_band")) {
      return keys.length === 1 ? "annual_volume_band" : null;
    }
    if (isDict(get(rule, "peak_month"))) {
      return keys.every((k) => k === "name_regex" || k === "tariff_code") ? "peak_month" : null;
    }
    if (isList(get(rule, "levels"))) return keys.length === 1 ? "levels" : null;
    return null;
  }

  function fixedChargeVariantRules(usageLevels, fuel, sector, province) {
    return pyIter(or(get(or(usageLevels, {}), "fixed_charge_variants"), [])).filter((rule) => isDict(rule)
      && truthy(get(rule, "id")) && pyEq(get(rule, "fuel", fuel), fuel) && pyIn(sector, or(get(rule, "sectors"), []))
      && pyEq(get(rule, "province", province), province) && variantRuleKind(rule) !== null);
  }

  function peakMonthFactor(usageLevels, province, fuel, sector) {
    for (const entry of pyIter(or(get(or(usageLevels, {}), "peak_month_factors"), []))) {
      if (isDict(entry) && truthy(get(entry, "id")) && pyEq(get(entry, "province"), province)
          && pyEq(get(entry, "fuel", fuel), fuel) && pyIn(sector, or(get(entry, "sectors"), []))
          && isIntOrFloat(get(entry, "factor")) && entry.factor > 0) {
        return entry;
      }
    }
    return null;
  }

  // price_basis: [basis 'month'|'kwh'|'kw'|'percent', factor, conversions] or null for an unsupported unit.
  function priceBasis(component, daysPerMonth, powerFactor, volumeUnit) {
    const dpm = daysPerMonth === undefined ? DEFAULT_DAYS_PER_MONTH : daysPerMonth;
    const pf = powerFactor === undefined ? DEFAULT_POWER_FACTOR : powerFactor;
    const volume = volumeUnit === undefined ? "kwh" : volumeUnit;
    const unit = normUnit(get(component, "charge_unit"));
    const dpmText = pyFormat(dpm, "g");
    const dpmFr = frNumber(dpm, "g");
    if (unit.startsWith("%") || unit.startsWith("fraction")) return ["percent", 1.0, []];
    const fixed = {
      "$/month": [1.0, []],
      "$/30 days": [dpm / 30, [enfr(`$/30 days x ${dpmText}/30`, `$/30 jours x ${dpmFr}/30`)]],
      "$/day": [dpm, [enfr(`$/day x ${dpmText}`, `$/jour x ${dpmFr}`)]],
      "$/year": [1 / 12, [enfr("$/year / 12", "$/an / 12")]],
      "$/two months": [0.5, [enfr("$/two months / 2", "$/deux mois / 2")]],
      // One metering device (owner decision 8, 2026-11-20: Energir D1 basic fee).
      "$/metering device/day": [dpm, [enfr(`$/metering device/day x ${dpmText} (one metering device)`,
        `$/compteur/jour x ${dpmFr} (un seul compteur)`)]],
    };
    if (hasOwn(fixed, unit)) return ["month", fixed[unit][0], fixed[unit][1]];
    if (volume !== "kwh") return lookup(GAS_VOLUME_PRICES, volume, []).includes(unit) ? ["kwh", 1.0, []] : null;
    if (unit === "$/kwh") return ["kwh", 1.0, []];
    if (unit === "$/mwh") return ["kwh", 0.001, [enfr("$/MWh / 1,000", "$/MWh / 1 000")]];
    const match = reFull(String.raw`\$/(kw|kva)(?:[/-](month|day))?`, unit);
    if (!match) return null;
    let factor = 1.0;
    const conversions = [];
    if (match[2] === "day") {
      factor *= dpm;
      const name = match[1] === "kva" ? "kVA" : "kW";
      conversions.push(enfr(`$/${match[1]}/day x ${dpmText}`.replace(/kva/g, "kVA").replace(/kw/g, "kW"),
        `$/${name}/jour x ${dpmFr}`));
    } else if (reSearch(PER_30_DAYS, or(get(component, "notes"), ""), true)) {
      factor *= dpm / 30;
      conversions.push(enfr(`demand charge published per 30 days x ${dpmText}/30`,
        `frais de puissance publiés par 30 jours x ${dpmFr}/30`));
    }
    if (match[1] === "kva") {
      factor /= pf;
      conversions.push(enfr(`kVA = kW / ${pyFormat(pf, "g")}`, `kVA = kW / ${frNumber(pf, "g")}`));
    }
    return ["kw", factor, conversions];
  }

  function monthsFromText(text) {
    if (!isStr(text) || !pyStrip(text)) return null;
    const value = pyStrip(text);
    if (reFull(String.raw`\d{1,2}(?:\s*,\s*\d{1,2})*`, value)) {
      const months = value.split(",").map(pyInt);
      return months.every((m) => m >= 1 && m <= 12) && new Set(months).size === months.length ? months : null;
    }
    const found = reFindAll(MONTH_RE, value, true).map((m) =>
      [MONTH_INDEX[Array.from(pyLower(m[1])).slice(0, 3).join("")], m[2] === undefined ? null : m[2]]);
    if (found.length !== 2 || !reSearch(String.raw`[-\u2013]|\bto\b|\bthrough\b`, value)) return null;
    const start = found[0][0];
    let end = found[1][0];
    if (found[1][1] === "1" && end !== start) end = end === 1 ? 12 : end - 1;
    const months = [start];
    while (months[months.length - 1] !== end) months.push((months[months.length - 1] % 12) + 1);
    return months;
  }

  // season_months: [months or null (all year), problem or null].
  function seasonMonths(component, province, usageLevels) {
    const label = get(component, "season");
    const text = get(component, "season_months");
    if (!truthy(label) && !truthy(text)) return [null, null];
    const parsed = monthsFromText(text);
    let configured = null;
    for (const [key, entry] of pyItems(or(get(or(usageLevels, {}), "seasons"), {}))) {
      if (truthy(province) && key.startsWith(`${pyStr(province)}_`) && isDict(entry) && isStr(label)
          && isDict(get(entry, txt(label)))) {
        configured = get(entry[txt(label)], "months");
        break;
      }
    }
    if (truthy(configured) && truthy(parsed) && !pyEq(pySorted(pyIter(configured)), pySorted(parsed))) {
      return [null, enfr(`season '${pyStr(label)}' (${pyStr(text)}) differs from usage_levels months `
        + pyRepr(configured, "auto"), `la saison '${pyStr(label)}' (${pyStr(text)}) diffère des mois de usage_levels `
        + pyRepr(configured, "auto"))];
    }
    const months = or(configured, parsed);
    if (!truthy(months)) {
      return [null, enfr(`season '${pyStr(label)}' months not resolvable from ${pyRepr(text)}`,
        `les mois de la saison '${pyStr(label)}' ne peuvent pas être déduits de ${pyRepr(text)}`)];
    }
    const unique = [];
    for (const m of pyIter(months).map(pyInt)) if (!unique.includes(m)) unique.push(m);
    return [pySorted(unique), null];
  }

  function touShareInForce(entry, asOfOrd) {
    const bounds = [];
    for (const field of ["effective_date", "end_date"]) {
      const raw = get(entry, field);
      const parsed = asDate(raw);
      if (raw !== null && parsed === null) return null;
      bounds.push(parsed);
    }
    const [start, end] = bounds;
    return (start === null || start <= asOfOrd) && (end === null || asOfOrd < end);
  }

  function findTouShares(usageLevels, province, fuel, structure, sector, asOfOrd) {
    const inForce = [];
    for (const [key, entry] of pyItems(or(get(or(usageLevels, {}), "tou_shares"), {}))) {
      const applies = isDict(entry) ? get(entry, "applies_to") : null;
      if (!isDict(applies)) continue;
      let structures = get(applies, "structure");
      structures = isStr(structures) ? [structures] : Array.from(pyIter(or(structures, [])));
      if (!(pyEq(get(applies, "province"), province) && pyEq(get(applies, "fuel", fuel), fuel)
          && pyIn(structure, structures) && pyIn(sector, or(get(applies, "sectors"), [])))) {
        continue;
      }
      const window = touShareInForce(entry, asOfOrd);
      if (window === null) return [null, null];
      if (window) inForce.push([key, entry]);
    }
    return inForce.length === 1 ? inForce[0] : [null, null];
  }

  function bucketOf(componentType, basis) {
    if (pyIn(componentType, ["distribution", "delivery"])) {
      return lookup(table({ kwh: "distribution_volumetric", kw: "demand" }), basis, "fixed");
    }
    return lookup(table({ fixed: "fixed", energy: "energy", commodity: "energy", demand: "demand",
      transmission: "transmission", regulatory: "regulatory", rider: "riders", carbon: "carbon" }), componentType,
    "other");
  }

  function gasVolumeUnit(records) {
    const found = new Set();
    for (const record of records) {
      for (const comp of pyIter(or(get(record, "components"), []))) {
        const unit = normUnit(get(comp, "charge_unit"));
        for (const track of Object.keys(GAS_VOLUME_PRICES)) {
          if (GAS_VOLUME_PRICES[track].includes(unit)) found.add(track);
        }
      }
    }
    return found.size === 1 ? Array.from(found)[0] : null;
  }

  // _context: pricing inputs shared by every record of one model key at the as-of date.
  function makeContext(province, fuel, structure, sector, usageLevels, asOfOrd, blockPeriods, volumeUnit,
    percentageRiders, subsidies) {
    const levels = or(usageLevels, {});
    const [sharesId, entry] = findTouShares(levels, province, fuel, structure, sector, asOfOrd);
    return {
      as_of: asOfOrd, province, fuel, sector, usage_levels: levels,
      days_per_month: pyFloat(or(get(levels, "days_per_month"), DEFAULT_DAYS_PER_MONTH)),
      power_factor: pyFloat(or(get(levels, "power_factor_for_kva"), DEFAULT_POWER_FACTOR)),
      shares_id: sharesId, shares: get(or(entry, {}), "shares"), shares_entry: entry,
      reference: referenceCustomerEntries(levels, province, fuel, sector),
      variant_rules: fixedChargeVariantRules(levels, fuel, sector, province),
      peak_factor: peakMonthFactor(levels, province, fuel, sector),
      block_periods: pyIter(or(blockPeriods, [])).filter(isDict), volume_unit: volumeUnit === undefined ? "kwh" : volumeUnit,
      percent_entries: pyIter(or(percentageRiders, [])).filter(isDict),
      percent_review: pyIn(province, TERRITORIES), subsidies: subsidies === undefined ? null : subsidies,
    };
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Block windows, TOU shares and seasons (_period_and_tier_checks and its helpers)
  // ---------------------------------------------------------------------------------------------------------------

  // A Python set built from a list: the first of each equal value, in order.
  function uniqueBy(values) {
    const out = [];
    for (const v of values) if (!out.some((w) => pyEq(w, v))) out.push(v);
    return out;
  }

  function addUnique(list, value) {
    if (!list.some((w) => pyEq(w, value))) list.push(value);
  }

  const range = (lo, hi) => Array.from({ length: Math.max(0, hi - lo) }, (_, k) => lo + k);

  // A dict key for a tier number: Python's 1, 1.0 and True are one key.
  function numKey(value) {
    if (typeof value === "boolean") return Number(value);
    if (typeof value === "number") return value === 0 ? 0 : value;
    if (value === null || value === undefined) return "None";
    return "s:" + txt(value);
  }

  function strictStr(value) {
    if (!isStr(value)) throw new EngineError("can only concatenate str (not another type) to str");
    return txt(value);
  }

  function joinStrict(values, separator) {
    return values.map(strictStr).join(separator);
  }

  // A dict keyed by tuples, in insertion order (Python dict semantics for the engine's (type, season) keys).
  class TupleMap {
    constructor() {
      this.map = new Map();
    }
    static code(key) {
      return JSON.stringify(key.map((k) => (k instanceof EnFr ? k.en : k === undefined ? null : k)));
    }
    add(key, value) {
      const c = TupleMap.code(key);
      if (!this.map.has(c)) this.map.set(c, [key, []]);
      this.map.get(c)[1].push(value);
    }
    get(key) {
      const e = this.map.get(TupleMap.code(key));
      return e ? e[1] : undefined;
    }
    set(key, list) {
      const c = TupleMap.code(key);
      if (this.map.has(c)) this.map.get(c)[1] = list;
      else this.map.set(c, [key, list]);
    }
    delete(key) {
      this.map.delete(TupleMap.code(key));
    }
    keys() {
      return Array.from(this.map.values(), (e) => e[0]);
    }
    values() {
      return Array.from(this.map.values(), (e) => e[1]);
    }
    entries() {
      return Array.from(this.map.values());
    }
  }

  function blockPeriodEntry(record, components, entries) {
    const names = components.map((comp) => or(get(comp, "component_name"), ""));
    for (const entry of entries) {
      const match = or(get(entry, "match"), {});
      if (!pyEq(get(entry, "utility"), get(record, "utility_name")) || !truthy(match)) continue;
      if (has(match, "tariff_code") && !pyEq(get(record, "tariff_code"), match.tariff_code)) continue;
      if (has(match, "tariff_code_regex") && !fullmatch(match.tariff_code_regex, get(record, "tariff_code"))) continue;
      if (has(match, "name_regex") && !fullmatch(match.name_regex, get(record, "name"))) continue;
      const regex = get(entry, "component_name_regex");
      if (regex !== null && !names.some((name) => fullmatch(regex, name))) continue;
      return entry;
    }
    return null;
  }

  // _energy_tier_scale: [scale 'month'|'kw'|'kva' or null, factor, conversions, problem, block_periods entry id].
  function energyTierScale(unit, record, ctx, components) {
    const text = normUnit(unit);
    const dpm = ctx.days_per_month;
    const dpmText = pyFormat(dpm, "g");
    const dpmFr = frNumber(dpm, "g");
    const volume = ctx.volume_unit;
    if (volume !== "kwh") {
      // Gas blocks: monthly volume thresholds in the model's own unit, or daily ones x days per month (owner decision 8).
      if (lookup(GAS_BLOCK_UNITS, volume, []).includes(text)) return ["month", 1.0, [], null, null];
      if (lookup(GAS_DAILY_BLOCK_UNITS, volume, []).includes(text)) {
        const name = VOLUME_LABELS[volume];
        return ["month", dpm, [enfr(`block threshold ${name}/day x ${dpmText}`, `seuil de tranche en ${name}/jour x ${dpmFr}`)],
          null, null];
      }
      const label = pyStr(lookup(VOLUME_LABELS, volume, volume));
      return [null, 1.0, [], enfr(`tier threshold unit ${pyRepr(unit)} not supported for ${label} gas blocks`,
        `unité de seuil de palier ${pyRepr(unit)} non prise en charge pour les tranches de gaz en ${label}`), null];
    }
    if (TIER_UNITS.includes(text)) return ["month", 1.0, [], null, null];
    if (text === "kwh/day" || text === "kwh per day") {
      return ["month", dpm, [enfr(`block threshold kWh/day x ${dpmText}`, `seuil de tranche en kWh/jour x ${dpmFr}`)], null,
        null];
    }
    if (reFull(String.raw`kwh ?(?:/|per) ?(?:kw|kilowatt)(?: of (?:billing|maximum) demand)?(?:/month| per month)?`, text)) {
      return ["kw", 1.0, [enfr("block threshold per kW x the level's kW", "seuil de tranche par kW x les kW du niveau")],
        null, null];
    }
    if (reFull(String.raw`kwh ?(?:/|per) ?kva(?: of (?:billing|maximum) demand)?(?:/month| per month)?`, text)) {
      return ["kva", 1.0, [enfr(`block threshold per kVA x the level's kVA (kW / ${pyFormat(ctx.power_factor, "g")})`,
        `seuil de tranche par kVA x les kVA du niveau (kW / ${frNumber(ctx.power_factor, "g")})`)], null, null];
    }
    if (text !== "kwh") {
      return [null, 1.0, [], enfr(`tier threshold unit ${pyRepr(unit)} not supported`,
        `unité de seuil de palier ${pyRepr(unit)} non prise en charge`), null];
    }
    const entry = blockPeriodEntry(record, components, or(ctx.block_periods, []));
    if (entry === null) {
      return [null, 1.0, [], enfr(`tier threshold unit ${pyRepr(unit)} has no stated period (no reviewed `
        + "data/models/block_periods.json entry)", `l'unité de seuil de palier ${pyRepr(unit)} n'indique aucune période `
        + "(aucune entrée révisée dans data/models/block_periods.json)"), null];
    }
    const period = get(entry, "threshold_period");
    const entryId = get(entry, "id");
    const id = pyStr(entryId);
    const factors = {
      month: [1.0, enfr(`block threshold kWh per month (${id})`, `seuil de tranche en kWh par mois (${id})`)],
      two_months: [0.5, enfr(`block threshold kWh per two months / 2 (${id})`,
        `seuil de tranche en kWh par deux mois / 2 (${id})`)],
      day: [dpm, enfr(`block threshold kWh per day x ${dpmText} (${id})`, `seuil de tranche en kWh par jour x ${dpmFr} (${id})`)],
    };
    if (!(isStr(period) && hasOwn(factors, txt(period)))) {
      const state = period === null ? "no period stated" : `unsupported threshold_period ${pyRepr(period)}`;
      const stateFr = period === null ? "aucune période indiquée" : `threshold_period ${pyRepr(period)} non pris en charge`;
      return [null, 1.0, [], enfr(`tier threshold unit ${pyRepr(unit)} has no stated period (data/models/block_periods.json `
        + `entry ${id}: ${state})`, `l'unité de seuil de palier ${pyRepr(unit)} n'indique aucune période (entrée ${id} `
        + `de data/models/block_periods.json : ${stateFr})`), null];
    }
    const [factor, conversion] = factors[txt(period)];
    return ["month", factor, [conversion], null, entryId];
  }

  function demandTierFactor(unit, powerFactor) {
    const match = reFull(String.raw`(kw|kva)(?: of (?:billing|maximum|peak metered) demand)?`, normUnit(unit));
    if (!match) return null;
    return match[1] === "kva" ? powerFactor : 1.0;
  }

  // _block_windows: [Map(tier number -> [lower, upper]) or null, problem or null].
  function blockWindows(rows, factor) {
    const numbers = rows.map(([, comp]) => get(comp, "tier_number"));
    if (numbers.every((n) => pyIn(n, [1, 2]))) {
      const bounds = [];
      for (const [, comp] of rows) {
        if (get(comp, "tier_threshold") === null) continue;
        const b = pyFloat(comp.tier_threshold);
        if (!bounds.some((x) => x === b)) bounds.push(b);
      }
      if (bounds.length !== 1) {
        return [null, enfr("tier thresholds missing or inconsistent", "seuils de palier manquants ou incohérents")];
      }
      const boundary = bounds[0] * factor;
      return [new Map([[1, [0.0, boundary]], [2, [boundary, Infinity]]]), null];
    }
    if (!pyEq(numbers, range(1, rows.length + 1))) {
      const listed = pyRepr(numbers, "int");
      return [null, enfr(`tier numbers ${listed} are not 1..n`, `les numéros de palier ${listed} ne sont pas 1..n`)];
    }
    const windows = new Map();
    let lower = 0.0;
    for (let index = 0; index < rows.length; index += 1) {
      const comp = rows[index][1];
      const threshold = get(comp, "tier_threshold");
      let upper;
      if (index === rows.length - 1) {
        if (threshold !== null && pyFloat(threshold) * factor !== lower) {
          return [null, enfr(`last tier threshold ${pyStr(threshold, "float")} differs from the previous upper bound `
            + pyFormat(lower, "g"), `le seuil du dernier palier (${pyStr(threshold, "float")}) diffère de la borne `
            + `supérieure précédente (${frNumber(lower, "g")})`)];
        }
        upper = Infinity;
      } else if (threshold === null || pyFloat(threshold) * factor < lower) {
        return [null, enfr("tier thresholds missing or decreasing", "seuils de palier manquants ou décroissants")];
      } else {
        upper = pyFloat(threshold) * factor;
      }
      windows.set(numKey(get(comp, "tier_number")), [lower, upper]);
      lower = upper;
    }
    return [windows, null];
  }

  function windowOf(windows, comp) {
    const w = windows.get(numKey(get(comp, "tier_number")));
    if (w === undefined) throw new EngineError("KeyError: tier number");
    return w;
  }

  const thresholdUnits = (rows) =>
    uniqueBy(rows.filter(([, comp]) => get(comp, "tier_threshold") !== null).map(([, comp]) => get(comp, "tier_unit")));
  const sortedUnitsText = (units) => pyRepr(pySorted(units.map((u) => pyStr(u))));

  function tierWindows(group, ctx, record) {
    const rows = pySorted(group, ([, comp]) => or(get(comp, "tier_number"), 0));
    const names = rows.map(([item]) => item.component).join(", ");
    const units = thresholdUnits(rows);
    if (units.length > 1) {
      const listed = sortedUnitsText(units);
      return [enfr(`tier threshold units differ ${listed}: ${names}`,
        `les unités des seuils de palier diffèrent (${listed}) : ${names}`)];
    }
    const fallback = ctx.volume_unit === "kwh" ? "kWh/month" : lookup(GAS_BLOCK_UNITS, ctx.volume_unit, [""])[0];
    const [scale, factor, conversions, problem, entryId] = energyTierScale(units.length ? units[0] : fallback, record, ctx,
      rows.filter(([, comp]) => get(comp, "tier_threshold") !== null).map(([, comp]) => comp));
    if (truthy(problem)) {
      return [enfr(`${problem}: ${names}`, frenchOf(problem) ? `${frenchOf(problem)} : ${names}` : null)];
    }
    if ((scale === "kw" || scale === "kva") && rows.some(([, comp]) =>
      reSearch(CAP_RE, txt(or(get(comp, "component_name"), "")) + " " + noteBody(comp), true))) {
      return [enfr(`block threshold with a published cap that is not structured: ${names}`,
        `seuil de tranche avec un plafond publié qui n'est pas structuré : ${names}`)];
    }
    const [windows, failure] = blockWindows(rows, factor);
    if (truthy(failure)) {
      return [enfr(`${failure}: ${names}`, frenchOf(failure) ? `${frenchOf(failure)} : ${names}` : null)];
    }
    for (const [item, comp] of rows) {
      [item.tier_lower, item.tier_upper] = windowOf(windows, comp);
      item.tier_scale = scale;
      const merged = [];
      for (const text of [...pyIter(or(get(item, "conversions"), [])), ...conversions]) {
        if (!merged.some((other) => txt(other) === txt(text))) merged.push(text);
      }
      item.conversions = merged;
      if (truthy(entryId)) item.block_period = entryId;
    }
    return [];
  }

  function demandWindows(group, ctx) {
    const rows = pySorted(group, ([, comp]) => or(get(comp, "tier_number"), 0));
    const names = rows.map(([item]) => item.component).join(", ");
    const units = thresholdUnits(rows);
    if (!units.length) {
      return [enfr(`demand block thresholds missing: ${names}`, `seuils des tranches de puissance manquants : ${names}`)];
    }
    const factors = uniqueBy(units.map((unit) => demandTierFactor(unit, ctx.power_factor)));
    if (factors.length !== 1 || factors.includes(null)) {
      const listed = sortedUnitsText(units);
      return [enfr(`demand block threshold unit ${listed} not supported: ${names}`,
        `unité de seuil des tranches de puissance ${listed} non prise en charge : ${names}`)];
    }
    const [windows, problem] = blockWindows(rows, factors[0]);
    if (truthy(problem)) {
      return [enfr(`demand ${problem}: ${names}`,
        frenchOf(problem) ? `${frenchOf(problem)} (tranches de puissance) : ${names}` : null)];
    }
    for (const [item, comp] of rows) [item.demand_lower, item.demand_upper] = windowOf(windows, comp);
    return [];
  }

  // _period_and_tier_checks: TOU shares, block windows and demand thresholds on the priced items; blockers otherwise.
  function periodAndTierChecks(priced, ctx, record) {
    const blockers = [];
    const shares = ctx.shares;
    const energyPeriods = [];
    const tierGroups = new TupleMap();
    const demandGroups = new TupleMap();
    const seasons = new Map();
    for (const [item, comp] of priced) {
      const period = get(comp, "tou_period");
      const tier = get(comp, "tier_number");
      const name = item.component;
      if (item.basis === "kw") {
        const threshold = get(comp, "demand_threshold_kw");
        if (truthy(period)) {
          blockers.push(enfr(`time-period demand charge not computable: ${name}`,
            `frais de puissance par période horaire non calculables : ${name}`));
        } else if (tier !== null && threshold !== null) {
          blockers.push(enfr(`demand block and demand threshold both set: ${name}`,
            `tranche de puissance et seuil de puissance tous deux définis : ${name}`));
        } else if (tier !== null) {
          demandGroups.add([item.type, get(item, "season")], [item, comp]);
        } else if (threshold !== null) {
          if (pyLower(or(get(item, "unit"), "")).includes("kva")) {
            blockers.push(enfr(`kW demand threshold on a kVA charge not computable: ${name}`,
              `seuil de puissance en kW sur des frais en kVA non calculable : ${name}`));
          } else {
            item.demand_lower = pyFloat(threshold);
            item.demand_upper = Infinity;
          }
        }
        continue;
      }
      if (item.basis !== "kwh") continue;
      if (truthy(period)) {
        const share = dget(or(shares, {}), period);
        if (share === null && pyFloat(item.value) === 0.0) {
          item.share = 0.0;
        } else if (share === null) {
          const source = pyStr(or(ctx.shares_id, "no matching share set"));
          const sourceFr = pyStr(or(ctx.shares_id, "aucun ensemble de parts correspondant"));
          blockers.push(enfr(`no official kWh share for TOU period '${pyStr(period)}' (${source}): ${name}`,
            `aucune part officielle des kWh pour la période '${pyStr(period)}' (${sourceFr}) : ${name}`));
        } else {
          item.share = pyFloat(share);
        }
        if (pyIn(item.type, ENERGY_TYPES)) addUnique(energyPeriods, period);
      }
      if (tier !== null) {
        if (truthy(period)) {
          blockers.push(enfr(`tiered time-of-use price not computable: ${name}`,
            `prix par paliers selon l'heure non calculable : ${name}`));
        } else {
          tierGroups.add([item.type, get(item, "season")], [item, comp]);
        }
      }
      if (pyIn(item.type, ENERGY_TYPES) && truthy(get(item, "months"))) {
        const key = pyStr(get(item, "season"));
        if (!seasons.has(key)) seasons.set(key, item.months);
      }
    }
    if (energyPeriods.length && truthy(shares)) {
      const official = uniqueBy(pyIter(shares));
      const same = official.length === energyPeriods.length && energyPeriods.every((p) => official.some((q) => pyEq(p, q)));
      if (!same) {
        const found = pyRepr(pySorted(energyPeriods));
        const wanted = pyRepr(pySorted(pyIter(shares)));
        blockers.push(enfr(`TOU periods ${found} do not match the official share set ${wanted}`,
          `les périodes selon l'heure ${found} ne correspondent pas à l'ensemble officiel de parts ${wanted}`));
      }
    }
    if (seasons.size) {
      const all = pySorted([].concat(...Array.from(seasons.values(), (months) => pyIter(months))));
      if (!pyEq(all, range(1, 13))) {
        const found = pyJsonDumps(seasons, true, "int");
        blockers.push(enfr("seasonal energy prices do not cover each month exactly once: " + found,
          "les prix saisonniers de l'énergie ne couvrent pas chaque mois exactement une fois : " + found));
      }
    }
    // An unseasoned first block followed by seasonal blocks (Liberty Gas NB LGS) applies in every season.
    for (const ctype of pySorted(uniqueBy(tierGroups.keys().map((key) => key[0])), (k) => pyStr(k))) {
      const plain = tierGroups.get([ctype, null]);
      const seasonal = tierGroups.keys().filter((key) => pyEq(key[0], ctype) && key[1] !== null);
      const numbers = uniqueBy((plain || []).map(([, comp]) => get(comp, "tier_number")));
      if (plain && plain.length && seasonal.length && !seasonal.some((key) =>
        tierGroups.get(key).some(([, comp]) => pyIn(get(comp, "tier_number"), numbers)))) {
        for (const key of seasonal) tierGroups.set(key, plain.concat(tierGroups.get(key)));
        tierGroups.delete([ctype, null]);
      }
    }
    const shared = new Map();
    for (const [key, group] of tierGroups.entries()) {
      blockers.push(...tierWindows(group, ctx, or(record, {})));
      for (const [item, comp] of group) {
        if (key[1] !== null && get(comp, "season") === null && has(item, "tier_lower")) {
          const list = shared.get(item) || [];
          if (!list.some((w) => w[0] === item.tier_lower && w[1] === item.tier_upper)) {
            list.push([item.tier_lower, item.tier_upper]);
          }
          shared.set(item, list);
        }
      }
    }
    if (Array.from(shared.values()).some((list) => list.length > 1)) {
      blockers.push(enfr("an unseasoned block has different bounds in different seasons",
        "une tranche non saisonnière a des bornes différentes selon la saison"));
    }
    for (const group of demandGroups.values()) blockers.push(...demandWindows(group, ctx));
    return blockers;
  }

  // ---------------------------------------------------------------------------------------------------------------
  // _prepare: classify a record's components once (level-independent)
  // ---------------------------------------------------------------------------------------------------------------

  const VARIANTS_BLOCKER = "fixed charge published as variants without a selection rule: ";
  const VARIANTS_BLOCKER_FR = "frais fixes publiés en variantes sans règle de sélection : ";
  const BANDS_BLOCKER = "fixed charge published as annual-volume bands without a selection rule: ";
  const BANDS_BLOCKER_FR = "frais fixes publiés en tranches de volume annuel sans règle de sélection : ";

  function isPercentage(component) {
    const unit = normUnit(get(component, "charge_unit"));
    return unit.startsWith("%") || unit.startsWith("fraction");
  }

  function stem(name) {
    const match = reMatch(VARIANT_NAME, or(name, ""));
    return pyLower(pyStrip(match ? match[1] : or(name, "")));
  }

  function fixedVariantGroups(rows) {
    const groups = new Map();
    for (const [item, comp] of rows) {
      const match = pyEq(item.type, "fixed") ? reMatch(VARIANT_NAME, item.component) : null;
      if (match) {
        const key = pyLower(match[1]);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push([item, comp]);
      }
    }
    return Array.from(groups.values()).filter((members) => members.length > 1);
  }

  function variantsBlocker(members) {
    const names = members.map(([item]) => item.component).join("; ");
    return enfr(VARIANTS_BLOCKER + names, VARIANTS_BLOCKER_FR + names);
  }

  function annualBandGroups(priced, ctx) {
    const units = lookup(GAS_ANNUAL_UNITS, ctx.volume_unit, []);
    const groups = new TupleMap();
    for (const [item, comp] of priced) {
      if (item.basis === "month" && get(comp, "tier_number") !== null) groups.add([item.type], [item, comp]);
    }
    const annual = (comp) => units.includes(normUnit(get(comp, "tier_unit")));
    // The open-ended last band has no threshold (and so no unit); every bounded band must be in an annual unit.
    return groups.values().filter((rows) => rows.length > 1 && rows.some(([, comp]) => annual(comp))
      && rows.every(([, comp]) => annual(comp) || get(comp, "tier_threshold") === null))
      .map((rows) => pySorted(rows, ([, comp]) => or(get(comp, "tier_number"), 0)));
  }

  function percentageEntriesFor(record, component, entries) {
    return entries.filter((entry) => {
      const match = or(get(entry, "match"), {});
      return pyEq(get(entry, "utility"), get(record, "utility_name"))
        && fullmatch(get(match, "component_name_regex"), get(component, "component_name"))
        && (!has(match, "tariff_code_regex") || fullmatch(match.tariff_code_regex, get(record, "tariff_code")));
    });
  }

  const PERCENT_REASONS = table({ apply: null, exclude: "percentage_excluded", subsidy: "subsidy" });

  function prepare(record, ctx) {
    const items = [];
    let priced = [];
    const blockers = [];
    const alternatives = new TupleMap();
    const alternativeRows = new TupleMap();
    const pricedSlots = [];
    const coveredStems = [];
    const market = [];
    const marketOther = [];
    let energySeen = false;
    let marketEnergy = false;
    for (const comp of pyIter(or(get(record, "components"), []))) {
      const name = or(get(comp, "component_name"), "");
      const ctype = get(comp, "component_type");
      energySeen = energySeen || pyIn(ctype, ENERGY_TYPES);
      const item = { component: name, type: ctype, sub_component: get(comp, "sub_component"),
        value: get(comp, "charge_value"), unit: get(comp, "charge_unit") };
      for (const field of ["tou_period", "season", "tier_number", "effective_date", "end_date"]) {
        if (get(comp, field) !== null) item[field] = comp[field];
      }
      if (truthy(get(comp, "pair_part"))) item.pair_part = comp.pair_part;
      // Percentage components: the reviewed entry (owner decision 64) is looked up whatever the dates.
      const pctEntries = isPercentage(comp) ? percentageEntriesFor(record, comp, or(ctx.percent_entries, [])) : [];
      const pctEntry = pctEntries.length === 1 ? pctEntries[0] : null;
      if (pctEntry !== null) {
        item.percentage_entry = pctEntry.id;
        if (pyEq(get(pctEntry, "treatment"), "subsidy")) {
          item.limit_kwh = get(comp, "tier_threshold");
          item.limit_unit = get(comp, "tier_unit");
        }
      }
      let reason = componentExclusion(comp, ctx.as_of);
      const reference = reason === "conditional" || reason === "optional"
        ? referenceCustomerMatch(comp, ctx.reference, reason) : null;
      if (truthy(reference)) reason = null;
      let basis = null;
      if (reason === null) {
        basis = priceBasis(comp, ctx.days_per_month, ctx.power_factor, ctx.volume_unit);
        if (basis === null) {
          reason = "unsupported_unit";
        } else if (basis[0] === "percent") {
          if (pctEntry !== null) {
            if (!isStr(pctEntry.treatment) || !(txt(pctEntry.treatment) in PERCENT_REASONS)) {
              throw new EngineError("KeyError: percentage treatment");
            }
            reason = PERCENT_REASONS[txt(pctEntry.treatment)];
          } else if (pctEntries.length > 1 || ctx.percent_review) {
            reason = "percentage_unreviewed";
            const several = pctEntries.length ? " matches more than one entry" : "";
            const severalFr = pctEntries.length ? " correspond à plus d'une entrée" : "";
            const value = `(${pyStr(item.value, "float")} ${pyStr(item.unit)})`;
            blockers.push(enfr(`${EXCLUSION_TEXT[reason]} (owner decision 64): ${pyStr(name)} ${value}` + several,
              `${EXCLUSION_TEXT_FR[reason]} (décision 64 du responsable du projet) : ${pyStr(name)} ${value}` + severalFr));
          } else {
            reason = "percentage_base_not_computable";
          }
        }
      }
      if (reason === "unsupported_unit" || reason === "no_value") {
        blockers.push(enfr(`${EXCLUSION_TEXT[reason]}: ${pyStr(name)} (${pyStr(item.unit)})`,
          `${EXCLUSION_TEXT_FR[reason]} : ${pyStr(name)} (${pyStr(item.unit)})`));
      } else if (reason === "market_pending") {
        market.push(name);
        marketEnergy = true;
      } else if (reason === "market_indexed_non_energy") {
        marketOther.push(`${pyStr(name)} (${pyStr(get(comp, "market_reference"))})`);
      } else if (reason === "alternative") {
        alternatives.add([ctype, get(comp, "sub_component")], name);
        alternativeRows.add([ctype, get(comp, "sub_component")], [item, comp]);
      } else if (reason === "conditional" || reason === "optional") {
        addUnique(coveredStems, [ctype, stem(name)]);
      }
      if (reason !== null) {
        item.status = "excluded";
        item.reason = reason;
        items.push(item);
        continue;
      }
      const [months, problem] = seasonMonths(comp, ctx.province, ctx.usage_levels);
      if (truthy(problem)) {
        blockers.push(enfr(`${problem}: ${pyStr(name)}`, frenchOf(problem) ? `${frenchOf(problem)} : ${pyStr(name)}` : null));
      }
      if (basis === null) throw new EngineError("AssertionError");
      const [kind, factor, conversions] = basis;
      Object.assign(item, { status: "included", basis: kind, factor, bucket: bucketOf(ctype, kind), months, conversions });
      if (kind === "percent" && pctEntry !== null) {
        item.reason = PERCENT_PREFIX + strictStr(pctEntry.id);
        item.percent_base = pctEntry.base.component_name_regex;
      }
      if (truthy(reference)) {
        item.reason = REFERENCE_PREFIX + strictStr(reference);
        const entry = ctx.reference.find((e) => pyEq(get(e, "id"), reference)) || {};
        if (isDict(get(entry, "annual_volume"))) item.annual_limit = Object.assign({}, entry.annual_volume, { entry: reference });
      }
      items.push(item);
      priced.push([item, comp]);
      addUnique(pricedSlots, [ctype, get(comp, "sub_component")]);
      addUnique(coveredStems, [ctype, stem(name)]);
    }
    for (const [item] of priced) {
      // A reviewed rider whose base names no priced charge would be priced at zero: fail closed instead.
      if (item.basis === "percent" && !priced.some(([other]) =>
        other.basis !== "percent" && fullmatch(item.percent_base, other.component))) {
        const entryId = item.reason.slice(PERCENT_PREFIX.length);
        blockers.push(enfr(`percentage rider ${pyStr(item.component)}: its reviewed base (${entryId}) names no priced charge`,
          `avenant tarifaire en pourcentage ${pyStr(item.component)} : sa base révisée (${entryId}) `
          + "ne nomme aucun des frais évalués"));
      }
    }
    const variantSlots = new Map();
    const ordered = pySorted(alternatives.entries(), ([slot, names]) => `(${reprTuple(slot)}, ${pyRepr(names)})`);
    for (const [slot, names] of ordered) {
      if (!pricedSlots.some((s) => pyEq(s, slot))
          && !names.every((n) => coveredStems.some((c) => pyEq(c, [slot[0], stem(n)])))) {
        const stems = uniqueBy(names.map(stem));
        // One stem with at least one qualifier: 'Charge' and 'Charge (higher consumption)' (Liberty Gas NB) are
        // variants of one charge as much as 'Charge (single phase)' and 'Charge (three phase)'.
        if (pyEq(slot[0], "fixed") && stems.length === 1 && names.some((n) => reMatch(VARIANT_NAME, n))) {
          if (!variantSlots.has(stems[0])) variantSlots.set(stems[0], []);
          variantSlots.get(stems[0]).push([blockers.length, alternativeRows.get(slot)]);
        }
        blockers.push(enfr("charge published only as conditional alternatives: " + joinStrict(names, "; "),
          "frais publiés seulement sous forme d'alternatives conditionnelles : " + joinStrict(names, "; ")));
      }
    }
    const variantGroups = Array.from(variantSlots.values())
      .filter((slots) => slots.reduce((n, [, rows]) => n + rows.length, 0) > 1)
      .map((slots) => ({ members: [].concat(...slots.map(([, rows]) => rows)), blockers: slots.map(([i]) => i) }));
    for (const members of fixedVariantGroups(priced)) {
      variantGroups.push({ members, blockers: [blockers.length] });
      blockers.push(variantsBlocker(members));
    }
    for (const members of annualBandGroups(priced, ctx)) {
      const [windows, problem] = blockWindows(members, 1.0);
      const names = members.map(([item]) => item.component).join("; ");
      if (truthy(problem)) {
        blockers.push(enfr(`annual-volume bands: ${problem}: ${names}`,
          frenchOf(problem) ? `tranches de volume annuel : ${frenchOf(problem)} : ${names}` : null));
        continue;
      }
      const bands = new Map(members.map(([item, comp]) => [item, windowOf(windows, comp)]));
      variantGroups.push({ members, blockers: [blockers.length], kind: "annual_volume_band", windows: bands });
      blockers.push(enfr(BANDS_BLOCKER + names, BANDS_BLOCKER_FR + names));
    }
    const grouped = new Set();
    for (const group of variantGroups) for (const [item] of group.members) grouped.add(item);
    priced = priced.filter(([item]) => !grouped.has(item));
    if (truthy(get(or(get(record, "pair"), {}), "blocker"))) blockers.push(record.pair.blocker);
    blockers.push(...periodAndTierChecks(priced, ctx, record));
    let energyStatus;
    if (marketEnergy) {
      energyStatus = "market_pending";
    } else if (priced.some(([item]) => pyIn(item.type, ENERGY_TYPES))) {
      energyStatus = "included";
    } else if (energySeen) {
      energyStatus = "excluded";
      blockers.push(enfr("energy components exist but none is unconditional and in effect",
        "des composantes d'énergie existent, mais aucune n'est inconditionnelle et en vigueur"));
    } else {
      energyStatus = "absent";
    }
    const ended = asDate(get(record, "end_date"));
    if (ended !== null && ended < asOf(ctx.as_of)) {
      // A record past its own end date is not in effect (owner decision 2026-11-19).
      blockers.push(enfr(`record ended on ${isoformat(ended)}; no newer record is stored`,
        `l'enregistrement a pris fin le ${frDay(isoformat(ended))}; aucun enregistrement plus récent n'est conservé`));
    }
    return { items, priced, blockers, blockers_fr: blockers.map((b) => frenchOf(b) || ""), energy_status: energyStatus,
      market_pending: market, market_other: marketOther, power_factor: ctx.power_factor, variant_groups: variantGroups,
      volume_unit: ctx.volume_unit, utility: get(record, "utility_name"), tariff_code: get(record, "tariff_code") };
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Fixed-charge variants and the monthly cost at one level (_select_variants, _price)
  // ---------------------------------------------------------------------------------------------------------------

  function variantRuleApplies(rule, prep, levelId, peak) {
    if (!pyIn(get(rule, "utility"), [null, prep.utility])) return false;
    if (has(rule.match, "tariff_code") && !pyEq(rule.match.tariff_code, prep.tariff_code)) return false;
    const kind = variantRuleKind(rule);
    if (kind === "levels") return pyIn(levelId, rule.levels);
    if (kind === "peak_month") return peak !== null && within(peak, rule.peak_month);
    return kind === "annual_volume_band";
  }

  // _select_variants: [chosen variants, Set of the blocker indexes they resolve] at one usage level.
  function selectVariants(prep, ctx, levelId, quantity) {
    const amount = quantity === undefined ? null : quantity;
    let peak = null;
    if (amount !== null && truthy(ctx.peak_factor)) peak = pyFloat(amount) * pyFloat(ctx.peak_factor.factor);
    const rules = or(ctx.variant_rules, []).filter((rule) => variantRuleApplies(rule, prep, levelId, peak));
    const choices = [];
    const resolved = new Set();
    for (const group of rules.length ? or(prep.variant_groups, []) : []) {
      let hits = [];
      if (group.kind === "annual_volume_band") {
        const rule = rules.find((r) => variantRuleKind(r) === "annual_volume_band"
          && group.members.every(([item]) => fullmatch(r.match.name_regex, item.component))) || null;
        if (rule !== null && amount !== null) {
          const annual = pyFloat(amount) * 12;
          hits = group.members.filter(([item]) => group.windows.get(item)[0] < annual && annual < group.windows.get(item)[1])
            .map(([item, comp]) => [item, comp, rule]);
        }
      } else {
        for (const [item, comp] of group.members) {
          const rule = rules.find((r) => variantRuleKind(r) !== "annual_volume_band"
            && fullmatch(r.match.name_regex, item.component)) || null;
          if (rule !== null) hits.push([item, comp, rule]);
        }
      }
      if (hits.length !== 1 || get(hits[0][1], "charge_value") === null) continue;
      const [item, comp, rule] = hits[0];
      // As in Python, a variant is read in the electricity default unit basis (per-month units only).
      const basis = priceBasis(comp, ctx.days_per_month, ctx.power_factor);
      const [months, problem] = seasonMonths(comp, ctx.province, ctx.usage_levels);
      if (basis === null || basis[0] !== "month" || truthy(problem)) continue;
      const [kind, factor, conversions] = basis;
      const chosen = Object.assign({}, item, { status: "included", basis: kind, factor, bucket: bucketOf(item.type, kind),
        months, conversions, reason: VARIANT_PREFIX + strictStr(rule.id) });
      choices.push({ item: chosen, source: item, rule: rule.id, members: group.members.map(([member]) => member) });
      for (const index of group.blockers) resolved.add(index);
    }
    return [choices, resolved];
  }

  const monthWeight = (item) => (truthy(get(item, "months")) ? item.months.length / 12 : 1.0);

  // _price: the monthly cost of a prepared record at one level; amounts align with prep.priced.
  function price(prep, kwh, kw, selection) {
    const [choices, resolved] = selection || [[], new Set()];
    const reasons = prep.blockers.filter((_, index) => !resolved.has(index));
    if (kw === null && prep.priced.some(([item]) => item.basis === "kw")) {
      reasons.push(enfr("demand charges present but the usage level has no kW",
        "des frais de puissance sont présents, mais le niveau de consommation n'a pas de kW"));
    }
    if (kw === null) {
      for (const [item] of prep.priced) {
        if (item.tier_scale === "kw" || item.tier_scale === "kva") {
          reasons.push(enfr(`tier threshold unit per ${item.tier_scale} not supported at a level without kW: `
            + pyStr(item.component), `unité de seuil de palier par ${item.tier_scale} non prise en charge à un niveau sans `
            + `kW : ${pyStr(item.component)}`));
        }
      }
    }
    for (const [item] of prep.priced) {
      const limit = get(item, "annual_limit");
      if (truthy(limit) && !within(pyFloat(kwh) * 12, limit)) {
        // e.g. Energir load balancing: below 75,000 m3 a year only; above it a load-factor formula price applies.
        const bounds = boundsText(limit, get(limit, "unit", ""));
        const otherwise = get(limit, "otherwise");
        const otherwiseFr = truthy(otherwise) ? get(limit, "otherwise_fr") : "un autre prix s'applique";
        const entry = pyStr(get(limit, "entry"));
        reasons.push(enfr(`${pyStr(item.component)} is priced for the reference customer only at ${bounds} a year `
          + `(${entry}); ${pyStr(or(otherwise, "another price applies"))}`, truthy(otherwiseFr)
          ? `${pyStr(item.component)} est évalué pour le client de référence seulement à ${pyStr(frenchOf(bounds))} `
            + `par année (${entry}); ${pyStr(otherwiseFr)}` : null));
      }
    }
    if (reasons.length) {
      return { status: "not_computable", cost: null, energy_charge_subtotal: null, reasons,
        reasons_fr: reasons.map((r) => frenchOf(r) || ""), amounts: [], variants: [] };
    }
    const amounts = [];
    for (const [item] of prep.priced) {
      if (item.basis === "percent") {
        amounts.push(0.0); // priced below, from the charges of its base at this level
        continue;
      }
      let quantity;
      if (item.basis === "month") {
        quantity = 1.0;
      } else if (item.basis === "kw") {
        quantity = pyFloat(or(kw, 0.0));
        if (has(item, "demand_lower")) quantity = pyMax(0.0, pyMin(quantity, item.demand_upper) - item.demand_lower);
      } else {
        quantity = pyFloat(kwh);
        if (has(item, "tier_lower")) {
          const scale = item.tier_scale === "kw" ? pyFloat(or(kw, 0.0))
            : item.tier_scale === "kva" ? pyFloat(or(kw, 0.0)) / prep.power_factor : 1.0;
          const upper = Number.isFinite(item.tier_upper) ? item.tier_upper * scale : Infinity;
          quantity = pyMax(0.0, pyMin(quantity, upper) - item.tier_lower * scale);
        }
        quantity *= has(item, "share") ? item.share : 1.0;
      }
      amounts.push(pyFloat(item.value) * item.factor * quantity * monthWeight(item));
    }
    const variants = choices.map((choice) =>
      Object.assign({}, choice, { amount: pyFloat(choice.item.value) * choice.item.factor * monthWeight(choice.item) }));
    // Reviewed percentage riders (owner decision 64): the percentage of the base charges their entry names.
    prep.priced.forEach(([item], index) => {
      if (item.basis !== "percent") return;
      const parts = [];
      prep.priced.forEach(([other], k) => {
        if (other.basis !== "percent" && fullmatch(item.percent_base, other.component)) parts.push(amounts[k]);
      });
      for (const v of variants) if (fullmatch(item.percent_base, v.item.component)) parts.push(v.amount);
      amounts[index] = pyFloat(item.value) / 100 * fsum(parts);
    });
    // math.fsum: built-in sum() of floats differs between Python 3.11 and 3.12, flipping cents.
    const perKwh = fsum(amounts.filter((_, k) => prep.priced[k][0].basis === "kwh"));
    return { status: "ok", cost: fsum(amounts.concat(variants.map((v) => v.amount))), energy_charge_subtotal: perKwh,
      reasons: [], reasons_fr: [], amounts, variants };
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Territorial cost after automatic subsidies (_after_subsidy_record, method 7T-1, owner decisions 67-70, 74, 76-78)
  // ---------------------------------------------------------------------------------------------------------------

  const RECORD_NOTES_FR = table({
    "No GNWT Cost of Living Subsidy is published for this zone on the residential rates page.":
      "Aucune valeur de la GNWT Cost of Living Subsidy n'est publiée pour cette zone sur la page des tarifs "
      + "résidentiels.",
    "No TPSP first-block price is published for this zone on the residential rates page.":
      "Aucun prix de première tranche du TPSP n'est publié pour cette zone sur la page des tarifs résidentiels.",
  });

  function noteSentences(record, keyword) {
    if (!isStr(keyword) || !txt(keyword)) return null;
    const text = reSubFirst(PROVENANCE_PREFIX, or(get(record, "notes"), ""), "");
    const hits = reSplit(String.raw`(?<=[.!?])\s+`, text).filter((s) => s.includes(txt(keyword))).map(pyStrip);
    if (!hits.length) return null;
    const french = hits.map((s) => lookup(RECORD_NOTES_FR, s, null));
    return enfr(hits.join(" "), french.every(Boolean) ? french.join(" ") : null);
  }

  const datesText = (c) => `${pyStr(or(get(c, "effective_date"), "open"))} to ${pyStr(or(get(c, "end_date"), "open"))}`;

  function datesTextFr(c) {
    const start = get(c, "effective_date");
    const end = get(c, "end_date");
    return `du ${truthy(start) ? frDay(start) : "début ouvert"} au ${truthy(end) ? frDay(end) : "fin ouverte"}`;
  }

  function afterSubsidyRecord(prep, record, ctx, kwh, kw, selection, before) {
    const asOfOrd = asOf(ctx.as_of);
    const applied = [];
    const notApplied = [];
    const reasons = [];
    const firstBlocks = [];
    const references = [];
    const credits = [];
    const skip = (subsidyId, name, reason, reasonFr) => {
      // The row keeps its fields; the reason carries its French to the published not_applied lists.
      const row = { id: subsidyId, name, reason: enfr(pyStr(reason), reasonFr === undefined ? null : reasonFr) };
      if (!notApplied.some((other) => pyEq(other, row))) notApplied.push(row);
    };
    const failed = () => ({ status: "not_computable", cost: null, seasons: null, applied: [], not_applied: notApplied,
      reasons });
    for (const program of subsidyPrograms(ctx.subsidies, ctx.province, ctx.sector, [get(record, "utility_name")])) {
      if (has(program, "applies_to") && !recordSelected(record, program.applies_to)) continue;
      const comps = pyIter(or(get(record, "components"), [])).filter((comp) =>
        fullmatch(program.component_name_regex, get(comp, "component_name")));
      const programName = pyStr(program.name);
      if (pyEq(program.treatment, "disclose")) {
        if (comps.length) skip(program.id, program.name, program.reason, get(program, "reason_fr"));
        continue;
      }
      const live = [];
      for (const comp of comps) {
        const state = componentExclusion(comp, asOfOrd);
        const compName = pyStr(get(comp, "component_name"));
        if (state === "expired" || state === "not_yet_effective") {
          skip(program.id, program.name, `${compName}: ${EXCLUSION_TEXT[state]} (${datesText(comp)})`,
            `${compName} : ${EXCLUSION_TEXT_FR[state]} (${datesTextFr(comp)})`);
        } else if (state === null) {
          reasons.push(`${programName}: ${compName} is already priced in the cost before subsidies`);
        } else {
          live.push(comp);
        }
      }
      if (pyEq(program.treatment, "reference_rates")) {
        // Decision 78: without its reference rates in force the cost after subsidies is not computable.
        if (!live.length) {
          reasons.push(`${programName}: no reference rate in force is stored for this zone record`);
          continue;
        }
        for (const regex of program.required_components) {
          const hits = live.filter((comp) => fullmatch(regex, get(comp, "component_name")));
          if (hits.length !== 1 || get(hits[0], "charge_value") === null) {
            reasons.push(`${programName}: expected one reference rate in force with a value matching ${pyStr(regex)}; `
              + `found ${hits.length}`);
          }
        }
        const unknown = live.filter((comp) => !program.required_components.some((regex) =>
          fullmatch(regex, get(comp, "component_name")))).map((comp) => get(comp, "component_name"));
        if (unknown.length) {
          reasons.push(`${programName}: reference rate(s) not covered by its review: ${joinStrict(unknown, ", ")}`);
        }
        references.push([program, live]);
        continue;
      }
      if (!live.length) {
        if (!comps.length) {
          // A reviewed reason (owner decision 77 for NTPC's Snare zone) comes before the record's own notes.
          const absent = pyIter(or(get(program, "absent"), [])).find((row) => recordSelected(record, row)) || null;
          const note = or(get(or(absent, {}), "reason"), noteSentences(record, get(program, "keyword")));
          const noteFr = absent !== null && truthy(get(absent, "reason")) ? get(absent, "reason_fr")
            : or(frenchOf(note), note);
          const textFr = "aucun prix n'est enregistré pour cet enregistrement de zone";
          skip(program.id, program.name, "no price is stored for this zone record"
            + (truthy(note) ? ` (${rstripChars(pyStr(note), ".")})` : ""),
          !truthy(note) ? textFr : truthy(noteFr) ? `${textFr} (${rstripChars(pyStr(noteFr), ".")})` : null);
        }
        continue;
      }
      if (pyEq(program.treatment, "first_block_price")) {
        firstBlocks.push([program, live]);
      } else if (live.length !== 1 || get(live[0], "charge_value") === null
          || pyLower(or(get(live[0], "charge_unit"), "")).replace(SPACE_RUN_RE, "") !== "$/kwh") {
        reasons.push(`${programName}: expected one per-kWh credit with a value`);
      } else {
        credits.push([program, live[0]]);
      }
    }
    const entries = new Map();
    for (const entry of or(ctx.percent_entries, [])) entries.set(numKey(entry.id), entry);
    const percentageSubsidies = [];
    for (const item of prep.items) {
      const entry = has(item, "percentage_entry") ? entries.get(numKey(item.percentage_entry)) : undefined;
      if (entry === undefined || !pyEq(get(entry, "treatment"), "subsidy")) continue;
      const name = or(get(entry, "name"), item.component);
      const reason = get(item, "reason");
      if (pyEq(reason, "subsidy")) {
        percentageSubsidies.push([item, entry]);
      } else if (reason === "expired" || reason === "not_yet_effective") {
        // Owner decision 70: a dated subsidy applies only while its stored dates include the as-of date.
        skip(entry.id, name, `${EXCLUSION_TEXT[reason]} (${datesText(item)})`,
          `${EXCLUSION_TEXT_FR[reason]} (${datesTextFr(item)})`);
      } else {
        skip(entry.id, name, lookup(EXCLUSION_TEXT, reason, pyStr(reason)), lookup(EXCLUSION_TEXT_FR, reason, null));
      }
    }
    if (firstBlocks.length > 1) {
      reasons.push("more than one first-block subsidy applies: " + joinStrict(firstBlocks.map(([p]) => p.id), ", "));
    }
    if (references.length > 1) {
      reasons.push("more than one reference-rate subsidy applies: " + joinStrict(references.map(([p]) => p.id), ", "));
    }
    if (references.length && (credits.length || percentageSubsidies.length)) {
      // Reference rates replace every charge and rider; no review says how another credit combines with them.
      reasons.push(`${pyStr(references[0][0].name)}: combining its reference rates with `
        + joinStrict(credits.map(([p]) => p.id).concat(percentageSubsidies.map(([, e]) => e.id)), ", ")
        + " is not reviewed");
    }
    const program = firstBlocks.length === 1 ? firstBlocks[0][0] : null;
    const seasons = [];
    if (program !== null) {
      const convention = or(dget(or(get(ctx.usage_levels, "seasons"), {}), program.seasons), {});
      if (!isDict(convention)) throw new EngineError("object has no attribute 'get'");
      for (const comp of firstBlocks[0][1]) {
        const label = get(comp, "season");
        const [months, problem] = seasonMonths(comp, ctx.province, ctx.usage_levels);
        const reviewed = isDict(dget(convention, label)) ? dget(convention, label) : {};
        const limit = get(reviewed, "first_block_kwh_per_month");
        const threshold = get(comp, "tier_threshold");
        const where = `${pyStr(program.name)} (${pyStr(get(comp, "component_name"))})`;
        const seasonsName = pyStr(program.seasons);
        if (truthy(problem) || !truthy(months)) {
          reasons.push(`${where}: ${pyStr(or(problem, "no season months"))}`);
        } else if (typeof limit === "boolean" || !isIntOrFloat(limit)) {
          reasons.push(`${where}: season ${pyRepr(label)} has no reviewed first block in usage_levels.json seasons `
            + seasonsName);
        } else if (threshold === null || pyFloat(threshold) !== pyFloat(limit)) {
          reasons.push(`${where}: the stored first block (${pyStr(threshold, "float")} kWh) differs from the reviewed `
            + `${pyFormat(limit, "g")} kWh a month (usage_levels.json seasons ${seasonsName}); it needs a new review`);
        } else if (get(comp, "charge_value") === null) {
          reasons.push(`${where}: no first-block price is stored`);
        } else {
          seasons.push({ season: label, months, block: pyFloat(limit), price: pyFloat(comp.charge_value) });
        }
      }
      if (seasons.length && !pyEq(pySorted([].concat(...seasons.map((s) => s.months))), range(1, 13))) {
        reasons.push(`${pyStr(program.name)}: its seasons do not cover each month exactly once`);
      }
    }
    if (reasons.length) return failed();
    let basePrep = prep;
    let baseSelection = selection;
    let start = pyFloat(before);
    if (references.length) {
      const [referenceProgram, referenceComps] = references[0];
      // The reference rates priced as a tariff of their own: only these components, unconditional, as stored.
      const reference = Object.assign({}, record, { components: referenceComps.map((comp) =>
        Object.assign({}, comp, { sub_component: null, notes: "Provenance: live_parsed." })) });
      basePrep = prepare(reference, ctx);
      baseSelection = null;
      const at = price(basePrep, kwh, kw, null);
      if (at.status !== "ok") {
        reasons.push(...at.reasons.map((reason) => `${pyStr(referenceProgram.name)}: ${pyStr(reason)}`));
        return failed();
      }
      if (at.cost > pyFloat(before)) {
        reasons.push(`${pyStr(referenceProgram.name)}: its reference rates cost more than the zone's own tariff at `
          + "this level; no review covers that");
        return failed();
      }
      start = at.cost;
      applied.push(referenceProgram.id);
    }
    const rows = [];
    let zero = null;
    for (const season of seasons.length ? seasons : [{ season: null, months: null, block: null, price: null }]) {
      let cost = start;
      let block = 0.0;
      if (season.block !== null) {
        block = pyMin(pyFloat(kwh), season.block);
        // Decisions 76 and 78: the first-block price is all-in, so it replaces the whole per-kWh price on those kWh.
        const atBlock = price(basePrep, block, kw, baseSelection);
        zero = zero || price(basePrep, 0.0, kw, baseSelection);
        if (atBlock.status !== "ok" || zero.status !== "ok") {
          reasons.push(...atBlock.reasons, ...zero.reasons);
          return failed();
        }
        const saving = atBlock.cost - zero.cost - block * season.price;
        if (saving < 0) {
          reasons.push(`${pyStr(program.name)}: the first-block price exceeds the per-kWh price it replaces`);
          return failed();
        }
        cost -= saving;
        if (block > 0) applied.push(program.id);
      }
      for (const [credit, comp] of credits) {
        // A credit not billed within the first block (its price is all-in, decision 76) applies above it.
        const eligible = pyFloat(kwh) - (!truthy(credit.within_first_block) ? block : 0.0);
        if (eligible > 0) {
          cost += pyFloat(comp.charge_value) * eligible;
          applied.push(credit.id);
        }
      }
      for (const [item, entry] of percentageSubsidies) {
        const limit = get(entry, "limit");
        const stored = get(item, "limit_kwh");
        const unit = normUnit(get(item, "limit_unit"));
        if (limit !== null && (stored === null || pyFloat(stored) !== pyFloat(limit.kwh)
            || !["kwh", "kwh/month", "kwh per month"].includes(unit))) {
          reasons.push(`${pyStr(entry.id)}: the stored limit (${pyStr(stored, "float")} ${pyStr(get(item, "limit_unit"))}) `
            + `differs from the reviewed ${pyFormat(pyFloat(limit.kwh), "g")} kWh a month; the entry needs a new review`);
          return failed();
        }
        if (limit === null && stored !== null) {
          reasons.push(`${pyStr(entry.id)}: the record limits it to ${pyStr(stored, "float")} kWh but the entry states no `
            + "reviewed limit");
          return failed();
        }
        const at = price(prep, truthy(limit) ? pyMin(pyFloat(kwh), pyFloat(limit.kwh)) : pyFloat(kwh), kw, selection);
        if (at.status !== "ok") {
          reasons.push(...at.reasons);
          return failed();
        }
        const parts = [];
        prep.priced.forEach(([other], k) => {
          if (other.basis !== "percent" && fullmatch(entry.base.component_name_regex, other.component)) {
            parts.push(at.amounts[k]);
          }
        });
        const base = fsum(parts);
        const riders = or(get(entry, "with_riders"), []).map((rider) => PERCENT_PREFIX + strictStr(rider));
        const share = fsum(prep.priced.filter(([other]) => other.basis === "percent" && pyIn(get(other, "reason"), riders))
          .map(([other]) => pyFloat(other.value)));
        const amount = pyFloat(item.value) / 100 * base * (1 + share / 100);
        cost += amount;
        if (truthy(amount)) applied.push(entry.id);
      }
      rows.push({ season: season.season, months: season.months, cost });
    }
    const seasonal = rows[0].season !== null;
    const total = seasonal ? fsum(rows.map((row) => row.cost * row.months.length / 12)) : rows[0].cost;
    return { status: "ok", cost: total,
      seasons: seasonal ? rows.map((row) => ({ season: row.season, months: row.months,
        cost_after_subsidy: pyRound(row.cost, 2) })) : null,
      applied: pySorted(uniqueBy(applied)), not_applied: notApplied, reasons: [] };
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Eligibility of a record at a level, and the tax and rebate lines
  // ---------------------------------------------------------------------------------------------------------------

  // _kw: float(value), or the default when the value is None or not a number.
  function kwOr(value, dflt) {
    if (value === null || value === undefined) return dflt;
    try {
      return pyFloat(value);
    } catch (err) {
      if (err instanceof EngineError) return dflt;
      throw err;
    }
  }

  function recordCoversLevel(record, kwh, kw) {
    const pair = or(get(record, "pair"), {});
    if (truthy(pair) && kwh !== null) {
      const annual = pyFloat(kwh) * 12;
      if (get(pair, "below_annual_kwh") !== null && !(annual < pyFloat(pair.below_annual_kwh))) return false;
      if (get(pair, "from_annual_kwh") !== null && annual < pyFloat(pair.from_annual_kwh)) return false;
    }
    if (kw !== null) {
      if (truthy(get(record, "demand_bounds_problem"))) return false;
      const lo = kwOr(get(record, "demand_min_kw"), 0.0);
      const hi = kwOr(get(record, "demand_max_kw"), Infinity);
      const inclusive = or(get(record, "demand_inclusive"), [true, false]);
      const [loIn, hiIn] = pyIter(inclusive);
      if (!((lo < kw || (truthy(loIn) && kw === lo)) && (kw < hi || (truthy(hiIn) && kw === hi)))) return false;
    }
    const unit = pyLower(pyStrip(or(get(record, "usage_unit"), "")));
    const lo = get(record, "usage_min");
    const hi = get(record, "usage_max");
    if (kwh === null || (lo === null && hi === null) || !unit.startsWith("kwh")) return true;
    let quantity;
    if (reSearch("year|yr|12 months|annual", unit)) quantity = kwh * 12;
    else if (unit.includes("month")) quantity = kwh;
    else return true;
    return (lo === null || quantity >= pyFloat(lo)) && (hi === null || quantity <= pyFloat(hi));
  }

  // _stored_volume_bounds: [volume unit (null when none is stored, '?' when not m3 or GJ a year), min, max].
  function storedVolumeBounds(record) {
    const lo = get(record, "usage_min");
    const hi = get(record, "usage_max");
    if (lo === null && hi === null) return [null, null, null];
    const text = normUnit(get(record, "usage_unit"));
    const unit = Object.keys(GAS_ANNUAL_UNITS).find((track) => GAS_ANNUAL_UNITS[track].includes(text)) || "?";
    return [unit, lo === null ? null : pyFloat(lo), hi === null ? null : pyFloat(hi)];
  }

  function volumeBoundProblem(record, quantity, unit, peakFactor) {
    const label = pyStr(lookup(VOLUME_LABELS, unit, unit));
    const [storedUnit, lo, hi] = storedVolumeBounds(record);
    const bounds = get(record, "volume_bounds");
    const usageUnit = pyStr(get(record, "usage_unit"));
    if (truthy(bounds)) {
      const id = pyStr(get(bounds, "id"));
      let volume;
      let what;
      let whatFr;
      if (!pyEq(get(bounds, "unit"), unit)) {
        return enfr(`reviewed usage_bounds ${id} is in ${pyStr(get(bounds, "unit"))}, not the model's ${label}`,
          `l'entrée révisée usage_bounds ${id} est en ${pyStr(get(bounds, "unit"))}, et non dans l'unité du modèle (${label})`);
      }
      if (pyEq(get(bounds, "basis"), "peak_month")) {
        if (!truthy(peakFactor)) {
          return enfr(`the class follows the monthly peak (${id}) but no peak_month_factors entry applies`,
            `la catégorie suit la pointe mensuelle (${id}), mais aucune entrée peak_month_factors ne s'applique`);
        }
        volume = pyFloat(quantity) * pyFloat(peakFactor.factor);
        const factor = pyFloat(peakFactor.factor);
        what = `peak month ${pyFormat(volume, ",.2f")} ${label} (${pyFormat(factor, "g")} x the level, `
          + `${pyStr(peakFactor.id)})`;
        whatFr = `le mois de pointe de ${frNumber(volume, ",.2f")} ${label} (${frNumber(factor, "g")} x le niveau, `
          + `${pyStr(peakFactor.id)})`;
      } else {
        const wanted = [get(bounds, "min") === null ? null : pyFloat(bounds.min),
          get(bounds, "max") === null ? null : pyFloat(bounds.max)];
        if (storedUnit !== null && !pyEq([storedUnit, lo, hi], [unit, ...wanted])) {
          const reviewed = boundsText(bounds, unit);
          const stored = `${pyStr(lo, "float")}-${pyStr(hi, "float")} ${usageUnit}`;
          return enfr(`reviewed usage_bounds ${id} (${reviewed}) differs from the stored eligibility (${stored}); `
            + "the entry needs a new review", `l'entrée révisée usage_bounds ${id} (${pyStr(frenchOf(reviewed))}) diffère `
            + `de l'admissibilité enregistrée (${stored}); l'entrée doit être révisée de nouveau`);
        }
        volume = pyFloat(quantity) * 12;
        what = `annual volume ${pyFormat(volume, ",.0f")} ${label}`;
        whatFr = `le volume annuel de ${frNumber(volume, ",.0f")} ${label}`;
      }
      if (!within(volume, bounds)) {
        // The quote is the tariff's own wording: it stays as published inside the French.
        const limits = boundsText(bounds, unit);
        const quote = pyStr(get(bounds, "quote"));
        return enfr(`${what} is outside the class eligibility (${limits}: "${quote}")`,
          `${whatFr} est hors de l'admissibilité de la catégorie (${pyStr(frenchOf(limits))} : « ${quote} »)`);
      }
      return null;
    }
    if (storedUnit === null) return null;
    if (!pyEq(storedUnit, unit)) {
      const shown = pyRepr(get(record, "usage_unit"));
      return enfr(`stored eligibility in ${shown} cannot be compared with ${label} levels`,
        `l'admissibilité enregistrée en ${shown} ne peut pas être comparée aux niveaux en ${label}`);
    }
    const annual = pyFloat(quantity) * 12;
    const annualFr = frNumber(annual, ",.0f");
    const stored = `${pyStr(lo, "float")}-${pyStr(hi, "float")} ${usageUnit}`;
    if (annual === lo || annual === hi) {
      return enfr(`annual volume ${pyFormat(annual, ",.0f")} ${label} is on a stored class bound, and no reviewed `
        + "usage_bounds entry says whether the bound is included", `le volume annuel de ${annualFr} ${label} se trouve `
        + "sur une borne enregistrée de la catégorie, et aucune entrée révisée usage_bounds n'indique si la borne est "
        + "incluse");
    }
    if ((lo !== null && annual < lo) || (hi !== null && annual > hi)) {
      return enfr(`annual volume ${pyFormat(annual, ",.0f")} ${label} is outside the stored eligibility (${stored})`,
        `le volume annuel de ${annualFr} ${label} est hors de l'admissibilité enregistrée (${stored})`);
    }
    return null;
  }

  function thresholdProblem(eligibility, kw, annualKwh) {
    const maxKw = get(eligibility, "max_demand_kw");
    const maxKwh = get(eligibility, "max_annual_kwh");
    const tests = [];
    const texts = [];
    const textsFr = [];
    if (maxKw !== null) {
      tests.push(kw !== null && kw <= pyFloat(maxKw));
      texts.push(`demand ${kw === null ? "n/a" : pyFormat(kw, "g")} kW vs max ${pyFormat(pyFloat(maxKw), "g")} kW`);
      textsFr.push(`puissance de ${kw === null ? "s.o." : frNumber(kw, "g")} kW pour un maximum de `
        + `${frNumber(pyFloat(maxKw), "g")} kW`);
    }
    if (maxKwh !== null) {
      tests.push(annualKwh !== null && annualKwh <= pyFloat(maxKwh));
      texts.push(`annual use ${annualKwh === null ? "n/a" : pyFormat(annualKwh, ",.0f")} kWh vs max `
        + `${pyFormat(pyFloat(maxKwh), ",.0f")} kWh`);
      textsFr.push(`consommation annuelle de ${annualKwh === null ? "s.o." : frNumber(annualKwh, ",.0f")} `
        + `kWh pour un maximum de ${frNumber(pyFloat(maxKwh), ",.0f")} kWh`);
    }
    if (tests.length && !tests.some(Boolean)) {
      const either = tests.length > 1;
      return enfr("threshold not met (" + texts.join("; ") + (either ? "; either test suffices)" : ")"),
        "seuil non atteint (" + textsFr.join("; ") + (either ? "; l'un ou l'autre critère suffit)" : ")"));
    }
    return null;
  }

  // tax_lines: [applied, not_applied] tax and rebate lines for a level (sector, dates, thresholds).
  function taxLines(taxes, province, fuel, sector, kwh, kw, asOfOrd) {
    const group = pyEq(sector, "residential") ? "residential" : "commercial";
    const lines = or(dget(or(dget(or(dget(or(get(or(taxes, {}), "jurisdictions"), {}), province), {}), fuel), {}), group), []);
    const annual = kwh === null ? null : pyFloat(kwh) * 12;
    const applied = [];
    let skipped = [];
    const datedOut = [];
    const inWindow = [];
    const ordered = pySorted(pyIter(lines).filter(isDict), (l) => or(get(l, "order"), 0));
    for (const line of ordered) {
      const eligibility = or(get(line, "eligibility"), {});
      const start = asDate(get(line, "effective_date"));
      const end = asDate(get(line, "end_date"));
      if ((start === null || start <= asOfOrd) && (end === null || asOfOrd < end)) addUnique(inWindow, get(line, "name"));
      let reason = null;
      let outsideWindow = false;
      if (!pyIn(get(line, "kind"), TAX_KINDS) || !pyIn(get(line, "base"), TAX_BASES) || get(line, "rate") === null) {
        const kind = pyRepr(get(line, "kind"));
        const base = pyRepr(get(line, "base"));
        reason = enfr(`unsupported line (kind ${kind}, base ${base})`, `ligne non prise en charge (kind ${kind}, base ${base})`);
      } else if (!pyIn(sector, or(get(eligibility, "sectors"), []))) {
        reason = enfr(`sector ${pyStr(sector)} not eligible`, `secteur ${pyStr(sector)} non admissible`);
      } else if (start !== null && start > asOfOrd) {
        reason = enfr(`not in effect until ${isoformat(start)}`, `pas en vigueur avant le ${frDay(isoformat(start))}`);
        outsideWindow = true;
      } else if (end !== null && asOfOrd >= end) {
        reason = enfr(`ended ${isoformat(end)}`, `terminée le ${frDay(isoformat(end))}`);
        outsideWindow = true;
      } else {
        reason = thresholdProblem(eligibility, kw, annual);
      }
      // name_fr: the line's official French name (data/models/taxes.json), copied for the French website.
      const names = { name: get(line, "name") };
      if (isStr(get(line, "name_fr")) && truthy(line.name_fr)) names.name_fr = line.name_fr;
      if (reason === null) {
        applied.push(Object.assign({}, names, { kind: get(line, "kind"), rate: get(line, "rate"), base: get(line, "base"),
          order: get(line, "order"), source_url: get(line, "source_url"), confidence: get(line, "confidence") }));
      } else {
        skipped.push(Object.assign({}, names, { kind: get(line, "kind"), rate: get(line, "rate"), reason: pyStr(reason),
          reason_fr: frenchOf(reason) }));
        datedOut.push(outsideWindow);
      }
    }
    // e.g. the Ontario Electricity Rebate: 23.5% until 2026-11-01, then 15.7% (O. Reg. 328/26).
    skipped = skipped.filter((item, k) => !(datedOut[k] && pyIn(item.name, inWindow)));
    return [applied, skipped];
  }

  // apply_tax_lines: [cost with tax, each line's amount]: rate x base, never compounding; rebates are subtracted.
  function applyTaxLines(subtotal, energySubtotal, lines) {
    let total = subtotal;
    const amounts = [];
    for (const line of lines) {
      const base = pyEq(line.base, "energy_charge_subtotal") ? energySubtotal : subtotal;
      const amount = pyFloat(line.rate) * base;
      amounts.push(amount);
      total += pyEq(line.kind, "rebate") ? -amount : amount;
    }
    return [total, amounts];
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Public functions: record_monthly_cost and the per-record steps of _build_model at one level
  // ---------------------------------------------------------------------------------------------------------------

  const clean = (value) => (typeof value === "number" && !Number.isFinite(value) ? null : value);

  // Records reach the engine as JSON prepared by Python (apply_usage_bounds, label_interim, compose_pairs); the two
  // bilingual texts those steps attach travel as "<key>" plus a "<key>_fr" sibling and become EnFr texts again.
  function fromJsonRecord(input) {
    if (!isDict(input)) throw new EngineError("a record must be an object");
    const record = Object.assign({}, input);
    if (hasOwn(record, "demand_bounds_problem_fr")) {
      if (isStr(record.demand_bounds_problem)) {
        record.demand_bounds_problem = enfr(txt(record.demand_bounds_problem), record.demand_bounds_problem_fr);
      }
      delete record.demand_bounds_problem_fr;
    }
    if (isDict(record.pair) && hasOwn(record.pair, "blocker_fr")) {
      const pair = Object.assign({}, record.pair);
      if (isStr(pair.blocker)) pair.blocker = enfr(txt(pair.blocker), pair.blocker_fr);
      delete pair.blocker_fr;
      record.pair = pair;
    }
    return record;
  }

  // The reviewed documents as build_models reads explicit ones: usable block periods, percentage riders and subsidy
  // programs (unreviewed or malformed entries skipped with their reason), usage levels and taxes as given.
  function prepareConfig(documents) {
    const docs = documents || {};
    return {
      usage_levels: docs.usage_levels === undefined ? null : docs.usage_levels,
      taxes: docs.taxes === undefined ? null : docs.taxes,
      block_periods: blockPeriodsConfig(docs.block_periods === undefined ? null : docs.block_periods),
      percentage_riders: percentageRidersConfig(docs.percentage_riders === undefined ? null : docs.percentage_riders),
      subsidies: subsidiesConfig(docs.subsidies === undefined ? null : docs.subsidies),
      prepared: true,
    };
  }

  // Item identity as positions in prep.items, so results can be compared with Python's (which uses id()).
  function projectPrep(prep) {
    const index = new Map(prep.items.map((item, k) => [item, k]));
    return {
      items: prep.items, priced: prep.priced.map(([item]) => index.get(item)), blockers: prep.blockers,
      blockers_fr: prep.blockers_fr, energy_status: prep.energy_status, market_pending: prep.market_pending,
      market_other: prep.market_other, power_factor: prep.power_factor, volume_unit: prep.volume_unit,
      utility: prep.utility, tariff_code: prep.tariff_code,
      variant_groups: prep.variant_groups.map((group) => ({
        members: group.members.map(([item]) => index.get(item)), blockers: group.blockers.slice(),
        kind: group.kind === undefined ? null : group.kind,
        windows: group.windows ? group.members.map(([item]) => group.windows.get(item).slice()) : null })),
    };
  }

  function projectPriced(prep, priced) {
    const index = new Map(prep.items.map((item, k) => [item, k]));
    return {
      status: priced.status, cost: priced.cost, energy_charge_subtotal: priced.energy_charge_subtotal,
      reasons: priced.reasons, reasons_fr: priced.reasons_fr, amounts: priced.amounts,
      variants: priced.variants.map((v) => ({ item: v.item, source: index.get(v.source), rule: v.rule,
        members: v.members.map((member) => index.get(member)), amount: v.amount })),
    };
  }

  function recordMonthlyCostRaw(recordJson, kwh, kw, options) {
    const opts = options || {};
    const record = fromJsonRecord(recordJson);
    let sector = opts.sector === undefined ? null : opts.sector;
    if (sector === null) sector = pyEq(get(record, "customer_class"), "residential") ? "residential" : null;
    const volume = pyEq(get(record, "utility_type"), "gas") ? or(gasVolumeUnit([record]), "none") : "kwh";
    const subsidyCfg = opts.subsidies === undefined || opts.subsidies === null ? null : subsidiesConfig(opts.subsidies);
    const ctx = makeContext(get(record, "province"), get(record, "utility_type"),
      or(opts.structure === undefined ? null : opts.structure, get(record, "rate_structure")), sector,
      opts.usage_levels === undefined ? null : opts.usage_levels, asOf(opts.as_of),
      blockPeriodsConfig(opts.block_periods === undefined ? null : opts.block_periods).entries, volume,
      percentageRidersConfig(opts.percentage_riders === undefined ? null : opts.percentage_riders).entries, subsidyCfg);
    const prep = prepare(record, ctx);
    const level = opts.level === undefined ? null : opts.level;
    const selection = level === null ? null : selectVariants(prep, ctx, level, kwh);
    const priced = price(prep, kwh, kw, selection);
    const amounts = new Map(priced.amounts.map((amount, k) => [prep.priced[k][0], amount]));
    const chosen = new Map(priced.variants.map((choice) => [choice.source, choice]));
    const others = new Set();
    for (const choice of priced.variants) for (const member of choice.members) if (!chosen.has(member)) others.add(member);
    const items = prep.items.map((item) => {
      const choice = chosen.get(item);
      const source = choice ? choice.item : item;
      const row = {};
      for (const k of Object.keys(source)) row[k] = clean(source[k]);
      if (choice) {
        row.amount = choice.amount;
      } else if (amounts.has(item)) {
        row.amount = amounts.get(item);
      } else if (others.has(item) && row.status === "included") {
        row.status = "excluded";
        row.reason = "variant_not_selected";
      }
      return row;
    });
    const result = { record_id: get(record, "id"), utility: get(record, "utility_name"),
      tariff_code: get(record, "tariff_code"), kwh, kw, status: priced.status, cost: priced.cost,
      energy_charge_subtotal: priced.energy_charge_subtotal, energy_status: prep.energy_status,
      market_pending: prep.market_pending, reasons: priced.reasons, shares_id: ctx.shares_id, items };
    const policy = subsidyCfg === null ? null
      : subsidyPolicy(subsidyCfg, get(record, "province"), get(record, "utility_type"), sector);
    if (policy !== null) {
      if (!policy.after_subsidy) result.after_subsidy = { status: "not_published", reason: policy.reason };
      else if (priced.status !== "ok") result.after_subsidy = { status: "not_computable", reasons: priced.reasons };
      else result.after_subsidy = afterSubsidyRecord(prep, record, ctx, kwh, kw, selection, priced.cost);
    }
    return result;
  }

  // One record at one usage level of one model key, as _build_model prices it: the crosswalk level limit, the
  // eligibility test, _select_variants, _price, the optional method 7S-2 estimated market energy (a published price
  // per kWh, added only to market-pending records), the tax lines and the territorial cost after subsidies.
  function priceRecordAtLevelRaw(recordJson, options) {
    const opts = options || {};
    const record = fromJsonRecord(recordJson);
    const cfg = opts.config && opts.config.prepared ? opts.config : prepareConfig(opts.config);
    const model = opts.model || {};
    const province = get(model, "province");
    const fuel = get(model, "fuel");
    const sector = get(model, "sector");
    const band = get(model, "size_band");
    const levelSector = pyEq(sector, "commercial") && truthy(band) ? band : sector;
    const asOfOrd = asOf(opts.as_of);
    const gas = pyEq(fuel, "gas");
    const volume = opts.volume !== undefined && opts.volume !== null ? opts.volume
      : gas ? or(gasVolumeUnit([record]), "none") : "kwh";
    const ctx = makeContext(province, fuel, get(model, "structure"), levelSector, cfg.usage_levels, asOfOrd,
      cfg.block_periods.entries, volume, cfg.percentage_riders.entries, cfg.subsidies);
    const policy = subsidyPolicy(cfg.subsidies, province, fuel, levelSector);
    const level = opts.level || {};
    let kwh;
    let kw;
    let usage;
    if (gas) {
      kwh = pyFloat(or(get(level, "quantity"), 0.0));
      kw = null;
      usage = { kwh: null, kw: null, quantity: kwh, unit: volume, role: get(level, "role") };
    } else {
      kwh = pyFloat(or(get(level, "kwh"), 0.0));
      kw = get(level, "kw") === null ? null : pyFloat(level.kw);
      usage = { kwh, kw, role: get(level, "role") };
    }
    // Tax eligibility thresholds are in kWh; gas volumes never satisfy or fail a kWh test.
    const [applied, notApplied] = taxLines(cfg.taxes, province, fuel, levelSector, gas ? null : kwh, kw, asOfOrd);
    const out = { level: get(level, "id"), usage, record_id: get(record, "id"), utility: get(record, "utility_name"),
      tariff_code: get(record, "tariff_code"), tax_lines: applied, tax_not_applied: notApplied, policy };
    const finish = (status, reason) => Object.assign(out, { status, reason, reason_fr: frenchOf(reason) });
    const code = pyStr(get(record, "tariff_code"));
    const limits = opts.rule_levels === undefined ? null : opts.rule_levels;
    if (limits !== null && !pyIn(get(level, "id"), limits)) {
      const listed = joinStrict(limits, ", ");
      const rule = pyStr(opts.rule_id === undefined ? null : opts.rule_id);
      return finish("rule_excluded", enfr(`${code}: crosswalk rule ${rule} covers only levels ${listed}`,
        `${code} : la règle ${rule} du crosswalk ne couvre que les niveaux ${listed}`));
    }
    if (gas) {
      const problem = volumeBoundProblem(record, kwh, volume, ctx.peak_factor);
      if (truthy(problem)) {
        return finish("not_eligible", enfr(`${code}: ${problem}`, frenchOf(problem) ? `${code} : ${frenchOf(problem)}` : null));
      }
    } else if (!recordCoversLevel(record, kwh, kw)) {
      const problem = get(record, "demand_bounds_problem");
      const problemFr = truthy(problem) ? frenchOf(problem) : "l'admissibilité ne couvre pas le niveau";
      return finish("not_eligible", enfr(`${code}: ${pyStr(or(problem, "eligibility does not cover the level"))}`,
        truthy(problemFr) ? `${code} : ${problemFr}` : null));
    }
    const prep = prepare(record, ctx);
    const selection = selectVariants(prep, ctx, get(level, "id"), kwh);
    const priced = price(prep, kwh, kw, selection);
    out.prep = projectPrep(prep);
    out.priced = projectPriced(prep, priced);
    if (priced.status !== "ok") {
      const found = frenchJoin(priced.reasons, "; ");
      return finish("not_computable", enfr(`${code}: ` + priced.reasons.map((r) => pyStr(r)).join("; "),
        found ? `${code} : ${found}` : null));
    }
    let cost = priced.cost;
    let energySubtotal = priced.energy_charge_subtotal;
    const estimate = opts.estimate_price === undefined ? null : opts.estimate_price;
    const estimated = estimate !== null && prep.energy_status === "market_pending";
    if (estimated) {
      // Decision 119: the estimated market energy joins the cost and the energy subtotal before tax.
      cost += estimate * kwh;
      energySubtotal += estimate * kwh;
    }
    const [withTax, amounts] = applyTaxLines(cost, energySubtotal, applied);
    // The after-subsidy cost uses the same record and level as the cost before subsidies (decision 67).
    const after = policy !== null && policy.after_subsidy
      ? afterSubsidyRecord(prep, record, ctx, kwh, kw, selection, priced.cost) : null;
    Object.assign(out, { estimated, cost, energy_charge_subtotal: energySubtotal, with_tax: withTax,
      tax_amounts: amounts, after_subsidy: after });
    return finish("ok", null);
  }

  // Fail closed: an input or construct the port cannot reproduce becomes a not-computable result with its reason.
  function guarded(fn) {
    try {
      return fn();
    } catch (err) {
      const message = err && err.message ? err.message : String(err);
      return { status: "engine_error", error: message, engine_error: err instanceof EngineError,
        reasons: [enfr(`the browser calculator cannot reproduce the model engine here: ${message}`,
          `le calculateur du navigateur ne peut pas reproduire ici le moteur des modèles : ${message}`)] };
    }
  }

  // Public tax and eligibility helpers for the interactive Calculator UI (owner decisions 182-184): reuse the exact
  // Python-parity functions already verified by test_calc_engine_parity.py, never a second formula.
  function applyTaxesRaw(taxes, province, fuel, sector, kwh, kw, asOfValue, cost, energySubtotal) {
    const asOfOrd = asOf(asOfValue);
    const gas = pyEq(fuel, "gas");
    const [applied, notApplied] = taxLines(taxes, province, fuel, sector, gas ? null : kwh, kw, asOfOrd);
    const [withTax, amounts] = applyTaxLines(pyFloat(cost), pyFloat(energySubtotal), applied);
    return { status: "ok", with_tax: withTax, tax_lines: applied, tax_not_applied: notApplied, tax_amounts: amounts };
  }

  function checkEligibilityRaw(recordJson, kwh, kw, options) {
    const opts = options || {};
    const record = fromJsonRecord(recordJson);
    const fuel = get(record, "utility_type");
    if (pyEq(fuel, "gas")) {
      const volume = or(opts.volume_unit, gasVolumeUnit([record]), "none");
      const sector = opts.sector !== undefined && opts.sector !== null ? opts.sector
        : (pyEq(get(record, "customer_class"), "residential") ? "residential" : null);
      const peakFactor = peakMonthFactor(or(opts.usage_levels, {}), get(record, "province"), fuel, sector);
      const problem = volumeBoundProblem(record, pyFloat(kwh), volume, peakFactor);
      if (truthy(problem)) {
        return { eligible: false, reason: problem, reason_fr: frenchOf(problem) };
      }
      return { eligible: true, reason: null, reason_fr: null };
    }
    const covers = recordCoversLevel(record, pyFloat(kwh), kw === undefined || kw === null ? null : pyFloat(kw));
    if (!covers) {
      const problem = get(record, "demand_bounds_problem");
      const fallback = enfr("eligibility does not cover the entered usage or demand",
        "l'admissibilité ne couvre pas la consommation ou la puissance saisie");
      const reason = truthy(problem) ? problem : fallback;
      return { eligible: false, reason, reason_fr: frenchOf(reason) };
    }
    return { eligible: true, reason: null, reason_fr: null };
  }

  // Exact IEEE-754 float.hex string matching Python's float(v).hex(), used by calculator.js for golden self-checks.
  const HEX_BUF = new ArrayBuffer(8);
  const HEX_F64 = new Float64Array(HEX_BUF);
  const HEX_U64 = new BigUint64Array(HEX_BUF);
  function floatHex(v) {
    if (Number.isNaN(v)) return "nan";
    if (!Number.isFinite(v)) return v < 0 ? "-inf" : "inf";
    HEX_F64[0] = v;
    const bits = HEX_U64[0];
    const sign = (bits >> 63n) ? "-" : "";
    const exp = Number((bits >> 52n) & 0x7ffn);
    const frac = bits & ((1n << 52n) - 1n);
    if (exp === 0 && frac === 0n) return sign + "0x0.0p+0";
    const hex = frac.toString(16).padStart(13, "0");
    if (exp === 0) return `${sign}0x0.${hex}p-1022`;
    const p = exp - 1023;
    return `${sign}0x1.${hex}p${p >= 0 ? "+" : ""}${p}`;
  }

  const api = {
    prepareConfig,
    gasVolumeUnit: (records) => gasVolumeUnit(records.map(fromJsonRecord)),
    recordMonthlyCost: (record, kwh, kw, options) => guarded(() => recordMonthlyCostRaw(record, kwh,
      kw === undefined ? null : kw, options)),
    priceRecordAtLevel: (record, options) => guarded(() => priceRecordAtLevelRaw(record, options)),
    applyTaxes: (taxes, province, fuel, sector, kwh, kw, asOfValue, cost, energySubtotal) =>
      guarded(() => applyTaxesRaw(taxes, province, fuel, sector, kwh, kw, asOfValue, cost, energySubtotal)),
    checkEligibility: (record, kwh, kw, options) =>
      guarded(() => checkEligibilityRaw(record, kwh, kw, options)),
    floatHex,
    frenchOf,
    isBilingualText: (value) => value instanceof EnFr,
    // Building blocks re-checked against Python by tests/test_calc_engine_parity.py.
    internals: Object.freeze({ fsum, pyRound, reprFloat, reprStr, pyFormat, formatGeneral, formatFixed, frNumber, frDay,
      translatePattern, compiled, fullmatch, asDate, isoformat, pyJsonDumps, EnFr, EngineError,
      recordMonthlyCostRaw, priceRecordAtLevelRaw, subsidyPolicy, taxLines, applyTaxLines, applyTaxesRaw,
      checkEligibilityRaw }),
  };

  root.CanadaUtilityCalcEngine = Object.freeze(api);
})(typeof window !== "undefined" ? window : globalThis);
