import { useState } from 'react';
import { Menu, MessageCircle, Phone, X } from 'lucide-react';
import type { CmsLandingConfig, NavMenuItem } from '../types';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  cms: CmsLandingConfig;
  navItems: NavMenuItem[];
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Header({ cms, navItems, currentPath, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const visibleLinks = [...navItems]
    .filter((item) => item.visible)
    .sort((a, b) => a.order - b.order);

  const phoneHref = `tel:${cms.phoneDisplay.replace(/[^\d+]/g, '')}`;
  const waHref = `https://wa.me/${cms.whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
    'Hello Simply Biz UAE, I would like to discuss Dubai company formation.'
  )}`;

  const handleLink = (slug: string) => {
    setMobileOpen(false);
    onNavigate(slug);
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top Utility Bar */}
      <div className="bg-[#007D9E] text-white border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between text-xs">
          <span className="text-white/90 truncate">
            Dubai Formation Desk · Mon–Sat 9 AM – 8 PM GST
          </span>
          <div className="flex items-center gap-4 shrink-0">
            <a
              href={phoneHref}
              className="hidden sm:inline-flex items-center gap-1.5 text-white/95 hover:text-[#FFE5DC] transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Speak to an Advisor</span>
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-white hover:text-[#FFE5DC] font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>WhatsApp Instant Desk</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleLink('/')}
            className="flex items-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F9602C] rounded-lg"
            aria-label={`${cms.siteName} Home`}
          >
            <BrandLogo variant="light" customUrl={cms.headerLogoUrl} siteName={cms.siteName} className="h-14 w-14" />
          </button>

          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
            {visibleLinks.map((item) => {
              const active =
                item.slug === '/'
                  ? currentPath === '/'
                  : currentPath === item.slug;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLink(item.slug)}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#007D9E] font-semibold'
                      : 'text-slate-600 hover:text-[#007D9E]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-[22px] h-0.5 bg-[#F9602C] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleLink('/contact')}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#F9602C] hover:bg-[#DF4D1B] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contact Us
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
            {visibleLinks.map((item) => {
              const active =
                item.slug === '/' ? currentPath === '/' : currentPath === item.slug;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLink(item.slug)}
                  className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#007D9E]/5 text-[#007D9E] font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleLink('/contact')}
              className="mt-2 w-full py-2.5 px-4 rounded-lg bg-[#F9602C] text-white text-sm font-semibold hover:bg-[#DF4D1B] transition-colors cursor-pointer"
            >
              Contact Us
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
