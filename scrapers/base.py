"""
base.py — Abstract base class for all utility scrapers.

Every utility-specific scraper inherits from BaseScraper and implements
the scrape() method.  The base class provides:

  - HTTP fetching with retries and polite delays
  - Logging
  - Database connection helpers
  - Standard output format (list of TariffRecord objects)

HOW TO ADD A NEW UTILITY SCRAPER
---------------------------------
1. Create a new file in  scrapers/utilities/  (e.g., enmax.py).
2. Import BaseScraper from this module.
3. Create a class that inherits from BaseScraper.
4. Implement the  scrape()  method — it must return a list of TariffRecord.
5. Register the scraper in  data/sources/registry.json.

See  scrapers/utilities/bc_hydro.py  for a complete example.
"""

from __future__ import annotations

import hashlib
import logging
import re
import time
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Optional

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

logger = logging.getLogger(__name__)

# Fallback reason for a labelled estimate of a class the project deliberately excludes (for example
# Ontario street lighting). Source-health checks ignore estimates carrying exactly this marker; any
# other estimate is still a source problem (owner decision 2026-11-18).
EXCLUDED_CLASS_FALLBACK_REASON = "Excluded class with no live parser; seed estimate only"
EXCLUDED_CLASS_FALLBACK_MARKER = f"Provenance: seed_fallback. {EXCLUDED_CLASS_FALLBACK_REASON}."


def is_excluded_class_estimate(notes: Optional[str]) -> bool:
    """True when ``mark_fallback`` labelled the record as an excluded-class estimate."""
    return EXCLUDED_CLASS_FALLBACK_MARKER in (notes or "")


def _user_agent() -> str:
    """The scrapers' User-Agent, naming the repository running them when it can be told (else no address)."""
    from pipeline.repository import repository_or_none, server_url

    repository = repository_or_none()
    contact = f"{server_url()}/{repository}; " if repository else ""
    return f"CanadaUtilityCosts/0.1 ({contact}open data project)"


_TITLE = re.compile(rb"<title[^>]*>(.*?)</title>", re.I | re.S)


def describe_response(response: requests.Response, requested_url: Optional[str] = None) -> str:
    """One-line summary of what a server answered, for diagnosing runner-only failures.

    GitHub runners sometimes receive a block or a different page than a local machine (NL Hydro and
    Maritime Electric, November 2026), and the logs held nothing to tell them apart (owner decision
    2026-11-19). Only the status, final address, content type, size, ``Server`` and ``CF-Ray``
    headers and the HTML title are recorded: never the body, cookies or request headers.
    """
    headers = response.headers
    parts = [f"HTTP {response.status_code}"]
    if requested_url and response.url and response.url != requested_url:
        parts.append(f"final URL {response.url}")
    content_type = headers.get("Content-Type") or "unknown type"
    parts.append(content_type)
    body = response.content or b""
    parts.append(f"{len(body):,} bytes")
    for header in ("Server", "CF-Ray"):
        if headers.get(header):
            parts.append(f"{header.lower()} {headers[header]}")
    if "html" in content_type.lower() or body[:200].lstrip().lower().startswith((b"<!doctype html", b"<html")):
        match = _TITLE.search(body[:65536])
        if match:
            title = " ".join(match.group(1).decode(response.encoding or "utf-8", "replace").split())
            parts.append(f'title "{title[:120]}"')
    return ", ".join(parts)


# ─── Data classes returned by scrapers ────────────────────────────

@dataclass
class RateComponent:
    """One individual charge line within a tariff."""

    component_type: str          # "fixed", "energy", "demand", "delivery", etc.
    component_name: str          # human-readable label
    charge_value: Optional[float] = None
    charge_unit: Optional[str] = None      # "$/kWh", "$/month", "$/GJ", …
    charge_currency: str = "CAD"

    # Tier / TOU / Season
    tier_number: Optional[int] = None
    tier_threshold: Optional[float] = None
    tier_unit: Optional[str] = None
    tou_period: Optional[str] = None       # "on-peak", "off-peak", …
    tou_hours: Optional[str] = None
    season: Optional[str] = None
    season_months: Optional[str] = None

    # Demand
    demand_threshold_kw: Optional[float] = None
    demand_unit: Optional[str] = None

    # Market-indexed
    market_reference: Optional[str] = None
    market_source_url: Optional[str] = None

    sub_component: Optional[str] = None
    effective_date: Optional[str] = None
    end_date: Optional[str] = None
    source_url: Optional[str] = None
    source_detail: Optional[str] = None
    confidence: str = "high"
    notes: Optional[str] = None


