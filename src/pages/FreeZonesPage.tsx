import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { FREE_ZONE_CARDS } from '../constants';
import type { CmsLandingConfig, JurisdictionType } from '../types';
import { formatAed } from '../utils/calculator';

interface FreeZonesPageProps {
  cms: CmsLandingConfig;
  onSelectInCalculator: (jurisdiction: JurisdictionType, visas: number) => void;
}

type FilterKey = 'all' | 'dubai' | 'under10k';

export function FreeZonesPage({ cms, onSelectInCalculator }: FreeZonesPageProps) {
  const [filter, setFilter] = useState<FilterKey>('all');

  const cards = FREE_ZONE_CARDS.map((card) =>
    card.id === 'fz-budget' ? { ...card, startingAed: cms.zeroVisaPriceAed } : card
  ).filter((card) => {
    if (filter === 'dubai') return card.dubaiEmirate;
    if (filter === 'under10k') return card.startingAed < 10000;
    return true;
  });

  return (
    <div className="py-16 lg:py-20 bg-[#FAFAFB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-semibold text-[#F9602C] mb-2">UAE Free Zones</p>
          <h1 className="text-4xl font-extrabold text-[#007D9E] tracking-tight" style={{ textWrap: 'balance' }}>
            Compare Top UAE Free Zone Jurisdictions Side by Side
          </h1>
          <p className="text-base text-slate-600 mt-4 leading-relaxed">
            100% foreign ownership, fast digital onboarding, and predictable annual renewals across Dubai and the Northern Emirates.
          </p>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl mb-10" role="tablist" aria-label="Filter UAE Free Zones">
          {(
            [
              { key: 'all', label: 'All Jurisdictions' },
              { key: 'dubai', label: 'Dubai Emirate' },
              { key: 'under10k', label: 'Under AED 10,000' },
            ] as { key: FilterKey; label: string }[]
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={filter === tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filter === tab.key
                  ? 'bg-[#007D9E] text-white shadow-sm'
                  : 'text-slate-700 hover:text-[#007D9E]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cards.map((fz) => (
            <article key={fz.id} className="bg-white rounded-2xl border border-slate-200 p-7 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                  <span>{fz.region}</span>
                  <span>Speed: {fz.speed}</span>
                </div>
                <h2 className="text-2xl font-bold text-[#007D9E]">{fz.name}</h2>
                <p className="text-sm text-slate-600 mt-1.5">{fz.bestFor}</p>

                <div className="grid grid-cols-2 gap-4 py-4 my-5 border-y border-slate-100">
                  <div>
                    <span className="text-xs text-slate-500">Starting License</span>
                    <p className="text-xl font-extrabold text-[#F9602C] tabular-nums">{formatAed(fz.startingAed)}</p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">Year 2 Renewal</span>
                    <p className="text-sm font-bold text-[#007D9E] tabular-nums mt-1">{fz.renewalRange}</p>
                  </div>
                </div>

                <ul className="space-y-2 text-sm text-slate-700">
                  {fz.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectInCalculator('Free Zone', fz.startingAed < 10000 ? 0 : 1)}
                className="w-full py-3 px-4 rounded-xl bg-[#007D9E] hover:bg-[#006580] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Calculate Exact Cost</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
