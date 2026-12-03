# OUTFIT FEVER — Curated Fashion Discovery & Amazon Affiliate Storefront

**Live:** https://outfit-fever.pages.dev
**Type:** Freelance project — built for a friend's fashion business

## What this is

A curated fashion discovery storefront. Visitors browse editorial outfits and buy directly on Amazon in their country (India, USA, UK, Canada). No cart or checkout on this site — all purchases happen on Amazon.

## Tech stack

- React 19 + TypeScript + Vite
- Tailwind CSS 4
- Supabase (Postgres, Auth, Row Level Security)
- Cloudflare Pages (hosting)
- Node.js 20+

## What I built

- Editorial storefront with multi-country marketplace routing
- Admin dashboard (`/admin`) with Supabase Auth and no public sign-up
- Affiliate link validation with `(paid link)` labelling and `sponsored nofollow` links
- Prerendered pages for SEO and Pinterest
- Supabase setup and Cloudflare deployment docs

## Run it locally

```bash
npm install
cp .env.example .env.local
# add your Supabase URL and key in .env.local
npm run dev
```

---

**OUTFIT FEVER** is a luxury digital fashion discovery platform and Amazon Associates affiliate storefront. It is engineered with an editorial lookbook aesthetic, distinct multi-regional marketplace routing (India, USA, UK, Canada), and a protected administrator dashboard.

---

## 1. Brand & Design System

- **Palette:** Warm Cream (`#F6F1E8`), Charcoal (`#171717`), Pure White (`#FFFFFF`), Energetic Orange (`#F36A2E`).
- **Typography:** Bodoni Moda (Editorial Headlines) paired with DM Sans (Modern Sans-Serif Body).
- **Visuals:** Pure bespoke vector blueprint placeholders (`EditorialPlaceholder`) ensuring compliance without unlicensed stock imagery or watermarked brand photography.

---

## 2. Amazon Affiliate Compliance & Architecture

- **No Cart / Checkout:** All transactions occur directly on Amazon marketplaces (`amazon.in`, `amazon.com`, `amazon.co.uk`, `amazon.ca`). No payments, shipping, or customer personal data are collected on-site.
- **Mandatory Link Labeling:** Every shoppable affiliate CTA is explicitly tagged with `(paid link)` immediately beside the button.
- **Rel Attributes:** Every outgoing link enforces `rel="sponsored nofollow noopener noreferrer"`.
- **Hostname-Safe URL Validation:** URLs are strictly validated using parsed hostnames:
  - India: `amazon.in`, `www.amazon.in`, `amzn.in`
  - USA: `amazon.com`, `www.amazon.com`, `amzn.to`
  - UK: `amazon.co.uk`, `www.amazon.co.uk`, `amzn.to`
  - Canada: `amazon.ca`, `www.amazon.ca`, `amzn.to`
- **Transparent Stock Awareness:** If a component does not have a link for the visitor's selected country, the website clearly communicates that the piece is unavailable for that country rather than redirecting to a different marketplace.

---

## 3. How the Owner Creates the First Administrator Securely via Supabase

OUTFIT FEVER is architected with a private administrator portal (`/admin`) and deliberately contains **no public registration or sign-up page**.

To connect your own Supabase project:

### Step 1: Create a Supabase Project
1. Log in to [Supabase](https://supabase.com) and create a new project (e.g. `outfit-fever-production`).
2. Note your database region (choose the region closest to your primary audience).

### Step 2: Configure Environment Variables
In your deployment environment or `.env.local`, set:
```bash
VITE_SUPABASE_URL="https://your-project-id.supabase.co"
VITE_SUPABASE_ANON_KEY="your-supabase-anon-key"
```

### Step 3: Disable Public User Sign-Ups in Supabase
To ensure only you can access the admin area:
1. Navigate to **Authentication** &rarr; **Configuration** &rarr; **Sign In / Up** in your Supabase Dashboard.
2. Turn **OFF** the toggle for **"Enable email signups"** (Allow users to sign up via email).
3. This guarantees that visitors can never create admin accounts.

### Step 4: Create Your First Administrator User
1. In the Supabase Dashboard, go to **Authentication** &rarr; **Users**.
2. Click **Add User** &rarr; select **"Create user"**.
3. Enter your administrative email (e.g. `admin@outfitfever.com`) and a strong password.
4. Check **"Auto Confirm User?"** to mark the email as verified immediately.
5. Click **Create user** and copy the generated User UID.
6. In Supabase **SQL Editor**, grant admin permissions:
   ```sql
   INSERT INTO public.admin_users (user_id, email, role)
   VALUES ('YOUR_USER_UID', 'admin@outfitfever.com', 'superadmin');
   ```

### Step 5: Log in to OUTFIT FEVER
1. Visit `https://your-domain/admin/login`.
2. Enter the administrator credentials you created in Supabase.
3. You now have full access to manage curated outfits, collections, image uploads, and contact inquiries.

See [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md) for full instructions and [`CLOUDFLARE_DEPLOYMENT.md`](./CLOUDFLARE_DEPLOYMENT.md) for production hosting.

---

## 4. Admin Reminders for Tagged Affiliate Links

The URL validator built into the admin dashboard verifies that the link points to a valid Amazon marketplace domain. **It cannot verify your specific Associates tracking tag or active account approval status.** 

Always use your tagged affiliate URLs generated through your approved Amazon Associates **SiteStripe** toolbar.

