import { useEffect, useId, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useI18n } from "../lib/i18n";
import { useSeo } from "../lib/seo";
import { SITE } from "../lib/site";
import { money, normalize } from "../lib/text";
import { searchProducts } from "../lib/search";
import { products, inCategory, visibleCategories, hasPrice, type Availability, type CategoryId } from "../data/products";
import { Button, ComboBox, Dialog, Dropdown, Icon, type Suggestion } from "../components/ui";
import { Pic } from "../components/Media";
import { ProductCard } from "../components/ProductBits";
import { QuickViewHost, useQuickView } from "../components/QuickView";
import { CustomRequestSection } from "../components/CustomRequest";
import { PayNote } from "../components/PayNote";

type Sort = "featured" | "newest" | "low" | "high";
const AVS: Availability[] = ["available", "limited", "soldout"];
const prices = products.flatMap((p) => (hasPrice(p) ? [p.price] : []));
const PMIN = Math.min(...prices), PMAX = Math.max(...prices);

function useFilters() {
  const [live, setSp] = useSearchParams();
  // The prerendered HTML is the unfiltered list, so URL filters apply right after hydration (avoids a mismatch).
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const sp = ready ? live : new URLSearchParams();
  const q = sp.get("q") ?? "";
  const cat = (sp.get("cat") ?? "") as CategoryId | "";
  const minS = sp.get("min") ?? "", maxS = sp.get("max") ?? "";
  const av = (sp.get("av") ?? "").split(",").filter((x): x is Availability => (AVS as string[]).includes(x));
  const onlyNew = sp.get("new") === "1";
  const sort = (["featured", "newest", "low", "high"].includes(sp.get("sort") ?? "") ? sp.get("sort") : "featured") as Sort;
  const set = (patch: Record<string, string | null>) => {
    const n = new URLSearchParams(sp);
    for (const [k, v] of Object.entries(patch)) (v ? n.set(k, v) : n.delete(k));
    setSp(n, { replace: true, preventScrollReset: true });
  };
  const min = minS === "" ? null : Number(minS), max = maxS === "" ? null : Number(maxS);
  const badRange = min != null && max != null && !Number.isNaN(min) && !Number.isNaN(max) && min > max;
  const result = useMemo(() => {
    let list = q.trim() ? searchProducts(q) : [...products];
    if (cat) list = list.filter((p) => inCategory(p, cat));
    if (min != null && !Number.isNaN(min) && !badRange) list = list.filter((p) => hasPrice(p) && p.price >= min);
    if (max != null && !Number.isNaN(max) && !badRange) list = list.filter((p) => hasPrice(p) && p.price <= max);
    if (av.length) list = list.filter((p) => av.includes(p.availability));
    if (onlyNew) list = list.filter((p) => p.isNew);
    const by = { featured: (a: typeof list[0], b: typeof list[0]) => Number(b.featured) - Number(a.featured) || b.seq - a.seq, newest: (a: typeof list[0], b: typeof list[0]) => b.seq - a.seq, low: (a: typeof list[0], b: typeof list[0]) => (a.price ?? Infinity) - (b.price ?? Infinity) || 0, high: (a: typeof list[0], b: typeof list[0]) => (b.price ?? -1) - (a.price ?? -1) }[sort];
    // keep search relevance when sorting by "featured" with a query
    return q.trim() && sort === "featured" ? list : list.sort(by);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, cat, minS, maxS, av.join(","), onlyNew, sort]);
  const active = (cat ? 1 : 0) + (minS || maxS ? 1 : 0) + (av.length ? 1 : 0) + (onlyNew ? 1 : 0);
  return { q, cat, minS, maxS, av, onlyNew, sort, set, result, badRange, active, reset: () => setSp(new URLSearchParams(q ? { q } : {}), { replace: true, preventScrollReset: true }) };
}

