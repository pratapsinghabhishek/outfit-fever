import React from 'react';
import { Marketplace, MARKETPLACES, ProductOutfit } from '../types';
import { getComponentMarketplaceLink } from '../utils/amazon';
import { EditorialPlaceholder } from './EditorialPlaceholder';
import { ArrowUpRight, Layers, CheckCircle2, AlertCircle } from 'lucide-react';

interface OutfitCardProps {
  outfit: ProductOutfit;
  selectedMarketplace: Marketplace;
  onSelect: (slug: string) => void;
}

export const OutfitCard: React.FC<OutfitCardProps> = ({
  outfit,
  selectedMarketplace,
  onSelect,
}) => {
  const currentMarket = MARKETPLACES[selectedMarketplace] || MARKETPLACES.IN;

  // Check how many components have affiliate links for the selected marketplace
  const availableCount = outfit.components.filter(
    (c) => getComponentMarketplaceLink(c.affiliateUrls, selectedMarketplace).isAvailable
  ).length;

  const totalComponents = outfit.components.length;
  const isAvailableInSelectedMarket = availableCount > 0;

  return (
    <button
      type="button"
      onClick={() => onSelect(outfit.slug)}
      aria-label={`Explore ${outfit.title}`}
      className="group flex w-full flex-col bg-white border border-[#E5DDD0] rounded-sm overflow-hidden text-left hover:border-[#171717] hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F36A2E] focus-visible:ring-offset-2 transition-all duration-300 cursor-pointer editorial-card"
    >
      {/* Visual Header / Cover Image or Branded Editorial Placeholder */}
      <div className="relative overflow-hidden bg-[#EFE9DF]">
        {(outfit.coverImageUrl || outfit.coverImagePath) ? (
          <img
            src={outfit.coverImageUrl || outfit.coverImagePath || ''}
            alt={outfit.title}
            className="w-full aspect-[3/4] object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <EditorialPlaceholder
            title={outfit.title}
            category={outfit.category}
            aspectRatio="portrait"
            className="group-hover:scale-[1.02] transition-transform duration-500"
          />
        )}

        {/* Audience & Category Overlays */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10 pointer-events-none">
          <span className="px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] font-bold bg-[#171717] text-white rounded-none shadow-sm">
            {outfit.audience}
          </span>
          {outfit.productType === 'combo' && (
            <span className="px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] font-bold bg-[#F36A2E] text-white rounded-none shadow-sm">Combo Set</span>
          )}
          {outfit.productType === 'single_item' && (
            <span className="px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] font-bold bg-white/95 text-[#171717] rounded-none shadow-sm">Individual Pick</span>
          )}
          {outfit.productType === 'outfit' && (
            <span className="px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] font-bold bg-white/95 text-[#171717] rounded-none shadow-sm">Outfit Edit</span>
          )}
          {outfit.featured && (
            <span className="px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] font-bold bg-[#F36A2E] text-white rounded-none shadow-sm">
              Featured Edit
            </span>
          )}
        </div>

        {/* Piece count badge */}
        <div className="absolute bottom-3 right-3 z-10 pointer-events-none">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold bg-[#171717]/85 backdrop-blur-sm text-[#F6F1E8] border border-white/20">
            <Layers className="w-3 h-3 text-[#F36A2E]" />
            <span>{totalComponents} {totalComponents === 1 ? 'Piece' : 'Pieces'}</span>
          </span>
        </div>
      </div>

      {/* Card Details */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center justify-between text-[10px] tracking-[0.2em] uppercase text-[#857D70] mb-1 font-medium">
            <span>{outfit.collectionName || outfit.category}</span>
            <span className="text-[#171717] font-semibold">{outfit.category}</span>
          </div>

          <h3 className="font-serif text-lg font-bold text-[#171717] group-hover:text-[#F36A2E] transition-colors line-clamp-1 leading-snug">
            {outfit.title}
          </h3>

          <p className="text-xs text-[#5C5549] line-clamp-2 mt-1.5 leading-relaxed font-sans">
            {outfit.tagline || outfit.description}
          </p>
        </div>

        {/* Marketplace Availability Indicator */}
        <div className="pt-3 border-t border-[#EDE5D8] flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-sm">{currentMarket.flag}</span>
            {isAvailableInSelectedMarket ? (
              <span className="text-[11px] text-emerald-800 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>
                  {availableCount === totalComponents
                    ? 'All items linked on Amazon'
                    : `${availableCount}/${totalComponents} items linked on Amazon`}
                </span>
              </span>
            ) : (
              <span className="text-[11px] text-amber-900 font-medium flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Unavailable in {currentMarket.shortName}</span>
              </span>
            )}
          </div>

          <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider font-bold text-[#171717] group-hover:text-[#F36A2E] group-hover:translate-x-0.5 transition-all">
            <span>Explore</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </button>
  );
};
