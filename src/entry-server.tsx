import { renderToString } from "react-dom/server";
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from "react-router";
import { routes } from "./routes";
import { SeoCollector, headTags, type SeoData } from "./lib/seo";
import { langFromPath } from "./lib/i18n";
import { products } from "./data/products";
import { SITE, routerBase } from "./lib/site";

const handler = createStaticHandler(routes, { basename: routerBase });

export async function render(url: string) {
  const ctx = await handler.query(new Request(new URL((routerBase ?? "") + url, "http://localhost").href));
  if (ctx instanceof Response) throw new Error(`Unexpected redirect while prerendering ${url}`);
  const router = createStaticRouter(handler.dataRoutes, ctx);
  const collector: { data: SeoData | null } = { data: null };
  const html = renderToString(
    <SeoCollector.Provider value={collector}>
      <StaticRouterProvider router={router} context={ctx} hydrate={false} />
    </SeoCollector.Provider>,
  );
  return { html, head: collector.data ? headTags(collector.data) : "", lang: langFromPath(url) };
}

export const siteUrl = SITE.url;
export const staticPaths = ["/", "/shop", "/about", "/contact", "/privacy", "/terms", "/refund", "/checkout"];
export const productPaths = products.map((p) => `/product/${p.slug}`);
export const catalogUpdated = "2026-12-19";
export const catalogForLlms = products.map((p) => ({ slug: p.slug, ar: p.name.ar, en: p.name.en, price: p.price ?? null, unit: p.priceUnit }));
