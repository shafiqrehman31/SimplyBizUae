import { ArrowRight, CheckCircle2 } from 'lucide-react';

interface BankingPageProps {
  onNavigate: (path: string) => void;
}

const BANKS = [
  {
    name: 'Wio Business',
    type: 'Digital SME Bank',
    timeline: '3–5 Business Days',
    bestFor: 'Startups, consulting firms, SaaS & multi-currency AED/USD/EUR flows',
  },
  {
    name: 'Mashreq NeoBiz',
    type: 'Digital Commercial Bank',
    timeline: '5–8 Business Days',
    bestFor: 'Growing UAE LLCs requiring fast online onboarding and local transfers',
  },
  {
    name: 'RAKBANK',
    type: 'Traditional UAE Bank',
    timeline: '2–3 Weeks',
    bestFor: 'Trading entities, cheque books, POS terminals & SME credit lines',
  },
  {
    name: 'Emirates NBD',
    type: 'Tier-1 Corporate Bank',
    timeline: '2–4 Weeks',
    bestFor: 'Established founders, higher balance tiers & international trade finance',
  },
];

const VISA_CHECKLIST = [
  'Passport scan (minimum 6 months validity) & high-res white-background photo',
  'Active UAE Trade License & Establishment Card',
  'Entry Permit issuance & status change (if already inside the UAE)',
  'Medical fitness examination & Emirates ID biometrics typing',
  'Digital residency visa issuance inside the UAEICP app',
];

const KYC_CHECKLIST = [
  'Trade License, Certificate of Incorporation & Memorandum of Association (MOA)',
  'Shareholder Emirates ID, Visa & Passport copies',
  '6-month personal or existing corporate bank statements showing source of funds',
  'One-page business profile detailing top clients, suppliers & target countries',
  'Tenancy / Ejari or Free Zone flexi-desk lease agreement',
];

export function BankingPage({ onNavigate }: BankingPageProps) {
  return (
    <div className="py-16 lg:py-20 bg-[#FAFAFB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-semibold text-[#F9602C] mb-2">Corporate Banking &amp; Visas</p>
            <h1 className="text-4xl font-extrabold text-[#007D9E] tracking-tight" style={{ textWrap: 'balance' }}>
              Pre-Vetted UAE Corporate Bank Onboarding
            </h1>
            <p className="text-base text-slate-600 mt-4 leading-relaxed">
              We prepare your compliance dossier, UBO declarations, and business profile before filing with partner banks — cutting back-and-forth delays and maximizing first-pass approval odds.
            </p>
            <div className="mt-7">
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="px-6 py-3 rounded-xl bg-[#F9602C] hover:bg-[#DF4D1B] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>Request Free KYC Pre-Check</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-slate-200 h-full min-h-[260px] bg-slate-100">
              <img
                src="/src/assets/images/banking_consultation_1797952639099.jpg"
                alt="UAE corporate banking advisory workspace in Dubai"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Partner Banks Grid */}
        <section>
          <h2 className="text-2xl font-bold text-[#007D9E] mb-6">Supported Partner Banks</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {BANKS.map((bank) => (
              <div key={bank.name} className="bg-white rounded-2xl border border-slate-200 p-6">
                <p className="text-xs text-slate-500 mb-1">{bank.type}</p>
                <h3 className="text-lg font-bold text-[#007D9E]">{bank.name}</h3>
                <p className="text-xs font-semibold text-[#F9602C] mt-2 tabular-nums">Typical: {bank.timeline}</p>
                <p className="text-xs text-slate-600 mt-3 leading-relaxed">{bank.bestFor}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Checklists */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-7">
            <h2 className="text-xl font-bold text-[#007D9E] mb-4">2-Year Investor Visa Checklist</h2>
            <ul className="space-y-3 text-sm text-slate-700">
              {VISA_CHECKLIST.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#F9602C] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-7">
            <h2 className="text-xl font-bold text-[#007D9E] mb-4">Corporate Bank KYC Requirements</h2>
            <ul className="space-y-3 text-sm text-slate-700">
              {KYC_CHECKLIST.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
