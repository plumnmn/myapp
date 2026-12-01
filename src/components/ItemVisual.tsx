import React, { useState } from 'react';
import { BookOpen, Calculator, Laptop, Shirt, Tablet, Wind } from 'lucide-react';
import { MarketItem } from '../types/market';

interface ItemVisualProps {
  imageUrl?: string;
  fallbackIcon: MarketItem['fallbackIcon'];
  alt: string;
  className?: string;
}

const FALLBACK_STYLES: Record<
  MarketItem['fallbackIcon'],
  { bg: string; iconColor: string; label: string }
> = {
  book: {
    bg: 'from-[#EEF2FF] via-[#E0E7FF] to-[#DBEAFE]',
    iconColor: 'text-[#4338CA]',
    label: '전공서적',
  },
  laptop: {
    bg: 'from-[#E2E8F0] via-[#EEF2FF] to-[#CBD5E1]',
    iconColor: 'text-[#1E293B]',
    label: '노트북',
  },
  jacket: {
    bg: 'from-[#EFF6FF] via-[#E0E7FF] to-[#F1F5F9]',
    iconColor: 'text-[#312E81]',
    label: '학과잠바',
  },
  appliance: {
    bg: 'from-[#FFF7ED] via-[#FFEDD5] to-[#FEF3C7]',
    iconColor: 'text-[#EA580C]',
    label: '생활가전',
  },
  calculator: {
    bg: 'from-[#F1F5F9] via-[#E2E8F0] to-[#EEF2FF]',
    iconColor: 'text-[#334155]',
    label: '공학용 계산기',
  },
  tablet: {
    bg: 'from-[#EEF2FF] via-[#F5F3FF] to-[#E0E7FF]',
    iconColor: 'text-[#4F46E5]',
    label: '태블릿/노트',
  },
};

export const ItemVisual: React.FC<ItemVisualProps> = ({
  imageUrl,
  fallbackIcon,
  alt,
  className = 'w-full h-full object-cover',
}) => {
  const [hasError, setHasError] = useState(false);

  if (imageUrl && !hasError) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={className}
      />
    );
  }

  const style = FALLBACK_STYLES[fallbackIcon] || FALLBACK_STYLES.book;

  const IconComp =
    fallbackIcon === 'laptop'
      ? Laptop
      : fallbackIcon === 'jacket'
      ? Shirt
      : fallbackIcon === 'appliance'
      ? Wind
      : fallbackIcon === 'calculator'
      ? Calculator
      : fallbackIcon === 'tablet'
      ? Tablet
      : BookOpen;

  return (
    <div
      className={`w-full h-full bg-gradient-to-br ${style.bg} flex flex-col items-center justify-center p-3 select-none`}
      aria-label={alt}
    >
      <div className="w-12 h-12 rounded-2xl bg-white/85 shadow-sm flex items-center justify-center mb-1.5">
        <IconComp className={`w-6 h-6 ${style.iconColor}`} strokeWidth={1.8} />
      </div>
      <span className="text-[11px] font-semibold text-slate-600 tracking-tight text-center line-clamp-1">
        {style.label}
      </span>
    </div>
  );
};
