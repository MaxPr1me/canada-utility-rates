"""
lethbridge.py — Scraper for the City of Lethbridge Electric Utility (Alberta).

Lethbridge owns its distribution system (a wire services provider under the Electric Utilities Act) and publishes
the Rate of Last Resort price for its area itself, so one scraper emits both: distribution tariff (wires) records
per rate code and the City's Rate of Last Resort records. The representative models pair them as one unit
(owner decision 2026-11-04: municipal wires with the city-published default energy rate).

Official sources:
- Electric Distribution Tariff Bylaw 6364 (the City's consolidation, linked from
  https://www.lethbridge.ca/utilities/electric/ as "Bylaw <n> Electric Distribution Tariff"): per rate code, the
  transmission and distribution access charges, eligibility, the on-peak hours and the ratchet rule.
- The year's Rate Table (linked from https://www.lethbridge.ca/utilities/utility-rates/ as "<year> Rate Table"):
  every bylaw value must equal the table's value for its rate code and row, read by column position, when both
  documents publish the same rate year (high confidence). Around the year boundary the City updates the two
  documents asynchronously: when the consolidated bylaw already publishes next year's rates ahead of January 1
  while the current year's Rate Table is still posted, the current year's distribution charges are read from the
  Rate Table (using the bylaw's charge structure and definitions, medium confidence, ending December 31); once
  the consolidated bylaw's effective date arrives before the new year's Rate Table is posted, the enacted bylaw's
  charges are used at medium confidence until the matching Rate Table appears. Any other mismatch fails closed.
- The Utility Rates page: the Rate of Last Resort price whose printed term covers today and the dated City riders.
  Rider A (the 15.50% Local Access Fee) stays a note, as for Alberta's other municipal access fees; Riders B
  (Balancing Pool) and C (AESO DTS) are dated per-kWh charges and must match the page's rider table (compared as
  numbers). Since December 2026 the page lists each term in a "Term" table ("Jan. 1 - Dec. 31, 2026", "Jan. 1, 2027 -
  Dec. 31, 2028"); the 2027-2028 price is printed as energy and non-energy costs and their total. The page also lists
  an undefined "RDS" price, which is not stored.

Scope: rate codes 991, 992, 994, 995, 996 and 997. Excluded: public lighting (998), unmetered service (999) and
distributed generation (1000). No seed fallback: a failed source returns no records; when a page links no
document, the last known copy is read with a note.
"""

from __future__ import annotations

import io
import json
import re
from datetime import date, datetime
from decimal import Decimal
from typing import Optional
from urllib.parse import urljoin

from scrapers.base import BaseScraper, RateComponent, TariffRecord
from scrapers.utils.parsing import DocumentPage, extract_pdf_pages, parse_html

UTILITY = "City of Lethbridge Electric Utility"
RATES_PAGE_URL = "https://www.lethbridge.ca/utilities/utility-rates/"
ELECTRIC_PAGE_URL = "https://www.lethbridge.ca/utilities/electric/"
LAST_KNOWN_BYLAW_URL = ("https://www.lethbridge.ca/media/pckj4114/"
                        "bylaw-6364-electric-distribution-tariff-consolidated.pdf")
LAST_KNOWN_RATE_TABLE_URL = ("https://media-001-ca.cdn.govstack.com/lethbridge-001-ca/media/f5fhdlhv/"
                             "2026-rate-table-final.pdf")

# rate code: (customer class, rate structure)
CODES = {"991": ("residential", "flat"), "992": ("commercial", "demand"), "994": ("commercial", "demand"),
         "995": ("commercial", "demand"), "996": ("commercial", "demand"), "997": ("commercial", "demand")}
# (access, bylaw charge) -> rate table row
TABLE_ROWS = {
    ("transmission", "System Usage Charge"): "TRAN Sys Usage",
    ("transmission", "Off-Peak System Usage Charge"): "TRAN Sys Usage",
    ("transmission", "On-Peak System Usage Charge"): "TRAN On Peak Sys Usage",
    ("transmission", "Service and Facilities Charge"): "TRAN Facilities Chg",
    ("transmission", "Demand Charge"): "TRAN Dmd Chrgs",
    ("distribution", "System Usage Charge"): "DIST Sys Usage Chrgs",
    ("distribution", "Service and Facilities Charge"): "DIST Facilities Chrgs",
    ("distribution", "Demand Charge"): "DIST Dmd Chrgs",
}
UNITS = {"kWh": "$/kWh", "day": "$/day", "kVA per day": "$/kVA/day"}

