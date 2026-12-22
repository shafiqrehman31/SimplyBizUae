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
              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-slate-400">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#FF9A76] transition-colors underline underline-offset-4 decoration-slate-700 hover:decoration-[#F9602C]"
                  >
                    {s.label}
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
          <div className="glass-dark-card rounded-2xl p-6 flex flex-col justify-between gap-4">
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
