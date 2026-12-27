# AdPulse — Google Ads, LinkedIn Ads & Google Trends MCP Server + 6 n8n Templates

[![leochen0423yz-source/adpulse-ads-transparency-mcp MCP server](https://glama.ai/mcp/servers/leochen0423yz-source/adpulse-ads-transparency-mcp/badges/score.svg)](https://glama.ai/mcp/servers/leochen0423yz-source/adpulse-ads-transparency-mcp) [![AdPulse Remote MCP Connector](https://glama.ai/mcp/connectors/io.github.leochen0423yz-source/adpulse-mcp/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.leochen0423yz-source/adpulse-mcp) [![npm adpulse-mcp](https://img.shields.io/npm/v/adpulse-mcp?label=npm%20adpulse-mcp&color=cb3837)](https://www.npmjs.com/package/adpulse-mcp) [![npm n8n-nodes-adpulse](https://img.shields.io/npm/v/n8n-nodes-adpulse?label=n8n%20community%20node&color=ea4b71)](https://www.npmjs.com/package/n8n-nodes-adpulse) [![PyPI pytrends-adpulse](https://img.shields.io/pypi/v/pytrends-adpulse?label=PyPI%20pytrends-adpulse&color=3775a9)](https://pypi.org/project/pytrends-adpulse/) [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/leochen0423yz-source/adpulse-ads-transparency-mcp/blob/main/notebooks/AdPulse_Google_Trends_and_Competitor_Ads_Colab.ipynb)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-leochen0423yz-source-adpulse-ads-transparency-mcp-6ac5aee3/badge.svg)](https://www.tensorblock.co/mcp/servers/github-leochen0423yz-source-adpulse-ads-transparency-mcp-6ac5aee3) [![Watch 105s Live n8n & AI Agent Demo on YouTube](https://img.shields.io/badge/YouTube-Watch%20Live%20Demo%20(1m45s)-red?logo=youtube)](https://youtu.be/or9fQouM_xc)


Lightweight, pure-HTTP **7-Tool Marketing & Ad Intelligence MCP Server** ([`adpulse-mcp` on npm](https://www.npmjs.com/package/adpulse-mcp)), **Official n8n Community Node** ([`n8n-nodes-adpulse` on npm](https://www.npmjs.com/package/n8n-nodes-adpulse)), **Drop-In Python `pytrends` Replacement** ([`pytrends-adpulse` on PyPI](https://pypi.org/project/pytrends-adpulse/), `pandas.DataFrame` compatible), and **6 ready-to-import n8n workflow templates** for **Claude Desktop, Cursor, VS Code Copilot, Windsurf, n8n, Make, and LangChain**.

## Try & Inspect on Glama

Browse all 7 tools, check our automated security/quality score, or test the server online before installing via the [Glama MCP Server listing](https://glama.ai/mcp/servers/leochen0423yz-source/adpulse-ads-transparency-mcp) and [MCP Inspector](https://glama.ai/mcp/inspector).

- **Apify Pure-HTTP Actor Suite (256 MB RAM, No Browser, No Login)**:
  - **Google Ads**: [`adpulse/google-ads-transparency-fast-scraper`](https://apify.com/adpulse/google-ads-transparency-fast-scraper)
  - **LinkedIn Ads**: [`adpulse/linkedin-ad-library-fast-scraper`](https://apify.com/adpulse/linkedin-ad-library-fast-scraper)
  - **Google Trends & Trending Now**: [`adpulse/google-trends-fast-scraper`](https://apify.com/adpulse/google-trends-fast-scraper)
- **Hosted Apify Remote MCP Endpoint (Streamable HTTP, All 3 Actors)**:
  `https://mcp.apify.com/?tools=adpulse/google-ads-transparency-fast-scraper,adpulse/linkedin-ad-library-fast-scraper,adpulse/google-trends-fast-scraper`
  *(Glama Remote Connector: [io.github.leochen0423yz-source/adpulse-mcp](https://glama.ai/mcp/connectors/io.github.leochen0423yz-source/adpulse-mcp))*

## 7 MCP Tools Included

| Tool | Channel | Purpose |
| :--- | :---: | :--- |
| `search_google_ads` | Google / YouTube | Search Search/Display/Shopping/YouTube ads by brand, domain, Advertiser ID, or URL with unwrapped landing URLs, UTMs, unlisted YouTube titles & EU DSA reach. |
| `check_domain_ad_spend` | Google | Bulk B2B lead enrichment (`resultType: "advertisers"`): active Google Ads status, legal entity, country & estimated volume. |
| `watch_new_competitor_ads` | Google | Watch Mode (`onlyNewAds: true`): returns only brand-new creatives (`$0` charge for seen ads). |
| `search_linkedin_ads` | LinkedIn | Search B2B LinkedIn Ad Library by company name, keyword, or URL with full untruncated copy, MP4 videos, UTMs, paid-by entity, EU impressions & full targeting matrix. |
| `check_linkedin_ad_spend` | LinkedIn | Fast B2B ABM lead check: checks whether companies run active LinkedIn Ads and total matching ad count. |
| `analyze_google_trends` | Google Trends | Search demand timeline, regional breakdown, Breakout (`+5000%`) rising queries, momentum slope, or anchor-normalized 2–50 keyword comparisons on one unified `0–100` scale. |
| `get_realtime_trending_searches` | Google Trends | Up to 480+ live Google Trending Now surges with search volume (`200K+`), surge `%` (`+1,000%`), breakdown queries, RSS news & Watch Mode (`onlyNewTrends: true`, `$0` dedup). |

## Quick Start — 1-Line `npx` (Claude Desktop / Cursor / Cline / Windsurf)

> **Free Tier Friendly (`$0.00` Start Fee):** Every free Apify account includes **`$5.00/month` in free platform credits** (no credit card required at [`console.apify.com/settings/integrations`](https://console.apify.com/settings/integrations)) — enough for **~5,550 Google Trends reports** (`$0.90/1k`) or **~4,100–5,000 competitor ads/month** at `$0`.
> - **VS Code Cline 1-Click Install Guide**: [`llms-install.md`](./llms-install.md)
> - **Universal Agent Skill (`SKILL.md` for Claude Code, Codex, Cursor, Gemini CLI)**: `npx skills add leochen0423yz-source/adpulse-ads-transparency-mcp` ([`skills/adpulse-ad-and-trends-intelligence/SKILL.md`](./skills/adpulse-ad-and-trends-intelligence/SKILL.md))

No git clone needed once installed via `npx`:

```json
{
  "mcpServers": {
    "adpulse": {
      "command": "npx",
      "args": ["-y", "adpulse-mcp"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

Or run from source:

```bash
git clone https://github.com/leochen0423yz-source/adpulse-ads-transparency-mcp.git
cd adpulse-ads-transparency-mcp
npm install
```

## Drop-In Python `pytrends` Replacement (Fix `HTTP 429 TooManyRequestsError` in 1 Line)

- **1-Click Interactive Demo & Video**: [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/leochen0423yz-source/adpulse-ads-transparency-mcp/blob/main/notebooks/AdPulse_Google_Trends_and_Competitor_Ads_Colab.ipynb) · [PyPI Package (`pytrends-adpulse`)](https://pypi.org/project/pytrends-adpulse/) · [Watch 69s `pytrends` 429 Fix Walkthrough (YouTube)](https://youtu.be/U7T6jLECwwU)

Is your Python pipeline broken because archived `pytrends` throws `TooManyRequestsError: The request failed: Google returned a response with code 429`? Install [`pytrends-adpulse`](https://pypi.org/project/pytrends-adpulse/) directly from PyPI — returns true **`pandas.DataFrame`s** just like `pytrends`, runs on a `<1s` warm Standby HTTP API (zero browser), breaks Google's 5-term cap up to **50 keywords on one `0–100` scale**, supports **210 US Metro (`DMA`) & City coordinates**, and fetches **480+ live Trending Now surges**:

```bash
pip install pytrends-adpulse
```

```python
from pytrends_adpulse import TrendReq  # Drop-in replacement for: from pytrends.request import TrendReq

pytrends = TrendReq(apify_token="YOUR_APIFY_TOKEN")  # $5/mo free Apify credit covers ~5,550 reports!
pytrends.build_payload(
    ["shopify", "wix", "squarespace", "woocommerce", "webflow", "bigcommerce", "magento"],
    timeframe="today 12-m",
    geo="US",
)
print(pytrends.interest_over_time().head())          # pandas.DataFrame across all 7 brands!
print(pytrends.interest_by_region(resolution="DMA")) # pandas.DataFrame of all 210 US Metro Areas
print(pytrends.trending_searches(pn="US", hours=24)) # Up to 480+ real-time surging searches + volume
```

## Official n8n Community Node (`n8n-nodes-adpulse`) + 6 Workflow Templates

Install the native node in any self-hosted **n8n** instance in 10 seconds (**usable directly as an n8n AI Agent Tool!**):
1. Open **Settings -> Community Nodes -> Install**
2. Enter **`n8n-nodes-adpulse`** ([view on npm](https://www.npmjs.com/package/n8n-nodes-adpulse)) and click **Install**

Or import any of the 6 ready-to-run workflow JSON templates in [`./n8n/`](./n8n/) (every template includes built-in canvas setup sticky notes):
1. **Daily Competitor New Google Ads → Slack Alert** (`n8n/01-daily-competitor-google-ads-slack-alert.json`) — Watch Mode (`onlyNewAds: true`, `$0` dedup).
2. **Bulk B2B Google Ads Lead Qualifier → Google Sheets** (`n8n/02-bulk-b2b-google-ads-lead-qualifier-sheets.json`).
3. **Weekly AI Competitor Creative Strategy Brief** (`n8n/03-ai-competitor-ad-creative-brief-agent.json`).
4. **Cross-Platform Competitor Watch (Google + LinkedIn → Slack)** (`n8n/04-cross-platform-google-linkedin-competitor-monitor.json`).
5. **Dual-Channel B2B ABM Ad-Spend Enricher (Google + LinkedIn)** (`n8n/05-b2b-abm-google-linkedin-ad-spend-enricher.json`).
6. **Breakout Google Trends → Competitor Google Ads Spy → Slack** (`n8n/06-breakout-google-trends-to-competitor-ads-slack.json`).

## 1-Click Apify Example Templates (30 Live Presets)

- **Google Ads Transparency (10 presets)**: [Browse all 10 templates](https://apify.com/adpulse/google-ads-transparency-fast-scraper) (incl. [Competitor Landing Page, UTM & TripleWhale/Hyros Stack Spy](https://apify.com/adpulse/google-ads-transparency-fast-scraper/examples/saas-competitor-landing-page-utm-funnel-spy))
- **LinkedIn Ad Library (10 presets)**: [Browse all 10 templates](https://apify.com/adpulse/linkedin-ad-library-fast-scraper) (incl. [LinkedIn Thought Leader & Sponsored Content Spy](https://apify.com/adpulse/linkedin-ad-library-fast-scraper/examples/linkedin-single-image-sponsored-content-spy) and [Carousel & PDF Lead-Magnet Scraper](https://apify.com/adpulse/linkedin-ad-library-fast-scraper/examples/linkedin-carousel-document-lead-magnet-ads))
- **Google Trends & Trending Now (10 presets)**: [Browse all 10 templates](https://apify.com/adpulse/google-trends-fast-scraper) (incl. [`pytrends` Alternative: 10–50 Brand Unified Comparison (No 429)](https://apify.com/adpulse/google-trends-fast-scraper/examples/google-trends-multi-brand-10-term-comparison) and [US DMA Metro, City & Global Demand](https://apify.com/adpulse/google-trends-fast-scraper/examples/google-trends-multi-country-global-demand))

*Disclaimer: Independent third-party tools reading publicly available Google Ads Transparency, LinkedIn Ad Library, and Google Trends data. Not affiliated with Google LLC or LinkedIn Corporation.*
