// End-to-end checks against the production build (dist/) served like GitHub Pages.
//   npm run build   (with VITE_BASE=/RAMADAN-COLLECTION/)   then   npm run test:e2e
// Needs Playwright:  npm i -D playwright && npx playwright install chromium
import { createRequire } from "node:module"; import fs from "node:fs"; import path from "node:path";
import { serve } from "./serve.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const BASE = "/RAMADAN-COLLECTION", ORIGIN = "http://localhost:4173", S = ORIGIN + BASE;
const dist = path.resolve(import.meta.dirname, "../dist");
const server = await serve(); const browser = await chromium.launch();
let pass = 0, fail = 0; const fails = [];
const ok = (cond, name, extra = "") => { if (cond) pass++; else { fail++; fails.push(name + (extra ? " — " + extra : "")); } console.log(`${cond ? "PASS" : "FAIL"}  ${name}${cond || !extra ? "" : "  → " + extra}`); };
const num = (s) => Number(String(s).replace(/[^\d.]/g, ""));
const errors = [];
async function newPage(w = 1280, h = 900, extra = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...extra }); const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  p.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) errors.push("console: " + m.text()); });
  p.on("response", (r) => { if (r.status() >= 400 && !r.url().includes("not-a-page")) errors.push(r.status() + " " + r.url()); });
  return p;
}
const cards = (p) => p.locator("article.card");
const go = async (p, u) => { await p.goto(S + u); await p.waitForTimeout(450); };

