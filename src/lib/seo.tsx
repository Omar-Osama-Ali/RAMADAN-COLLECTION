import { createContext, useContext, useEffect } from "react";
import { SITE } from "./site";
import type { Lang } from "../data/products";
import { withLang } from "./i18n";

export interface SeoData {
  title: string;
  description: string;
  /** language-less path, e.g. "/shop" */
  path: string;
  lang: Lang;
  image?: string;
  noindex?: boolean;
  jsonLd?: object[];
  ogType?: "website" | "product";
}
/** During prerender the collector captures the data of the rendered page. */
export const SeoCollector = createContext<{ data: SeoData | null } | null>(null);

export const absUrl = (lang: Lang, path: string) => {
  const p = withLang(lang, path);
  return p === "/" ? `${SITE.url}/` : `${SITE.url}${p}`;
};

export function headTags(d: SeoData): string {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const canon = absUrl(d.lang, d.path);
  const img = d.image ?? `${SITE.url}/og-image.jpg`;
  const t: string[] = [
    `<title>${esc(d.title)}</title>`,
    `<meta name="description" content="${esc(d.description)}" />`,
    `<link rel="canonical" href="${canon}" />`,
  ];
  if (d.noindex) t.push(`<meta name="robots" content="noindex, follow" />`);
  else {
    t.push(`<link rel="alternate" hreflang="ar" href="${absUrl("ar", d.path)}" />`);
    t.push(`<link rel="alternate" hreflang="en" href="${absUrl("en", d.path)}" />`);
    t.push(`<link rel="alternate" hreflang="x-default" href="${absUrl("ar", d.path)}" />`);
  }
  t.push(
    `<meta property="og:site_name" content="${SITE.name}" />`,
    `<meta property="og:type" content="${d.ogType ?? "website"}" />`,
    `<meta property="og:title" content="${esc(d.title)}" />`,
    `<meta property="og:description" content="${esc(d.description)}" />`,
    `<meta property="og:url" content="${canon}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:locale" content="${d.lang === "ar" ? "ar_EG" : "en_US"}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(d.title)}" />`,
    `<meta name="twitter:description" content="${esc(d.description)}" />`,
    `<meta name="twitter:image" content="${img}" />`,
  );
  for (const j of d.jsonLd ?? []) t.push(`<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`);
  return t.join("\n    ");
}

export function useSeo(d: SeoData) {
  const col = useContext(SeoCollector);
  if (col) col.data = d; // server render
  const key = JSON.stringify(d);
  useEffect(() => {
    const doc = document;
    doc.documentElement.lang = d.lang;
    doc.documentElement.dir = d.lang === "ar" ? "rtl" : "ltr";
    doc.title = d.title;
    // remove previously injected tags (both prerendered and client-added) then add fresh ones
    doc.head.querySelectorAll("[data-seo], meta[name=description], link[rel=canonical], link[rel=alternate][hreflang], meta[property^='og:'], meta[name^='twitter:'], meta[name=robots], script[type='application/ld+json']").forEach((n) => n.remove());
    const tpl = doc.createElement("template");
    tpl.innerHTML = headTags(d).replace(/<title>.*?<\/title>/, "");
    tpl.content.querySelectorAll("*").forEach((n) => n.setAttribute("data-seo", ""));
    doc.head.append(tpl.content);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
