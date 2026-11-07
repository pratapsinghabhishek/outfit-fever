import { Collection, Marketplace, OutfitComponent, ProductOutfit, ProductStatus, ContactMessage } from '../types';
import { supabase, isSupabaseConfigured, SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase';
import { validateAmazonUrl } from './amazon';

const MARKETPLACE_PREF_KEY = 'outfit_fever_selected_marketplace';

export interface StorefrontThemeSettings {
  indiaDiwaliEnabled: boolean;
  usHalloweenEnabled: boolean;
}

export const DEFAULT_THEME_SETTINGS: StorefrontThemeSettings = {
  indiaDiwaliEnabled: true,
  usHalloweenEnabled: false,
};

/** Public read; database RLS only allows administrators to change these flags. */
export async function fetchStorefrontThemeSettings(): Promise<StorefrontThemeSettings> {
  if (!supabase) return DEFAULT_THEME_SETTINGS;
  try {
    const { data, error } = await (supabase as any)
      .from('site_theme_settings')
      .select('india_diwali_enabled, us_halloween_enabled')
      .eq('id', 'global')
      .maybeSingle();
    if (error || !data) return DEFAULT_THEME_SETTINGS;
    return {
      indiaDiwaliEnabled: Boolean(data.india_diwali_enabled),
      usHalloweenEnabled: Boolean(data.us_halloween_enabled),
    };
  } catch {
    return DEFAULT_THEME_SETTINGS;
  }
}

export async function saveStorefrontThemeSetting(
  market: 'IN' | 'US',
  enabled: boolean,
): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: 'Theme settings service is unavailable.' };
  const column = market === 'IN' ? 'india_diwali_enabled' : 'us_halloween_enabled';
  try {
    const { error } = await (supabase as any)
      .from('site_theme_settings')
      .update({ [column]: enabled, updated_at: new Date().toISOString() })
      .eq('id', 'global');
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Could not save theme setting.' };
  }
}



/**
 * Resolves a storage image path to a public CDN URL using Supabase Storage.
 * If the path is already a full http/https URL, returns it directly.
 */
export function getStorageImageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  if (!supabase) return null;
  const { data } = supabase.storage.from('product-images').getPublicUrl(path);
  return data?.publicUrl || null;
}

/**
 * Get visitor's persisted marketplace selection (defaults to India 'IN')
 * Non-sensitive client preference.
 */
export function getSavedMarketplace(): Marketplace {
  if (typeof window === 'undefined') return 'IN';
  try {
    const saved = localStorage.getItem(MARKETPLACE_PREF_KEY) as Marketplace | null;
    if (saved === 'IN' || saved === 'US') return saved;
    if (saved === 'GB' || saved === 'CA') return 'US';
  } catch {
    // ignore
  }
  return 'IN';
}

/**
 * Save visitor's marketplace selection
 */
export function saveSelectedMarketplace(marketplace: Marketplace, manualSelection = true): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(MARKETPLACE_PREF_KEY, marketplace);
    if (manualSelection) localStorage.setItem('outfit_fever_marketplace_manual', '1');
  } catch {
    // ignore
  }
}

/**
 * Maps Supabase raw database product record & its items to ProductOutfit
 */
