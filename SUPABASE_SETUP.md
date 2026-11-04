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
