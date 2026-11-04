# OUTFIT FEVER — Supabase Database & Auth Setup Guide

This guide describes how to configure your Supabase backend for **OUTFIT FEVER** from scratch.

---

## 1. Create a Supabase Project

1. Log in to your [Supabase Dashboard](https://supabase.com/dashboard).
2. Click **New Project** and select your organization.
3. Name your project (e.g. `outfit-fever-production`).
4. Generate and safely store a strong database password.
5. Choose the AWS / cloud region closest to your primary target market (e.g. `ap-south-1` for India, `us-east-1` for USA).
6. Click **Create new project** and wait ~2 minutes for provisioning to complete.

---

## 2. Execute the Database Schema & Storage Policies

1. In your Supabase Dashboard left navigation, click **SQL Editor**.
2. Click **New query**.
3. Copy the entire contents of `supabase/schema.sql` from this repository.
4. Paste it into the SQL Editor and click **Run** (or press Cmd/Ctrl + Enter).
5. Verify the execution summary:
   - Tables created: `collections`, `products`, `outfit_items`, `admin_users`, `contact_messages`.
   - Indexes and automated `updated_at` trigger functions installed.
   - Row Level Security (RLS) enabled on all 5 tables with granular policies.
   - Storage bucket `product-images` initialized with public read access and authenticated admin write access.

---

## 3. Disable Public Registration (Strict Private Admin)

OUTFIT FEVER does not have public user accounts. Only authorized store administrators can log in.

1. In Supabase Dashboard, go to **Authentication** &rarr; **Configuration** &rarr; **Sign In / Up**.
2. Under **User Signups**, turn **OFF** the toggle for:
   - **"Enable email signups"** (Allow users to sign up via email).
3. Click **Save** at the bottom of the page.
4. Under **Email Auth**, ensure **"Confirm email"** is enabled or use auto-confirm when adding administrators manually.

---

## 4. Create Your First Administrator User

### Step 4A: Create User in Supabase Auth
1. Go to **Authentication** &rarr; **Users**.
2. Click **Add User** &rarr; select **"Create user"**.
3. Enter your administrator email (e.g., `admin@outfitfever.com`) and a strong, secure password (12+ characters recommended).
4. Check **"Auto Confirm User?"** to immediately verify the account without an email confirmation roundtrip.
5. Click **Create user**.
6. In the user list, copy the newly created user's **UID** (a UUID like `e3b0c442-98fc-1c14-9afb-4c7b8c3d5201`).

### Step 4B: Grant Admin Role in `public.admin_users`
To enforce database-level Row Level Security (RLS) and grant read/write access to unpublished products, collections, and contact messages:

1. Return to the **SQL Editor**.
2. Run the following SQL snippet, replacing the placeholder UID and email with your values:

```sql
INSERT INTO public.admin_users (user_id)
VALUES ('PASTE_USER_UID_HERE')
ON CONFLICT (user_id) DO NOTHING;
```

3. Click **Run**.
4. Verify by checking `SELECT * FROM public.admin_users;`.

---

## 5. Retrieve API Credentials & Configure Environment

1. In Supabase Dashboard, click the **Settings** (gear icon) in the left sidebar &rarr; **API** (or **Data API**).
2. Copy the following two values:
   - **Project URL** (e.g. `https://xyzproject.supabase.co`)
   - **Project API Keys**: Copy the **`anon` / `public`** key (starts with `ey...` or `sb_publishable_...`).
   *(Never use the `service_role` secret in frontend builds!)*

3. In your local development or deployment settings, set:
```bash
VITE_SUPABASE_URL="https://xyzproject.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="your-anon-or-publishable-key"
```

*(Note: `VITE_SUPABASE_ANON_KEY` is also supported as an alias for backwards compatibility).*

---

## 6. Supabase Storage Bucket Verification

The `supabase/schema.sql` script creates a public storage bucket named `product-images`.

To verify:
1. In Supabase Dashboard, go to **Storage**.
2. Confirm the `product-images` bucket exists and has the **Public** badge.
3. If not created automatically:
   - Click **New bucket**.
   - Name: `product-images`.
   - Toggle **Public bucket** to ON.
   - Allowed MIME types: `image/jpeg, image/png, image/webp, image/avif`.
   - Max file size: `5MB`.
   - Click **Save**.

---

## 7. Verifying Administrator Login

1. Start the app or open your deployed site.
2. Navigate to `/admin/login`.
3. Enter the email and password you created in Step 4.
4. You will be authenticated against Supabase Auth, authorized via `public.admin_users`, and redirected to the **OUTFIT FEVER** Admin Dashboard (`/admin`).


## 8. Current OUTFIT FEVER Supabase project

The current project has already been created in the connected organization:

- Project name: `outfit-fever`
- Project ref: `stavjzwkgneprewiyppe`
- Region: Mumbai (`ap-south-1`)
- Plan quoted at creation: Free, $0/month
- Project status at setup: `ACTIVE_HEALTHY`

The initial schema and hardening migrations have already been applied to this project. Do not create a second project or blindly re-run the initial schema.

Applied database migrations:
1. `initial_outfit_fever_schema`
2. `harden_admin_functions_and_rls_performance`
3. `make_product_id_optional_for_rpc`

The local working copy has a `.env.local` file configured with this project's URL and publishable key. It is excluded by `.gitignore` and must never be committed. The publishable key is intended for frontend use; never put a service-role key in the browser.

## 9. Safe migration path for a different project

For a brand-new separate project, apply `supabase/schema.sql` once; it includes the consolidated schema and later hardening definitions.

For an existing database which already has the initial schema, take a backup and then apply the numbered migrations in order:
- `20261104000000_atomic_product_save.sql` (if the product save RPC is not already present)
- `20261104000001_contact_and_storage_hardening.sql`
- `20261104000002_harden_admin_functions_and_rls_performance.sql`
- `20261104000003_make_product_id_optional_for_rpc.sql`

Do not apply both the consolidated schema and its later migrations to the same existing database without reviewing its current state.

## 10. Public registration and first admin

Public self-registration must remain disabled. The first admin must be created manually in Supabase Authentication → Users, then their Auth UUID must be inserted into `public.admin_users` using the SQL in Step 4B.

The first admin user has **not** been created yet. Do not share the admin password or any secret in chat. Use the intended administrator's email address and set their password directly in Supabase.

## 11. Current verification notes

- All five public tables exist with RLS enabled.
- Anonymous RLS test: published products visible; draft products and admin membership rows hidden.
- Anonymous `is_admin()` returns false; anonymous execute permission for the product-write RPC is false.
- A regular authenticated user without an admin membership sees no admin rows, `is_admin()` returns false, and the write RPC rejects the call with `42501 Administrator access required`.
- Contact-message INSERT accepts valid data without returning private inbox rows; invalid short/bad-email data is rejected.
- Security advisor currently reports zero findings.
- Storage bucket is public-read, 5 MB maximum, and restricted to JPEG/PNG/WebP/AVIF. Admin upload/update/delete policies are installed.
- Admin login, real admin CRUD, real image upload, and anti-spam controls still require final setup/testing.


## 12. Contact form anti-spam protection

The contact form has been changed to a fail-closed, server-side flow:

- Public browser roles no longer have an INSERT policy on `contact_messages`.
- The deployed Supabase Edge Function `submit-contact` is the only public submission endpoint.
- The function validates allowed origins, request size, name/email/subject/message fields and a Cloudflare Turnstile token server-side.
- A database-backed limit allows at most 5 accepted submission attempts per IP hash per rolling hour.
- Rate-limit hashes are salted; raw IP addresses are not stored in the rate-limit table.
- The browser cannot read or write `contact_rate_limits`, nor call the rate-limit RPC.
- The function returns HTTP 503 and the contact form remains disabled until Turnstile secrets/site key are configured.

### One-time Cloudflare Turnstile setup still required

1. Create a free Cloudflare account, then open Turnstile in the Cloudflare dashboard and create a Managed widget named `OUTFIT FEVER Contact Form`.
2. Add these hostnames to the widget: `localhost`, `127.0.0.1`, `outfitfever.store`, `www.outfitfever.store`. Add the final `*.pages.dev` preview hostname only if you plan to use it.
3. Copy the **Site Key** into the frontend build environment as `VITE_TURNSTILE_SITE_KEY`. It is public and belongs in Cloudflare Pages' environment variables; for local testing, add it to the ignored local `.env.local`.
4. In Supabase Dashboard → Edge Functions → Secrets, add:
   - `TURNSTILE_SECRET_KEY` = the Turnstile **Secret Key** (server-only; never put it in VITE_ variables).
   - `RATE_LIMIT_SALT` = a newly generated random secret of at least 32 bytes. Do not reuse a password.
5. Save the secrets, then rebuild/redeploy the frontend with `VITE_TURNSTILE_SITE_KEY` set. The Edge Function reads Supabase's server-injected project credentials automatically.
6. Test a valid Turnstile submission, an invalid/expired token, a missing token, an off-domain origin, and more than five submissions in one hour.

Turnstile requires both a browser site key and server-side Siteverify validation; the secret must stay in Supabase Edge Function Secrets. The Edge Function is already deployed, but because the real widget keys are not configured yet, the live endpoint currently fails closed with HTTP 503. No public contact message can be inserted directly into the table.

Cloudflare's Turnstile setup guide: https://developers.cloudflare.com/turnstile/get-started/
Supabase Edge Function secrets guide: https://supabase.com/docs/guides/functions/secrets

## 13. Amazon Associates readiness

The storefront can accept products later from the Admin Dashboard, but commission tracking requires valid Amazon Associates Special Links with the correct account tag. A generic Amazon URL may send visitors to Amazon but does not by itself prove commission tracking.

For Amazon.in, apply using the site owner's own public website and exact eligible social profile URLs. Amazon's current review guidance says the website must be owned by the applicant, publicly available and recently updated; approximately 10 original posts is its rule of thumb. Amazon reviews after at least three qualifying sales within the first 180 days; personal orders do not qualify.

Before enabling commission claims:
- Confirm the account is enrolled/approved for the relevant Amazon marketplace.
- Confirm the tag in each link belongs to that Associates account.
- Add the exact required site statement: `As an Amazon Associate I earn from qualifying purchases.`
- Keep `(paid link)` conspicuous next to each affiliate CTA.
- Do not imply all regional marketplaces are approved unless the owner has active programmes for them.

Amazon.in application review: https://affiliate-program.amazon.in/help/node/topic/G8TW5AE9XL2VX9VM
Amazon.in link requirements: https://affiliate-program.amazon.in/help/operating/linking
Amazon.in disclosure requirements: https://affiliate-program.amazon.in/help/node/topic/GPXFHVYZMTGPUMPE


## 12. Contact form anti-spam protection

The contact form has been changed to a fail-closed, server-side flow:

- Public browser roles no longer have an INSERT policy on `contact_messages`.
- The deployed Supabase Edge Function `submit-contact` is the only public submission endpoint.
- The function validates allowed origins, request size, name/email/subject/message fields and a Cloudflare Turnstile token server-side.
- A database-backed limit allows at most 5 accepted submission attempts per IP hash per rolling hour.
- Rate-limit hashes are salted; raw IP addresses are not stored in the rate-limit table.
- The browser cannot read or write `contact_rate_limits`, nor call the rate-limit RPC.
- The function returns HTTP 503 and the contact form remains disabled until Turnstile secrets/site key are configured.

### One-time Cloudflare Turnstile setup still required

1. Create a Cloudflare account, then open Turnstile in the Cloudflare dashboard and create a Managed widget named `OUTFIT FEVER Contact Form`.
2. Add these hostnames to the widget: `localhost`, `127.0.0.1`, `outfitfever.store`, `www.outfitfever.store`. Add the final `*.pages.dev` preview hostname only if you plan to use it.
3. Copy the **Site Key** into the frontend build environment as `VITE_TURNSTILE_SITE_KEY`. It is public and belongs in Cloudflare Pages environment variables; for local testing, add it to the ignored local `.env.local`.
4. In Supabase Dashboard → Edge Functions → Secrets, add:
   - `TURNSTILE_SECRET_KEY` = the Turnstile **Secret Key** (server-only; never put it in a VITE_ variable).
   - `RATE_LIMIT_SALT` = a newly generated random secret of at least 32 bytes. Do not reuse a password.
5. Save the secrets, then rebuild/redeploy the frontend with `VITE_TURNSTILE_SITE_KEY` set. The Edge Function reads Supabase's server-injected project credentials automatically.
6. Test a valid Turnstile submission, an invalid/expired token, a missing token, an off-domain origin, and more than five submissions in one hour.

Turnstile requires both a browser site key and server-side Siteverify validation; the secret must stay in Supabase Edge Function Secrets. The Edge Function is already deployed, but because the real widget keys are not configured yet, the live endpoint currently fails closed with HTTP 503. No public contact message can be inserted directly into the table.

Cloudflare's Turnstile setup guide: https://developers.cloudflare.com/turnstile/get-started/
Supabase Edge Function secrets guide: https://supabase.com/docs/guides/functions/secrets

## 13. Amazon Associates readiness

The storefront can accept products later from the Admin Dashboard, but commission tracking requires valid Amazon Associates Special Links with the correct account tag. A generic Amazon URL may send visitors to Amazon but does not by itself prove commission tracking.

For Amazon.in, apply using the site owner's own public website and exact eligible social profile URLs. Amazon's current review guidance says the website must be owned by the applicant, publicly available and recently updated; approximately 10 original posts is its rule of thumb. Amazon reviews after at least three qualifying sales within the first 180 days; personal orders do not qualify.

Before enabling commission claims:
- Confirm the account is enrolled/approved for the relevant Amazon marketplace.
- Confirm the tag in each link belongs to that Associates account.
- Add the exact required site statement: `As an Amazon Associate I earn from qualifying purchases.`
- Keep `(paid link)` conspicuous next to each affiliate CTA.
- Do not imply all regional marketplaces are approved unless the owner has active programmes for them.

Amazon.in application review: https://affiliate-program.amazon.in/help/node/topic/G8TW5AE9XL2VX9VM
Amazon.in link requirements: https://affiliate-program.amazon.in/help/operating/linking
Amazon.in disclosure requirements: https://affiliate-program.amazon.in/help/node/topic/GPXFHVYZMTGPUMPE


## 14. Storefront analytics (admin-only)

The storefront now records privacy-minimised first-party events:

- `page_view`: public route opened.
- `product_view`: a published product detail page opened.
- `amazon_click`: visitor clicked a shoppable Amazon CTA, with marketplace code.

Each browser tab session receives a random UUID in `sessionStorage`. The analytics event table stores only that random session UUID, event type, public route, product ID/slug/title snapshot, optional marketplace code and timestamp. It does not store visitor names, emails, raw IP addresses, referrers or purchase details. The Privacy Policy explains this collection.

Architecture and access:
- Public events are submitted to the deployed Supabase Edge Function `track-site-event` (verify_jwt=false, explicit origin allow-list, request schema validation and per-session event cap).
- The Edge Function resolves the product slug against published products and inserts events using server credentials.
- Public/anon roles cannot select or insert analytics rows.
- Only verified admins can call `get_site_analytics_summary`; it returns aggregate counts, daily/monthly trends and top products.
- Website analytics reports approximate browser sessions, not guaranteed unique people. Privacy tools or blocked requests may undercount activity.
- Amazon orders, dispatched items and commission totals are NOT inferred from outbound clicks. These are available in the owner's Amazon Associates Central reporting dashboard. They are not automatically synchronized into OUTFIT FEVER.
- Tracking history starts when the analytics release is deployed. Visits/clicks from before that date cannot be reconstructed.

Current live setup:
- Migration `20261104000006_add_privacy_safe_storefront_analytics.sql` created the RLS-protected event table and admin aggregate RPC.
- Migration `20261104000007_add_monthly_analytics_aggregation.sql` added monthly aggregation.
- Edge Function `track-site-event` is ACTIVE (version 2). Production events are accepted only from `outfitfever.store` and `www.outfitfever.store`; localhost and Cloudflare Pages previews are intentionally acknowledged but not stored.
- Test page-view, product-view and Amazon-click events successfully wrote to Supabase; the test session was deleted afterwards, leaving no test counts in the live dashboard.
- The same simulated admin session successfully read a 30-day report. Anonymous execute/read/insert privileges are denied.

No additional frontend environment secrets are needed for analytics; it uses the existing Supabase publishable key and server-side Edge Function credentials.


## 15. Storefront analytics dashboard

The private Admin Dashboard now has an **Analytics** tab:

- Visitor sessions (anonymous per-tab sessions, not verified unique people)
- Public page views
- Product detail views
- Amazon outbound CTA clicks
- Today, last 7 days, last 30 days, this month, lifetime and custom date filters
- Daily/monthly trends and top products by clicks

The dashboard uses `get_site_analytics_summary` and can only be read by verified admins. Public visitor events are written by the `track-site-event` Edge Function. The function validates allowed origins, event names, session UUID, public route and published product slug, and caps each browser session at 240 events/hour.

New database migrations:
- `20261104000006_add_privacy_safe_storefront_analytics.sql`
- `20261104000007_add_monthly_analytics_aggregation.sql`

The Edge Function is deployed and active as `track-site-event` version 2. It stores events only from the final custom domain (`outfitfever.store` / `www.outfitfever.store`); localhost and Cloudflare Pages preview traffic returns `tracked:false` and does not pollute production counts. No new client secret is required; it uses the existing public Supabase key and server-side Edge Function credentials.

Analytics begins when this release is deployed to the final custom domain. Localhost and Pages preview visits are excluded. No pre-deployment visitor history can be reconstructed. The session identifier is random and stored only in sessionStorage. No name, email, raw IP address or purchase detail is stored. The site's Privacy Policy describes this. Treat sessions as approximate counts; ad blockers or privacy tools may cause undercounting.

The website tracks its own product views and outbound clicks. Actual Amazon-reported clicks, orders, shipped items, conversion and commission remain in Amazon Associates Central. Outbound website clicks must not be presented as Amazon orders or earnings.
