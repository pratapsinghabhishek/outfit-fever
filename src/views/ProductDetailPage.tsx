import React from 'react';
import { Marketplace, MARKETPLACES, ProductOutfit } from '../types';
import { AFFILIATE_LINK_REL, AFFILIATE_LINK_TARGET, getComponentMarketplaceLink } from '../utils/amazon';
import { EditorialPlaceholder } from '../components/EditorialPlaceholder';
import {
  ArrowLeft,
  ExternalLink,
  ShieldAlert,
  Sparkles,
  Layers,
  Info,
  Check,
  Tag,
  Share2,
} from 'lucide-react';

interface ProductDetailPageProps {
  outfit: ProductOutfit;
  selectedMarketplace: Marketplace;
  onSelectMarketplace: (m: Marketplace) => void;
  onAmazonClick: (productSlug: string, marketplace: Marketplace) => void;
  onBack: () => void;
  onNavigateToCollection: (slug: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  outfit,
  selectedMarketplace,
  onSelectMarketplace,
  onAmazonClick,
  onBack,
  onNavigateToCollection,
}) => {
  const currentMarket = MARKETPLACES[selectedMarketplace] || MARKETPLACES.IN;
  const [copied, setCopied] = React.useState(false);
  const galleryImages = [outfit.coverImageUrl || outfit.coverImagePath, ...(outfit.galleryImageUrls || [])].filter(Boolean) as string[];
  const [activeImageIndex, setActiveImageIndex] = React.useState(0);

  // Keep shared URLs origin-relative so the same product slug works on pages.dev and the custom domain.
  const getProductShareUrl = () => {
    if (typeof window === 'undefined') return '';
    // Use the current origin so shared links automatically use the custom domain
    // after it is connected, without changing product slugs or stored data.
    return new URL(`/p/${encodeURIComponent(outfit.slug)}`, window.location.origin).toString();
  };

  const handleCopyLink = async () => {
    const shareUrl = getProductShareUrl();
    if (!shareUrl) return;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const input = document.createElement('textarea');
        input.value = shareUrl;
        input.setAttribute('readonly', '');
        input.style.position = 'absolute';
        input.style.left = '-9999px';
        document.body.appendChild(input);
        input.select();
        const copiedSuccessfully = document.execCommand('copy');
        document.body.removeChild(input);
        if (!copiedSuccessfully) throw new Error('Clipboard copy failed');
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${outfit.title} — ${getProductShareUrl()}`
  )}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-200">
      {/* Breadcrumb / Back button */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#E7DFD1]">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-[#171717] hover:text-[#F36A2E] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Discovery</span>
        </button>

        <div className="flex items-center gap-2">
          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Share ${outfit.title} on WhatsApp`}
            className="inline-flex items-center gap-1.5 text-xs text-[#5C5549] hover:text-[#171717] px-3 py-1.5 border border-[#DDD3C2] bg-white rounded transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="text-[11px] uppercase tracking-wider">WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 text-xs text-[#5C5549] hover:text-[#171717] px-3 py-1.5 border border-[#DDD3C2] bg-white rounded cursor-pointer transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
            <span className="text-[11px] uppercase tracking-wider">{copied ? 'Link Copied' : 'Copy Link'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14">
        {/* Left Column: Visual Showcase (Sticky on large screens) */}
        <div className="lg:col-span-5 xl:col-span-5">
          <div className="sticky top-28 space-y-4">
            <div className="flex gap-3">
              {galleryImages.length > 1 && (
                <div className="hidden sm:flex flex-col gap-2 w-16 shrink-0 max-h-[620px] overflow-y-auto">
                  {galleryImages.map((image, index) => (
                    <button key={image + index} type="button" onClick={() => setActiveImageIndex(index)} className={"w-16 aspect-[3/4] overflow-hidden border-2 rounded-sm " + (activeImageIndex === index ? "border-[#F36A2E]" : "border-[#DDD3C2"])} aria-label={"View photo " + (index + 1)}>
                      <img src={image} alt={outfit.title + " view " + (index + 1)} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="relative rounded-sm overflow-hidden border border-[#DDD3C2] bg-[#EFE9DF] shadow-md">
                  {galleryImages.length ? (
                    <img src={galleryImages[Math.min(activeImageIndex, galleryImages.length - 1)]} alt={outfit.title} className="w-full aspect-[3/4] object-cover" />
                  ) : (
                    <EditorialPlaceholder title={outfit.title} category={outfit.category} aspectRatio="portrait" showWatermark={true} />
                  )}
                </div>
                {galleryImages.length > 1 && (
                  <div className="sm:hidden flex gap-2 overflow-x-auto py-2">
                    {galleryImages.map((image, index) => (
                      <button key={image + index} type="button" onClick={() => setActiveImageIndex(index)} className={"w-14 shrink-0 aspect-[3/4] overflow-hidden border-2 rounded-sm " + (activeImageIndex === index ? "border-[#F36A2E]" : "border-[#DDD3C2"])} aria-label={"View photo " + (index + 1)}>
                        <img src={image} alt={outfit.title + " view " + (index + 1)} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Editorial Capsule Notice */}
            <div className="p-4 bg-white border border-[#DDD3C2] text-xs text-[#5C5549] space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#171717] text-[11px]">
                <Sparkles className="w-3.5 h-3.5 text-[#F36A2E]" />
                <span>Outfit Editorial Notes</span>
              </div>
              <p className="leading-relaxed">
                This {outfit.productType === 'combo' ? 'combo set' : 'curation'} contains {outfit.components.length} separately shoppable pieces. Where a link is available for your selected marketplace, the piece opens its Amazon product page. This site does not process payments or add checkout markups.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Title, Editorial Story, Components & Amazon Affiliate CTAs */}
        <div className="lg:col-span-7 xl:col-span-7 space-y-8">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs uppercase tracking-[0.2em] text-[#888073] font-medium mb-2">
              <span className="px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] font-bold bg-[#171717] text-white">
                {outfit.audience} EDITORIAL
              </span>
              {outfit.featured && (
                <span className="px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] font-bold bg-[#F36A2E] text-white">
                  FEATURED
                </span>
              )}
              {outfit.collectionName && outfit.collectionSlug && (
                <>
                  <button
                    onClick={() => onNavigateToCollection(outfit.collectionSlug!)}
                    className="hover:text-[#F36A2E] transition-colors cursor-pointer underline ml-1"
                  >
                    {outfit.collectionName}
                  </button>
                  <span>•</span>
                </>
              )}
              <span className="text-[#171717] font-semibold">{outfit.category}</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-black text-[#171717] tracking-tight leading-tight mb-3">
              {outfit.title}
            </h1>

            <p className="text-base sm:text-lg text-[#554E42] font-serif italic mb-6">
              {outfit.tagline}
            </p>

            <div className="prose prose-sm text-[#4A4337] leading-relaxed border-t border-b border-[#E7DFD1] py-5 space-y-3 font-sans">
              <p>{outfit.description}</p>
              {outfit.editorialNotes && (
                <div className="p-3 bg-[#EFE9DF]/60 border-l-2 border-[#F36A2E] text-xs text-[#2E2922]">
                  <strong className="uppercase tracking-wider text-[#171717]">Stylist Note: </strong>
                  {outfit.editorialNotes}
                </div>
              )}
            </div>
          </div>

          {/* Active Marketplace Selector Banner */}
          <div className="bg-[#171717] text-white p-4 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
            <div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-[#F36A2E] font-bold">
                Selected Shopping Destination
              </div>
              <div className="text-sm font-semibold flex items-center gap-2 mt-0.5">
                <span>{currentMarket.flag}</span>
                <span>{currentMarket.name} ({currentMarket.domain})</span>
              </div>
            </div>

            {/* Quick Country Pill Switchers */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(['IN', 'US'] as Marketplace[]).map((mKey) => {
                const isSelected = mKey === selectedMarketplace;
                const m = MARKETPLACES[mKey];
                return (
                  <button
                    key={mKey}
                    onClick={() => onSelectMarketplace(mKey)}
                    className={`px-2.5 py-1 text-xs rounded transition-all cursor-pointer font-medium ${
                      isSelected
                        ? 'bg-[#F36A2E] text-white shadow-sm'
                        : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                    }`}
                  >
                    {mKey === 'GB' ? (
                      <span className="text-[10px] uppercase font-mono">UK</span>
                    ) : (
                      <><span>{m.flag}</span> <span className="text-[10px] uppercase font-mono">{m.code}</span></>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Outfit Components List & Individual Amazon CTAs */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#171717] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#F36A2E]" />
                <span>{outfit.productType === 'combo' ? 'Shoppable Combo Pieces' : 'Shoppable Outfit Pieces'} ({outfit.components.length})</span>
              </h2>
              <span className="text-xs text-[#6B6356] font-medium hidden sm:inline">
                Direct Amazon Links
              </span>
            </div>

            <div className="space-y-4">
              {outfit.components.map((component, index) => {
                const { url, isAvailable, linkMarketplace, isFallback } = getComponentMarketplaceLink(
                  component.affiliateUrls,
                  selectedMarketplace
                );

                return (
                  <div
                    key={component.id || `comp-${index}`}
                    className="p-5 bg-white border border-[#E2D9CC] rounded-sm hover:border-[#171717] transition-all space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase text-[#888073] font-bold">
                          <Tag className="w-3 h-3 text-[#F36A2E]" />
                          <span>Piece {index + 1} • {component.category}</span>
                        </div>
                        <h3 className="font-serif text-lg font-bold text-[#171717] mt-0.5">
                          {component.name}
                        </h3>
                        {component.notes && (
                          <p className="text-xs text-[#5C5549] mt-1 font-sans">
                            {component.notes}
                          </p>
                        )}
                      </div>

                      {/* Region availability badge without false stock claim */}
                      <div className="sm:text-right shrink-0">
                        {isAvailable ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                            <span>Shoppable on {currentMarket.domain}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200">
                            <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                            <span>Unavailable for Amazon {currentMarket.shortName}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Amazon Affiliate CTA with mandatory (paid link) label */}
                    <div className="pt-3 border-t border-[#F0EAE0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      {isAvailable && url ? (
                        <div className="flex items-center flex-wrap gap-2">
                          <a
                            href={url}
                            onClick={() => onAmazonClick(outfit.slug, linkMarketplace)}
                            target={AFFILIATE_LINK_TARGET}
                            rel={AFFILIATE_LINK_REL}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#171717] hover:bg-[#F36A2E] text-white text-xs uppercase tracking-widest font-bold transition-all shadow-sm hover:shadow-md cursor-pointer rounded-none group"
                          >
                            <span>Shop on {isFallback ? 'Amazon US' : currentMarket.domain}</span>
                            <span className="text-[#F36A2E] group-hover:text-white font-normal lowercase tracking-normal text-[11px]">
                              (paid link)
                            </span>
                            <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                          </a>

                          <span className="text-[10px] text-[#807769] uppercase tracking-wider font-medium">
                            {isFallback ? 'Opens the US Amazon listing; price, stock and international delivery are set by Amazon' : 'Opens Amazon product page'}
                          </span>
                          {selectedMarketplace === 'US' && (
                            <p className="basis-full text-[11px] leading-relaxed text-[#6E675C]">
                              Shopping from the UK, Canada or another supported country? Tap the link above. If Amazon OneLink is enabled for your country, Amazon will redirect you to the matching local store.
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="p-3 bg-[#FAF7F2] border border-[#E8DFC2] text-xs text-[#6B6150] rounded-sm w-full flex items-start gap-2">
                          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-[#171717]">
                              No direct Amazon {currentMarket.shortName} link for this piece.
                            </span>{' '}
                            This piece does not currently have an affiliate listing for this store. Try another available marketplace.
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* FTC & Amazon Associates Mandatory Compliance Banner */}
          <div className="p-4 bg-[#EFE9DF] border border-[#DCD3C4] rounded-sm text-xs text-[#524B40] space-y-1">
            <p className="font-bold text-[#171717] uppercase tracking-wider text-[11px]">
              Transparency & Affiliate Disclosure
            </p>
            <p className="leading-relaxed">
              Some links may be affiliate links. When an approved tagged link is used and a qualifying purchase is made, the site owner may earn a commission at no extra cost. Any purchase is completed directly on Amazon.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
