export type Marketplace = 'IN' | 'US' | 'GB' | 'CA';

export interface MarketplaceConfig {
  code: Marketplace;
  name: string;
  shortName: string;
  flag: string;
  currency: string;
  currencyCode: string;
  domain: string;
  fullDomain: string;
}

export const MARKETPLACES: Record<Marketplace, MarketplaceConfig> = {
  IN: {
    code: 'IN',
    name: 'India',
    shortName: 'India',
    flag: '🇮🇳',
    currency: '₹',
    currencyCode: 'INR',
    domain: 'amazon.in',
    fullDomain: 'https://www.amazon.in',
  },
  US: {
    code: 'US',
    name: 'United States',
    shortName: 'USA',
    flag: '🇺🇸',
    currency: '$',
    currencyCode: 'USD',
    domain: 'amazon.com',
    fullDomain: 'https://www.amazon.com',
  },
  GB: {
    code: 'GB',
    name: 'United Kingdom',
    shortName: 'UK',
    flag: 'UK',
    currency: '£',
    currencyCode: 'GBP',
    domain: 'amazon.co.uk',
    fullDomain: 'https://www.amazon.co.uk',
  },
  CA: {
    code: 'CA',
    name: 'Canada',
    shortName: 'Canada',
    flag: '🇨🇦',
    currency: 'CA$',
    currencyCode: 'CAD',
    domain: 'amazon.ca',
    fullDomain: 'https://www.amazon.ca',
  },
};

export type Audience = 'men' | 'women' | 'unisex';
export type CollectionAudience = 'men' | 'women' | 'unisex' | 'all';
export type ProductStatus = 'draft' | 'published';
export type ProductType = 'single_item' | 'outfit' | 'combo';

export interface OutfitComponent {
  id: string;
  productId?: string;
  name: string;
  category: string;
  notes?: string | null;
  imagePath?: string | null;
  imageUrl?: string | null;
  sortOrder: number;
  affiliateUrls: Partial<Record<Marketplace, string>>;
}

export interface ProductOutfit {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  editorialNotes?: string;
  audience: Audience;
  category: string;
  collectionId?: string | null;
  collectionSlug?: string;
  collectionName?: string;
  productType: ProductType;
  coverImagePath?: string | null;
  coverImageUrl?: string | null;
  galleryImagePaths?: string[];
  galleryImageUrls?: string[];
  status: ProductStatus;
  featured: boolean;
  sortOrder: number;
  components: OutfitComponent[];
  createdAt: string;
  updatedAt: string;
}

export interface Collection {
  id: string;
  slug: string;
  name: string;
  description: string;
  audience: CollectionAudience;
  season: string;
  coverImagePath?: string | null;
  coverImageUrl?: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  status: 'new' | 'read' | 'archived';
  createdAt: string;
}
