import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAmazonUrl, getComponentMarketplaceLink, AFFILIATE_LINK_REL } from './amazon';

test('validateAmazonUrl accepts valid Amazon regional domains', () => {
  const inRes = validateAmazonUrl('https://www.amazon.in/dp/B08N5WRWNW', 'IN');
  assert.equal(inRes.isValid, true);
  assert.equal(inRes.matchedMarketplace, 'IN');

  const usRes = validateAmazonUrl('https://amazon.com/dp/B08N5WRWNW', 'US');
  assert.equal(usRes.isValid, true);
  assert.equal(usRes.matchedMarketplace, 'US');

  const ukRes = validateAmazonUrl('https://www.amazon.co.uk/dp/B08N5WRWNW', 'GB');
  assert.equal(ukRes.isValid, true);
  assert.equal(ukRes.matchedMarketplace, 'GB');

  const caRes = validateAmazonUrl('https://amazon.ca/dp/B08N5WRWNW', 'CA');
  assert.equal(caRes.isValid, true);
  assert.equal(caRes.matchedMarketplace, 'CA');
});

test('validateAmazonUrl accepts amzn.to and amzn.in shortlinks', () => {
  const shortTo = validateAmazonUrl('https://amzn.to/3xyz789');
  assert.equal(shortTo.isValid, true);

  const shortIn = validateAmazonUrl('https://amzn.in/d/abc1234');
  assert.equal(shortIn.isValid, true);
  assert.equal(shortIn.matchedMarketplace, 'IN');
});

test('validateAmazonUrl rejects malicious lookalike and suffix subdomains', () => {
  // Attacker-controlled suffix domain
  const sub1 = validateAmazonUrl('https://amazon.com.attacker.com/product');
  assert.equal(sub1.isValid, false);

  const sub2 = validateAmazonUrl('https://amazon.in.phishing-site.xyz/dp/123');
  assert.equal(sub2.isValid, false);

  // Fake prefix or typo domain
  const typo1 = validateAmazonUrl('https://fake-amazon.com/item');
  assert.equal(typo1.isValid, false);

  const typo2 = validateAmazonUrl('https://amazon-shop.in/item');
  assert.equal(typo2.isValid, false);

  // Unregistered / untrusted subdomains on amazon
  const fakeSub = validateAmazonUrl('https://attacker.amazon.com/login');
  assert.equal(fakeSub.isValid, false);
});

test('validateAmazonUrl rejects dangerous protocols and malformed inputs', () => {
  assert.equal(validateAmazonUrl('javascript:alert(1)').isValid, false);
  assert.equal(validateAmazonUrl('data:text/html,<script>alert(1)</script>').isValid, false);
  assert.equal(validateAmazonUrl('ftp://amazon.com/file').isValid, false);
  assert.equal(validateAmazonUrl('http://amazon.com/dp/12345').isValid, false);
  assert.equal(validateAmazonUrl('https://user:pass@amazon.com/dp/12345').isValid, false);
  assert.equal(validateAmazonUrl('https://amazon.com:8080/dp/12345').isValid, false);
  assert.equal(validateAmazonUrl('').isValid, false);
  assert.equal(validateAmazonUrl('   ').isValid, false);
  assert.equal(validateAmazonUrl(null as any).isValid, false);
  assert.equal(validateAmazonUrl(undefined as any).isValid, false);
  assert.equal(validateAmazonUrl('not-a-valid-url').isValid, false);
});

test('validateAmazonUrl catches marketplace mismatch when specified', () => {
  const mismatch1 = validateAmazonUrl('https://www.amazon.com/dp/B08N5WRWNW', 'IN');
  assert.equal(mismatch1.isValid, false);
  assert.match(mismatch1.error || '', /Domain matches US marketplace/);

  const mismatch2 = validateAmazonUrl('https://amazon.co.uk/dp/B08N5WRWNW', 'CA');
  assert.equal(mismatch2.isValid, false);
  assert.match(mismatch2.error || '', /Domain matches GB marketplace/);
});

test('getComponentMarketplaceLink uses clearly labelled US fallback for UK and Canada only', () => {
  const urls = {
    US: 'https://amazon.com/dp/12345',
    GB: 'https://amazon.co.uk/dp/12345',
  };

  const resIN = getComponentMarketplaceLink(urls, 'IN');
  assert.equal(resIN.isAvailable, false);
  assert.equal(resIN.url, null);

  const resCA = getComponentMarketplaceLink(urls, 'CA');
  assert.equal(resCA.isAvailable, true);
  assert.equal(resCA.url, 'https://amazon.com/dp/12345');
  assert.equal(resCA.linkMarketplace, 'US');
  assert.equal(resCA.isFallback, true);

  const resGB = getComponentMarketplaceLink(urls, 'GB');
  assert.equal(resGB.isAvailable, true);
  assert.equal(resGB.url, 'https://amazon.com/dp/12345');
  assert.equal(resGB.linkMarketplace, 'US');
  assert.equal(resGB.isFallback, true);

  const resUS = getComponentMarketplaceLink(urls, 'US');
  assert.equal(resUS.isAvailable, true);
  assert.equal(resUS.url, 'https://amazon.com/dp/12345');
  assert.equal(resUS.linkMarketplace, 'US');
  assert.equal(resUS.isFallback, false);
});

test('AFFILIATE_LINK_REL enforces sponsored nofollow', () => {
  assert.equal(AFFILIATE_LINK_REL.includes('sponsored'), true);
  assert.equal(AFFILIATE_LINK_REL.includes('nofollow'), true);
  assert.equal(AFFILIATE_LINK_REL.includes('noopener'), true);
  assert.equal(AFFILIATE_LINK_REL.includes('noreferrer'), true);
});
