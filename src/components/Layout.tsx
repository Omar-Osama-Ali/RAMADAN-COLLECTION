import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useI18n, stripLang } from "../lib/i18n";
import { useCart } from "../lib/cart";
import { SITE, asset, routerBase, waLink, telLink } from "../lib/site";
import { generalMessage } from "../lib/whatsapp";
import { money } from "../lib/text";
import { searchProducts } from "../lib/search";
import { CATALOG_UPDATED, hasPrice, visibleCategories } from "../data/products";
import { Button, ComboBox, Dialog, ExtButton, Icon, IconButton, LinkButton, Quantity, useToast, type Suggestion } from "./ui";
import { Logo } from "./Logo";
import { Pic } from "./Media";
import { PayNote } from "./PayNote";

import announcementDefault from "../../public/config/announcement.json";
/* ---------- announcement (editable at /config/announcement.json, no rebuild) ---------- */
interface Ann { visible: boolean; text: { ar: string; en: string }; closesAt: string | null }
export function AnnouncementBar() {
  const { lang, t } = useI18n();
  // The committed config is baked in so the bar is part of the prerendered HTML (no layout shift); the live file still overrides it.
  const [ann, setAnn] = useState<Ann | null>(announcementDefault as Ann);
  const [now, setNow] = useState<number | null>(null); // time-dependent parts appear only after mount (keeps hydration identical)
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let live = true;
    fetch(asset("config/announcement.json"), { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).then((j) => live && j && setAnn(j)).catch(() => {});
    setNow(Date.now());
    try { if (sessionStorage.getItem("rc-ann-hidden") === "1") setHidden(true); } catch { /* ignore */ }
    const id = window.setInterval(() => setNow(Date.now()), 30000);
    return () => { live = false; window.clearInterval(id); };
  }, []);
  if (!ann || !ann.visible || hidden) return null;
  const end = ann.closesAt ? Date.parse(ann.closesAt) : NaN;
  const hasEnd = Number.isFinite(end);
  if (hasEnd && now !== null && end <= now) return null;
  let when = "", left = "";
  if (hasEnd) {
    const loc = lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB";
    when = new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", timeZone: "Africa/Cairo" }).format(end);
    const mins = now === null ? -1 : Math.max(0, Math.floor((end - now) / 60000));
    const d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60;
    left = mins < 0 ? "" : [d ? `${d}${t.ann.d}` : "", d || h ? `${h}${t.ann.h}` : "", `${m}${t.ann.m}`].filter(Boolean).join(" ");
  }
  return (
    <div className="ann" role="region" aria-label={t.ann.closes}>
      <p>
        <span>{ann.text[lang]}</span>
        {hasEnd && <strong> {t.ann.closes}: <time dateTime={ann.closesAt!}>{when}</time> · {t.ann.left}: <span className="num" style={{ display: "inline-block", minWidth: "7ch" }}>{left}</span></strong>}
      </p>
      <button type="button" className="ann__x" aria-label={t.ann.dismiss} onClick={() => { setHidden(true); try { sessionStorage.setItem("rc-ann-hidden", "1"); } catch { /* ignore */ } }}><Icon name="close" size={16} /></button>
    </div>
  );
}

/* ---------- theme ---------- */
function ThemeToggle() {
  const { t } = useI18n();
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  useEffect(() => { setTheme((document.documentElement.getAttribute("data-theme") as "dark" | "light") || "dark"); }, []);
  const flip = () => {
    const n = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", n);
    try { localStorage.setItem("rc-theme", n); } catch { /* ignore */ }
    setTheme(n);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", n === "dark" ? "#1D2025" : "#F5E5C9");
  };
  return (
    <button type="button" className="iconbtn theme" onClick={flip} aria-label={theme === "dark" ? t.nav.themeLight : t.nav.themeDark} title={t.nav.theme}>
      <Icon name="sun" className="theme__sun" /><Icon name="moon" className="theme__moon" />
    </button>
  );
}

