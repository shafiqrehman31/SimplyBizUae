import type { ReactNode } from 'react';
import { PARTNER_AUTHORITIES } from '../constants';

interface PartnerLogoSpec {
  mark: ReactNode;
  label: string;
  sublabel?: string;
}

const PARTNER_LOGOS: Record<string, PartnerLogoSpec> = {
  'Dubai Economy (DET)': {
    label: 'DET',
    sublabel: 'Dubai Economy',
    mark: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="6" fill="#003E51" />
        <path d="M9 22V12l7-4 7 4v10" fill="none" stroke="#FFFFFF" strokeWidth="2.1" strokeLinejoin="round" />
        <path d="M13 22v-6h6v6" fill="#F9602C" />
        <circle cx="16" cy="11.5" r="1.4" fill="#38BDF8" />
      </svg>
    ),
  },
  'Meydan Free Zone': {
    label: 'MEYDAN',
    sublabel: 'Free Zone',
    mark: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="6" fill="#0F4C5C" />
        <path d="M8 22V11l5 6 3-4 3 4 5-6v11" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8 24.5h16" stroke="#2EC4B6" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  'IFZA Dubai': {
    label: 'IFZA',
    sublabel: 'Dubai',
    mark: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="6" fill="#1E293B" />
        <path d="M10 10h12l-3.5 6L22 22H10l3.5-6L10 10z" fill="#F59E0B" />
        <circle cx="16" cy="16" r="2.2" fill="#1E293B" />
      </svg>
    ),
  },
  DMCC: {
    label: 'DMCC',
    sublabel: 'JLT Dubai',
    mark: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <polygon points="16,3 29,16 16,29 3,16" fill="#007D9E" />
        <polygon points="16,8.5 23.5,16 16,23.5 8.5,16" fill="none" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="16" cy="16" r="2.2" fill="#F9602C" />
      </svg>
    ),
  },
  RAKEZ: {
    label: 'RAKEZ',
    sublabel: 'Economic Zone',
    mark: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="6" fill="#B91C1C" />
        <path d="M10 23V9h7a4.2 4.2 0 010 8.4h-7m5.5 0L21.5 23" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  SHAMS: {
    label: 'SHAMS',
    sublabel: 'Sharjah Media',
    mark: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="6" fill="#0F172A" />
        <circle cx="16" cy="16" r="5" fill="#F9602C" />
        <path d="M16 6.5v3M16 22.5v3M6.5 16h3M22.5 16h3M9.3 9.3l2.1 2.1M20.6 20.6l2.1 2.1M22.7 9.3l-2.1 2.1M11.4 20.6l-2.1 2.1" stroke="#FDBA74" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  'Ajman Free Zone': {
    label: 'AFZ',
    sublabel: 'Ajman Free Zone',
    mark: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="6" fill="#0284C7" />
        <path d="M7 21c3.5-8 8-12 16-12-2.5 5-4 9-5 12H7z" fill="#FFFFFF" />
        <path d="M7 24h18" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  DAFZA: {
    label: 'DAFZA',
    sublabel: 'Airport Free Zone',
    mark: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="6" fill="#1D4ED8" />
        <path d="M7 20l18-7-7 11-3.5-3.5L7 20z" fill="#FFFFFF" />
        <circle cx="22.5" cy="10.5" r="1.8" fill="#F9602C" />
      </svg>
    ),
  },
  'Dubai South': {
    label: 'DUBAI SOUTH',
    sublabel: 'Aviation & Logistics',
    mark: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="6" fill="#006580" />
        <path d="M8 10h16L16 24 8 10z" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M12 10l4 7.5 4-7.5" fill="#F9602C" />
      </svg>
    ),
  },
  ADGM: {
    label: 'ADGM',
    sublabel: 'Abu Dhabi Global',
    mark: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="6" fill="#0F172A" />
        <path d="M7 22h18M9 19v-7M14 19v-7M18 19v-7M23 19v-7M7 11l9-4 9 4" fill="none" stroke="#38BDF8" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  'Wio Business': {
    label: 'wio',
    sublabel: 'Business',
    mark: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="8" fill="#4F46E5" />
        <path d="M8 11l3.5 10L16 13l4.5 8L24 11" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  'Mashreq NeoBiz': {
    label: 'mashreq',
    sublabel: 'NeoBiz',
    mark: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="6" fill="#F9602C" />
        <path d="M8 22V10l8 7 8-7v12" fill="none" stroke="#FFFFFF" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  RAKBANK: {
    label: 'RAKBANK',
    sublabel: 'Corporate',
    mark: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="6" fill="#DC2626" />
        <path d="M9 22V10h8.5c2.2 0 3.8 1.4 3.8 3.5S19.7 17 17.5 17H9m6.5 0L22 22" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="9" y="23.5" width="14" height="1.8" rx="0.9" fill="#FDE047" />
      </svg>
    ),
  },
  'Emirates NBD': {
    label: 'Emirates NBD',
    sublabel: 'Banking',
    mark: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="6" fill="#003366" />
        <path d="M8 21c3-8 10-12 16-8-3 8-10 12-16 8z" fill="#007D9E" />
        <path d="M10 13c5-3 10-1 13 4" fill="none" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    ),
  },
};

export function PartnerMarquee() {
  const doubled = [...PARTNER_AUTHORITIES, ...PARTNER_AUTHORITIES];

  return (
    <section
      aria-label="UAE authority and banking ecosystem partners"
      className="bg-white border-y border-slate-200/80 py-10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-7">
        <p className="text-center text-sm font-medium text-slate-500">
          Authorized pathways across leading UAE Free Zones, Dubai Economy (DET) &amp; partner corporate banks
        </p>
      </div>
      <div className="sbz-marquee-wrapper relative overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-white to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-white to-transparent z-10" />
        <div className="sbz-marquee-track items-center gap-6 sm:gap-8 px-6">
          {doubled.map((name, idx) => {
            const spec = PARTNER_LOGOS[name];
            return (
              <div
                key={`${name}-${idx}`}
                className="group inline-flex items-center gap-4 min-w-[240px] sm:min-w-[300px] px-6 sm:px-8 py-4 sm:py-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 hover:bg-white hover:border-[#007D9E]/40 hover:shadow-sm transition-all whitespace-nowrap shrink-0 select-none"
                title={name}
              >
                {spec?.mark}
                <span className="flex flex-col leading-tight">
                  <span className="text-lg sm:text-xl font-extrabold text-slate-800 group-hover:text-[#007D9E] transition-colors tracking-tight">
                    {spec?.label || name}
                  </span>
                  {spec?.sublabel && (
                    <span className="text-xs font-medium text-slate-500 mt-0.5">
                      {spec.sublabel}
                    </span>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
