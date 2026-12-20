import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useI18n } from "../lib/i18n";
import { useSeo } from "../lib/seo";
import { SITE } from "../lib/site";
import { money } from "../lib/text";
import { singleProductLink } from "../lib/whatsapp";
import { getCategory, getProduct, hasPrice, imageInfo, products, type Product } from "../data/products";
import { Button, ExtButton, Icon, LinkButton, Quantity, useToast } from "../components/ui";
import { Gallery } from "../components/Gallery";
import { AddButton, Price, ProductCard, StatusBadge, VariationPicker } from "../components/ProductBits";
import { PayNote } from "../components/PayNote";
import { CustomRequestSection } from "../components/CustomRequest";
import NotFound from "./NotFound";

const bigImg = (k: string) => { const i = imageInfo(k); return `${SITE.url}/products/${k}-${i.widths[i.widths.length - 1]}.webp`; };

export function productSeo(p: Product, lang: "ar" | "en", path: (s: string) => string) {
  const cat = getCategory(p.category);
  return {
    title: `${p.name[lang]} | ${SITE.name}`,
    description: (hasPrice(p) ? `${p.description[lang]} ${money(p.price, lang)}.` : p.description[lang]).slice(0, 200),
    path: `/product/${p.slug}`, lang, image: bigImg(p.images[0]), ogType: "product" as const,
    jsonLd: [
      { "@context": "https://schema.org", "@type": "Product", name: p.name[lang], description: p.description[lang], image: p.images.map(bigImg), sku: p.id, category: cat.name[lang],
        brand: { "@type": "Brand", name: SITE.name },
        // offers (and therefore a price) only for products whose price the seller has confirmed
        ...(hasPrice(p) ? { offers: { "@type": "Offer", url: `${SITE.url}${path(`/product/${p.slug}`)}`, priceCurrency: "EGP", price: p.price,
          availability: p.availability === "soldout" ? "https://schema.org/SoldOut" : p.availability === "limited" ? "https://schema.org/LimitedAvailability" : "https://schema.org/InStock" } } : {}) },
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: lang === "ar" ? "الرئيسية" : "Home", item: `${SITE.url}${path("/")}` },
        { "@type": "ListItem", position: 2, name: lang === "ar" ? "المتجر" : "Shop", item: `${SITE.url}${path("/shop")}` },
        { "@type": "ListItem", position: 3, name: p.name[lang] }] },
    ],
  };
}

export default function ProductPage() {
  const { slug } = useParams();
  const p = slug ? getProduct(slug) : undefined;
  if (!p) return <NotFound />;
  return <Detail key={p.id} p={p} />;
}

function Detail({ p }: { p: Product }) {
  const { t, l, lang, path } = useI18n();
  const toast = useToast();
  const [qty, setQty] = useState(1);
  const [variation, setVariation] = useState<string | undefined>();
  const [err, setErr] = useState(false);
  useSeo(productSeo(p, lang, path));
  const cat = getCategory(p.category);
  const related = products.filter((x) => x.id !== p.id && x.category === p.category).slice(0, 4);
  const needVar = () => { setErr(true); document.querySelector(".vars")?.scrollIntoView({ block: "center", behavior: "smooth" }); };
  const href = path(`/product/${p.slug}`);
  const priced = hasPrice(p);
  const waHref = priced && p.variations && !variation ? "#" : singleProductLink(lang, p, qty, variation);
  const copy = async () => {
    const v = variation && p.variations?.find((x) => x.id === variation);
    const text = [l(p.name), hasPrice(p) ? `${money(p.price, lang)} ${t.unit[p.priceUnit]}`.trim() : t.product.contactShort, v ? l(v.label) : "", `${SITE.url}${href}`].filter(Boolean).join("\n");
    try { await navigator.clipboard.writeText(text); toast(t.product.copied, "copy"); } catch { toast(t.product.copyFail, "info"); }
  };
  return (
    <div className="wrap pdp">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to={path("/")}>{t.nav.home}</Link><Icon name={lang === "ar" ? "left" : "right"} size={14} />
        <Link to={path("/shop")}>{t.nav.shop}</Link><Icon name={lang === "ar" ? "left" : "right"} size={14} />
        <Link to={`${path("/shop")}?cat=${cat.id}`}>{l(cat.name)}</Link>
      </nav>
      <div className="pdp__grid">
        <Gallery p={p} vtHref={href} />
        <div className="pdp__info">
          <p className="card__cat">{l(cat.name)}</p>
          <h1 className="pdp__title">{l(p.name)}</h1>
          <div className="pdp__meta"><Price p={p} big /><StatusBadge s={p.availability} />{p.isNew && <span className="badge badge--new">{t.status.new}</span>}</div>
          <p className="pdp__desc">{l(p.description)}</p>
          {p.dimensions && <p className="pdp__dim"><strong>{t.product.dims}:</strong> {l(p.dimensions)}</p>}
          <VariationPicker p={p} value={variation} onChange={(v) => { setVariation(v); setErr(false); }} error={err} />
          <div className="pdp__buy">
            {priced && <Quantity value={qty} onChange={setQty} />}
            <AddButton p={p} qty={qty} variation={variation} onNeedVariation={needVar} size="lg" />
          </div>
          {priced && <ExtButton variant="outline" size="lg" block icon="wa" href={waHref} target="_blank" rel="noopener noreferrer"
            onClick={(e) => { if (p.variations && !variation) { e.preventDefault(); needVar(); } }}>{t.product.order}</ExtButton>}
          {priced ? <PayNote showLimited /> : <p className="vars__note">{t.pay.limited}</p>}
          <div className="pdp__tools">
            <Button variant="quiet" icon="copy" onClick={copy}>{t.product.copy}</Button>
            <LinkButton variant="quiet" to={path("/shop")} icon={lang === "ar" ? "arrow" : "left"}>{t.product.back}</LinkButton>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="sec sec--tight" aria-labelledby="rel-h">
          <h2 id="rel-h" className="sec__h">{t.product.related}</h2>
          <div className="grid">{related.map((r, i) => <ProductCard key={r.id} p={r} index={i} />)}</div>
        </section>
      )}
      <CustomRequestSection />
      <div className="stickybuy" role="region" aria-label={t.product.add}>
        <div><Price p={p} /></div>
        <AddButton p={p} qty={qty} variation={variation} onNeedVariation={needVar} />
        {priced && <ExtButton variant="outline" icon="wa" href={waHref} target="_blank" rel="noopener noreferrer" aria-label={t.product.order}
          onClick={(e) => { if (p.variations && !variation) { e.preventDefault(); needVar(); } }}>{t.ui.wa}</ExtButton>}
      </div>
    </div>
  );
}
