import { USD_EXCHANGE_RATE } from '../constants';
import type { CmsLandingConfig, FeeBreakdown, JurisdictionType } from '../types';

export const EXTRA_VISA_ALLOCATION_AED = 2400;
export const ESTABLISHMENT_CARD_AED = 1650;
export const EID_MEDICAL_PER_VISA_AED = 1350;
export const STANDALONE_BANK_SUPPORT_AED = 1200;

export function calculateSetupCost(
  params: {
    jurisdiction: JurisdictionType;
    visaCount: number;
  },
  pricing: Pick<CmsLandingConfig, 'zeroVisaPriceAed' | 'oneVisaPriceAed' | 'mainlandPriceAed'>
): FeeBreakdown {
  const visas = Math.max(0, Math.min(10, Math.floor(params.visaCount) || 0));

  if (params.jurisdiction === 'Mainland') {
    const baseMainland = pricing.mainlandPriceAed || 10999;
    const licenseFeeAed = Math.round(baseMainland * 0.78);
    const establishmentAndServiceAed = baseMainland - licenseFeeAed;
    const extraVisas = Math.max(0, visas - 1);
    const visaAllocationAed = extraVisas * EXTRA_VISA_ALLOCATION_AED;
    const emiratesIdMedicalAed = visas > 0 ? visas * EID_MEDICAL_PER_VISA_AED : 0;
    const bankSupportAed = 0; // Complimentary on Mainland
    const totalAed = licenseFeeAed + establishmentAndServiceAed + visaAllocationAed + emiratesIdMedicalAed + bankSupportAed;

    return {
      licenseFeeAed,
      establishmentAndServiceAed,
      visaAllocationAed,
      emiratesIdMedicalAed,
      bankSupportAed,
      totalAed,
      totalUsd: Math.round(totalAed / USD_EXCHANGE_RATE),
      packageName: 'Dubai Mainland Instant Setup (DET)',
    };
  }

  // Free Zone
  if (visas === 0) {
    const baseZero = pricing.zeroVisaPriceAed || 5999;
    const licenseFeeAed = Math.round(baseZero * 0.87);
    const establishmentAndServiceAed = baseZero - licenseFeeAed;
    const bankSupportAed = STANDALONE_BANK_SUPPORT_AED;
    const totalAed = baseZero + bankSupportAed;

    return {
      licenseFeeAed,
      establishmentAndServiceAed,
      visaAllocationAed: 0,
      emiratesIdMedicalAed: 0,
      bankSupportAed,
      totalAed,
      totalUsd: Math.round(totalAed / USD_EXCHANGE_RATE),
      packageName: '0-Visa Free Zone License',
    };
  }

  const baseOne = pricing.oneVisaPriceAed || 10500;
  const licenseFeeAed = Math.round(baseOne * 0.65);
  const establishmentAndServiceAed = baseOne - licenseFeeAed;
  const extraVisas = Math.max(0, visas - 1);
  const visaAllocationAed = extraVisas * EXTRA_VISA_ALLOCATION_AED;
  const emiratesIdMedicalAed = extraVisas * EID_MEDICAL_PER_VISA_AED;
  const bankSupportAed = 0; // Complimentary on 1-Visa+
  const totalAed = licenseFeeAed + establishmentAndServiceAed + visaAllocationAed + emiratesIdMedicalAed + bankSupportAed;

  return {
    licenseFeeAed,
    establishmentAndServiceAed,
    visaAllocationAed,
    emiratesIdMedicalAed,
    bankSupportAed,
    totalAed,
    totalUsd: Math.round(totalAed / USD_EXCHANGE_RATE),
    packageName: visas === 1 ? '1-Visa Free Zone (All-Inclusive)' : `${visas}-Visa Free Zone Package`,
  };
}

export function buildFeeSplitRows(
  pricing: Pick<CmsLandingConfig, 'zeroVisaPriceAed' | 'oneVisaPriceAed' | 'mainlandPriceAed'>
) {
  const zero = pricing.zeroVisaPriceAed || 5999;
  const one = pricing.oneVisaPriceAed || 10500;
  const mainland = pricing.mainlandPriceAed || 10999;

  return [
    {
      name: '0-Visa Free Zone License',
      authorityFee: Math.round(zero * 0.87),
      serviceFee: zero - Math.round(zero * 0.87),
      totalAed: zero,
      renewalRange: 'AED 5,500 – 6,500',
    },
    {
      name: '1-Visa Free Zone (All-Inclusive)',
      authorityFee: Math.round(one * 0.83),
      serviceFee: one - Math.round(one * 0.83),
      totalAed: one,
      renewalRange: 'AED 8,500 – 10,500',
    },
    {
      name: 'Dubai Mainland Instant Setup (DET)',
      authorityFee: Math.round(mainland * 0.82),
      serviceFee: mainland - Math.round(mainland * 0.82),
      totalAed: mainland,
      renewalRange: 'AED 9,000 – 12,500',
    },
  ];
}

export function formatAed(amount: number): string {
  return `AED ${Math.round(amount).toLocaleString('en-US')}`;
}

export function generateTrackingCode(prefix = 'SBZ'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${prefix}-${code}`;
}
