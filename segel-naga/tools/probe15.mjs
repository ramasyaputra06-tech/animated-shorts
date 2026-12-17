import { openPage } from "./stills.mjs";
const { srv, browser, page } = await openPage("");
const o = await page.evaluate(() => { const out = []; for (const n of [3000, 3300, 3480]) { const r = window.scanFrame(n); const c = r.chenyu, s = r.s0, s1 = r.s1;
  out.push(`${n} cy=${c.slice(0,4)} s0=${s.slice(0,4)} s0L=${s.slice(7,10)} s1=${s1.slice(0,4)} s1R=${s1.slice(4,7)}`); } return out; });
console.log(o.join("\n")); await browser.close(); srv.close();