_LONG_DATE = r"[A-Z][a-z]+ \d{1,2}, \d{4}"
_SECTION = re.compile(r"^Rate Code (\d{3,4}): ([^.\n]+?)\s*$", re.M)
_CHARGE = re.compile(r"(?:^|\s)[a-c]\)\s*(On-Peak System Usage Charge|Off-Peak System Usage Charge|System Usage Charge|"
                     r"Service and Facilities Charge|Demand Charge)\s+(\d+\.\d+)\s+\$\s+per\s+(kWh|day|kVA per day)"
                     r"(?=\s|$)")


def _iso(text: str) -> str:
    # The page sometimes drops the space after the comma ("Effective December 1,2026", December 2026).
    return datetime.strptime(re.sub(r",\s*(\d{4})$", r", \1", text), "%B %d, %Y").date().isoformat()


def _flat(node) -> str:
    return " ".join(node.get_text(" ", strip=True).replace("\u200b", "").split())


_MONTHS = {name[:3].lower(): number for number, name in enumerate(
    ("January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November",
     "December"), 1)}
_TERM = re.compile(r"^(?P<m1>[A-Z][a-z]+)\.? (?P<d1>\d{1,2})(?:, ?(?P<y1>\d{4}))? ?[-\u2013] ?"
                   r"(?P<m2>[A-Z][a-z]+)\.? (?P<d2>\d{1,2}), ?(?P<y2>\d{4})$")
_PRICE = re.compile(r"\d+\.\d{4,5}")
_SPLIT_PRICE = re.compile(r"Energy costs: \$(?P<energy>\d+\.\d{4,5}) Non energy costs: \$(?P<other>\d+\.\d{4,5}) "
                          r"Total: \$(?P<total>\d+\.\d{4,5})", re.I)
_EFFECTIVE = re.compile(r"Effective (" + r"[A-Z][a-z]+ \d{1,2}, ?\d{4}" + ")")


def parse_term(text: str) -> Optional[tuple[str, str]]:
    """(start, end) ISO dates of a printed term such as "Jan. 1 - Dec. 31, 2026" or "Jan. 1, 2027 - Dec. 31, 2028"."""
    match = _TERM.fullmatch(text or "")
    if not match:
        return None
    try:
        end = date(int(match["y2"]), _MONTHS[match["m2"][:3].lower()], int(match["d2"]))
        start = date(int(match["y1"] or match["y2"]), _MONTHS[match["m1"][:3].lower()], int(match["d1"]))
    except (KeyError, ValueError):
        return None
    return (start.isoformat(), end.isoformat()) if start <= end else None


def parse_price(text: str) -> Optional[dict]:
    """A Rate of Last Resort cell: a bare $/kWh price, or energy and non-energy costs that must add up to the
    printed total (the 2027-2028 term, first printed in December 2026); None for anything else."""
    if _PRICE.fullmatch(text or ""):
        return {"rate": float(text), "parts": None}
    split = _SPLIT_PRICE.fullmatch(text or "")
    if not split or Decimal(split["energy"]) + Decimal(split["other"]) != Decimal(split["total"]):
        return None
    return {"rate": float(split["total"]), "parts": {"energy": float(split["energy"]),
                                                    "non_energy": float(split["other"])}}


def _amount(cell: str) -> Optional[Decimal]:
    """The number of a rider-table cell such as "$-0.0140 ($/kWh)" or "15.50% (% X Total DT)"."""
    match = re.match(r"\$?(-?\d+\.\d+)\s*(?:%|\(\$/kWh\))", cell or "")
    return Decimal(match.group(1)) if match else None


def find_link(html: str, pattern: str, base_url: str) -> Optional[tuple[str, str]]:
    """(URL, link text) of the first PDF link whose text fully matches ``pattern``."""
    for anchor in parse_html(html or "").find_all("a", href=True):
        text = _flat(anchor)
        if re.fullmatch(pattern, text) and anchor["href"].lower().split("?")[0].endswith(".pdf"):
            return urljoin(base_url, anchor["href"]), text
    return None


