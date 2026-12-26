# AdPulse — Google Ads, LinkedIn Ads & Google Trends MCP Server + 6 n8n Templates

[![leochen0423yz-source/adpulse-ads-transparency-mcp MCP server](https://glama.ai/mcp/servers/leochen0423yz-source/adpulse-ads-transparency-mcp/badges/score.svg)](https://glama.ai/mcp/servers/leochen0423yz-source/adpulse-ads-transparency-mcp)

Lightweight, pure-HTTP **7-Tool Marketing & Ad Intelligence MCP Server** (`@modelcontextprotocol/sdk`), **6 ready-to-import n8n workflow templates**, and **30 1-click Apify templates** for **Claude Desktop, Cursor, Windsurf, n8n, Make, and LangChain**.

## Try & Inspect on Glama

Browse all 7 tools, check our automated security/quality score, or test the server online before installing via the [Glama MCP Server listing](https://glama.ai/mcp/servers/leochen0423yz-source/adpulse-ads-transparency-mcp) and [MCP Inspector](https://glama.ai/mcp/inspector).

- **Apify Pure-HTTP Actor Suite (256 MB RAM, No Browser, No Login)**:
  - **Google Ads**: [`adpulse/google-ads-transparency-fast-scraper`](https://apify.com/adpulse/google-ads-transparency-fast-scraper)
  - **LinkedIn Ads**: [`adpulse/linkedin-ad-library-fast-scraper`](https://apify.com/adpulse/linkedin-ad-library-fast-scraper)
  - **Google Trends & Trending Now**: [`adpulse/google-trends-fast-scraper`](https://apify.com/adpulse/google-trends-fast-scraper)
- **Hosted Apify MCP Endpoint (All 3 Actors)**:
  `https://mcp.apify.com/?actors=adpulse/google-ads-transparency-fast-scraper,adpulse/linkedin-ad-library-fast-scraper,adpulse/google-trends-fast-scraper`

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

## Quick Start (Claude Desktop / Cursor)

```bash
git clone https://github.com/leochen0423yz-source/adpulse-ads-transparency-mcp.git
cd adpulse-ads-transparency-mcp
npm install
```

Add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "adpulse-ads-trends": {
      "command": "node",
      "args": ["/absolute/path/to/adpulse-ads-transparency-mcp/src/index.js"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

## 6 Ready-to-Import n8n Workflow Templates

Located in [`./n8n/`](./n8n/) (every template includes built-in canvas setup sticky notes):
1. **Daily Competitor New Google Ads → Slack Alert** (`n8n/01-daily-competitor-google-ads-slack-alert.json`) — Watch Mode (`onlyNewAds: true`, `$0` dedup).
2. **Bulk B2B Google Ads Lead Qualifier → Google Sheets** (`n8n/02-bulk-b2b-google-ads-lead-qualifier-sheets.json`).
3. **Weekly AI Competitor Creative Strategy Brief** (`n8n/03-ai-competitor-ad-creative-brief-agent.json`).
4. **Cross-Platform Competitor Watch (Google + LinkedIn → Slack)** (`n8n/04-cross-platform-google-linkedin-competitor-monitor.json`).
5. **Dual-Channel B2B ABM Ad-Spend Enricher (Google + LinkedIn)** (`n8n/05-b2b-abm-google-linkedin-ad-spend-enricher.json`).
6. **Breakout Google Trends → Competitor Google Ads Spy → Slack** (`n8n/06-breakout-google-trends-to-competitor-ads-slack.json`).

## 1-Click Apify Example Templates (30 Live Presets)

- **Google Ads Transparency (10 presets)**: [Browse all 10 templates](https://apify.com/adpulse/google-ads-transparency-fast-scraper)
- **LinkedIn Ad Library (10 presets)**: [Browse all 10 templates](https://apify.com/adpulse/linkedin-ad-library-fast-scraper)
- **Google Trends & Trending Now (10 presets)**: [Browse all 10 templates](https://apify.com/adpulse/google-trends-fast-scraper)

*Disclaimer: Independent third-party tools reading publicly available Google Ads Transparency, LinkedIn Ad Library, and Google Trends data. Not affiliated with Google LLC or LinkedIn Corporation.*
