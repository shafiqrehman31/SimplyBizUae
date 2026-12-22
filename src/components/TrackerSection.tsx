import { useState, type FormEvent } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { Check, Search } from 'lucide-react';
import { db } from '../firebase';
import { ORDER_STAGES, type OrderStatusPublic } from '../types';

export function TrackerSection() {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<OrderStatusPublic | null>(null);

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    setError('');
    setResult(null);

    if (!/^[A-Z]{2,4}-[A-Z0-9]{6}$/.test(cleaned)) {
      setError('Enter a valid tracking code format (e.g., SBZ-XXXXXX or MRD-XXXXXX).');
      return;
    }

    setLoading(true);
    try {
      const snap = await getDoc(doc(db, 'orderStatus', cleaned));
      if (!snap.exists()) {
        setError(`No formation file found for reference "${cleaned}". Check your confirmation email or message our WhatsApp desk.`);
      } else {
        setResult(snap.data() as OrderStatusPublic);
      }
    } catch {
      setError('Unable to check formation status right now. Please try again shortly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="tracker" className="py-20 bg-white border-y border-slate-200/70">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-semibold text-[#F9602C] mb-2">Live Formation Progress Tracker</p>
          <h2 className="text-3xl font-bold text-[#007D9E] tracking-tight" style={{ textWrap: 'balance' }}>
            Track Your UAE Company Setup in Real Time
          </h2>
          <p className="text-sm text-slate-600 mt-3 leading-relaxed">
            Enter your exact tracking code (e.g., SBZ-XXXXXX). Public lookup displays milestone status only — zero personal or contact details are exposed.
          </p>
        </div>

        <form onSubmit={handleLookup} className="max-w-xl mx-auto flex flex-col sm:flex-row gap-2.5 mb-8">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. SBZ-A8K2M9"
              aria-label="Tracking Code"
              className="w-full rounded-xl border border-slate-200 bg-[#FAFAFB] pl-10 pr-4 py-3 text-sm font-semibold text-[#007D9E] tracking-wider uppercase tabular-nums focus:outline-none focus:ring-2 focus:ring-[#F9602C]/40 focus:border-[#F9602C]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-[#007D9E] hover:bg-[#006580] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Checking...' : 'Track Status'}
          </button>
        </form>

        {error && (
          <p className="text-center text-sm text-red-600 mb-6" role="alert">
            {error}
          </p>
        )}

        {/* 6-Stage Visual Stepper (preview baseline when no lookup active) */}
        <div className="rounded-2xl border border-slate-200 bg-[#FAFAFB] p-6 sm:p-8">
          {result ? (
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-200 text-sm">
              <div>
                <span className="text-xs text-slate-500">Reference</span>
                <p className="font-bold text-[#007D9E] tabular-nums">{result.trackingCode}</p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Jurisdiction</span>
                <p className="font-semibold text-slate-800">{result.jurisdiction} · {result.authority}</p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Package</span>
                <p className="font-semibold text-slate-800">{result.packageName} ({result.visaCount} Visa)</p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Current Stage</span>
                <p className="font-bold text-[#F9602C]">{result.status}</p>
              </div>
            </div>
          ) : (
            <p className="text-xs font-medium text-slate-500 mb-6 text-center">
              Standard 6-Stage Incorporation Pipeline
            </p>
          )}

          <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {ORDER_STAGES.map((stage, idx) => {
              const currentIdx = result ? result.stageIndex : -1;
              const done = result ? idx < currentIdx : false;
              const active = result ? idx === currentIdx : idx === 0;
              return (
                <li key={stage} className="flex flex-col items-center text-center">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold mb-2.5 tabular-nums transition-colors ${
                      done
                        ? 'bg-emerald-600 text-white'
                        : active
                          ? 'bg-[#F9602C] text-white ring-4 ring-[#F9602C]/15'
                          : 'bg-white border border-slate-200 text-slate-500'
                    }`}
                  >
                    {done ? <Check className="w-4 h-4" /> : `0${idx + 1}`}
                  </div>
                  <span
                    className={`text-xs font-medium leading-snug ${
                      active || done ? 'text-[#007D9E] font-semibold' : 'text-slate-500'
                    }`}
                  >
                    {stage}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
