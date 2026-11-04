# OUTFIT FEVER — Cloudflare Pages Deployment Guide

This guide deploys the Vite frontend as a static Single Page Application.
The Supabase project remains the backend for authentication, products,
collections, contact messages and product-image storage.

## 1. Prerequisites

- A Cloudflare account.
- The OUTFIT FEVER source repository pushed to a private GitHub repository.
- A Supabase project with the schema and both new migrations applied.
- The domain owner has access to the registrar account for outfitfever.store.

## 2. Connect the repository

1. Open Cloudflare Dashboard → Workers & Pages.
2. Create an application and choose Pages → Connect to Git.
3. Select the private OUTFIT FEVER repository.
4. Choose the production branch (normally main).

## 3. Build settings

| Setting | Value |
| :--- | :--- |
| Framework preset | Vite |
| Build command | npm run build |
| Build output directory | dist |
| Root directory | / |
| Production branch | main |
| NODE_VERSION | 22 |

The project requires Node.js 20.19.0 or later. Node 22 is recommended.

## 4. Environment variables

Set these in both Production and Preview environments:

| Variable | Value |
| :--- | :--- |
| VITE_SUPABASE_URL | The Supabase project URL |
| VITE_SUPABASE_PUBLISHABLE_KEY | The Supabase publishable/anon key |

Never put a Supabase service_role key, database password, or other server secret
into a VITE_ variable or the browser bundle. The frontend uses the public key;
database Row Level Security and admin membership policies protect data access.

## 5. SPA routes and private admin

The repository includes public/_redirects:

    /* /index.html 200

This lets direct visits and browser refreshes work on routes such as /men,
/women, /collections, /p/example-look and /admin/login.

The public navigation does not display the admin route. The private entry point
is /admin/login. Admin access is still enforced by Supabase Auth plus membership
in public.admin_users; hiding a link is not an access-control mechanism.
Admin routes also receive noindex/nofollow metadata.

## 6. Security headers and caching

The repository includes public/_headers. After building, verify that both
dist/_headers and dist/_redirects exist.

The headers set X-Frame-Options: DENY, X-Content-Type-Options: nosniff,
Referrer-Policy, a restrictive Permissions-Policy, Cross-Origin-Opener-Policy,
and immutable caching for fingerprinted /assets/* files.

## 7. Custom domain and HTTPS

1. The friend/site owner should purchase and own outfitfever.store through
   their own registrar account.
2. In the Cloudflare Pages project, open Custom domains → Set up a custom domain.
3. Add outfitfever.store. Add www.outfitfever.store as a redirect/secondary
   hostname only after deciding which hostname will be canonical.
4. Follow the DNS instructions shown by Cloudflare. Do not guess or manually
   replace DNS records.
5. Wait for Cloudflare to validate DNS and provision HTTPS, then test both
   the root domain and www hostname if configured.

Domain purchase, renewal and any registrar charges are separate from
Cloudflare Pages hosting.

## 8. Final deployment smoke test

- Homepage, Men, Women, Collections, About, Contact and legal pages load.
- Refresh and direct navigation work on a product detail page and /admin/login.
- The admin login is blocked for anyone who is not in public.admin_users.
- Public visitors can only read published products and active collections.
- Product images load from the public product-images bucket.
- Contact form inserts a message; only admins can read the inbox.
- All enabled affiliate links open the correct approved regional Amazon page.
- The footer disclosure and (paid link) labels are visible.
- HTTPS is valid and no setup/debug banners appear on public pages.

Do not consider the site launched until the Supabase checks, domain checks,
owner-provided affiliate links and final browser smoke test are complete.
## 10. Social profile links and campaign tracking

The website footer links to the owner's social profiles:

- Instagram: https://www.instagram.com/mod_fashionista/
- Pinterest: https://pin.it/5cnLqpPht

After the custom domain is live, add the website URL to both social profile bios. Use campaign-tagged versions to distinguish traffic sources:

- Instagram bio: https://outfitfever.store/?utm_source=instagram&utm_medium=social&utm_campaign=profile
- Pinterest bio: https://outfitfever.store/?utm_source=pinterest&utm_medium=social&utm_campaign=profile

The website's social footer links open the social profiles; the profile bio links bring visitors back to the website. Analytics has not yet been connected, so campaign tags will only become measurable after a privacy-reviewed analytics tool is configured by the owner.
