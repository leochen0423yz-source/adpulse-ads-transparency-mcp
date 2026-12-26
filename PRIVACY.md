# Privacy Policy — AdPulse Browser Extension & Developer Tools

*Last Updated: December 26, 2026*

This Privacy Policy applies to the **AdPulse — LinkedIn & Google Ads Exporter** Chrome Extension and the open-source **AdPulse** developer tools (`adpulse-mcp`, `n8n-nodes-adpulse`, and `pytrends-adpulse`).

## 1. Core Privacy Principle: Local-First & On-Demand Only

AdPulse does **not** run background tracking scripts, does **not** monitor your browsing history, and does **not** operate proprietary analytics or telemetry servers.

The Chrome Extension activates **strictly when you click the AdPulse toolbar icon** (`activeTab` permission).

## 2. How Permissions & Data Are Used

1. **`activeTab` & `scripting` (On-Demand Page Export)**:
   - When you click the AdPulse toolbar icon while viewing a public **LinkedIn Ad Library** (`linkedin.com/ad-library`) or **Google Ads Transparency Center** (`adstransparency.google.com`) page, the extension parses publicly disclosed ad card metadata visible on that page (such as advertiser names, ad copy, public preview media URLs, and landing page URLs) solely inside your browser so you can download a CSV or copy JSON locally to your device.
   - When you click the AdPulse toolbar icon on another website, the extension reads only the active tab's root hostname locally to pre-fill shortcut links to public Google Ads Transparency and LinkedIn Ad Library search pages.
   - None of this locally parsed page data is transmitted to AdPulse servers.

2. **`storage` (Local API Token Persistence)**:
   - If you optionally choose to use the **Cloud Bulk & Trends** tab, you may enter your personal **Apify API Token**.
   - That token is stored **exclusively on your own device** inside `chrome.storage.local` so you do not need to re-type it.
   - When—and only when—you explicitly click **"Run Cloud Deep Scan"**, your browser sends the search query and your Apify API Token directly over HTTPS to Apify's official API endpoints (`*.apify.actor` / `api.apify.com`) under [Apify's Privacy Policy](https://apify.com/privacy-policy).

## 3. Data Sharing, Sale & Retention

- We do **not** collect, store, sell, rent, or share personal information, browsing history, cookies, passwords, or authentication credentials.
- You can clear your locally stored Apify API Token at any time by clearing the token field in the extension popup or uninstalling the extension.

## 4. Contact

For questions regarding this Privacy Policy or open-source security disclosures, open an issue at [https://github.com/leochen0423yz-source/adpulse-ads-transparency-mcp/issues](https://github.com/leochen0423yz-source/adpulse-ads-transparency-mcp/issues) or email `leochen0423yz@gmail.com`.