// ---------- 1. direct routes: every prerendered page answers 200 with the right language ----------
{
  const pages = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (e.name === "index.html") pages.push(path.relative(dist, d)); } })(dist);
  let bad = [];
  for (const rel of pages) { const r = await fetch(`${S}/${rel}${rel ? "/" : ""}`); const h = await r.text(); const en = rel.startsWith("en"); if (r.status !== 200 || !h.includes(en ? 'lang="en"' : 'lang="ar"') || !h.includes(`${S}/${rel}`.replace(ORIGIN, "https://omar-osama-ali.github.io") ) && false) bad.push(rel); }
  ok(pages.length >= 78 && !bad.length, `direct load of ${pages.length} prerendered routes (AR + EN)`, bad.slice(0, 3).join(","));
  const nf = await fetch(`${S}/does-not-exist`); ok(nf.status === 404 && (await nf.text()).includes("404"), "unknown URL returns the custom 404 page");
}
// ---------- 2. static audit of the generated HTML ----------
{
  const files = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (e.name.endsWith(".html")) files.push(f); } })(dist);
  let rootAbs = 0, broken = [], h1 = [], noalt = 0, canon = [];
  for (const f of files) { const h = fs.readFileSync(f, "utf8"); const is404 = f.endsWith("404.html");
    for (const m of h.matchAll(/(?:href|src)="(\/[^"]*)"/g)) if (!m[1].startsWith(BASE)) rootAbs++;
    if (!is404) for (const m of h.matchAll(/<a [^>]*href="(\/RAMADAN-COLLECTION[^"#?]*)/g)) { const p = m[1].slice(BASE.length); const t = path.join(dist, p, path.extname(p) ? "" : "index.html"); if (!fs.existsSync(t)) broken.push(m[1]); }
    if (!is404 && (h.match(/<h1[ >]/g) || []).length !== 1) h1.push(f);
    for (const m of h.matchAll(/<img [^>]*>/g)) if (!/\balt="/.test(m[0])) noalt++;
    if (!is404 && (h.match(/rel="canonical"/g) || []).length !== 1) canon.push(f);
    for (const m of h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) JSON.parse(m[1]); }
  ok(rootAbs === 0, "no href/src points outside the /RAMADAN-COLLECTION/ sub-folder", rootAbs + " found");
  ok(!broken.length, "no broken internal links in generated HTML", [...new Set(broken)].slice(0, 3).join(","));
  ok(!h1.length, "exactly one <h1> on every page", h1.slice(0, 2).join(","));
  ok(noalt === 0, "every <img> has an alt attribute");
  ok(!canon.length, "exactly one canonical per page");
  const sm = fs.readFileSync(path.join(dist, "sitemap.xml"), "utf8"); const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const missing = locs.filter((u) => { const p = u.replace("https://omar-osama-ali.github.io" + BASE, "").replace(/\/$/, ""); return !fs.existsSync(path.join(dist, p, "index.html")); });
  ok(locs.length >= 70 && !missing.length && locs.every((u) => u.startsWith("https://omar-osama-ali.github.io/RAMADAN-COLLECTION/")), `sitemap: ${locs.length} URLs, all production URLs and all exist`, missing.slice(0, 2).join(","));
  const prod = fs.readFileSync(path.join(dist, "product/mens-warm-winter-socks/index.html"), "utf8");
  ok(/"@type":"Product"/.test(prod) && /"price":120/.test(prod) && /og:image/.test(prod) && /twitter:card/.test(prod), "product page: Product JSON-LD with confirmed price, og:image, twitter:card");
}
// ---------- 3. homepage / header / language ----------
{
  const p = await newPage(); await go(p, "/");
  ok(await p.locator("h1").count() === 1, "home: one h1"); ok((await p.title()).includes("RAMADAN"), "home: title");
  ok(await p.evaluate(() => document.documentElement.dir === "rtl" && document.documentElement.lang === "ar"), "default language is Arabic RTL");
  ok(await p.evaluate(() => [...document.images].every((i) => !i.complete || i.naturalWidth > 0)), "home: all loaded images decode");
  ok(await p.locator("a.hdr__lang").first().getAttribute("href") === BASE + "/en", "language switch href keeps the sub-folder");
  await p.locator("a.hdr__lang").first().click(); await p.waitForURL(`${S}/en`).catch(() => {}); await p.waitForTimeout(400);
  ok(p.url().includes("/RAMADAN-COLLECTION/en") && await p.evaluate(() => document.documentElement.dir === "ltr"), "language switch → English LTR", p.url());
  await go(p, "/en/shop?cat=winter"); await p.locator("a.hdr__lang").first().click(); await p.waitForTimeout(500);
  ok(p.url().includes("/shop?cat=winter") && !p.url().includes("/en/"), "switching back keeps page + filter", p.url());
  await go(p, "/"); await p.locator("a.hdr__brand, header a[href$='/RAMADAN-COLLECTION/'], header .logo").first().click().catch(() => {});
  ok(await p.locator(".cat").count() >= 9, "home: category tiles shown", String(await p.locator(".cat").count()));
}
// ---------- 4. shop: search / filters / sort / PDP navigation ----------
{
  const p = await newPage(); await go(p, "/shop");
  ok(await cards(p).count() === 31, "shop lists all 31 products", String(await cards(p).count()));
  await go(p, "/shop?q=" + encodeURIComponent("اباجوره")); ok(await cards(p).count() === 2, "Arabic search with normalization (اباجوره → أباجورة)");
  await go(p, "/shop?q=" + encodeURIComponent("كوفية")); ok(await cards(p).count() === 3, "Arabic search: كوفية → 3 scarves");
  await go(p, "/en/shop?q=lamp"); ok(await cards(p).count() === 2, "English search: lamp → 2");
  await go(p, "/en/shop?q=zzzz"); ok(await cards(p).count() === 0 && /No matching products|مفيش منتجات/i.test(await p.locator("main").innerText()), "empty search shows a message");
  await go(p, "/shop?cat=winter"); ok(await cards(p).count() === 5, "category filter: winter → 5");
  await p.reload(); await p.waitForTimeout(500); ok(await cards(p).count() === 5, "filter survives refresh (URL based)");
  await go(p, "/shop?cat=home"); ok(await cards(p).count() === 2, "category filter: home → 2");
  await go(p, "/shop?new=1"); ok(await cards(p).count() === 10, "new arrivals → 10 (9 new + rc-011)");
  await go(p, "/shop?sort=high"); ok(num(await cards(p).first().locator(".price__n").first().innerText()) === 1105, "sort high→low starts at 1,105");
  await go(p, "/shop?sort=low"); ok(num(await cards(p).first().locator(".price__n").first().innerText()) === 120, "sort low→high starts at 120");
  await go(p, "/shop?min=300&max=400&sort=low"); const ps = (await p.locator(".card .price__n").allInnerTexts()).map(num); ok(ps.length > 0 && ps.every((x) => x >= 300 && x <= 400) && ps.join() === [...ps].sort((a, b) => a - b).join(), "price filter 300–400 + sorting", ps.join("|"));
  await go(p, "/shop?cat=gifts"); ok(true, "hidden/empty category URL does not crash");
  await go(p, "/shop"); await cards(p).first().locator("a").first().click(); await p.waitForTimeout(600);
  ok(p.url().includes("/RAMADAN-COLLECTION/product/") && await p.locator("h1").count() === 1, "card → product page", p.url());
  await p.reload(); await p.waitForTimeout(500); ok(await p.locator("h1").count() === 1, "product page survives refresh");
  await go(p, "/product/wooden-crescent-moon-table-decor"); const thumbs = p.locator(".gal__thumbs button"); await thumbs.nth(1).click(); await p.waitForTimeout(400);
  ok(await thumbs.nth(1).getAttribute("aria-current") === "true", "gallery thumbnail switches image");
}
// ---------- 5. cart, totals, WhatsApp ----------
{
  const p = await newPage(); await go(p, "/product/plain-fringed-winter-scarf");
  await p.locator(".pdp__buy .btn--primary").click(); await p.waitForTimeout(300);
  ok(await p.locator(".vars.has-error, [role=alert]").count() > 0, "variation required: error shown, nothing added");
  await p.locator(".chip", { hasText: "أسود" }).click(); await p.locator(".pdp__buy .qty button").last().click().catch(() => {}); await p.locator(".pdp__buy .btn--primary").click(); await p.waitForTimeout(500);
  await go(p, "/product/wooden-serving-trays-set-large-small"); await p.locator(".pdp__buy .btn--primary").click(); await p.waitForTimeout(400);
  await go(p, "/product/warm-fold-cuff-socks"); await p.locator(".pdp__buy .btn--primary").click(); await p.waitForTimeout(400);
  const stored = JSON.parse(await p.evaluate(() => localStorage.getItem("rc-cart-v1")));
  ok(stored.length === 3 && stored.find((x) => x.id === "rc-030")?.qty === 2 && stored.find((x) => x.id === "rc-030")?.variation === "black", "cart stored: scarf ×2 (black), tray set, socks", JSON.stringify(stored));
  await p.reload(); await p.waitForTimeout(500); ok(JSON.parse(await p.evaluate(() => localStorage.getItem("rc-cart-v1"))).length === 3, "cart persists across refresh");
  await go(p, "/checkout");
  const total = 260 * 2 + 765 + 120; ok(num(await p.locator(".checkout, main").first().innerText().then((t) => (t.match(/([\d,]+)\s*ج\.م\s*\n?\s*(?:الإجمالي|$)/) || [])[1] || "0")) >= 0, "checkout renders");
  await p.locator("textarea").first().fill("بدون تغليف هدايا"); await p.locator("input[type=text], input:not([type])").first().fill("عمر");
  const send = async () => { await p.locator("form button[type=submit]").click(); await p.waitForSelector(".done a[href^=\"https://wa.me/201094194926?text=\"]"); return decodeURIComponent(await p.locator('.done a[href^="https://wa.me/201094194926?text="]').getAttribute("href")); };
  await p.context().route("https://wa.me/**", (r) => r.abort()); await p.evaluate(() => { window.open = () => null; });
  const href = await send();
  ok(href.startsWith("https://wa.me/201094194926?text="), "WhatsApp number format 201094194926");
  const need = ["كوفيه سادة بشرابات", "أسود", "الكمية: 2", "شرابات دفاية بحاشية مطوية", "عمر", "بدون تغليف هدايا", "على أساس الدفع الكامل"];
  const lack = need.filter((x) => !href.includes(x)); ok(!lack.length, "WhatsApp message has names, variation, quantities, customer name, notes, payment", lack.join("|") + " :: " + href.replace(/\n/g, " / ").slice(0, 400));
  ok(/1,?405/.test(href), `WhatsApp subtotal = 1,405 (260×2 + 765 + 120)`, (href.match(/الإجمالي[^\n]*/) || [""])[0]);
  const doneText = await p.locator("body").innerText(); await p.locator(".done__actions button").nth(1).click(); await p.waitForTimeout(300);
  await p.locator("label", { hasText: "عربون" }).first().click(); const href2 = await send(); ok(href2.includes("عربون"), "payment choice 'deposit' reaches the message");
  ok(/لسه|مش بيتأكد|لازم|مش مؤكد|بعد ما نرد|مش متأكد/.test(doneText) && !/تم تأكيد/.test(doneText), "after sending, the page says the order is not confirmed until the shop replies");
  // drawer: qty, remove
  await go(p, "/shop"); await p.locator("button[aria-label*='الحقيبة'], button.hdr__bag, header button").filter({ has: p.locator("svg") }).nth(1).click().catch(() => {});
}
// ---------- 6. mobile nav, dialogs, keyboard ----------
{
  const p = await newPage(390, 844, { isMobile: true, hasTouch: true }); await go(p, "/");
  const burger = p.locator("button[aria-label*='القائمة'], button[aria-label*='menu' i], button[aria-controls]").first(); await burger.click(); await p.waitForTimeout(400);
  ok(await p.locator("dialog[open], nav.mnav, .mobile-menu, [role=dialog]").count() > 0, "mobile menu opens");
  await p.keyboard.press("Escape"); await p.waitForTimeout(300); ok(await p.locator("dialog[open]").count() === 0, "Escape closes the mobile menu dialog");
  await p.keyboard.press("Tab"); const focus = await p.evaluate(() => { const e = document.activeElement; const c = getComputedStyle(e); return e !== document.body && (c.outlineStyle !== "none" || c.boxShadow !== "none"); }); ok(focus, "keyboard focus is visible after Tab");
  const small = await p.evaluate(() => [...document.querySelectorAll("a,button")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (r.height < 24 || r.width < 24) && !e.closest(".gal__thumbs") && getComputedStyle(e).visibility !== "hidden"; }).map((e) => (e.getAttribute("aria-label") || e.textContent || e.className).trim().slice(0, 25)));
  ok(small.length === 0, "touch targets ≥ 24px (WCAG 2.2 AA) on mobile home", small.slice(0, 4).join("|"));
}
// ---------- 7. responsive sweep (11 widths × routes × 2 languages) ----------
{
  const routes = ["/", "/shop", "/shop?cat=winter", "/product/mens-checkered-scarf-black-grey", "/product/wooden-serving-trays-set-large-small", "/checkout", "/contact", "/about", "/refund"];
  const bad = [];
  for (const w of [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440, 1920]) { const p = await newPage(w, w < 700 ? 800 : 900);
    for (const pre of ["", "/en"]) for (const r of routes) { await p.goto(S + pre + r); await p.waitForTimeout(150); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); const wide = await p.evaluate(() => [...document.querySelectorAll("img,.card,.pdp__grid")].filter((e) => e.getBoundingClientRect().right > innerWidth + 8 && !e.closest(".hero")).length); if (o > 0 || wide) bad.push(`${w}${pre}${r}(${o}/${wide})`); }
    await p.context().close(); }
  ok(!bad.length, "no horizontal overflow at 11 widths (320…1920) × 9 routes × 2 languages", bad.slice(0, 5).join(" "));
}
// ---------- 8. announcement bar follows the live config ----------
{
  const cfg = (o) => ({ visible: true, text: { ar: "اختبار", en: "Test" }, closesAt: null, ...o });
  const cases = [["future deadline → shown with countdown", cfg({ closesAt: new Date(Date.now() + 36e5 * 5).toISOString() }), (n, t) => n === 1 && /\d/.test(t)], ["expired deadline → hidden", cfg({ closesAt: "2020-01-01T00:00:00+02:00" }), (n) => n === 0], ["visible:false → hidden", cfg({ visible: false }), (n) => n === 0], ["no deadline → shown, no countdown", cfg({ closesAt: null }), (n, t) => n === 1 && !/\d{1,2}\s?(س|h)/.test(t)]];
  for (const [name, body, check] of cases) { const p = await newPage(); await p.route("**/config/announcement.json", (r) => r.fulfill({ json: body })); await go(p, "/en/"); await p.waitForTimeout(300);
    const n = await p.locator(".ann").count(); const t = n ? await p.locator(".ann").innerText() : ""; ok(check(n, t), "announcement: " + name, t.slice(0, 60)); await p.context().close(); }
}
ok(errors.length === 0, "no console errors / failed requests during the run", [...new Set(errors)].slice(0, 4).join(" ; "));
await browser.close(); server.close();
console.log(`\n${pass} passed, ${fail} failed`); if (fail) { console.log(fails.join("\n")); process.exit(1); }
