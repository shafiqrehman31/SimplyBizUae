export interface AttributionData {
  gclid: string;
  gbraid: string;
  wbraid: string;
  gad_source: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_term: string;
  landingUrl: string;
  landingPath: string;
  referrer: string;
  sourceType: 'google_ads' | 'organic' | 'referral';
  leadChannel: string;
  capturedAt: number;
}

const ATTR_KEY = 'sbz_attribution_v1';
const TTL_MS = 30 * 24 * 60 * 60 * 1000;

export function classifyTrafficSource(params: {
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  gad_source?: string;
  utm_source?: string;
  utm_medium?: string;
  referrer?: string;
}): { sourceType: 'google_ads' | 'organic' | 'referral'; leadChannel: string } {
  const hasClickId = Boolean(params.gclid || params.gbraid || params.wbraid || params.gad_source);
  const src = (params.utm_source || '').toLowerCase();
  const med = (params.utm_medium || '').toLowerCase();
  if (hasClickId || (src.includes('google') && ['cpc', 'ppc', 'paid', 'ads'].includes(med))) {
    return { sourceType: 'google_ads', leadChannel: 'Google Ads' };
  }
  if (src || med || (params.referrer && !params.referrer.includes('simplybizuae.com') && !params.referrer.includes('localhost'))) {
    if (src.includes('google') || (params.referrer || '').toLowerCase().includes('google.')) {
      return { sourceType: 'organic', leadChannel: 'Organic Search' };
    }
    return { sourceType: 'referral', leadChannel: 'UTM / Referral' };
  }
  return { sourceType: 'organic', leadChannel: 'Organic / Direct' };
}

export function parseAttributionFromUrl(search: string, pathname: string, referrer = ''): AttributionData {
  const sp = new URLSearchParams(search);
  const gclid = (sp.get('gclid') || '').trim();
  const gbraid = (sp.get('gbraid') || '').trim();
  const wbraid = (sp.get('wbraid') || '').trim();
  const gad_source = (sp.get('gad_source') || '').trim();
  const utm_source = (sp.get('utm_source') || '').trim();
  const utm_medium = (sp.get('utm_medium') || '').trim();
  const utm_campaign = (sp.get('utm_campaign') || '').trim();
  const utm_term = (sp.get('utm_term') || '').trim();

  const { sourceType, leadChannel } = classifyTrafficSource({
    gclid,
    gbraid,
    wbraid,
    gad_source,
    utm_source,
    utm_medium,
    referrer,
  });

  return {
    gclid,
    gbraid,
    wbraid,
    gad_source,
    utm_source,
    utm_medium,
    utm_campaign,
    utm_term,
    landingUrl: typeof window !== 'undefined' ? window.location.href.slice(0, 380) : pathname,
    landingPath: pathname,
    referrer: referrer.slice(0, 380),
    sourceType,
    leadChannel,
    capturedAt: Date.now(),
  };
}

export function captureAndPersistAttribution(): AttributionData {
  if (typeof window === 'undefined') {
    return parseAttributionFromUrl('', '/');
  }
  const incoming = parseAttributionFromUrl(
    window.location.search,
    window.location.pathname,
    document.referrer || ''
  );
  const hasNewParams = Boolean(
    incoming.gclid ||
      incoming.gbraid ||
      incoming.wbraid ||
      incoming.gad_source ||
      incoming.utm_source ||
      incoming.utm_campaign
  );

  const existing = getStoredAttribution();
  if (existing && !hasNewParams) {
    return existing;
  }

  try {
    const serialized = JSON.stringify(incoming);
    window.sessionStorage.setItem(ATTR_KEY, serialized);
    window.localStorage.setItem(ATTR_KEY, serialized);
  } catch {
    // Ignore storage quota errors in sandboxed iframes
  }
  return incoming;
}

export function getStoredAttribution(): AttributionData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw =
      window.sessionStorage.getItem(ATTR_KEY) || window.localStorage.getItem(ATTR_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AttributionData;
    if (!parsed || typeof parsed.capturedAt !== 'number') return null;
    if (Date.now() - parsed.capturedAt > TTL_MS) {
      window.localStorage.removeItem(ATTR_KEY);
      window.sessionStorage.removeItem(ATTR_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function detectDefaultCountryCode(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.includes('Dubai') || tz.includes('Abu_Dhabi')) return '+971';
    if (tz.includes('London')) return '+44';
    if (tz.includes('America/')) return '+1';
    if (tz.includes('Kolkata') || tz.includes('Calcutta')) return '+91';
    if (tz.includes('Karachi')) return '+92';
    if (tz.includes('Riyadh')) return '+966';
    if (tz.includes('Cairo')) return '+20';
    if (tz.includes('Berlin')) return '+49';
    if (tz.includes('Paris')) return '+33';
    if (tz.includes('Singapore')) return '+65';
    if (tz.includes('Sydney') || tz.includes('Melbourne')) return '+61';
  } catch {
    // ignore
  }
  return '+971';
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function pushLeadDataLayerEvent(payload: {
  eventType: 'lead_form_submitted' | 'generate_lead' | 'thank_you_page_view';
  formName: string;
  trackingCode?: string;
  valueAed?: number;
  currency?: string;
}) {
  if (typeof window === 'undefined') return;
  const attr = getStoredAttribution();
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: payload.eventType,
    form_name: payload.formName,
    tracking_code: payload.trackingCode || '',
    value: payload.valueAed || 0,
    currency: payload.currency || 'AED',
    source_type: attr?.sourceType || 'organic',
    gclid: attr?.gclid || '',
    utm_source: attr?.utm_source || '',
    utm_campaign: attr?.utm_campaign || '',
  });
  if (typeof window.gtag === 'function' && payload.eventType === 'generate_lead') {
    window.gtag('event', 'generate_lead', {
      currency: 'AED',
      value: payload.valueAed || 0,
      lead_source: payload.formName,
      transaction_id: payload.trackingCode || '',
    });
  }
}
