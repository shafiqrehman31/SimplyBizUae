import { useMemo, useState, type FormEvent } from 'react';
import { addDoc, collection, doc, increment, serverTimestamp, writeBatch } from 'firebase/firestore';
import { ArrowRight, CheckCircle2, Minus, Plus } from 'lucide-react';
import { db, logFirestoreError, OperationType } from '../firebase';
import { BUSINESS_ACTIVITIES, COUNTRY_DIAL_CODES } from '../constants';
import type {
  CmsLandingConfig,
  InventoryItem,
  JurisdictionType,
  ThankYouSummary,
} from '../types';
import { calculateSetupCost, formatAed, generateTrackingCode } from '../utils/calculator';
import {
  detectDefaultCountryCode,
  getStoredAttribution,
  pushLeadDataLayerEvent,
} from '../utils/tracking';

interface CostCalculatorCardProps {
  cms: CmsLandingConfig;
  inventory: InventoryItem[];
  jurisdiction: JurisdictionType;
  visaCount: number;
  onJurisdictionChange: (j: JurisdictionType) => void;
  onVisaCountChange: (count: number) => void;
  onComplete: (summary: ThankYouSummary) => void;
}

export function CostCalculatorCard({
  cms,
  inventory,
  jurisdiction,
  visaCount,
  onJurisdictionChange,
  onVisaCountChange,
  onComplete,
}: CostCalculatorCardProps) {
  const [activity, setActivity] = useState<string>(BUSINESS_ACTIVITIES[0]);
  const [fullName, setFullName] = useState('');
  const [countryCode, setCountryCode] = useState(() => detectDefaultCountryCode());
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const breakdown = useMemo(
    () => calculateSetupCost({ jurisdiction, visaCount }, cms),
    [jurisdiction, visaCount, cms]
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = whatsappNumber.trim();

    if (cleanName.length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (cleanPhone.replace(/[^\d]/g, '').length < 6) {
      setErrorMsg('Please enter a valid WhatsApp or phone number.');
      return;
    }

    setSubmitting(true);
    const trackingCode = generateTrackingCode('SBZ');
    const orderId = `ord_${trackingCode.replace('-', '_')}_${Date.now().toString(36)}`;
    const eventId = `evt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    const attr = getStoredAttribution();
    const authority = jurisdiction === 'Mainland' ? 'Dubai Economy (DET)' : 'UAE Free Zone';
    const nowIso = new Date().toISOString();

    const poolId =
      jurisdiction === 'Mainland'
        ? 'pkg_mainland'
        : visaCount === 0
          ? 'pkg_0visa'
          : 'pkg_1visa';
    const matchingPool = inventory.find((item) => item.id === poolId && item.enabled);

    const orderPayload = {
      trackingCode,
      fullName: cleanName.slice(0, 120),
      email: cleanEmail.slice(0, 160),
      countryCode: countryCode.slice(0, 12),
      whatsappNumber: cleanPhone.slice(0, 32),
      jurisdiction,
      authority,
      businessActivity: activity.slice(0, 120),
      packageName: breakdown.packageName.slice(0, 120),
      visaCount,
      estimatedTotalAed: breakdown.totalAed,
      status: 'Quote Locked' as const,
      source: 'cost_calculator',
      sourceType: attr?.sourceType || 'organic',
      leadChannel: attr?.leadChannel || 'Organic / Direct',
      pipedriveSyncStatus: 'pending' as const,
      gclid: (attr?.gclid || '').slice(0, 180),
      gbraid: (attr?.gbraid || '').slice(0, 180),
      wbraid: (attr?.wbraid || '').slice(0, 180),
      gad_source: (attr?.gad_source || '').slice(0, 64),
      utm_source: (attr?.utm_source || '').slice(0, 120),
      utm_medium: (attr?.utm_medium || '').slice(0, 120),
      utm_campaign: (attr?.utm_campaign || '').slice(0, 180),
      utm_term: (attr?.utm_term || '').slice(0, 180),
      landingUrl: (attr?.landingUrl || window.location.href).slice(0, 400),
      referrer: (attr?.referrer || document.referrer || '').slice(0, 400),
      breakdown,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'orders', orderId), orderPayload);
      batch.set(doc(db, 'orderStatus', trackingCode), {
        trackingCode,
        jurisdiction,
        authority,
        packageName: breakdown.packageName.slice(0, 120),
        visaCount,
        status: 'Quote Locked',
        stageIndex: 0,
        createdAt: nowIso,
        updatedAt: nowIso,
      });
      batch.set(doc(db, 'leadEvents', eventId), {
        eventType: 'generate_lead',
        formName: 'cost_calculator',
        trackingCode,
        dealValueAed: breakdown.totalAed,
        sourceType: attr?.sourceType || 'organic',
        leadChannel: attr?.leadChannel || 'Organic / Direct',
        gclid: (attr?.gclid || '').slice(0, 180),
        utm_source: (attr?.utm_source || '').slice(0, 120),
        utm_medium: (attr?.utm_medium || '').slice(0, 120),
        utm_campaign: (attr?.utm_campaign || '').slice(0, 180),
        utm_term: (attr?.utm_term || '').slice(0, 180),
        landingUrl: (attr?.landingUrl || window.location.href).slice(0, 400),
        referrer: (attr?.referrer || document.referrer || '').slice(0, 400),
        createdAt: serverTimestamp(),
      });

      if (matchingPool && matchingPool.available > 0) {
        batch.update(doc(db, 'inventory', matchingPool.id), {
          available: increment(-1),
          updatedAt: nowIso,
        });
      }

      await batch.commit();

      // Trigger low-inventory alert if pool dropped to/below threshold
      if (matchingPool && matchingPool.available - 1 <= matchingPool.lowThreshold) {
        void addDoc(collection(db, 'alerts'), {
          inventoryId: matchingPool.id,
          itemName: matchingPool.name,
          remaining: Math.max(0, matchingPool.available - 1),
          threshold: matchingPool.lowThreshold,
          channel: matchingPool.alertChannel || cms.businessEmail,
          acknowledged: false,
          createdAt: nowIso,
        }).catch((err) => logFirestoreError(err, OperationType.CREATE, 'alerts'));
      }
    } catch (err) {
      logFirestoreError(err, OperationType.WRITE, 'orders/orderStatus/leadEvents');
    }

    // Fire backend notifications & CRM / Pipedrive sync in parallel (non-blocking UX)
    const apiBody = {
      ...orderPayload,
      phone: cleanPhone,
      formName: 'cost_calculator',
      dealValueAed: breakdown.totalAed,
    };

    void Promise.allSettled([
      fetch('/api/leads/send-confirmation-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiBody),
      }),
      fetch('/api/leads/key-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventType: 'generate_lead', ...apiBody }),
      }),
      fetch('/api/pipedrive/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiBody),
      }),
    ]);

    pushLeadDataLayerEvent({
      eventType: 'lead_form_submitted',
      formName: 'cost_calculator',
      trackingCode,
      valueAed: breakdown.totalAed,
    });
    pushLeadDataLayerEvent({
      eventType: 'generate_lead',
      formName: 'cost_calculator',
      trackingCode,
      valueAed: breakdown.totalAed,
    });

    const summary: ThankYouSummary = {
      trackingCode,
      fullName: cleanName,
      email: cleanEmail,
      phone: `${countryCode} ${cleanPhone}`,
      jurisdiction,
      packageName: breakdown.packageName,
      businessActivity: activity,
      visaCount,
      estimatedTotalAed: breakdown.totalAed,
      source: 'cost_calculator',
      breakdown,
    };

    setSubmitting(false);
    onComplete(summary);
  };

  return (
    <div id="calculator" className="glass-card rounded-2xl p-5 sm:p-6 w-full">
      <div className="mb-3.5">
        <h2 className="text-lg sm:text-xl font-bold text-[#007D9E] tracking-tight">
          Instant Setup Cost Calculator
        </h2>
        <p className="text-xs text-slate-600 mt-0.5">
          Live AED &amp; USD breakdown synced with current UAE authority tariffs
        </p>
      </div>

      {/* Jurisdiction Toggle */}
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl mb-3.5" role="group" aria-label="Choose UAE jurisdiction">
        {(['Free Zone', 'Mainland'] as JurisdictionType[]).map((j) => {
          const active = jurisdiction === j;
          return (
            <button
              key={j}
              type="button"
              onClick={() => onJurisdictionChange(j)}
              className={`py-2 px-3 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#007D9E] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#007D9E]'
              }`}
            >
              {j === 'Free Zone' ? 'Free Zone' : 'Mainland (DET)'}
            </button>
          );
        })}
      </div>

      {/* Business Activity */}
      <div className="mb-3">
        <label htmlFor="calc-activity" className="block text-xs font-semibold text-slate-700 mb-1">
          Business Activity
        </label>
        <select
          id="calc-activity"
          value={activity}
          onChange={(e) => setActivity(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#F9602C]/40 focus:border-[#F9602C]"
        >
          {BUSINESS_ACTIVITIES.map((act) => (
            <option key={act} value={act}>
              {act}
            </option>
          ))}
        </select>
      </div>

      {/* Visa Count Slider + Stepper */}
      <div className="mb-3.5">
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="calc-visas" className="text-xs font-semibold text-slate-700">
            2-Year Residency Visas
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onVisaCountChange(Math.max(0, visaCount - 1))}
              aria-label="Decrease visa count"
              className="w-7 h-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-7 text-center text-sm font-bold text-[#007D9E] tabular-nums">
              {visaCount}
            </span>
            <button
              type="button"
              onClick={() => onVisaCountChange(Math.min(10, visaCount + 1))}
              aria-label="Increase visa count"
              className="w-7 h-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <input
          id="calc-visas"
          type="range"
          min={0}
          max={10}
          value={visaCount}
          onChange={(e) => onVisaCountChange(Number(e.target.value))}
          className="w-full sbz-slider bg-slate-200"
          style={{
            background: `linear-gradient(to right, #F9602C ${visaCount * 10}%, #E2E8F0 ${visaCount * 10}%)`,
          }}
        />
        <div className="flex justify-between text-[11px] text-slate-400 mt-1 tabular-nums">
          <span>0 Visas</span>
          <span>5 Visas</span>
          <span>10 Visas</span>
        </div>
      </div>

      {/* Live Itemized Breakdown */}
      <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 mb-3.5 space-y-1.5 text-xs">
        <div className="flex justify-between text-slate-600">
          <span>License Fee</span>
          <span className="font-semibold text-slate-900 tabular-nums">{formatAed(breakdown.licenseFeeAed)}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Establishment &amp; Service Fee</span>
          <span className="font-semibold text-slate-900 tabular-nums">{formatAed(breakdown.establishmentAndServiceAed)}</span>
        </div>
        {breakdown.visaAllocationAed > 0 && (
          <div className="flex justify-between text-slate-600">
            <span>Extra Visa Allocation</span>
            <span className="font-semibold text-slate-900 tabular-nums">{formatAed(breakdown.visaAllocationAed)}</span>
          </div>
        )}
        {breakdown.emiratesIdMedicalAed > 0 && (
          <div className="flex justify-between text-slate-600">
            <span>Emirates ID &amp; Medical Typing</span>
            <span className="font-semibold text-slate-900 tabular-nums">{formatAed(breakdown.emiratesIdMedicalAed)}</span>
          </div>
        )}
        <div className="flex justify-between text-slate-600">
          <span>Corporate Bank Support</span>
          <span className="font-semibold text-emerald-700 tabular-nums">
            {breakdown.bankSupportAed === 0 ? 'Complimentary' : formatAed(breakdown.bankSupportAed)}
          </span>
        </div>
        <div className="pt-2.5 mt-2 border-t border-slate-200 flex items-baseline justify-between">
          <div>
            <span className="text-sm font-bold text-[#007D9E]">Estimated Total</span>
            <span className="block text-[11px] text-slate-500">{breakdown.packageName}</span>
          </div>
          <div className="text-right tabular-nums">
            <span className="text-xl font-extrabold text-[#F9602C]">
              {formatAed(breakdown.totalAed)}
            </span>
            <span className="block text-[11px] text-slate-500">
              ≈ USD {breakdown.totalUsd.toLocaleString('en-US')}
            </span>
          </div>
        </div>
      </div>

      {/* Lead Capture Form */}
      <form onSubmit={handleSubmit} className="space-y-2" noValidate>
        <input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Full Name *"
          aria-label="Full Name"
          required
          className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#F9602C]/40 focus:border-[#F9602C]"
        />
        <div className="grid grid-cols-12 gap-2">
          <select
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            aria-label="Country Dial Code"
            className="col-span-5 rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#F9602C]/40 focus:border-[#F9602C] tabular-nums"
          >
            {COUNTRY_DIAL_CODES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
          <input
            type="tel"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="WhatsApp Number *"
            aria-label="WhatsApp Number"
            required
            className="col-span-7 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#F9602C]/40 focus:border-[#F9602C] tabular-nums"
          />
        </div>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Work or Personal Email *"
          aria-label="Email Address"
          required
          className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#F9602C]/40 focus:border-[#F9602C]"
        />

        {errorMsg && (
          <p className="text-xs font-medium text-red-600" role="alert">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 px-4 rounded-xl bg-[#F9602C] hover:bg-[#DF4D1B] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
        >
          <span>{submitting ? 'Locking Your Estimate...' : 'Lock Estimate & Get Proposal'}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 pt-0.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
          <span>No upfront payment · Instant tracking code issued</span>
        </p>
      </form>
    </div>
  );
}
