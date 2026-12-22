import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { CmsLandingConfig, JurisdictionType } from '../types';
import { formatAed } from '../utils/calculator';

interface MainlandPageProps {
  cms: CmsLandingConfig;
  onSelectInCalculator: (jurisdiction: JurisdictionType, visas: number) => void;
  onNavigate: (path: string) => void;
}

const BENEFITS = [
  '100% foreign ownership for most commercial and professional Dubai LLC activities',
  'Direct onshore trading across Dubai and all seven Emirates without a distributor',
  'Eligibility to bid on UAE government and semi-government tenders',
  'Open physical retail storefronts, clinics, warehouses, or Business Bay offices',
  'Flexible employee visa quota scaling tied to leased office space (Ejari)',
  'Complimentary corporate bank KYC pre-vetting included with Simply Biz',
];

export function MainlandPage({ cms, onSelectInCalculator, onNavigate }: MainlandPageProps) {
  return (
    <div className="py-16 lg:py-20 bg-[#FAFAFB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-semibold text-[#F9602C] mb-2">Dubai Economy &amp; Tourism (DET)</p>
            <h1 className="text-4xl font-extrabold text-[#007D9E] tracking-tight" style={{ textWrap: 'balance' }}>
              Dubai Mainland (DET) Company Formation with Full Onshore Freedom
            </h1>
            <p className="text-base text-slate-600 mt-4 leading-relaxed">
              Launch a 100% foreign-owned LLC in Dubai Mainland with direct market access, scalable residency quotas, and transparent authority fee receipts.
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {BENEFITS.map((b) => (
                <div key={b} className="flex items-start gap-2.5 text-sm text-slate-700 bg-white border border-slate-200 rounded-xl p-4">
                  <CheckCircle2 className="w-4 h-4 text-[#F9602C] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{b}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="rounded-2xl overflow-hidden border border-slate-200 h-52 bg-slate-100">
              <img
                src="/src/assets/images/business_bay_office_1797952638333.jpg"
                alt="Dubai Mainland advisory office"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="bg-[#007D9E] text-white rounded-2xl p-7 flex-1 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs font-semibold text-[#FFE5DC] mb-1">Synced Live with CMS</p>
                <h2 className="text-2xl font-bold">Dubai Mainland Instant Setup (DET)</h2>
                <p className="text-4xl font-extrabold mt-4 tabular-nums">
                  {formatAed(cms.mainlandPriceAed)}
                </p>
                <p className="text-xs text-slate-300 mt-1">
                  First-year baseline LLC license estimate · Year 2 renewal AED 9,000 – 12,500
                </p>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => onSelectInCalculator('Mainland', 0)}
                  className="w-full py-3 px-4 rounded-xl bg-[#F9602C] hover:bg-[#DF4D1B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Customize in Cost Calculator</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="w-full py-3 px-4 rounded-xl border border-white/25 hover:bg-white/10 text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  Request Written DET Proposal
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
