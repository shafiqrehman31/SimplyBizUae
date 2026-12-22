import { useState } from 'react';
import { Download, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { CmsLandingConfig, NavMenuItem } from '../types';
import { BrandLogo } from './BrandLogo';
import { downloadCompanyProfilePdf } from '../utils/downloadPdf';

interface FooterProps {
  cms: CmsLandingConfig;
  navItems: NavMenuItem[];
  onNavigate: (path: string) => void;
  onJumpSection: (sectionId: string) => void;
}

export function Footer({ cms, navItems, onNavigate, onJumpSection }: FooterProps) {
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfStatus, setPdfStatus] = useState('');

  const visibleNav = [...navItems]
    .filter((i) => i.visible)
    .sort((a, b) => a.order - b.order);

  const waHref = `https://wa.me/${cms.whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
    'Hello Simply Biz UAE, please send me your latest setup guide and pricing.'
  )}`;

  const handleDownload = async () => {
    setPdfBusy(true);
    setPdfStatus('');
    const res = await downloadCompanyProfilePdf();
    setPdfBusy(false);
    setPdfStatus(res.ok ? 'Profile PDF downloaded.' : res.error || 'Download failed.');
  };

  const socials = [
    { label: 'LinkedIn', href: cms.socialLinks?.linkedin },
    { label: 'Instagram', href: cms.socialLinks?.instagram },
    { label: 'X', href: cms.socialLinks?.x },
    { label: 'YouTube', href: cms.socialLinks?.youtube },
    { label: 'Facebook', href: cms.socialLinks?.facebook },
  ].filter((s) => s.href && /^https?:\/\//i.test(s.href));

  return (
    <footer className="bg-[#0B0F17] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Brand + Socials */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F9602C] rounded-lg"
              aria-label={`${cms.siteName} Home`}
            >
              <BrandLogo variant="dark" customUrl={cms.footerLogoUrl} siteName={cms.siteName} className="h-20 w-20" />
            </button>
            <p className="text-sm leading-relaxed text-slate-400">
              Transparent UAE Free Zone and Dubai Mainland company formation, residency visas, corporate banking, and tax compliance from Business Bay, Dubai.
            </p>
            <div className="space-y-1.5 text-xs text-slate-400">
              <p className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 mt-0.5 text-[#F9602C] shrink-0" aria-hidden="true" />
                <span>{cms.officeAddress}</span>
              </p>
              <p className="flex items-center gap-2 tabular-nums">
                <Phone className="w-3.5 h-3.5 text-[#F9602C] shrink-0" aria-hidden="true" />
                <a href={`tel:${cms.phoneDisplay.replace(/[^\d+]/g, '')}`} className="hover:text-white transition-colors">
                  {cms.phoneDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#F9602C] shrink-0" aria-hidden="true" />
                <a href={`mailto:${cms.businessEmail}`} className="hover:text-white transition-colors">
                  {cms.businessEmail}
                </a>
              </p>
            </div>
            {socials.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className="w-9 h-9 rounded-lg border border-white/15 bg-white/5 hover:bg-[#F9602C] hover:border-[#F9602C] text-slate-300 hover:text-white inline-flex items-center justify-center transition-colors"
                  >
                    {s.label === 'LinkedIn' && (
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                        <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                      </svg>
                    )}
                    {s.label === 'Instagram' && (
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                        <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
                      </svg>
                    )}
                    {s.label === 'X' && (
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    )}
                    {s.label === 'YouTube' && (
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                        <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2C0 8.07 0 12 0 12s0 3.93.5 5.8a3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z" />
                      </svg>
                    )}
                    {s.label === 'Facebook' && (
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                        <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
                      </svg>
                    )}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Column 2: Dynamic Navigation */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              {visibleNav.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.slug)}
                    className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Formation Tools */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Formation Tools</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => onJumpSection('packages')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  Packages &amp; Pricing
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onJumpSection('our-process')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  Our Process
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onJumpSection('reviews')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  Founder Reviews
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onJumpSection('calculator')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  Instant Cost Calculator
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onJumpSection('tracker')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  Live Progress Tracker
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/contact')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  Book Consultation
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Direct WhatsApp Desk Card */}
          <div className="glass-dark-card rounded-2xl p-6 flex flex-col gap-5 self-start w-full">
            <div>
              <h3 className="text-sm font-semibold text-white mb-2">Direct WhatsApp Desk</h3>
              <p className="text-xs leading-relaxed text-slate-400">
                Speak directly with a Dubai corporate advisor during {cms.officeHours}. Average reply under 10 minutes.
              </p>
            </div>
            <div className="space-y-2.5">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#F9602C] hover:bg-[#DF4D1B] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={handleDownload}
                disabled={pdfBusy}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-white/20 hover:bg-white/10 text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{pdfBusy ? 'Preparing PDF...' : 'Download Process Details'}</span>
              </button>
              {pdfStatus && (
                <p className="text-xs text-slate-300 text-center" role="status">
                  {pdfStatus}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Plain, unhighlighted legal/authorization notice above copyright */}
        {cms.footerNotice && (
          <p className="mt-12 pt-6 border-t border-white/10 text-xs text-slate-400 leading-relaxed max-w-4xl">
            {cms.footerNotice}
          </p>
        )}

        {/* Bottom Copyright & 4 Legal Pages (Admin portal intentionally hidden) */}
        <div className="mt-5 pt-5 border-t border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400 sm:pr-40 pb-14 sm:pb-0">
          <p>© {new Date().getFullYear()} {cms.siteName} UAE (simplybizuae.com). All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button type="button" onClick={() => onNavigate('/privacy-policy')} className="hover:text-white transition-colors cursor-pointer">
              Privacy Policy
            </button>
            <button type="button" onClick={() => onNavigate('/terms-of-service')} className="hover:text-white transition-colors cursor-pointer">
              Terms of Service
            </button>
            <button type="button" onClick={() => onNavigate('/refund-policy')} className="hover:text-white transition-colors cursor-pointer">
              Refund Policy
            </button>
            <button type="button" onClick={() => onNavigate('/legal-disclaimer')} className="hover:text-white transition-colors cursor-pointer">
              Legal Disclaimer
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
