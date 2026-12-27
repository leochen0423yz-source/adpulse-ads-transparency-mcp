# Ready-to-Import n8n Workflow Templates (Google Ads, LinkedIn Ads & Google Trends)

Automate competitor ad monitoring, B2B ABM lead qualification, and breakout trend discovery in **n8n** with zero headless browsers and `$0` Watch Mode deduplication.

## Option A: Native n8n Community Node (Recommended)

Install **`n8n-nodes-adpulse`** directly inside self-hosted n8n (**usable as an AI Agent Tool**):
1. Open **Settings -> Community Nodes -> Install**
2. Enter `n8n-nodes-adpulse` ([npm](https://www.npmjs.com/package/n8n-nodes-adpulse)) and click **Install**
3. Add your free Apify API token (`$5.00/mo` free credit at [`console.apify.com/settings/integrations`](https://console.apify.com/settings/integrations)) under **AdPulse Apify API** credentials.

## Option B: 6 Ready-to-Import HTTP JSON Templates (Works on n8n Cloud & Self-Hosted)

Every template uses standard `HTTP Request` + `Code` + `Slack` / `Google Sheets` nodes with built-in canvas setup sticky notes:

| # | Template File | What It Automates | Key AdPulse Mode |
| :---: | :--- | :--- | :--- |
| 1 | [`01-daily-competitor-google-ads-slack-alert.json`](./01-daily-competitor-google-ads-slack-alert.json) | Daily new Google Search, Shopping & YouTube competitor ads -> Slack | `onlyNewAds: true` (`$0` dedup) |
| 2 | [`02-bulk-b2b-google-ads-lead-qualifier-sheets.json`](./02-bulk-b2b-google-ads-lead-qualifier-sheets.json) | Enrich prospect domains in Google Sheets with active Google Ads status & legal entity | `resultType: "advertisers"` |
| 3 | [`03-ai-competitor-ad-creative-brief-agent.json`](./03-ai-competitor-ad-creative-brief-agent.json) | Weekly LLM creative teardown of competitor evergreen ads (60+ days active) | `minActiveDays: 60`, `compact: true` |
| 4 | [`04-cross-platform-google-linkedin-competitor-monitor.json`](./04-cross-platform-google-linkedin-competitor-monitor.json) | Daily cross-channel Google + LinkedIn (incl. Thought Leader & MP4 videos) -> Slack & Sheets | Dual-channel Watch Mode |
| 5 | [`05-b2b-abm-google-linkedin-ad-spend-enricher.json`](./05-b2b-abm-google-linkedin-ad-spend-enricher.json) | Score B2B accounts (`TIER_1_DUAL_SPENDER` / `TIER_2` / `TIER_3`) across Google + LinkedIn -> Slack & Sheets | Dual `resultType: "advertisers"` |
| 6 | [`06-breakout-google-trends-to-competitor-ads-slack.json`](./06-breakout-google-trends-to-competitor-ads-slack.json) | Detect surging Google Trending Now topics -> cross-check active Google Ads bidders (`BLUE_OCEAN_NO_ADS` vs `CROWDED_PAID_SERP`) -> Slack & Sheets | Trends Watch Mode + GAds `advertisers` |

### 2-Minute Credential Setup (HTTP Templates)
1. Grab a free Apify API token (`$5/month` free usage, `$0` start fee): [https://console.apify.com/settings/integrations](https://console.apify.com/settings/integrations)
2. In n8n, create one **HTTP Header Auth** credential:
   - **Name**: `Authorization`
   - **Value**: `Bearer YOUR_APIFY_TOKEN`
3. Attach that credential to the Apify HTTP Request node(s), connect Slack / Google Sheets, and click **Execute Workflow**.
