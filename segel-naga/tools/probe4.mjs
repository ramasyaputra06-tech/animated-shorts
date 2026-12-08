import { openPage } from "./stills.mjs";
const { srv, browser, page } = await openPage("");
const o = await page.evaluate(() => { const r = window.scanFrame(Math.round(45 * 60)); const D = window.DBG, v = new window.THREE_V();
  const sol = (window.SOLIDS_DBG || []).filter((S) => S.max[0] > 1.5 && S.min[0] < 3.5 && S.max[2] > -7 && S.min[2] < -4).map((S) => [S.tag, S.min.map((x) => +x.toFixed(2)), S.max.map((x) => +x.toFixed(2))]);
  return { nenek: r.nenek, cup: D.cupG2.getWorldPosition(v).toArray(), sol, ns: window.CH.nenek.S.upper.getWorldPosition(v).toArray() }; });
console.log(JSON.stringify(o)); await browser.close(); srv.close();
