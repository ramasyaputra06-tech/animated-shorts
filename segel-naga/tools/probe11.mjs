import { openPage } from "./stills.mjs";
const [a, b] = process.argv.slice(2).map(Number);
const { srv, browser, page } = await openPage("");
const o = await page.evaluate(([a, b]) => { const out = []; for (let n = a; n <= b; n++) { const r = window.scanFrame(n); const v = r.bibirong; const h = window.DBG.potG.position;
  const C = window.CHARS.find((c) => c.name === "bibirong"); out.push(`${(n / 60).toFixed(3)} hand=${v.slice(4, 7).map((x) => x.toFixed(3))} pot=${[h.x, h.y, h.z].map((x) => x.toFixed(3))} bodyRotX=${C.S.body.rotation.x.toFixed(3)} upper=${C.S.upper.rotation.x.toFixed(3)}`); } return out; }, [a, b]);
console.log(o.join("\n")); await browser.close(); srv.close();
