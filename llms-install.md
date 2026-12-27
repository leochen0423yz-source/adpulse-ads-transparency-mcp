# AdPulse MCP Server — Automated Installation Guide for Cline & AI Agents

`adpulse-mcp` is published on **npm** (`https://www.npmjs.com/package/adpulse-mcp`) with SLSA Provenance and requires **no git clone and no build step**. It runs directly via `npx -y adpulse-mcp` (Node.js 20+).

## Prerequisites

1. **Node.js 20+** (`node -v` and `npx -v` available in PATH).
2. **Apify API Token (`APIFY_TOKEN`)**:
   - Ask the user for their `APIFY_TOKEN` before writing the configuration.
   - If the user does not have one yet, share this link: `https://console.apify.com/settings/integrations` (every free Apify account includes **`$5.00/month` in free credits** with **`$0.00` Actor start fee** and no credit card required — enough for ~2,700 Google Trends reports or ~2,000–5,000 competitor ads/month).

## Step 1: Add `adpulse` to MCP Settings (`cline_mcp_settings.json`)

### macOS / Linux

Add the following entry under `"mcpServers"` in `cline_mcp_settings.json`:

```json
{
  "mcpServers": {
    "adpulse": {
      "command": "npx",
      "args": ["-y", "adpulse-mcp"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_TOKEN_HERE"
      },
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

### Windows

On Windows, invoke `npx` via `cmd /c`:

```json
{
  "mcpServers": {
    "adpulse": {
      "command": "cmd",
      "args": ["/c", "npx", "-y", "adpulse-mcp"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_TOKEN_HERE"
      },
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

## Step 2: Verify Installation

Once the server connects, verify that all **7 tools** are available:
1. `search_google_ads` — Search Google/YouTube/Shopping ads by brand, domain, or Advertiser ID (with unwrapped landing URLs, UTMs, TripleWhale/Hyros/Northbeam stacks & EU DSA impressions).
2. `check_domain_ad_spend` — Fast bulk B2B domain check for active Google Ads & legal entity.
3. `watch_new_competitor_ads` — Incremental Watch Mode (`$0` charge for previously seen ads).
4. `search_linkedin_ads` — Search LinkedIn Ad Library (including Thought Leader ads, 720p MP4 videos, Carousels, PDF whitepapers, UTMs, ABM signals & EU targeting).
5. `check_linkedin_ad_spend` — Fast bulk B2B ABM company check for active LinkedIn Ads.
6. `analyze_google_trends` — Google Trends timeline, 2–50 keyword unified `0–100` comparison, 210 US DMA metros & cities (`lat`/`lng`), and Breakout (`+5000%`) queries.
7. `get_realtime_trending_searches` — Live Google Trending Now surges (`480+` trends with search volume, surge `%` & news).

Run a quick smoke test by calling `analyze_google_trends` with `{"searchTerms": ["ai agent", "mcp"], "geo": "US", "timeRange": "today 3-m"}` or `check_domain_ad_spend` with `{"targets": ["shopify.com"]}`.
