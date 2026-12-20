import { waLink } from "./site";
import { money, num } from "./text";
import { hasPrice, type Lang, type Product } from "../data/products";

export interface Line { product: Product; qty: number; variation?: string }
export type Payment = "full" | "deposit";

const varLabel = (p: Product, id: string | undefined, lang: Lang) =>
  id ? p.variations?.find((v) => v.id === id)?.label[lang] : undefined;
const unitText = (p: Product, lang: Lang) => {
  const u = {
    ar: { item: "للقطعة", pair: "للاتنين", set: "للطقم", piece: "للشمعة", bag: "للكيس", listed: "" },
    en: { item: "per item", pair: "for the pair", set: "per set", piece: "per candle", bag: "per bag", listed: "" },
  }[lang][p.priceUnit];
  return u ? ` ${u}` : "";
};
export const subtotalOf = (lines: Line[]) => lines.reduce((s, l) => s + (hasPrice(l.product) ? l.product.price * l.qty : 0), 0);

export function orderMessage(lang: Lang, lines: Line[], payment: Payment, name?: string, notes?: string): string {
  const ar = lang === "ar";
  const out: string[] = [];
  out.push(ar ? "أهلاً، أنا حابب أطلب المنتجات التالية:" : "Hello, I would like to order the following products:");
  if (name) out.push(ar ? `الاسم: ${name}` : `Name: ${name}`);
  out.push("");
  lines.forEach((l, i) => {
    const v = varLabel(l.product, l.variation, lang);
    const nm = ar ? l.product.name.ar : `${l.product.name.en} (${l.product.name.ar})`;
    out.push(`${i + 1}. ${nm}`);
    if (v) out.push(ar ? `   الاختيار: ${v}` : `   Option: ${v}`);
    out.push(ar ? `   الكمية: ${num(l.qty)}` : `   Quantity: ${num(l.qty)}`);
    if (hasPrice(l.product)) out.push((ar ? "   السعر: " : "   Price: ") + money(l.product.price, lang) + unitText(l.product, lang));
  });
  out.push("");
  out.push((ar ? "إجمالي الطلب: " : "Order subtotal: ") + money(subtotalOf(lines), lang) + (ar ? " (على أساس الدفع الكامل)" : " (based on full payment)"));
  out.push("");
  out.push((ar ? "طريقة الدفع: " : "Payment: ") + (payment === "full" ? (ar ? "الدفع الكامل" : "Full payment") : ar ? "عربون" : "Deposit"));
  if (notes) { out.push(""); out.push((ar ? "ملاحظات: " : "Notes: ") + notes); }
  out.push("");
  out.push(ar ? "برجاء تأكيد توافر المنتجات وتفاصيل الطلب." : "Please confirm product availability and the order details.");
  out.push("");
  out.push(ar ? "شكراً." : "Thank you.");
  return out.join("\n");
}

export const singleProductLink = (lang: Lang, p: Product, qty: number, variation?: string) =>
  hasPrice(p) ? waLink(orderMessage(lang, [{ product: p, qty, variation }], "full")) : inquiryLink(lang, p, variation);

/** Price / details inquiry for a product whose price is not published yet. */
export function inquiryMessage(lang: Lang, p: Product, variation?: string): string {
  const ar = lang === "ar";
  const v = varLabel(p, variation, lang);
  const nm = ar ? p.name.ar : `${p.name.en} (${p.name.ar})`;
  return ar
    ? ["أهلاً، محتاج أعرف تفاصيل وسعر المنتج ده:", "", `اسم المنتج: ${nm}`, ...(v ? [`الاختيار: ${v}`] : []), "", "ممكن تبعتولي السعر والألوان المتاحة؟", "", "شكراً."].join("\n")
    : ["Hello, I would like the details and price of this product:", "", `Product: ${nm}`, ...(v ? [`Option: ${v}`] : []), "", "Could you send me the price and the available options?", "", "Thank you."].join("\n");
}
export const inquiryLink = (lang: Lang, p: Product, variation?: string) => waLink(inquiryMessage(lang, p, variation));

export function customRequestMessage(lang: Lang, f: { name: string; description: string; extra?: string; image: boolean; customer?: string }) {
  const ar = lang === "ar";
  const o = [ar ? "أهلاً، أنا محتاج منتج مش موجود في الموقع:" : "Hello, I am looking for a product that is not on the site:", ""];
  o.push((ar ? "اسم المنتج: " : "Product name: ") + f.name);
  o.push((ar ? "الوصف: " : "Description: ") + f.description);
  if (f.extra) o.push((ar ? "متطلبات إضافية: " : "Additional requirements: ") + f.extra);
  if (f.image) o.push(ar ? "هبعت صورة مرجعية في المحادثة." : "I will send a reference image in this chat.");
  o.push("", ar ? "برجاء تسعير المنتج وتأكيد التفاصيل. شكراً." : "Please price it and confirm the details. Thank you.");
  return o.join("\n");
}
export const generalMessage = (lang: Lang) =>
  lang === "ar" ? "أهلاً، عندي استفسار عن منتجات RAMADAN COLLECTION." : "Hello, I have a question about RAMADAN COLLECTION products.";
