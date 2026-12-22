import { useState, type FormEvent } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { ArrowRight, Search } from 'lucide-react';
import { db, logFirestoreError, OperationType } from '../firebase';
import { COUNTRY_DIAL_CODES } from '../constants';
import type { BlogPost, CmsLandingConfig } from '../types';
import { generateTrackingCode } from '../utils/calculator';
import {
  detectDefaultCountryCode,
  getStoredAttribution,
  pushLeadDataLayerEvent,
} from '../utils/tracking';

interface GuidesPageProps {
  cms: CmsLandingConfig;
  posts: BlogPost[];
  onReadArticle: (post: BlogPost) => void;
}

export function GuidesPage({ cms, posts, onReadArticle }: GuidesPageProps) {
  const [queryText, setQueryText] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState(() => detectDefaultCountryCode());
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [doneMsg, setDoneMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const filtered = posts
    .filter((p) => p.status === 'published')
    .filter((p) => {
      if (!queryText.trim()) return true;
      const q = queryText.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q)
      );
    });

  const handleCallback = async (e: FormEvent) => {
    e.preventDefault();
    setErrMsg('');
    setDoneMsg('');
    if (fullName.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || phone.trim().length < 6) {
      setErrMsg('Please fill in your name, email, and phone number.');
      return;
    }

    setBusy(true);
    const leadRef = generateTrackingCode('SBZ');
    const attr = getStoredAttribution();
    const payload = {
      leadRef,
      trackingCode: leadRef,
      fullName: fullName.trim().slice(0, 120),
      email: email.trim().toLowerCase().slice(0, 160),
      countryCode,
      phone: phone.trim().slice(0, 32),
      jurisdiction: 'Need Advice',
      serviceInterest: 'Consultation Desk Callback',
      message: 'Submitted via Founder Guides consultation callback desk.',
      status: 'New' as const,
      source: 'consultation_desk',
      formName: 'consultation_desk',
      sourceType: attr?.sourceType || 'organic',
      estimatedTotalAed: cms.zeroVisaPriceAed,
      gclid: (attr?.gclid || '').slice(0, 180),
      utm_campaign: (attr?.utm_campaign || '').slice(0, 180),
      createdAt: new Date().toISOString(),
    };

    try {
      await addDoc(collection(db, 'contactInquiries'), payload);
      await addDoc(collection(db, 'leadEvents'), {
        eventType: 'generate_lead',
        formName: 'consultation_desk',
        trackingCode: leadRef,
        dealValueAed: cms.zeroVisaPriceAed,
        sourceType: attr?.sourceType || 'organic',
        leadChannel: attr?.leadChannel || 'Organic / Direct',
        gclid: (attr?.gclid || '').slice(0, 180),
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      logFirestoreError(err, OperationType.CREATE, 'contactInquiries/consultation_desk');
    }

    void Promise.allSettled([
      fetch('/api/leads/send-confirmation-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),
      fetch('/api/leads/key-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventType: 'generate_lead', ...payload }),
      }),
    ]);

    pushLeadDataLayerEvent({
      eventType: 'lead_form_submitted',
      formName: 'consultation_desk',
      trackingCode: leadRef,
      valueAed: cms.zeroVisaPriceAed,
    });

    setBusy(false);
    setDoneMsg(`Callback request received (Ref ${leadRef}).`);
    setFullName('');
    setEmail('');
    setPhone('');
  };

  return (
    <div className="py-16 lg:py-20 bg-[#FAFAFB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-semibold text-[#F9602C] mb-2">Guides &amp; Insights</p>
          <h1 className="text-4xl font-extrabold text-[#007D9E] tracking-tight">
            UAE Business Setup &amp; Compliance Library
          </h1>
          <p className="text-base text-slate-600 mt-3 leading-relaxed">
            Practical guides written by our Business Bay licensing, visa, and banking specialists.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Library */}
          <div className="lg:col-span-8 space-y-6">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search guides (e.g., Mainland, banking, tax)..."
                aria-label="Search guides"
                className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#F9602C]/40 focus:border-[#F9602C]"
              />
            </div>

            {filtered.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                No published guides matched your search.
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((post) => (
                  <article key={post.id} className="bg-white rounded-2xl border border-slate-200 p-6">
                    <p className="text-xs text-slate-500 mb-2">
                      {post.category} · {post.readTime} · {post.publishedAt}
                    </p>
                    <h2 className="text-xl font-bold text-[#007D9E] mb-2">{post.title}</h2>
                    <p className="text-sm text-slate-600 leading-relaxed mb-4">{post.excerpt}</p>
                    <button
                      type="button"
                      onClick={() => onReadArticle(post)}
                      className="text-sm font-semibold text-[#F9602C] hover:text-[#007D9E] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Read Full Guide</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Right Consultation Callback Desk */}
          <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 lg:sticky lg:top-28">
            <h2 className="text-lg font-bold text-[#007D9E] mb-1">Consultation Callback Desk</h2>
            <p className="text-xs text-slate-600 mb-5 leading-relaxed">
              Have a specific activity or banking question? Request a 15-minute call from our Dubai desk.
            </p>
            <form onSubmit={handleCallback} className="space-y-3">
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name *"
                required
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address *"
                required
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <div className="grid grid-cols-12 gap-2">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  aria-label="Country dial code"
                  className="col-span-5 rounded-lg border border-slate-200 px-2 py-2.5 text-xs tabular-nums"
                >
                  {COUNTRY_DIAL_CODES.map((c) => (
                    <option key={c.code} value={c.code}>{c.code}</option>
                  ))}
                </select>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp *"
                  required
                  className="col-span-7 rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm tabular-nums"
                />
              </div>
              {errMsg && <p className="text-xs text-red-600">{errMsg}</p>}
              {doneMsg && <p className="text-xs text-emerald-700 font-medium">{doneMsg}</p>}
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 rounded-xl bg-[#F9602C] hover:bg-[#DF4D1B] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Requesting...' : 'Request Callback'}
              </button>
            </form>
          </aside>
        </div>
      </div>
    </div>
  );
}