function Panel({ f }: { f: ReturnType<typeof useFilters> }) {
  const { t, l } = useI18n();
  const id = useId();
  const counts = (s: Availability) => products.filter((p) => p.availability === s).length;
  return (
    <div className="filters">
      <fieldset><legend>{t.shop.category}</legend>
        <label className="radio"><input type="radio" name={`${id}-cat`} checked={f.cat === ""} onChange={() => f.set({ cat: null })} /><span>{t.shop.allCategories}</span></label>
        {visibleCategories().map((c) => (
          <label className="radio" key={c.id}><input type="radio" name={`${id}-cat`} checked={f.cat === c.id} onChange={() => f.set({ cat: c.id })} />
            <span>{l(c.name)} <small className="num">{products.filter((p) => inCategory(p, c.id)).length}</small></span></label>
        ))}
      </fieldset>
      <fieldset><legend>{t.shop.price}</legend>
        <div className="range">
          <div className="field"><label htmlFor={`${id}-min`}>{t.shop.min}</label>
            <input id={`${id}-min`} type="number" inputMode="numeric" min={0} placeholder={String(PMIN)} value={f.minS} aria-invalid={f.badRange} onChange={(e) => f.set({ min: e.target.value.replace(/[^\d]/g, "") || null })} /></div>
          <div className="field"><label htmlFor={`${id}-max`}>{t.shop.max}</label>
            <input id={`${id}-max`} type="number" inputMode="numeric" min={0} placeholder={String(PMAX)} value={f.maxS} aria-invalid={f.badRange} onChange={(e) => f.set({ max: e.target.value.replace(/[^\d]/g, "") || null })} /></div>
        </div>
        {f.badRange && <p className="field__err" role="alert">{t.shop.priceError}</p>}
      </fieldset>
      <fieldset><legend>{t.shop.availability}</legend>
        {AVS.map((s) => (
          <label className="check" key={s}><input type="checkbox" checked={f.av.includes(s)} onChange={(e) => { const n = e.target.checked ? [...f.av, s] : f.av.filter((x) => x !== s); f.set({ av: n.join(",") || null }); }} />
            <span>{t.status[s]} <small className="num">{counts(s)}</small></span></label>
        ))}
      </fieldset>
      <label className="check"><input type="checkbox" checked={f.onlyNew} onChange={(e) => f.set({ new: e.target.checked ? "1" : null })} /><span>{t.shop.onlyNew}</span></label>
      {f.active > 0 && <Button variant="quiet" onClick={f.reset}>{t.shop.reset}</Button>}
    </div>
  );
}

export default function Shop() {
  const { t, l, lang, path } = useI18n();
  const f = useFilters();
  const qv = useQuickView();
  const [sheet, setSheet] = useState(false);
  useSeo({
    title: t.seo.shopT, description: t.seo.shopD, path: "/shop", lang,
    jsonLd: [{ "@context": "https://schema.org", "@type": "CollectionPage", name: t.shop.title, url: `${SITE.url}${path("/shop")}`, inLanguage: lang }],
  });
  const sugg: Suggestion[] = f.q.trim() ? searchProducts(f.q).slice(0, 5).map((p) => ({ id: p.id, label: l(p.name), hint: hasPrice(p) ? money(p.price, lang) : t.product.contactShort, img: <span className="combo__thumb"><Pic k={p.images[0]} alt="" sizes="44px" /></span> })) : [];
  const sortOpts = [{ value: "featured" as Sort, label: t.shop.sortFeatured }, { value: "newest" as Sort, label: t.shop.sortNewest }, { value: "low" as Sort, label: t.shop.sortLow }, { value: "high" as Sort, label: t.shop.sortHigh }];
  const heading = f.cat ? l(visibleCategories().find((c) => c.id === f.cat)?.name ?? { ar: t.shop.title, en: t.shop.title }) : t.shop.title;
  void normalize;
  return (
    <div className="wrap shop">
      <header className="pagehead"><h1>{heading}</h1><p>{t.shop.intro}</p></header>
      <div className="shop__bar">
        <ComboBox label={t.shop.searchLabel} placeholder={t.shop.search} value={f.q} onChange={(v) => f.set({ q: v || null })} onSubmit={() => {}}
          onPick={(s) => f.set({ q: sugg.find((x) => x.id === s.id)?.label ?? f.q })} suggestions={sugg} clearLabel={t.shop.clear} listLabel={t.shop.suggestions} emptyLabel={t.shop.noSuggestions} />
        <Button className="shop__filterbtn" variant="outline" icon="filter" onClick={() => setSheet(true)}>{t.shop.filters}{f.active > 0 && <span className="num cnt">{f.active}</span>}</Button>
        <Dropdown label={t.shop.sort} value={f.sort} options={sortOpts} onChange={(v) => f.set({ sort: v === "featured" ? null : v })} />
      </div>
      <div className="shop__body">
        <aside className="shop__aside" aria-label={t.shop.filtersTitle}><h2 className="aside__h">{t.shop.filtersTitle}</h2><Panel f={f} /></aside>
        <div>
          <p className="shop__count" role="status" aria-live="polite">{t.shop.results(f.result.length)}</p>
          {f.result.length ? (
            <>
            <h2 className="sr-only">{t.nav.shop}</h2>
            <div className="grid grid--shop">{f.result.map((p, i) => <ProductCard key={p.id} p={p} index={i} eager={i < 4} onQuick={qv.open} />)}</div>
            </>
          ) : (
            <div className="empty"><Icon name="search" size={40} /><h2>{t.shop.none}</h2><p>{t.shop.noneText}</p><Button variant="outline" onClick={f.reset}>{t.shop.reset}</Button></div>
          )}
          <PayNote showLimited />
        </div>
      </div>
      <CustomRequestSection />
      <Dialog open={sheet} onClose={() => setSheet(false)} title={t.shop.filtersTitle} variant="sheet">
        <Panel f={f} />
        <div className="dlg__actions"><Button variant="primary" block onClick={() => setSheet(false)}>{t.shop.apply} ({f.result.length})</Button></div>
      </Dialog>
      <QuickViewHost {...qv} />
    </div>
  );
}
