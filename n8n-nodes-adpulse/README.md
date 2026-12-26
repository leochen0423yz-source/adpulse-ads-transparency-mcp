# n8n-nodes-adpulse

Official **n8n Community Node & AI Agent Tool** (`usableAsTool: true`) for **[AdPulse](https://apify.com/adpulse)** — extract competitor ads and live search demand from **Google Ads Transparency Center**, **LinkedIn Ad Library**, and **Google Trends & Trending Now** over **sub-second pure-HTTP Standby APIs** (zero headless browser, zero login, Watch Mode `$0` dedup).

## Install in n8n (10 Seconds)

1. Open your n8n instance -> **Settings** -> **Community Nodes** -> **Install**.
2. Enter **`n8n-nodes-adpulse`** and click **Install**.
3. Create an **AdPulse (Apify API)** credential using your free Apify API token (`$5/month` free platform credit included at `https://console.apify.com/settings/integrations`).

## 3 Resources & 7 Operations Built-In (Also Usable Directly as an n8n AI Agent Tool!)

1. **Google Ads Transparency** ([Actor Page](https://apify.com/adpulse/google-ads-transparency-fast-scraper))
   - **Search Competitor Ads**: Search by brand name (`Nike`), domain (`shopify.com`), Advertiser ID (`AR...`), or URL. Extracts copy, unlisted YouTube video titles, unwrapped landing URLs, UTMs, tracking stacks (HubSpot/TripleWhale), active days, EU DSA reach, and **Watch Mode (`$0` dedup)**.
   - **Check Domain Ad Spend (B2B Lead Check)**: Bulk-qualify domains in 1 fast call (`hasActiveGoogleAds`, legal entity, country, estimated ad count).
2. **LinkedIn Ad Library** ([Actor Page](https://apify.com/adpulse/linkedin-ad-library-fast-scraper))
   - **Search B2B LinkedIn Ads**: Company names, numeric Company IDs (`68529`), or keywords. Extracts **Thought Leader executive ads**, **Carousel per-card breakdowns**, **PDF whitepaper metadata**, direct MP4 video URLs, unwrapped landing UTMs, `paidBy` legal entity, EU impressions & 6-dimension targeting matrix.
   - **Check Company LinkedIn Ad Spend (ABM)**: Fast B2B ABM lead qualification (`hasActiveLinkedInAds`, `totalMatchingAds`).
3. **Google Trends & Trending Now** ([Actor Page](https://apify.com/adpulse/google-trends-fast-scraper))
   - **Analyze Keyword Demand & Breakouts**: Search timeline, State / **210 US Metro (`DMA`)** / **City (with lat/lng)** breakdowns, and **Breakout (`+5000%`)** rising queries.
   - **Compare 2–50 Brands (Unified 0–100 Scale)**: Breaks Google's 5-term comparison cap using mathematical anchor normalization.
   - **Get Real-Time Trending Now (480+ Surges)**: Up to 480+ live surging searches per country with search volume (`200K+`), surge `%` (`+1,000%`), RSS news, and **Watch Mode (`$0` dedup)**.

## License

MIT