def find_rate_table_link(html: str, base_url: str, today: date) -> Optional[tuple[str, str]]:
    """(URL, link text) of the rate table PDF link for ``today.year`` (else newest <= ``today.year``, else newest).

    Avoids picking an older table if the Utility Rates page lists both the outgoing and incoming years' tables.
    """
    found: list[tuple[int, str, str]] = []
    for anchor in parse_html(html or "").find_all("a", href=True):
        text = _flat(anchor)
        match = re.fullmatch(r"(20\d\d) Rate Table", text)
        if match and anchor["href"].lower().split("?")[0].endswith(".pdf"):
            found.append((int(match.group(1)), urljoin(base_url, anchor["href"]), text))
    if not found:
        return None
    for year, url, text in found:
        if year == today.year:
            return url, text
    not_future = [item for item in found if item[0] <= today.year]
    _, url, text = max(not_future or found, key=lambda item: item[0])
    return url, text


def rate_table_words(pdf_bytes: bytes) -> list[dict]:
    """Words of the rate table's first page with their positions (text, x0, x1, top)."""
    import pdfplumber

    with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
        return [{key: word[key] for key in ("text", "x0", "x1", "top")}
                for word in pdf.pages[0].extract_words(x_tolerance=2, y_tolerance=3)]


def parse_rate_table(words: list[dict]) -> tuple[int, dict[tuple[str, str], float]]:
    """(rate year, {(row label, rate code): value}) from positioned words; ValueError when the layout changed."""
    centre = lambda word: (word["x0"] + word["x1"]) / 2  # noqa: E731
    title = sorted((w for w in words if w["top"] < 60), key=lambda w: w["x0"])
    year = next((int(w["text"]) for w in title if re.fullmatch(r"20\d\d", w["text"])), None)
    headers = [(w["text"], centre(w)) for w in title if re.fullmatch(r"\d{3,4}", w["text"]) and w["x0"] > 200]
    if year is None or [code for code, _ in headers][:6] != list(CODES):
        raise ValueError("rate table header (year and rate codes 991-997) not found")
    lines: dict[float, list[dict]] = {}
    for word in sorted((w for w in words if w["x0"] < 200 and w["top"] >= 60), key=lambda w: (w["top"], w["x0"])):
        top = next((key for key in lines if abs(key - word["top"]) <= 3), word["top"])
        lines.setdefault(top, []).append(word)
    labels = {top: re.sub(r"\s*\(\$/[^)]*\)$", "", " ".join(w["text"] for w in line)) for top, line in lines.items()}
    values: dict[tuple[str, str], float] = {}
    for word in words:
        if word["x0"] < 200 or not re.fullmatch(r"\d+\.\d{4}", word["text"]):
            continue
        top = min(labels, key=lambda key: abs(key - word["top"]), default=None)
        code, x = min(headers, key=lambda header: abs(header[1] - centre(word)))
        if top is None or abs(top - word["top"]) > 8 or abs(x - centre(word)) > 25:
            raise ValueError(f"rate table value {word['text']} is not under a row label and rate code")
        key = (labels[top], code)
        if key in values:
            raise ValueError(f"two values for {key}")
        values[key] = float(word["text"])
    return year, values


