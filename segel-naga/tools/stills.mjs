// Gambar diam (pengganti scripts/stills.sh dari skill stickman-3d-shorts).
// Pakai: node tools/stills.mjs <ep> <out_dir> <t1> [t2 ...]      (t = detik, mis. 12.5)
//        node tools/stills.mjs 2 out/stills 1.0 5.2 --nocap
import { chromium } from "playwright";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "project");
const args = process.argv.slice(2), flags = args.filter((a) => a.startsWith("--")), pos = args.filter((a) => !a.startsWith("--"));
const [ep, outDir, ...times] = pos;
const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".ttf": "font/ttf", ".png": "image/png", ".jpg": "image/jpeg" };
export function serve(root) {
  return new Promise((res) => { const s = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split("?")[0]));
    fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" }); r.end(d); }); });
    s.listen(0, () => res(s)); });
}
export async function openPage(ep, extra = "") {
  const srv = await serve(ROOT);
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on("pageerror", (e) => console.error("PAGE ERROR:", e.message));
  page.on("console", (m) => { if (m.type() === "error") console.error("console:", m.text()); });
  await page.goto(`http://localhost:${srv.address().port}/index.html?ep=${ep}${extra}`);
  await page.waitForFunction(() => window.READY === true, null, { timeout: 300000 });
  return { srv, browser, page };
}
if (process.argv[1] && process.argv[1].endsWith("stills.mjs")) {
  fs.mkdirSync(outDir, { recursive: true });
  const { srv, browser, page } = await openPage(ep, flags.includes("--nocap") ? "&nocap" : "");
  for (const tt of times) { const n = Math.round(parseFloat(tt) * 60);
    await page.evaluate((n) => window.renderFrame(n), n);
    const f = path.join(outDir, `ep${ep}_${String(n).padStart(5, "0")}.png`);
    await (await page.$("canvas")).screenshot({ path: f }); console.log(f); }
  await browser.close(); srv.close();
}
