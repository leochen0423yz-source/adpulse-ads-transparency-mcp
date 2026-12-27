#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const ACTORS = {
  googleAds: {
    slug: 'adpulse~google-ads-transparency-fast-scraper',
    standbyUrl: 'https://adpulse--google-ads-transparency-fast-scraper.apify.actor/run'
  },
  linkedinAds: {
    slug: 'adpulse~linkedin-ad-library-fast-scraper',
    standbyUrl: 'https://adpulse--linkedin-ad-library-fast-scraper.apify.actor/run'
  },
  googleTrends: {
    slug: 'adpulse~google-trends-fast-scraper',
    standbyUrl: 'https://adpulse--google-trends-fast-scraper.apify.actor/run'
  }
};
const API_BASE = 'https://api.apify.com/v2';

function getApiToken() {
  const token = process.env.APIFY_TOKEN || process.env.APIFY_API_TOKEN;
  if (!token) {
    throw new Error(
      'Missing APIFY_TOKEN environment variable. Get a free token ($5/mo credit included) at https://console.apify.com/settings/integrations and set APIFY_TOKEN.'
    );
  }
  return token;
}

/**
 * Calls the warm <1s Actor Standby HTTP endpoint first, seamlessly falling back to
 * run-sync-get-dataset-items if Standby is scaling or unavailable.
 */