def parse_bylaw(pages: list[DocumentPage]) -> dict:
    """Rate year, effective date, on-peak hours and the in-scope rate code sections of the consolidated bylaw."""
    text = "\n".join(page.text for page in pages)
    flat = " ".join(text.split())
    effective = re.search(r"Effective Date: (" + _LONG_DATE + ")", flat)
    year = re.search(r"\b2\. The (20\d\d) Electric Distribution Rates are contained", flat)
    peak = re.search(r"On-Peak Usage Means System Usage between the (\d{2}:\d{2}) hours and (\d{2}:\d{2}) hours, "
                     r"every day of the week", flat)
    ratchet = re.search(r"\bRatchet Means the highest demand in the last 12 months", flat)
    if not (effective and year and peak and ratchet):
        raise ValueError("bylaw effective date, rate year, on-peak hours or ratchet definition not found")
    heads = list(_SECTION.finditer(text))
    codes: dict[str, dict] = {}
    for index, head in enumerate(heads):
        code = head.group(1)
        if code not in CODES:
            continue
        if code in codes:
            raise ValueError(f"rate code {code} printed twice")
        body = text[head.end():heads[index + 1].start() if index + 1 < len(heads) else len(text)]
        page = next((p.page_number for p in pages if head.group(0) in p.text), None)
        if "Distribution Access Rate" not in body or "Transmission Access Rate" not in body:
            codes[code] = {"error": "transmission or distribution access rate block not found"}
            continue
        service, rest = body.split("Transmission Access Rate", 1)
        transmission, distribution = rest.split("Distribution Access Rate", 1)
        charges: dict[tuple[str, str], tuple[float, str]] = {}
        for access, block in (("transmission", transmission), ("distribution", distribution)):
            for found in _CHARGE.finditer(block):
                key = (access, found.group(1))
                if key in charges:
                    codes[code] = {"error": f"{access} {found.group(1)} printed twice"}
                    break
                charges[key] = (float(found.group(2)), found.group(3))
        if "error" in codes.get(code, {}):
            continue
        eligibility = " ".join(line.strip() for line in service.splitlines()
                               if line.strip() and line.strip() != "Service" and not line.strip().startswith("Bylaw "))
        # The bylaw prints its bullets as a lone "o" that text extraction scatters between words.
        notes = re.sub(r"(?m)^o\s*$|^o\s+", "", distribution)
        codes[code] = {"name": head.group(2).strip(), "page": page, "charges": charges, "eligibility": eligibility,
                       "notes": " ".join(notes.split())}
    return {"year": int(year.group(1)), "effective": _iso(effective.group(1)), "codes": codes,
            "on_peak": f"{peak.group(1)} to {peak.group(2)}, every day of the week"}


def parse_rates_page(html: str, today: date) -> dict:
    """The Rate of Last Resort price whose term covers today and the dated City riders (either may be None).

    The City printed one table per year ("2026 | RoLR ($/kWh)", row "January-December") until December 2026, when it
    added a "Term | RoLR ($/kWh)" table with one row per term ("Jan. 1 - Dec. 31, 2026", "Jan. 1, 2027 - Dec. 31,
    2028"). Both layouts are read; the price is the single one whose term covers today, and differing candidates fail
    closed. A term is never extended (alberta-electricity rules).
    """
    soup = parse_html(html or "")
    tables = [[[_flat(cell) for cell in row.find_all(["td", "th"])] for row in table.find_all("tr")]
              for table in soup.find_all("table")]
    result: dict = {"rolr": None, "riders": None, "rds": None}
    day = today.isoformat()
    candidates = []
    for table in tables:
        if not table or len(table[0]) < 2 or not re.fullmatch(r"(?i)rolr \(\$/kwh\)", table[0][1]):
            continue
        has_rds = len(table[0]) > 2 and table[0][2].upper().startswith("RDS")
        if table[0][0] == "Term":
            rows = [(row, parse_term(row[0])) for row in table[1:] if row and len(row) > 1]
            rows = [(row, term) for row, term in rows if term and term[0] <= day <= term[1]]
            labels = [row[0] for row, _ in rows]
        elif table[0][0] == str(today.year):
            rows = [(row, (f"{today.year}-01-01", f"{today.year}-12-31")) for row in table[1:]
                    if row and row[0] == "January-December" and len(row) > 1]
            labels = [f"{today.year}, January-December" for _ in rows]
        else:
            continue
        for (row, term), label in zip(rows, labels):
            price = parse_price(row[1])
            if price is None:
                candidates.append(None)
                continue
            candidates.append({**price, "start": term[0], "end": term[1], "label": label,
                               "rds": row[2] if has_rds and len(row) > 2 else None})
    distinct = {json.dumps({k: v for k, v in c.items() if k not in ("label", "rds")}, sort_keys=True) if c else None
                for c in candidates}
    if len(distinct) == 1 and None not in distinct:
        result["rolr"] = candidates[0]
        result["rds"] = candidates[0]["rds"]
    text = _flat(soup)
    sentence = re.search(r"Effective (" + _LONG_DATE + r") the following City of Lethbridge Riders are as follows: "
                         r"Rider A: (\d+\.\d+) % of DT charges Rider B: \$(-?\d+\.\d+)/kWh Rider C: \$(-?\d+\.\d+)/kWh",
                         text)
    rider_rows = next((table for table in tables if table and table[0][:1] == ["Rider A"]), None)
    if sentence and rider_rows:
        by_name = {row[0]: row for row in rider_rows if row and row[0] in ("Rider A", "Rider B")}
        # A dated Rider C row may start with an empty cell (December 2026), so its date is looked for in any cell.
        dated = []
        for row in rider_rows:
            found = next(((i, match) for i, cell in enumerate(row[:-1]) if (match := _EFFECTIVE.fullmatch(cell))),
                         None)
            if found:
                dated.append((_iso(found[1].group(1)), row[found[0] + 1]))
        in_effect = [value for when, value in sorted(dated) if when <= day]
        a, b, c = sentence.group(2), sentence.group(3), sentence.group(4)
        # Compared as numbers: the table may print fewer decimals than the sentence ($-0.0140 and $-0.01400).
        if (_amount(by_name.get("Rider A", [""] * 3)[2]) == Decimal(a)
                and _amount(by_name.get("Rider B", [""] * 3)[2]) == Decimal(b)
                and in_effect and _amount(in_effect[-1]) == Decimal(c)):
            result["riders"] = {"date": _iso(sentence.group(1)), "A": float(a), "B": float(b), "C": float(c)}
    return result


