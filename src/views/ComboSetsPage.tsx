import React from 'react';
import { Marketplace, ProductOutfit } from '../types';
import { OutfitCard } from '../components/OutfitCard';
import { EmptyState } from '../components/EmptyState';
import { ArrowLeft, Layers } from 'lucide-react';

interface ComboSetsPageProps {
  products: ProductOutfit[];
  selectedMarketplace: Marketplace;
  onSelectOutfit: (slug: string) => void;
  onNavigate: (path: string) => void;
}

export const ComboSetsPage: React.FC<ComboSetsPageProps> = ({
  products,
  selectedMarketplace,
  onSelectOutfit,
  onNavigate,
}) => {
  const comboSets = products.filter((product) => product.status === 'published' && product.productType === 'combo');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-in fade-in duration-200">
      <div className="border-b border-[#E5DDD0] pb-8 space-y-4">
        <button onClick={() => onNavigate('/')} className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-[#888073] hover:text-[#171717] cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> Home
        </button>
        <div className="flex items-center gap-3 text-[#F36A2E]">
          <Layers className="w-5 h-5" />
          <span className="text-[10px] tracking-[0.3em] uppercase font-bold">Styled Together</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-black text-[#171717] uppercase tracking-tight">Combo Sets</h1>
        <p className="text-sm text-[#5C5549] max-w-2xl leading-relaxed">
          Complete combinations selected by our editors. Explore every piece in a set and shop the items individually through Amazon.
        </p>
      </div>

      {comboSets.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {comboSets.map((combo) => (
            <OutfitCard key={combo.id} outfit={combo} selectedMarketplace={selectedMarketplace} onSelect={onSelectOutfit} />
          ))}
        </div>
      ) : (
        <EmptyState
          categoryName="Combo Sets"
          title="The next complete look is being styled."
          subtitle="No combo set has been published yet. Individual pieces and curated outfits remain available in the main lookbook — each combo will appear here once its separate pieces and shopping links are ready."
          onResetFilter={() => onNavigate('/')}
        />
      )}
    </div>
  );
};
