// node tools/probe.mjs <ep|""> <t1> [t2...]  -> camera + character positions at those times (dry pass)
import { openPage } from "./stills.mjs";
const [ep, ...ts] = process.argv.slice(2);
const { srv, browser, page } = await openPage(ep || "");
for (const t of ts) { const o = await page.evaluate((n) => { const r = window.scanFrame(n); const sh = window.STORY.shots.find((s) => s.id === r.shot); const c = window.camAt(sh, n / 60);
  return { ...r, cam: c.pos.map((x) => +x.toFixed(2)), look: c.look.map((x) => +x.toFixed(2)), qa: { cam: window.QA.cam.slice(-3), near: window.QA.near.slice(-2) } }; }, Math.round(parseFloat(t) * 60));
  console.log(t, JSON.stringify(o)); }
await browser.close(); srv.close();
