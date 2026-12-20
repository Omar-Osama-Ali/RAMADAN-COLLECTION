import { useRef, useState } from "react";
import { useViewTransitionState } from "react-router-dom";
import { useI18n } from "../lib/i18n";
import type { Product } from "../data/products";
import { Icon } from "./ui";
import { Pic, fitFor } from "./Media";

export function Gallery({ p, vtHref }: { p: Product; vtHref: string }) {
  const { t, l } = useI18n();
  const [i, setI] = useState(0);
  const vt = useViewTransitionState(vtHref);
  const touch = useRef<number | null>(null);
  const n = p.images.length;
  const go = (d: number) => setI((x) => (x + d + n) % n);
  return (
    <div className="gal" role="group" aria-roledescription="carousel" aria-label={t.product.gallery}>
      <div className="gal__main" onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => { if (touch.current == null || n < 2) return; const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); touch.current = null; }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(document.dir === "rtl" ? -1 : 1); if (e.key === "ArrowLeft") go(document.dir === "rtl" ? 1 : -1); }} tabIndex={0}>
        <div className="gal__vt" style={vt ? { viewTransitionName: "product-image" } : undefined}>
          {p.images.map((k, idx) => (
            <div key={k} className={`gal__slide${idx === i ? " is-on" : ""}`} aria-hidden={idx !== i}>
              <Pic k={k} alt={l(p.alts[idx])} fit={fitFor(k)} eager={idx === 0} sizes="(min-width:1000px) 560px, 100vw" />
            </div>
          ))}
        </div>
        {n > 1 && (<>
          <button type="button" className="gal__nav gal__nav--prev" aria-label={t.product.prev} onClick={() => go(-1)}><Icon name="left" /></button>
          <button type="button" className="gal__nav gal__nav--next" aria-label={t.product.next} onClick={() => go(1)}><Icon name="right" /></button>
        </>)}
        <p className="sr-only" aria-live="polite">{i + 1} / {n}</p>
      </div>
      {n > 1 && (
        <ul className="gal__thumbs">
          {p.images.map((k, idx) => (
            <li key={k}><button type="button" aria-label={t.product.thumb(idx + 1)} aria-current={idx === i} onClick={() => setI(idx)}><Pic k={k} alt="" sizes="72px" /></button></li>
          ))}
        </ul>
      )}
    </div>
  );
}
