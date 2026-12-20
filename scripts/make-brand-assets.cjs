// Renders favicon PNGs + the social sharing image from the SVG/HTML sources. Needs Playwright (dev only).
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "..");
const F = (p) => "file://" + path.join(root, "node_modules/@fontsource-variable", p);
(async () => {
  const b = await chromium.launch();
  const svg = fs.readFileSync(path.join(root, "public/favicon.svg"), "utf8");
  for (const [name, size] of [["icon-192.png", 192], ["icon-512.png", 512], ["apple-touch-icon.png", 180], ["favicon-48.png", 48]]) {
    const p = await b.newPage({ viewport: { width: size, height: size } });
    await p.setContent(`<style>html,body{margin:0}svg{width:${size}px;height:${size}px;display:block}</style>${svg}`);
    await p.screenshot({ path: path.join(root, name === "favicon-48.png" ? "scripts/favicon-48.png" : "public/" + name), omitBackground: true });
    await p.close();
  }
  const hero = fs.readFileSync(path.join(root, "public/hero-lanterns.webp")).toString("base64");
  const html = `<!doctype html><meta charset=utf-8><style>
  @font-face{font-family:PF;src:url(${F("playfair-display/files/playfair-display-latin-wght-normal.woff2")});font-weight:100 900}
  @font-face{font-family:MS;src:url(${F("montserrat/files/montserrat-latin-wght-normal.woff2")});font-weight:100 900}
  @font-face{font-family:CA;src:url(${F("cairo/files/cairo-arabic-wght-normal.woff2")});font-weight:100 900}
  html,body{margin:0;width:1200px;height:630px;background:#1D2025;overflow:hidden}
  .w{position:relative;width:1200px;height:630px;background:radial-gradient(90% 100% at 80% 40%,#29313B,#1D2025 70%)}
  .img{position:absolute;inset-inline-end:0;top:0;width:560px;height:630px;background:url(data:image/webp;base64,${hero}) center/cover;-webkit-mask-image:linear-gradient(to right,transparent,#000 40%)}
  .t{position:absolute;left:72px;top:96px;width:600px;color:#F5E5C9}
  .k{font:600 20px MS;letter-spacing:.34em;color:#E3AA6F;display:flex;align-items:center;gap:16px}.k:before{content:"";width:48px;height:2px;background:#B57342}
  h1{font:600 64px/1.12 PF;margin:34px 0 28px}
  .ar{font:700 38px/1.4 CA;color:#E3AA6F;direction:rtl;text-align:left}
  .u{position:absolute;left:72px;bottom:56px;font:500 20px MS;letter-spacing:.2em;color:#B9AB93}
  </style><div class=w><div class=img></div><div class=t><div class=k>RAMADAN COLLECTION</div><h1>Bringing the Spirit of Ramadan Into Every Home.</h1><div class=ar>بنجيب روح رمضان لكل بيت</div></div><div class=u>ORDER ON WHATSAPP</div></div>`;
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const tmp = path.join(root, "scripts/.og.html"); fs.writeFileSync(tmp, html); await p.goto("file://" + tmp); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); fs.unlinkSync(tmp);
  await p.screenshot({ path: path.join(root, "public/og-image.jpg"), type: "jpeg", quality: 88 });
  await b.close();
})();