def _component(access: str, charge: str, value: float, unit: str, code: str, on_peak: str) -> RateComponent:
    unit_text = UNITS[unit]
    kind = {"day": "fixed", "kVA per day": "demand", "kWh": "distribution"}[unit]
    if access == "transmission":
        kind = "transmission"
    name = f"{access.title()} {charge}"
    component = RateComponent(component_type=kind, component_name=name, charge_value=value, charge_unit=unit_text)
    if unit == "kVA per day":
        component.demand_unit = "kVA"
        component.notes = ("Billed on the greater of the metered demand and the ratchet demand (the highest demand in "
                           "the last 12 months).")
    if charge.startswith("On-Peak"):
        component.tou_period, component.tou_hours = "on-peak", on_peak
    elif charge.startswith("Off-Peak"):
        component.tou_period, component.tou_hours = "off-peak", "All hours outside On-Peak"
    return component


def _rolr_components(rolr: dict) -> tuple[list[RateComponent], str]:
    """The City's Rate of Last Resort price as one per-kWh charge, as through 2026 and as UCA prints every provider's
    price; (components, note sentence).

    From the 2027-2028 term the page prints the price as energy costs plus non-energy costs and their total. The
    total is stored as the charge, after parse_price() checked that the parts add up to it, and the parts are kept in
    the note (provisional choice of 2026-12-08, made while the owner was unavailable). Storing the energy part alone
    under the same name would chart a false drop in Rate History (9.975 to 9.281 cents/kWh while the price rose).
    """
    detail = f"Utility Rates page, RoLR ($/kWh), {rolr['label']}"
    note = ""
    if rolr["parts"]:
        note = (f" The page prints this term's price as energy costs ${rolr['parts']['energy']:.5f} and non-energy "
                f"costs ${rolr['parts']['non_energy']:.5f} per kWh, a total of ${rolr['rate']:.5f}, which is the "
                "charge stored.")
        detail += ", total of the energy and non-energy costs"
    return [RateComponent(component_type="energy", component_name="RoLR Energy Charge", charge_value=rolr["rate"],
                          charge_unit="$/kWh", effective_date=rolr["start"], end_date=rolr["end"],
                          source_url=RATES_PAGE_URL, source_detail=detail)], note


