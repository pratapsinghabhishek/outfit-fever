import React from 'react';

interface EditorialPlaceholderProps {
  title?: string;
  category?: string;
  aspectRatio?: 'square' | 'portrait' | 'tall';
  className?: string;
  showWatermark?: boolean;
}

export const EditorialPlaceholder: React.FC<EditorialPlaceholderProps> = ({
  title = 'CURATED OUTFIT',
  category = 'EDITORIAL CAPSULE',
  aspectRatio = 'portrait',
  className = '',
  showWatermark = true,
}) => {
  const aspectClass =
    aspectRatio === 'square'
      ? 'aspect-square'
      : aspectRatio === 'tall'
      ? 'aspect-[3/4.5]'
      : 'aspect-[3/4]';

  return (
    <div
      className={`relative w-full ${aspectClass} bg-gradient-to-br from-[#EAE3D6] via-[#DFD6C7] to-[#D5CABB] text-[#171717] overflow-hidden rounded-sm flex flex-col justify-between p-6 border border-[#DDD3C2] select-none ${className}`}
    >
      {/* Editorial magazine framing border */}
      <div className="absolute inset-3 border border-[#171717]/20 pointer-events-none"></div>

      {/* Top Editorial Bar */}
      <div className="relative z-10 flex items-center justify-between text-[10px] tracking-[0.28em] uppercase font-bold text-[#4B4439]">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#F36A2E]"></span>
          OUTFIT FEVER
        </span>
        <span className="text-[9px] text-[#695F50]">{category}</span>
      </div>

      {/* Centerpiece Luxury Monogram Graphic */}
      <div className="relative z-10 my-auto text-center space-y-3">
        <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto rounded-full border border-[#171717]/30 flex flex-col items-center justify-center bg-white/40 backdrop-blur-sm shadow-sm">
          <span className="font-serif italic font-normal text-2xl sm:text-3xl text-[#171717] tracking-wider">
            OF
          </span>
          <span className="text-[8px] tracking-[0.25em] uppercase text-[#F36A2E] font-bold font-sans">
            CAPSULE
          </span>
        </div>

        <div className="space-y-1">
          <div className="font-serif text-sm sm:text-base font-bold uppercase tracking-[0.18em] text-[#171717] max-w-[200px] mx-auto line-clamp-2">
            {title}
          </div>
          <div className="text-[9px] tracking-[0.25em] uppercase text-[#736A5B] font-medium">
            CURATED AMAZON ENSEMBLE
          </div>
        </div>
      </div>

      {/* Bottom Editorial Caption */}
      <div className="relative z-10 border-t border-[#171717]/15 pt-3 flex items-center justify-between text-[9px] tracking-[0.2em] uppercase text-[#6B6252] font-mono">
        <span>EDITORIAL PREVIEW</span>
        {showWatermark && <span className="text-[#F36A2E] font-bold">OUTFIT FEVER</span>}
      </div>

      {/* Subtle background architectural lines */}
      <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full border border-[#171717]/10 pointer-events-none"></div>
      <div className="absolute -left-8 -top-8 w-40 h-40 rounded-full border border-[#171717]/10 pointer-events-none"></div>
    </div>
  );
};
