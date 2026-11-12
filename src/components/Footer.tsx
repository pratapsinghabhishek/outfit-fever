import React from 'react';
import { Marketplace, MARKETPLACES } from '../types';
import { ExternalLink, Instagram } from 'lucide-react';

interface FooterProps {
  onNavigate: (path: string) => void;
  selectedMarketplace: Marketplace;
  onSelectMarketplace: (m: Marketplace) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  selectedMarketplace,
  onSelectMarketplace,
}) => {
  return (
    <footer className="bg-[#171717] text-[#F6F1E8] border-t border-neutral-800 pt-16 pb-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-neutral-800">
          {/* Brand & Editorial Mission */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-1.5 font-serif font-black tracking-[0.22em] text-2xl uppercase text-white">
              <span>OUTFIT</span>
              <span className="text-[#F36A2E] inline-block font-sans text-xl">/</span>
              <span>FEVER</span>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed font-sans">
              A curated digital lookbook translating modern runway trends and timeless aesthetics into effortless, shoppable capsules directly through Amazon.
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-neutral-800 text-[11px] text-[#F36A2E] font-medium border border-neutral-700">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F36A2E]"></span>
                Curated Fashion Platform
              </span>
            </div>
            <div className="pt-4 space-y-2">
              <h4 className="text-[10px] font-bold tracking-[0.25em] uppercase text-white">Follow the Edit</h4>
              <div className="flex flex-wrap gap-3 text-xs text-neutral-400">
                <a href="https://www.instagram.com/outfitfever.offical/" target="_blank" rel="noopener noreferrer" aria-label="Follow OUTFIT FEVER on Instagram" className="inline-flex items-center gap-1.5 hover:text-[#F36A2E] transition-colors">
                  <Instagram className="w-4 h-4" />
                  Instagram
                </a>
                <a href="https://pin.it/5cnLqpPht" target="_blank" rel="noopener noreferrer" aria-label="Follow OUTFIT FEVER on Pinterest" className="inline-flex items-center gap-1.5 hover:text-[#F36A2E] transition-colors">
                  <span className="w-4 h-4 rounded-full border border-current flex items-center justify-center font-serif font-bold text-[10px]">P</span>
                  Pinterest
                </a>
              </div>
            </div>
            <div className="pt-3 border-t border-neutral-800">
              <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500 mb-1">Website crafted by</p>
              <a href="https://www.instagram.com/w.builderji/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-neutral-300 hover:text-[#F36A2E] transition-colors">
                <Instagram className="w-3.5 h-3.5" /> w.builderji
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Quick Discovery Navigation */}
          <div>
            <h4 className="text-[11px] font-bold tracking-[0.25em] uppercase text-white mb-4 font-serif">
              Discovery
            </h4>
            <ul className="space-y-2.5 text-xs text-neutral-400">
              <li>
                <button
                  onClick={() => onNavigate('/men')}
                  className="hover:text-[#F36A2E] transition-colors cursor-pointer"
                >
                  Men&apos;s Capsule Collection
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/women')}
                  className="hover:text-[#F36A2E] transition-colors cursor-pointer"
                >
                  Women&apos;s Capsule Collection
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/collections')}
                  className="hover:text-[#F36A2E] transition-colors cursor-pointer"
                >
                  Curated Theme Collections
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/combos')}
                  className="hover:text-[#F36A2E] transition-colors cursor-pointer"
                >
                  Combo Sets
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/')}
                  className="hover:text-[#F36A2E] transition-colors cursor-pointer"
                >
                  Latest Runway Drops
                </button>
              </li>
            </ul>
          </div>

          {/* Supported Amazon Marketplaces */}
          <div>
            <h4 className="text-[11px] font-bold tracking-[0.25em] uppercase text-white mb-4 font-serif">
              Shop On Amazon
            </h4>
            <div className="space-y-2 text-xs">
              {(['IN', 'US'] as Marketplace[]).map((key) => {
                const item = MARKETPLACES[key];
                const isActive = key === selectedMarketplace;
                return (
                  <button
                    key={key}
                    onClick={() => onSelectMarketplace(key)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-left transition-colors cursor-pointer border ${
                      isActive
                        ? 'bg-[#F36A2E]/15 border-[#F36A2E] text-white font-medium'
                        : 'border-neutral-800 hover:border-neutral-700 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{item.flag}</span>
                      <span>{item.name}</span>
                    </span>
                    <span className="text-[10px] text-neutral-500 font-mono">
                      {item.domain}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Legal, Disclosures, & Admin */}
          <div>
            <h4 className="text-[11px] font-bold tracking-[0.25em] uppercase text-white mb-4 font-serif">
              Compliance & Legal
            </h4>
            <ul className="space-y-2.5 text-xs text-neutral-400">
              <li>
                <button
                  onClick={() => onNavigate('/affiliate-disclosure')}
                  className="hover:text-[#F36A2E] transition-colors cursor-pointer flex items-center gap-1 text-white font-medium"
                >
                  <span>Affiliate Disclosure (paid link)</span>
                  <ExternalLink className="w-3 h-3 text-[#F36A2E]" />
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/about')}
                  className="hover:text-[#F36A2E] transition-colors cursor-pointer"
                >
                  Editorial Philosophy
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/contact')}
                  className="hover:text-[#F36A2E] transition-colors cursor-pointer"
                >
                  Contact & Inquiries
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/privacy')}
                  className="hover:text-[#F36A2E] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/terms')}
                  className="hover:text-[#F36A2E] transition-colors cursor-pointer"
                >
                  Terms of Service
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Amazon Associates Compliance Full Notice Box */}
        <div className="pt-8 text-neutral-400 text-[11px] leading-relaxed space-y-2.5 font-sans">
          <p className="font-semibold text-white tracking-wide">
            As an Amazon Associate I earn from qualifying purchases.
          </p>
          <p>
            Some product links are affiliate links and are marked “(paid link)”. If you click one and make a qualifying purchase, the site operator may earn a commission at no additional cost to you.
          </p>
          <p>
            OUTFIT FEVER is an independent fashion discovery website. Some links may be affiliate links. When a visitor clicks a tagged link and makes a qualifying purchase, the site may earn a commission at no additional cost to the customer. Amazon handles product pricing, availability, checkout, delivery, returns, and customer support.
          </p>
          <p className="text-neutral-500">
            All shopping cart operations, payments, order fulfillments, and customer support occur exclusively on Amazon. Product prices, sizing availability, and delivery guarantees are authoritative on Amazon at the moment of checkout.
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-4 text-neutral-500 text-[10px] border-t border-neutral-900 gap-2">
            <div>
              &copy; {new Date().getFullYear()} OUTFIT FEVER. All rights reserved. Curated fashion discovery platform.
            </div>
            <div className="flex gap-4">
              <span>No cart or payment collected on-site</span>
              <span>All checkout directly on Amazon</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
