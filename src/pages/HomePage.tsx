import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ShieldCheck,
  Star,
} from 'lucide-react';
import type {
  BlogPost,
  CmsLandingConfig,
  InventoryItem,
  JurisdictionType,
  ThankYouSummary,
} from '../types';
import { FAQS, OPTIONAL_ADDONS } from '../constants';
import { buildFeeSplitRows, formatAed } from '../utils/calculator';
import { CostCalculatorCard } from '../components/CostCalculatorCard';
import { PartnerMarquee } from '../components/PartnerMarquee';
import { TrackerSection } from '../components/TrackerSection';

interface HomePageProps {
  cms: CmsLandingConfig;
  inventory: InventoryItem[];
  blogPosts: BlogPost[];
  calcJurisdiction: JurisdictionType;
  calcVisaCount: number;
  onCalcJurisdictionChange: (j: JurisdictionType) => void;
  onCalcVisaCountChange: (v: number) => void;
  onQuoteComplete: (summary: ThankYouSummary) => void;
  onSelectPackage: (j: JurisdictionType, visas: number) => void;
  onReadArticle: (post: BlogPost) => void;
  onNavigate: (path: string) => void;
  onJumpSection: (id: string) => void;
}

const PROCESS_STEPS = [
  {
    num: '01.',
    title: 'Consultation & Activity Fit',
    desc: 'Confirm the exact UAE Free Zone or Dubai Mainland (DET) activity code, visa quota, and Year 2 renewal range.',
  },
  {
    num: '02.',
    title: 'KYC & Authority Filing',
    desc: 'Submit passport copies, reserve three trade name choices, and complete electronic portal submission.',
  },
  {
    num: '03.',
    title: '48-Hour E-License Issue',
    desc: 'Receive your digital Trade License, Certificate of Incorporation, and Memorandum of Association (MOA).',
  },
  {
    num: '04.',
    title: 'Visa, EID & Bank Support',
    desc: 'Complete medical fitness, Emirates ID biometrics, residency stamping, and pre-vetted bank onboarding.',
  },
];