function mapProductRecord(row: any, items: any[] = []): ProductOutfit {
  const components: OutfitComponent[] = items.map((item) => ({
    id: item.id,
    productId: item.product_id,
    name: item.name,
    category: item.category || 'Apparel',
    notes: item.notes || '',
    imagePath: item.image_path || null,
    imageUrl: getStorageImageUrl(item.image_path),
    sortOrder: item.sort_order || 0,
    affiliateUrls: {
      IN: item.affiliate_url_in || '',
      US: item.affiliate_url_us || '',
      GB: item.affiliate_url_gb || '',
      CA: item.affiliate_url_ca || '',
    },
  }));

  // Sort components by sort_order
  components.sort((a, b) => a.sortOrder - b.sortOrder);

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    tagline: row.tagline || '',
    description: row.description || '',
    editorialNotes: row.editorial_notes || '',
    audience: row.audience || 'men',
    category: row.category || '',
    collectionId: row.collection_id || null,
    collectionSlug: row.collections?.slug,
    collectionName: row.collections?.name,
    productType: row.product_type || 'outfit',
    coverImagePath: row.cover_image_path || null,
    coverImageUrl: getStorageImageUrl(row.cover_image_path),
    galleryImagePaths: Array.isArray(row.gallery_image_paths) ? row.gallery_image_paths : [],
    galleryImageUrls: (Array.isArray(row.gallery_image_paths) ? row.gallery_image_paths : []).map((path: string) => getStorageImageUrl(path)).filter(Boolean) as string[],
    status: row.status as ProductStatus,
    featured: Boolean(row.featured),
    sortOrder: row.sort_order || 0,
    components,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Fetch published products for public storefront
 */
export async function fetchPublishedProducts(): Promise<{
  data: ProductOutfit[];
  error?: string;
  isConfigured: boolean;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], error: 'Supabase is not configured.', isConfigured: false };
  }

  try {
    const { data: productsData, error: prodError } = await supabase
      .from('products')
      .select('*, collections:collection_id(id, name, slug)')
      .eq('status', 'published')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (prodError) {
      return { data: [], error: prodError.message, isConfigured: true };
    }

    if (!productsData || productsData.length === 0) {
      return { data: [], isConfigured: true };
    }

    const productIds = productsData.map((p) => p.id);

    // Fetch related outfit items
    const { data: itemsData, error: itemsError } = await supabase
      .from('outfit_items')
      .select('*')
      .in('product_id', productIds)
      .order('sort_order', { ascending: true });

    if (itemsError) {
      return { data: [], error: itemsError.message, isConfigured: true };
    }

    const itemsByProduct = (itemsData || []).reduce((acc: Record<string, any[]>, item: any) => {
      acc[item.product_id] = acc[item.product_id] || [];
      acc[item.product_id].push(item);
      return acc;
    }, {});

    const mapped = productsData.map((p) => mapProductRecord(p, itemsByProduct[p.id] || []));
    return { data: mapped, isConfigured: true };
  } catch (err: any) {
    return { data: [], error: err.message || 'Failed to fetch products.', isConfigured: true };
  }
}

/**
 * Fetch all products for admin dashboard (includes drafts and published)
 */
export async function fetchAllProductsAdmin(): Promise<{
  data: ProductOutfit[];
  error?: string;
  isConfigured: boolean;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], error: 'Supabase is not configured.', isConfigured: false };
  }

  try {
    const { data: productsData, error: prodError } = await supabase
      .from('products')
      .select('*, collections:collection_id(id, name, slug)')
      .order('created_at', { ascending: false });

    if (prodError) {
      return { data: [], error: prodError.message, isConfigured: true };
    }

    if (!productsData || productsData.length === 0) {
      return { data: [], isConfigured: true };
    }

    const productIds = productsData.map((p) => p.id);
    const { data: itemsData, error: itemsError } = await supabase
      .from('outfit_items')
      .select('*')
      .in('product_id', productIds)
      .order('sort_order', { ascending: true });

    if (itemsError) {
      return { data: [], error: itemsError.message, isConfigured: true };
    }

    const itemsByProduct = (itemsData || []).reduce((acc: Record<string, any[]>, item: any) => {
      acc[item.product_id] = acc[item.product_id] || [];
      acc[item.product_id].push(item);
      return acc;
    }, {});

    const mapped = productsData.map((p) => mapProductRecord(p, itemsByProduct[p.id] || []));
    return { data: mapped, isConfigured: true };
  } catch (err: any) {
    return { data: [], error: err.message || 'Failed to fetch admin products.', isConfigured: true };
  }
}

/**
 * Fetch a single product by slug
 */
export async function fetchProductBySlug(slug: string): Promise<{
  data: ProductOutfit | null;
  error?: string;
  notFound?: boolean;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: 'Supabase is not configured.' };
  }

  try {
    const { data: productData, error: prodError } = await supabase
      .from('products')
      .select('*, collections:collection_id(id, name, slug)')
      .eq('slug', slug)
      .maybeSingle();

    if (prodError) {
      return { data: null, error: prodError.message };
    }

    if (!productData) {
      return { data: null, notFound: true };
    }

    const { data: itemsData, error: itemsError } = await supabase
      .from('outfit_items')
      .select('*')
      .eq('product_id', productData.id)
      .order('sort_order', { ascending: true });

    if (itemsError) {
      return { data: null, error: itemsError.message };
    }

    const mapped = mapProductRecord(productData, itemsData || []);
    return { data: mapped };
  } catch (err: any) {
    return { data: null, error: err.message || 'Failed to fetch product.' };
  }
}

/**
 * Save product and its components safely to Supabase
 */
