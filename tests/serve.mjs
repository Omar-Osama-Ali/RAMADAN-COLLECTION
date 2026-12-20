// Tiny static server that behaves like GitHub Pages: serves dist/ under /RAMADAN-COLLECTION/, directory index, 404.html fallback.
import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const root = path.resolve(import.meta.dirname, "../dist"), BASE = process.env.VITE_BASE?.replace(/\/$/, "") ?? "/RAMADAN-COLLECTION";
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".woff2": "font/woff2", ".txt": "text/plain", ".xml": "application/xml", ".webmanifest": "application/manifest+json" };
export function serve(port = 4173) {
  return new Promise((res) => { const s = http.createServer((req, rs) => {
    let p = decodeURIComponent(req.url.split("?")[0]);
    if (p === BASE) { rs.writeHead(301, { location: BASE + "/" }); return rs.end(); }
    const notFound = () => { rs.writeHead(404, { "content-type": types[".html"] }); rs.end(fs.readFileSync(path.join(root, "404.html"))); };
    if (!p.startsWith(BASE + "/")) return notFound();
    let f = path.join(root, p.slice(BASE.length));
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
    if (!fs.existsSync(f)) return notFound();
    rs.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(rs);
  }).listen(port, () => res(s)); });
}
if (import.meta.url === `file://${process.argv[1]}`) { await serve(); console.log("http://localhost:4173" + BASE + "/"); }
