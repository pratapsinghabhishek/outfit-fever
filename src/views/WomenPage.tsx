import React, { useState } from 'react';
import { Marketplace, ProductOutfit } from '../types';
import { OutfitCard } from '../components/OutfitCard';
import { EmptyState } from '../components/EmptyState';
import { ArrowLeft } from 'lucide-react';

interface WomenPageProps {
  products: ProductOutfit[];
  selectedMarketplace: Marketplace;
  searchQuery: string;
  onSelectOutfit: (slug: string) => void;
  onNavigate: (path: string) => void;
}

export const WomenPage: React.FC<WomenPageProps> = ({
  products,
  selectedMarketplace,
  searchQuery,
  onSelectOutfit,
  onNavigate,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const womenProducts = products.filter(
    (p) => p.status === 'published' && p.productType !== 'combo' && (p.audience === 'women' || p.audience === 'unisex')
  );

  const filtered = womenProducts.filter((p) => {
    const matchesSearch =
      !searchQuery ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.collectionName && p.collectionName.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCat = activeCategory === 'all' || p.category.toLowerCase() === activeCategory.toLowerCase();

    return matchesSearch && matchesCat;
  });

  const categories = ['all', 'Contemporary Tailoring', 'Resort Wear', 'Minimalist', 'Evening Noir', 'Accessories'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 animate-in fade-in duration-200">
      {/* Header & Editorial Statement */}
      <div className="border-b border-[#E5DDD0] pb-8">
        <button
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-[#888073] hover:text-[#171717] mb-4 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Home / Lookbook</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <span className="text-[10px] tracking-[0.3em] uppercase text-[#F36A2E] font-bold">
              Women&apos;s Contemporary Capsule
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-black text-[#171717] uppercase tracking-tight">
              Women&apos;s Collection
            </h1>
            <p className="text-sm text-[#5C5549] max-w-xl font-sans leading-relaxed">
              Sculptural tailoring, fluid trench coats, minimalist coordinates, and statement accessories curated into complete shoppable Amazon outfits.
            </p>
          </div>

          {/* Category filter pills */}
          <div className="flex items-center flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 text-xs uppercase tracking-wider font-semibold rounded-none cursor-pointer transition-all ${
                  activeCategory === cat
                    ? 'bg-[#171717] text-white'
                    : 'bg-white border border-[#DDD3C2] text-[#5C5549] hover:border-[#171717]'
                }`}
              >
                {cat === 'all' ? 'All Women' : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid or Empty State */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filtered.map((outfit) => (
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
          categoryName="Women's Collection"
          title="Curating Women's Editorial Looks"
          subtitle="We are preparing the first womenswear edit. Check back soon for contemporary outfits, thoughtful details, and styling inspiration."
          onResetFilter={activeCategory !== 'all' ? () => setActiveCategory('all') : undefined}
        />
      )}
    </div>
  );
};
