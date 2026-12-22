import { MessageCircle } from 'lucide-react';
import { LEGAL_DOCUMENTS } from '../constants';
import type { CmsLandingConfig } from '../types';

type LegalKey = keyof typeof LEGAL_DOCUMENTS;

interface LegalPageProps {
  cms: CmsLandingConfig;
  activeKey: LegalKey;
  onNavigate: (path: string) => void;
}

const LEGAL_KEYS: LegalKey[] = [
  'privacy-policy',
  'terms-of-service',
  'refund-policy',
  'legal-disclaimer',
];

export function LegalPage({ cms, activeKey, onNavigate }: LegalPageProps) {
  const docData = LEGAL_DOCUMENTS[activeKey];
  const waHref = `https://wa.me/${cms.whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
    `Hello Simply Biz Compliance Desk, I have a question regarding your ${docData.title}.`
  )}`;

  return (
    <div className="py-16 bg-[#FAFAFB]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <aside className="lg:col-span-3 space-y-2">
            <p className="text-xs font-semibold text-slate-500 px-3 mb-2">Legal Documentation</p>
            {LEGAL_KEYS.map((key) => {
              const active = key === activeKey;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onNavigate(`/${key}`)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#007D9E] text-white font-semibold'
                      : 'text-slate-700 hover:bg-white border border-transparent hover:border-slate-200'
                  }`}
                >
                  {LEGAL_DOCUMENTS[key].title}
                </button>
              );
            })}

            <div className="mt-6 p-4 rounded-xl bg-white border border-slate-200">
              <p className="text-xs font-semibold text-[#007D9E] mb-1">Compliance Desk</p>
              <p className="text-[11px] text-slate-600 mb-3">
                UAE PDPL &amp; documentation inquiries handled directly on WhatsApp.
              </p>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F9602C] hover:text-[#007D9E]"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WhatsApp Compliance Desk</span>
              </a>
            </div>
          </aside>

          <article className="lg:col-span-9 bg-white rounded-2xl border border-slate-200 p-8 sm:p-10">
            <p className="text-xs text-slate-500 mb-2">
              simplybizuae.com · Last updated {docData.updated}
            </p>
            <h1 className="text-3xl font-extrabold text-[#007D9E] mb-8">{docData.title}</h1>
            <div className="space-y-6">
              {docData.sections.map((s) => (
                <section key={s.heading}>
                  <h2 className="text-base font-bold text-[#007D9E] mb-2">{s.heading}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{s.body}</p>
                </section>
              ))}
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
