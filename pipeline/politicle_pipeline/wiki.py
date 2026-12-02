"""Wikipedia and Wikidata lookups (no LLM). Used by tiering and aliases."""

from __future__ import annotations

import datetime as dt
import urllib.parse

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

from .config import USER_AGENT

SESSION = requests.Session()
SESSION.headers["User-Agent"] = USER_AGENT
# Wikimedia rate-limits bursts (HTTP 429). Wait as told by Retry-After, with backoff, instead of failing the run.
SESSION.mount(
    "https://",
    HTTPAdapter(
        max_retries=Retry(
            total=8,
            backoff_factor=2,
            status_forcelist=(429, 500, 502, 503, 504),
            allowed_methods=("GET",),
            respect_retry_after_header=True,
            raise_on_status=False,
        )
    ),
)
WIKI_API = "https://en.wikipedia.org/w/api.php"
PAGEVIEWS = "https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user"
WIKIDATA_API = "https://www.wikidata.org/w/api.php"


def resolve_article(name: str) -> tuple[str, str | None] | None:
    """Follows redirects. Returns (article title, Wikidata QID) or None when no article exists."""
    res = SESSION.get(
        WIKI_API,
        params={"action": "query", "titles": name, "redirects": 1, "prop": "pageprops", "ppprop": "wikibase_item", "format": "json"},
        timeout=30,
    )
    res.raise_for_status()
    for page in res.json().get("query", {}).get("pages", {}).values():
        if "missing" in page:
            return None
        if "disambiguation" in page.get("pageprops", {}):
            return None
        return page["title"], page.get("pageprops", {}).get("wikibase_item")
    return None


def pageviews(title: str, days: int = 90, today: dt.date | None = None) -> int:
    """Total user pageviews over the last `days` full days."""
    end = (today or dt.date.today()) - dt.timedelta(days=1)
    start = end - dt.timedelta(days=days - 1)
    article = urllib.parse.quote(title.replace(" ", "_"), safe="")
    res = SESSION.get(f"{PAGEVIEWS}/{article}/daily/{start:%Y%m%d}00/{end:%Y%m%d}00", timeout=30)
    if res.status_code == 404:
        return 0
    res.raise_for_status()
    return sum(item["views"] for item in res.json().get("items", []))


def wikidata_aliases(qid: str) -> list[str]:
    """English label and aliases for a Wikidata item."""
    res = SESSION.get(
        WIKIDATA_API,
        params={"action": "wbgetentities", "ids": qid, "props": "labels|aliases", "languages": "en", "format": "json"},
        timeout=30,
    )
    res.raise_for_status()
    entity = res.json().get("entities", {}).get(qid, {})
    names = [entity.get("labels", {}).get("en", {}).get("value", "")]
    names += [a["value"] for a in entity.get("aliases", {}).get("en", [])]
    return [n for n in names if n]
