import { useState } from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  customUrl?: string;
  siteName?: string;
  className?: string;
}

const OFFICIAL_LIGHT_LOGO = '/assets/aistudio/Simply-Biz-UAE-Logo_635778c9.png';
const OFFICIAL_DARK_LOGO = '/assets/aistudio/Simply-Biz-UAE-Logo-White_34364d4d.png';

export function BrandLogo({
  variant = 'light',
  customUrl,
  siteName = 'Simply Biz',
  className = 'h-12 w-12',
}: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const usingCustom = Boolean(customUrl && customUrl.trim() && !imgFailed);
  const src = usingCustom
    ? customUrl!.trim()
    : variant === 'dark'
      ? OFFICIAL_DARK_LOGO
      : OFFICIAL_LIGHT_LOGO;

  if (imgFailed && (!customUrl || src === customUrl)) {
    return (
      <span
        className={`inline-flex items-center gap-2 font-extrabold tracking-tight text-lg whitespace-nowrap shrink-0 ${
          variant === 'dark' ? 'text-white' : 'text-[#007D9E]'
        }`}
      >
        <span>
          {siteName.split(' ')[0]}{' '}
          <span className="text-[#F9602C]">{siteName.split(' ').slice(1).join(' ') || 'Biz'}</span>
        </span>
      </span>
    );
  }

  // If a custom logo is uploaded via CMS, render it uncropped.
  if (usingCustom) {
    return (
      <img
        src={src}
        alt={`${siteName} UAE`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${className} object-contain shrink-0`}
      />
    );
  }

  // Official 1000x1000 transparent PNGs have artwork framed at 552x532 (+226, +190), center y=456.
  // Shifting DOWN by +4.4% of img height centers it vertically; 166% scale keeps ~5% safe margin on all sides.
  return (
    <span className={`relative inline-flex items-center justify-center overflow-hidden shrink-0 ${className}`}>
      <img
        src={src}
        alt={`${siteName} UAE`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-[166%] h-[166%] max-w-none translate-y-[4.4%] object-contain pointer-events-none select-none"
      />
    </span>
  );
}
