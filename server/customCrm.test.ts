import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCrmPayload,
  buildDedupKey,
  CrmDeduplicator,
  deriveContactProposalSummary,
  mergeAdminRecipients,
  paginateItems,
} from './customCrm';

test('buildCrmPayload normalizes Google Ads attribution and phone', () => {
  const payload = buildCrmPayload({
    trackingCode: 'SBZ-A1B2C3',
    fullName: 'Layla Hassan',
    email: 'LAYLA@Example.COM',
    countryCode: '+44',
    whatsappNumber: '7700900123',
    jurisdiction: 'Mainland',
    visaCount: 2,
    dealValueAed: 15800,
    gclid: 'Cj0KCQiA-test-gclid',
    utm_source: 'google',
    utm_medium: 'cpc',
    utm_campaign: 'dubai_mainland_2026',
  });

  assert.equal(payload.email, 'layla@example.com');
  assert.equal(payload.phone, '+447700900123');
  assert.equal(payload.isGoogleAds, true);
  assert.equal(payload.sourceType, 'google_ads');
  assert.equal(payload.leadChannel, 'Google Ads');
  assert.equal(payload.dealValueAed, 15800);
  assert.equal(payload.trackingCode, 'SBZ-A1B2C3');
});

test('deriveContactProposalSummary infers Mainland vs 1-Visa vs 0-Visa packages', () => {
  const mainland = deriveContactProposalSummary({ jurisdiction: 'Dubai Mainland (DET)' });
  assert.equal(mainland.jurisdiction, 'Mainland');
  assert.equal(mainland.estimatedTotalAed, 10999);

  const oneVisa = deriveContactProposalSummary({
    jurisdiction: 'All UAE Free Zones',
    serviceInterest: 'Free Zone + Investor Visa',
  });
  assert.equal(oneVisa.estimatedTotalAed, 10500);

  const zeroVisa = deriveContactProposalSummary({
    jurisdiction: 'All UAE Free Zones',
    serviceInterest: 'Company Formation',
  });
  assert.equal(zeroVisa.estimatedTotalAed, 5999);
});

test('CrmDeduplicator suppresses duplicate keys within 30s TTL and allows after expiry', () => {
  const dedup = new CrmDeduplicator(30_000);
  const key = buildDedupKey({ trackingCode: 'SBZ-999111', email: 'a@b.com' });
  assert.equal(key, 'ref:SBZ-999111');
  assert.equal(dedup.shouldSend(key, 1_000), true);
  assert.equal(dedup.shouldSend(key, 15_000), false);
  assert.equal(dedup.shouldSend(key, 32_000), true);
});

test('mergeAdminRecipients always includes required recipients and deduplicates', () => {
  const merged = mergeAdminRecipients('ops@simply-biz.com, INFO@SIMPLY-BIZ.COM; extra@test.com');
  assert.ok(merged.includes('ops@simply-biz.com'));
  assert.ok(merged.includes('extra@test.com'));
  assert.ok(merged.includes('info@simply-biz.com'));
  assert.ok(merged.includes('anasicm@gmail.com'));
  assert.ok(merged.includes('shafiq.rehman31@gmail.com'));
  assert.equal(merged.filter((e) => e === 'info@simply-biz.com').length, 1);
});

test('paginateItems clamps page bounds and slices deterministically', () => {
  const data = Array.from({ length: 14 }, (_, i) => i + 1);
  const p1 = paginateItems(data, 1, 6);
  assert.equal(p1.totalPages, 3);
  assert.deepEqual(p1.items, [1, 2, 3, 4, 5, 6]);

  const p3 = paginateItems(data, 99, 6);
  assert.equal(p3.page, 3);
  assert.deepEqual(p3.items, [13, 14]);
});
