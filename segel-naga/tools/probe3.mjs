import { openPage } from "./stills.mjs";
const [ep, ...ts] = process.argv.slice(2);
const { srv, browser, page } = await openPage(ep || "");
for (const t of ts) { const o = await page.evaluate((n) => { const r = window.scanFrame(n); const sh = window.STORY.shots.find((s) => s.id === r.shot); const c = window.camAt(sh, n / 60), raw = sh.path;
  const near = Object.entries(r).filter(([k, v]) => Array.isArray(v)).map(([k, v]) => [k, +Math.hypot(v[0] - c.pos[0], v[1] + 1.4 - c.pos[1], v[2] - c.pos[2]).toFixed(2)]).sort((a, b) => a[1] - b[1]).slice(0, 3);
  return { shot: r.shot, cam: c.pos.map((x) => +x.toFixed(2)), near }; }, Math.round(parseFloat(t) * 60)); console.log(t, JSON.stringify(o)); }
await browser.close(); srv.close();
