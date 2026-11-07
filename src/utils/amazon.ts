import { Marketplace } from '../types';

export const VALID_AMAZON_HOSTS = new Set([
  'amazon.in',
  'www.amazon.in',
  'amazon.com',
  'www.amazon.com',
  'amazon.co.uk',
  'www.amazon.co.uk',
  'amazon.ca',
  'www.amazon.ca',
  'amzn.to',
  'amzn.in',
  'link.amazon',
]);

export interface AmazonValidationResult {
  isValid: boolean;
  hostname?: string;
  matchedMarketplace?: Marketplace;
  error?: string;
}

/**
 * Validates whether a given URL is a valid Amazon marketplace or short-link URL
 * using strict URL hostname parsing.
 */
export function validateAmazonUrl(inputUrl: string, expectedMarketplace?: Marketplace): AmazonValidationResult {
  if (!inputUrl || typeof inputUrl !== 'string') {
    return { isValid: false, error: 'URL is required.' };
  }

  const trimmed = inputUrl.trim();
  if (!trimmed) {
    return { isValid: false, error: 'URL cannot be empty.' };
  }

  let parsed: URL;
  try {
    // Ensure URL has protocol for parser
    const urlToParse = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    parsed = new URL(urlToParse);
  } catch {
    return { isValid: false, error: 'Invalid URL format.' };
  }

  // Affiliate destinations must use HTTPS and must not embed credentials or custom ports.
  if (parsed.protocol !== 'https:') {
    return { isValid: false, error: 'Amazon affiliate URLs must use HTTPS.' };
  }
  if (parsed.username || parsed.password || parsed.port) {
    return { isValid: false, error: 'URL credentials and custom ports are not allowed.' };
  }

  const hostname = parsed.hostname.toLowerCase();

  if (!VALID_AMAZON_HOSTS.has(hostname)) {
    return {
      isValid: false,
      hostname,
      error: `Invalid domain: "${hostname}". Allowed domains: amazon.in, amazon.com, amazon.co.uk, amazon.ca, amzn.to, amzn.in, link.amazon.`,
    };
  }

  // Detect which marketplace this domain corresponds to
  let matchedMarketplace: Marketplace | undefined;
  if (hostname.endsWith('amazon.in') || hostname === 'amzn.in' || hostname === 'link.amazon') {
    matchedMarketplace = 'IN';
  } else if (hostname.endsWith('amazon.com')) {
    matchedMarketplace = 'US';
  } else if (hostname.endsWith('amazon.co.uk')) {
    matchedMarketplace = 'GB';
  } else if (hostname.endsWith('amazon.ca')) {
    matchedMarketplace = 'CA';
  }

  // Generic amzn.to links hide their destination, so they cannot be safely assigned
  // to a specific regional field. Amazon's link.amazon short links are accepted in the
  // India field when generated from the Indian Associates account; the destination
  // should still be checked to confirm it opens the intended Amazon.in product.
  if ((hostname === 'amzn.to' && expectedMarketplace && expectedMarketplace !== 'US') || (hostname === 'link.amazon' && expectedMarketplace && expectedMarketplace !== 'IN')) {
    return {
      isValid: false,
      hostname,
      error: 'Short links cannot be verified for this marketplace. Paste a link generated from the matching marketplace Associates account.',
    };
  }

  if (expectedMarketplace && matchedMarketplace && matchedMarketplace !== expectedMarketplace) {
    return {
      isValid: false,
      hostname,
      matchedMarketplace,
      error: `Domain matches ${matchedMarketplace} marketplace, but is placed in ${expectedMarketplace} field.`,
    };
  }

  return {
    isValid: true,
    hostname,
    matchedMarketplace,
  };
}

/**
 * Standard security & compliance attributes for Amazon affiliate links
 */
export const AFFILIATE_LINK_REL = 'sponsored nofollow noopener noreferrer';
export const AFFILIATE_LINK_TARGET = '_blank';

/**
 * Returns only the affiliate URL entered for the visitor's selected marketplace.
 * Each regional URL must be created from the matching Amazon Associates account.
 * Never silently send a UK or Canada visitor to the US store.
 */
export function getComponentMarketplaceLink(
  urls: Partial<Record<Marketplace, string>>,
  marketplace: Marketplace
): { url: string | null; isAvailable: boolean; linkMarketplace: Marketplace; isFallback: boolean } {
  const rawUrl = urls?.[marketplace]?.trim();
  if (!rawUrl) {
    return { url: null, isAvailable: false, linkMarketplace: marketplace, isFallback: false };
  }

  return {
    url: rawUrl,
    isAvailable: true,
    linkMarketplace: marketplace,
    isFallback: false,
  };
}
