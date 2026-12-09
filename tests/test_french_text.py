"""French formatting of the texts the pipeline writes for the website (pipeline/french.py; brief section 11)."""
from pipeline import french


def test_french_numbers_money_percentages_dates_and_lists():
    assert french.number(10000.5) == "10 000,5" and french.number(1234.567, ",.2f") == "1 234,57"
    assert french.money(1234.5) == "1 234,50 $" and french.money(-12.3) == "-12,30 $" and french.money(None) == "s.o."
    assert french.percent(13) == "13 %" and french.percent(15.7) == "15,7 %"
    assert french.day("2026-01-01") == "1er janvier 2026" and french.day("2026-11-30") == "30 novembre 2026"
    assert french.day("2026-13-01") == "2026-13-01" and french.day(None) == ""
    assert french.and_list(["A"]) == "A" and french.and_list(["A", "B", "C"]) == "A, B et C"