async function runAdPulseActor(input, target = ACTORS.googleAds) {
  const token = getApiToken();
  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  };

  let clientError = null;
  if (target.standbyUrl && process.env.ADPULSE_DISABLE_STANDBY !== '1') {
    try {
      const sbRes = await fetch(target.standbyUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(input),
        signal: AbortSignal.timeout(90_000)
      });
      if (sbRes.ok) {
        const body = await sbRes.json();
        if (body && Array.isArray(body.items)) {
          return body.items;
        }
      } else if (sbRes.status >= 400 && sbRes.status < 500 && sbRes.status !== 408 && sbRes.status !== 429) {
        const errText = await sbRes.text().catch(() => '');
        clientError = new Error(`AdPulse Standby HTTP ${sbRes.status}: ${errText.slice(0, 400)}`);
      }
    } catch {
      // Network/timeout error -> fallback cleanly to standard Apify sync run API
    }
  }
  if (clientError) throw clientError;

  const url = `${API_BASE}/acts/${target.slug}/run-sync-get-dataset-items?memory=256&timeout=120`;
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(input)
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Apify API HTTP ${res.status}: ${errText.slice(0, 400)}`);
  }

  return res.json();
}

const server = new McpServer({
  name: 'adpulse-mcp',
  version: '1.1.3'
});

server.tool(
  'search_google_ads',
  'Search active Google Search, Display/Shopping, and YouTube ads for any brand name, domain, Advertiser ID, or Google Ads Transparency Center URL. Extracts unwrapped landing URLs, UTMs, tracking stack signals, unlisted YouTube video titles, active longevity days, and EU DSA reach.',
  {
    targets: z
      .array(z.string().min(1))
      .min(1)
      .describe('Brand names (e.g. "Nike"), domains ("allbirds.com"), Advertiser IDs ("AR..."), or Transparency URLs.'),
    region: z
      .string()
      .default('US')
      .describe('ISO 2-letter country code (US, GB, DE, FR, CA, AU, etc.) or "ANY" for worldwide.'),
    format: z
      .enum(['ALL', 'TEXT', 'IMAGE', 'VIDEO'])
      .default('ALL')
      .describe('Creative format filter (TEXT=Search, IMAGE=Display/Shopping, VIDEO=YouTube).'),
    minActiveDays: z
      .number()
      .int()
      .min(0)
      .max(3650)
      .default(0)
      .describe('Set to 30 or 60 to return only proven evergreen winning ads running at least N days.'),
    maxAdsPerTarget: z
      .number()
      .int()
      .min(1)
      .max(200)
      .default(15)
      .describe('Maximum creatives to extract per target (default 15).'),
    compact: z
      .boolean()
      .default(true)
      .describe('Return token-efficient compact JSON (~85% fewer LLM tokens; recommended true for AI agents).')
  },
  async ({ targets, region, format, minActiveDays, maxAdsPerTarget, compact }) => {
    const items = await runAdPulseActor(
      {
        targets,
        region,
        format,
        minActiveDays,
        maxAdsPerTarget,
        compact,
        includeDetails: true,
        includeAdText: true
      },
      ACTORS.googleAds
    );
    return {
      content: [{ type: 'text', text: JSON.stringify({ count: items.length, items }, null, 2) }]
    };
  }
);

server.tool(
  'check_domain_ad_spend',
  'Fast B2B lead enrichment: check in bulk whether prospect domains or brands actively run Google Ads, returning hasActiveGoogleAds, verified legal entity name, country, verification badge, and estimated active ad volume.',
  {
    targets: z
      .array(z.string().min(1))
      .min(1)
      .describe('List of domains (e.g. ["allbirds.com", "shopify.com", "hubspot.com"]) or company names.'),
    region: z.string().default('US').describe('ISO 2-letter country code or "ANY".')
  },
  async ({ targets, region }) => {
    const items = await runAdPulseActor({ targets, resultType: 'advertisers', region }, ACTORS.googleAds);
    return {
      content: [{ type: 'text', text: JSON.stringify({ count: items.length, advertisers: items }, null, 2) }]
    };
  }
);

server.tool(
  'watch_new_competitor_ads',
  'Incremental competitor monitoring (Watch Mode): remembers previously seen creative IDs in a persistent Apify Key-Value Store and returns ONLY brand-new ads launched since the previous check ($0 charge for seen ads).',
  {
    targets: z.array(z.string().min(1)).min(1).describe('Competitor domains or brand names to monitor.'),
    region: z.string().default('US').describe('ISO 2-letter country code or "ANY".'),
    monitorStoreName: z
      .string()
      .default('mcp-competitor-gads-watch')
      .describe('Named Apify Key-Value Store used to persist seen creative IDs across runs.'),
    maxAdsPerTarget: z.number().int().min(1).max(100).default(20)
  },
  async ({ targets, region, monitorStoreName, maxAdsPerTarget }) => {
    const items = await runAdPulseActor(
      {
        targets,
        region,
        onlyNewAds: true,
        monitorStoreName,
        maxAdsPerTarget,
        compact: true,
        includeDetails: true,
        includeAdText: true
      },
      ACTORS.googleAds
    );
    return {
      content: [{ type: 'text', text: JSON.stringify({ newAdsCount: items.length, items }, null, 2) }]
    };
  }
);

server.tool(
  'search_linkedin_ads',
  'Search active B2B LinkedIn Ad Library creatives by company name, numeric LinkedIn Company ID, keyword, or URL (zero login). Extracts Thought Leader executive ads, Carousel cards, PDF whitepaper metadata, direct MP4 videos, unwrapped landing URLs & UTMs, paid-by legal entity, EU impressions, and targeting matrix.',
  {
    accountOwners: z
      .array(z.string().min(1))
      .optional()
      .describe('Company/advertiser names (e.g. ["HubSpot", "Shopify", "Stripe"]).'),
    companyIds: z
      .array(z.string().min(1))
      .optional()
      .describe('Exact numeric LinkedIn Company IDs (e.g. ["68529"] for HubSpot).'),
    keywords: z
      .array(z.string().min(1))
      .optional()
      .describe('Keywords to search across all LinkedIn ads (e.g. ["AI CRM", "SOC 2"]).'),
    countries: z.string().default('ALL').describe('ISO 2-letter country code (US, DE, GB, FR, etc.) or "ALL".'),
    adFormat: z.enum(['ALL', 'SINGLE_IMAGE', 'VIDEO', 'CAROUSEL', 'DOCUMENT', 'TEXT']).default('ALL'),
    minActiveDays: z.number().int().min(0).max(3650).default(0),
    maxAdsPerTarget: z.number().int().min(1).max(100).default(15),
    onlyNewAds: z
      .boolean()
      .default(false)
      .describe('Watch Mode: skip previously seen ad IDs in Apify Key-Value Store at $0 cost.'),
    monitorStoreName: z
      .string()
      .optional()
      .describe('Optional named Apify Key-Value Store to isolate Watch Mode seen IDs per client or workflow.'),
    compact: z.boolean().default(true)
  },
  async ({
    accountOwners,
    companyIds,
    keywords,
    countries,
    adFormat,
    minActiveDays,
    maxAdsPerTarget,
    onlyNewAds,
    monitorStoreName,
    compact
  }) => {
    const items = await runAdPulseActor(
      {
        accountOwners,
        companyIds,
        keywords,
        countries,
        adFormat,
        minActiveDays,
        maxAdsPerTarget,
        onlyNewAds,
        ...(monitorStoreName ? { monitorStoreName } : {}),
        compact,
        includeDetails: true
      },
      ACTORS.linkedinAds
    );
    return {
      content: [{ type: 'text', text: JSON.stringify({ count: items.length, items }, null, 2) }]
    };
  }
);

server.tool(
  'check_linkedin_ad_spend',
  'Fast B2B ABM lead qualification: check in bulk whether target companies actively run LinkedIn Ads, returning hasActiveLinkedInAds, totalMatchingAds, advertiserUrl, and paid-by legal entity.',
  {
    accountOwners: z.array(z.string().min(1)).min(1).describe('Company names to qualify (e.g. ["HubSpot", "Stripe"]).'),
    countries: z.string().default('ALL').describe('ISO 2-letter country code or "ALL".')
  },
  async ({ accountOwners, countries }) => {
    const items = await runAdPulseActor(
      { accountOwners, countries, resultType: 'advertisers', includeDetails: false },
      ACTORS.linkedinAds
    );
    return {
      content: [{ type: 'text', text: JSON.stringify({ count: items.length, advertisers: items }, null, 2) }]
    };
  }
);

server.tool(
  'analyze_google_trends',
  'Analyze Google Trends search demand, Country/State/Metro-DMA/City breakdowns, Breakout (+5000%) rising queries, momentum slope, or anchor-normalized 2-50 keyword comparisons on a unified 0-100 scale (sub-second Standby HTTP engine).',
  {
    searchTerms: z
      .array(z.string().min(1))
      .min(1)
      .max(50)
      .describe('Keywords to analyze or compare (e.g. ["ai agent", "n8n", "shopify"]).'),
    geo: z
      .string()
      .default('US')
      .describe('ISO country or sub-region code (US, GB, DE, US-CA, DE-BE, etc.) or "WORLDWIDE".'),
    timeRange: z
      .string()
      .default('today 12-m')
      .describe('Timeframe: now 1-H, now 4-H, now 1-d, now 7-d, today 1-m, today 3-m, today 12-m, today 5-y, all.'),
    regionResolution: z
      .enum(['AUTO', 'COUNTRY', 'REGION', 'DMA', 'CITY'])
      .default('AUTO')
      .describe('Geographic breakdown granularity (DMA = 210 US Metro Areas, CITY = City level with lat/lng).'),
    includeCities: z
      .boolean()
      .default(false)
      .describe('Also fetch Metro/City breakdown alongside State/Region map.'),
    compareTerms: z
      .boolean()
      .default(false)
      .describe('Set true to run anchor-normalized 2-50 keyword comparison on one unified 0-100 scale.'),
    property: z.enum(['web', 'youtube', 'froogle', 'news', 'images']).default('web'),
    compact: z.boolean().default(true)
  },
  async ({ searchTerms, geo, timeRange, regionResolution, includeCities, compareTerms, property, compact }) => {
    const items = await runAdPulseActor(
      {
        mode: compareTerms && searchTerms.length >= 2 ? 'compare' : 'keyword',
        searchTerms,
        geo,
        timeRange,
        regionResolution,
        includeCities,
        compareTerms,
        property,
        compact
      },
      ACTORS.googleTrends
    );
    return {
      content: [{ type: 'text', text: JSON.stringify({ count: items.length, trends: items }, null, 2) }]
    };
  }
);

server.tool(
  'get_realtime_trending_searches',
  'Fetch real-time Google Trending Now surging searches (up to 480+ live trends) with exact search volume, surge percentage, breakdown queries, and RSS news. Supports Watch Mode (onlyNewTrends: true) for $0 dedup.',
  {
    geo: z.string().default('US').describe('ISO 2-letter country code (US, GB, DE, JP, BR, IN, etc.).'),
    trendingHours: z
      .enum(['4', '24', '48', '168'])
      .default('24')
      .describe('Lookback window in hours: "4", "24", "48", or "168".'),
    minSearchVolume: z.number().int().min(0).default(0).describe('Filter trends with at least N searches (e.g. 50000).'),
    maxTrends: z.number().int().min(1).max(200).default(25),
    onlyNewTrends: z.boolean().default(false).describe('Watch Mode: skip previously seen trends at $0 cost.'),
    monitorStoreName: z
      .string()
      .optional()
      .describe('Optional named Apify Key-Value Store to isolate Watch Mode seen trends per workflow.'),
    compact: z.boolean().default(true)
  },
  async ({ geo, trendingHours, minSearchVolume, maxTrends, onlyNewTrends, monitorStoreName, compact }) => {
    const items = await runAdPulseActor(
      {
        mode: 'trending',
        geo,
        trendingHours: String(trendingHours),
        minSearchVolume,
        maxTrends,
        onlyNewTrends,
        ...(monitorStoreName ? { monitorStoreName } : {}),
        compact
      },
      ACTORS.googleTrends
    );
    return {
      content: [{ type: 'text', text: JSON.stringify({ count: items.length, trending: items }, null, 2) }]
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('[adpulse-mcp] Fatal error:', err);
  process.exit(1);
});
