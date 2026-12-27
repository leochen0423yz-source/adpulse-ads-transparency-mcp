---
name: adpulse-ad-and-trends-intelligence
description: Research competitor Google/YouTube Ads, LinkedIn B2B & Thought Leader Ads, unwrapped landing-page UTMs/attribution stacks, and Google Trends (2-50 term comparisons, 210 US DMA metros, Breakout queries, and 480+ real-time Trending Now surges) via pure-HTTP MCP, Python pytrends_adpulse, or sub-second REST endpoints.
---

# AdPulse — Cross-Channel Ad & Google Trends Intelligence

## Description

Gives AI coding and marketing agents live, structured access to **Google Ads Transparency Center** (`adstransparency.google.com`), **LinkedIn Ad Library** (`linkedin.com/ad-library`), and **Google Trends & Trending Now** (`trends.google.com`) without fragile headless browsers, logins, or `pytrends` HTTP 429 blocks.

Use this skill whenever the user asks to:
- Spy on competitor **Google Search, Shopping, Display, or YouTube ads**, landing pages, UTMs, or attribution stacks (`TripleWhale`, `Hyros`, `Northbeam`, `Voluum`, `RedTrack`, `ClickFunnels`).
- Audit B2B competitor **LinkedIn ads**, executive **Thought Leader ads**, **720p MP4 video ads**, **Carousel cards**, **PDF whitepaper lead magnets**, or bulk ABM ad-spend signals (`HubSpot`, `Marketo`, `Pardot`, `6sense`, `Demandbase`, `Dreamdata`, `HockeyStack`).
- Analyze **Google Trends** search demand, compare **2–50 keywords** on a single unified `0–100` scale, drill into **210 US Metro (`DMA`) & City coordinates**, detect **Breakout (`+5000%`)** queries, or replace broken Python `pytrends` (`TrendReq`) pipelines.

## Instructions

1. **Choose the lightest execution interface available**:
   - **MCP Tooling (preferred inside Claude Code, Cursor, Cline, Codex, Windsurf)**: Configure or call `npx -y adpulse-mcp` (requires `APIFY_TOKEN`; free Apify tier includes `$5.00/month` credit with `$0.00` start fee at `https://console.apify.com/settings/integrations`).
   - **Python / Data Science / `pandas` scripts**: Install `pip install "git+https://github.com/leochen0423yz-source/adpulse-ads-transparency-mcp.git"` and import `from pytrends_adpulse import TrendReq`.
   - **Direct `<1s` Standby HTTP (`curl` / webhooks / n8n)**: Call the warm Actor Standby endpoints directly (`adpulse--google-ads-transparency-fast-scraper.apify.actor`, `adpulse--linkedin-ad-library-fast-scraper.apify.actor`, `adpulse--google-trends-fast-scraper.apify.actor`).
2. **Keep LLM context lean**: Pass `"compact": true` when fetching >10 ads into an LLM context window (reduces JSON payload size by ~80–85% while keeping copy, landing URLs, UTMs, media URLs, and reach).
3. **Use numeric `companyIds` for exact LinkedIn brands**: When auditing a company whose name appears in partner/agency names (e.g., `"HubSpot"`), pass its numeric LinkedIn Company ID (`companyIds: ["68529"]` or `https://www.linkedin.com/company/68529`) to eliminate agency noise.
4. **Use Watch Mode for recurring monitors**: Set `onlyNewAds: true` (Google/LinkedIn) or `onlyNewTrends: true` (Trending Now) on scheduled runs so previously seen items are skipped at `$0.00`.

## Context

- MCP Server source & tool schemas: `src/index.js`, `server.json`, `llms-install.md`
- Python `pytrends` drop-in client: `python/pytrends_adpulse.py`, `pyproject.toml`
- Interactive Colab notebook: `notebooks/AdPulse_Google_Trends_and_Competitor_Ads_Colab.ipynb`
- Ready-to-import n8n workflows & native node: `n8n/*.json`, `n8n-nodes-adpulse/`

## Examples

### Example 1: Replace a Broken `pytrends` Script (Break the 5-Keyword Limit, Zero HTTP 429)

**Before (breaks with `TooManyRequestsError: HTTP 429` and caps at 5 keywords):**
```python
from pytrends.request import TrendReq
pytrends = TrendReq(hl="en-US", tz=360)
pytrends.build_payload(["shopify", "wix", "squarespace", "woocommerce", "webflow"], timeframe="today 12-m", geo="US")
df = pytrends.interest_over_time()
```

**After (unified `0–100` `pandas.DataFrame` across 7+ brands + 210 US DMA metros):**
```python
from pytrends_adpulse import TrendReq

pytrends = TrendReq(apify_token="YOUR_APIFY_TOKEN")
pytrends.build_payload(
    ["shopify", "wix", "squarespace", "woocommerce", "webflow", "bigcommerce", "magento"],
    timeframe="today 12-m",
    geo="US",
)
df_timeline = pytrends.interest_over_time()
df_metros = pytrends.interest_by_region(resolution="DMA")
```

### Example 2: Audit a Competitor's Official LinkedIn Thought Leader & Video Ads (`<1s` Standby HTTP)

**Input:**
```bash
curl -H "Authorization: Bearer $APIFY_TOKEN" \
  "https://adpulse--linkedin-ad-library-fast-scraper.apify.actor/ads?companyIds=68529&countries=US&maxAds=5&compact=true"
```

**Output highlights:** Returns structured `items[]` with `isThoughtLeaderAd`, `thoughtLeaderName`, `thoughtLeaderProfileUrl`, `format` (`VIDEO` / `CAROUSEL` / `DOCUMENT`), direct 720p `videoUrl`, `documentMetadata`, unwrapped `cleanLandingUrl`, `utmCampaign`, and `trackingStackSignals`.

### Example 3: Cross-Channel B2B Ad-Spend Enrichment + Google Ads Funnel Spy

**Input:**
```bash
# Check active Google Ads + legal entity across prospect domains
curl -H "Authorization: Bearer $APIFY_TOKEN" \
  "https://adpulse--google-ads-transparency-fast-scraper.apify.actor/advertisers?targets=linear.app,notion.so,figma.com"

# Pull unwrapped landing pages, UTMs & attribution stack for an e-commerce competitor
curl -H "Authorization: Bearer $APIFY_TOKEN" \
  "https://adpulse--google-ads-transparency-fast-scraper.apify.actor/ads?target=allbirds.com&region=US&maxAds=10&compact=true"
```