def _wires_mode(bylaw: dict, table_year: int, today: date) -> str:
    """How the consolidated bylaw and Rate Table align on ``today``; raises ValueError on any other mismatch.

    - ``matched``: both documents publish the same rate year and the bylaw is in effect (high confidence).
    - ``rate_table_transition``: the consolidated bylaw already publishes next year's rates ahead of its
      effective date while the current calendar year's Rate Table is still posted (medium confidence,
      ending December 31 of the Rate Table year).
    - ``bylaw_transition``: the enacted consolidated bylaw for the current calendar year has taken effect
      while the Utility Rates page still links the previous year's Rate Table (medium confidence until
      the matching Rate Table appears).
    """
    bylaw_year, bylaw_eff, day = bylaw["year"], bylaw["effective"], today.isoformat()
    if table_year == bylaw_year:
        if not bylaw_eff.startswith(f"{bylaw_year}-"):
            raise ValueError(f"bylaw rate year {bylaw_year} disagrees with effective date {bylaw_eff}")
        if bylaw_eff > day:
            raise ValueError(f"bylaw rates take effect {bylaw_eff}, after {day}")
        return "matched"
    if bylaw_eff.startswith(f"{bylaw_year}-"):
        if bylaw_year == table_year + 1 and table_year == today.year and bylaw_eff > day:
            return "rate_table_transition"
        if bylaw_year == today.year and bylaw_eff <= day and table_year == bylaw_year - 1:
            return "bylaw_transition"
    raise ValueError(f"rate table year {table_year} differs from the bylaw's {bylaw_year} rates "
                     f"(effective {bylaw_eff}, as of {day})")


