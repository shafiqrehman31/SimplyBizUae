import { PARTNER_AUTHORITIES } from '../constants';

export function PartnerMarquee() {
  const doubled = [...PARTNER_AUTHORITIES, ...PARTNER_AUTHORITIES];

  return (
    <section
      aria-label="UAE authority and banking ecosystem partners"
      className="bg-white border-y border-slate-200/80 py-7 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
        <p className="text-center text-xs font-medium text-slate-500">
          Authorized pathways across leading UAE Free Zones, Dubai Economy (DET) &amp; partner corporate banks
        </p>
      </div>
      <div className="sbz-marquee-wrapper relative overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-white to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-white to-transparent z-10" />
        <div className="sbz-marquee-track items-center gap-10 px-6">
          {doubled.map((name, idx) => (
            <span
              key={`${name}-${idx}`}
              className="text-sm font-semibold text-slate-500 hover:text-[#007D9E] transition-colors whitespace-nowrap shrink-0 tracking-tight select-none"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
