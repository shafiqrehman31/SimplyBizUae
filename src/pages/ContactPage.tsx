import { useState, type FormEvent } from 'react';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { db, logFirestoreError, OperationType } from '../firebase';
import { COUNTRY_DIAL_CODES } from '../constants';
import type { CmsLandingConfig, JurisdictionType, ThankYouSummary } from '../types';
import { calculateSetupCost, generateTrackingCode } from '../utils/calculator';
import {
  detectDefaultCountryCode,
  getStoredAttribution,
  pushLeadDataLayerEvent,
} from '../utils/tracking';

interface ContactPageProps {
  cms: CmsLandingConfig;
  onComplete: (summary: ThankYouSummary) => void;
}

export function ContactPage({ cms, onComplete }: ContactPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState(() => detectDefaultCountryCode());
  const [phone, setPhone] = useState('');
  const [jurisdiction, setJurisdiction] = useState('All UAE Free Zones');
  const [serviceInterest, setServiceInterest] = useState('Company Formation');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();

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
    const orderId = `ord_ct_${trackingCode.replace('-', '_')}_${Date.now().toString(36)}`;
    const inquiryId = `inq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    const eventId = `evt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    const attr = getStoredAttribution();
    const nowIso = new Date().toISOString();

    const mappedJurisdiction: JurisdictionType = jurisdiction.toLowerCase().includes('mainland')
      ? 'Mainland'
      : 'Free Zone';
    const inferredVisas = serviceInterest.toLowerCase().includes('visa') ? 1 : 0;
    const breakdown = calculateSetupCost(
      { jurisdiction: mappedJurisdiction, visaCount: inferredVisas },
      cms
    );
    const authority = mappedJurisdiction === 'Mainland' ? 'Dubai Economy (DET)' : 'UAE Free Zone';

    const inquiryDoc = {
      leadRef: trackingCode,
      fullName: cleanName.slice(0, 120),
      email: cleanEmail.slice(0, 160),
      countryCode: countryCode.slice(0, 12),
      phone: cleanPhone.slice(0, 32),
      jurisdiction: jurisdiction.slice(0, 80),
      serviceInterest: serviceInterest.slice(0, 160),
      message: message.trim().slice(0, 2000),
      status: 'New' as const,
      source: 'contact_proposal',
      sourceType: attr?.sourceType || 'organic',
      estimatedTotalAed: breakdown.totalAed,
      gclid: (attr?.gclid || '').slice(0, 180),
      utm_source: (attr?.utm_source || '').slice(0, 120),
      utm_medium: (attr?.utm_medium || '').slice(0, 120),
      utm_campaign: (attr?.utm_campaign || '').slice(0, 180),
      utm_term: (attr?.utm_term || '').slice(0, 180),
      landingUrl: (attr?.landingUrl || window.location.href).slice(0, 400),
      referrer: (attr?.referrer || document.referrer || '').slice(0, 400),
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'contactInquiries', inquiryId), inquiryDoc);
      batch.set(doc(db, 'orders', orderId), {
        trackingCode,
        fullName: cleanName.slice(0, 120),
        email: cleanEmail.slice(0, 160),
        countryCode: countryCode.slice(0, 12),
        whatsappNumber: cleanPhone.slice(0, 32),
        jurisdiction: mappedJurisdiction,
        authority,
        businessActivity: serviceInterest.slice(0, 120),
        packageName: breakdown.packageName.slice(0, 120),
        visaCount: inferredVisas,
        estimatedTotalAed: breakdown.totalAed,
        status: 'Quote Locked',
        notes: message.trim().slice(0, 1200),
        source: 'contact_proposal',
        sourceType: attr?.sourceType || 'organic',
        leadChannel: attr?.leadChannel || 'Organic / Direct',
        pipedriveSyncStatus: 'pending',
        gclid: (attr?.gclid || '').slice(0, 180),
        utm_source: (attr?.utm_source || '').slice(0, 120),
        utm_medium: (attr?.utm_medium || '').slice(0, 120),
        utm_campaign: (attr?.utm_campaign || '').slice(0, 180),
        utm_term: (attr?.utm_term || '').slice(0, 180),
        landingUrl: (attr?.landingUrl || window.location.href).slice(0, 400),
        referrer: (attr?.referrer || document.referrer || '').slice(0, 400),
        breakdown,
        createdAt: nowIso,
        updatedAt: nowIso,
      });
      batch.set(doc(db, 'orderStatus', trackingCode), {
        trackingCode,
        jurisdiction: mappedJurisdiction,
        authority,
        packageName: breakdown.packageName.slice(0, 120),
        visaCount: inferredVisas,
        status: 'Quote Locked',
        stageIndex: 0,
        createdAt: nowIso,
        updatedAt: nowIso,
      });
      batch.set(doc(db, 'leadEvents', eventId), {
        eventType: 'generate_lead',
        formName: 'contact_proposal',
        trackingCode,
        dealValueAed: breakdown.totalAed,
        sourceType: attr?.sourceType || 'organic',
        leadChannel: attr?.leadChannel || 'Organic / Direct',
        gclid: (attr?.gclid || '').slice(0, 180),
        utm_source: (attr?.utm_source || '').slice(0, 120),
        utm_campaign: (attr?.utm_campaign || '').slice(0, 180),
        createdAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (err) {
      logFirestoreError(err, OperationType.WRITE, 'contactInquiries/orders/orderStatus');
    }

    const apiBody = {
      ...inquiryDoc,
      trackingCode,
      formName: 'contact_proposal',
      packageName: breakdown.packageName,
      businessActivity: serviceInterest,
      visaCount: inferredVisas,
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
      formName: 'contact_proposal',
      trackingCode,
      valueAed: breakdown.totalAed,
    });
    pushLeadDataLayerEvent({
      eventType: 'generate_lead',
      formName: 'contact_proposal',
      trackingCode,
      valueAed: breakdown.totalAed,
    });

    setSubmitting(false);
    onComplete({
      trackingCode,
      fullName: cleanName,
      email: cleanEmail,
      phone: `${countryCode} ${cleanPhone}`,
      jurisdiction: mappedJurisdiction,
      packageName: breakdown.packageName,
      businessActivity: serviceInterest,
      visaCount: inferredVisas,
      estimatedTotalAed: breakdown.totalAed,
      source: 'contact_proposal',
      breakdown,
    });
  };

  return (
    <div className="py-16 lg:py-20 bg-[#FAFAFB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-semibold text-[#F9602C] mb-2">Contact Simply Biz UAE</p>
              <h1 className="text-4xl font-extrabold text-[#007D9E] tracking-tight">
                Request Your Written Dubai Setup Proposal
              </h1>
              <p className="text-sm text-slate-600 mt-4 leading-relaxed">
                Receive a line-by-line authority and service fee breakdown, Year 2 renewal estimate, and corporate banking checklist directly to your email and WhatsApp.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#F9602C] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#007D9E]">Dubai Office</p>
                  <p className="text-slate-600 text-xs mt-0.5">{cms.officeAddress}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#F9602C] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#007D9E]">Phone &amp; WhatsApp</p>
                  <p className="text-slate-600 text-xs mt-0.5 tabular-nums">{cms.phoneDisplay}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#F9602C] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#007D9E]">Email</p>
                  <p className="text-slate-600 text-xs mt-0.5">{cms.businessEmail}</p>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <a
                  href={`https://wa.me/${cms.whatsappNumber.replace(/[^\d]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#007D9E] hover:bg-[#006580] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Open WhatsApp Instant Desk</span>
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-7 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-[#007D9E] mb-6">Tell Us About Your Business</h2>
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ct-name" className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name *</label>
                  <input
                    id="ct-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F9602C]/40 focus:border-[#F9602C]"
                  />
                </div>
                <div>
                  <label htmlFor="ct-email" className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address *</label>
                  <input
                    id="ct-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F9602C]/40 focus:border-[#F9602C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-12 gap-3">
                <div className="col-span-5 sm:col-span-4">
                  <label htmlFor="ct-code" className="block text-xs font-semibold text-slate-700 mb-1.5">Country Code</label>
                  <select
                    id="ct-code"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-2.5 text-xs tabular-nums focus:outline-none focus:ring-2 focus:ring-[#F9602C]/40 focus:border-[#F9602C]"
                  >
                    {COUNTRY_DIAL_CODES.map((c) => (
                      <option key={c.code} value={c.code}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-7 sm:col-span-8">
                  <label htmlFor="ct-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">WhatsApp / Phone *</label>
                  <input
                    id="ct-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#F9602C]/40 focus:border-[#F9602C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ct-jurisdiction" className="block text-xs font-semibold text-slate-700 mb-1.5">Jurisdiction</label>
                  <select
                    id="ct-jurisdiction"
                    value={jurisdiction}
                    onChange={(e) => setJurisdiction(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F9602C]/40 focus:border-[#F9602C]"
                  >
                    <option>All UAE Free Zones</option>
                    <option>Dubai Mainland (DET)</option>
                    <option>Need Advice</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ct-service" className="block text-xs font-semibold text-slate-700 mb-1.5">Service Interest</label>
                  <select
                    id="ct-service"
                    value={serviceInterest}
                    onChange={(e) => setServiceInterest(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F9602C]/40 focus:border-[#F9602C]"
                  >
                    <option>Company Formation</option>
                    <option>Free Zone + Investor Visa</option>
                    <option>Dubai Mainland LLC</option>
                    <option>Corporate Bank Onboarding</option>
                    <option>Corporate Tax &amp; VAT Registration</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="ct-message" className="block text-xs font-semibold text-slate-700 mb-1.5">Message / Activity Details</label>
                <textarea
                  id="ct-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your planned business activity, expected visas, or preferred timeline..."
                  className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F9602C]/40 focus:border-[#F9602C]"
                />
              </div>

              {errorMsg && (
                <p className="text-xs font-medium text-red-600" role="alert">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 rounded-xl bg-[#F9602C] hover:bg-[#DF4D1B] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <span>{submitting ? 'Sending Inquiry...' : 'Submit Inquiry & Receive Proposal'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
