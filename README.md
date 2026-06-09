# Mo2Production — Photo & Print E-Commerce

A modern UK photo & print e-commerce MVP — photo prints, canvas, business printing, document printing and **AI-checked passport photos** — with live pricing, Stripe checkout and an admin back office.

🔗 **Live demo:** https://printshop-lime.vercel.app

![Mo2Production homepage](docs/screenshot-home.png)

## Features

- **Five product configurators** — photo editor (upload → crop), size matrix (mixed sizes, bulk pricing), configurable attributes, AI passport check, and document quote with instant auto-pricing
- **AI passport compliance** — verifies head size, background & biometrics before you pay
- **Cart & Stripe checkout** (test mode) with working discount codes
- **Accounts** — sign in / register, magic link, order history, wishlist
- **Admin dashboard** (auth-gated) — orders, status flips, document quote queue, print-file downloads
- **Search, store finder, product reviews, newsletter**
- **UK-ready** — GDPR cookie consent, VAT/legal pages, Klarna/Clearpay messaging
- Full-bleed hero carousel, scroll-reveal animations, mobile-first

![Product configurator with live pricing](docs/screenshot-product.png)
![AI passport compliance tool](docs/screenshot-passport.png)

## Tech stack

- **Next.js** (App Router) + **TypeScript** (strict)
- **Tailwind CSS** + custom design system (Max Spielmann–style navy & coral)
- **Supabase** — Postgres, Auth, Storage, RLS
- **Stripe** — Checkout + webhooks
- **sharp** — server-side print-file pipeline
- **Anthropic Claude** — order-helper chat
- Hosted on **Vercel**

## Getting started

```bash
npm install
# create .env.local with your Supabase + Stripe keys (see table below)
npm run dev
```

Apply `schema.sql` then `seed.sql` to your Supabase project, and create the
`uploads` (private) and `thumbs` (public) storage buckets.

## Environment variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side DB access |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` / `STRIPE_SECRET_KEY` | Stripe |
| `STRIPE_WEBHOOK_SECRET` | Verifies Stripe webhooks (required in production) |
| `ANTHROPIC_API_KEY` | Order-helper chat (optional) |
| `NEXT_PUBLIC_APP_URL` | Public site URL |

---

_Demo MVP. Test card: `4242 4242 4242 4242`, any future expiry & CVC._
