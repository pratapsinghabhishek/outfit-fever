import React from 'react';
import { Collection, Marketplace, ProductOutfit } from '../types';
import { OutfitCard } from '../components/OutfitCard';
import { EmptyState } from '../components/EmptyState';
import { ArrowLeft, ArrowRight, Layers } from 'lucide-react';

interface CollectionsPageProps {
  collections: Collection[];
  products: ProductOutfit[];
  selectedMarketplace: Marketplace;
  activeCollectionSlug?: string;
  onSelectCollection: (slug: string) => void;
  onSelectOutfit: (slug: string) => void;
  onNavigate: (path: string) => void;
}

export const CollectionsPage: React.FC<CollectionsPageProps> = ({
  collections,
  products,
  selectedMarketplace,
  activeCollectionSlug,
  onSelectCollection,
  onSelectOutfit,
  onNavigate,
}) => {
  const publishedProducts = products.filter((p) => p.status === 'published' && p.productType !== 'combo');

  // If a specific collection is selected
  const activeCollection = collections.find((c) => c.slug === activeCollectionSlug);

  if (activeCollection) {
    const collectionOutfits = publishedProducts.filter(
      (p) => p.collectionId === activeCollection.id || p.collectionSlug === activeCollection.slug
    );

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 animate-in fade-in duration-200">
        {/* Breadcrumb Header */}
        <div className="border-b border-[#E5DDD0] pb-8 space-y-4">
          <button
            onClick={() => onNavigate('/collections')}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-[#888073] hover:text-[#171717] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Collections</span>
          </button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <span className="text-[10px] tracking-[0.3em] uppercase text-[#F36A2E] font-bold">
                {activeCollection.season || 'Editorial'} Capsule
              </span>
              <h1 className="font-serif text-3xl sm:text-5xl font-black text-[#171717] uppercase tracking-tight">
                {activeCollection.name}
              </h1>
              <p className="text-sm text-[#5C5549] max-w-xl font-sans leading-relaxed">
                {activeCollection.description}
              </p>
            </div>

            <div className="p-4 bg-white border border-[#DDD3C2] rounded-sm space-y-1 text-xs">
              <div className="text-[10px] uppercase tracking-wider font-bold text-[#888073]">
                Target Audience
              </div>
              <div className="font-serif font-bold text-[#171717] uppercase text-sm">
                {activeCollection.audience} Collection
              </div>
            </div>
          </div>
        </div>

        {/* Collection Outfits Grid */}
        {collectionOutfits.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {collectionOutfits.map((outfit) => (
              <OutfitCard
                key={outfit.id}
                outfit={outfit}
                selectedMarketplace={selectedMarketplace}
                onSelect={onSelectOutfit}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            categoryName={activeCollection.name}
            title={`No Published Outfits in ${activeCollection.name}`}
            subtitle="This collection is being prepared. New curated looks will appear here soon."
          />
        )}
      </div>
    );
  }

  // All Collections Overview View
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 animate-in fade-in duration-200">
      {/* Overview Header */}
      <div className="border-b border-[#E5DDD0] pb-8">
        <button
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-[#888073] hover:text-[#171717] mb-4 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Home</span>
        </button>

        <div className="space-y-2">
          <span className="text-[10px] tracking-[0.3em] uppercase text-[#F36A2E] font-bold">
            Curated Themes & Moodboards
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-black text-[#171717] uppercase tracking-tight">
            Curated Collections
          </h1>
          <p className="text-sm text-[#5C5549] max-w-2xl font-sans leading-relaxed">
            Cohesive stylistic worlds crafted around specific aesthetics, fabrications, and seasonal occasions. Explore outfits grouped by mood.
          </p>
        </div>
      </div>

      {/* Collections Grid */}
      {collections.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {collections.map((col) => {
            const outfitCount = publishedProducts.filter(
              (p) => p.collectionId === col.id || p.collectionSlug === col.slug
            ).length;

            return (
              <div
                key={col.id}
                role="button"
                tabIndex={0}
                aria-label={'Open ' + col.name + ' collection'}
                onClick={() => onSelectCollection(col.slug)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelectCollection(col.slug);
                  }
                }}
                className="group bg-white border border-[#E5DDD0] hover:border-[#171717] transition-all duration-300 rounded-sm cursor-pointer overflow-hidden shadow-sm hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F36A2E] flex flex-col"
              >
                <div className="aspect-[16/9] overflow-hidden bg-gradient-to-br from-[#28231F] to-[#151412] text-[#F6F1E8]">
                  {col.coverImageUrl ? (
                    <img src={col.coverImageUrl} alt={col.name + ' collection'} loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 relative">
                      <span className="font-serif italic text-4xl text-[#F36A2E]">OF</span>
                      <span className="text-[9px] uppercase tracking-[0.3em] text-[#D9D2C7]">OUTFIT FEVER EDITORIAL</span>
                      <span className="absolute inset-3 border border-white/10 pointer-events-none" />
                    </div>
                  )}
                </div>
                <div className="p-8 flex flex-col justify-between space-y-6 flex-1">
                  <div>
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#888073] font-medium mb-3">
                      <span>{col.season || 'Capsule'}</span>
                      <span className="font-bold text-[#171717]">{outfitCount} Published</span>
                    </div>
                    <h3 className="font-serif text-2xl font-bold text-[#171717] group-hover:text-[#F36A2E] transition-colors">
                      {col.name}
                    </h3>
                    <p className="text-xs text-[#5C5549] mt-3 line-clamp-3 leading-relaxed">
                      {col.description}
                    </p>
                  </div>
                  <div className="pt-6 border-t border-[#F0EAE0] flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[#F36A2E]">
                      {col.audience}
                    </span>
                    <span className="text-xs uppercase tracking-widest font-bold text-[#171717] group-hover:text-[#F36A2E] flex items-center gap-1.5 group-hover:translate-x-1 transition-transform">
                      <span>Enter Capsule</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#F36A2E]" />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No Active Collections Found"
          subtitle="Our collection chapters are being curated now. Please check back soon for the first edit."
        />
      )}
    </div>
  );
};
