'use strict';

const { NodeApiError, NodeConnectionTypes, NodeOperationError } = require('n8n-workflow');

const ENDPOINTS = {
  googleAds: {
    standbyUrl: 'https://adpulse--google-ads-transparency-fast-scraper.apify.actor/run',
    syncUrl:
      'https://api.apify.com/v2/acts/adpulse~google-ads-transparency-fast-scraper/run-sync-get-dataset-items?memory=256&timeout=120'
  },
  linkedinAds: {
    standbyUrl: 'https://adpulse--linkedin-ad-library-fast-scraper.apify.actor/run',
    syncUrl:
      'https://api.apify.com/v2/acts/adpulse~linkedin-ad-library-fast-scraper/run-sync-get-dataset-items?memory=256&timeout=120'
  },
  googleTrends: {
    standbyUrl: 'https://adpulse--google-trends-fast-scraper.apify.actor/run',
    syncUrl:
      'https://api.apify.com/v2/acts/adpulse~google-trends-fast-scraper/run-sync-get-dataset-items?memory=256&timeout=120'
  }
};

function splitList(raw) {
  if (Array.isArray(raw)) return raw.map((x) => String(x || '').trim()).filter(Boolean);
  return String(raw || '')
    .split(/[,\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

class AdPulse {
  constructor() {
    this.description = {
      displayName: 'AdPulse Ads & Trends Intelligence',
      name: 'adPulse',
      icon: 'file:adpulse.svg',
      group: ['transform'],
      version: 1,
      subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
      description:
        'Extract Google Ads Transparency, LinkedIn Ad Library, and Google Trends & Trending Now over <1s pure-HTTP Standby APIs (Watch Mode $0 dedup, Breakout keywords, MP4 videos, UTMs & B2B lead checks).',
      defaults: {
        name: 'AdPulse'
      },
      inputs: [NodeConnectionTypes.Main],
      outputs: [NodeConnectionTypes.Main],
      usableAsTool: true,
      credentials: [
        {
          name: 'adPulseApifyApi',
          required: true
        }
      ],
      properties: [
        {
          displayName: 'Resource',
          name: 'resource',
          type: 'options',
          noDataExpression: true,
          options: [
            { name: 'Google Ads Transparency', value: 'googleAds' },
            { name: 'LinkedIn Ad Library', value: 'linkedinAds' },
            { name: 'Google Trends & Trending Now', value: 'googleTrends' }
          ],
          default: 'googleAds'
        },
        {
          displayName: 'Operation',
          name: 'operation',
          type: 'options',
          noDataExpression: true,
          displayOptions: { show: { resource: ['googleAds'] } },
          options: [
            {
              name: 'Search Competitor Ads',
              value: 'searchGoogleAds',
              description: 'Extract Search, YouTube, Shopping & Display ads with unwrapped UTMs, YouTube titles & EU reach',
              action: 'Search competitor ads'
            },
            {
              name: 'Check Domain Ad Spend (B2B Leads)',
              value: 'checkGoogleAdSpend',
              description: 'Bulk-check whether prospect domains actively run Google Ads',
              action: 'Check domain ad spend'
            }
          ],
          default: 'searchGoogleAds'
        },
        {
          displayName: 'Operation',
          name: 'operation',
          type: 'options',
          noDataExpression: true,
          displayOptions: { show: { resource: ['linkedinAds'] } },
          options: [
            {
              name: 'Search B2B LinkedIn Ads',
              value: 'searchLinkedinAds',
              description: 'Extract B2B LinkedIn ads, Thought Leader posts, Carousels, PDFs, MP4 videos, UTMs & targeting',
              action: 'Search company ads'
            },
            {
              name: 'Check Company LinkedIn Ad Spend (ABM)',
              value: 'checkLinkedinAdSpend',
              description: 'Fast B2B ABM qualification: check active LinkedIn Ads & total ad count',
              action: 'Check company ad spend'
            }
          ],
          default: 'searchLinkedinAds'
        },
        {
          displayName: 'Operation',
          name: 'operation',
          type: 'options',
          noDataExpression: true,
          displayOptions: { show: { resource: ['googleTrends'] } },
          options: [
            {
              name: 'Analyze Keyword Demand & Breakouts',
              value: 'analyzeKeywords',
              description: 'Timeline, State/Metro-DMA/City breakdown, momentum & Breakout (+5000%) queries',
              action: 'Analyze keyword demand'
            },
            {
              name: 'Compare 2–50 Brands (Unified 0–100)',
              value: 'compareKeywords',
              description: 'Anchor-normalized multi-keyword comparison breaking Google 5-term cap',
              action: 'Compare multiple keywords'
            },
            {
              name: 'Get Real-Time Trending Now (480+ Surges)',
              value: 'getTrendingNow',
              description: 'Real-time surging Google searches with volume, surge %, news & Watch Mode',
              action: 'Get trending searches'
            }
          ],
          default: 'analyzeKeywords'
        },
        {
          displayName: 'Targets (Brands, Domains, Advertiser IDs, or URLs)',
          name: 'gadsTargets',
          type: 'string',
          required: true,
          default: 'shopify.com',
          placeholder: 'shopify.com, stripe.com, Nike',
          description: 'Comma- or newline-separated brand names, domains, advertiser IDs, or transparency URLs',
          displayOptions: { show: { resource: ['googleAds'] } }
        },
        {
          displayName: 'Country / Region',
          name: 'gadsRegion',
          type: 'string',
          default: 'US',
          description: 'ISO 2-letter country code (e.g. US, GB, DE, FR) or ANY for worldwide',
          displayOptions: { show: { resource: ['googleAds'] } }
        },
        {
          displayName: 'Ad Format',
          name: 'gadsFormat',
          type: 'options',
          options: [
            { name: 'All Formats', value: 'ALL' },
            { name: 'Text (Search)', value: 'TEXT' },
            { name: 'Image (Display / Shopping)', value: 'IMAGE' },
            { name: 'Video (YouTube)', value: 'VIDEO' }
          ],
          default: 'ALL',
          displayOptions: { show: { resource: ['googleAds'], operation: ['searchGoogleAds'] } }
        },
        {
          displayName: 'Min Active Days (Evergreen Filter)',
          name: 'minActiveDays',
          type: 'number',
          default: 0,
          description: 'Set to 30 or 60 to return only proven evergreen ads active at least N days',
          displayOptions: { show: { operation: ['searchGoogleAds', 'searchLinkedinAds'] } }
        },
        {
          displayName: 'Max Ads Per Target',
          name: 'maxAdsPerTarget',
          type: 'number',
          default: 20,
          displayOptions: { show: { operation: ['searchGoogleAds', 'searchLinkedinAds'] } }
        },
        {
          displayName: 'Watch Mode (Only New Ads, $0 Dedup)',
          name: 'onlyNewAds',
          type: 'boolean',
          default: false,
          description: 'Whether to skip previously seen ad IDs in Apify Key-Value Store at $0 charge',
          displayOptions: { show: { operation: ['searchGoogleAds', 'searchLinkedinAds'] } }
        },
        {
          displayName: 'Monitor Store Name',
          name: 'monitorStoreName',
          type: 'string',
          default: '',
          placeholder: 'e.g. client-a-ads-watch',
          description: 'Optional Apify Key-Value Store name to isolate Watch Mode seen IDs per client or workflow',
          displayOptions: {
            show: {
              operation: ['searchGoogleAds', 'searchLinkedinAds'],
              onlyNewAds: [true]
            }
          }
        },
        {
          displayName: 'Company Names or Numeric IDs (Optional if Keywords Set)',
          name: 'liCompanies',
          type: 'string',
          default: '',
          placeholder: 'HubSpot, Stripe, 68529',
          description: 'Comma-separated company names or numeric LinkedIn Company IDs (e.g. 68529) to query',
          displayOptions: { show: { resource: ['linkedinAds'] } }
        },
        {
          displayName: 'Ad Keywords (Optional)',
          name: 'liKeywords',
          type: 'string',
          default: '',
          placeholder: 'AI CRM, SOC 2',
          description: 'Optional comma-separated keywords to search across LinkedIn ads',
          displayOptions: { show: { resource: ['linkedinAds'], operation: ['searchLinkedinAds'] } }
        },
        {
          displayName: 'Target Country',
          name: 'liCountries',
          type: 'string',
          default: 'ALL',
          description: 'ISO 2-letter country code (US, GB, DE, etc.) or ALL',
          displayOptions: { show: { resource: ['linkedinAds'] } }
        },
        {
          displayName: 'Search Terms / Keywords',
          name: 'trendsKeywords',
          type: 'string',
          required: true,
          default: 'ai agent, n8n, shopify',
          description: 'Comma-separated keywords to analyze or compare (up to 50 terms in Compare mode)',
          displayOptions: {
            show: {
              resource: ['googleTrends'],
              operation: ['analyzeKeywords', 'compareKeywords']
            }
          }
        },
        {
          displayName: 'Country or Sub-Region (ISO)',
          name: 'trendsGeo',
          type: 'string',
          default: 'US',
          description: 'ISO country or sub-region code (e.g. US, GB, DE, US-CA, DE-BE, WORLDWIDE)',
          displayOptions: { show: { resource: ['googleTrends'] } }
        },
        {
          displayName: 'Time Range',
          name: 'trendsTimeRange',
          type: 'options',
          options: [
            { name: 'Past 12 Months', value: 'today 12-m' },
            { name: 'Past 24 Hours', value: 'now 1-d' },
            { name: 'Past 30 Days', value: 'today 1-m' },
            { name: 'Past 5 Years', value: 'today 5-y' },
            { name: 'Past 7 Days', value: 'now 7-d' },
            { name: 'Past 90 Days', value: 'today 3-m' }
          ],
          default: 'today 12-m',
          displayOptions: {
            show: {
              resource: ['googleTrends'],
              operation: ['analyzeKeywords', 'compareKeywords']
            }
          }
        },
        {
          displayName: 'Geographic Resolution',
          name: 'regionResolution',
          type: 'options',
          options: [
            { name: 'Auto (States / Countries)', value: 'AUTO' },
            { name: 'City Level (Lat/Lng Coordinates)', value: 'CITY' },
            { name: 'Country', value: 'COUNTRY' },
            { name: 'Metro Area / DMA (210 US Metros)', value: 'DMA' },
            { name: 'State / Region', value: 'REGION' }
          ],
          default: 'AUTO',
          displayOptions: {
            show: {
              resource: ['googleTrends'],
              operation: ['analyzeKeywords']
            }
          }
        },
        {
          displayName: 'Trending Lookback Window',
          name: 'trendingHours',
          type: 'options',
          options: [
            { name: 'Past 4 Hours', value: '4' },
            { name: 'Past 24 Hours', value: '24' },
            { name: 'Past 48 Hours', value: '48' },
            { name: 'Past 7 Days', value: '168' }
          ],
          default: '24',
          displayOptions: {
            show: {
              resource: ['googleTrends'],
              operation: ['getTrendingNow']
            }
          }
        },
        {
          displayName: 'Max Trending Searches',
          name: 'maxTrends',
          type: 'number',
          default: 30,
          displayOptions: {
            show: {
              resource: ['googleTrends'],
              operation: ['getTrendingNow']
            }
          }
        },
        {
          displayName: 'Watch Mode (Only New Trends, $0 Dedup)',
          name: 'onlyNewTrends',
          type: 'boolean',
          default: false,
          displayOptions: {
            show: {
              resource: ['googleTrends'],
              operation: ['getTrendingNow']
            }
          }
        },
        {
          displayName: 'Monitor Store Name',
          name: 'trendsMonitorStoreName',
          type: 'string',
          default: '',
          placeholder: 'e.g. us-trends-watch',
          description: 'Optional Apify Key-Value Store name to isolate Watch Mode seen trends per workflow',
          displayOptions: {
            show: {
              resource: ['googleTrends'],
              operation: ['getTrendingNow'],
              onlyNewTrends: [true]
            }
          }
        },
        {
          displayName: 'Compact AI Output (Save ~80% Tokens)',
          name: 'compact',
          type: 'boolean',
          default: false,
          description: 'Whether to return streamlined records optimized for LLM / AI Agent context windows'
        }
      ]
    };
  }

  async execute() {
    const items = this.getInputData();
    const returnData = [];

    for (let i = 0; i < items.length; i++) {
      const resource = this.getNodeParameter('resource', i);
      const operation = this.getNodeParameter('operation', i);
      const compact = this.getNodeParameter('compact', i, false);

      let endpoint = ENDPOINTS.googleAds;
      let payload = {};

      if (resource === 'googleAds') {
        endpoint = ENDPOINTS.googleAds;
        const targets = splitList(this.getNodeParameter('gadsTargets', i));
        const region = this.getNodeParameter('gadsRegion', i, 'US');
        if (operation === 'checkGoogleAdSpend') {
          payload = { targets, region, resultType: 'advertisers' };
        } else {
          const onlyNewAds = this.getNodeParameter('onlyNewAds', i, false);
          const monitorStoreName = onlyNewAds ? String(this.getNodeParameter('monitorStoreName', i, '') || '').trim() : '';
          payload = {
            targets,
            region,
            format: this.getNodeParameter('gadsFormat', i, 'ALL'),
            minActiveDays: this.getNodeParameter('minActiveDays', i, 0),
            maxAdsPerTarget: this.getNodeParameter('maxAdsPerTarget', i, 20),
            onlyNewAds,
            ...(monitorStoreName ? { monitorStoreName } : {}),
            compact,
            includeDetails: true,
            includeAdText: true
          };
        }
      } else if (resource === 'linkedinAds') {
        endpoint = ENDPOINTS.linkedinAds;
        const rawCompanies = splitList(this.getNodeParameter('liCompanies', i, ''));
        const companyIds = rawCompanies.filter((c) => /^\d+$/.test(c));
        const accountOwners = rawCompanies.filter((c) => !/^\d+$/.test(c));
        const countries = this.getNodeParameter('liCountries', i, 'ALL');
        if (operation === 'checkLinkedinAdSpend') {
          if (accountOwners.length === 0 && companyIds.length === 0) {
            const err = new NodeOperationError(
              this.getNode(),
              'Provide at least one Company Name or numeric Company ID for LinkedIn Ad Spend check.',
              { itemIndex: i }
            );
            if (this.continueOnFail()) {
              returnData.push({ json: { error: err.message }, pairedItem: { item: i } });
              continue;
            }
            throw err;
          }
          payload = {
            ...(accountOwners.length ? { accountOwners } : {}),
            ...(companyIds.length ? { companyIds } : {}),
            countries,
            resultType: 'advertisers',
            includeDetails: false
          };
        } else {
          const keywords = splitList(this.getNodeParameter('liKeywords', i, ''));
          if (accountOwners.length === 0 && companyIds.length === 0 && keywords.length === 0) {
            const err = new NodeOperationError(
              this.getNode(),
              'Provide at least one Company Name/ID or Ad Keyword for LinkedIn Ads search.',
              { itemIndex: i }
            );
            if (this.continueOnFail()) {
              returnData.push({ json: { error: err.message }, pairedItem: { item: i } });
              continue;
            }
            throw err;
          }
          const onlyNewAds = this.getNodeParameter('onlyNewAds', i, false);
          const monitorStoreName = onlyNewAds ? String(this.getNodeParameter('monitorStoreName', i, '') || '').trim() : '';
          payload = {
            ...(accountOwners.length ? { accountOwners } : {}),
            ...(companyIds.length ? { companyIds } : {}),
            ...(keywords.length ? { keywords } : {}),
            countries,
            minActiveDays: this.getNodeParameter('minActiveDays', i, 0),
            maxAdsPerTarget: this.getNodeParameter('maxAdsPerTarget', i, 20),
            onlyNewAds,
            ...(monitorStoreName ? { monitorStoreName } : {}),
            compact,
            includeDetails: true
          };
        }
      } else if (resource === 'googleTrends') {
        endpoint = ENDPOINTS.googleTrends;
        const geo = this.getNodeParameter('trendsGeo', i, 'US');
        if (operation === 'getTrendingNow') {
          const onlyNewTrends = this.getNodeParameter('onlyNewTrends', i, false);
          const monitorStoreName = onlyNewTrends ? String(this.getNodeParameter('trendsMonitorStoreName', i, '') || '').trim() : '';
          payload = {
            mode: 'trending',
            geo,
            trendingHours: String(this.getNodeParameter('trendingHours', i, '24')),
            maxTrends: this.getNodeParameter('maxTrends', i, 30),
            onlyNewTrends,
            ...(monitorStoreName ? { monitorStoreName } : {}),
            compact
          };
        } else {
          const searchTerms = splitList(this.getNodeParameter('trendsKeywords', i));
          const timeRange = this.getNodeParameter('trendsTimeRange', i, 'today 12-m');
          if (operation === 'compareKeywords') {
            payload = { mode: 'compare', searchTerms, geo, timeRange, compareTerms: true, compact };
          } else {
            payload = {
              mode: 'keyword',
              searchTerms,
              geo,
              timeRange,
              regionResolution: this.getNodeParameter('regionResolution', i, 'AUTO'),
              compact
            };
          }
        }
      }

      try {
        let records = null;
        try {
          const sbResp = await this.helpers.httpRequestWithAuthentication.call(this, 'adPulseApifyApi', {
            method: 'POST',
            url: endpoint.standbyUrl,
            body: payload,
            json: true,
            timeout: 90000
          });
          if (sbResp && Array.isArray(sbResp.items)) {
            records = sbResp.items;
          }
        } catch (sbErr) {
          const status = Number(sbErr?.httpCode || sbErr?.statusCode || sbErr?.response?.status || 0);
          if (status >= 400 && status < 500 && status !== 408 && status !== 429) {
            throw new NodeApiError(this.getNode(), sbErr, { itemIndex: i });
          }
        }

        if (!records) {
          const syncResp = await this.helpers.httpRequestWithAuthentication.call(this, 'adPulseApifyApi', {
            method: 'POST',
            url: endpoint.syncUrl,
            body: payload,
            json: true,
            timeout: 125000
          });
          records = Array.isArray(syncResp) ? syncResp : [];
        }

        for (const rec of records) {
          returnData.push({ json: rec, pairedItem: { item: i } });
        }
      } catch (error) {
        if (this.continueOnFail()) {
          returnData.push({ json: { error: error.message }, pairedItem: { item: i } });
          continue;
        }
        throw new NodeApiError(this.getNode(), error, { itemIndex: i });
      }
    }

    return [returnData];
  }
}

module.exports = { AdPulse };
