import { openPage } from "./stills.mjs";
const { srv, browser, page } = await openPage("");
const o = await page.evaluate(() => { const V = window.THREE_V, out = {}; for (const t of [22, 73.4, 76.3]) { window.scanFrame(Math.round(t * 60)); const D = window.DBG;
  const n = new V(0, 0, 1).applyQuaternion(D.crescent.quaternion), up = new V(0, 1, 0).applyQuaternion(D.pinG.getWorldQuaternion(new window.THREE_Q()));
  out[t] = { cres: D.crescent.position.toArray().map((x) => +x.toFixed(3)), cresN: n.toArray().map((x) => +x.toFixed(2)), pin: D.pinG.position.toArray().map((x) => +x.toFixed(3)), pinUp: up.toArray().map((x) => +x.toFixed(2)), pinFwd: new V(0, 0, 1).applyQuaternion(D.pinG.quaternion).toArray().map((x) => +x.toFixed(2)) }; } return out; });
console.log(JSON.stringify(o, null, 0)); await browser.close(); srv.close();
