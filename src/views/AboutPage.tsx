import React from 'react';
import { ArrowLeft, Sparkles, Check, Globe } from 'lucide-react';

interface AboutPageProps {
  onBack: () => void;
  onExplore: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onBack, onExplore }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 animate-in fade-in duration-200">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-[#888073] hover:text-[#171717] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Lookbook</span>
      </button>

      <div className="border-b border-[#E5DDD0] pb-8 space-y-3">
        <span className="text-[10px] tracking-[0.3em] uppercase text-[#F36A2E] font-bold">
          The Manifesto
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-black text-[#171717] uppercase tracking-tight">
          Editorial Curation, Simplified Commerce.
        </h1>
        <p className="text-base text-[#5C5549] font-serif italic max-w-2xl leading-relaxed">
          &quot;Fashion is about making thoughtful choices in a world inundated with noise.&quot;
        </p>
      </div>

      <div className="prose prose-sm text-[#474136] leading-relaxed space-y-6 font-sans">
        <h2 className="font-serif text-2xl font-bold text-[#171717]">
          Why OUTFIT FEVER Exists
        </h2>
        <p>
          Amazon boasts millions of apparel and accessories items, yet unearthing truly tasteful, coordinated outfits often feels like digging through an endless digital warehouse. Traditional fast-fashion stores push impulse buys, while luxury fashion magazines showcase outfits that cost thousands of dollars.
        </p>
        <p>
          <strong className="text-[#171717]">OUTFIT FEVER</strong> bridges this gap. We operate as an independent digital fashion magazine and discovery platform. We study runway silhouettes, vintage tailoring, and contemporary street aesthetics, assemble complete outfits, and link selected pieces to the relevant Amazon marketplace when regional links are available.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-8 not-prose">
          <div className="p-6 bg-white border border-[#E5DDD0] rounded-sm space-y-2">
            <span className="text-[10px] uppercase tracking-widest text-[#F36A2E] font-bold">01 / The Capsule Method</span>
            <h3 className="font-serif text-lg font-bold text-[#171717]">Complete Ensembles</h3>
            <p className="text-xs text-[#5C5549] leading-relaxed">
              We never recommend isolated pieces in a vacuum. Every blazer is paired with its ideal trouser, footwear, and eyewear.
            </p>
          </div>

          <div className="p-6 bg-white border border-[#E5DDD0] rounded-sm space-y-2">
            <span className="text-[10px] uppercase tracking-widest text-[#F36A2E] font-bold">02 / Pure Discovery</span>
            <h3 className="font-serif text-lg font-bold text-[#171717]">Zero Checkout Hassle</h3>
            <p className="text-xs text-[#5C5549] leading-relaxed">
              No new accounts, no payment gateways, no third-party logistics. You checkout directly through your trusted Amazon account.
            </p>
          </div>

          <div className="p-6 bg-white border border-[#E5DDD0] rounded-sm space-y-2">
            <span className="text-[10px] uppercase tracking-widest text-[#F36A2E] font-bold">03 / Multi-Marketplace</span>
            <h3 className="font-serif text-lg font-bold text-[#171717]">Global Curations</h3>
            <p className="text-xs text-[#5C5549] leading-relaxed">
              A marketplace selector helps visitors browse the regional Amazon storefront relevant to them. Prices and availability are confirmed on Amazon.
            </p>
          </div>
        </div>

        <h2 className="font-serif text-2xl font-bold text-[#171717]">
          Our Aesthetic Principles
        </h2>
        <ul className="space-y-3">
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F36A2E] mt-2 shrink-0"></span>
            <span><strong>Fabrication First:</strong> Priority on natural fibers, breathable French linen, structured wool blends, and genuine calfskin leather.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F36A2E] mt-2 shrink-0"></span>
            <span><strong>Proportion & Silhouette:</strong> Relaxed shoulders, clean drape, high-rise pleats, and balanced geometry over fleeting micro-trends.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F36A2E] mt-2 shrink-0"></span>
            <span><strong>Tonal Harmony:</strong> Thoughtful color palettes designed to be interchanged across an entire seasonal wardrobe.</span>
          </li>
        </ul>
      </div>

      <div className="pt-6 border-t border-[#E5DDD0]">
        <button
          onClick={onExplore}
          className="px-8 py-3 bg-[#171717] hover:bg-[#F36A2E] text-white text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer"
        >
          Explore Curated Lookbook &rarr;
        </button>
      </div>
    </div>
  );
};
