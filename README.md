# RAMADAN COLLECTION — website

Bilingual (Arabic default / English) seasonal shop. Customers browse the catalog, fill a bag, and send the order as a
pre-filled **WhatsApp** message to **+20 109 419 4926**. No backend, no accounts, no payment data.

Stack: React 18 · TypeScript · Vite · React Router (data router) · hand-written CSS design system · self-hosted fonts
(Playfair Display, Montserrat, Cairo). No analytics, no third-party scripts, no cookies.

## Run it

```bash
npm install
npm run dev                     # local development
VITE_SITE_URL=https://your-domain.com npm run build   # typecheck + build + prerender all pages → dist/
npm run preview                 # (note: use a static server that serves folder index.html files; see below)
```

`VITE_SITE_URL` **must be set for the real build.** It feeds canonical URLs, hreflang, Open Graph, the sitemap and
`llms.txt`. Without it the build uses `https://ramadan-collection.example` and prints a warning.

## Deploy

`dist/` is plain static files (60 prerendered HTML pages, so crawlers and slow phones get full content, then React hydrates).
Works on Netlify, Cloudflare Pages, Vercel, GitHub Pages, or any static host / nginx.

* Unknown URLs are served `404.html` (custom 404 page). Netlify / Cloudflare Pages / GitHub Pages do this automatically; on nginx add `error_page 404 /404.html;`.
* `dist/_headers` holds the security headers (CSP, HSTS, nosniff, frame-ancestors none, Permissions-Policy, caching). Netlify and Cloudflare Pages read it; on other hosts copy the values into the host's config.
* Serve over HTTPS.

## Things the owner edits (no code, no rebuild)

| What | File | Notes |
|---|---|---|
| Order-closing announcement | `public/config/announcement.json` | `visible`, Arabic/English text, `closesAt` (ISO date-time with offset, Cairo winter `+02:00`, or `null`). The bar hides itself once the time passes; the live countdown only appears when `closesAt` is set. |
| Promotions block on the home page | `public/config/promotions.json` | Titles/text per language and `visible`. "Special offers" is hidden because no offer was announced. "New arrivals" fills itself from products flagged `isNew`. |

After deploying, edit these two files directly on the host (or re-upload them) — they are fetched at runtime.

## Products

All products live in `src/data/products.ts` (see **PRODUCT_DATA.md**). Photos: put originals in `assets-src/` and run
`npm run images` (needs Python + Pillow) to create the WebP sizes and `src/data/images.generated.json`.
A product whose price is not confirmed is set to `price: null` (shows "contact for price" + a WhatsApp inquiry, never enters the bag). Newer photos go in a folder under `assets-src/` with descriptive names (see PRODUCT_DATA.md).
A product's availability can be `available`, `limited`, or `soldout`; only change it when the owner confirms.

## Customer journey

Home / Shop → product (variation if the photo shows options) → **Add to bag** → bag drawer → **Checkout** (name optional,
full payment / deposit, notes) → **Send order on WhatsApp**. The site then explains that the message must be *sent* in WhatsApp and that
nothing is confirmed until the shop replies. The message is Arabic on the Arabic site and English (with Arabic product names) on the English site, and can be previewed and copied.
The bag is stored in the browser (`localStorage`) and is **not** a reservation.

## Features checklist

Arabic RTL + English LTR (`/` and `/en/...`), search (Arabic normalisation + English), category / price / availability / new filters
and sorting (state kept in the URL), quick view, product gallery, variation picker, quantity selector, bag drawer, WhatsApp checkout,
custom product request form, announcement bar, FAQ, dark/light theme, scroll progress, scroll-to-top, floating WhatsApp button,
copy product info, print styles, custom 404, reduced-motion support, keyboard-accessible dialogs/listboxes, JSON-LD (Organization, WebSite,
Product + Offer, BreadcrumbList, FAQPage), sitemap with hreflang, robots.txt, llms.txt, favicons, web manifest, social image.

## Needs the owner's confirmation (nothing was invented)

* Logo: no approved artwork was supplied; `src/components/Logo.tsx` and `public/favicon.svg` are a provisional crescent + lantern mark.
* Refund / return policy, delivery areas and fees, exact deposit rules, cancellation terms, business legal details — pages are marked "Needs business confirmation".
* Social media accounts, e-mail, address, opening hours — not published anywhere on the site.
* "Ramadan Gifts" has no products yet, so the category is hidden until one is assigned to it.
* One photo (`WA0055`, a star-and-crescent light string with an adapter) had its price message deleted in the chat, so it is **not** listed.
* Second batch: tumbler brand/authenticity (photo shows "SMEG") and any heat-retention claim; which crescent-décor finishes are really sold; dimensions of the wavy-oval trays (rc-025); whether the socks' "الواحد" price is per pair.
* The domain (`VITE_SITE_URL`).
