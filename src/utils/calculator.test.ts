import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFeeSplitRows, calculateSetupCost, generateTrackingCode } from './calculator';

const pricing = {
  zeroVisaPriceAed: 5999,
  oneVisaPriceAed: 10500,
  mainlandPriceAed: 10999,
};

test('calculateSetupCost handles 0-visa Free Zone with USD conversion', () => {
  const res = calculateSetupCost({ jurisdiction: 'Free Zone', visaCount: 0 }, pricing);
  assert.equal(res.totalAed, 5999 + 1200);
  assert.equal(res.totalUsd, Math.round((5999 + 1200) / 3.6725));
  assert.equal(res.packageName, '0-Visa Free Zone License');
});

test('calculateSetupCost grants complimentary bank support on 1-Visa Free Zone and scales extra visas', () => {
  const one = calculateSetupCost({ jurisdiction: 'Free Zone', visaCount: 1 }, pricing);
  assert.equal(one.bankSupportAed, 0);
  assert.equal(one.totalAed, 10500);

  const three = calculateSetupCost({ jurisdiction: 'Free Zone', visaCount: 3 }, pricing);
  assert.equal(three.visaAllocationAed, 4800);
  assert.equal(three.emiratesIdMedicalAed, 2700);
  assert.equal(three.totalAed, 10500 + 4800 + 2700);
});

test('calculateSetupCost applies CMS pricing overrides for Mainland', () => {
  const res = calculateSetupCost(
    { jurisdiction: 'Mainland', visaCount: 0 },
    { ...pricing, mainlandPriceAed: 12500 }
  );
  assert.equal(res.totalAed, 12500);
  assert.equal(res.bankSupportAed, 0);
});

test('buildFeeSplitRows always sums authority + service fee to totalAed', () => {
  const rows = buildFeeSplitRows({
    zeroVisaPriceAed: 6500,
    oneVisaPriceAed: 11200,
    mainlandPriceAed: 11900,
  });
  for (const row of rows) {
    assert.equal(row.authorityFee + row.serviceFee, row.totalAed);
  }
});

test('generateTrackingCode matches strict Firestore regex ^[A-Z]{2,4}-[A-Z0-9]{6}$', () => {
  for (let i = 0; i < 20; i++) {
    const code = generateTrackingCode('SBZ');
    assert.match(code, /^[A-Z]{2,4}-[A-Z0-9]{6}$/);
  }
});