export async function saveProduct(
  productData: Partial<ProductOutfit>,
  components: OutfitComponent[]
): Promise<{ success: boolean; data?: ProductOutfit; error?: string }> {
  if (!isSupabaseConfigured || !supabase) return { success: false, error: 'Supabase is not configured.' };
  const payload = {
    title: productData.title?.trim(),
    slug: productData.slug?.trim(),
    tagline: productData.tagline?.trim() || null,
    description: productData.description?.trim() || '',
    editorial_notes: productData.editorialNotes?.trim() || null,
    audience: productData.audience || 'men',
    category: productData.category?.trim() || null,
    collection_id: productData.collectionId || null,
    product_type: productData.productType || 'outfit',
    cover_image_path: productData.coverImagePath || null,
    status: productData.status || 'draft',
    featured: Boolean(productData.featured),
    sort_order: Number(productData.sortOrder) || 0,
  };
  const itemsPayload = (components || []).map((component, index) => ({
    name: component.name?.trim() || '',
    category: component.category?.trim() || 'Apparel',
    notes: component.notes?.trim() || null,
    image_path: component.imagePath || null,
    affiliate_url_in: component.affiliateUrls?.IN?.trim() || null,
    affiliate_url_us: component.affiliateUrls?.US?.trim() || null,
    affiliate_url_gb: component.affiliateUrls?.GB?.trim() || null,
    affiliate_url_ca: component.affiliateUrls?.CA?.trim() || null,
    sort_order: index,
  }));
  try {
    const { data: savedId, error } = await supabase.rpc('save_product_with_items', {
      p_product_id: productData.id || undefined,
      p_product: payload,
      p_items: itemsPayload,
    });
    if (error) return { success: false, error: error.message };
    if (!savedId) return { success: false, error: 'The database did not confirm the product save.' };
    const { error: galleryError } = await supabase.from('products').update({ gallery_image_paths: productData.galleryImagePaths || [] }).eq('id', savedId);
    if (galleryError) return { success: false, error: 'Product saved, but gallery images could not be saved: ' + galleryError.message };
    const { data: refreshed } = await fetchProductBySlug(payload.slug || '');
    return { success: true, data: refreshed || undefined };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to save product.' };
  }
}

export async function deleteProduct(id: string): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { success: false, error: 'Supabase is not configured.' };
  }
  try {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Delete operation failed.' };
  }
}

/**
 * Toggle product publish status
 */
export async function toggleProductStatus(
  id: string,
  currentStatus: ProductStatus
): Promise<{ success: boolean; nextStatus?: ProductStatus; error?: string }> {
  if (!isSupabaseConfigured || !supabase) return { success: false, error: 'Supabase is not configured.' };
  const nextStatus: ProductStatus = currentStatus === 'published' ? 'draft' : 'published';
  try {
    if (nextStatus === 'published') {
      const { data: product, error: productError } = await supabase.from('products').select('title, category, description, cover_image_path, product_type').eq('id', id).single();
      if (productError || !product) return { success: false, error: productError?.message || 'Product not found.' };
      if (!product.title?.trim() || !product.category?.trim() || !product.description?.trim()) return { success: false, error: 'Add a title, category, and description before publishing.' };
      if (!product.cover_image_path) return { success: false, error: 'Upload a cover image before publishing.' };
      const { data: items, error: itemsError } = await supabase.from('outfit_items').select('name, affiliate_url_in, affiliate_url_us, affiliate_url_gb, affiliate_url_ca').eq('product_id', id);
      if (itemsError) return { success: false, error: itemsError.message };
      if (product.product_type === 'combo' && (items || []).length < 2) return { success: false, error: 'A Combo Outfit needs at least two shoppable pieces.' };
      const marketFields = [
        ['IN', 'affiliate_url_in'],
        ['US', 'affiliate_url_us'],
        ['GB', 'affiliate_url_gb'],
        ['CA', 'affiliate_url_ca'],
      ] as const;
      let hasValidAffiliateUrl = false;
      for (const item of items || []) {
        const urls = marketFields.map(([market, field]) => ({ market, url: item[field] })).filter((entry) => Boolean(entry.url?.trim()));
        if (urls.length > 0 && !item.name?.trim()) return { success: false, error: 'Every shoppable outfit piece needs a name.' };
        for (const entry of urls) {
          const check = validateAmazonUrl(entry.url!, entry.market);
          if (!check.isValid) return { success: false, error: 'A saved affiliate URL is invalid: ' + check.error };
          hasValidAffiliateUrl = true;
        }
      }
      if (!hasValidAffiliateUrl) return { success: false, error: 'Add at least one valid HTTPS Amazon affiliate URL before publishing.' };
    }
    const { error } = await supabase.from('products').update({ status: nextStatus }).eq('id', id);
    if (error) return { success: false, error: error.message };
    return { success: true, nextStatus };
  } catch (err: any) {
    return { success: false, error: err.message || 'Toggle status failed.' };
  }
}

