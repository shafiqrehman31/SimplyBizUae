import { ArrowRight } from 'lucide-react';
import type { NavMenuItem } from '../types';

interface CustomCmsPageProps {
  page: NavMenuItem;
  onNavigate: (path: string) => void;
}

export function CustomCmsPage({ page, onNavigate }: CustomCmsPageProps) {
  const paragraphs = (page.pageBody || '').split('\n').filter((line) => line.trim().length > 0);
  const ctaHref = page.ctaHref || '/contact';

  return (
    <div className="py-16 lg:py-24 bg-[#FAFAFB]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12">
          <p className="text-xs font-semibold text-[#F9602C] mb-2">{page.label}</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#007D9E] tracking-tight">
            {page.pageTitle || page.label}
          </h1>
          {page.pageSubtitle && (
            <p className="text-base text-slate-600 mt-3 leading-relaxed">{page.pageSubtitle}</p>
          )}
          <div className="mt-8 space-y-4 text-sm text-slate-700 leading-relaxed border-t border-slate-100 pt-6">
            {paragraphs.length > 0 ? (
              paragraphs.map((p, i) => <p key={i}>{p}</p>)
            ) : (
              <p>This custom page was created via the Simply Biz Admin CMS navigation manager.</p>
            )}
          </div>
          {page.ctaLabel && (
            <div className="mt-8">
              <button
                type="button"
                onClick={() => onNavigate(ctaHref.startsWith('/') ? ctaHref : '/contact')}
                className="px-6 py-3 rounded-xl bg-[#F9602C] hover:bg-[#DF4D1B] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>{page.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