function monogram(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export function HomePage({
  cms,
  inventory,
  blogPosts,
  calcJurisdiction,
  calcVisaCount,
  onCalcJurisdictionChange,
  onCalcVisaCountChange,
  onQuoteComplete,
  onSelectPackage,
  onReadArticle,
  onNavigate,
  onJumpSection,
}: HomePageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const feeRows = buildFeeSplitRows(cms);

  const pool0 = inventory.find((i) => i.id === 'pkg_0visa');
  const pool1 = inventory.find((i) => i.id === 'pkg_1visa');
  const poolMain = inventory.find((i) => i.id === 'pkg_mainland');

  const packages = [
    {
      id: 'pkg_0visa',
      name: '0-Visa Free Zone License',
      priceAed: cms.zeroVisaPriceAed,
      jurisdiction: 'Free Zone' as JurisdictionType,
      visas: 0,
      available: pool0?.available,
      subtitle: 'Remote digital founders, consultants & holding entities',
      features: [
        '100% foreign ownership & repatriation',
        'Trade license issued in ~48 hours',
        'Lease agreement & virtual office address',
        'Up to 3 combined business activities',
      ],
      highlight: false,
    },
    {
      id: 'pkg_1visa',
      name: '1-Visa Free Zone (All-Inclusive)',
      priceAed: cms.oneVisaPriceAed,
      jurisdiction: 'Free Zone' as JurisdictionType,
      visas: 1,
      available: pool1?.available,
      subtitle: 'Complete residency visa + corporate banking pack',
      features: [
        'Trade license + Establishment Card + E-Channel',
        '1x 2-Year UAE Investor Residency Visa',
        'Medical fitness & Emirates ID typing',
        'Complimentary Wio / Mashreq KYC pre-vetting',
      ],
      highlight: true,
    },
    {
      id: 'pkg_mainland',
      name: 'Dubai Mainland Instant Setup (DET)',
      priceAed: cms.mainlandPriceAed,
      jurisdiction: 'Mainland' as JurisdictionType,
      visas: 0,
      available: poolMain?.available,
      subtitle: 'Trade directly across Dubai & bid on UAE contracts',
      features: [
        '100% foreign-owned Dubai LLC license',
        'Full onshore UAE market & retail access',
        'Unlimited visa eligibility with Ejari lease',
        'Complimentary corporate bank KYC review',
      ],
      highlight: false,
    },
  ];

  const publishedPosts = blogPosts.filter((p) => p.status === 'published').slice(0, 3);

  return (
    <div>
      {/* 1. HERO SECTION + EMBEDDED CALCULATOR */}
      <section className="relative overflow-hidden bg-[#FAFAFB] border-b border-slate-200/70">
        {/* Crisp Dubai Skyline Backdrop with measured high-key scrim */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <img
            src="/src/assets/images/dubai_skyline_hero_1797952640076.jpg"
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-[0.16]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#FAFAFB]/80 via-[#FAFAFB]/65 to-[#FAFAFB]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Editorial Proposition */}
            <div className="lg:col-span-7 pt-1 lg:pt-6 space-y-5">
              {cms.promoNotice && (
                <p className="text-xs font-semibold text-[#F9602C]">
                  {cms.promoNotice}
                </p>
              )}

              <h1
                className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-[#007D9E] leading-[1.08] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                {cms.heroHeadline}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                {cms.heroSubheadline}
              </p>

              {/* CTA Row */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onJumpSection('packages')}
                  className="px-6 py-3 rounded-xl bg-[#007D9E] hover:bg-[#006580] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Compare Packages</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="px-6 py-3 rounded-xl border border-slate-300 bg-white/90 hover:bg-white text-[#007D9E] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Request Written Proposal
                </button>
              </div>

              {/* Quick Section Links */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600 pt-2">
                <button type="button" onClick={() => onJumpSection('fee-split')} className="hover:text-[#F9602C] transition-colors cursor-pointer">
                  Fee Split Table
                </button>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <button type="button" onClick={() => onJumpSection('our-process')} className="hover:text-[#F9602C] transition-colors cursor-pointer">
                  4-Step Process
                </button>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <button type="button" onClick={() => onJumpSection('tracker')} className="hover:text-[#F9602C] transition-colors cursor-pointer">
                  Live Tracker
                </button>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <button type="button" onClick={() => onNavigate('/banking')} className="hover:text-[#F9602C] transition-colors cursor-pointer">
                  Corporate Banking
                </button>
              </div>

              {/* Trust Summary & Key Numbers */}
              <div className="pt-6 border-t border-slate-200/80 grid grid-cols-2 sm:grid-cols-3 gap-6 max-w-xl">
                <div>
                  <p className="text-2xl font-extrabold text-[#007D9E] tabular-nums">48 Hours</p>
                  <p className="text-xs text-slate-500 mt-0.5">Typical E-License issue</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-[#007D9E] tabular-nums">
                    {formatAed(cms.zeroVisaPriceAed)}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Starting Free Zone fee</p>
                </div>
                {cms.showGoogleReviews && (
                  <div>
                    <p className="text-2xl font-extrabold text-[#007D9E] inline-flex items-center gap-1.5 tabular-nums">
                      <span>{cms.googleRating.toFixed(1)}</span>
                      <Star className="w-5 h-5 fill-[#F9602C] text-[#F9602C]" aria-hidden="true" />
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {cms.googleReviewCount}+ founder reviews
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Embedded Instant Setup Cost Calculator */}
            <div className="lg:col-span-5 w-full">
              <CostCalculatorCard
                cms={cms}
                inventory={inventory}
                jurisdiction={calcJurisdiction}
                visaCount={calcVisaCount}
                onJurisdictionChange={onCalcJurisdictionChange}
                onVisaCountChange={onCalcVisaCountChange}
                onComplete={onQuoteComplete}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. PARTNER & AUTHORITY MARQUEE */}
      <PartnerMarquee />

      {/* 3. PACKAGES & PRICING CARDS */}
      <section id="packages" className="scroll-mt-28 py-20 bg-[#FAFAFB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-[#F9602C] mb-2">Packages &amp; Pricing</p>
            <h2 className="text-3xl font-bold text-[#007D9E] tracking-tight" style={{ textWrap: 'balance' }}>
              Three Transparent Setup Packages Built Around Your Goals
            </h2>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              Click any package to pre-load it into the Instant Cost Calculator with real-time slot availability.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {packages.map((pkg) => (
              <article
                key={pkg.id}
                className={`rounded-2xl p-7 flex flex-col justify-between transition-all ${
                  pkg.highlight
                    ? 'bg-[#007D9E] text-white shadow-xl border border-[#007D9E]'
                    : 'bg-white text-slate-900 border border-slate-200 hover:border-[#007D9E]/30'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3 text-xs">
                    <span className={pkg.highlight ? 'text-[#FFE5DC] font-semibold' : 'text-slate-500 font-medium'}>
                      {pkg.jurisdiction} {pkg.highlight ? '· Most Popular' : ''}
                    </span>
                    {typeof pkg.available === 'number' && (
                      <span className={`tabular-nums ${pkg.highlight ? 'text-white/90' : 'text-slate-500'}`}>
                        {pkg.available} slots left
                      </span>
                    )}
                  </div>
                  <h3 className={`text-xl font-bold ${pkg.highlight ? 'text-white' : 'text-[#007D9E]'}`}>
                    {pkg.name}
                  </h3>
                  <p className={`text-xs mt-1.5 leading-relaxed ${pkg.highlight ? 'text-white/85' : 'text-slate-600'}`}>
                    {pkg.subtitle}
                  </p>
                  <div className="mt-6 mb-6 pb-5 border-b border-current/15">
                    <span className={`text-3xl font-extrabold tabular-nums ${pkg.highlight ? 'text-white' : 'text-[#007D9E]'}`}>
                      {formatAed(pkg.priceAed)}
                    </span>
                    <span className={`block text-xs mt-1 ${pkg.highlight ? 'text-white/85' : 'text-slate-500'}`}>
                      First-year indicative total (receipts itemized)
                    </span>
                  </div>
                  <ul className="space-y-2.5 text-sm mb-8">
                    {pkg.features.map((feat) => (
                      <li key={feat} className={`flex items-start gap-2 ${pkg.highlight ? 'text-white' : 'text-slate-700'}`}>
                        <ShieldCheck
                          className={`w-4 h-4 mt-0.5 shrink-0 ${pkg.highlight ? 'text-[#FFE5DC]' : 'text-[#F9602C]'}`}
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectPackage(pkg.jurisdiction, pkg.visas)}
                  className={`w-full py-3 px-4 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    pkg.highlight
                      ? 'bg-[#F9602C] hover:bg-[#DF4D1B] text-white'
                      : 'bg-[#007D9E] hover:bg-[#006580] text-white'
                  }`}
                >
                  Select &amp; Customize in Calculator
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. TRANSPARENT AUTHORITY VS SERVICE FEE SPLIT + OPTIONAL ADD-ONS */}
      <section id="fee-split" className="scroll-mt-28 py-20 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold text-[#F9602C] mb-2">Zero Hidden Markups</p>
              <h2 className="text-3xl font-bold text-[#007D9E] tracking-tight mb-3">
                Authority vs. Service Fee Split
              </h2>
              <p className="text-sm text-slate-600 mb-7 leading-relaxed">
                Every dirham is split clearly between official UAE government/authority tariffs and Simply Biz’s fixed incorporation fee. Syncs live with CMS pricing.
              </p>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-[#FAFAFB]">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                      <th className="py-3.5 px-4">Package</th>
                      <th className="py-3.5 px-4 text-right">Authority Fee</th>
                      <th className="py-3.5 px-4 text-right">Service Fee</th>
                      <th className="py-3.5 px-4 text-right">Total AED</th>
                      <th className="py-3.5 px-4 text-right">Year 2 Renewal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 bg-white">
                    {feeRows.map((row) => (
                      <tr key={row.name} className="hover:bg-slate-50/80">
                        <td className="py-4 px-4 font-semibold text-[#007D9E]">{row.name}</td>
                        <td className="py-4 px-4 text-right text-slate-600 tabular-nums">{formatAed(row.authorityFee)}</td>
                        <td className="py-4 px-4 text-right text-slate-600 tabular-nums">{formatAed(row.serviceFee)}</td>
                        <td className="py-4 px-4 text-right font-bold text-[#F9602C] tabular-nums">{formatAed(row.totalAed)}</td>
                        <td className="py-4 px-4 text-right text-xs text-slate-500 tabular-nums whitespace-nowrap">{row.renewalRange}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#F9602C] mb-2">Modular Services</p>
              <h3 className="text-2xl font-bold text-[#007D9E] mb-3">Optional Add-Ons</h3>
              <p className="text-sm text-slate-600 mb-6">
                Add visas, tax registrations, or compliance vetting only when your business needs them.
              </p>
              <ul className="divide-y divide-slate-200 border border-slate-200 rounded-2xl bg-white overflow-hidden">
                {OPTIONAL_ADDONS.map((addon) => (
                  <li key={addon.name} className="px-4 py-3.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900">{addon.name}</p>
                      <p className="text-xs text-slate-500">{addon.note}</p>
                    </div>
                    <span className="text-sm font-bold text-[#007D9E] whitespace-nowrap shrink-0 tabular-nums">
                      {addon.priceAed === 0 ? 'Included' : formatAed(addon.priceAed)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. 4-STEP SETUP PROCESS */}
      <section id="our-process" className="scroll-mt-28 py-20 bg-[#FAFAFB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-[#F9602C] mb-2">Our Process</p>
            <h2 className="text-3xl font-bold text-[#007D9E] tracking-tight" style={{ textWrap: 'balance' }}>
              From First Call to Active UAE Company in Four Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((step) => (
              <div key={step.num} className="bg-white rounded-2xl border border-slate-200 p-6">
                <p className="text-2xl font-extrabold text-[#F9602C] tabular-nums mb-3">{step.num}</p>
                <h3 className="text-base font-bold text-[#007D9E] mb-2">{step.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. LIVE FORMATION PROGRESS TRACKER */}
      <TrackerSection />

      {/* 7. FOUNDER REVIEWS & GOOGLE RATING */}
      {cms.showGoogleReviews && (
        <section id="reviews" className="scroll-mt-28 py-20 bg-[#FAFAFB]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <p className="text-xs font-semibold text-[#F9602C] mb-2">Verified Founder Reviews</p>
                <h2 className="text-3xl font-bold text-[#007D9E] tracking-tight">
                  Trusted by International Founders &amp; SMEs
                </h2>
              </div>
              <div className="text-sm text-slate-700 flex items-center gap-2 tabular-nums">
                <Star className="w-4 h-4 fill-[#F9602C] text-[#F9602C]" aria-hidden="true" />
                <span className="font-bold text-[#007D9E]">{cms.googleRating.toFixed(1)} / 5.0</span>
                <span className="text-slate-500">· {cms.googleReviewCount} reviews</span>
                {cms.googleProfileUrl && (
                  <a
                    href={cms.googleProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-2 text-[#007D9E] underline underline-offset-4 hover:text-[#F9602C] text-xs font-semibold"
                  >
                    Google Profile
                  </a>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {cms.reviews.map((rev) => (
                <article key={rev.id} className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex items-center gap-0.5 mb-3" aria-label={`${rev.rating} out of 5 stars`}>
                      {Array.from({ length: Math.max(1, Math.min(5, rev.rating)) }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-[#F9602C] text-[#F9602C]" aria-hidden="true" />
                      ))}
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">“{rev.quote}”</p>
                  </div>
                  <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                    {rev.avatarUrl ? (
                      <img
                        src={rev.avatarUrl}
                        alt={rev.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#007D9E] text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {monogram(rev.name)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#007D9E] truncate">{rev.name}</p>
                      <p className="text-xs text-slate-500 truncate">{rev.role} · {rev.company}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. ABOUT & ADVISORY TEAM */}
      {cms.showCompanyCredentials && (
        <section id="about-team" className="scroll-mt-28 py-20 bg-white border-y border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch mb-14">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
                <p className="text-xs font-semibold text-[#F9602C]">About Simply Biz UAE</p>
                <h2 className="text-3xl font-bold text-[#007D9E] tracking-tight" style={{ textWrap: 'balance' }}>
                  Business Bay Advisory Desk Dedicated to Zero-Surprise Incorporation
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">{cms.companyStory}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 text-sm border-t border-slate-200">
                  <div>
                    <span className="text-xs text-slate-500">Experience</span>
                    <p className="font-bold text-[#007D9E]">{cms.yearsInBusiness}</p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">Credential</span>
                    <p className="font-semibold text-slate-800">{cms.tradeLicense}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-xs text-slate-500">Dubai Office</span>
                    <p className="font-medium text-slate-800">{cms.officeAddress}</p>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-6">
                <div className="h-full min-h-[280px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img
                    src="/src/assets/images/business_bay_office_1797952638333.jpg"
                    alt="Simply Biz UAE Business Bay conference office overlooking Dubai skyline"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {cms.teamMembers.map((member) => (
                <article key={member.id} className="rounded-2xl border border-slate-200 bg-[#FAFAFB] overflow-hidden">
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                    {member.photoUrl ? (
                      <img
                        src={member.photoUrl}
                        alt={member.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#007D9E] text-white text-3xl font-bold">
                        {monogram(member.name)}
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="text-base font-bold text-[#007D9E]">{member.name}</h3>
                    <p className="text-xs font-semibold text-[#F9602C] mt-0.5">{member.role}</p>
                    <p className="text-xs text-slate-600 mt-2">{member.specialty}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. INTERACTIVE FAQ ACCORDION */}
      <section className="py-20 bg-[#FAFAFB]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold text-[#F9602C] mb-2">Common Questions</p>
            <h2 className="text-3xl font-bold text-[#007D9E] tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-slate-50/70 transition-colors"
                  >
                    <span className="text-sm font-semibold text-[#007D9E]">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#F9602C]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. PUBLISHED GUIDES PREVIEW */}
      {publishedPosts.length > 0 && (
        <section className="py-20 bg-white border-t border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold text-[#F9602C] mb-2">Founder Guides</p>
                <h2 className="text-3xl font-bold text-[#007D9E] tracking-tight">
                  Regulatory Playbooks &amp; Tax Updates
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/guides')}
                className="text-sm font-semibold text-[#007D9E] hover:text-[#F9602C] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>Browse All Guides</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {publishedPosts.map((post) => (
                <article
                  key={post.id}
                  className="rounded-2xl border border-slate-200 bg-[#FAFAFB] p-6 flex flex-col justify-between gap-5 hover:border-[#007D9E]/30 transition-colors"
                >
                  <div>
                    <p className="text-xs text-slate-500 mb-2">
                      {post.category} · {post.readTime}
                    </p>
                    <h3 className="text-lg font-bold text-[#007D9E] leading-snug mb-2">
                      {post.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{post.excerpt}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onReadArticle(post)}
                    className="self-start text-sm font-semibold text-[#F9602C] hover:text-[#007D9E] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Read Guide</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