/* ---------- site search dialog ---------- */
function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, l, lang, path } = useI18n();
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const sugg: Suggestion[] = q.trim() ? searchProducts(q, lang).slice(0, 6).map((p) => ({ id: p.id, label: l(p.name), hint: hasPrice(p) ? money(p.price, lang) : t.product.contactShort, href: path(`/product/${p.slug}`), img: <span className="combo__thumb"><Pic k={p.images[0]} alt="" sizes="44px" /></span> })) : [];
  const go = (query: string) => { onClose(); nav(`${path("/shop")}${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`); };
  return (
    <Dialog open={open} onClose={onClose} title={t.shop.searchLabel} variant="sheet">
      <ComboBox label={t.shop.searchLabel} placeholder={t.shop.search} value={q} onChange={setQ} onSubmit={go} autoFocus
        onPick={(s) => { onClose(); nav(s.href!); }} suggestions={sugg} clearLabel={t.shop.clear} listLabel={t.shop.suggestions} emptyLabel={t.shop.noSuggestions} />
    </Dialog>
  );
}

/* ---------- header ---------- */
export function Header() {
  const { t, lang, path, switchPath } = useI18n();
  const { count, openDrawer, pulse } = useCart();
  const loc = useLocation();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  useEffect(() => setMenu(false), [loc.pathname]);
  const links: [string, string][] = [["/", t.nav.home], ["/shop", t.nav.shop], ["/#categories", t.nav.categories], ["/about", t.nav.about], ["/contact", t.nav.contact]];
  // plain <a> (full reload in the other language) → must include the deploy sub-folder itself
  // the query string is added after mount so the prerendered HTML and the first client render match
  const [qs, setQs] = useState("");
  useEffect(() => setQs(loc.search), [loc.search]);
  const other = (routerBase ?? "") + switchPath(loc.pathname) + qs;
  const items = (cb?: () => void) => links.map(([to, label]) => (
    to.includes("#")
      ? <Link key={to} to={path("/") + "#categories"} onClick={cb} className="nav__a">{label}</Link>
      : <NavLink key={to} to={path(to)} end={to === "/"} onClick={cb} className={({ isActive }) => `nav__a${isActive ? " is-active" : ""}`}>{label}</NavLink>
  ));
  return (
    <header className="hdr">
      <div className="hdr__in">
        <Link to={path("/")} className="hdr__logo" aria-label={`${SITE.name} — ${t.nav.home}`}><Logo /></Link>
        <nav className="nav" aria-label={t.nav.main}>{items()}</nav>
        <div className="hdr__tools">
          <IconButton icon="search" label={t.nav.search} onClick={() => setSearch(true)} />
          <span className="hdr__theme"><ThemeToggle /></span>
          <a className="lang hdr__lang" href={other} hrefLang={lang === "ar" ? "en" : "ar"} lang={lang === "ar" ? "en" : "ar"} aria-label={t.nav.langLabel}><Icon name="globe" size={18} /><span>{t.nav.langSwitch}</span></a>
          <button type="button" className="iconbtn cartbtn" data-cart-target aria-label={`${t.nav.cart}${count ? `: ${t.cart.items(count)}` : ""}`} onClick={openDrawer}>
            <Icon name="bag" />
            {count > 0 && <span key={pulse} className="cartbtn__n num">{count}</span>}
          </button>
          <IconButton className="hdr__burger" icon="menu" label={t.nav.menu} aria-haspopup="dialog" onClick={() => setMenu(true)} />
        </div>
      </div>
      <Dialog open={menu} onClose={() => setMenu(false)} title={t.nav.menu} variant="drawer">
        <nav className="mnav" aria-label={t.nav.main}>{items(() => setMenu(false))}</nav>
        <div className="mtools">
          <ThemeToggle />
          <a className="lang" href={other} hrefLang={lang === "ar" ? "en" : "ar"} lang={lang === "ar" ? "en" : "ar"} aria-label={t.nav.langLabel}><Icon name="globe" size={18} /><span>{t.nav.langSwitch}</span></a>
        </div>
        <ExtButton variant="primary" icon="wa" block href={waLink(generalMessage(lang))} target="_blank" rel="noopener noreferrer">{t.hero.wa}</ExtButton>
      </Dialog>
      <SearchDialog open={search} onClose={() => setSearch(false)} />
    </header>
  );
}

