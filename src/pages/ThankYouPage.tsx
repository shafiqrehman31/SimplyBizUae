import { useEffect, useState } from 'react';
import { CheckCircle2, Download, MessageCircle } from 'lucide-react';
import type { CmsLandingConfig, ThankYouSummary } from '../types';
import { formatAed } from '../utils/calculator';
import { downloadCompanyProfilePdf } from '../utils/downloadPdf';
import { pushLeadDataLayerEvent } from '../utils/tracking';

interface ThankYouPageProps {
  cms: CmsLandingConfig;
  summary: ThankYouSummary | null;
  onNavigate: (path: string) => void;
}

export function ThankYouPage({ cms, summary, onNavigate }: ThankYouPageProps) {
  const [pdfStatus, setPdfStatus] = useState('');

  useEffect(() => {
    pushLeadDataLayerEvent({
      eventType: 'thank_you_page_view',
      formName: summary?.source || 'unknown',
      trackingCode: summary?.trackingCode || '',
      valueAed: summary?.estimatedTotalAed || 0,
    });
  }, [summary]);

  const handlePdf = async () => {
    const res = await downloadCompanyProfilePdf();
    setPdfStatus(res.ok ? 'Company Profile PDF saved.' : res.error || 'Download failed.');
  };

  const waText = summary
    ? `Hello Simply Biz UAE, my reference tracking code is ${summary.trackingCode}. I just requested a proposal for ${summary.packageName} (${formatAed(summary.estimatedTotalAed)}).`
    : 'Hello Simply Biz UAE, I just submitted an inquiry on simplybizuae.com.';

  return (
    <div className="py-16 lg:py-24 bg-[#FAFAFB]">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 shadow-sm text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-extrabold text-[#007D9E] tracking-tight">
            Your Proposal Request Is Confirmed
          </h1>
          <p className="text-sm text-slate-600 mt-3 leading-relaxed">
            Our Business Bay, Dubai advisory desk has logged your estimate and queued your welcome proposal email.
          </p>

          {summary ? (
            <div className="mt-8 text-left rounded-xl border border-slate-200 bg-[#FAFAFB] p-6 space-y-3 text-sm">
              <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                <span className="text-xs text-slate-500">Tracking Reference</span>
                <span className="text-lg font-extrabold text-[#007D9E] tabular-nums">{summary.trackingCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Founder Name</span>
                <span className="font-semibold text-slate-900">{summary.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Package</span>
                <span className="font-semibold text-slate-900 text-right">{summary.packageName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Jurisdiction &amp; Visas</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {summary.jurisdiction} · {summary.visaCount} Visa{summary.visaCount === 1 ? '' : 's'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Activity</span>
                <span className="font-medium text-slate-800 text-right">{summary.businessActivity}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-slate-200">
                <span className="font-bold text-[#007D9E]">Estimated Total</span>
                <span className="text-lg font-extrabold text-[#F9602C] tabular-nums">
                  {formatAed(summary.estimatedTotalAed)}
                </span>
              </div>
            </div>
          ) : (
            <p className="mt-6 text-xs text-slate-500">
              No active session quote found — use the home page calculator anytime to lock a new estimate.
            </p>
          )}

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href={`https://wa.me/${cms.whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(waText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 px-4 rounded-xl bg-[#F9602C] hover:bg-[#DF4D1B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Follow Up on WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={handlePdf}
              className="py-3 px-4 rounded-xl bg-[#007D9E] hover:bg-[#006580] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download Company Profile</span>
            </button>
          </div>
          {pdfStatus && (
            <p className="text-xs text-slate-600 mt-3" role="status">{pdfStatus}</p>
          )}

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="mt-6 text-xs font-semibold text-slate-500 hover:text-[#007D9E] cursor-pointer"
          >
            Return to Homepage
          </button>
        </div>
      </div>
    </div>
  );
}
