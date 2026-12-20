import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../lib/i18n";
import { useSeo } from "../lib/seo";
import { SITE, asset, waLink, telLink } from "../lib/site";
import { generalMessage } from "../lib/whatsapp";
import { categories, inCategory, products, visibleCategories, type L10n } from "../data/products";
import { ExtButton, LinkButton, Skeleton } from "../components/ui";
import { Pic } from "../components/Media";
import { ProductCard } from "../components/ProductBits";
import { QuickViewHost, useQuickView } from "../components/QuickView";
import { CustomRequestSection } from "../components/CustomRequest";
import { PayNote } from "../components/PayNote";

interface Block { id: string; kind: "new" | "limited" | "seasonal" | "offer"; visible: boolean; title: L10n; text: L10n; category?: string }

function Promotions() {
  const { t, l, path } = useI18n();
  const [blocks, setBlocks] = useState<Block[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    fetch(asset("config/promotions.json"), { cache: "no-cache" }).then((r) => r.json()).then((j) => live && setBlocks(j.blocks)).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, []);
  const newOnes = products.filter((p) => p.isNew);
  return (
    <section className="sec promo" aria-labelledby="promo-h">
      <div className="wrap">
        <h2 id="promo-h" className="sec__h">{t.home.promoTitle}</h2>
        {!blocks && !failed && <div className="promo__grid" aria-busy="true" aria-label={t.home.promoLoading}><Skeleton h={220} /><Skeleton h={220} /><Skeleton h={220} /></div>}
        {blocks && (
          <div className="promo__grid">
            {blocks.filter((b) => b.visible && (l(b.text) || b.kind === "new")).filter((b) => b.kind !== "new" || newOnes.length > 0).map((b) => {
              const cat = b.category ? categories.find((c) => c.id === b.category) : undefined;
              const to = b.kind === "new" ? `${path("/shop")}?new=1` : b.kind === "seasonal" && cat ? `${path("/shop")}?cat=${cat.id}` : b.kind === "limited" ? path("/shop") : path("/shop");
              const cta = b.kind === "new" ? t.promo.newCta : b.kind === "limited" ? t.promo.limitedCta : b.kind === "seasonal" ? t.promo.seasonalCta : t.promo.offerCta;
              const img = b.kind === "new" ? newOnes[0]?.images[0] : cat ? cat.cover : products[0].images[0];
              return (
                <article key={b.id} className={`pcard pcard--${b.kind}`}>
                  {b.kind !== "limited" && b.kind !== "offer" && <div className="pcard__img"><Pic k={img} alt="" sizes="(min-width:900px) 30vw, 90vw" /></div>}
                  <div className="pcard__txt">
                    <h3>{l(b.title)}</h3>
                    <p>{b.kind === "new" && newOnes[0] ? `${l(newOnes[0].name)} — ${l(b.text)}` : l(b.text)}</p>
                    {b.kind === "limited" && <p className="pcard__note">{t.pay.limited}</p>}
                    <Link to={to} className="arrowlink">{cta}<span aria-hidden="true" className="arrowlink__a">→</span></Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default function Home() {
  const { t, l, lang, path } = useI18n();
  const qv = useQuickView();
  useSeo({
    title: t.seo.homeT, description: t.seo.homeD, path: "/", lang,
    jsonLd: [
      { "@context": "https://schema.org", "@type": "Organization", name: SITE.name, url: SITE.url, logo: `${SITE.url}/icon-512.png`, slogan: SITE.tagline.en,
        contactPoint: { "@type": "ContactPoint", telephone: "+201094194926", contactType: "customer service", availableLanguage: ["ar", "en"] } },
      { "@context": "https://schema.org", "@type": "WebSite", name: SITE.name, url: SITE.url, inLanguage: lang,
        potentialAction: { "@type": "SearchAction", target: `${SITE.url}${path("/shop")}?q={search_term_string}`, "query-input": "required name=search_term_string" } },
    ],
  });
  const featured = products.filter((p) => p.featured).sort((a, b) => b.seq - a.seq).slice(0, 8);
  const cats = visibleCategories();
  return (
    <>
      <section className="hero" aria-labelledby="hero-h">
        <div className="hero__pattern" aria-hidden="true" />
        <div className="wrap hero__grid">
          <div className="hero__copy">
            <p className="kicker">{t.hero.kicker}</p>
            <h1 id="hero-h" className="hero__title"><span className="reveal-mask"><span>{t.hero.title}</span></span></h1>
            <p className="hero__text">{t.hero.text}</p>
            <div className="hero__cta">
              <LinkButton to={path("/shop")} size="lg" variant="primary" icon="arrow">{t.hero.cta}</LinkButton>
              <ExtButton href={waLink(generalMessage(lang))} target="_blank" rel="noopener noreferrer" size="lg" variant="outline" icon="wa">{t.hero.wa}</ExtButton>
            </div>
            <p className="hero__note">{t.hero.note}</p>
          </div>
          <div className="hero__art" aria-hidden="true">
            <svg className="hero__moon" viewBox="0 0 100 100"><path d="M64 8A42 42 0 1 0 92 66 34 34 0 0 1 64 8Z" /></svg>
            <div className="arch"><img src={asset("hero-lanterns.webp")} alt="" width="640" height="640" decoding="async" {...({ fetchpriority: "high" } as object)} /><span className="arch__glow" /></div>
          </div>
        </div>
      </section>

      <section className="sec" id="categories" aria-labelledby="cats-h">
        <div className="wrap">
          <div className="sec__head"><h2 id="cats-h" className="sec__h">{t.home.catsTitle}</h2><p className="sec__p">{t.home.catsText}</p></div>
          <div className="cats">
            {cats.map((c) => {
              const n = products.filter((p) => inCategory(p, c.id)).length;
              return (
                <Link key={c.id} to={`${path("/shop")}?cat=${c.id}`} className={`cat cat--${c.id}`}>
                  <Pic k={c.cover} alt="" sizes="(min-width:900px) 45vw, 90vw" fit={c.id === "decorations" ? "contain" : "cover"} />
                  <span className="cat__label"><strong>{l(c.name)}</strong><small><span className="num">{n}</span> {t.home.countLabel}</small></span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="sec sec--alt" aria-labelledby="feat-h">
        <div className="wrap">
          <div className="sec__head sec__head--row">
            <div><h2 id="feat-h" className="sec__h">{t.home.featTitle}</h2><p className="sec__p">{t.home.featText}</p></div>
            <LinkButton to={path("/shop")} variant="outline" icon="arrow">{t.home.viewAll}</LinkButton>
          </div>
          <div className="grid">{featured.map((p, i) => <ProductCard key={p.id} p={p} index={i} onQuick={qv.open} />)}</div>
          <PayNote showLimited />
        </div>
      </section>

      <Promotions />

      <section className="sec intro" aria-labelledby="intro-h">
        <div className="wrap intro__grid">
          <div className="intro__art" aria-hidden="true"><Pic k="p0069" alt="" sizes="(min-width:900px) 40vw, 90vw" /></div>
          <div>
            <h2 id="intro-h" className="sec__h sec__h--display">{t.home.introTitle}</h2>
            <p className="lead">{t.home.introText}</p>
            <ol className="steps" aria-label={t.home.howTitle}>{t.home.steps.map((s, i) => <li key={i}><span className="num">{i + 1}</span>{s}</li>)}</ol>
            <LinkButton to={path("/shop")} variant="primary" icon="arrow">{t.home.introCta}</LinkButton>
          </div>
        </div>
      </section>

      <CustomRequestSection />

      <section className="sec wacta" aria-labelledby="wa-h">
        <div className="wrap wacta__in">
          <div><h2 id="wa-h" className="sec__h">{t.home.waTitle}</h2><p className="lead">{t.home.waText}</p>
            <p className="wacta__ph"><a href={telLink} dir="ltr" className="num">{SITE.phoneDisplay}</a></p></div>
          <ExtButton href={waLink(generalMessage(lang))} target="_blank" rel="noopener noreferrer" size="lg" variant="primary" icon="wa">{t.home.waCta}</ExtButton>
        </div>
      </section>
      <QuickViewHost {...qv} />
    </>
  );
}
