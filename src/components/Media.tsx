import { asset } from "../lib/site";
import { imageInfo } from "../data/products";

/** Responsive product image with reserved space + dominant-colour placeholder. */
export function Pic({ k, alt, sizes, eager, fit = "cover", className }: { k: string; alt: string; sizes: string; eager?: boolean; fit?: "cover" | "contain"; className?: string }) {
  const i = imageInfo(k);
  const srcSet = i.widths.map((w) => `${asset(`products/${k}-${w}.webp`)} ${w}w`).join(", ");
  const src = asset(`products/${k}-${i.widths[i.widths.length - 1]}.webp`);
  return (
    <img className={`pic pic--${fit} ${className ?? ""}`} src={src} srcSet={srcSet} sizes={sizes} width={i.w} height={i.h} alt={alt}
      loading={eager ? "eager" : "lazy"} decoding="async" style={{ backgroundColor: i.color }} {...(eager ? ({ fetchpriority: "high" } as object) : {})} />
  );
}
/** Landscape photos would lose their ends if cropped to a square, so they are shown whole. */
/** Tall single-product photos whose ends would be cut off in the square frame are shown whole too. */
const SHOW_WHOLE = new Set(["tumbler-beige-hand", "tray-peanut-single", "tray-wavy-set-held"]);
export const fitFor = (k: string): "cover" | "contain" => { const i = imageInfo(k); return i.w / i.h > 1.2 || SHOW_WHOLE.has(k) ? "contain" : "cover"; };
export const coverSrc = (k: string) => { const i = imageInfo(k); const w = i.widths.find((x) => x >= 480) ?? i.widths[i.widths.length - 1]; return asset(`products/${k}-${w}.webp`); };
