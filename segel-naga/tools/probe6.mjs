import { openPage } from "./stills.mjs";
const { srv, browser, page } = await openPage("");
const o = await page.evaluate(() => { const out = []; for (let n = 2355; n < 2370; n++) { const r = window.scanFrame(n); out.push([n, ...r.bibirong.slice(4, 7), ...window.DBG.potG.position.toArray().map((x) => +x.toFixed(3))]); } return out; });
console.log(o.map((r) => r.join(" ")).join("\n")); await browser.close(); srv.close();
