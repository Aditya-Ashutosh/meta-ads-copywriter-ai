# Meta Ads Copywriter AI

A complete SaaS MVP that generates high-converting Meta (Facebook & Instagram) ad copy from a product image and description using AI. Built with Next.js 14, Supabase, Stripe, and OpenAI.

## ✨ Features

- Email/password + Google sign-in (Supabase Auth)
- Upload a product image + description, pick a tone → generate:
  - 4 Primary Text variations
  - 10 Headlines
  - 6 Descriptions
  - 4 CTA suggestions
- One-click copy buttons for every result (and "Copy All")
- Dashboard with full generation history
- Stripe subscription billing — $29/month with a 7-day free trial
- Row-level security on all user data (Supabase RLS)

## 🧱 Tech Stack

| Layer | Tool |
|---|---|
| Framework | Next.js 14 (App Router) |
| Auth & DB | Supabase (Postgres + Auth + Storage) |
| Styling | Tailwind CSS + shadcn/ui |
| AI | OpenAI (gpt-4o / gpt-4o-mini) — swappable |
| Payments | Stripe Checkout + Webhooks |
| Hosting | Vercel |

---

## 🚀 Setup Guide (Step by Step)

### 1. Clone & install

```bash
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → New Project (free tier is fine).
2. In **Project Settings → API**, copy your `Project URL`, `anon public` key, and `service_role` key.
3. In the **SQL Editor**, paste and run the contents of `supabase/schema.sql`. This creates:
   - `profiles` table (auto-created on signup, includes 7-day trial)
   - `generations` table (ad copy history, RLS-protected)
   - `product-images` storage bucket
4. Enable Google login: **Authentication → Providers → Google** → add your Google OAuth Client ID/Secret (from [Google Cloud Console](https://console.cloud.google.com/apis/credentials)). Set the redirect URL shown by Supabase as an Authorized redirect URI in Google Cloud.
5. Under **Authentication → URL Configuration**, set your Site URL (e.g. `https://yourapp.vercel.app`) and add `http://localhost:3000/auth/callback` for local dev.

### 3. Get an OpenAI API key

1. Go to [platform.openai.com](https://platform.openai.com/api-keys) → create a key.
2. Add billing — generation uses `gpt-4o-mini` (text only) or `gpt-4o` (when an image is uploaded).
3. To use **Claude** or **Grok** instead, edit `app/api/generate/route.ts` and swap the OpenAI SDK call for the Anthropic SDK or xAI's OpenAI-compatible endpoint — the prompt and JSON schema stay the same.

### 4. Set up Stripe

1. Create a [Stripe](https://dashboard.stripe.com) account.
2. **Product catalog** → create a Product ("Meta Ads Copywriter AI Pro") with a **recurring $29/month price**. Copy the `price_xxx` ID.
3. **Developers → API keys** → copy your secret key.
4. **Developers → Webhooks** → add endpoint `https://yourapp.vercel.app/api/stripe/webhook`, select events:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
   Copy the signing secret (`whsec_...`).

### 5. Configure environment variables

Copy `.env.example` to `.env.local` and fill in every value:

```bash
cp .env.example .env.local
```

### 6. Run locally

```bash
npm run dev
```

Visit `http://localhost:3000`.

---

## ☁️ Deploying to Vercel

1. Push this repo to GitHub.
2. Go to [vercel.com](https://vercel.com) → New Project → import the repo.
3. Add all the same environment variables from `.env.local` in **Project Settings → Environment Variables**.
4. Set `NEXT_PUBLIC_SITE_URL` to your production domain.
5. Deploy. Update your Supabase Auth Site URL and Stripe webhook endpoint to the live domain.

---

## 🗂 Project Structure

```
app/
  page.tsx                 → Landing + generator form
  login/, signup/           → Auth pages
  auth/callback/route.ts    → OAuth/email confirmation handler
  dashboard/page.tsx        → Generation history + subscription status
  results/[id]/page.tsx     → Single generation results with copy buttons
  api/generate/route.ts     → Core AI generation endpoint
  api/stripe/checkout/      → Creates Stripe Checkout session
  api/stripe/webhook/       → Syncs subscription status to Supabase
components/                 → Reusable UI (shadcn-style primitives + app components)
lib/supabase/               → Browser/server/admin Supabase clients
lib/stripe.ts                → Stripe server client
supabase/schema.sql          → Full DB schema, RLS policies, storage bucket
```

## 🔐 How access control works

- Every new signup gets `subscription_status = 'trialing'` and `trial_ends_at = now() + 7 days` automatically (DB trigger).
- The `/api/generate` route checks the user's profile before calling the AI — blocks generation with a `402` once the trial expires and no active Stripe subscription exists.
- Stripe webhooks keep `subscription_status` and `trial_ends_at` in sync going forward.

## 💸 Reselling / Handover Notes

- All secrets live in environment variables — nothing is hardcoded.
- Swap the AI provider, price, or branding (logo/colors in `app/globals.css` and `tailwind.config.ts`) in minutes.
- To change the price, update the Stripe Product price and `STRIPE_PRICE_ID` env var — no code changes needed.
- Database is fully relational and portable (standard Postgres via Supabase) — easy to export/migrate.

## 🧩 Suggested Next Enhancements (optional upsells for a buyer)

- A/B test scoring of generated headlines
- Multi-language ad copy generation
- Team/workspace accounts
- Export to CSV / direct Meta Ads Manager API push
