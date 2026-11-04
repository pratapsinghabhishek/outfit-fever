# OUTFIT FEVER — Production review

Review date: 4 November 2026
Working copy: outfit-fever-production-work

## Verified locally

- [x] Original uploaded ZIP and extracted audit copy remain untouched; work stays in a separate folder.
- [x] Clean dependency install from package-lock.json completed with npm ci.
- [x] TypeScript check passed with Supabase-generated database types wired into the client.
- [x] Automated Amazon URL tests: 7/7 passed (HTTPS-only, credentials, custom ports, lookalike domains, marketplace mismatch).
- [x] Production frontend build passed on Node 24.21.0 / Vite 8.3.5.
- [x] Full npm audit reported 0 dependency vulnerabilities.
- [x] Public header, mobile navigation, footer and empty states do not expose admin portal/setup CTAs.
- [x] Public database setup/debug details are not shown to visitors.
- [x] Admin routes require Supabase Auth plus membership in public.admin_users; ordinary signed-in users are not admins.
- [x] Admin routes get noindex/nofollow metadata and private page title.
- [x] Product publish validation checks product details, cover image and HTTPS Amazon destinations.
- [x] Product save and duplicate use transactional save_product_with_items RPC.
- [x] Images are limited to JPEG, PNG, WebP and AVIF, with a 5 MB server-side bucket limit.
- [x] Supplied brand mark/banner, Instagram/Pinterest links and social-preview metadata are included.
- [x] Public views and Admin Dashboard are route-split; main JS bundle measured ~477.5 KB and admin chunk ~47.9 KB.
- [x] Desktop and mobile-sized headless preview screenshots inspected; physical-device tests remain pending.
- [x] Cloudflare Pages SPA fallback and baseline security headers are present in dist/_redirects and dist/_headers.
- [x] No Supabase service-role/secret key is in the browser bundle. Local .env.local is ignored by Git and release packaging.

## Verified in live Supabase

- [x] Project outfit-fever created in Mumbai (ap-south-1), Free plan quote $0/month.
- [x] Initial schema plus database hardening migrations applied successfully.
- [x] Public tables collections, products, outfit_items, admin_users and contact_messages have RLS enabled.
- [x] Both admin accounts exist, are email-confirmed and are members of public.admin_users:
  - pratapsinghabhishek301@gmail.com
  - adarsh110234jha@gmail.com
- [x] Anonymous RLS test: published products visible; drafts and admin membership rows hidden; is_admin() false; anonymous product-write RPC denied.
- [x] Ordinary authenticated non-admin test: is_admin() false and product-write RPC rejected with 42501.
- [x] Real admin product create/publish was tested; Boffi 100% Cotton Oversized T-Shirt appeared on the public storefront.
- [x] Storage bucket is public-read with a 5 MB maximum and JPEG/PNG/WebP/AVIF allow-list; admin write policies exist.
- [x] Contact messages can only be read/managed by admins; no public INSERT policy remains.
- [x] contact_rate_limits has RLS plus an explicit deny policy; anon cannot read/write it or execute consume_contact_rate_limit; service_role can execute the limiter.
- [x] Supabase Edge Function submit-contact is ACTIVE (version 2), deployed with verify_jwt=false because it is a public form endpoint protected in-function by Turnstile and rate limits.
- [x] Dummy public contact request was rejected with HTTP 503 because Turnstile secrets are not configured; fail-closed behaviour confirmed.
- [x] Security advisor currently only warns that leaked-password protection is disabled. Supabase documents this feature as Pro-plan-and-above; it is unavailable on the current Free plan. Use unique, strong admin passwords and enable MFA where practical.
- [x] Performance advisor's unused-index INFO notices are expected on a new database with no traffic.

## Still required before public launch

- [ ] Create the Cloudflare Turnstile widget and add VITE_TURNSTILE_SITE_KEY to frontend build variables.
- [ ] Store TURNSTILE_SECRET_KEY and a unique random RATE_LIMIT_SALT in Supabase Edge Functions Secrets; never send these through chat or put them in Git.
- [ ] Rebuild/deploy frontend after the Site Key is configured; then test successful CAPTCHA submission, expired/invalid tokens, off-origin rejection and the 5/hour limit.
- [ ] Test actual admin sign-in, sign-out and password reset on the production URL. Use unique strong passwords; do not share them.
- [ ] Test admin image upload, edit, duplicate, publish, unpublish and delete against live Supabase, including transaction rollback.
- [ ] Confirm the friend's Amazon.in Associates account status and verify that the tag in each affiliate URL belongs to that account. The existing Boffi URL has a tag parameter, but ownership/approval is not verified.
- [ ] Build a substantive public editorial catalogue before applying: Amazon India says its review looks for original content (rule of thumb: at least 10 posts), a website owned by the applicant and content generally updated within the last 60 days. It reviews after at least 3 qualifying sales within 180 days; personal orders do not count.
- [ ] Confirm Associates approval/tag per marketplace before enabling IN/US/GB/CA earning claims. Add the exact Amazon Associate statement and conspicuous (paid link) disclosure when accepted.
- [ ] Add real, rights-cleared product and collection images through Admin; friend can add products after site launch.
- [ ] Confirm business contact email, privacy/terms wording, and whether the Instagram/Pinterest URLs point to the right public profiles. Pinterest is not on Amazon.in's currently listed accepted social-network sources; the owned website can be submitted instead.
- [ ] Create/push private GitHub repository. Local Git commits exist, but no remote repo is connected yet.
- [ ] Deploy to Cloudflare Pages, set VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY and VITE_TURNSTILE_SITE_KEY, connect outfitfever.store and verify HTTPS.
- [ ] Add campaign-tagged links to Instagram/Pinterest bios after the public domain is live; connect privacy-reviewed analytics if traffic measurement is required.
- [ ] Test production site on real desktop and mobile devices and complete final smoke test.

## Status

The frontend and live Supabase core are buildable/configured, and the core admin-to-storefront publish flow has passed. Contact anti-spam infrastructure is deployed and deliberately fail-closed, but the real Cloudflare widget keys are still missing. This is not yet a public launch: Turnstile secrets, final Amazon programme/tag confirmation, GitHub remote, Cloudflare Pages, custom domain, remaining real-user tests and physical-device checks remain.
