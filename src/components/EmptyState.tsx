import React from 'react';
import { Sparkles, Compass } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  subtitle?: string;
  categoryName?: string;
  onResetFilter?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'Curating Our Next Editorial Drop',
  subtitle = 'Our stylists are actively assembling high-fashion ensembles with direct Amazon marketplace availability. Check back shortly as new pieces arrive.',
  categoryName,
  onResetFilter,
}) => {
  return (
    <div className="py-20 px-6 max-w-2xl mx-auto text-center border border-[#E5DDD0] bg-white rounded-sm shadow-sm">
      <div className="w-14 h-14 mx-auto mb-6 rounded-full bg-[#F6F1E8] border border-[#DDD3C2] flex items-center justify-center text-[#F36A2E]">
        <Sparkles className="w-6 h-6 stroke-[1.5]" />
      </div>

      <div className="text-[10px] tracking-[0.3em] uppercase text-[#888073] font-bold mb-2">
        {categoryName ? `${categoryName} • Curated Selection` : 'OUTFIT FEVER EDITORIAL'}
      </div>

      <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#171717] mb-3">
        {title}
      </h3>

      <p className="text-sm text-[#5C5549] max-w-lg mx-auto leading-relaxed font-sans mb-8">
        {subtitle}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4">
        {onResetFilter && (
          <button
            onClick={onResetFilter}
            className="px-5 py-2.5 bg-[#171717] hover:bg-[#F36A2E] text-white text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer rounded-none flex items-center gap-2"
          >
            <Compass className="w-4 h-4" />
            <span>View All Curations</span>
          </button>
        )}

      </div>
    </div>
  );
};
