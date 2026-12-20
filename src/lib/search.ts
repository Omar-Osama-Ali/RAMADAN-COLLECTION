import { products, categories, type Product, type Lang } from "../data/products";
import { normalize } from "./text";

const index = products.map((p) => ({
  p,
  hay: normalize([p.name.ar, p.name.en, p.description.ar, p.description.en, p.keywords, categories.find((c) => c.id === p.category)!.name.ar, categories.find((c) => c.id === p.category)!.name.en].join(" ")),
  title: normalize(`${p.name.ar} ${p.name.en}`),
}));
/** Token-AND search over names, descriptions, keywords and categories (Arabic + English). */
export function searchProducts(q: string, _lang?: Lang): Product[] {
  const toks = normalize(q).split(" ").filter(Boolean);
  if (!toks.length) return products;
  return index
    .map((e) => ({ e, score: toks.reduce((s, t) => (s < 0 ? s : e.hay.includes(t) ? s + (e.title.includes(t) ? 3 : 1) : -1), 0) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.e.p.seq - a.e.p.seq)
    .map((x) => x.e.p);
}
