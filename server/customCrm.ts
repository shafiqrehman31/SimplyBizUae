/**
 * Normalized CRM webhook forwarding, 30s TTL deduplication,
 * contact proposal summary derivation, multi-recipient admin email merging,
 * and pagination utilities for Simply Biz UAE.
 */

export const DEFAULT_CRM_WEBHOOK_URL = 'https://leadscrm-one.vercel.app/api/webhooks/leads';
export const REQUIRED_ADMIN_RECIPIENTS = [
  'info@simply-biz.com',
  'anasicm@gmail.com',
  'shafiq.rehman31@gmail.com',
] as const;

export interface RawLeadInput {
  trackingCode?: string;
  leadRef?: string;
  formName?: string;
  companyName?: string;
  contactName?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  countryCode?: string;
  whatsappNumber?: string;
  jurisdiction?: string;
  authority?: string;
  businessActivity?: string;
  visaCount?: number;
  packageName?: string;
  serviceType?: string;
  serviceInterest?: string;
  dealValueAed?: number;
  estimatedTotalAed?: number;
  notes?: string;
  message?: string;
  source?: string;
  sourceType?: string;
  leadChannel?: string;
  isGoogleAds?: boolean;
  gclid?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  landingUrl?: string;
  referrer?: string;
}

export interface NormalizedCrmPayload {
  trackingCode: string;
  leadRef: string;
  formName: string;
  companyName: string;
  contactName: string;
  fullName: string;
  email: string;
  phone: string;
  countryCode: string;
  whatsappNumber: string;
  jurisdiction: string;
  authority: string;
  businessActivity: string;
  visaCount: number;
  packageName: string;
  serviceType: string;
  dealValueAed: number;
  estimatedTotalAed: number;
  notes: string;
  source: string;
  sourceType: 'google_ads' | 'organic';
  leadChannel: string;
  isGoogleAds: boolean;
  gclid: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_term: string;
  landingUrl: string;
  referrer: string;
}

function cleanStr(val: unknown, maxLen = 400): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function cleanPhoneDigits(countryCode: string, phone: string): string {
  const combined = `${countryCode} ${phone}`.trim();
  return combined.replace(/[^\d+]/g, '');
}

export function deriveContactProposalSummary(input: RawLeadInput): {
  jurisdiction: string;
  packageName: string;
  estimatedTotalAed: number;
  serviceType: string;
} {
  const j = cleanStr(input.jurisdiction, 80);
  const service = cleanStr(input.serviceInterest || input.serviceType, 160);
  const isMainland =
    j.toLowerCase().includes('mainland') || service.toLowerCase().includes('mainland');
  const explicitTotal = Number(input.estimatedTotalAed || input.dealValueAed || 0);

  if (isMainland) {
    return {
      jurisdiction: 'Mainland',
      packageName: cleanStr(input.packageName, 120) || 'Dubai Mainland Instant Setup (DET)',
      estimatedTotalAed: explicitTotal > 0 ? explicitTotal : 10999,
      serviceType: service || 'Dubai Mainland Company Setup',
    };
  }

  const wantsVisa =
    service.toLowerCase().includes('visa') ||
    (typeof input.visaCount === 'number' && input.visaCount > 0);

  return {
    jurisdiction: j || 'Free Zone',
    packageName:
      cleanStr(input.packageName, 120) ||
      (wantsVisa ? '1-Visa Free Zone (All-Inclusive)' : '0-Visa Free Zone License'),
    estimatedTotalAed: explicitTotal > 0 ? explicitTotal : wantsVisa ? 10500 : 5999,
    serviceType: service || 'UAE Free Zone Company Setup',
  };
}

