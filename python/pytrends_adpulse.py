"""
Drop-in Python replacement for archived/broken `pytrends` (`HTTP 429 TooManyRequestsError`).

1-line install:
    pip install "git+https://github.com/leochen0423yz-source/adpulse-ads-transparency-mcp.git"

1-line migration from `from pytrends.request import TrendReq`:
    from pytrends_adpulse import TrendReq

    pytrends = TrendReq(apify_token="YOUR_APIFY_TOKEN")
    pytrends.build_payload(
        ["shopify", "wix", "squarespace", "woocommerce", "webflow", "bigcommerce", "magento"],
        timeframe="today 12-m",
        geo="US",
    )
    df = pytrends.interest_over_time()                 # pandas.DataFrame across 2-50 terms!
    dma_df = pytrends.interest_by_region("DMA")        # 210 US Metro Areas DataFrame
    live_df = pytrends.trending_searches(pn="US")      # Up to 480+ live Trending Now surges
"""

from __future__ import annotations
import os
import json
import urllib.error
import urllib.request
from typing import Any, Dict, List, Optional

try:
    import pandas as _pd  # type: ignore
except ImportError:
    _pd = None

STANDBY_BASE = "https://adpulse--google-trends-fast-scraper.apify.actor"
__version__ = "1.1.2"
FALLBACK_SYNC_URL = (
    "https://api.apify.com/v2/acts/adpulse~google-trends-fast-scraper/"
    "run-sync-get-dataset-items?memory=256&timeout=120"
)


