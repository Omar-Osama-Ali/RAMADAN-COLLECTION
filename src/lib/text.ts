import type { Lang } from "../data/products";

const AR_DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
/** Normalise Arabic/English text for forgiving search. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(AR_DIACRITICS, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}
export const num = (n: number) => new Intl.NumberFormat("en-US").format(n);
export const money = (n: number, lang: Lang) => (lang === "ar" ? `${num(n)} ج.م` : `EGP ${num(n)}`);
/** Strip control characters and cap length so user text is safe to embed in a URL / message. */
export const clean = (s: string, max: number) =>
  s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/<[^>]*>/g, "").trim().slice(0, max);