def parse_tariff(bylaw: dict, table: tuple[int, dict], page: dict, bylaw_url: str, table_url: str,
                 today: date, discovery_note: str = "") -> tuple[list[TariffRecord], dict[str, str]]:
    """Wires records for each in-scope rate code plus the Rate of Last Resort records; (records, rejections)."""
    table_year, table_values = table
    mode = _wires_mode(bylaw, table_year, today)
    rejections: dict[str, str] = {}
    records: list[TariffRecord] = []
    riders = page["riders"]
    if riders is None:
        rejections["riders"] = "Riders A/B/C sentence and rider table not found or do not agree"
    elif riders["date"] > today.isoformat():
        rejections["riders"] = f"riders take effect {riders['date']}, after {today.isoformat()}"
        riders = None
    for code, (customer_class, structure) in CODES.items():
        section = bylaw["codes"].get(code)
        if section is None or "error" in section:
            rejections[code] = (section or {}).get("error", "rate code section not found in the bylaw")
            continue
        if riders is None:
            rejections[code] = "City riders unavailable"
            continue
        bylaw_detail = (f"Electric Distribution Tariff Bylaw 6364 (consolidation), Rate Code {code}, "
                        f"PDF page {section['page']}")
        components, zero = [], []
        if mode == "matched":
            mismatch = []
            expected = set()
            for key, row in TABLE_ROWS.items():
                if key in section["charges"]:
                    value = section["charges"][key][0]
                    listed = table_values.get((row, code))
                    if value:
                        expected.add(row)
                    if (listed is None and value != 0) or (listed is not None and abs(listed - value) > 1e-9):
                        mismatch.append(f"{key[0]} {key[1]} {value} vs rate table {listed}")
            extra = sorted(row for row, column in table_values if column == code and row not in expected)
            if extra:
                mismatch.append("rate table rows without a bylaw charge: " + ", ".join(extra))
            if mismatch:
                rejections[code] = "bylaw and rate table disagree: " + "; ".join(mismatch)
                continue
            for (access, charge), (value, unit) in section["charges"].items():
                if value == 0:
                    zero.append(f"{access} {charge.lower()}")
                    continue
                component = _component(access, charge, value, unit, code, bylaw["on_peak"])
                component.effective_date, component.source_url = bylaw["effective"], bylaw_url
                component.source_detail = bylaw_detail + "; matches the rate table"
                components.append(component)
            record_source_url, record_source_page = bylaw_url, bylaw_detail
            record_end_date, record_confidence = None, "high"
            lead_note = (f"City of Lethbridge Electric Distribution Tariff, Rate Code {code} ({section['name']}): "
                         f"{bylaw['year']} rates effective {bylaw['effective']}. Wires charges only; energy is billed "
                         "separately (Rate of Last Resort or a retailer).")
        elif mode == "rate_table_transition":
            missing = []
            mapped_rows = {TABLE_ROWS[key] for key in section["charges"] if key in TABLE_ROWS}
            extra = sorted(row for row, column in table_values if column == code and row not in mapped_rows)
            if extra:
                missing.append("rate table rows without a bylaw charge: " + ", ".join(extra))
            for (access, charge), (bylaw_val, unit) in section["charges"].items():
                row = TABLE_ROWS.get((access, charge))
                listed = table_values.get((row, code)) if row else None
                if listed is None:
                    if bylaw_val != 0:
                        missing.append(f"rate table missing {row or f'{access} {charge}'}")
                    else:
                        zero.append(f"{access} {charge.lower()}")
                    continue
                if listed == 0:
                    zero.append(f"{access} {charge.lower()}")
                    continue
                component = _component(access, charge, listed, unit, code, bylaw["on_peak"])
                component.effective_date = f"{table_year}-01-01"
                component.end_date = f"{table_year}-12-31"
                component.source_url = table_url
                component.source_detail = f"{table_year} Rate Table (PDF), Rate Code {code}; charge structure from Bylaw 6364"
                component.confidence = "medium"
                components.append(component)
            if missing:
                rejections[code] = f"{table_year} rate table incomplete: " + "; ".join(missing)
                continue
            record_source_url = table_url
            record_source_page = f"{table_year} Rate Table (PDF), Rate Code {code}"
            record_end_date, record_confidence = f"{table_year}-12-31", "medium"
            lead_note = (f"City of Lethbridge Electric Distribution Tariff, Rate Code {code} ({section['name']}): "
                         f"{table_year} rates from the City's {table_year} Rate Table (effective {table_year}-01-01 "
                         f"to {table_year}-12-31; cross-check against the {table_year} bylaw unavailable because the "
                         f"consolidated Bylaw 6364 PDF already publishes the {bylaw['year']} rates effective "
                         f"{bylaw['effective']}). Wires charges only; energy is billed separately (Rate of Last "
                         "Resort or a retailer).")
        else:  # bylaw_transition
            for (access, charge), (value, unit) in section["charges"].items():
                if value == 0:
                    zero.append(f"{access} {charge.lower()}")
                    continue
                component = _component(access, charge, value, unit, code, bylaw["on_peak"])
                component.effective_date, component.source_url = bylaw["effective"], bylaw_url
                component.source_detail = bylaw_detail + f"; {bylaw['year']} rate table cross-check pending"
                component.confidence = "medium"
                components.append(component)
            record_source_url, record_source_page = bylaw_url, bylaw_detail
            record_end_date, record_confidence = None, "medium"
            lead_note = (f"City of Lethbridge Electric Distribution Tariff, Rate Code {code} ({section['name']}): "
                         f"{bylaw['year']} rates effective {bylaw['effective']} (cross-check against a "
                         f"{bylaw['year']} Rate Table is pending: the Utility Rates page still links the "
                         f"{table_year} Rate Table). Wires charges only; energy is billed separately (Rate of Last "
                         "Resort or a retailer).")
        for letter, name, value, note in (
                ("B", "Rider B - Balancing Pool Consumer Allocation Rider", riders["B"],
                 "Balancing Pool amounts passed through by the AESO; applies to all distribution tariff rates."),
                ("C", "Rider C - AESO DTS Rider", riders["C"],
                 "Flows through the AESO DTS transmission charges not matched by the transmission access rates; "
                 "reviewed monthly.")):
            components.append(RateComponent(
                component_type="rebate" if value < 0 else "rider", component_name=name, charge_value=value,
                charge_unit="$/kWh", effective_date=riders["date"], source_url=RATES_PAGE_URL,
                source_detail="Utility Rates page, Electric rates, City of Lethbridge riders", notes=note))
        notes = [lead_note,
                 f"Rider A Local Access Fee: {riders['A']:.2f}% of the total distribution and transmission access "
                 "charges (not included as a charge).",
                 "The billing period is monthly."]
        if zero:
            notes.append("Printed at $0.0000: " + ", ".join(zero) + ".")
        minimum = re.search(r"The minimum daily charge is (.+?)(?:\.|\s+The billing period|\s+Demand charge|$)",
                            section["notes"])
        if minimum:
            notes.append(f"The minimum daily charge is {minimum.group(1)} (a floor, not an additional charge).")
        if any(c.tou_period for c in components):
            notes.append(f"Transmission system usage is priced on-peak ({bylaw['on_peak']}) and off-peak.")
        if discovery_note:
            notes.append(discovery_note)
        records.append(TariffRecord(
            utility_name=UTILITY, province="AB", utility_type="electricity",
            tariff_name=f"{section['name']} (Rate {code})", tariff_code=code, customer_class=customer_class,
            sub_class=section["name"].lower(), eligibility=section["eligibility"] or None,
            rate_structure=structure, pricing_method="municipal",
            effective_date=max(c.effective_date for c in components), end_date=record_end_date,
            source_url=record_source_url, source_page=record_source_page, confidence=record_confidence,
            notes=" ".join(notes), components=components))
    rolr = page["rolr"]
    if rolr is None:
        rejections["RoLR"] = f"no Rate of Last Resort price whose term covers {today.isoformat()} on the rates page"
    else:
        for code, customer_class, label in (("RoLR-Res", "residential", "residential"),
                                            ("RoLR-SB", "commercial", "small business")):
            notes = (f"City of Lethbridge Rate of Last Resort for {label} sites using less than 250,000 kWh a year: "
                     "the City publishes one price for all eligible customers. It includes energy-related charges and "
                     "the 0.1 cents/kWh consumer awareness surcharge (the City's page). Term on the City's page: "
                     f"{rolr['label']} ({rolr['start']} to {rolr['end']}); wires charges are billed separately.")
            if page["rds"]:
                notes += (f" The page also lists an 'RDS' price ({page['rds']} $/kWh) without defining it; it is not "
                          "stored.")
            components, split_note = _rolr_components(rolr)
            records.append(TariffRecord(
                utility_name=UTILITY, province="AB", utility_type="electricity",
                tariff_name=f"Rate of Last Resort — {label.title()}", tariff_code=code, customer_class=customer_class,
                sub_class=f"rate of last resort {label}", rate_structure="flat", pricing_method="regulated",
                effective_date=rolr["start"], end_date=rolr["end"],
                source_url=RATES_PAGE_URL, source_page="Utility Rates page, Electric rates, Current rates table",
                confidence="high", notes=notes + split_note, components=components))
    return records, rejections


