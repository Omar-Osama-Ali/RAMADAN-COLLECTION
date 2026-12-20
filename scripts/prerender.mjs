// Static prerender: renders every route (Arabic + English) to real HTML so crawlers and slow phones
// get full content immediately; React then hydrates. Also writes sitemap.xml, robots.txt, llms.txt, _headers.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const ssr = await import(pathToFileURL(path.join(root, "dist-ssr/entry-server.js")).href);
// GitHub Pages cannot send response headers, so the content-security policy is also shipped as a <meta> tag
// (production build only: the dev server needs inline scripts). Keep in sync with the _headers file below.
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'";
const template = fs.readFileSync(path.join(dist, "index.html"), "utf8")
  .replace("<head>", `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />\n    <meta name="referrer" content="strict-origin-when-cross-origin" />`);
const SITE = ssr.siteUrl.replace(/\/$/, "");
if (SITE.includes("ramadan-collection.example")) console.warn("\n⚠  VITE_SITE_URL is not set — canonical URLs / sitemap use the placeholder " + SITE + "\n");

const paths = [...ssr.staticPaths, ...ssr.productPaths];
const withLang = (lang, p) => (lang === "en" ? (p === "/" ? "/en" : "/en" + p) : p);

async function page(url, fresh = false) {
  const { html, head, lang } = await ssr.render(url);
  let out = template
    .replace('<html lang="ar" dir="rtl" data-theme="dark">', `<html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}" data-theme="dark">`)
    .replace("<!--head-tags-->", head)
    .replace('<div id="root"><!--app-html--></div>', `<div id="root"${fresh ? " data-fresh" : ""}>${html}</div>`);
  return out;
}
function write(rel, content) {
  const file = path.join(dist, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

let count = 0;
for (const lang of ["ar", "en"]) {
  for (const p of paths) {
    const url = withLang(lang, p);
    write(url === "/" ? "index.html" : path.join(url, "index.html"), await page(url));
    count++;
  }
}
// 404 (Arabic default; React re-renders it in the right language from the real URL)
write("404.html", (await page("/__not-found__", true)).replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex" />'));

// ---- sitemap ----
const indexable = paths.filter((p) => p !== "/checkout");
const entries = indexable.flatMap((p) =>
  ["ar", "en"].map((lang) => {
    const loc = SITE + (withLang(lang, p) === "/" ? "/" : withLang(lang, p));
    const alt = ["ar", "en"].map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${withLang(l, p) === "/" ? "/" : withLang(l, p)}"/>`).join("\n");
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${ssr.catalogUpdated}</lastmod>\n${alt}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${p === "/" ? "/" : p}"/>\n  </url>`;
  }),
);
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nDisallow: /checkout\nDisallow: /en/checkout\n\nSitemap: ${SITE}/sitemap.xml\n`);

// ---- llms.txt ----
const lines = ssr.catalogForLlms.map((p) => `- [${p.en} / ${p.ar}](${SITE}/en/product/${p.slug}): ${p.price == null ? "price on request (contact the shop)" : p.price + " EGP"}${p.unit === "pair" ? " (for the pair)" : p.unit === "set" ? " (per set)" : p.unit === "piece" ? " (per candle)" : p.unit === "bag" ? " (per bag)" : ""}`);
write("llms.txt", `# RAMADAN COLLECTION

> Seasonal shop for Ramadan decorations, lanterns, decorative lighting, candles, incense burners and prayer accessories (Egypt). Arabic is the default language, English is available. Customers pick products on the site and send their order request on WhatsApp (+20 109 419 4926). Nothing is confirmed until the shop replies.

## Key facts
- Currency: Egyptian pounds (EGP). Published prices are based on full payment; deposit orders may have a slightly different price, so the shop must confirm the price.
- Quantities of each product are limited. Reservations are confirmed according to booking priority.
- The shop also takes requests for products outside the catalog (for example prayer mats and abayas) and prices them on request.
- No delivery details, ratings, reviews or business address are published.
- Catalog last updated: ${ssr.catalogUpdated}

## Pages
- [Home (Arabic)](${SITE}/): overview
- [Home (English)](${SITE}/en): overview
- [Shop](${SITE}/shop) / [Shop (English)](${SITE}/en/shop): full catalog with search, filters and sorting
- [About](${SITE}/about) / [About (English)](${SITE}/en/about)
- [Contact and FAQ](${SITE}/contact) / [Contact (English)](${SITE}/en/contact)
- [Privacy](${SITE}/privacy), [Terms](${SITE}/terms), [Refunds](${SITE}/refund)

## Products
${lines.join("\n")}
`);

// ---- security headers (Netlify / Cloudflare Pages format; mirror in your host's config otherwise) ----
write("_headers", `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  Cross-Origin-Opener-Policy: same-origin
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests

/assets/*
  Cache-Control: public, max-age=31536000, immutable
/products/*
  Cache-Control: public, max-age=31536000, immutable
/config/*
  Cache-Control: no-cache
`);
console.log(`Prerendered ${count} pages + 404.html, sitemap.xml, robots.txt, llms.txt, _headers`);