@dataclass
class TariffRecord:
    """
    A complete tariff / rate plan scraped from a utility.
    Contains one or more RateComponent entries.
    """

    utility_name: str
    province: str
    utility_type: str            # "electricity" or "gas"
    tariff_name: str
    tariff_code: Optional[str] = None
    customer_class: str = "residential"
    sub_class: Optional[str] = None
    description: Optional[str] = None
    eligibility: Optional[str] = None
    demand_min_kw: Optional[float] = None
    demand_max_kw: Optional[float] = None
    usage_min: Optional[float] = None
    usage_max: Optional[float] = None
    usage_unit: Optional[str] = None
    rate_structure: str = "flat"  # "flat", "tiered", "tou", "demand", "market", "mixed"
    pricing_method: Optional[str] = None  # "regulated", "market_based", etc.
    market_reference: Optional[str] = None  # e.g. "IESO HOEP + Global Adjustment"
    effective_date: Optional[str] = None
    end_date: Optional[str] = None
    source_url: Optional[str] = None
    source_page: Optional[str] = None
    confidence: str = "high"
    notes: Optional[str] = None
    components: list[RateComponent] = field(default_factory=list)


# ─── Base scraper class ──────────────────────────────────────────

class BaseScraper(ABC):
    """
    Abstract base for every utility scraper.

    Subclasses MUST implement:
        scrape() -> list[TariffRecord]

    The base class provides:
        fetch_page(url)  — GET a URL with retries and caching
        fetch_pdf(url)   — download a PDF to a temp file
        content_hash(text) — SHA-256 hash for change detection
    """

    # Identify ourselves politely when scraping; the address is the project repository (owner
    # decision 2026-11-19, replacing a YOUR_USERNAME placeholder), resolved for the repository running the
    # scrape rather than fixed in the code (fork portability, 2026-12-08).
    USER_AGENT = _user_agent()

    def __init__(self, utility_name: str, province: str):
        self.utility_name = utility_name
        self.province = province
        self.logger = logging.getLogger(f"scraper.{utility_name.lower().replace(' ', '_')}")
        self._session = self._build_session()

    # ── HTTP helpers ──────────────────────────────────────────

    def _build_session(self) -> requests.Session:
        """Create a requests Session with retry logic."""
        session = requests.Session()
        session.headers.update({"User-Agent": self.USER_AGENT})

        retries = Retry(
            total=3,
            backoff_factor=1,           # wait 1s, 2s, 4s between retries
            status_forcelist=[429, 500, 502, 503, 504],
        )
        adapter = HTTPAdapter(max_retries=retries)
        session.mount("https://", adapter)
        session.mount("http://", adapter)
        return session

    def fetch_page(self, url: str, delay: float = 1.0) -> str:
        """
        GET a URL and return the response text.

        Includes a polite delay between requests so we don't
        hammer utility websites.
        """
        self.logger.info("Fetching %s", url)
        time.sleep(delay)  # be polite
        response = self._session.get(url, timeout=30)
        self._log_response(url, response)
        response.raise_for_status()
        return response.text

    def fetch_bytes(self, url: str, delay: float = 1.0) -> bytes:
        """GET a URL and return raw bytes (for PDFs, spreadsheets)."""
        self.logger.info("Fetching binary %s", url)
        time.sleep(delay)
        response = self._session.get(url, timeout=60)
        self._log_response(url, response)
        response.raise_for_status()
        return response.content

    def _log_response(self, url: str, response: requests.Response) -> None:
        """Record the response summary: a warning for an error status, otherwise info."""
        level = logging.WARNING if response.status_code >= 400 else logging.INFO
        self.logger.log(level, "Response from %s: %s", url, describe_response(response, url))

    def fetch_rendered_page(
        self,
        url: str,
        wait_selector: Optional[str] = None,
        timeout_ms: int = 30000,
    ) -> Optional[str]:
        """Return the fully-rendered HTML of a JS-heavy page via headless Chromium.

        Playwright is lazy-imported so only JS-rendered scrapers need it. Returns
        None if Playwright or its browser binary is unavailable, so callers can
        fall back to seed data without crashing.
        """
        self.logger.info("Fetching (rendered) %s", url)
        try:
            from playwright.sync_api import sync_playwright
        except ImportError:
            self.logger.warning("Playwright not installed; cannot render %s", url)
            return None
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(headless=True)
                try:
                    page = browser.new_page(user_agent=self.USER_AGENT)
                    response = page.goto(url, wait_until="networkidle", timeout=timeout_ms)
                    if wait_selector:
                        try:
                            page.wait_for_selector(wait_selector, timeout=timeout_ms)
                        except Exception:
                            self.logger.debug("Selector %s not found on %s", wait_selector, url)
                    content = page.content()
                    status = response.status if response else None
                    try:
                        title = " ".join(page.title().split())[:120]
                    except Exception:
                        title = "unknown"
                    self.logger.log(
                        logging.WARNING if status and status >= 400 else logging.INFO,
                        'Rendered response from %s: HTTP %s, final URL %s, %s characters, title "%s"', url,
                        status or "unknown", page.url, f"{len(content):,}", title)
                    return content
                finally:
                    browser.close()
        except Exception as e:
            self.logger.warning("Rendered fetch failed for %s: %s", url, e)
            return None

    @staticmethod
    def content_hash(text: str) -> str:
        """SHA-256 hash of text content for change detection."""
        return hashlib.sha256(text.encode("utf-8")).hexdigest()

    # ── Abstract interface ────────────────────────────────────

    @abstractmethod
    def scrape(self) -> list[TariffRecord]:
        """
        Scrape the utility's rate data and return structured records.

        Each subclass implements this with utility-specific logic:
        parsing HTML tables, downloading PDFs, reading spreadsheets, etc.

        Returns:
            A list of TariffRecord objects, each containing one or more
            RateComponent entries representing the full tariff structure.
        """
        ...

    # ── Utilities ─────────────────────────────────────────────

    def now_iso(self) -> str:
        """Current UTC time as ISO-8601 string."""
        return datetime.now(timezone.utc).isoformat()

    def mark_fallback(
        self,
        records: list[TariffRecord],
        reason: str = "Official source could not be fetched or completely verified",
    ) -> list[TariffRecord]:
        """Label seed output conservatively and visibly.

        A fallback is useful historical context, but it is never evidence that
        a rate is current. This method prevents legacy seed constants from
        retaining ``high`` confidence after a failed live check.
        """
        for record in records:
            record.confidence = "unverified"
            record.notes = f"Provenance: seed_fallback. {reason}. " + (record.notes or "")
            for component in record.components:
                component.confidence = "unverified"
                component.source_url = component.source_url or record.source_url
                component.notes = f"Provenance: seed_fallback. {reason}. " + (component.notes or "")
        self.logger.warning("Seed fallback for %s: %s", self.utility_name, reason)
        return records

    def mark_live_parsed(
        self,
        records: list[TariffRecord],
        source_url: Optional[str] = None,
        detail: Optional[str] = None,
    ) -> list[TariffRecord]:
        """Label records rebuilt directly from a live fetch this run.

        Use this when a scraper parses the current official page/PDF and
        reconstructs the tariff itself, rather than confirming seed values via
        ``verify_official_records``. It stamps a machine-readable
        ``Provenance: live_parsed`` marker so the exporter and site can tell live
        data apart from seed fallback. Confidence is left as the parser set it.
        """
        for record in records:
            if source_url:
                record.source_url = source_url
            if detail:
                record.source_page = detail
            record.notes = "Provenance: live_parsed. " + (record.notes or "")
            for component in record.components:
                component.source_url = component.source_url or record.source_url
                if detail and not component.source_detail:
                    component.source_detail = detail
                component.notes = "Provenance: live_parsed. " + (component.notes or "")
        self.logger.info("Live-parsed %d tariffs for %s", len(records), self.utility_name)
        return records

    def verify_official_records(
        self,
        landing_url: str,
        records: list[TariffRecord],
        *,
        pdf_keywords: Optional[list[str]] = None,
    ) -> Optional[list[TariffRecord]]:
        """Strictly verify complete seed structures against an official source.

        This is intentionally a verifier rather than a universal tariff parser.
        Utility-specific parsers remain responsible for interpreting changed
        schedules. HTML is checked first; linked official PDFs are then checked
        with page-aware extraction. A partial match fails closed.
        """
        from scrapers.utils.parsing import (
            extract_pdf_pages,
            find_pdf_links,
            parse_html,
            verify_tariff_values,
        )

        try:
            html = self.fetch_page(landing_url)
            candidates: list[tuple[str, str, Optional[str]]] = [
                (landing_url, parse_html(html).get_text(" ", strip=True), "HTML rate schedule")
            ]
            for pdf_url in find_pdf_links(parse_html(html), pdf_keywords, landing_url):
                pages = extract_pdf_pages(self.fetch_bytes(pdf_url))
                if pages:
                    candidates.append((pdf_url, "\n".join(p.text for p in pages), "PDF pages " + ", ".join(str(p.page_number) for p in pages)))

            failures: list[str] = []
            for source_url, text, detail in candidates:
                missing = verify_tariff_values(text, records, require_context=True)
                if missing:
                    failures.extend(missing)
                    continue
                for record in records:
                    record.confidence = "high"
                    record.source_url = source_url
                    record.source_page = detail
                    record.notes = "Provenance: officially_verified. " + (record.notes or "")
                    for component in record.components:
                        component.confidence = "high"
                        component.source_url = source_url
                        component.source_detail = detail
                        component.notes = "Provenance: officially_verified. " + (component.notes or "")
                self.logger.info("Officially verified %d tariffs at %s (%s)", len(records), source_url, detail)
                return records
            self.logger.warning("Structural drift for %s; unverified components: %s", self.utility_name, "; ".join(dict.fromkeys(failures)))
        except Exception as exc:
            self.logger.warning("Official-source fetch failed for %s: %s", self.utility_name, exc)
        return None