/**
 * Duplicate a product as a draft
 */
export async function duplicateProduct(id: string): Promise<{
  success: boolean;
  data?: ProductOutfit;
  error?: string;
}> {
  if (!isSupabaseConfigured || !supabase) return { success: false, error: 'Supabase is not configured.' };
  try {
    const { data: original, error: origError } = await supabase.from('products').select('*').eq('id', id).single();
    if (origError || !original) return { success: false, error: origError?.message || 'Product not found.' };
    const { data: originalItems, error: itemsError } = await supabase.from('outfit_items').select('*').eq('product_id', id).order('sort_order', { ascending: true });
    if (itemsError) return { success: false, error: itemsError.message };
    const newSlug = original.slug + '-copy-' + Math.random().toString(36).substring(2, 8);
    const newProductPayload = {
      title: original.title + ' (Draft Copy)',
      slug: newSlug,
      tagline: original.tagline,
      description: original.description,
      editorial_notes: original.editorial_notes,
      audience: original.audience,
      category: original.category,
      collection_id: original.collection_id,
      product_type: original.product_type,
      cover_image_path: original.cover_image_path,
      status: 'draft',
      featured: false,
      sort_order: (original.sort_order || 0) + 1,
    };
    const clonedItems = (originalItems || []).map((item) => ({
      name: item.name, category: item.category, notes: item.notes, image_path: item.image_path,
      affiliate_url_in: item.affiliate_url_in, affiliate_url_us: item.affiliate_url_us,
      affiliate_url_gb: item.affiliate_url_gb, affiliate_url_ca: item.affiliate_url_ca, sort_order: item.sort_order,
    }));
    const { data: duplicatedId, error: duplicateError } = await supabase.rpc('save_product_with_items', {
      p_product: newProductPayload, p_items: clonedItems,
    });
    if (duplicateError) return { success: false, error: duplicateError.message };
    if (!duplicatedId) return { success: false, error: 'The database did not confirm the duplicate.' };
    const { error: galleryError } = await supabase.from('products').update({ gallery_image_paths: original.gallery_image_paths || [] }).eq('id', duplicatedId);
    if (galleryError) return { success: false, error: 'Duplicate created, but gallery images could not be copied: ' + galleryError.message };
    const { data: finalDuplicated } = await fetchProductBySlug(newSlug);
    return { success: true, data: finalDuplicated || undefined };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to duplicate product.' };
  }
}

function mapCollectionRecord(row: any): Collection {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description || '',
    audience: row.audience || 'all',
    season: row.season || '',
    coverImagePath: row.cover_image_path || null,
    coverImageUrl: getStorageImageUrl(row.cover_image_path),
    sortOrder: row.sort_order || 0,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Fetch active collections for public storefront
 */
export async function fetchActiveCollections(): Promise<{
  data: Collection[];
  error?: string;
  isConfigured: boolean;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], error: 'Supabase is not configured.', isConfigured: false };
  }

  try {
    const { data, error } = await supabase
      .from('collections')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true });

    if (error) {
      return { data: [], error: error.message, isConfigured: true };
    }

    return { data: (data || []).map(mapCollectionRecord), isConfigured: true };
  } catch (err: any) {
    return { data: [], error: err.message || 'Failed to fetch collections.', isConfigured: true };
  }
}

/**
 * Fetch all collections for admin management
 */
export async function fetchAllCollectionsAdmin(): Promise<{
  data: Collection[];
  error?: string;
  isConfigured: boolean;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], error: 'Supabase is not configured.', isConfigured: false };
  }

  try {
    const { data, error } = await supabase
      .from('collections')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      return { data: [], error: error.message, isConfigured: true };
    }

    return { data: (data || []).map(mapCollectionRecord), isConfigured: true };
  } catch (err: any) {
    return { data: [], error: err.message || 'Failed to fetch collections.', isConfigured: true };
  }
}

/**
 * Save collection to Supabase
 */
