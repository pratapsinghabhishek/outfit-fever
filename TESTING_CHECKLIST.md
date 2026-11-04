# OUTFIT FEVER — Production review

Review date: 4 November 2026
Working copy: outfit-fever-production-work

## Verified locally

- [x] Original uploaded ZIP and extracted audit copy were left unchanged; fixes are in a separate working folder.
- [x] Clean dependency install from package-lock.json completed with npm ci.
- [x] TypeScript check: npm run lint passed.
- [x] Automated Amazon URL tests: 7/7 passed, including HTTPS-only, credentials, custom-port, lookalike-domain and marketplace-mismatch checks.
- [x] Production frontend build: npm run build passed on Node 24.21.0 / Vite 8.3.5.
- [x] Full npm audit: 0 vulnerabilities reported.
- [x] Public header, mobile navigation, footer and empty states no longer expose the admin portal or owner-only setup CTAs.
- [x] Public Supabase setup/debug messages are removed; the unconfigured storefront uses a neutral visitor empty state.
- [x] Admin access requires a valid Supabase session plus membership in public.admin_users; an ordinary signed-in visitor is not an admin.
- [x] Admin routes receive noindex/nofollow metadata and a private page title.
- [x] Product publishing checks required metadata, cover image and saved HTTPS Amazon URLs.
- [x] Product save and duplicate use the transactional save_product_with_items database RPC.
- [x] New migration hardens is_admin() search_path and restricts the RPC to authenticated callers.
- [x] A malformed dollar-quote delimiter in the consolidated schema was corrected; dollar-quote balance checks pass for the schema and all migrations. The SQL still requires execution in a real Supabase project.
- [x] Product-image uploads accept JPEG, PNG, WebP and AVIF only; server-side bucket limit is 5 MB.
- [x] Collection cards support uploaded cover images and keyboard activation.
- [x] Supplied OUTFIT FEVER brand mark and horizontal logo assets are included; horizontal logo appears in the homepage editorial billboard and the mark is used as favicon.
- [x] Instagram and Pinterest follow links are included in the footer using the links supplied by the owner.
- [x] Open Graph and Twitter social-preview metadata uses the supplied brand banner.
- [x] Desktop homepage and mobile-sized (500 CSS px) headless preview screenshots were inspected; actual physical-device/browser checks remain in the launch checklist.
- [x] Cloudflare Pages SPA fallback and baseline security headers are included in dist/_redirects and dist/_headers.
- [x] Browser bundle does not include a Supabase service-role key; unused server/AI dependencies were removed.

## Still required before public launch

- [ ] Create/connect the owner's Supabase project. For a fresh project, apply supabase/schema.sql. For an existing project, apply 20261104000000_atomic_product_save.sql and 20261104000001_contact_and_storage_hardening.sql in timestamp order, with a backup first.
- [ ] Verify migration execution and run live RLS checks as anonymous, ordinary authenticated and approved administrator users for products, outfit_items, collections, admin_users, contact_messages and Storage.
- [ ] Create the first administrator in Supabase Auth and insert that user's UUID into public.admin_users; test sign-in, sign-out, password reset and denial for non-admin users.
- [ ] Test create, edit, duplicate, publish, unpublish and delete against live Supabase, including rollback if an outfit-component insert fails.
- [ ] Get the friend's real tagged affiliate URLs and confirm Associates approval for each marketplace. Domain allow-list checks do not prove a tag is valid or that the account is approved.
- [ ] Confirm which marketplaces are approved; disable any unsupported market in the storefront before launch.
- [ ] Add real, rights-cleared outfit/product photos and collection artwork through the Admin portal; test uploads and public display.
- [ ] Confirm business email, contact details, social profiles, Privacy Policy and Terms with the site owner. Add server-side anti-spam/rate protection (for example, Cloudflare Turnstile or an equivalent control) before promoting the public contact form widely.
- [ ] Confirm the Instagram and Pinterest links point to the intended public profiles/boards. After the domain is live, add campaign-tagged website links to both social bios:
  - Instagram: https://outfitfever.store/?utm_source=instagram&utm_medium=social&utm_campaign=profile
  - Pinterest: https://outfitfever.store/?utm_source=pinterest&utm_medium=social&utm_campaign=profile
- [ ] Configure privacy-reviewed analytics if the owner wants to measure social traffic; UTM parameters alone do not create analytics reports.
- [ ] Test the public and admin routes in real desktop and mobile browsers, including deep links, keyboard navigation, form errors and empty states.
- [ ] Deploy to Cloudflare Pages, configure Supabase URL and publishable key, then connect outfitfever.store in the owner's registrar/Cloudflare accounts and verify HTTPS.
- [ ] Complete a live launch smoke test with an ordinary visitor session and the owner's administrator account.

## Status

This is a locally buildable release candidate, not a live production launch. Supabase, Amazon approvals/tags, real product catalogue, analytics, Cloudflare deployment and the custom domain are not connected or live-tested yet.
