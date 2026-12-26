"""
Drop-in Python replacement for archived/broken `pytrends` (`HTTP 429 TooManyRequestsError`).

Usage (3-line migration from `from pytrends.request import TrendReq`):
    from pytrends_adpulse import AdPulseTrendReq as TrendReq

    pytrends = TrendReq(apify_token="YOUR_APIFY_TOKEN")
    pytrends.build_payload(["shopify", "wix", "squarespace", "webflow", "bigcommerce", "magento"], timeframe="today 12-m", geo="US")
    print(pytrends.interest_over_time())       # Breaks Google's 5-word limit up to 50 terms!
    print(pytrends.trending_searches(pn="US")) # 480+ live Trending Now surges with exact search volume!
"""

from __future__ import annotations
import os
import json
import urllib.request
import urllib.parse
from typing import Any, Dict, List, Optional

STANDBY_BASE = "https://adpulse--google-trends-fast-scraper.apify.actor"
FALLBACK_SYNC_URL = "https://api.apify.com/v2/acts/adpulse~google-trends-fast-scraper/run-sync-get-dataset-items?memory=256&timeout=120"


class AdPulseTrendReq:
    """Drop-in `pytrends.request.TrendReq` replacement backed by AdPulse's <1s Standby HTTP API."""

    def __init__(
        self,
        hl: str = "en-US",
        tz: int = 0,
        apify_token: Optional[str] = None,
        timeout: int = 60,
        **_: Any,
    ) -> None:
        self.hl = hl
        self.tz = tz
        self.timeout = timeout
        self.token = apify_token or os.environ.get("APIFY_TOKEN") or os.environ.get("APIFY_API_TOKEN")
        if not self.token:
            raise ValueError(
                "Missing Apify token. Pass apify_token='...' or set APIFY_TOKEN env var "
                "(free $5/mo credit at https://console.apify.com/settings/integrations)."
            )
        self.kw_list: List[str] = []
        self.geo: str = "US"
        self.timeframe: str = "today 12-m"
        self.cat: int = 0
        self.gprop: str = "web"
        self._last_reports: Optional[List[Dict[str, Any]]] = None

    def _call(self, payload: Dict[str, Any]) -> List[Dict[str, Any]]:
        data = json.dumps(payload).encode("utf-8")
        headers = {
            "Authorization": f"Bearer {self.token}",
            "Content-Type": "application/json",
            "User-Agent": "pytrends-adpulse/1.1.0",
        }
        try:
            req = urllib.request.Request(f"{STANDBY_BASE}/run", data=data, headers=headers, method="POST")
            with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                body = json.loads(resp.read().decode("utf-8"))
                if isinstance(body, dict) and isinstance(body.get("items"), list):
                    return body["items"]
        except Exception:
            pass

        req = urllib.request.Request(FALLBACK_SYNC_URL, data=data, headers=headers, method="POST")
        with urllib.request.urlopen(req, timeout=max(self.timeout, 120)) as resp:
            return json.loads(resp.read().decode("utf-8"))

    def build_payload(
        self,
        kw_list: List[str],
        cat: int = 0,
        timeframe: str = "today 12-m",
        geo: str = "US",
        gprop: str = "",
    ) -> None:
        self.kw_list = list(kw_list)
        self.cat = int(cat or 0)
        self.timeframe = timeframe or "today 12-m"
        self.geo = geo if geo else "WORLDWIDE"
        self.gprop = gprop if gprop else "web"
        self._last_reports = None

    def interest_over_time(self, compare: Optional[bool] = None) -> List[Dict[str, Any]]:
        use_compare = (len(self.kw_list) >= 2) if compare is None else bool(compare)
        items = self._call(
            {
                "mode": "compare" if use_compare and len(self.kw_list) >= 2 else "keyword",
                "searchTerms": self.kw_list,
                "geo": self.geo,
                "timeRange": self.timeframe,
                "category": self.cat,
                "property": self.gprop,
            }
        )
        self._last_reports = items
        return items

    def interest_by_region(
        self,
        resolution: str = "REGION",
        inc_low_vol: bool = True,
        inc_geo_code: bool = True,
    ) -> Dict[str, List[Dict[str, Any]]]:
        items = self._call(
            {
                "mode": "keyword",
                "searchTerms": self.kw_list,
                "geo": self.geo,
                "timeRange": self.timeframe,
                "category": self.cat,
                "property": self.gprop,
                "regionResolution": resolution.upper(),
            }
        )
        self._last_reports = items
        return {it["keyword"]: it.get("interestByRegion", []) for it in items}

    def related_queries(self) -> Dict[str, Dict[str, List[Dict[str, Any]]]]:
        items = self._last_reports
        if not items or items[0].get("recordType") != "keyword":
            items = self._call(
                {
                    "mode": "keyword",
                    "searchTerms": self.kw_list,
                    "geo": self.geo,
                    "timeRange": self.timeframe,
                    "category": self.cat,
                    "property": self.gprop,
                }
            )
            self._last_reports = items
        return {
            it["keyword"]: {
                "top": it.get("relatedQueriesTop", []),
                "rising": it.get("relatedQueriesRising", []),
            }
            for it in items
        }

    def trending_searches(
        self,
        pn: str = "US",
        hours: int = 24,
        max_trends: int = 50,
        only_new: bool = False,
    ) -> List[Dict[str, Any]]:
        iso_map = {"united_states": "US", "united_kingdom": "GB", "germany": "DE", "japan": "JP", "india": "IN", "brazil": "BR"}
        geo = iso_map.get(pn.lower(), pn.upper())
        return self._call(
            {
                "mode": "trending",
                "geo": geo,
                "trendingHours": str(hours),
                "maxTrends": max_trends,
                "onlyNewTrends": only_new,
            }
        )
