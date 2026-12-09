"""French formatting of the texts the pipeline writes for the website (pipeline/french.py; brief section 11)."""
import json
import re
from pathlib import Path

import pytest

from pipeline import french

ROOT = Path(__file__).resolve().parents[1]
REVIEWED = sorted((ROOT / "data" / "models").glob("*.json")) + sorted((ROOT / "site" / "data").glob("rate_history_*s.json"))


def test_french_numbers_money_percentages_dates_and_lists():
    assert french.number(10000.5) == "10 000,5" and french.number(1234.567, ",.2f") == "1 234,57"
    assert french.money(1234.5) == "1 234,50 $" and french.money(-12.3) == "-12,30 $" and french.money(None) == "s.o."
    assert french.percent(13) == "13 %" and french.percent(15.7) == "15,7 %"
    assert french.day("2026-01-01") == "1er janvier 2026" and french.day("2026-11-30") == "30 novembre 2026"
    assert french.day("2026-13-01") == "2026-13-01" and french.day(None) == ""
    assert french.and_list(["A"]) == "A" and french.and_list(["A", "B", "C"]) == "A, B et C"


def _texts_by_kind(value, path, found):
    """{(path without list indexes, key): [French present?]} for every non-empty English text of every object."""
    if isinstance(value, dict):
        for key, item in value.items():
            if key.endswith("_fr"):
                continue
            if isinstance(item, str) and item.strip() or isinstance(item, list) and item and all(
                    isinstance(text, str) for text in item):
                translated = value.get(f"{key}_fr")
                ok = isinstance(translated, str) and translated.strip() if isinstance(item, str) else (
                    isinstance(translated, list) and len(translated) == len(item))
                found.setdefault((path, key), []).append(bool(ok))
            _texts_by_kind(item, f"{path}/{key}", found)
    elif isinstance(value, list):
        for item in value:
            _texts_by_kind(item, f"{path}[]", found)
    return found


@pytest.mark.parametrize("path", REVIEWED, ids=lambda path: path.name)
def test_reviewed_lists_translate_every_entry_of_a_translated_kind(path):
    """Once one entry of a kind has its French (e.g. one subsidy note), every entry of that kind needs it: a display
    text added later without French would otherwise show in English. Proper names stay without a French field."""
    found = _texts_by_kind(json.loads(path.read_text(encoding="utf-8")), "", {})
    partial = [f"{where}.{key}: {flags.count(False)} of {len(flags)} without French"
               for (where, key), flags in sorted(found.items()) if any(flags) and not all(flags)]
    assert not partial, "\n".join(partial)
    text = re.sub(r"https?://\S+", "", path.read_text(encoding="utf-8"))  # query strings use "?"
    assert not re.search(r"[A-Za-z]\?[a-z]|l'\?|d'\?", text), "an accent was replaced by '?'"
