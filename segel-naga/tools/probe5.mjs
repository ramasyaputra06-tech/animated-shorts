import { openPage } from "./stills.mjs";
const { srv, browser, page } = await openPage("");
const o = await page.evaluate(() => { const out = []; const v = new window.THREE_V();
  for (const y of [0.75, 0.85, 0.95, 1.05]) for (const z of [0.3, 0.4, 0.5]) for (const sx of [0.066, 0.1]) { window.STORY.tea.cupLocal = [0, y, z]; window.__sx = sx; window.scanFrame(45 * 60);
    const C = window.CH.nenek, cup = window.DBG.cupG2.getWorldPosition(new window.THREE_V()); C.S.handL.getWorldPosition(v); const dl = v.distanceTo(cup); C.S.handR.getWorldPosition(v); const dr = v.distanceTo(cup);
    out.push([y, z, sx, +dl.toFixed(3), +dr.toFixed(3)]); } return out; });
console.log(o.map((r) => r.join(" ")).join("\n")); await browser.close(); srv.close();