export function buildCrmPayload(input: RawLeadInput): NormalizedCrmPayload {
  const proposal = deriveContactProposalSummary(input);
  const fullName = cleanStr(input.fullName || input.contactName, 120) || 'Prospective Founder';
  const email = cleanStr(input.email, 160).toLowerCase();
  const countryCode = cleanStr(input.countryCode, 12) || '+971';
  const rawPhone = cleanStr(input.whatsappNumber || input.phone, 32);
  const normalizedPhone = rawPhone.startsWith('+')
    ? rawPhone
    : cleanPhoneDigits(countryCode, rawPhone);
  const trackingCode = cleanStr(input.trackingCode || input.leadRef, 32);
  const leadRef = cleanStr(input.leadRef || input.trackingCode, 32);
  const gclid = cleanStr(input.gclid, 180);
  const utmMedium = cleanStr(input.utm_medium, 120);
  const utmSource = cleanStr(input.utm_source, 120);
  const isGoogleAds = Boolean(
    input.isGoogleAds ||
      gclid ||
      input.sourceType === 'google_ads' ||
      (utmSource.toLowerCase().includes('google') &&
        ['cpc', 'ppc', 'paid', 'ads'].includes(utmMedium.toLowerCase()))
  );

  const amount = Math.max(0, Math.round(Number(input.dealValueAed ?? input.estimatedTotalAed ?? proposal.estimatedTotalAed) || 0));

  return {
    trackingCode,
    leadRef,
    formName: cleanStr(input.formName || input.source, 64) || 'cost_calculator',
    companyName: cleanStr(input.companyName, 140) || `${fullName} — UAE Setup`,
    contactName: fullName,
    fullName,
    email,
    phone: normalizedPhone,
    countryCode,
    whatsappNumber: rawPhone || normalizedPhone,
    jurisdiction: cleanStr(input.jurisdiction, 80) || proposal.jurisdiction,
    authority:
      cleanStr(input.authority, 80) ||
      (proposal.jurisdiction === 'Mainland' ? 'Dubai Economy (DET)' : 'UAE Free Zone'),
    businessActivity: cleanStr(input.businessActivity, 120) || 'Consulting / General',
    visaCount: Math.max(0, Math.min(50, Number(input.visaCount ?? 0) || 0)),
    packageName: proposal.packageName,
    serviceType: proposal.serviceType,
    dealValueAed: amount,
    estimatedTotalAed: amount,
    notes: cleanStr(input.notes || input.message, 2000),
    source: cleanStr(input.source, 64) || 'simplybizuae.com',
    sourceType: isGoogleAds ? 'google_ads' : 'organic',
    leadChannel:
      cleanStr(input.leadChannel, 64) || (isGoogleAds ? 'Google Ads' : 'Organic / Direct'),
    isGoogleAds,
    gclid,
    utm_source: utmSource,
    utm_medium: utmMedium,
    utm_campaign: cleanStr(input.utm_campaign, 180),
    utm_term: cleanStr(input.utm_term, 180),
    landingUrl: cleanStr(input.landingUrl, 400),
    referrer: cleanStr(input.referrer, 400),
  };
}

export function buildDedupKey(payload: Partial<NormalizedCrmPayload>): string {
  const code = cleanStr(payload.trackingCode || payload.leadRef, 64).toUpperCase();
  if (code) return `ref:${code}`;
  const email = cleanStr(payload.email, 160).toLowerCase();
  const phone = cleanStr(payload.phone || payload.whatsappNumber, 40).replace(/[^\d]/g, '');
  if (email || phone) return `contact:${email}|${phone}`;
  return '';
}

export class CrmDeduplicator {
  private seen = new Map<string, number>();
  private readonly ttlMs: number;

  constructor(ttlMs = 30_000) {
    this.ttlMs = ttlMs;
  }

  private prune(now: number): void {
    for (const [k, exp] of this.seen.entries()) {
      if (exp <= now) this.seen.delete(k);
    }
  }

  shouldSend(key: string, now = Date.now()): boolean {
    if (!key) return true;
    this.prune(now);
    const existing = this.seen.get(key);
    if (existing && existing > now) {
      return false;
    }
    this.seen.set(key, now + this.ttlMs);
    return true;
  }
}

export const sharedCrmDeduplicator = new CrmDeduplicator(30_000);

export function mergeAdminRecipients(envValue?: string): string[] {
  const set = new Set<string>();
  const addEmail = (raw: string) => {
    const cleaned = raw.trim().toLowerCase();
    if (cleaned && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      set.add(cleaned);
    }
  };
  if (envValue) {
    for (const part of envValue.split(/[,;\s]+/)) {
      addEmail(part);
    }
  }
  for (const required of REQUIRED_ADMIN_RECIPIENTS) {
    addEmail(required);
  }
  return Array.from(set);
}

export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize: number
): {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
} {
  const safeSize = Math.max(1, Math.floor(pageSize) || 10);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const safePage = Math.max(1, Math.min(totalPages, Math.floor(page) || 1));
  const start = (safePage - 1) * safeSize;
  return {
    items: items.slice(start, start + safeSize),
    page: safePage,
    pageSize: safeSize,
    totalItems,
    totalPages,
  };
}

export async function forwardLeadToCustomCrm(
  input: RawLeadInput,
  deduplicator: CrmDeduplicator = sharedCrmDeduplicator
): Promise<{ forwarded: boolean; skipped?: string; status?: number; payload: NormalizedCrmPayload }> {
  const payload = buildCrmPayload(input);
  const key = buildDedupKey(payload);
  if (!deduplicator.shouldSend(key)) {
    return { forwarded: false, skipped: 'duplicate_within_ttl', payload };
  }

  const webhookUrl = (process.env.CUSTOM_CRM_WEBHOOK_URL || DEFAULT_CRM_WEBHOOK_URL).trim();
  if (!webhookUrl) {
    return { forwarded: false, skipped: 'webhook_url_unset', payload };
  }

  try {
    const parsed = new URL(webhookUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { forwarded: false, skipped: 'invalid_protocol', payload };
    }
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'User-Agent': 'simplybizuae-crm-sync/1.0',
    };
    const secret = process.env.CUSTOM_CRM_WEBHOOK_SECRET?.trim();
    if (secret) {
      headers['x-webhook-secret'] = secret;
      headers['Authorization'] = `Bearer ${secret}`;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    const resp = await fetch(parsed.toString(), {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return { forwarded: resp.ok, status: resp.status, payload };
  } catch (err) {
    return {
      forwarded: false,
      skipped: err instanceof Error ? err.message : 'network_error',
      payload,
    };
  }
}
