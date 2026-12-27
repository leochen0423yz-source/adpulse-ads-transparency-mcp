'use strict';

class AdPulseApifyApi {
  constructor() {
    this.name = 'adPulseApifyApi';
    this.displayName = 'AdPulse Apify API';
    this.icon = 'file:adpulse.svg';
    this.documentationUrl = 'https://apify.com/adpulse';
    this.properties = [
      {
        displayName: 'Apify API Token',
        name: 'apiToken',
        type: 'string',
        typeOptions: { password: true },
        default: '',
        required: true,
        description:
          'Your Apify API Token (includes $5/month free credit at https://console.apify.com/settings/integrations)'
      }
    ];
    this.authenticate = {
      type: 'generic',
      properties: {
        headers: {
          Authorization: '={{"Bearer " + $credentials.apiToken}}'
        }
      }
    };
    this.test = {
      request: {
        baseURL: 'https://api.apify.com/v2',
        url: '/users/me',
        method: 'GET'
      }
    };
  }
}

module.exports = { AdPulseApifyApi };
