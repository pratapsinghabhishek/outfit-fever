import React from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

interface AffiliateDisclosurePageProps {
  onBack: () => void;
}

export const AffiliateDisclosurePage: React.FC<AffiliateDisclosurePageProps> = ({ onBack }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 animate-in fade-in duration-200">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-[#888073] hover:text-[#171717] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Lookbook</span>
      </button>

      <div className="border-b border-[#E5DDD0] pb-6 space-y-2">
        <span className="text-[10px] tracking-[0.3em] uppercase text-[#F36A2E] font-bold">
          Shopping Information
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-black text-[#171717] uppercase tracking-tight">
          How Shopping Works
        </h1>
      </div>

      <div className="p-6 bg-white border-l-4 border-[#F36A2E] shadow-sm space-y-3">
        <h2 className="font-serif text-lg font-bold text-[#171717] flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#F36A2E]" />
          <span>Complete Looks, Piece by Piece</span>
        </h2>
        <p className="text-sm text-[#2C261E] font-normal leading-relaxed font-sans">
          OUTFIT FEVER is a curated fashion lookbook. Every outfit is styled as a complete ensemble, and each piece can be viewed individually from its product page.
        </p>
        <p className="text-sm text-[#2C261E] font-normal leading-relaxed font-sans">
          Product prices, sizes, shipping options and availability can change at any time. Please confirm the latest details on the product page before purchasing.
        </p>
      </div>

      <div className="space-y-8 text-sm text-[#474136] leading-relaxed font-sans">
        <section className="space-y-2">
          <h3 className="font-serif text-xl font-bold text-[#171717]">Our Editorial Promise</h3>
          <p>
            Looks are selected by our editors for fit, fabric and how well the pieces work together — never as isolated items. New edits for men, women and combo sets are added every week.
          </p>
        </section>
      </div>
    </div>
  );
};
