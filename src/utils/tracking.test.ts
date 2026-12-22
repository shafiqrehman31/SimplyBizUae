import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyTrafficSource, parseAttributionFromUrl } from './tracking';

test('classifyTrafficSource detects Google Ads via gclid and paid UTM', () => {
  assert.deepEqual(classifyTrafficSource({ gclid: 'abc123' }), {
    sourceType: 'google_ads',
    leadChannel: 'Google Ads',
  });
  assert.deepEqual(
    classifyTrafficSource({ utm_source: 'google', utm_medium: 'cpc' }),
    { sourceType: 'google_ads', leadChannel: 'Google Ads' }
  );
});

test('classifyTrafficSource detects Organic vs Referral cleanly', () => {
  assert.deepEqual(classifyTrafficSource({}), {
    sourceType: 'organic',
    leadChannel: 'Organic / Direct',
  });
  assert.deepEqual(
    classifyTrafficSource({ utm_source: 'linkedin', utm_medium: 'social' }),
    { sourceType: 'referral', leadChannel: 'UTM / Referral' }
  );
});

test('parseAttributionFromUrl extracts all query params', () => {
  const res = parseAttributionFromUrl(
    '?gclid=G123&utm_source=google&utm_medium=cpc&utm_campaign=fz_dubai&utm_term=dubai+setup',
    '/free-zones',
    'https://www.google.com/'
  );
  assert.equal(res.gclid, 'G123');
  assert.equal(res.utm_campaign, 'fz_dubai');
  assert.equal(res.sourceType, 'google_ads');
  assert.equal(res.landingPath, '/free-zones');
});