export async function saveCollection(
  collection: Partial<Collection>
): Promise<{ success: boolean; data?: Collection; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { success: false, error: 'Supabase is not configured.' };
  }

  const collectionName = collection.name?.trim() || '';
  const collectionSlug = collection.slug?.trim() || '';
  if (!collectionName || !collectionSlug) {
    return { success: false, error: 'Collection name and slug are required.' };
  }

  const payload = {
    name: collectionName,
    slug: collectionSlug,
    description: collection.description?.trim() || null,
    audience: collection.audience || 'all',
    season: collection.season?.trim() || null,
    cover_image_path: collection.coverImagePath || null,
    sort_order: Number(collection.sortOrder) || 0,
    is_active: collection.isActive !== false,
  };

  try {
    if (collection.id) {
      const { data, error } = await supabase
        .from('collections')
        .update(payload)
        .eq('id', collection.id)
        .select()
        .single();

      if (error) return { success: false, error: error.message };
      return { success: true, data: mapCollectionRecord(data) };
    } else {
      const { data, error } = await supabase
        .from('collections')
        .insert([payload])
        .select()
        .single();

      if (error) return { success: false, error: error.message };
      return { success: true, data: mapCollectionRecord(data) };
    }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to save collection.' };
  }
}

/**
 * Delete a collection safely
 */
export async function deleteCollection(
  id: string
): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { success: false, error: 'Supabase is not configured.' };
  }

  try {
    const { error } = await supabase.from('collections').delete().eq('id', id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to delete collection.' };
  }
}

// ------------------------------------------------------------------------------
// CONTACT MESSAGES (REAL SUPABASE CRUD)
// ------------------------------------------------------------------------------

/**
 * Submit contact message to Supabase
 */
export async function submitContactMessage(messageData: {
  name: string; email: string; subject?: string; message: string;
  turnstileToken: string; hp_company?: string;
}): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) return { success: false, error: 'Contact service is unavailable.' };
  if (!messageData.turnstileToken) return { success: false, error: 'Please complete the anti-spam verification.' };
  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData.session?.access_token || SUPABASE_ANON_KEY;
    const response = await fetch(SUPABASE_URL + '/functions/v1/submit-contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + accessToken },
      body: JSON.stringify({ name:messageData.name.trim(), email:messageData.email.trim(), subject:messageData.subject?.trim() || 'Editorial Inquiry', message:messageData.message.trim(), turnstileToken:messageData.turnstileToken, hp_company:messageData.hp_company || '' }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.success) return { success:false, error:result.error || 'We could not send your message right now.' };
    return { success:true };
  } catch { return { success:false, error:'We could not send your message right now.' }; }
}

/**
 * Fetch contact messages for admin inbox
 */
export async function fetchContactMessagesAdmin(): Promise<{
  data: ContactMessage[];
  error?: string;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], error: 'Supabase is not configured.' };
  }

  try {
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return { data: [], error: error.message };

    const mapped: ContactMessage[] = (data || []).map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      subject: row.subject || 'Inquiry',
      message: row.message,
      status: row.status as any,
      createdAt: row.created_at,
    }));

    return { data: mapped };
  } catch (err: any) {
    return { data: [], error: err.message || 'Failed to fetch contact messages.' };
  }
}

/**
 * Update message status (e.g. mark read or archived)
 */
export async function updateContactMessageStatus(
  id: string,
  status: 'new' | 'read' | 'archived'
): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { success: false, error: 'Supabase is not configured.' };
  }

  try {
    const { error } = await supabase
      .from('contact_messages')
      .update({ status })
      .eq('id', id);

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update message status.' };
  }
}

export interface SiteAnalyticsDailyRow {
  date: string;
  visitors: number;
  page_views: number;
  product_views: number;
  amazon_clicks: number;
}

export interface SiteAnalyticsMonthlyRow {
  month: string;
  visitors: number;
  page_views: number;
  product_views: number;
  amazon_clicks: number;
}

export interface SiteAnalyticsProductRow {
  product_id: string | null;
  slug: string;
  title: string;
  views: number;
  clicks: number;
}

export interface SiteAnalyticsSummary {
  totals: {
    visitors: number;
    page_views: number;
    product_views: number;
    amazon_clicks: number;
  };
  daily: SiteAnalyticsDailyRow[];
  monthly: SiteAnalyticsMonthlyRow[];
  top_products: SiteAnalyticsProductRow[];
}

export async function fetchSiteAnalyticsSummary(
  from: string,
  to: string,
): Promise<{ data: SiteAnalyticsSummary | null; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: 'Analytics service is not configured.' };
  }
  try {
    const { data, error } = await supabase.rpc('get_site_analytics_summary', {
      p_from: from,
      p_to: to,
    });
    if (error) return { data: null, error: error.message };
    return { data: (data as unknown as SiteAnalyticsSummary) || null };
  } catch (err: any) {
    return { data: null, error: err.message || 'Could not load analytics.' };
  }
}