class LethbridgeScraper(BaseScraper):
    """Parse the City of Lethbridge's distribution tariff and Rate of Last Resort price."""

    def __init__(self) -> None:
        super().__init__(utility_name=UTILITY, province="AB")

    def scrape(self) -> list[TariffRecord]:
        # No seed fallback for batch 18 utilities (owner confirmed 2026-11-17).
        records = self._try_live_scrape()
        if not records:
            self.logger.warning("Lethbridge: no live records (no seed fallback)")
        return records

    def _discover(self, page_url: str, finder, last_known: str, label: str) -> tuple[str, str, str]:
        try:
            html = self.fetch_page(page_url)
        except Exception as exc:
            self.logger.warning("Lethbridge page %s unavailable: %s", page_url, exc)
            html = ""
        found = finder(html, page_url)
        if found:
            return html, found[0], ""
        return html, last_known, f"The City's page did not link the {label}, so the last known copy was read."

    def _try_live_scrape(self) -> list[TariffRecord]:
        today = date.today()
        rates_html, table_url, table_note = self._discover(
            RATES_PAGE_URL, lambda html, base: find_rate_table_link(html, base, today),
            LAST_KNOWN_RATE_TABLE_URL, "rate table")
        if not rates_html:
            return []
        _, bylaw_url, bylaw_note = self._discover(
            ELECTRIC_PAGE_URL, lambda html, base: find_link(html, r"Bylaw \d+ Electric Distribution Tariff", base),
            LAST_KNOWN_BYLAW_URL, "distribution tariff bylaw")
        try:
            page = parse_rates_page(rates_html, today)
            bylaw = parse_bylaw(extract_pdf_pages(self.fetch_bytes(bylaw_url), drop_repeated_lines=False))
            table = parse_rate_table(rate_table_words(self.fetch_bytes(table_url)))
            records, rejections = parse_tariff(bylaw, table, page, bylaw_url, table_url, today,
                                               " ".join(note for note in (table_note, bylaw_note) if note))
        except Exception as exc:
            self.logger.warning("Lethbridge tariff failed closed: %s", exc)
            return []
        for code, reason in rejections.items():
            self.logger.warning("Lethbridge %s rejected: %s", code, reason)
        return self.mark_live_parsed(records)
