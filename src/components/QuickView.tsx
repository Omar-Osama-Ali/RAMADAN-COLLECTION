import { useState } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../lib/i18n";
import { getCategory, hasPrice, type Product } from "../data/products";
import { Dialog, ExtButton } from "./ui";
import { Pic, fitFor } from "./Media";
import { AddButton, Price, StatusBadge, VariationPicker } from "./ProductBits";
import { singleProductLink } from "../lib/whatsapp";

export function useQuickView() {
  const [state, setState] = useState<{ p: Product; o: { x: number; y: number } } | null>(null);
  const [shown, setShown] = useState(false);
  return {
    state, shown,
    open: (p: Product, o: { x: number; y: number }) => { setState({ p, o }); setShown(true); },
    close: () => setShown(false),
  };
}
export function QuickViewHost({ state, shown, close }: ReturnType<typeof useQuickView>) {
  const { t, l, lang, path } = useI18n();
  const [variation, setVariation] = useState<string | undefined>();
  const [err, setErr] = useState(false);
  const p = state?.p;
  return (
    <Dialog open={shown} onClose={() => { close(); setVariation(undefined); setErr(false); }} title={p ? l(p.name) : t.product.quickView} origin={state?.o ?? null}>
      {p && (
        <div className="qv">
          <div className="qv__img"><Pic k={p.images[0]} alt={l(p.alts[0])} fit={fitFor(p.images[0])} sizes="(min-width:700px) 320px, 90vw" eager /></div>
          <div className="qv__info">
            <p className="card__cat">{l(getCategory(p.category).name)}</p>
            <Price p={p} big /><StatusBadge s={p.availability} />
            <p>{l(p.description)}</p>
            <VariationPicker p={p} value={variation} onChange={(v) => { setVariation(v); setErr(false); }} error={err} />
            <div className="qv__actions">
              <AddButton p={p} variation={variation} onNeedVariation={() => setErr(true)} />
              {hasPrice(p) && <ExtButton variant="outline" icon="wa" href={p.variations && !variation ? "#" : singleProductLink(lang, p, 1, variation)} target="_blank" rel="noopener noreferrer"
                onClick={(e) => { if (p.variations && !variation) { e.preventDefault(); setErr(true); } }}>{t.product.order}</ExtButton>}
            </div>
            <Link className="arrowlink" to={path(`/product/${p.slug}`)} onClick={close}>{t.product.details}<span aria-hidden="true" className="arrowlink__a">→</span></Link>
          </div>
        </div>
      )}
    </Dialog>
  );
}
