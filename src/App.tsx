import React, { Suspense, lazy, useState, useEffect, useCallback } from 'react';
import {
  Collection,
  ContactMessage,
  Marketplace,
  OutfitComponent,
  ProductOutfit,
  ProductStatus,
} from './types';
import {
  deleteCollection,
  deleteProduct,
  duplicateProduct,
  fetchAllCollectionsAdmin,
  fetchAllProductsAdmin,
  fetchActiveCollections,
  fetchContactMessagesAdmin,
  fetchPublishedProducts,
  fetchStorefrontThemeSettings,
  saveStorefrontThemeSetting,
  DEFAULT_THEME_SETTINGS,
  StorefrontThemeSettings,
  getSavedMarketplace,
  saveCollection,
  saveProduct,
  saveSelectedMarketplace,
  toggleProductStatus,
  updateContactMessageStatus,
} from './utils/storage';
import { getAdminAuthState, logoutAdmin } from './utils/supabase';
import { trackSiteEvent } from './utils/analytics';

// Components
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SeasonalExperience } from './components/SeasonalExperience';

// Route-split views keep the private dashboard out of the initial visitor bundle.
const HomePage = lazy(() => import('./views/HomePage').then((m) => ({ default: m.HomePage })));
const MenPage = lazy(() => import('./views/MenPage').then((m) => ({ default: m.MenPage })));
const WomenPage = lazy(() => import('./views/WomenPage').then((m) => ({ default: m.WomenPage })));
const CollectionsPage = lazy(() => import('./views/CollectionsPage').then((m) => ({ default: m.CollectionsPage })));
const ComboSetsPage = lazy(() => import('./views/ComboSetsPage').then((m) => ({ default: m.ComboSetsPage })));
const ProductDetailPage = lazy(() => import('./views/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })));
const AboutPage = lazy(() => import('./views/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./views/ContactPage').then((m) => ({ default: m.ContactPage })));
const AffiliateDisclosurePage = lazy(() => import('./views/AffiliateDisclosurePage').then((m) => ({ default: m.AffiliateDisclosurePage })));
const LegalPages = lazy(() => import('./views/LegalPages').then((m) => ({ default: m.LegalPages })));
const AdminLoginPage = lazy(() => import('./views/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })));
const AdminDashboard = lazy(() => import('./views/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));

type SeasonalTheme = 'diwali' | 'halloween' | 'none';

function getSeasonalTheme(marketplace: Marketplace, settings: StorefrontThemeSettings): SeasonalTheme {
  const timeZone = marketplace === 'IN' ? 'Asia/Kolkata' : 'America/New_York';
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(new Date());
  const month = Number(parts.find((part) => part.type === 'month')?.value || 0);
  const day = Number(parts.find((part) => part.type === 'day')?.value || 0);

  // Diwali 2026: Nov 8. Keep the India festive treatment for the celebration window.
  if (marketplace === 'IN' && settings.indiaDiwaliEnabled) return 'diwali';
  // Halloween storefront treatment runs each October for US visitors.
  if (marketplace === 'US' && settings.usHalloweenEnabled && month === 10) return 'halloween';
  return 'none';
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return window.location.pathname || '/';
    }
    return '/';
  });

  // Public Catalog State
  const [products, setProducts] = useState<ProductOutfit[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);

  // Admin Dashboard State
  const [adminProducts, setAdminProducts] = useState<ProductOutfit[]>([]);
  const [adminCollections, setAdminCollections] = useState<Collection[]>([]);
  const [adminMessages, setAdminMessages] = useState<ContactMessage[]>([]);

  // Visitor Preferences
  const [selectedMarketplace, setSelectedMarketplace] = useState<Marketplace>(getSavedMarketplace());
  const [searchQuery, setSearchQuery] = useState('');
  const [themeSettings, setThemeSettings] = useState<StorefrontThemeSettings>(DEFAULT_THEME_SETTINGS);
  const seasonalTheme = getSeasonalTheme(selectedMarketplace, themeSettings);

  useEffect(() => {
    let cancelled = false;
    fetchStorefrontThemeSettings().then((settings) => { if (!cancelled) setThemeSettings(settings); });
    return () => { cancelled = true; };
  }, []);

  // Detect the visitor's country at Cloudflare's edge. India uses its own Associates
  // link; all other regions use the US source link, where Amazon OneLink can localize
  // eligible destinations such as the UK and Canada.
  useEffect(() => {
    let cancelled = false;
    try {
      const manualPreference = window.localStorage.getItem('outfit_fever_marketplace_manual');
      if (manualPreference === '1') return;
      fetch('/api/geo', { headers: { Accept: 'application/json' } })
        .then((response) => response.ok ? response.json() : null)
        .then((data) => {
          if (cancelled || !data?.country) return;
          const market: Marketplace = data.country === 'IN' ? 'IN' : 'US';
          setSelectedMarketplace(market);
          saveSelectedMarketplace(market, false);
        })
        .catch(() => undefined);
    } catch {
      // Keep the safe default marketplace if location detection is unavailable.
    }
    return () => { cancelled = true; };
  }, []);

  // Authentication & System State
  const [adminAuth, setAdminAuth] = useState<{ isAdmin: boolean; email: string | null }>({
    isAdmin: false,
    email: null,
  });
  const [isConfigured, setIsConfigured] = useState<boolean>(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Keep private admin routes out of search results and give every public route a
  // stable canonical URL and page-specific social/search metadata.
  useEffect(() => {
    const adminRoute = currentPath.startsWith('/admin');
    const path = currentPath.split('?')[0].replace(/\/$/, '') || '/';
    const productSlug = path.startsWith('/p/') ? path.slice(3) : '';
    const product = products.find((item) => item.slug === productSlug);
    const routeMeta: Record<string, { title: string; description: string }> = {
      '/': { title: 'OUTFIT FEVER — Independent Fashion Lookbook', description: 'Explore an independent fashion lookbook of considered outfit edits and individual style finds. Transparent affiliate links to Amazon where available.' },
      '/men': { title: "Men's Fashion Edit | OUTFIT FEVER", description: "Explore men's fashion picks and considered outfit edits, with clear affiliate disclosures and links to Amazon where available." },
      '/women': { title: "Women's Fashion Edit | OUTFIT FEVER", description: "Explore women's fashion picks and considered outfit edits, with clear affiliate disclosures and links to Amazon where available." },
      '/collections': { title: 'Fashion Collections | OUTFIT FEVER', description: 'Browse themed fashion collections and independent editorial selections from OUTFIT FEVER.' },
      '/combos': { title: 'Combo Sets | OUTFIT FEVER', description: 'Explore complete, separately curated outfit combinations. Each published set lists its individual pieces and shopping destinations.' },
      '/about': { title: 'About OUTFIT FEVER | Independent Fashion Discovery', description: 'Learn about the editorial approach behind OUTFIT FEVER, an independent fashion discovery lookbook.' },
      '/contact': { title: 'Contact OUTFIT FEVER', description: 'Contact the OUTFIT FEVER editorial team with styling suggestions, feedback or partnership inquiries.' },
      '/affiliate-disclosure': { title: 'Affiliate Disclosure | OUTFIT FEVER', description: 'Read how OUTFIT FEVER uses clearly labelled affiliate links and earns commissions from qualifying purchases.' },
      '/privacy': { title: 'Privacy Policy | OUTFIT FEVER', description: 'Read the OUTFIT FEVER privacy policy and learn how limited site analytics and contact submissions are handled.' },
      '/terms': { title: 'Terms of Service | OUTFIT FEVER', description: 'Read the terms governing use of the OUTFIT FEVER independent fashion discovery website.' },
    };
    const meta = product
      ? { title: product.title + ' | OUTFIT FEVER', description: product.description.slice(0, 155) }
      : routeMeta[path] || { title: 'OUTFIT FEVER — Independent Fashion Lookbook', description: 'Independent fashion discovery, considered outfit edits and individual style finds.' };
    const canonicalPath = path === '/' ? '/' : path + '/';
    const canonicalUrl = 'https://outfitfever.store' + (adminRoute ? '/admin/' : canonicalPath);
    const setMeta = (selector: string, attribute: string, value: string) => {
      let element = document.querySelector(selector) as HTMLMetaElement | null;
      if (!element) {
        element = document.createElement('meta');
        const [key, keyValue] = selector.match(/\[(name|property)="([^"]+)"\]/)?.slice(1) || [];
        if (key && keyValue) element.setAttribute(key, keyValue);
        document.head.appendChild(element);
      }
      element.setAttribute(attribute, value);
    };
    let robots = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    const emptyComboPage = path === '/combos' && !products.some((item) => item.status === 'published' && item.productType === 'combo');
    robots.content = adminRoute ? 'noindex, nofollow' : emptyComboPage ? 'noindex, follow' : 'index, follow';
    document.title = adminRoute ? 'Private Admin | OUTFIT FEVER' : meta.title;
    setMeta('meta[name="description"]', 'content', meta.description);
    setMeta('meta[property="og:title"]', 'content', meta.title);
    setMeta('meta[property="og:description"]', 'content', meta.description);
    setMeta('meta[property="og:url"]', 'content', canonicalUrl);
    setMeta('meta[name="twitter:title"]', 'content', meta.title);
    setMeta('meta[name="twitter:description"]', 'content', meta.description);
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
  }, [currentPath, products]);
  // Record public page and product views. Admin routes are excluded.
  useEffect(() => {
    if (currentPath.startsWith('/admin')) return;
    const path = currentPath.split('?')[0].slice(0, 200) || '/';
    trackSiteEvent('page_view', path);
    const match = path.match(/^\/p\/([a-z0-9]+(?:-[a-z0-9]+)*)$/);
    if (match) trackSiteEvent('product_view', path, match[1]);
  }, [currentPath]);

  // Sync browser popstate (back/forward navigation)
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string) => {
    if (path !== currentPath) {
      window.history.pushState({}, '', path);
      setCurrentPath(path);
      window.scrollTo(0, 0);
    }
  };

  const handleSelectMarketplace = (m: Marketplace) => {
    setSelectedMarketplace(m);
    saveSelectedMarketplace(m);
  };

  // Fetch public catalog data from Supabase
  const loadPublicData = useCallback(async () => {
    try {
      const [prodsRes, colsRes] = await Promise.all([
        fetchPublishedProducts(),
        fetchActiveCollections(),
      ]);

      setIsConfigured(prodsRes.isConfigured);
      if (prodsRes.data) {
        setProducts(prodsRes.data);
      }
      if (colsRes.data) {
        setCollections(colsRes.data);
      }
      if (prodsRes.error) {
        setCatalogError(prodsRes.error);
      } else {
        setCatalogError(null);
      }
    } catch (err: any) {
      setCatalogError(err.message || 'Failed to load catalog');
    }
  }, []);

  // Fetch admin management data (all statuses + inbox)
  const loadAdminData = useCallback(async () => {
    try {
      const [prodsRes, colsRes, msgsRes] = await Promise.all([
        fetchAllProductsAdmin(),
        fetchAllCollectionsAdmin(),
        fetchContactMessagesAdmin(),
      ]);

      if (prodsRes.data) setAdminProducts(prodsRes.data);
      if (colsRes.data) setAdminCollections(colsRes.data);
      if (msgsRes.data) setAdminMessages(msgsRes.data);
    } catch {
      // Handled gracefully in admin dashboard UI
    }
  }, []);

  // Initial Boot
  useEffect(() => {
    async function boot() {
      setLoading(true);
      const auth = await getAdminAuthState();
      const verifiedAdmin = auth.isAdmin === true;
      setAdminAuth({ isAdmin: verifiedAdmin, email: verifiedAdmin ? auth.email : null });

      if (auth.isAuthenticated && !verifiedAdmin) {
        await logoutAdmin();
      }

      await loadPublicData();
      if (verifiedAdmin) await loadAdminData();

      setLoading(false);
    }
    boot();
  }, [loadPublicData, loadAdminData]);

  // If user navigates to /admin while authenticated, refresh admin data
  useEffect(() => {
    if (currentPath.startsWith('/admin') && adminAuth.isAdmin) {
      loadAdminData();
    }
  }, [currentPath, adminAuth.isAdmin, loadAdminData]);

  // Admin Data Modification Handlers
  const handleSaveProduct = async (
    product: Partial<ProductOutfit>,
    components: OutfitComponent[]
  ) => {
    const res = await saveProduct(product, components);
    if (res.success) {
      await Promise.all([loadPublicData(), loadAdminData()]);
    }
    return res;
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await deleteProduct(id);
    if (res.success) {
      await Promise.all([loadPublicData(), loadAdminData()]);
    }
    return res;
  };

  const handleDuplicateProduct = async (id: string) => {
    const res = await duplicateProduct(id);
    if (res.success) {
      await Promise.all([loadPublicData(), loadAdminData()]);
    }
    return res;
  };

  const handleToggleProductStatus = async (id: string, currentStatus: ProductStatus) => {
    const res = await toggleProductStatus(id, currentStatus);
    if (res.success) {
      await Promise.all([loadPublicData(), loadAdminData()]);
    }
    return res;
  };

  const handleSaveCollection = async (collection: Partial<Collection>) => {
    const res = await saveCollection(collection);
    if (res.success) {
      await Promise.all([loadPublicData(), loadAdminData()]);
    }
    return res;
  };

  const handleDeleteCollection = async (id: string) => {
    const res = await deleteCollection(id);
    if (res.success) {
      await Promise.all([loadPublicData(), loadAdminData()]);
    }
    return res;
  };

  const handleUpdateMessageStatus = async (id: string, status: 'new' | 'read' | 'archived') => {
    await updateContactMessageStatus(id, status);
    const msgsRes = await fetchContactMessagesAdmin();
    if (msgsRes.data) {
      setAdminMessages(msgsRes.data);
    }
  };

  const handleRefreshAll = async () => {
    await Promise.all([loadPublicData(), loadAdminData()]);
  };

  const handleLogoutAdmin = async () => {
    await logoutAdmin();
    setAdminAuth({ isAdmin: false, email: null });
    navigate('/');
  };

  const handleLoginSuccess = async () => {
    const auth = await getAdminAuthState();
    if (!auth.isAdmin) {
      await logoutAdmin();
      setAdminAuth({ isAdmin: false, email: null });
      navigate('/admin/login');
      return;
    }
    setAdminAuth({ isAdmin: true, email: auth.email });
    await loadAdminData();
    navigate('/admin');
  };

  // Route Resolver
  const renderCurrentView = () => {
    // 1. Individual Product / Outfit Detail Page: /p/:slug
    if (currentPath.startsWith('/p/')) {
      const slug = currentPath.replace('/p/', '').replace(/\/$/, '');
      const outfit = products.find((p) => p.slug === slug);

      if (!outfit) {
        return (
          <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
            <h1 className="font-serif text-3xl font-bold text-[#171717]">Outfit Not Found</h1>
            <p className="text-xs text-[#5C5549]">
              The curated outfit you requested may have been archived or updated.
            </p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-2.5 bg-[#171717] text-white text-xs uppercase tracking-widest font-bold cursor-pointer hover:bg-[#F36A2E] transition-colors"
            >
              Return to Catalog
            </button>
          </div>
        );
      }

      return (
        <ProductDetailPage
          outfit={outfit}
          selectedMarketplace={selectedMarketplace}
          onSelectMarketplace={handleSelectMarketplace}
          onAmazonClick={(slug, market) => trackSiteEvent('amazon_click', currentPath, slug, market)}
          onBack={() => navigate('/')}
          onNavigateToCollection={(colSlug) => navigate(`/collections/${colSlug}`)}
        />
      );
    }

    // 2. Dedicated Combo Sets catalogue
    if (currentPath === '/combos') {
      return <ComboSetsPage products={products} selectedMarketplace={selectedMarketplace} onSelectOutfit={(slug) => navigate(`/p/${slug}`)} onNavigate={navigate} />;
    }

    // 3. Collection Detail Page: /collections/:slug
    if (currentPath.startsWith('/collections/')) {
      const colSlug = currentPath.replace('/collections/', '').replace(/\/$/, '');
      return (
        <CollectionsPage
          collections={collections}
          products={products}
          selectedMarketplace={selectedMarketplace}
          activeCollectionSlug={colSlug}
          onSelectCollection={(slug) => navigate(`/collections/${slug}`)}
          onSelectOutfit={(slug) => navigate(`/p/${slug}`)}
          onNavigate={navigate}
        />
      );
    }

    // 3. Collections Index: /collections
    if (currentPath === '/collections') {
      return (
        <CollectionsPage
          collections={collections}
          products={products}
          selectedMarketplace={selectedMarketplace}
          onSelectCollection={(slug) => navigate(`/collections/${slug}`)}
          onSelectOutfit={(slug) => navigate(`/p/${slug}`)}
          onNavigate={navigate}
        />
      );
    }

    // 4. Men's Page: /men
    if (currentPath === '/men') {
      return (
        <MenPage
          products={products}
          selectedMarketplace={selectedMarketplace}
          searchQuery={searchQuery}
          onSelectOutfit={(slug) => navigate(`/p/${slug}`)}
          onNavigate={navigate}
        />
      );
    }

    // 5. Women's Page: /women
    if (currentPath === '/women') {
      return (
        <WomenPage
          products={products}
          selectedMarketplace={selectedMarketplace}
          searchQuery={searchQuery}
          onSelectOutfit={(slug) => navigate(`/p/${slug}`)}
          onNavigate={navigate}
        />
      );
    }

    // 6. About Page: /about
    if (currentPath === '/about') {
      return <AboutPage onBack={() => navigate('/')} onExplore={() => navigate('/')} />;
    }

    // 7. Contact Page: /contact
    if (currentPath === '/contact') {
      return <ContactPage onBack={() => navigate('/')} />;
    }

    // 8. Affiliate Disclosure: /affiliate-disclosure
    if (currentPath === '/affiliate-disclosure') {
      return <AffiliateDisclosurePage onBack={() => navigate('/')} />;
    }

    // 9. Privacy Policy: /privacy
    if (currentPath === '/privacy') {
      return <LegalPages type="privacy" onBack={() => navigate('/')} />;
    }

    // 10. Terms of Service: /terms
    if (currentPath === '/terms') {
      return <LegalPages type="terms" onBack={() => navigate('/')} />;
    }

    // 11. Admin Login: /admin/login
    if (currentPath === '/admin/login') {
      if (adminAuth.isAdmin) {
        navigate('/admin');
        return null;
      }
      return (
        <AdminLoginPage
          onLoginSuccess={handleLoginSuccess}
          onBackToStore={() => navigate('/')}
        />
      );
    }

    // 12. Admin Dashboard & Subroutes: /admin, /admin/products, /admin/products/new, /admin/collections, etc.
    if (currentPath.startsWith('/admin')) {
      if (!adminAuth.isAdmin) {
        return (
          <AdminLoginPage
            onLoginSuccess={handleLoginSuccess}
            onBackToStore={() => navigate('/')}
          />
        );
      }

      return (
        <AdminDashboard
          products={adminProducts.length > 0 ? adminProducts : products}
          collections={adminCollections.length > 0 ? adminCollections : collections}
          messages={adminMessages}
          adminEmail={adminAuth.email}
          activeSubRoute={currentPath}
          onSaveProduct={handleSaveProduct}
          onDeleteProduct={handleDeleteProduct}
          onDuplicateProduct={handleDuplicateProduct}
          onToggleStatus={handleToggleProductStatus}
          onSaveCollection={handleSaveCollection}
          onDeleteCollection={handleDeleteCollection}
          onUpdateMessageStatus={handleUpdateMessageStatus}
          onRefreshData={handleRefreshAll}
          onLogout={handleLogoutAdmin}
          onViewProduct={(slug) => navigate(`/p/${slug}`)}
          onBackToStore={() => navigate('/')}
          themeSettings={themeSettings}
          onSaveThemeSetting={async (market, enabled) => {
            const result = await saveStorefrontThemeSetting(market, enabled);
            if (result.success) setThemeSettings((current) => ({ ...current, ...(market === 'IN' ? { indiaDiwaliEnabled: enabled } : { usHalloweenEnabled: enabled }) }));
            return result;
          }}
        />
      );
    }

    // Default: Homepage (/)
    return (
      <HomePage
        products={products}
        collections={collections}
        selectedMarketplace={selectedMarketplace}
        isDiwali={seasonalTheme === 'diwali'}
        searchQuery={searchQuery}
        isConfigured={isConfigured}
        isLoading={loading}
        errorMessage={catalogError}
        onRefresh={loadPublicData}
        onNavigate={navigate}
        onSelectOutfit={(slug) => navigate(`/p/${slug}`)}
        onSelectCollection={(slug) => navigate(`/collections/${slug}`)}
      />
    );
  };

  const isAdminView = currentPath.startsWith('/admin') && adminAuth.isAdmin;

  return (
    <div data-season={seasonalTheme} className="min-h-screen bg-[#F6F1E8] text-[#171717] flex flex-col font-sans transition-colors duration-500">
      {/* Hide public header on dedicated admin dashboard */}
      {!isAdminView && (
        <Header
          currentPath={currentPath}
          onNavigate={navigate}
          selectedMarketplace={selectedMarketplace}
          onSelectMarketplace={handleSelectMarketplace}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
      )}

      {!isAdminView && <SeasonalExperience active={seasonalTheme === 'diwali'} />}

      {/* Main Content Area */}
      <main className="flex-1">
        <Suspense fallback={<div className="min-h-[50vh] flex items-center justify-center bg-[#F6F1E8] text-[#6E675C] text-xs uppercase tracking-[0.2em]" role="status">Loading OUTFIT FEVER…</div>}>
          {renderCurrentView()}
        </Suspense>
      </main>

      {/* Hide public footer on dedicated admin dashboard */}
      {!isAdminView && (
        <Footer
          onNavigate={navigate}
          selectedMarketplace={selectedMarketplace}
          onSelectMarketplace={handleSelectMarketplace}
        />
      )}
    </div>
  );
}
