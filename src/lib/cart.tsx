import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import { getProduct, hasPrice, type Product } from "../data/products";
import type { Line } from "./whatsapp";

export interface CartItem { id: string; qty: number; variation?: string }
const KEY = "rc-cart-v1";
const MAX_QTY = 99;
const k = (i: { id: string; variation?: string }) => `${i.id}|${i.variation ?? ""}`;

type Action =
  | { type: "load"; items: CartItem[] }
  | { type: "add"; item: CartItem }
  | { type: "qty"; key: string; qty: number }
  | { type: "remove"; key: string }
  | { type: "clear" };

function reducer(state: CartItem[], a: Action): CartItem[] {
  switch (a.type) {
    case "load": return a.items;
    case "add": {
      const ex = state.find((s) => k(s) === k(a.item));
      if (ex) return state.map((s) => (s === ex ? { ...s, qty: Math.min(MAX_QTY, s.qty + a.item.qty) } : s));
      return [...state, { ...a.item, qty: Math.min(MAX_QTY, a.item.qty) }];
    }
    case "qty": return state.map((s) => (k(s) === a.key ? { ...s, qty: Math.max(1, Math.min(MAX_QTY, a.qty)) } : s));
    case "remove": return state.filter((s) => k(s) !== a.key);
    case "clear": return [];
  }
}
function sanitize(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const out: CartItem[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const { id, qty, variation } = r as Record<string, unknown>;
    if (typeof id !== "string" || typeof qty !== "number") continue;
    const p = getProduct2(id);
    if (!p || p.availability === "soldout" || !hasPrice(p)) continue; // unpriced products can never be in the bag
    const v = typeof variation === "string" && p.variations?.some((x) => x.id === variation) ? variation : undefined;
    out.push({ id, qty: Math.max(1, Math.min(MAX_QTY, Math.floor(qty))), variation: v });
  }
  return out;
}
import { products } from "../data/products";
const getProduct2 = (id: string) => products.find((p) => p.id === id);
export { getProduct };

interface CartCtx {
  items: CartItem[];
  lines: Line[];
  count: number;
  subtotal: number;
  add: (p: Product, qty: number, variation?: string) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  keyOf: (i: { id: string; variation?: string }) => string;
  drawer: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  pulse: number;
}
const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(reducer, []);
  const [ready, setReady] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    try { dispatch({ type: "load", items: sanitize(JSON.parse(localStorage.getItem(KEY) || "[]")) }); } catch { /* ignore */ }
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) { try { dispatch({ type: "load", items: sanitize(JSON.parse(e.newValue || "[]")) }); } catch { /* ignore */ } }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* storage unavailable */ }
  }, [items, ready]);

  const add = useCallback((p: Product, qty: number, variation?: string) => {
    if (!hasPrice(p)) return;
    dispatch({ type: "add", item: { id: p.id, qty, variation } });
    setPulse((n) => n + 1);
  }, []);
  const value = useMemo<CartCtx>(() => {
    const lines: Line[] = items.flatMap((i) => {
      const product = getProduct2(i.id);
      return product ? [{ product, qty: i.qty, variation: i.variation }] : [];
    });
    return {
      items, lines,
      count: items.reduce((s, i) => s + i.qty, 0),
      subtotal: lines.reduce((s, l) => s + (hasPrice(l.product) ? l.product.price * l.qty : 0), 0),
      add,
      setQty: (key, qty) => dispatch({ type: "qty", key, qty }),
      remove: (key) => dispatch({ type: "remove", key }),
      clear: () => dispatch({ type: "clear" }),
      keyOf: k, drawer,
      openDrawer: () => setDrawer(true), closeDrawer: () => setDrawer(false), pulse,
    };
  }, [items, add, drawer, pulse]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useCart = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("CartProvider missing");
  return v;
};
