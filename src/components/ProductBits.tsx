import { Link, useViewTransitionState } from "react-router-dom";
import { useRef } from "react";
import { useI18n } from "../lib/i18n";
import { useCart } from "../lib/cart";
import { flyToCart } from "../lib/fly";
import { money } from "../lib/text";
import { getCategory, hasPrice, type Product } from "../data/products";
import { inquiryLink } from "../lib/whatsapp";
import { Button, ExtButton, Icon, useToast } from "./ui";
import { Pic, fitFor, coverSrc } from "./Media";

export function StatusBadge({ s }: { s: Product["availability"] }) {
  const { t } = useI18n();
  return <span className={`badge badge--${s}`}><i aria-hidden="true" />{t.status[s]}</span>;
}
export function Price({ p, big }: { p: Product; big?: boolean }) {
  const { lang, t } = useI18n();
  const unit = t.unit[p.priceUnit];
  if (!hasPrice(p)) return <p className={`price price--ask${big ? " price--big" : ""}`}><span className="price__n price__n--ask">{big ? t.product.contactPrice : t.product.contactShort}</span></p>;
  return (
    <p className={`price${big ? " price--big" : ""}`}>
      <span className="price__n">{money(p.price, lang)}</span>{unit && <span className="price__u">{unit}</span>}
    </p>
  );
}

export function AddButton({ p, qty = 1, variation, onNeedVariation, block, size }: { p: Product; qty?: number; variation?: string; onNeedVariation?: () => void; block?: boolean; size?: "sm" | "md" | "lg" }) {
  const { t, l, lang } = useI18n();
  const cart = useCart();
  const toast = useToast();
  const ref = useRef<HTMLButtonElement>(null);
  const sold = p.availability === "soldout";
  if (!hasPrice(p)) {
    return <ExtButton variant="primary" icon="wa" block={block} size={size} href={inquiryLink(lang, p, variation)} target="_blank" rel="noopener noreferrer">{t.product.inquire}</ExtButton>;
  }
  return (
    <Button ref={ref} variant="primary" icon="bag" block={block} size={size} disabled={sold} onClick={() => {
      if (p.variations && !variation) { onNeedVariation?.(); return; }
      flyToCart(ref.current, coverSrc(p.images[0]));
      cart.add(p, qty, variation);
      toast(`${t.product.added}: ${l(p.name)}`);
    }}>{sold ? t.product.soldout : t.product.add}</Button>
  );
}

export function ProductCard({ p, index = 0, onQuick, eager }: { p: Product; index?: number; onQuick?: (p: Product, o: { x: number; y: number }) => void; eager?: boolean }) {
  const { t, l, path } = useI18n();
  const href = path(`/product/${p.slug}`);
  const vt = useViewTransitionState(href);
  const k = p.images[0];
  return (
    <article className="card" style={{ ["--i" as string]: index % 8 }}>
      <Link to={href} className="card__media" viewTransition style={vt ? { viewTransitionName: "product-image" } : undefined} aria-label={`${t.product.details}: ${l(p.name)}`} tabIndex={-1}>
        <Pic k={k} alt={l(p.alts[0])} fit={fitFor(k)} eager={eager} sizes="(min-width:1100px) 280px, (min-width:700px) 33vw, 50vw" />
        {p.isNew && <span className="card__new">{t.status.new}</span>}
      </Link>
      <div className="card__body">
        <p className="card__cat">{l(getCategory(p.category).name)}</p>
        <h3 className="card__title"><Link to={href} viewTransition>{l(p.name)}</Link></h3>
        <Price p={p} />
        <StatusBadge s={p.availability} />
        <div className="card__actions">
          <Link className="btn btn--outline btn--sm" to={href} viewTransition><span>{t.product.details}</span></Link>
          {onQuick && <button type="button" className="iconbtn" aria-label={`${t.product.quickView}: ${l(p.name)}`} title={t.product.quickView}
            onClick={(e) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); onQuick(p, { x: r.left + r.width / 2, y: r.top + r.height / 2 }); }}><Icon name="search" size={18} /></button>}
        </div>
        {p.variations && hasPrice(p) ? (
          <Link className="btn btn--primary btn--sm btn--block" to={href} viewTransition><Icon name="bag" size={16} /><span>{t.product.add}</span></Link>
        ) : (
          <AddButton p={p} block size="sm" />
        )}
      </div>
    </article>
  );
}

export function VariationPicker({ p, value, onChange, error }: { p: Product; value?: string; onChange: (v: string) => void; error?: boolean }) {
  const { t, l } = useI18n();
  if (!p.variations || !p.variationLabel) return null;
  return (
    <fieldset className={`vars${error ? " has-error" : ""}`}>
      <legend>{l(p.variationLabel)}</legend>
      <div className="vars__row">
        {p.variations.map((v) => (
          <label key={v.id} className="chip">
            <input type="radio" name={`var-${p.id}`} value={v.id} checked={value === v.id} onChange={() => onChange(v.id)} />
            <span>{l(v.label)}</span>
          </label>
        ))}
      </div>
      <p className="vars__note">{error ? t.product.pickVariation : t.product.variationNote}</p>
    </fieldset>
  );
}
