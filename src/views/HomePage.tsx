import React, { useState } from 'react';
import { Collection, Marketplace, ProductOutfit } from '../types';
import { OutfitCard } from '../components/OutfitCard';
import { EmptyState } from '../components/EmptyState';
import { ArrowRight, Sparkles, AlertCircle, Compass, Layers, ShieldCheck, Tag, RefreshCw } from 'lucide-react';

interface HomePageProps {
  products: ProductOutfit[];
  collections: Collection[];
  selectedMarketplace: Marketplace;
  isDiwali?: boolean;
  searchQuery: string;
  isConfigured: boolean;
  isLoading: boolean;
  errorMessage?: string | null;
  onRefresh?: () => void;
  onNavigate: (path: string) => void;
  onSelectOutfit: (slug: string) => void;
  onSelectCollection: (slug: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  products,
  collections,
  selectedMarketplace,
  isDiwali = false,
  searchQuery,
  isConfigured,
  isLoading,
  errorMessage,
  onRefresh,
  onNavigate,
  onSelectOutfit,
  onSelectCollection,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const publishedProducts = products.filter((p) => p.status === 'published');

  // Filter by search and category
  const filteredProducts = publishedProducts.filter((p) => p.productType !== 'combo').filter((p) => {
    const matchesSearch =
      !searchQuery ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.collectionName && p.collectionName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      p.components.some((c) => c.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory =
      selectedCategory === 'all' ||
      p.audience === selectedCategory ||
      p.category.toLowerCase() === selectedCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  const featuredOutfits = publishedProducts.filter((p) => p.featured && p.productType !== 'combo');
  const comboSets = publishedProducts.filter((p) => p.productType === 'combo');

  const categories = [
    { id: 'all', label: 'All Curations' },
    { id: 'men', label: "Men's Looks" },
    { id: 'women', label: "Women's Looks" },
    { id: 'Smart Tailoring', label: 'Smart Tailoring' },
    { id: 'Summer Linen', label: 'Summer Linen' },
    { id: 'Old Money', label: 'Old Money' },
    { id: 'Evening Noir', label: 'Evening Noir' },
    { id: 'Streetwear', label: 'Streetwear' },
  ];

  return (
    <div className="space-y-20 pb-16">
      {/* Database Fetch Error Notice */}
      {isConfigured && errorMessage && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
          <div className="p-4 bg-red-50 border border-red-200 text-xs text-red-800 rounded flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span><strong>Lookbook temporarily unavailable.</strong> Please try again in a moment.</span>
            </div>
            {onRefresh && (
              <button
                onClick={onRefresh}
                className="px-3 py-1 bg-white border border-red-300 text-red-800 font-bold uppercase text-[10px] tracking-wider rounded hover:bg-red-50 flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Retry</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Premium Editorial Hero Campaign Section */}
      <section className="seasonal-hero relative bg-[#171717] text-[#F6F1E8] overflow-hidden py-24 sm:py-32 border-b border-neutral-800">
        {/* Subtle geometric luxury grid overlay */}
        <div className="absolute inset-0 opacity-[0.07] pointer-events-none">
          <div className="w-full h-full border border-white/20 grid grid-cols-4 sm:grid-cols-8">
            {Array.from({ length: 32 }).map((_, i) => (
              <div key={i} className="border-r border-b border-white/20"></div>
            ))}
          </div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Headline & Pitch */}
            <div className="lg:col-span-7 min-w-0 space-y-6 text-center lg:text-left">
              <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 px-3.5 py-1 bg-white/10 text-white rounded-full text-[10px] sm:text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.25em] font-semibold backdrop-blur-sm border border-white/10">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F36A2E] animate-pulse"></span>
                <span>{isDiwali ? 'Diwali Special • The Festival of Light' : 'Issue 01 • Curated Amazon Capsule Wardrobes'}</span>
              </div>

              <h1 className="max-w-full break-words font-serif text-3xl sm:text-6xl md:text-7xl font-black tracking-tight uppercase leading-[0.98] sm:leading-[0.95] text-white">
                {isDiwali ? (
                  <>THE FESTIVAL <br /><span className="text-[#F36A2E] font-serif italic lowercase font-normal">of light &amp; style</span><br />BEGINS HERE.</>
                ) : (
                  <>SILHOUETTES <br /><span className="text-[#F36A2E] font-serif italic lowercase font-normal">for the</span> <br />DISCERNING EYE.</>
                )}
              </h1>

              <p className="max-w-xl text-sm sm:text-base text-neutral-300 font-sans leading-relaxed tracking-wide">
                {isDiwali ? 'Celebrate the season of light with thoughtfully curated looks, warm festive details and direct links to the relevant Amazon marketplace when a piece is available in your region.' : 'High-fashion editorial discovery without the boutique markup. Explore cohesive, runway-inspired outfits with direct links to the relevant Amazon marketplace when a piece is available in your region.'}
              </p>

              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                <button
                  onClick={() => onNavigate('/men')}
                  className="px-8 py-3.5 bg-[#F36A2E] hover:bg-white hover:text-[#171717] text-white text-xs uppercase tracking-[0.2em] font-bold transition-all shadow-lg hover:shadow-xl cursor-pointer rounded-none flex items-center gap-2 group"
                >
                  <span>Explore Men&apos;s Edit</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => onNavigate('/women')}
                  className="px-8 py-3.5 bg-transparent border border-white text-white hover:bg-white hover:text-[#171717] text-xs uppercase tracking-[0.2em] font-bold transition-all cursor-pointer rounded-none flex items-center gap-2 group"
                >
                  <span>Explore Women&apos;s Edit</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              <div className="pt-6 text-[11px] uppercase tracking-[0.2em] text-neutral-400 font-mono flex items-center justify-center lg:justify-start gap-4 sm:gap-6">
                <span>Direct Amazon Links</span>
                <span>•</span>
                <span>No Cart Markup</span>
                <span>•</span>
                <span>INDIA • US + ONELINK</span>
              </div>
            </div>

            {/* Right Editorial Campaign Graphic Billboard */}
            <div className="lg:col-span-5 min-w-0 flex justify-center">
              <div className="w-full max-w-md bg-gradient-to-br from-[#24211D] to-[#141312] border border-[#3E382E] p-5 sm:p-8 rounded-sm shadow-2xl space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#F36A2E]/10 rounded-full blur-2xl pointer-events-none"></div>

                <div className="flex items-center justify-between border-b border-white/10 pb-4 text-[10px] tracking-[0.25em] uppercase text-neutral-400">
                  <span className="text-[#F36A2E] font-bold">OUTFIT FEVER EDITORIAL</span>
                  <span>SEASON 2026</span>
                </div>

                <div className="space-y-4 py-4">
                  <div className="editorial-logo-frame w-full h-[112px] sm:h-[128px] bg-white rounded-sm overflow-hidden border border-white/10 shadow-lg relative">
                    <img
                      src="/assets/outfit-fever-brand-banner.png"
                      alt="OUTFIT FEVER — Fashion, Apparel, Collection"
                      className="editorial-logo-normal w-full h-full object-cover object-center"
                      loading="eager"
                      decoding="async"
                    />
                    <img
                      src="/assets/diwali-brand-banner.jpg"
                      alt="OUTFIT FEVER Diwali — Fashion, Apparel, Collection"
                      className="editorial-logo-diwali w-full h-full object-cover object-center"
                      loading="eager"
                      decoding="async"
                    />
                  </div>
                  <div className="text-center space-y-1">
                    <h3 className="font-serif text-2xl font-bold uppercase tracking-wider text-white">
                      {isDiwali ? 'The Diwali Edit' : 'Curated Runway Capsules'}
                    </h3>
                    <p className="text-xs text-neutral-400 max-w-xs mx-auto leading-relaxed">
                      {isDiwali ? 'A little extra glow for your festive wardrobe. Discover considered looks for the celebrations.' : 'Considered outfit edits with direct links to regional Amazon storefronts where available.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 text-center text-[10px] tracking-wider uppercase font-mono">
                  <div className="p-3 bg-white/5 border border-white/10 rounded">
                    <div className="text-[#F36A2E] font-bold text-sm font-sans">M / W</div>
                    <div className="text-neutral-400">Men &amp; Women</div>
                  </div>
                  <div className="p-3 bg-white/5 border border-white/10 rounded">
                    <div className="text-white font-bold text-sm font-sans">NO CART</div>
                    <div className="text-neutral-400">Checkout on Amazon</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dual Editorial Campaign Sections: Men & Women Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Men's Campaign Banner */}
          <div
            onClick={() => onNavigate('/men')}
            className="group relative bg-[#1D1B18] text-[#F6F1E8] p-10 sm:p-14 overflow-hidden rounded-sm cursor-pointer border border-[#332E27] hover:border-[#F36A2E] transition-all duration-300 flex flex-col justify-between min-h-[340px]"
          >
            <div className="space-y-2">
              <span className="text-[10px] tracking-[0.3em] uppercase text-[#F36A2E] font-bold">
                Capsule 01 / Sartorial
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white group-hover:text-[#F36A2E] transition-colors">
                The Men&apos;s Collection
              </h2>
              <p className="text-xs sm:text-sm text-neutral-300 max-w-sm leading-relaxed">
                Tailored linen, architectural blazers, pleated trousers, and heritage loafers selected for timeless sophistication.
              </p>
            </div>
            <div className="pt-6 flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-bold text-white group-hover:translate-x-1 transition-transform">
              <span>View Men&apos;s Lookbook</span>
              <ArrowRight className="w-4 h-4 text-[#F36A2E]" />
            </div>
          </div>

          {/* Women's Campaign Banner */}
          <div
            onClick={() => onNavigate('/women')}
            className="group relative bg-[#2A2621] text-[#F6F1E8] p-10 sm:p-14 overflow-hidden rounded-sm cursor-pointer border border-[#3D372F] hover:border-[#F36A2E] transition-all duration-300 flex flex-col justify-between min-h-[340px]"
          >
            <div className="space-y-2">
              <span className="text-[10px] tracking-[0.3em] uppercase text-[#F36A2E] font-bold">
                Capsule 02 / Contemporary
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white group-hover:text-[#F36A2E] transition-colors">
                The Women&apos;s Collection
              </h2>
              <p className="text-xs sm:text-sm text-neutral-300 max-w-sm leading-relaxed">
                Sculptural tailoring, flowing trench silhouettes, monochrome minimalism, and curated statement accessories.
              </p>
            </div>
            <div className="pt-6 flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-bold text-white group-hover:translate-x-1 transition-transform">
              <span>View Women&apos;s Lookbook</span>
              <ArrowRight className="w-4 h-4 text-[#F36A2E]" />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Outfits Showcase */}
      {featuredOutfits.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5DDD0] pb-4">
            <div>
              <span className="text-[10px] tracking-[0.3em] uppercase text-[#888073] font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#F36A2E]" />
                Editor&apos;s Recommendation
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-black text-[#171717] tracking-tight uppercase mt-1">
                Featured Outfits
              </h2>
            </div>
            <p className="text-xs text-[#6B6356] font-sans">
              Hand-picked head-to-toe styling with multi-marketplace Amazon links
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredOutfits.map((outfit) => (
              <OutfitCard
                key={outfit.id}
                outfit={outfit}
                selectedMarketplace={selectedMarketplace}
                onSelect={onSelectOutfit}
              />
            ))}
          </div>
        </section>
      )}

      {/* Dedicated Combo Wardrobe — always visible, independent of the regular wardrobe */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden border border-[#CFC2AB] bg-[#EDE4D5] p-6 sm:p-10 lg:p-12">
          <div className="absolute -right-12 -top-16 w-64 h-64 rounded-full border border-[#BDA77F]/40 pointer-events-none" />
          <div className="absolute -right-4 -top-8 w-44 h-44 rounded-full border border-[#BDA77F]/30 pointer-events-none" />
          <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-5 border-b border-[#CFC2AB] pb-6">
            <div>
              <span className="text-[10px] tracking-[0.3em] uppercase text-[#A36B24] font-bold">Styled Together • Complete Looks</span>
              <h2 className="font-serif text-3xl sm:text-4xl font-black text-[#211D18] tracking-tight uppercase mt-2">The Combo Wardrobe</h2>
              <p className="text-sm text-[#655B4D] mt-2 max-w-xl leading-relaxed">Thoughtfully paired shirts, trousers, shoes and accessories — one complete look, with every piece shoppable individually.</p>
            </div>
            <button onClick={() => onNavigate('/combos')} className="shrink-0 inline-flex items-center gap-2 px-5 py-3 bg-[#211D18] text-white hover:bg-[#A36B24] text-[11px] uppercase tracking-[0.18em] font-bold transition-colors cursor-pointer">
              Explore Combo Wardrobe <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          {comboSets.length > 0 ? (
            <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 pt-8">
              {comboSets.slice(0, 3).map((combo) => (
                <OutfitCard key={combo.id} outfit={combo} selectedMarketplace={selectedMarketplace} onSelect={onSelectOutfit} />
              ))}
            </div>
          ) : (
            <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6">
              <div>
                <p className="font-serif text-xl sm:text-2xl font-bold text-[#29231B]">Our first complete looks are being styled.</p>
                <p className="text-xs text-[#655B4D] mt-1">New combo outfits will appear here as soon as they are published.</p>
              </div>
              <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-bold text-[#8C642F] border border-[#C8B48E] px-3 py-2 w-fit">Coming Soon</span>
            </div>
          )}
        </div>
      </section>

      {/* Curated Theme Collections Showcase */}
      {collections.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5DDD0] pb-4">
            <div>
              <span className="text-[10px] tracking-[0.3em] uppercase text-[#888073] font-bold">
                Styling Chapters
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-black text-[#171717] tracking-tight uppercase mt-1">
                Curated Collections
              </h2>
            </div>
            <button
              onClick={() => onNavigate('/collections')}
              className="text-xs uppercase tracking-widest font-bold text-[#171717] hover:text-[#F36A2E] flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>All Collections</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.slice(0, 3).map((col) => {
              const count = publishedProducts.filter((p) => p.collectionId === col.id).length;
              return (
                <div
                  key={col.id}
                  onClick={() => onSelectCollection(col.slug)}
                  className="group p-8 bg-white border border-[#E5DDD0] hover:border-[#171717] transition-all duration-300 rounded-sm cursor-pointer flex flex-col justify-between space-y-6 shadow-sm hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#888073] font-medium mb-3">
                      <span>{col.season || 'Capsule'}</span>
                      <span className="font-bold text-[#171717]">{count} Outfits</span>
                    </div>
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#171717] group-hover:text-[#F36A2E] transition-colors">
                      {col.name}
                    </h3>
                    <p className="text-xs text-[#5C5549] mt-2 line-clamp-2 leading-relaxed">
                      {col.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#F0EAE0] flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[#F36A2E]">
                      {col.audience}
                    </span>
                    <span className="text-[11px] uppercase tracking-wider font-bold text-[#171717] group-hover:text-[#F36A2E] flex items-center gap-1">
                      <span>Browse Collection</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Main Discover & Filter Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-[#E5DDD0] pb-6">
          <div>
            <span className="text-[10px] tracking-[0.3em] uppercase text-[#888073] font-bold">
              The Wardrobe Catalog
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-black text-[#171717] tracking-tight uppercase mt-1">
              Curated Outfits
            </h2>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center flex-wrap gap-2">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 text-xs uppercase tracking-wider font-semibold rounded-none cursor-pointer transition-all ${
                    isActive
                      ? 'bg-[#171717] text-white shadow-sm'
                      : 'bg-white border border-[#DDD3C2] text-[#5C5549] hover:border-[#171717] hover:text-[#171717]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Products Grid or Polished Empty State */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredProducts.map((outfit) => (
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
            title={
              searchQuery
                ? `No outfits matching "${searchQuery}"`
                : 'Curating The Next Editorial Season'
            }
            subtitle={
              searchQuery
                ? 'Try broadening your search term or exploring our curated categories above.'
                : 'Our first editorial selection is being prepared. New looks and outfit ideas will appear here soon.'
            }
            onResetFilter={
              searchQuery || selectedCategory !== 'all'
                ? () => {
                    setSelectedCategory('all');
                  }
                : undefined
            }
          />
        )}
      </section>

      {/* Editorial Promotional Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#EFE9DF] border border-[#DDD3C2] p-8 sm:p-12 rounded-sm text-center max-w-4xl mx-auto space-y-4">
          <span className="text-[10px] tracking-[0.3em] uppercase text-[#F36A2E] font-bold">
            The OUTFIT FEVER Philosophy
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl font-black text-[#171717] uppercase">
            Curated Taste. Direct Amazon Commerce.
          </h3>
          <p className="text-xs sm:text-sm text-[#5C5549] max-w-xl mx-auto leading-relaxed">
            We eliminate hours of scrolling through endless product pages. Every look is styled as a complete ensemble. India uses its local Amazon link, while eligible international shoppers can be redirected through Amazon OneLink.
          </p>
          <div className="pt-2">
            <button
              onClick={() => onNavigate('/about')}
              className="text-xs uppercase tracking-widest font-bold text-[#171717] hover:text-[#F36A2E] underline underline-offset-4 cursor-pointer"
            >
              Read Our Full Editorial Story &rarr;
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
