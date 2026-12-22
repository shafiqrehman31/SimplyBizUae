import { useRef, useState, type FormEvent } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { MessageCircle, PhoneCall, RotateCcw, Send, X } from 'lucide-react';
import { db, logFirestoreError, OperationType } from '../firebase';
import { BUSINESS_ACTIVITIES, COUNTRY_DIAL_CODES } from '../constants';
import type { CmsLandingConfig } from '../types';
import {
  detectDefaultCountryCode,
  getStoredAttribution,
  pushLeadDataLayerEvent,
} from '../utils/tracking';
import { generateTrackingCode } from '../utils/calculator';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

const INITIAL_MESSAGE: ChatMessage = {
  role: 'assistant',
  text: 'Hello! I am Zoya, your Simply Biz UAE setup advisor. Ask me about Free Zone vs. Mainland pricing, 2-year investor visas, corporate banking, or UAE tax rules.',
};

export function ZoyaAdvisorWidget({ cms }: { cms: CmsLandingConfig }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'chat' | 'callback'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Inline callback form
  const [cbName, setCbName] = useState('');
  const [cbEmail, setCbEmail] = useState('');
  const [cbCode, setCbCode] = useState(() => detectDefaultCountryCode());
  const [cbPhone, setCbPhone] = useState('');
  const [cbActivity, setCbActivity] = useState<string>(BUSINESS_ACTIVITIES[0]);
  const [cbBusy, setCbBusy] = useState(false);
  const [cbDone, setCbDone] = useState('');
  const [cbError, setCbError] = useState('');

  const listEndRef = useRef<HTMLDivElement>(null);

  const waHref = `https://wa.me/${cms.whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
    'Hello Simply Biz UAE, I was chatting with Zoya and would like direct advisor assistance.'
  )}`;

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', text }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const resp = await fetch('/api/google-bot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages.slice(-6),
        }),
      });
      const data = (await resp.json()) as { reply?: string };
      setMessages([
        ...nextMessages,
        {
          role: 'assistant',
          text:
            data.reply ||
            'Please reach our Dubai desk directly on WhatsApp (+971 52 732 9994) for immediate assistance.',
        },
      ]);
    } catch {
      setMessages([
        ...nextMessages,
        {
          role: 'assistant',
          text: 'Connection was briefly interrupted. Feel free to request a callback or message us directly on WhatsApp (+971 52 732 9994).',
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => listEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    }
  };

  const handleFreshChat = () => {
    setMessages([INITIAL_MESSAGE]);
    setInput('');
    setMode('chat');
  };

  const handleCallbackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setCbError('');
    setCbDone('');
    if (cbName.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cbEmail.trim()) || cbPhone.trim().length < 6) {
      setCbError('Please complete your name, valid email, and phone number.');
      return;
    }

    setCbBusy(true);
    const leadRef = generateTrackingCode('SBZ');
    const attr = getStoredAttribution();
    const nowIso = new Date().toISOString();

    const payload = {
      leadRef,
      trackingCode: leadRef,
      fullName: cbName.trim().slice(0, 120),
      email: cbEmail.trim().toLowerCase().slice(0, 160),
      countryCode: cbCode,
      phone: cbPhone.trim().slice(0, 32),
      jurisdiction: 'Need Advice',
      serviceInterest: cbActivity.slice(0, 120),
      message: 'Callback requested inside Zoya AI Setup Advisor drawer.',
      status: 'New' as const,
      source: 'zoya_callback',
      formName: 'zoya_callback',
      sourceType: attr?.sourceType || 'organic',
      estimatedTotalAed: cms.zeroVisaPriceAed,
      gclid: (attr?.gclid || '').slice(0, 180),
      utm_source: (attr?.utm_source || '').slice(0, 120),
      utm_medium: (attr?.utm_medium || '').slice(0, 120),
      utm_campaign: (attr?.utm_campaign || '').slice(0, 180),
      createdAt: nowIso,
    };

    try {
      await addDoc(collection(db, 'contactInquiries'), payload);
      await addDoc(collection(db, 'leadEvents'), {
        eventType: 'generate_lead',
        formName: 'zoya_callback',
        trackingCode: leadRef,
        dealValueAed: cms.zeroVisaPriceAed,
        sourceType: attr?.sourceType || 'organic',
        leadChannel: attr?.leadChannel || 'Organic / Direct',
        gclid: (attr?.gclid || '').slice(0, 180),
        utm_campaign: (attr?.utm_campaign || '').slice(0, 180),
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      logFirestoreError(err, OperationType.CREATE, 'contactInquiries/zoya_callback');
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
      fetch('/api/pipedrive/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),
    ]);

    pushLeadDataLayerEvent({
      eventType: 'lead_form_submitted',
      formName: 'zoya_callback',
      trackingCode: leadRef,
      valueAed: cms.zeroVisaPriceAed,
    });

    setCbBusy(false);
    setCbDone(`Callback locked (Ref ${leadRef}). A senior advisor will contact you shortly.`);
    setCbName('');
    setCbEmail('');
    setCbPhone('');
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Zoya AI Setup Advisor"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 pl-4 pr-5 py-3 rounded-full bg-[#007D9E] hover:bg-[#006580] text-white shadow-xl border border-white/15 transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <span className="w-7 h-7 rounded-full bg-[#F9602C] flex items-center justify-center text-xs font-bold">
            Z
          </span>
          <span className="text-sm font-semibold whitespace-nowrap">Ask Zoya</span>
        </button>
      )}

      {open && (
        <aside
          aria-label="Zoya — Setup Advisor"
          className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm h-[540px] max-h-[82vh] bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#007D9E] text-white px-4 py-3.5 flex items-center justify-between gap-2 border-b-2 border-[#F9602C]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#F9602C] flex items-center justify-center text-sm font-bold shrink-0">
                Z
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">Zoya — Setup Advisor</p>
                <p className="text-[11px] text-slate-300 truncate">Simply Biz UAE Desk</p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleFreshChat}
                title="Start fresh chat"
                aria-label="Start fresh chat"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Zoya advisor drawer"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1.5 bg-slate-100 border-b border-slate-200">
            <button
              type="button"
              onClick={() => setMode('chat')}
              className={`py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'chat' ? 'bg-white text-[#007D9E] shadow-sm' : 'text-slate-600'
              }`}
            >
              Ask Advisor
            </button>
            <button
              type="button"
              onClick={() => setMode('callback')}
              className={`py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                mode === 'callback' ? 'bg-white text-[#007D9E] shadow-sm' : 'text-slate-600'
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Request Callback</span>
            </button>
          </div>

          {/* Body */}
          {mode === 'chat' ? (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAFAFB]">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        m.role === 'user'
                          ? 'bg-[#007D9E] text-white rounded-br-sm'
                          : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="text-xs text-slate-500 px-1">Zoya is preparing an answer...</div>
                )}
                <div ref={listEndRef} />
              </div>

              <form onSubmit={handleSend} className="p-3 border-t border-slate-200 bg-white flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about costs, visas, or banks..."
                  aria-label="Message Zoya"
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#F9602C]/40 focus:border-[#F9602C]"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="p-2 rounded-lg bg-[#F9602C] hover:bg-[#DF4D1B] text-white disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <form onSubmit={handleCallbackSubmit} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAFAFB]">
              <p className="text-xs text-slate-600 leading-relaxed">
                Leave your details and a senior Dubai advisor will call or WhatsApp you within 15 minutes during business hours.
              </p>
              <input
                type="text"
                value={cbName}
                onChange={(e) => setCbName(e.target.value)}
                placeholder="Full Name *"
                required
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <input
                type="email"
                value={cbEmail}
                onChange={(e) => setCbEmail(e.target.value)}
                placeholder="Email Address *"
                required
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-12 gap-2">
                <select
                  value={cbCode}
                  onChange={(e) => setCbCode(e.target.value)}
                  aria-label="Country code"
                  className="col-span-5 rounded-lg border border-slate-200 bg-white px-2 py-2 text-[11px] tabular-nums"
                >
                  {COUNTRY_DIAL_CODES.map((c) => (
                    <option key={c.code} value={c.code}>{c.code}</option>
                  ))}
                </select>
                <input
                  type="tel"
                  value={cbPhone}
                  onChange={(e) => setCbPhone(e.target.value)}
                  placeholder="WhatsApp / Phone *"
                  required
                  className="col-span-7 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs tabular-nums"
                />
              </div>
              <select
                value={cbActivity}
                onChange={(e) => setCbActivity(e.target.value)}
                aria-label="Business type"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                {BUSINESS_ACTIVITIES.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>

              {cbError && <p className="text-xs text-red-600">{cbError}</p>}
              {cbDone && <p className="text-xs text-emerald-700 font-medium">{cbDone}</p>}

              <button
                type="submit"
                disabled={cbBusy}
                className="w-full py-2.5 rounded-lg bg-[#F9602C] hover:bg-[#DF4D1B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {cbBusy ? 'Submitting...' : 'Request Advisor Callback'}
              </button>
            </form>
          )}

          {/* WhatsApp Escalation Footer */}
          <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Prefer instant human help?</span>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#007D9E] hover:text-[#F9602C]"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>WhatsApp Desk</span>
            </a>
          </div>
        </aside>
      )}
    </>
  );
}
