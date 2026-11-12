import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface LegalPageProps {
  type: 'privacy' | 'terms';
  onBack: () => void;
}

export const LegalPages: React.FC<LegalPageProps> = ({ type, onBack }) => {
  const isPrivacy = type === 'privacy';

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
          Legal & Governance
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-black text-[#171717] uppercase tracking-tight">
          {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
        </h1>
        <p className="text-sm text-[#5C5549] font-sans">
          Effective Date: November 12, 2026
        </p>
      </div>

      <div className="prose prose-sm text-[#474136] leading-relaxed space-y-6 font-sans">
        {isPrivacy ? (
          <>
            <h2 className="font-serif text-xl font-bold text-[#171717]">1. Minimalist Data Philosophy</h2>
            <p>
              OUTFIT FEVER does not operate user accounts for public shoppers. We do not require registration, collect credit card details, store billing or shipping addresses, or execute ecommerce checkout transactions. All shopping carts and transactions are completed exclusively on Amazon.
            </p>

            <h2 className="font-serif text-xl font-bold text-[#171717]">2. Local Storage & Country Preference</h2>
            <p>
              Your selected marketplace is saved locally in your browser&apos;s <code className="bg-[#EFE9DF] px-1 py-0.5 rounded text-xs font-mono">localStorage</code> so the site can remember your preference. This preference is stored on your device.
            </p>

            <h2 className="font-serif text-xl font-bold text-[#171717]">3. Amazon Associates & Third-Party Cookies</h2>
            <p>
              When you click on shoppable outbound links to Amazon marketplaces, Amazon may employ tracking cookies to record qualifying referral sales in accordance with the Amazon Associates Operating Agreement. Please review Amazon&apos;s Privacy Notice for complete details regarding how they process customer data.
            </p>

            <h2 className="font-serif text-xl font-bold text-[#171717]">4. Anonymous Storefront Analytics</h2>
            <p>
              We collect limited first-party storefront activity counts such as public page views, product detail views and clicks on outbound Amazon links. A random session identifier is stored in sessionStorage for the current browser tab session so we can count approximate sessions; it is not linked to your name or email. Our analytics table does not store raw IP addresses, names, email addresses or the products you purchase. For contact-form abuse prevention, Cloudflare Turnstile processes an anti-spam verification request and may receive your IP address and browser/device signals. Our server also derives a salted, one-way SHA-256 hash from the network identifier for rate limiting; the hash, rather than the raw address, is stored in a restricted rate-limit table. Some browsers or privacy tools may block analytics events, so counts are estimates rather than a complete record of every visitor. Analytics records are accessible only to authorized administrators and are used to understand storefront performance.
            </p>

            <h2 className="font-serif text-xl font-bold text-[#171717]">5. Contact & Editorial Inquiries</h2>
            <p>
              If you submit our contact form, we collect your name, email address, inquiry subject and message. These details are stored in our Supabase contact inbox and are accessible to authorized site administrators so they can respond. We do not use contact submissions for advertising. Messages should be deleted when they are no longer needed for the inquiry or legitimate business records.
            </p>
          </>
        ) : (
          <>
            <h2 className="font-serif text-xl font-bold text-[#171717]">1. Acceptance of Terms</h2>
            <p>
              By accessing OUTFIT FEVER, you agree to these Terms of Service. If you disagree with any portion of these terms, please discontinue use of this website.
            </p>

            <h2 className="font-serif text-xl font-bold text-[#171717]">2. Nature of Service: Affiliate Discovery</h2>
            <p>
              OUTFIT FEVER is a fashion discovery and affiliate-link website, not a retailer, manufacturer or shipping provider. Product listings on Amazon may be sold by Amazon or third-party marketplace merchants. Any purchase is completed on Amazon under the terms shown on the relevant product and checkout pages.
            </p>

            <h2 className="font-serif text-xl font-bold text-[#171717]">3. Pricing, Sizing & Merchant Disclaimers</h2>
            <p>
              Product availability, pricing, sizes, seller details and delivery options can change. OUTFIT FEVER does not guarantee stock, fit, quality, pricing or delivery. Review the Amazon listing before purchasing. Questions about orders, returns, refunds or fulfilment must be addressed to Amazon or the seller shown on the order.
            </p>

            <h2 className="font-serif text-xl font-bold text-[#171717]">4. Intellectual Property</h2>
            <p>
              The OUTFIT FEVER name, original site copy and design assets are owned by or licensed to the site operator. Product images, marketplace marks and third-party brand names remain the property of their respective rights holders and must be used only where permitted. Amazon and Amazon Associates are trademarks of Amazon.com, Inc. or its affiliates.
            </p>
          </>
        )}
      </div>
    </div>
  );
};
