import React, { useEffect, useState } from 'react';
import masjidAqshaLogoUrl from '../assets/images/masjid_aqsha_logo_1796774684997.jpg';

export const DEFAULT_LOGO_LOCAL = masjidAqshaLogoUrl;
export const DEFAULT_LOGO_PUBLIC = '/logo-masjid-aqsha.jpg';

interface BrandLogoProps {
  logoDataUrl: string | null;
  alt?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-8 h-8 rounded-lg p-0.5',
  md: 'w-10 h-10 rounded-xl p-0.5',
  lg: 'w-14 h-14 rounded-2xl p-1',
  xl: 'w-20 h-20 rounded-2xl p-1.5',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  logoDataUrl,
  alt = 'Logo Masjid Al-Aqsa — Santri Ngaji',
  size = 'md',
  className = '',
}) => {
  // 0 = custom logo or bundled Masjid Al-Aqsa image, 1 = public Masjid Al-Aqsa fallback, 2 = vector Masjid Al-Aqsa fallback
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    setStage(0);
  }, [logoDataUrl]);

  const src =
    stage === 0
      ? logoDataUrl || DEFAULT_LOGO_LOCAL
      : stage === 1
        ? DEFAULT_LOGO_PUBLIC
        : null;

  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setStage((prev) => (prev < 2 ? ((prev + 1) as 1 | 2) : 2))}
        className={`${SIZE_MAP[size]} object-cover bg-white border border-slate-200/80 shrink-0 shadow-xs ${className}`}
      />
    );
  }

  return (
    <div
      className={`${SIZE_MAP[size]} bg-emerald-800 flex items-center justify-center shrink-0 overflow-hidden shadow-sm ${className}`}
      aria-label={alt}
    >
      <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
        <rect width="64" height="64" fill="#065F46" />
        <rect x="4" y="4" width="56" height="56" rx="10" stroke="#F59E0B" strokeOpacity="0.45" strokeWidth="1.5" />
        <path d="M29 14C22.5 18.5 19.5 22.5 19.5 27.5H38.5C38.5 22.5 35.5 18.5 29 14Z" fill="#F59E0B" />
        <rect x="14" y="30" width="30" height="17" rx="1.5" fill="#FFFFFF" />
        <path d="M25 47V36C25 33.8 26.8 32 29 32C31.2 32 33 33.8 33 36V47H25Z" fill="#065F46" />
        <rect x="46" y="22" width="6" height="25" rx="1" fill="#ECFDF5" />
        <path d="M45 22H53L49 16L45 22Z" fill="#F59E0B" />
        <rect x="11" y="47" width="42" height="3" rx="1.5" fill="#F59E0B" />
      </svg>
    </div>
  );
};
