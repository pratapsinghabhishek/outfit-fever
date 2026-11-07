import React, { useState, useRef, useEffect } from 'react';
import {
  Audience,
  Collection,
  ContactMessage,
  Marketplace,
  MARKETPLACES,
  OutfitComponent,
  ProductOutfit,
  ProductStatus,
  ProductType,
} from '../types';
import { validateAmazonUrl } from '../utils/amazon';
import { slugify } from '../utils/slugify';
import { uploadStorageImage } from '../utils/supabase';
import { AnalyticsPanel } from './AnalyticsPanel';
import type { StorefrontThemeSettings } from '../utils/storage';
import {
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Copy,
  Eye,
  LogOut,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Globe,
  Tag,
  ArrowRight,
  Upload,
  X,
  FileText,
  Clock,
  FolderPlus,
  Mail,
  Inbox,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
  Activity,
  Sparkles,
} from 'lucide-react';

interface AdminDashboardProps {
  products: ProductOutfit[];
  collections: Collection[];
  messages: ContactMessage[];
  adminEmail: string | null;
  activeSubRoute?: string;
  onSaveProduct: (product: Partial<ProductOutfit>, components: OutfitComponent[]) => Promise<{ success: boolean; error?: string }>;
  onDeleteProduct: (id: string) => Promise<{ success: boolean; error?: string }>;
  onDuplicateProduct: (id: string) => Promise<{ success: boolean; error?: string }>;
  onToggleStatus: (id: string, currentStatus: ProductStatus) => Promise<{ success: boolean; error?: string }>;
  onSaveCollection: (collection: Partial<Collection>) => Promise<{ success: boolean; error?: string }>;
  onDeleteCollection: (id: string) => Promise<{ success: boolean; error?: string }>;
  onUpdateMessageStatus: (id: string, status: 'new' | 'read' | 'archived') => Promise<void>;
  onRefreshData: () => Promise<void>;
  onLogout: () => void;
  onViewProduct: (slug: string) => void;
  onBackToStore: () => void;
  themeSettings: StorefrontThemeSettings;
  onSaveThemeSetting: (market: 'IN' | 'US', enabled: boolean) => Promise<{ success: boolean; error?: string }>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  products,
  collections,
  messages,
  adminEmail,
  activeSubRoute,
  onSaveProduct,
  onDeleteProduct,
  onDuplicateProduct,
  onToggleStatus,
  onSaveCollection,
  onDeleteCollection,
  onUpdateMessageStatus,
  onRefreshData,
  onLogout,
  onViewProduct,
  onBackToStore,
  themeSettings,
  onSaveThemeSetting,
}) => {
  const [activeTab, setActiveTab] = useState<'products' | 'editor' | 'collections' | 'messages' | 'analytics' | 'theme'>('products');
  const [searchFilter, setSearchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProductStatus>('all');
  const [audienceFilter, setAudienceFilter] = useState<'all' | Audience>('all');

  // Currently editing product
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Form State for creating/editing product
  const [formData, setFormData] = useState<Partial<ProductOutfit>>({
    title: '',
    slug: '',
    tagline: '',
    description: '',
    editorialNotes: '',
    audience: 'men',
    category: '',
    collectionId: null,
    productType: 'outfit',
    coverImagePath: null,
    coverImageUrl: null,
    galleryImagePaths: [],
    status: 'draft',
    featured: false,
    sortOrder: 0,
    components: [],
  });

  const [formComponents, setFormComponents] = useState<OutfitComponent[]>([]);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [actionNotice, setActionNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Collection modal / editor state
  const [editingCollection, setEditingCollection] = useState<Partial<Collection> | null>(null);
  const [collectionModalOpen, setCollectionModalOpen] = useState(false);
  const [collectionSaving, setCollectionSaving] = useState(false);
  const [collectionError, setCollectionError] = useState<string | null>(null);

  // Contact inbox filter
  const [messageFilter, setMessageFilter] = useState<'all' | 'new' | 'read' | 'archived'>('all');

  useEffect(() => {
    if (actionNotice) {
      actionNoticeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [actionNotice]);

  const actionNoticeRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryFileInputRef = useRef<HTMLInputElement>(null);
  const collectionImageInputRef = useRef<HTMLInputElement>(null);

  // Analytics Metrics
  const totalProducts = products.length;
  const publishedProducts = products.filter((p) => p.status === 'published').length;
  const draftProducts = products.filter((p) => p.status === 'draft').length;
  const totalCollections = collections.length;
  const unreadMessagesCount = messages.filter((m) => m.status === 'new').length;

  const fullCoverageProducts = products.filter((p) =>
    p.components.length > 0 &&
    p.components.every(
      (c) =>
        c.affiliateUrls.IN &&
        c.affiliateUrls.US &&
        c.affiliateUrls.GB &&
        c.affiliateUrls.CA
    )
  ).length;

  // Filtered products list
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      !searchFilter ||
      p.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      p.slug.toLowerCase().includes(searchFilter.toLowerCase()) ||
      p.category.toLowerCase().includes(searchFilter.toLowerCase());

    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchesAudience = audienceFilter === 'all' || p.audience === audienceFilter;

    return matchesSearch && matchesStatus && matchesAudience;
  });

  const openNewProductForm = () => {
    setEditingProductId(null);
    setFormData({
      title: '',
      slug: '',
      tagline: '',
      description: '',
      editorialNotes: '',
      audience: 'men',
      category: '',
      collectionId: collections[0]?.id || null,
      productType: 'outfit',
      coverImagePath: null,
      coverImageUrl: null,
      galleryImagePaths: [],
      status: 'draft',
      featured: false,
      sortOrder: products.length,
    });
    setFormComponents([
      {
        id: `temp-${Date.now()}-1`,
        name: '',
        category: 'Outerwear',
        notes: '',
        sortOrder: 0,
        affiliateUrls: { IN: '', US: '', GB: '', CA: '' },
      },
    ]);
    setFormErrors({});
    setActionNotice(null);
    setActiveTab('editor');
  };

  const openEditProduct = (prod: ProductOutfit) => {
    setEditingProductId(prod.id);
    setFormData({ ...prod, galleryImagePaths: prod.galleryImagePaths || [] });
    setFormComponents(prod.components ? [...prod.components] : []);
    setFormErrors({});
    setActionNotice(null);
    setActiveTab('editor');
  };

  useEffect(() => {
    if (!activeSubRoute) return;
    if (activeSubRoute === '/admin/products/new') {
      openNewProductForm();
    } else if (activeSubRoute.startsWith('/admin/products/') && activeSubRoute.endsWith('/edit')) {
      const idOrSlug = activeSubRoute.replace('/admin/products/', '').replace('/edit', '');
      const prod = products.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
      if (prod) {
        openEditProduct(prod);
      }
    } else if (activeSubRoute === '/admin/analytics') {
      setActiveTab('analytics');
    } else if (activeSubRoute === '/admin/collections') {
      setActiveTab('collections');
    } else if (activeSubRoute === '/admin/messages') {
      setActiveTab('messages');
    } else if (activeSubRoute === '/admin/products') {
      setActiveTab('products');
    }
  }, [activeSubRoute, products]);

  const handleTitleChange = (val: string) => {
    const autoSlug = !editingProductId ? slugify(val) : formData.slug;
    setFormData({ ...formData, title: val, slug: autoSlug });
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setActionNotice(null);

    const uploadRes = await uploadStorageImage(file, 'products');

    setUploadingImage(false);

    if (uploadRes.success && uploadRes.publicUrl) {
      setFormData((prev) => ({
        ...prev,
        coverImagePath: uploadRes.storagePath,
        coverImageUrl: uploadRes.publicUrl,
      }));
      setActionNotice({ type: 'success', message: 'Product cover image uploaded to Supabase Storage.' });
    } else {
      setActionNotice({
        type: 'error',
        message: uploadRes.error || 'Failed to upload image. Please verify file format and size.',
      });
    }
  };

  const handleGalleryFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadingImage(true);
    setActionNotice(null);
    const uploadedPaths: string[] = [];
    const errors: string[] = [];
    for (const file of files) {
      const result = await uploadStorageImage(file, 'products');
      if (result.success && result.storagePath) uploadedPaths.push(result.storagePath);
      else errors.push(result.error || file.name + ' failed to upload');
    }
    setFormData((prev) => ({ ...prev, galleryImagePaths: [...(prev.galleryImagePaths || []), ...uploadedPaths] }));
    setUploadingImage(false);
    e.target.value = '';
    setActionNotice({
      type: errors.length ? 'error' : 'success',
      message: errors.length ? uploadedPaths.length + ' gallery image(s) uploaded. ' + errors.join('; ') : uploadedPaths.length + ' gallery image(s) uploaded successfully.',
    });
  };

  const removeGalleryImage = (index: number) => {
    setFormData((prev) => ({ ...prev, galleryImagePaths: (prev.galleryImagePaths || []).filter((_, i) => i !== index) }));
  };

  const addComponentRow = () => {
    const newComp: OutfitComponent = {
      id: `temp-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: '',
      category: 'Tops',
      notes: '',
      sortOrder: formComponents.length,
      affiliateUrls: { IN: '', US: '', GB: '', CA: '' },
    };
    setFormComponents([...formComponents, newComp]);
  };

  const removeComponentRow = (index: number) => {
    const list = [...formComponents];
    list.splice(index, 1);
    setFormComponents(list);
  };

  const updateComponentField = (index: number, field: keyof OutfitComponent, value: any) => {
    const list = [...formComponents];
    list[index] = { ...list[index], [field]: value };
    setFormComponents(list);
  };

  const updateComponentMarketplaceUrl = (
    index: number,
    market: Marketplace,
    urlValue: string
  ) => {
    const list = [...formComponents];
    const comp = { ...list[index] };
    comp.affiliateUrls = {
      ...comp.affiliateUrls,
      [market]: urlValue,
    };
    list[index] = comp;
    setFormComponents(list);
  };

  const handleSave = async (targetStatus?: ProductStatus) => {
    setFormErrors({});
    setActionNotice(null);
    const finalStatus = targetStatus || formData.status || 'draft';
    const errors: Record<string, string> = {};

    if (!formData.title?.trim()) {
      errors.title = 'Title is required';
    }
    if (!formData.slug?.trim()) {
      errors.slug = 'Slug is required';
    }

    if (formData.productType === 'combo' && formComponents.length < 2) {
      errors.components = 'A Combo Outfit needs at least two shoppable pieces. Add the shirt, trousers, shoes, or other items in this set.';
    }

    // Publishing requirements
    if (finalStatus === 'published') {
      if (!formData.category?.trim()) {
        errors.category = 'Category is required to publish';
      }
      if (!formData.description?.trim()) {
        errors.description = 'Description is required to publish';
      }
      if (!formData.coverImagePath && !formData.coverImageUrl) {
        errors.coverImage = 'Cover image is required before publishing';
      }

      // Check that at least one valid Amazon affiliate URL exists across components
      const hasAnyAffiliateUrl = formComponents.some((c) =>
        Object.values(c.affiliateUrls || {}).some((url) => Boolean(url && url.trim()))
      );

      if (!hasAnyAffiliateUrl) {
        errors.components = 'At least one valid HTTPS Amazon affiliate URL is required to publish this outfit.';
      }
    }

    // Validate component names when URLs are entered
    formComponents.forEach((comp, idx) => {
      const hasUrl = Object.values(comp.affiliateUrls || {}).some((url) => Boolean(url && url.trim()));
      if (hasUrl && !comp.name?.trim()) {
        errors[`comp_${idx}_name`] = `Component ${idx + 1} requires a name since URLs were entered.`;
      }

      // Live hostname validation on entered URLs
      (Object.keys(comp.affiliateUrls || {}) as Marketplace[]).forEach((m) => {
        const url = comp.affiliateUrls[m];
        if (url && url.trim()) {
          const check = validateAmazonUrl(url, m);
          if (!check.isValid) {
            errors[`comp_${idx}_url_${m}`] = `${m}: ${check.error}`;
          }
        }
      });
    });

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      const firstError = Object.values(errors)[0];
      setActionNotice({
        type: 'error',
        message: `Cannot publish yet: ${firstError}. Check the highlighted fields in the editor.`,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSaving(true);

    try {
      const productPayload: Partial<ProductOutfit> = {
        id: editingProductId || undefined,
        title: formData.title!.trim(),
        slug: formData.slug!.trim(),
        tagline: formData.tagline || '',
        description: formData.description || '',
        editorialNotes: formData.editorialNotes || '',
        audience: formData.audience || 'men',
        category: formData.category || 'Curated',
        collectionId: formData.collectionId || null,
        productType: formData.productType || 'outfit',
        coverImagePath: formData.coverImagePath || null,
        galleryImagePaths: formData.galleryImagePaths || [],
        status: finalStatus,
        featured: Boolean(formData.featured),
        sortOrder: Number(formData.sortOrder) || 0,
      };

      const result = await onSaveProduct(productPayload, formComponents);

      if (result.success) {
        setActionNotice({ type: 'success', message: `Product "${formData.title}" saved successfully to Supabase.` });
        await onRefreshData();
        setActiveTab('products');
      } else {
        setActionNotice({ type: 'error', message: result.error || 'Failed to save product to database.' });
      }
    } catch (err: any) {
      setActionNotice({ type: 'error', message: err.message || 'An unexpected error occurred while saving.' });
    } finally {
      setSaving(false);
    }
  };

  const handleOpenCollectionModal = (col?: Collection) => {
    if (col) {
      setEditingCollection({ ...col });
    } else {
      setEditingCollection({
        name: '',
        slug: '',
        description: '',
        audience: 'all',
        season: 'Contemporary 2026',
        sortOrder: collections.length,
        isActive: true,
      });
    }
    setCollectionError(null);
    setCollectionModalOpen(true);
  };

  const handleSaveCollectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCollection?.name?.trim() || !editingCollection?.slug?.trim()) {
      setCollectionError('Name and unique slug are required.');
      return;
    }

    setCollectionSaving(true);
    setCollectionError(null);

    const res = await onSaveCollection(editingCollection);
    setCollectionSaving(false);

    if (res.success) {
      setCollectionModalOpen(false);
      setEditingCollection(null);
      await onRefreshData();
    } else {
      setCollectionError(res.error || 'Failed to save collection to database.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F1E8] pb-16">
      {/* Admin Top Header */}
      <header className="bg-[#171717] text-white border-b border-neutral-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-[#F36A2E] animate-pulse"></span>
            <div className="font-serif font-black tracking-widest text-lg uppercase flex items-center gap-1.5">
              <span>OUTFIT FEVER</span>
              <span className="text-[10px] font-sans px-2 py-0.5 bg-[#F36A2E] text-white rounded font-bold">
                ADMIN
              </span>
            </div>
            <span className="hidden sm:inline text-xs text-neutral-400">|</span>
            <span className="hidden sm:inline text-xs text-neutral-300 font-mono">
              {adminEmail || 'admin'}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <button
              onClick={onBackToStore}
              className="text-neutral-300 hover:text-white flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>View Storefront</span>
            </button>

            <button
              onClick={onLogout}
              className="text-neutral-400 hover:text-[#F36A2E] flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Real Action Notice Banner */}
        {actionNotice && (
          <div
            ref={actionNoticeRef}
            role="status"
            aria-live="polite"
            className={`p-4 rounded text-xs flex items-center justify-between gap-3 ${
              actionNotice.type === 'success'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                : 'bg-red-50 border border-red-200 text-red-900'
            }`}
          >
            <div className="flex items-center gap-2">
              {actionNotice.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{actionNotice.message}</span>
            </div>
            <button
              onClick={() => setActionNotice(null)}
              className="text-neutral-400 hover:text-neutral-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-5 bg-white border border-[#DDD3C2] rounded-sm shadow-sm space-y-1">
            <span className="text-[10px] uppercase tracking-wider font-bold text-[#888073]">
              Total Products
            </span>
            <div className="text-3xl font-serif font-bold text-[#171717]">
              {totalProducts}
            </div>
            <span className="text-[11px] text-[#5C5549]">Curated wardrobe looks</span>
          </div>

          <div className="p-5 bg-white border border-[#DDD3C2] rounded-sm shadow-sm space-y-1">
            <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-800">
              Published Live
            </span>
            <div className="text-3xl font-serif font-bold text-emerald-700">
              {publishedProducts}
            </div>
            <span className="text-[11px] text-[#5C5549]">Live on public storefront</span>
          </div>

          <div className="p-5 bg-white border border-[#DDD3C2] rounded-sm shadow-sm space-y-1">
            <span className="text-[10px] uppercase tracking-wider font-bold text-amber-800">
              Draft Mode
            </span>
            <div className="text-3xl font-serif font-bold text-amber-600">
              {draftProducts}
            </div>
            <span className="text-[11px] text-[#5C5549]">Hidden from visitors</span>
          </div>

          <div className="p-5 bg-white border border-[#DDD3C2] rounded-sm shadow-sm space-y-1">
            <span className="text-[10px] uppercase tracking-wider font-bold text-[#171717]">
              Collections
            </span>
            <div className="text-3xl font-serif font-bold text-[#171717]">
              {totalCollections}
            </div>
            <span className="text-[11px] text-[#5C5549]">Active styling chapters</span>
          </div>

          <div className="p-5 bg-white border border-[#DDD3C2] rounded-sm shadow-sm space-y-1">
            <span className="text-[10px] uppercase tracking-wider font-bold text-[#F36A2E]">
              Inbox Inquiries
            </span>
            <div className="text-3xl font-serif font-bold text-[#F36A2E]">
              {unreadMessagesCount}
            </div>
            <span className="text-[11px] text-[#5C5549]">New contact messages</span>
          </div>
        </div>

        {/* Main Tab Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DDD3C2] pb-4">
          <div className="flex items-center flex-wrap gap-2 sm:gap-3">
            <button
              onClick={() => {
                setActiveTab('products');
                setActionNotice(null);
              }}
              className={`px-4 py-2 text-xs uppercase tracking-wider font-bold cursor-pointer transition-colors ${
                activeTab === 'products'
                  ? 'bg-[#171717] text-white'
                  : 'bg-white border border-[#DDD3C2] text-[#5C5549] hover:text-[#171717]'
              }`}
            >
              Products ({products.length})
            </button>

            <button
              onClick={() => { setActiveTab('analytics'); setActionNotice(null); }}
              className={activeTab === 'analytics' ? 'px-4 py-2 text-xs uppercase tracking-wider font-bold cursor-pointer transition-colors flex items-center gap-1.5 bg-[#171717] text-white' : 'px-4 py-2 text-xs uppercase tracking-wider font-bold cursor-pointer transition-colors flex items-center gap-1.5 bg-white border border-[#DDD3C2] text-[#5C5549] hover:text-[#171717]'}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Analytics</span>
            </button>
            <button
              onClick={openNewProductForm}
              className={`px-4 py-2 text-xs uppercase tracking-wider font-bold cursor-pointer transition-colors flex items-center gap-1.5 ${
                activeTab === 'editor' && !editingProductId
                  ? 'bg-[#F36A2E] text-white'
                  : 'bg-white border border-[#DDD3C2] text-[#5C5549] hover:text-[#171717]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('collections');
                setActionNotice(null);
              }}
              className={`px-4 py-2 text-xs uppercase tracking-wider font-bold cursor-pointer transition-colors ${
                activeTab === 'collections'
                  ? 'bg-[#171717] text-white'
                  : 'bg-white border border-[#DDD3C2] text-[#5C5549] hover:text-[#171717]'
              }`}
            >
              Collections ({collections.length})
            </button>

            <button
              onClick={() => { setActiveTab('theme'); setActionNotice(null); }}
              className={activeTab === 'theme' ? 'px-4 py-2 text-xs uppercase tracking-wider font-bold cursor-pointer transition-colors flex items-center gap-1.5 bg-[#171717] text-white' : 'px-4 py-2 text-xs uppercase tracking-wider font-bold cursor-pointer transition-colors flex items-center gap-1.5 bg-white border border-[#DDD3C2] text-[#5C5549] hover:text-[#171717]'}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Theme</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('messages');
                setActionNotice(null);
              }}
              className={`px-4 py-2 text-xs uppercase tracking-wider font-bold cursor-pointer transition-colors flex items-center gap-1.5 ${
                activeTab === 'messages'
                  ? 'bg-[#171717] text-white'
                  : 'bg-white border border-[#DDD3C2] text-[#5C5549] hover:text-[#171717]'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Messages</span>
              {unreadMessagesCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#F36A2E]"></span>
              )}
            </button>
          </div>
        </div>

        {activeTab === 'analytics' && <AnalyticsPanel />}

        {activeTab === 'theme' && (
          <ThemeSettingsPanel settings={themeSettings} onSave={onSaveThemeSetting} />
        )}

        {/* TAB 1: PRODUCT CATALOG */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            {/* Filter & Search Bar */}
            <div className="bg-white p-4 border border-[#DDD3C2] rounded-sm flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Filter by title, slug, category..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 text-xs border border-[#DDD3C2] rounded-none focus:outline-none focus:border-[#171717] bg-[#FDFCFB]"
                />
              </div>

              <div className="flex items-center flex-wrap gap-3 w-full md:w-auto">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="px-3 py-2 text-xs border border-[#DDD3C2] bg-white rounded-none focus:outline-none text-[#171717]"
                >
                  <option value="all">All Statuses</option>
                  <option value="published">Published Only</option>
                  <option value="draft">Drafts Only</option>
                </select>

                <select
                  value={audienceFilter}
                  onChange={(e) => setAudienceFilter(e.target.value as any)}
                  className="px-3 py-2 text-xs border border-[#DDD3C2] bg-white rounded-none focus:outline-none text-[#171717]"
                >
                  <option value="all">All Audiences</option>
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                  <option value="unisex">Unisex</option>
                </select>
              </div>
            </div>

            {/* Products Table */}
            {filteredProducts.length > 0 ? (
              <div className="bg-white border border-[#DDD3C2] rounded-sm overflow-x-auto shadow-sm">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#EFE9DF] border-b border-[#DDD3C2] text-[10px] uppercase tracking-wider text-[#665E50] font-bold">
                      <th className="py-3 px-4">Outfit / Visual</th>
                      <th className="py-3 px-4">Audience / Category</th>
                      <th className="py-3 px-4">Collection</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">India / OneLink</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE3D6]">
                    {filteredProducts.map((prod) => {
                      const isPub = prod.status === 'published';
                      const hasIN = prod.components.some((c) => c.affiliateUrls.IN);
                      const hasUS = prod.components.some((c) => c.affiliateUrls.US);


                      return (
                        <tr key={prod.id} className="hover:bg-[#FAF7F2] transition-colors">
                          <td className="py-3 px-4 flex items-center gap-3">
                            <div className="w-12 h-16 bg-[#EFE9DF] border border-[#DDD3C2] rounded-sm overflow-hidden shrink-0 flex items-center justify-center">
                              {prod.coverImageUrl || prod.coverImagePath ? (
                                <img
                                  src={prod.coverImageUrl || prod.coverImagePath || ''}
                                  alt={prod.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="text-[9px] font-serif font-bold text-neutral-400">
                                  OF
                                </div>
                              )}
                            </div>
                            <div>
                              <div className="font-serif font-bold text-sm text-[#171717] line-clamp-1">
                                {prod.title}
                              </div>
                              <div className="text-[10px] font-mono text-[#888073]">
                                /p/{prod.slug}
                              </div>
                              <div className="text-[10px] text-[#5C5549] mt-0.5">
                                {prod.productType === 'combo' ? 'Combo set • ' : ''}{prod.components.length} shoppable pieces
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider font-bold bg-[#171717] text-white rounded-none mr-2">
                              {prod.audience}
                            </span>
                            <span className="text-[#5C5549]">{prod.category}</span>
                          </td>

                          <td className="py-3 px-4 text-[#5C5549]">
                            {prod.collectionName || '—'}
                          </td>

                          <td className="py-3 px-4">
                            <button
                              onClick={async () => {
                                const res = await onToggleStatus(prod.id, prod.status);
                                if (!res.success) {
                                  setActionNotice({ type: 'error', message: res.error || 'Failed to toggle status.' });
                                } else {
                                  await onRefreshData();
                                }
                              }}
                              className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded cursor-pointer transition-colors border ${
                                isPub
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                                  : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                              }`}
                              title="Toggle between Published and Draft in Supabase"
                            >
                              {prod.status}
                            </button>
                          </td>

                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1 font-mono text-[9px]">
                              <span
                                className={`px-1.5 py-0.5 rounded border ${
                                  hasIN ? 'bg-emerald-100 text-emerald-900 border-emerald-300' : 'bg-neutral-100 text-neutral-400 border-neutral-200'
                                }`}
                                title="India (amazon.in)"
                              >
                                IN
                              </span>
                              <span
                                className={`px-1.5 py-0.5 rounded border ${
                                  hasUS ? 'bg-emerald-100 text-emerald-900 border-emerald-300' : 'bg-neutral-100 text-neutral-400 border-neutral-200'
                                }`}
                                title="USA (amazon.com)"
                              >
                                US
                              </span>

                            </div>
                          </td>

                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => onViewProduct(prod.slug)}
                                className="p-1.5 text-neutral-600 hover:text-[#171717] hover:bg-[#EAE3D6] rounded cursor-pointer"
                                title="View public outfit page"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => openEditProduct(prod)}
                                className="p-1.5 text-neutral-600 hover:text-[#F36A2E] hover:bg-[#EAE3D6] rounded cursor-pointer"
                                title="Edit outfit"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={async () => {
                                  const res = await onDuplicateProduct(prod.id);
                                  if (!res.success) {
                                    setActionNotice({ type: 'error', message: res.error || 'Duplicate failed.' });
                                  } else {
                                    setActionNotice({ type: 'success', message: 'Product duplicated as draft in database.' });
                                    await onRefreshData();
                                  }
                                }}
                                className="p-1.5 text-neutral-600 hover:text-[#171717] hover:bg-[#EAE3D6] rounded cursor-pointer"
                                title="Duplicate as draft in database"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={async () => {
                                  const confirmed = window.confirm('Permanently delete "' + prod.title + '" and all of its outfit pieces? This cannot be undone.');
                                  if (!confirmed) return;
                                  const res = await onDeleteProduct(prod.id);
                                  if (!res.success) {
                                    setActionNotice({ type: 'error', message: res.error || 'Delete failed.' });
                                  } else {
                                    setActionNotice({ type: 'success', message: 'Product deleted from database.' });
                                    await onRefreshData();
                                  }
                                }}
                                className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                title="Delete product permanently"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="bg-white p-12 text-center border border-[#DDD3C2] rounded-sm space-y-4">
                <div className="w-12 h-12 bg-[#F6F1E8] rounded-full mx-auto flex items-center justify-center text-[#F36A2E]">
                  <FileText className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#171717]">
                  No Products in Database
                </h3>
                <p className="text-xs text-[#5C5549] max-w-md mx-auto leading-relaxed">
                  {searchFilter || statusFilter !== 'all' || audienceFilter !== 'all'
                    ? 'No products match your active search filter.'
                    : 'Your catalog is clean and empty. Upload genuine product imagery, configure independently shoppable items, and paste your approved Amazon Associates URLs.'}
                </p>
                <div className="pt-2">
                  <button
                    onClick={openNewProductForm}
                    className="px-6 py-2.5 bg-[#171717] hover:bg-[#F36A2E] text-white text-xs uppercase tracking-wider font-bold transition-colors cursor-pointer"
                  >
                    + Add First Product
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PRODUCT EDITOR */}
        {activeTab === 'editor' && (
          <div className="bg-white border border-[#DDD3C2] rounded-sm p-6 sm:p-8 space-y-8 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#DDD3C2] pb-4">
              <div>
                <span className="text-[10px] tracking-[0.25em] uppercase text-[#F36A2E] font-bold">
                  {editingProductId ? 'Edit Product' : 'Create New Product'}
                </span>
                <h2 className="font-serif text-2xl font-bold text-[#171717]">
                  {editingProductId ? `Edit: ${formData.title}` : formData.productType === 'combo' ? 'New Combo Set' : 'New Curated Outfit'}
                </h2>
              </div>

              <button
                onClick={() => setActiveTab('products')}
                className="text-xs text-[#5C5549] hover:text-[#171717] cursor-pointer"
              >
                &larr; Cancel & Return
              </button>
            </div>

            {/* Associates Tag Warning */}
            <div className="p-4 bg-amber-50/80 border border-amber-200 rounded text-xs text-amber-900 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Amazon Associates Tag Notice:</span>
                <p className="mt-0.5 leading-relaxed">
                  URL validation checks approved Amazon hostnames, including Amazon regional domains and supported Amazon short links, but cannot verify your Associates program approval or tracking tag status. Ensure every link has been generated through your active Associates account.
                </p>
              </div>
            </div>

            {/* Section 1: Basic Information */}
            <div className="space-y-6">
              <h3 className="font-serif text-lg font-bold text-[#171717] border-b border-[#F0EAE0] pb-2">
                1. Basic Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#171717]">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g. The Riviera Linen Blazer Ensemble"
                    className="w-full px-3.5 py-2.5 text-xs border border-[#DDD3C2] rounded-none focus:outline-none focus:border-[#171717] bg-[#FDFCFB]"
                  />
                  {formErrors.title && <p className="text-[11px] text-red-600">{formErrors.title}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#171717]">
                    URL Slug * (Unique)
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#888073] font-mono">/p/</span>
                    <input
                      type="text"
                      required
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: slugify(e.target.value) })}
                      placeholder="the-riviera-linen-blazer"
                      className="w-full px-3.5 py-2.5 text-xs border border-[#DDD3C2] rounded-none focus:outline-none focus:border-[#171717] bg-[#FDFCFB] font-mono"
                    />
                  </div>
                  {formErrors.slug && <p className="text-[11px] text-red-600">{formErrors.slug}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#171717]">
                    Audience
                  </label>
                  <select
                    value={formData.audience}
                    onChange={(e) => setFormData({ ...formData, audience: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 text-xs border border-[#DDD3C2] bg-white rounded-none focus:outline-none text-[#171717]"
                  >
                    <option value="men">Men&apos;s</option>
                    <option value="women">Women&apos;s</option>
                    <option value="unisex">Unisex</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#171717]">
                    Product Type
                  </label>
                  <select
                    value={formData.productType}
                    onChange={(e) => setFormData({ ...formData, productType: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 text-xs border border-[#DDD3C2] bg-white rounded-none focus:outline-none text-[#171717]"
                  >
                    <option value="outfit">Single Outfit / Look</option>
                    <option value="single_item">Single Fashion Item</option>
                    <option value="combo">Combo Outfit (2+ Shoppable Pieces)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#171717]">
                    Style Category
                  </label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="e.g. Smart Tailoring, Linen"
                    className="w-full px-3.5 py-2.5 text-xs border border-[#DDD3C2] rounded-none focus:outline-none focus:border-[#171717] bg-[#FDFCFB]"
                  />
                  {formErrors.category && <p className="text-[11px] text-red-600">{formErrors.category}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#171717]">
                    Assigned Collection
                  </label>
                  <select
                    value={formData.collectionId || ''}
                    onChange={(e) => setFormData({ ...formData, collectionId: e.target.value || null })}
                    className="w-full px-3.5 py-2.5 text-xs border border-[#DDD3C2] bg-white rounded-none focus:outline-none text-[#171717]"
                  >
                    <option value="">None (Independent Look)</option>
                    {collections.map((col) => (
                      <option key={col.id} value={col.id}>
                        {col.name} ({col.season || 'Capsule'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider font-bold text-[#171717]">
                  Editorial Tagline
                </label>
                <input
                  type="text"
                  value={formData.tagline}
                  onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                  placeholder="e.g. Crisp coastal silhouettes paired with woven Belgian loafers."
                  className="w-full px-3.5 py-2.5 text-xs border border-[#DDD3C2] rounded-none focus:outline-none focus:border-[#171717] bg-[#FDFCFB]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider font-bold text-[#171717]">
                  Editorial Description
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the fabrications, cut, and occasion for this look..."
                  className="w-full px-3.5 py-2.5 text-xs border border-[#DDD3C2] rounded-none focus:outline-none focus:border-[#171717] bg-[#FDFCFB]"
                />
                {formErrors.description && <p className="text-[11px] text-red-600">{formErrors.description}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider font-bold text-[#171717]">
                  Stylist Notes / Fit Guide (Optional)
                </label>
                <input
                  type="text"
                  value={formData.editorialNotes}
                  onChange={(e) => setFormData({ ...formData, editorialNotes: e.target.value })}
                  placeholder="e.g. Size down 1 size in trousers for tailored break. Wear loafers sockless."
                  className="w-full px-3.5 py-2.5 text-xs border border-[#DDD3C2] rounded-none focus:outline-none focus:border-[#171717] bg-[#FDFCFB]"
                />
              </div>

              {/* Section 2: Image Upload */}
              <div className="space-y-4 pt-4 border-t border-[#F0EAE0]">
                <h3 className="font-serif text-lg font-bold text-[#171717]">
                  2. Cover Image (Supabase Storage)
                </h3>

                <div className="p-5 bg-[#FAF7F2] border border-[#DDD3C2] rounded space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <div className="text-xs uppercase font-bold text-[#171717] tracking-wider">
                        Upload Owned or Permitted Image
                      </div>
                      <p className="text-[11px] text-[#5C5549] mt-0.5">
                        JPEG, PNG, WebP or AVIF (Max 5MB). Uploads directly to Supabase Storage <code>product-images</code>.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml"
                        className="hidden"
                        onChange={handleImageFileUpload}
                      />
                      <button
                        type="button"
                        disabled={uploadingImage}
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 bg-[#171717] hover:bg-[#F36A2E] text-white text-xs uppercase font-bold tracking-wider rounded cursor-pointer transition-colors flex items-center gap-1.5 disabled:opacity-50"
                      >
                        {uploadingImage ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Uploading...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5" />
                            <span>Choose Image</span>
                          </>
                        )}
                      </button>

                      {(formData.coverImageUrl || formData.coverImagePath) && (
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, coverImagePath: null, coverImageUrl: null })}
                          className="px-3 py-2 border border-red-300 text-red-600 hover:bg-red-50 text-xs rounded cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  {formData.coverImageUrl && (
                    <div className="flex items-center gap-4 pt-3 border-t border-[#E5DDD0]">
                      <div className="w-20 h-24 bg-[#EFE9DF] border border-[#DDD3C2] rounded overflow-hidden shrink-0">
                        <img
                          src={formData.coverImageUrl}
                          alt="Cover preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="text-xs text-[#5C5549] space-y-1 overflow-hidden">
                        <div className="font-semibold text-emerald-800 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Image uploaded to storage</span>
                        </div>
                        <div className="text-[10px] font-mono text-[#888073] truncate">
                          {formData.coverImagePath || formData.coverImageUrl}
                        </div>
                      </div>
                    </div>
                  )}

                  {formErrors.coverImage && (
                    <p className="text-xs text-red-600 font-medium">{formErrors.coverImage}</p>
                  )}
                </div>
              </div>

              {/* Section 2B: Additional Product Gallery */}
              <div className="space-y-4 pt-4 border-t border-[#F0EAE0]">
                <h3 className="font-serif text-lg font-bold text-[#171717]">Additional Product Photos</h3>
                <p className="text-[11px] text-[#5C5549]">Upload multiple angles or detail shots. Visitors can switch photos using thumbnails beside the main image.</p>
                <div className="flex flex-wrap items-center gap-3">
                  <input ref={galleryFileInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="hidden" onChange={handleGalleryFilesUpload} />
                  <button type="button" disabled={uploadingImage} onClick={() => galleryFileInputRef.current?.click()} className="px-4 py-2 bg-[#171717] hover:bg-[#F36A2E] text-white text-xs uppercase font-bold tracking-wider rounded cursor-pointer disabled:opacity-50">
                    <Upload className="w-3.5 h-3.5 inline mr-1.5" />Add Gallery Photos
                  </button>
                  <span className="text-[11px] text-[#888073]">{(formData.galleryImagePaths || []).length} additional photo(s)</span>
                </div>
                {(formData.galleryImagePaths || []).length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 gap-3">
                    {(formData.galleryImagePaths || []).map((path, index) => {
                      const publicUrl = path.startsWith('http') ? path : `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/product-images/${path}`;
                      return <div key={path + index} className="relative aspect-[3/4] border border-[#DDD3C2] bg-[#EFE9DF] overflow-hidden rounded">
                        <img src={publicUrl} alt={`Gallery photo ${index + 1}`} className="w-full h-full object-cover" />
                        <button type="button" onClick={() => removeGalleryImage(index)} className="absolute top-1 right-1 bg-white text-red-600 rounded-full p-1 shadow" aria-label="Remove gallery photo"><X className="w-3 h-3" /></button>
                      </div>;
                    })}
                  </div>
                )}
              </div>

              {/* Section 3: Shoppable Outfit Components */}
              <div className="space-y-4 pt-4 border-t border-[#F0EAE0]">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#171717]">
                      3. Shoppable Outfit Pieces ({formComponents.length})
                    </h3>
                    <p className="text-xs text-[#5C5549]">
                      Add one piece for a single look or multiple pieces for a combo set. Add one India link and one US source link per piece; Amazon OneLink may localize eligible US-link clicks.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addComponentRow}
                    className="px-3.5 py-1.5 bg-[#171717] hover:bg-[#F36A2E] text-white text-xs uppercase tracking-wider font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Piece</span>
                  </button>
                </div>

                {formErrors.components && (
                  <p className="text-xs text-red-600 font-semibold">{formErrors.components}</p>
                )}

                <div className="space-y-4">
                  {formComponents.map((comp, idx) => (
                    <div
                      key={comp.id || idx}
                      className="p-5 bg-[#FAF7F2] border border-[#DDD3C2] rounded-sm space-y-4"
                    >
                      <div className="flex items-center justify-between border-b border-[#DDD3C2] pb-3">
                        <span className="text-xs uppercase tracking-wider font-bold text-[#171717] flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-[#171717] text-white text-[10px] flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <span>Piece {idx + 1}</span>
                        </span>

                        {formComponents.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeComponentRow(idx)}
                            className="text-neutral-400 hover:text-red-600 text-xs flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1 sm:col-span-1">
                          <label className="block text-[11px] uppercase tracking-wider font-bold text-[#171717]">
                            Piece Name *
                          </label>
                          <input
                            type="text"
                            value={comp.name}
                            onChange={(e) => updateComponentField(idx, 'name', e.target.value)}
                            placeholder="e.g. French Linen Overshirt"
                            className="w-full px-3 py-2 text-xs border border-[#DDD3C2] bg-white rounded-none focus:outline-none"
                          />
                          {formErrors[`comp_${idx}_name`] && (
                            <p className="text-[10px] text-red-600">{formErrors[`comp_${idx}_name`]}</p>
                          )}
                        </div>

                        <div className="space-y-1 sm:col-span-1">
                          <label className="block text-[11px] uppercase tracking-wider font-bold text-[#171717]">
                            Category
                          </label>
                          <input
                            type="text"
                            value={comp.category}
                            onChange={(e) => updateComponentField(idx, 'category', e.target.value)}
                            placeholder="e.g. Tops, Trousers, Footwear"
                            className="w-full px-3 py-2 text-xs border border-[#DDD3C2] bg-white rounded-none focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1 sm:col-span-1">
                          <label className="block text-[11px] uppercase tracking-wider font-bold text-[#171717]">
                            Fabrication / Note (No fake prices)
                          </label>
                          <input
                            type="text"
                            value={comp.notes || ''}
                            onChange={(e) => updateComponentField(idx, 'notes', e.target.value)}
                            placeholder="100% linen, relaxed fit"
                            className="w-full px-3 py-2 text-xs border border-[#DDD3C2] bg-white rounded-none focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* 4 Marketplace Regional URLs */}
                      <div className="pt-2">
                        <label className="block text-[11px] uppercase tracking-wider font-bold text-[#171717] mb-2">
                          Amazon Regional Affiliate URLs:
                        </label>
                        <p className="text-[10px] text-[#6E675C] mb-2">
                          India uses its India Associates link. For US, UK and Canada shoppers, use the US Associates link; Amazon OneLink handles eligible international redirection when Adarsh has completed the OneLink country and tracking-ID setup.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {(['IN', 'US'] as Marketplace[]).map((mKey) => {
                            const market = MARKETPLACES[mKey];
                            const currentUrl = comp.affiliateUrls[mKey] || '';
                            const errorForUrl = formErrors[`comp_${idx}_url_${mKey}`];

                            return (
                              <div key={mKey} className="space-y-1 bg-white p-2.5 border border-[#E5DDD0] rounded">
                                <div className="flex items-center justify-between text-[11px] font-semibold text-[#171717]">
                                  <span className="flex items-center gap-1.5">
                                    <span>{market.flag}</span>
                                    <span>{market.name}</span>
                                  </span>
                                  <span className="text-[10px] font-mono text-[#888073]">
                                    {market.domain}
                                  </span>
                                </div>
                                <input
                                  type="url"
                                  value={currentUrl}
                                  onChange={(e) => updateComponentMarketplaceUrl(idx, mKey, e.target.value)}
                                  placeholder={`https://www.${market.domain}/dp/...`}
                                  className={`w-full px-2.5 py-1.5 text-xs border rounded-none focus:outline-none font-mono ${
                                    errorForUrl ? 'border-red-500 bg-red-50/50' : 'border-[#DDD3C2]'
                                  }`}
                                />
                                {errorForUrl ? (
                                  <p className="text-[10px] text-red-600">{errorForUrl}</p>
                                ) : (
                                  <p className="text-[9px] text-[#888073]">
                                    Accepts {market.domain} or supported Amazon shortlinks
                                  </p>
                                )}
                                {mKey === 'US' && (
                                  <p className="text-[9px] leading-relaxed text-[#6E675C]">For eligible shoppers in the UK, Canada and other supported countries, Amazon OneLink may redirect this US link to their local Amazon store once the country and tracking ID are connected in Associates Central.</p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 4: Publishing & Feature Options */}
              <div className="pt-4 border-t border-[#F0EAE0] flex flex-wrap items-center gap-6">
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="w-4 h-4 accent-[#F36A2E]"
                  />
                  <span>Feature on Homepage</span>
                </label>
              </div>
            </div>

            {/* Bottom Actions Bar */}
            <div className="pt-6 border-t border-[#DDD3C2] flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className="px-5 py-2.5 border border-[#171717] text-[#171717] text-xs uppercase tracking-wider font-bold hover:bg-neutral-100 cursor-pointer"
              >
                Discard Changes
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave('draft')}
                  className="px-6 py-2.5 bg-neutral-200 hover:bg-neutral-300 text-[#171717] text-xs uppercase tracking-wider font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save as Draft'}
                </button>

                <button
                  type="button"
                  disabled={saving || uploadingImage}
                  onClick={() => handleSave('published')}
                  className="px-8 py-2.5 bg-[#171717] hover:bg-[#F36A2E] text-white text-xs uppercase tracking-wider font-bold transition-all shadow-md cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Publishing...' : uploadingImage ? 'Image uploading...' : 'Publish to Storefront'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: COLLECTIONS MANAGER */}
        {activeTab === 'collections' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between bg-white p-4 border border-[#DDD3C2] rounded-sm">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#171717]">
                  Theme Collections
                </h3>
                <p className="text-xs text-[#5C5549]">
                  Collections group curated outfits by seasonal mood and aesthetic chapters.
                </p>
              </div>

              <button
                onClick={() => handleOpenCollectionModal()}
                className="px-4 py-2 bg-[#171717] hover:bg-[#F36A2E] text-white text-xs uppercase font-bold tracking-wider rounded cursor-pointer transition-colors flex items-center gap-1.5"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                <span>New Collection</span>
              </button>
            </div>

            {collections.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {collections.map((col) => {
                  const associatedCount = products.filter((p) => p.collectionId === col.id).length;

                  return (
                    <div
                      key={col.id}
                      className="p-6 bg-white border border-[#DDD3C2] rounded-sm shadow-sm flex flex-col justify-between space-y-4"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[10px] uppercase font-bold tracking-wider text-[#888073]">
                          <span>{col.season || 'Capsule'}</span>
                          <span className={col.isActive ? 'text-emerald-700' : 'text-amber-700'}>
                            {col.isActive ? 'Active' : 'Hidden'}
                          </span>
                        </div>
                        <h4 className="font-serif text-xl font-bold text-[#171717] mt-1">
                          {col.name}
                        </h4>
                        <div className="text-[10px] font-mono text-[#888073]">
                          /collections/{col.slug}
                        </div>
                        <p className="text-xs text-[#5C5549] mt-2 line-clamp-2">
                          {col.description || 'No description provided.'}
                        </p>
                        <div className="text-[11px] text-[#7A7264] mt-2 font-medium">
                          Audience: <span className="uppercase text-[#171717]">{col.audience}</span> • {associatedCount} Outfits linked
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#F0EAE0] flex items-center justify-between">
                        <button
                          onClick={() => handleOpenCollectionModal(col)}
                          className="text-xs font-bold uppercase tracking-wider text-[#171717] hover:text-[#F36A2E] flex items-center gap-1 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          onClick={async () => {
                            if (associatedCount > 0) {
                              alert(`Cannot delete collection: ${associatedCount} products are assigned to it. Reassign or remove them first.`);
                              return;
                            }
                            const confirmed = window.confirm('Delete collection "' + col.name + '"? Products linked to it will become uncategorized.');
                            if (!confirmed) return;
                            const res = await onDeleteCollection(col.id);
                            if (res.success) {
                              await onRefreshData();
                            } else {
                              setActionNotice({ type: 'error', message: res.error || 'Failed to delete collection.' });
                            }
                          }}
                          className="text-neutral-400 hover:text-red-600 text-xs p-1 cursor-pointer"
                          title="Delete collection"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white p-12 text-center border border-[#DDD3C2] rounded-sm space-y-4">
                <div className="w-12 h-12 bg-[#F6F1E8] rounded-full mx-auto flex items-center justify-center text-[#F36A2E]">
                  <FolderPlus className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#171717]">No Collections Created</h3>
                <p className="text-xs text-[#5C5549] max-w-sm mx-auto">
                  Create collections in Supabase to group your outfits under aesthetic chapters like &quot;Summer Linen&quot; or &quot;Monochrome Tailoring&quot;.
                </p>
                <button
                  onClick={() => handleOpenCollectionModal()}
                  className="px-5 py-2 bg-[#171717] hover:bg-[#F36A2E] text-white text-xs uppercase font-bold tracking-wider rounded cursor-pointer"
                >
                  + Create First Collection
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: CONTACT MESSAGES INBOX */}
        {activeTab === 'messages' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between bg-white p-4 border border-[#DDD3C2] rounded-sm">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#171717]">
                  Contact Messages Inbox
                </h3>
                <p className="text-xs text-[#5C5549]">
                  Real inquiries submitted through the public contact form and stored in Supabase <code>contact_messages</code>.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={messageFilter}
                  onChange={(e) => setMessageFilter(e.target.value as any)}
                  className="px-3 py-1.5 text-xs border border-[#DDD3C2] bg-white rounded focus:outline-none"
                >
                  <option value="all">All Messages</option>
                  <option value="new">Unread / New</option>
                  <option value="read">Read</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            {messages.length > 0 ? (
              <div className="space-y-3">
                {messages
                  .filter((m) => messageFilter === 'all' || m.status === messageFilter)
                  .map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-5 bg-white border rounded-sm shadow-sm space-y-3 transition-colors ${
                        msg.status === 'new' ? 'border-[#F36A2E] bg-[#FFFBF8]' : 'border-[#DDD3C2]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F0EAE0] pb-2">
                        <div className="flex items-center gap-3">
                          {msg.status === 'new' && (
                            <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider font-bold bg-[#F36A2E] text-white rounded">
                              NEW
                            </span>
                          )}
                          <span className="font-bold text-sm text-[#171717]">{msg.name}</span>
                          <span className="text-xs text-[#5C5549] font-mono">&lt;{msg.email}&gt;</span>
                        </div>

                        <div className="text-[11px] text-[#888073]">
                          {new Date(msg.createdAt).toLocaleString()}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-xs font-semibold text-[#171717]">
                          Subject: {msg.subject || 'Inquiry'}
                        </div>
                        <p className="text-xs text-[#4A4337] leading-relaxed whitespace-pre-wrap font-sans">
                          {msg.message}
                        </p>
                      </div>

                      <div className="pt-2 flex items-center justify-end gap-2 text-xs">
                        {msg.status === 'new' && (
                          <button
                            onClick={() => onUpdateMessageStatus(msg.id, 'read')}
                            className="px-3 py-1 bg-neutral-100 hover:bg-neutral-200 text-[#171717] rounded text-[11px] font-medium cursor-pointer"
                          >
                            Mark Read
                          </button>
                        )}
                        {msg.status !== 'archived' && (
                          <button
                            onClick={() => onUpdateMessageStatus(msg.id, 'archived')}
                            className="px-3 py-1 bg-neutral-100 hover:bg-neutral-200 text-[#171717] rounded text-[11px] font-medium cursor-pointer"
                          >
                            Archive
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="bg-white p-12 text-center border border-[#DDD3C2] rounded-sm space-y-3">
                <Inbox className="w-8 h-8 text-neutral-400 mx-auto" />
                <h4 className="font-serif text-lg font-bold text-[#171717]">Inbox is Clean</h4>
                <p className="text-xs text-[#5C5549] max-w-sm mx-auto">
                  When visitors submit inquiries through your website&apos;s contact form, they will appear here in real time.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* COLLECTION MODAL (CREATE / EDIT) */}
      {collectionModalOpen && editingCollection && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDD3C2] w-full max-w-lg p-6 sm:p-8 rounded-sm shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[#DDD3C2] pb-3">
              <h3 className="font-serif text-xl font-bold text-[#171717]">
                {editingCollection.id ? 'Edit Collection' : 'Create Collection'}
              </h3>
              <button
                onClick={() => setCollectionModalOpen(false)}
                className="text-neutral-400 hover:text-[#171717] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {collectionError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-800">
                {collectionError}
              </div>
            )}

            <form onSubmit={handleSaveCollectionSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs uppercase font-bold text-[#171717]">Name *</label>
                <input
                  type="text"
                  required
                  value={editingCollection.name || ''}
                  onChange={(e) => {
                    const nameVal = e.target.value;
                    const autoSlug = !editingCollection.id ? slugify(nameVal) : editingCollection.slug;
                    setEditingCollection({ ...editingCollection, name: nameVal, slug: autoSlug });
                  }}
                  placeholder="e.g. Summer Linen '26"
                  className="w-full px-3 py-2 text-xs border border-[#DDD3C2] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs uppercase font-bold text-[#171717]">Slug *</label>
                <input
                  type="text"
                  required
                  value={editingCollection.slug || ''}
                  onChange={(e) => setEditingCollection({ ...editingCollection, slug: slugify(e.target.value) })}
                  placeholder="summer-linen-26"
                  className="w-full px-3 py-2 text-xs border border-[#DDD3C2] font-mono focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs uppercase font-bold text-[#171717]">Audience</label>
                  <select
                    value={editingCollection.audience || 'all'}
                    onChange={(e) => setEditingCollection({ ...editingCollection, audience: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs border border-[#DDD3C2] bg-white focus:outline-none"
                  >
                    <option value="all">All</option>
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                    <option value="unisex">Unisex</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs uppercase font-bold text-[#171717]">Season / Capsule</label>
                  <input
                    type="text"
                    value={editingCollection.season || ''}
                    onChange={(e) => setEditingCollection({ ...editingCollection, season: e.target.value })}
                    placeholder="e.g. Spring / Summer"
                    className="w-full px-3 py-2 text-xs border border-[#DDD3C2] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs uppercase font-bold text-[#171717]">Description</label>
                <textarea
                  rows={3}
                  value={editingCollection.description || ''}
                  onChange={(e) => setEditingCollection({ ...editingCollection, description: e.target.value })}
                  placeholder="Atmosphere, silhouettes, and fabric focus of this chapter..."
                  className="w-full px-3 py-2 text-xs border border-[#DDD3C2] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="col_is_active"
                  checked={editingCollection.isActive !== false}
                  onChange={(e) => setEditingCollection({ ...editingCollection, isActive: e.target.checked })}
                  className="w-4 h-4 accent-[#171717]"
                />
                <label htmlFor="col_is_active" className="text-xs font-bold uppercase tracking-wider text-[#171717] cursor-pointer">
                  Active (Visible on public storefront)
                </label>
              </div>

              <div className="pt-4 border-t border-[#DDD3C2] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setCollectionModalOpen(false)}
                  className="px-4 py-2 border border-[#171717] text-xs uppercase font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={collectionSaving}
                  className="px-6 py-2 bg-[#171717] hover:bg-[#F36A2E] text-white text-xs uppercase font-bold cursor-pointer disabled:opacity-50"
                >
                  {collectionSaving ? 'Saving...' : 'Save Collection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};


const ThemeSettingsPanel: React.FC<{
  settings: StorefrontThemeSettings;
  onSave: (market: 'IN' | 'US', enabled: boolean) => Promise<{ success: boolean; error?: string }>;
}> = ({ settings, onSave }) => {
  const [saving, setSaving] = useState<'IN' | 'US' | null>(null);
  const [notice, setNotice] = useState<string>('');

  const change = async (market: 'IN' | 'US', enabled: boolean) => {
    setSaving(market);
    setNotice('');
    const result = await onSave(market, enabled);
    setNotice(result.success
      ? `${market === 'IN' ? 'India Diwali' : 'US Halloween'} theme ${enabled ? 'enabled' : 'disabled'} successfully.`
      : result.error || 'Could not save theme settings.');
    setSaving(null);
  };

  const controls = [
    { market: 'IN' as const, title: 'India · Diwali Experience', description: 'Festive gold storefront, Diwali intro, wishes, diyas and celebration effects.', enabled: settings.indiaDiwaliEnabled, tag: 'DIWALI' },
    { market: 'US' as const, title: 'United States · Halloween', description: 'Independent seasonal switch. Halloween styling is not being redesigned in this update.', enabled: settings.usHalloweenEnabled, tag: 'HALLOWEEN' },
  ];

  return (
    <div className="max-w-4xl space-y-6">
      <div className="bg-[#171717] text-white p-6 sm:p-8 rounded-sm">
        <div className="flex items-center gap-2 text-[#E9B85B] text-[10px] uppercase tracking-[0.25em] font-bold"><Sparkles className="w-4 h-4" /> Storefront appearance</div>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold mt-3">Seasonal Theme Controls</h2>
        <p className="text-sm text-neutral-300 mt-2 max-w-2xl">Control each visitor region independently. Changes are saved centrally and apply to visitors in that marketplace without affecting product or affiliate data.</p>
      </div>

      {controls.map((item) => (
        <div key={item.market} className="bg-white border border-[#DDD3C2] p-5 sm:p-6 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-2">
            <span className="inline-flex px-2 py-1 bg-[#F6F1E8] text-[#8A622B] text-[9px] font-bold tracking-[0.2em]">{item.tag}</span>
            <h3 className="font-serif text-xl font-bold text-[#171717]">{item.title}</h3>
            <p className="text-xs text-[#6B6356] max-w-xl leading-relaxed">{item.description}</p>
            <p className={`text-[10px] uppercase tracking-wider font-bold ${item.enabled ? 'text-emerald-700' : 'text-neutral-400'}`}>{item.enabled ? 'Theme is ON' : 'Theme is OFF'}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={item.enabled}
            disabled={saving !== null}
            onClick={() => change(item.market, !item.enabled)}
            className={`shrink-0 inline-flex items-center gap-3 px-4 py-3 border transition-colors disabled:opacity-50 ${item.enabled ? 'bg-[#21180E] border-[#B98232] text-white' : 'bg-neutral-100 border-neutral-300 text-neutral-700'}`}
          >
            <span className={`relative w-10 h-5 rounded-full transition-colors ${item.enabled ? 'bg-[#D8A64F]' : 'bg-neutral-400'}`}>
              <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${item.enabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </span>
            <span className="text-[10px] uppercase tracking-widest font-bold">{saving === item.market ? 'Saving…' : item.enabled ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      ))}
      {notice && <p role="status" className="text-xs text-[#5C5549] bg-white border border-[#DDD3C2] p-3">{notice}</p>}
      <p className="text-[11px] text-[#81796D]">India and US switches are independent. The storefront automatically uses the matching setting after country detection; visitors can still manually switch their shopping marketplace.</p>
    </div>
  );
};
