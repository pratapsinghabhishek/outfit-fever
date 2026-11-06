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
      error: `Invalid domain: "${hostname}". Allowed domains: amazon.in, amazon.com, amazon.co.uk, amazon.ca, amzn.to, amzn.in.`,
    };
  }

  // Detect which marketplace this domain corresponds to
  let matchedMarketplace: Marketplace | undefined;
  if (hostname.endsWith('amazon.in') || hostname === 'amzn.in') {
    matchedMarketplace = 'IN';
  } else if (hostname.endsWith('amazon.com')) {
    matchedMarketplace = 'US';
  } else if (hostname.endsWith('amazon.co.uk')) {
    matchedMarketplace = 'GB';
  } else if (hostname.endsWith('amazon.ca')) {
    matchedMarketplace = 'CA';
  }

  // If amzn.to was used, it can point to any country (common Amazon global shortlink)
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
 * Resolves the affiliate link for a given component and selected marketplace.
 * UK and Canada may use the US affiliate listing as an explicitly labelled fallback.
 * India never falls back to another marketplace.
 */
export function getComponentMarketplaceLink(
  urls: Partial<Record<Marketplace, string>>,
  marketplace: Marketplace
): { url: string | null; isAvailable: boolean; linkMarketplace: Marketplace; isFallback: boolean } {
  if (!urls) {
    return { url: null, isAvailable: false, linkMarketplace: marketplace, isFallback: false };
  }

  const rawUrl = urls[marketplace]?.trim();
  if (rawUrl && rawUrl.length > 0) {
    return { url: rawUrl, isAvailable: true, linkMarketplace: marketplace, isFallback: false };
  }

  if ((marketplace === 'GB' || marketplace === 'CA') && urls.US?.trim()) {
    return { url: urls.US.trim(), isAvailable: true, linkMarketplace: 'US', isFallback: true };
  }

  return { url: null, isAvailable: false, linkMarketplace: marketplace, isFallback: false };
}