/* ---------- cart drawer ---------- */
export function CartDrawer() {
  const { t, l, lang, path } = useI18n();
  const c = useCart();
  const toast = useToast();
  const nav = useNavigate();
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <Dialog open={c.drawer} onClose={c.closeDrawer} title={`${t.cart.title}${c.count ? ` (${c.count})` : ""}`} variant="drawer">
        {c.lines.length === 0 ? (
          <div className="empty"><Icon name="bag" size={40} /><h3>{t.cart.empty}</h3><p>{t.cart.emptyText}</p>
            <LinkButton to={path("/shop")} variant="primary" onClick={c.closeDrawer}>{t.cart.continue}</LinkButton></div>
        ) : (
          <>
            <ul className="lines">
              {c.lines.map((ln, i) => {
                const key = c.keyOf({ id: ln.product.id, variation: ln.variation });
                const v = ln.variation && ln.product.variations?.find((x) => x.id === ln.variation);
                return (
                  <li key={key} className="line" style={{ ["--i" as string]: i }}>
                    <Link to={path(`/product/${ln.product.slug}`)} onClick={c.closeDrawer} className="line__img"><Pic k={ln.product.images[0]} alt={l(ln.product.alts[0])} sizes="72px" /></Link>
                    <div className="line__main">
                      <Link to={path(`/product/${ln.product.slug}`)} onClick={c.closeDrawer} className="line__name">{l(ln.product.name)}</Link>
                      {v && <p className="line__var">{l(v.label)}</p>}
                      <p className="price"><span className="price__n">{money(ln.product.price ?? 0, lang)}</span> <span className="price__u">{t.unit[ln.product.priceUnit]}</span></p>
                      <div className="line__row">
                        <Quantity value={ln.qty} onChange={(n) => c.setQty(key, n)} />
                        <button type="button" className="linkbtn" onClick={() => { c.remove(key); toast(t.cart.removed, "trash"); }}><Icon name="trash" size={16} />{t.cart.remove}</button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="cartfoot">
              <div className="sub"><span>{t.cart.subtotal}</span><strong className="price__n">{money(c.subtotal, lang)}</strong></div>
              <PayNote compact />
              <p className="muted small">{t.cart.saved}</p>
              <Button variant="primary" size="lg" block icon="wa" onClick={() => { c.closeDrawer(); nav(path("/checkout")); }}>{t.cart.checkout}</Button>
              <div className="cartfoot__row">
                <Button variant="quiet" onClick={c.closeDrawer}>{t.cart.continue}</Button>
                <Button variant="quiet" onClick={() => setConfirm(true)}>{t.cart.clear}</Button>
              </div>
            </div>
          </>
        )}
      </Dialog>
      <Dialog open={confirm} onClose={() => setConfirm(false)} title={t.cart.confirmClear} variant="center">
        <p>{t.cart.confirmClearText}</p>
        <div className="dlg__actions">
          <Button variant="outline" onClick={() => setConfirm(false)}>{t.cart.cancel}</Button>
          <Button variant="primary" onClick={() => { c.clear(); setConfirm(false); toast(t.cart.cleared, "trash"); }}>{t.cart.confirm}</Button>
        </div>
      </Dialog>
    </>
  );
}

/* ---------- footer ---------- */
export function Footer() {
  const { t, l, lang, path } = useI18n();
  const upd = new Intl.DateTimeFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(CATALOG_UPDATED));
  return (
    <footer className="ftr">
      <div className="wrap ftr__grid">
        <div className="ftr__brand">
          <Link to={path("/")} aria-label={t.nav.home}><Logo /></Link>
          <p className="ftr__tag">{SITE.tagline[lang]}</p>
          <ExtButton variant="outline" icon="wa" href={waLink(generalMessage(lang))} target="_blank" rel="noopener noreferrer">{t.hero.wa}</ExtButton>
        </div>
        <nav aria-label={t.footer.nav}><h2 className="ftr__h">{t.footer.nav}</h2>
          <ul><li><Link to={path("/")}>{t.nav.home}</Link></li><li><Link to={path("/shop")}>{t.nav.shop}</Link></li><li><Link to={path("/about")}>{t.nav.about}</Link></li><li><Link to={path("/contact")}>{t.nav.contact}</Link></li></ul></nav>
        <nav aria-label={t.footer.cats}><h2 className="ftr__h">{t.footer.cats}</h2>
          <ul>{visibleCategories().map((c) => <li key={c.id}><Link to={`${path("/shop")}?cat=${c.id}`}>{l(c.name)}</Link></li>)}</ul></nav>
        <div><h2 className="ftr__h">{t.footer.contact}</h2>
          <ul><li><a href={telLink} dir="ltr" className="num">{SITE.phoneDisplay}</a></li><li><a href={waLink(generalMessage(lang))} target="_blank" rel="noopener noreferrer">{t.ui.wa}</a></li></ul>
          <p className="muted small">{t.footer.social}</p></div>
        <nav aria-label={t.footer.legal}><h2 className="ftr__h">{t.footer.legal}</h2>
          <ul><li><Link to={path("/privacy")}>{t.legal.privacy}</Link></li><li><Link to={path("/terms")}>{t.legal.terms}</Link></li><li><Link to={path("/refund")}>{t.legal.refund}</Link></li></ul></nav>
      </div>
      <div className="wrap ftr__base">
        <p>© {new Date().getFullYear()} {SITE.name}. {t.footer.rights}</p>
        <p className="ftr__credit"><a href="https://omar-osama-ali.github.io/" target="_blank" rel="noopener noreferrer" aria-label={t.footer.creditLabel}>{t.footer.credit}</a></p>
        <p className="muted">{t.footer.updated}: <time dateTime={CATALOG_UPDATED}>{upd}</time></p>
      </div>
    </footer>
  );
}

/* ---------- floating helpers ---------- */
export function Floating() {
  const { t, lang } = useI18n();
  const [y, setY] = useState(0);
  const bar = useRef<HTMLDivElement>(null);
  const ticking = useRef(false);
  const onScroll = useCallback(() => {
    if (ticking.current) return;
    ticking.current = true;
    requestAnimationFrame(() => {
      ticking.current = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setY(window.scrollY);
      bar.current?.style.setProperty("--p", String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
    });
  }, []);
  useEffect(() => { onScroll(); window.addEventListener("scroll", onScroll, { passive: true }); return () => window.removeEventListener("scroll", onScroll); }, [onScroll]);
  return (
    <>
      <div className="progress" ref={bar} role="progressbar" aria-label={t.ui.progress} aria-valuemin={0} aria-valuemax={100} aria-hidden="true"><i /></div>
      <aside aria-label={t.hero.wa}>
      <a className="fab fab--wa" href={waLink(generalMessage(lang))} target="_blank" rel="noopener noreferrer" aria-label={t.hero.wa}><Icon name="wa" size={26} /></a>
      <button type="button" className={`fab fab--top${y > 600 ? " is-on" : ""}`} aria-label={t.ui.top} tabIndex={y > 600 ? 0 : -1} onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}><Icon name="up" size={20} /></button>
      </aside>
    </>
  );
}

/** Scroll to top on route change (or to hash target). */
export function ScrollManager() {
  const loc = useLocation();
  useEffect(() => {
    if (loc.hash) { const el = document.getElementById(loc.hash.slice(1)); if (el) { el.scrollIntoView(); return; } }
    window.scrollTo(0, 0);
  }, [loc.pathname, loc.hash]);
  return null;
}
export function Shell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const loc = useLocation();
  const page = stripLang(loc.pathname);
  return (
    <div className="shell" data-page={page === "/" ? "home" : page.split("/")[1]}>
      <a className="skip" href="#main">{t.skip}</a>
      <AnnouncementBar />
      <Header />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
      <CartDrawer />
      <Floating />
    </div>
  );
}
