import { createContext, useContext, useMemo, type ReactNode } from "react";
import { ar, en, type Strings } from "../i18n/strings";
import type { Lang, L10n } from "../data/products";

export interface I18n {
  lang: Lang;
  dir: "rtl" | "ltr";
  t: Strings;
  /** build an internal href for the current language, e.g. path("/shop") */
  path: (p: string) => string;
  /** same page in the other language */
  switchPath: (currentPath: string) => string;
  l: (v: L10n) => string;
}
const Ctx = createContext<I18n | null>(null);

export const langFromPath = (pathname: string): Lang =>
  pathname === "/en" || pathname.startsWith("/en/") ? "en" : "ar";
export const stripLang = (pathname: string) => {
  const p = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
  return p.length > 1 ? p.replace(/\/$/, "") : p;
};
export const withLang = (lang: Lang, p: string) =>
  lang === "en" ? (p === "/" ? "/en" : `/en${p}`) : p;

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const value = useMemo<I18n>(
    () => ({
      lang,
      dir: lang === "ar" ? "rtl" : "ltr",
      t: lang === "ar" ? ar : en,
      path: (p) => withLang(lang, p),
      switchPath: (cur) => withLang(lang === "ar" ? "en" : "ar", stripLang(cur) + ""),
      l: (v) => v[lang],
    }),
    [lang],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useI18n = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("I18nProvider missing");
  return v;
};
