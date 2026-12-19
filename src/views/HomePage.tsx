import React, { useEffect, useRef, useState } from 'react';
import { Collection, Marketplace, MARKETPLACES, ProductOutfit } from '../types';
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
  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);

  // Golden silk-wave canvas + mouse parallax for the hero background.
  useEffect(() => {
    const canvas = heroCanvasRef.current;
    const hero = heroRef.current;
    if (!canvas || !hero) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let t = 0;
    let mx = 0.5;
    let my = 0.5;
    let tx = 0.5;
    let ty = 0.5;
    const resize = () => {
      const r = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(r.width * dpr));
      canvas.height = Math.max(1, Math.floor(r.height * dpr));
    };
    resize();
    window.addEventListener('resize', resize);
    const onMove = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / Math.max(1, r.width);
      ty = (e.clientY - r.top) / Math.max(1, r.height);
    };
    hero.addEventListener('pointermove', onMove);
    const ribbons = [
      { amp: 0.16, freq: 1.15, speed: 0.55, y: 0.30, width: 130, hue: 'rgba(243,210,122,ALPHA)' },
      { amp: 0.20, freq: 0.85, speed: 0.38, y: 0.52, width: 190, hue: 'rgba(212,175,55,ALPHA)' },
      { amp: 0.13, freq: 1.5, speed: 0.72, y: 0.72, width: 100, hue: 'rgba(255,243,196,ALPHA)' },
      { amp: 0.24, freq: 0.62, speed: 0.27, y: 0.88, width: 240, hue: 'rgba(168,124,32,ALPHA)' },
    ];
    const draw = () => {
      const W = canvas.width;
      const H = canvas.height;
      mx += (tx - mx) * 0.045;
      my += (ty - my) * 0.045;
      hero.style.setProperty('--of-mx', String(mx));
      hero.style.setProperty('--of-my', String(my));
      ctx.clearRect(0, 0, W, H);
      // flowing golden glow orbs (gradient mesh)
      const orbs: Array<[number, number, number, string]> = [
        [0.78 + (mx - 0.5) * 0.10, 0.16 + (my - 0.5) * 0.08, 0.55, 'rgba(212,175,55,0.34)'],
        [0.12 - (mx - 0.5) * 0.08, 0.92 - (my - 0.5) * 0.06, 0.48, 'rgba(243,106,46,0.20)'],
        [0.45 + Math.sin(t * 0.22) * 0.06, 0.55 + Math.cos(t * 0.18) * 0.05, 0.42, 'rgba(243,210,122,0.16)'],
      ];
      for (const [ox, oy, orad, col] of orbs) {
        const g = ctx.createRadialGradient(ox * W, oy * H, 0, ox * W, oy * H, orad * Math.max(W, H));
        g.addColorStop(0, col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      // silk ribbons: layered sine waves with soft gradient fill
      ribbons.forEach((rb, i) => {
        const baseY = rb.y * H + (my - 0.5) * (i - 1.5) * 26;
        const grad = ctx.createLinearGradient(0, baseY - rb.width, 0, baseY + rb.width);
        grad.addColorStop(0, rb.hue.replace('ALPHA', '0'));
        grad.addColorStop(0.5, rb.hue.replace('ALPHA', '0.20'));
        grad.addColorStop(1, rb.hue.replace('ALPHA', '0'));
        ctx.beginPath();
        for (let x = 0; x <= W; x += 14) {
          const p = x / W;
          const y = baseY
            + Math.sin(p * Math.PI * 2 * rb.freq + t * rb.speed + i * 1.7) * rb.amp * H * 0.42
            + Math.sin(p * Math.PI * 5.1 - t * rb.speed * 0.7 + i) * H * 0.028
            + (mx - 0.5) * (p - 0.5) * H * 0.10;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.lineTo(W, baseY + rb.width * 1.6);
        ctx.lineTo(0, baseY + rb.width * 1.6);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
        // bright silk edge line
        ctx.beginPath();
        for (let x = 0; x <= W; x += 14) {
          const p = x / W;
          const y = baseY
            + Math.sin(p * Math.PI * 2 * rb.freq + t * rb.speed + i * 1.7) * rb.amp * H * 0.42
            + Math.sin(p * Math.PI * 5.1 - t * rb.speed * 0.7 + i) * H * 0.028
            + (mx - 0.5) * (p - 0.5) * H * 0.10;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = rb.hue.replace('ALPHA', '0.38');
        ctx.lineWidth = 1.4;
        ctx.stroke();
      });
      t += reduced ? 0 : 0.016;
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      hero.removeEventListener('pointermove', onMove);
    };
  }, []);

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
  const heroFeature = featuredOutfits[0] || publishedProducts.find((p) => p.productType !== 'combo');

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
      <section ref={heroRef} className="seasonal-hero of-hero relative bg-[#171717] text-[#F6F1E8] overflow-hidden border-b border-neutral-800">
        <canvas ref={heroCanvasRef} className="of-hero-canvas" aria-hidden="true" />
        <div className="of-cursor-glow" aria-hidden="true" />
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

              <h1 className="of-hero-title max-w-full font-serif font-black tracking-tight uppercase text-white">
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

            {/* Editorial hero feature — uses a real published pick instead of a static brand panel */}
            <div className="lg:col-span-5 min-w-0 flex justify-center">
              <div className="relative w-full max-w-[430px]">
                <div className="absolute -right-3 -top-4 z-20 flex h-20 w-20 rotate-6 flex-col items-center justify-center rounded-full border border-[#F36A2E]/70 bg-[#171717] text-center shadow-xl sm:-right-5 sm:-top-5 sm:h-24 sm:w-24">
                  <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#F36A2E]">OUTFIT</span>
                  <span className="font-serif text-xl italic text-white sm:text-2xl">FEVER</span>
                  <span className="text-[7px] uppercase tracking-[0.18em] text-white/55">THE EDIT</span>
                </div>
                <button
                  type="button"
                  onClick={() => heroFeature && onSelectOutfit(heroFeature.slug)}
                  disabled={!heroFeature}
                  aria-label={heroFeature ? 'Explore ' + heroFeature.title : 'Featured edit'}
                  className="of-hero-arch group relative block w-full overflow-hidden border border-white/15 bg-[#2A2621] text-left shadow-2xl disabled:cursor-default"
                >
                  <div className="aspect-[4/5] overflow-hidden">
                    {heroFeature?.coverImageUrl ? (
                      <img
                        src={heroFeature.coverImageUrl}
                        alt={heroFeature.title}
                        className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.045]"
                        loading="eager"
                        fetchPriority="high"
                        decoding="async"
                      />
                    ) : (
                      <img
                        src="/assets/outfit-fever-brand-banner.png"
                        alt="OUTFIT FEVER editorial"
                        className="h-full w-full object-cover"
                        loading="eager"
                        decoding="async"
                      />
                    )}
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/95 via-[#171717]/10 to-transparent" />
                  <div className="absolute left-5 right-5 top-5 flex items-center justify-between text-[8px] font-bold uppercase tracking-[0.2em] text-white/75 sm:left-7 sm:right-7 sm:top-7">
                    <span>OUTFIT FEVER / EDITORIAL</span>
                    <span>01 — 12</span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7">
                    <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#F36A2E]">
                      {heroFeature?.productType === 'single_item' ? 'The individual edit' : 'The editor’s selection'}
                    </span>
                    <h2 className="mt-2 line-clamp-2 max-w-sm font-serif text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
                      {heroFeature?.title || 'A considered wardrobe starts here.'}
                    </h2>
                    <div className="mt-5 flex items-center justify-between border-t border-white/25 pt-4 text-[9px] font-bold uppercase tracking-[0.18em] text-white">
                      <span>{heroFeature?.category || 'Curated fashion discovery'}</span>
                      <span className="inline-flex items-center gap-2 text-[#F36A2E]">
                        Discover the pick <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </button>
                <div className="mt-4 flex items-center justify-between gap-3 text-[8px] uppercase tracking-[0.2em] text-neutral-400">
                  <span>Independent fashion curation</span>
                  <span>{MARKETPLACES[selectedMarketplace]?.flag} {MARKETPLACES[selectedMarketplace]?.name}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Golden marquee strip — full renew */}
      <div className="of-marquee" aria-hidden="true">
        <span className="of-marquee-track">
          {'OUTFIT FEVER ✦ CURATED FASHION ✦ MEN ✦ WOMEN ✦ COMBO SETS ✦ NEW EDIT EVERY WEEK ✦ '.repeat(4)}
        </span>
      </div>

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
              The Individual Wardrobe
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-black text-[#171717] tracking-tight uppercase mt-1">
              Individual Pieces &amp; Outfit Edits
            </h2>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#6B6356]">A focused edit of single pieces and complete outfit ideas. Combo Sets are kept in their own wardrobe above.</p>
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
