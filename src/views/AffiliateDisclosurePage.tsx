import React from 'react';
import { ArrowLeft, ExternalLink, ShieldCheck, CheckCircle2 } from 'lucide-react';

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
          Compliance & Transparency Notice
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-black text-[#171717] uppercase tracking-tight">
          Affiliate Disclosure
        </h1>
        <p className="text-sm text-[#5C5549] font-sans">
          Last updated: November 12, 2026
        </p>
      </div>

      {/* Primary Amazon Associates Mandatory Statement */}
      <div className="p-6 bg-white border-l-4 border-[#F36A2E] shadow-sm space-y-3">
        <h2 className="font-serif text-lg font-bold text-[#171717] flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#F36A2E]" />
          <span>Affiliate Link Disclosure</span>
        </h2>
        <p className="text-base text-[#171717] font-semibold leading-relaxed font-sans">
          As an Amazon Associate I earn from qualifying purchases.
        </p>
        <p className="text-sm text-[#2C261E] font-normal leading-relaxed font-sans">
          Some product links are affiliate links and are marked “(paid link)”. If you click one and make a qualifying purchase, the site operator may earn a commission at no additional cost to you.
        </p>
        <p className="text-sm text-[#2C261E] font-normal leading-relaxed font-sans">
          Some links on this site may be affiliate links. If a visitor clicks a tagged link and makes a qualifying purchase, the site owner may earn a commission at no additional cost to the visitor. The site owner must be approved by the applicable Amazon Associates programme before publishing tagged links for that marketplace.
        </p>
      </div>

      {/* Detailed sections */}
      <div className="space-y-8 text-sm text-[#474136] leading-relaxed font-sans">
        <section className="space-y-2">
          <h3 className="font-serif text-xl font-bold text-[#171717]">
            What are Affiliate Links?
          </h3>
          <p>
            When you click on shoppable links displayed across OUTFIT FEVER and make a purchase on Amazon, we may earn a small referral commission at <strong className="text-[#171717]">no additional cost to you</strong>. The retail price you pay remains identical whether you access Amazon directly or through our curated links.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="font-serif text-xl font-bold text-[#171717]">
            The &quot;(paid link)&quot; Designation
          </h3>
          <p>
            Shoppable product links are labeled with <span className="font-bold text-[#171717]">&quot;(paid link)&quot;</span> beside the call to action. Outgoing affiliate links use browser-safe sponsored and nofollow attributes.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="font-serif text-xl font-bold text-[#171717]">
            Supported Regional Marketplaces
          </h3>
          <p>
            The currently published product links on this website use these approved Associates marketplaces:
          </p>
          <ul className="list-disc pl-5 space-y-1 pt-1 text-xs sm:text-sm">
            <li><strong>India:</strong> amazon.in — India Associates tracking ID</li>
            <li><strong>United States:</strong> amazon.com — US Associates tracking ID</li>
          </ul>
          <p className="text-xs text-[#6B6356]">
            Other Amazon marketplaces are not advertised as supported affiliate destinations unless and until the site operator has the required programme approval and adds correctly tagged links for that marketplace.
          </p>
          <p className="pt-2 text-xs text-[#6B6356]">
            Our platform does NOT automatically redirect visitors to a different country if a product is unavailable in their chosen marketplace. Instead, we explicitly notify you that the item is unavailable in your selected region.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="font-serif text-xl font-bold text-[#171717]">
            Independent Editorial Integrity
          </h3>
          <p>
            Outfit selections are presented as independent editorial recommendations. Any future sponsored placement or paid brand relationship should be clearly identified on the relevant page.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="font-serif text-xl font-bold text-[#171717]">
            Pricing & Availability Disclaimer
          </h3>
          <p>
            Product prices, sizes, shipping options and availability are controlled by Amazon and can change at any time. Confirm the latest details on the Amazon product page and at checkout.
          </p>
        </section>
      </div>
    </div>
  );
};
