import { openPage } from "./stills.mjs";
const [ep, ...ts] = process.argv.slice(2);
const { srv, browser, page } = await openPage(ep || "");
for (const t of ts) { const o = await page.evaluate((n) => { window.scanFrame(n); const D = window.DBG, f = (m) => m.visible ? m.getWorldPosition(new window.THREE_V()).toArray().map((x) => +x.toFixed(3)) : null;
  return Object.fromEntries(Object.entries(D).map(([k, m]) => [k, f(m)])); }, Math.round(parseFloat(t) * 60)); console.log(t, JSON.stringify(o)); }
await browser.close(); srv.close();
