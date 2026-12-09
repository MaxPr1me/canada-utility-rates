"""French text helpers for the texts the pipeline writes for the website (bilingual interface, brief section 11).

The website shows a pipeline text in French when the file carries its French version in a sibling "<key>_fr" field
(a list of texts has a "<key>_fr" list in the same order); otherwise it shows the English, marked as English
(site/js/i18n.js dataText). French follows the Translation Bureau style used by the site: a space between thousands,
a decimal comma, a space before % and $ ("1 234,56 $", "13 %"), "1er" for the first day of a month. Spaces are
ordinary spaces: the website makes the French ones non-breaking. Names and quoted source wording (utility, tariff and
charge names, eligibility text, reasons quoted from reviewed lists without a French version) stay as published.
A "<key>_fr" field never changes a model, an input fingerprint or the change history (pipeline/model_monitoring.py).
"""
from __future__ import annotations

from typing import Iterable, Optional

_SWAP = str.maketrans({",": " ", ".": ","})

MONTHS = ("janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre",
          "novembre", "décembre")

PROVINCES = {
    "BC": "Colombie-Britannique", "AB": "Alberta", "SK": "Saskatchewan", "MB": "Manitoba", "ON": "Ontario",
    "QC": "Québec", "NB": "Nouveau-Brunswick", "NS": "Nouvelle-Écosse", "PE": "Île-du-Prince-Édouard",
    "NL": "Terre-Neuve-et-Labrador", "YT": "Yukon", "NT": "Territoires du Nord-Ouest", "NU": "Nunavut",
}


def number(value: float | int, spec: str = ",") -> str:
    """format(value, spec) written the French way: format(10000.5, ",") "10,000.5" -> "10 000,5"."""
    return format(value, spec).translate(_SWAP)


def money(value: Optional[float], decimals: int = 2, missing: str = "s.o.") -> str:
    """Dollars after the amount: "1 234,56 $", "-12,30 $"; None is "s.o." (sans objet)."""
    return missing if value is None else f"{number(value, f',.{decimals}f')} $"


def percent(value: float | int, spec: str = "g") -> str:
    """A percentage with its space: percent(13) "13 %", percent(15.7) "15,7 %"."""
    return f"{number(value, spec)} %"


def day(iso: Optional[str]) -> str:
    """An ISO date "2026-01-05" as "5 janvier 2026" ("1er janvier 2026"); anything else is returned as given."""
    text = str(iso or "")
    parts = text[:10].split("-")
    if len(parts) != 3 or not all(part.isdigit() for part in parts) or not 1 <= int(parts[1]) <= 12:
        return text
    number_of_day = int(parts[2])
    return f"{'1er' if number_of_day == 1 else number_of_day} {MONTHS[int(parts[1]) - 1]} {parts[0]}"


def and_list(items: Iterable[str]) -> str:
    """"A", "A et B", "A, B et C"."""
    values = [str(item) for item in items]
    if len(values) < 2:
        return "".join(values)
    return ", ".join(values[:-1]) + " et " + values[-1]