class AdPulseTrendReq:
    """Drop-in `pytrends.request.TrendReq` replacement backed by AdPulse's <1s Standby HTTP API."""

    def __init__(
        self,
        hl: str = "en-US",
        tz: int = 0,
        apify_token: Optional[str] = None,
        timeout: int = 60,
        as_dataframe: Optional[bool] = None,
        **_: Any,
    ) -> None:
        self.hl = hl
        self.tz = tz
        self.timeout = timeout
        self.as_dataframe = (_pd is not None) if as_dataframe is None else bool(as_dataframe and _pd is not None)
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
        self.raw_items: List[Dict[str, Any]] = []

    def _call(self, payload: Dict[str, Any]) -> List[Dict[str, Any]]:
        data = json.dumps(payload).encode("utf-8")
        headers = {
            "Authorization": f"Bearer {self.token}",
            "Content-Type": "application/json",
            "User-Agent": f"pytrends-adpulse/{__version__}",
        }
        try:
            req = urllib.request.Request(f"{STANDBY_BASE}/run", data=data, headers=headers, method="POST")
            with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                body = json.loads(resp.read().decode("utf-8"))
                if isinstance(body, dict) and isinstance(body.get("items"), list):
                    return body["items"]
        except urllib.error.HTTPError as http_err:
            if 400 <= http_err.code < 500 and http_err.code not in (408, 429):
                detail = http_err.read().decode("utf-8", "replace")[:400]
                raise ValueError(f"AdPulse Standby HTTP {http_err.code}: {detail}") from http_err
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
        self.raw_items = []

    def interest_over_time(self, compare: Optional[bool] = None) -> Any:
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
        self.raw_items = items
        if not self.as_dataframe or _pd is None:
            return items
        if not items:
            return _pd.DataFrame()

        by_date: Dict[str, Dict[str, Any]] = {}
        for it in items:
            kw = it.get("keyword")
            for pt in it.get("interestOverTime") or []:
                dt = pt.get("date") or pt.get("formattedTime")
                if not dt:
                    continue
                row = by_date.setdefault(dt, {"date": dt, "isPartial": bool(pt.get("isPartial", False))})
                row[kw] = pt.get("value", 0)
                if pt.get("isPartial"):
                    row["isPartial"] = True

        ordered_rows = [by_date[k] for k in sorted(by_date.keys())]
        df = _pd.DataFrame(ordered_rows)
        if df.empty:
            return df
        df["date"] = _pd.to_datetime(df["date"])
        df = df.set_index("date")
        cols = [kw for kw in self.kw_list if kw in df.columns] + [
            c for c in df.columns if c not in self.kw_list and c != "isPartial"
        ]
        if "isPartial" in df.columns:
            cols.append("isPartial")
        return df[cols].fillna(0)

    def interest_by_region(
        self,
        resolution: str = "REGION",
        inc_low_vol: bool = True,
        inc_geo_code: bool = False,
    ) -> Any:
        res_upper = (resolution or "REGION").upper()
        items = self._call(
            {
                "mode": "keyword",
                "searchTerms": self.kw_list,
                "geo": self.geo,
                "timeRange": self.timeframe,
                "category": self.cat,
                "property": self.gprop,
                "regionResolution": res_upper,
                "includeCities": res_upper == "CITY",
            }
        )
        self.raw_items = items
        if not self.as_dataframe or _pd is None:
            return {it["keyword"]: it.get("interestByRegion", []) for it in items}
        if not items:
            return _pd.DataFrame()

        by_geo: Dict[str, Dict[str, Any]] = {}
        for it in items:
            kw = it.get("keyword")
            regions = (
                it.get("interestByCity")
                if res_upper == "CITY" and it.get("interestByCity")
                else it.get("interestByRegion") or []
            )
            for rg in regions:
                val = rg.get("value", 0) or 0
                if not inc_low_vol and val <= 0:
                    continue
                gname = rg.get("geoName") or rg.get("geoCode") or "Unknown"
                row = by_geo.setdefault(gname, {"geoName": gname})
                if inc_geo_code and rg.get("geoCode"):
                    row["geoCode"] = rg["geoCode"]
                coords = rg.get("coordinates") or {}
                lat = rg.get("lat") if rg.get("lat") is not None else coords.get("lat")
                lng = rg.get("lng") if rg.get("lng") is not None else coords.get("lng")
                if lat is not None and lng is not None:
                    row["lat"] = lat
                    row["lng"] = lng
                row[kw] = val

        df = _pd.DataFrame(list(by_geo.values()))
        if df.empty:
            return df
        return df.set_index("geoName").fillna(0)

    def related_queries(self) -> Dict[str, Dict[str, Any]]:
        items = self.raw_items
        if not items or items[0].get("recordType") == "compare":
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
            self.raw_items = items

        out: Dict[str, Dict[str, Any]] = {}
        for it in items:
            top = it.get("relatedQueriesTop") or []
            rising = it.get("relatedQueriesRising") or []
            if self.as_dataframe and _pd is not None:
                out[it["keyword"]] = {
                    "top": _pd.DataFrame(top) if top else None,
                    "rising": _pd.DataFrame(rising) if rising else None,
                }
            else:
                out[it["keyword"]] = {"top": top, "rising": rising}
        return out

    def related_topics(self) -> Dict[str, Dict[str, Any]]:
        """Drop-in replacement for `pytrends.related_topics()` returning top & rising topic DataFrames."""
        items = self.raw_items
        if not items or items[0].get("recordType") == "compare":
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
            self.raw_items = items

        out: Dict[str, Dict[str, Any]] = {}
        for it in items:
            top = it.get("relatedTopicsTop") or []
            rising = it.get("relatedTopicsRising") or []
            if self.as_dataframe and _pd is not None:
                out[it["keyword"]] = {
                    "top": _pd.DataFrame(top) if top else None,
                    "rising": _pd.DataFrame(rising) if rising else None,
                }
            else:
                out[it["keyword"]] = {"top": top, "rising": rising}
        return out

    def trending_searches(
        self,
        pn: str = "united_states",
        hours: int = 24,
        max_trends: int = 50,
        only_new: bool = False,
    ) -> Any:
        iso_map = {
            "united_states": "US",
            "united_kingdom": "GB",
            "germany": "DE",
            "france": "FR",
            "canada": "CA",
            "australia": "AU",
            "japan": "JP",
            "india": "IN",
            "brazil": "BR",
        }
        geo = iso_map.get(pn.lower(), pn.upper())
        items = self._call(
            {
                "mode": "trending",
                "geo": geo,
                "trendingHours": str(hours),
                "maxTrends": max_trends,
                "onlyNewTrends": only_new,
            }
        )
        self.raw_items = items
        if not self.as_dataframe or _pd is None:
            return items
        if not items:
            return _pd.DataFrame()
        rows = [
            {
                0: it.get("query"),
                "query": it.get("query"),
                "searchVolume": it.get("searchVolume"),
                "searchVolumeFormatted": it.get("searchVolumeFormatted") or it.get("searchVolumeText"),
                "searchVolumeText": it.get("searchVolumeFormatted") or it.get("searchVolumeText"),
                "surgePercent": it.get("surgePercent"),
                "surgeFormatted": it.get("surgeFormatted"),
                "relatedQueries": it.get("relatedQueries") or [],
                "newsUrl": (it.get("newsArticles") or [{}])[0].get("url") if it.get("newsArticles") else None,
            }
            for it in items
        ]
        return _pd.DataFrame(rows)

    def realtime_trending_searches(
        self,
        pn: str = "US",
        count: int = 50,
        hours: int = 4,
    ) -> Any:
        """Drop-in replacement for broken `pytrends.realtime_trending_searches()` (4h live surges)."""
        return self.trending_searches(pn=pn, hours=hours, max_trends=count)

    def today_searches(self, pn: str = "US", max_trends: int = 50) -> Any:
        """Drop-in replacement for `pytrends.today_searches()` (past 24h surging topics)."""
        return self.trending_searches(pn=pn, hours=24, max_trends=max_trends)


TrendReq = AdPulseTrendReq
__all__ = ["TrendReq", "AdPulseTrendReq", "__version__"]
