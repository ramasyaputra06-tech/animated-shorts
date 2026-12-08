import { openPage } from "./stills.mjs";
const { srv, browser, page } = await openPage("");
const o = await page.evaluate(() => { const V = window.THREE_V, out = []; for (let a = -3; a <= 3.01; a += 0.5) { window.STORY.wrist.ang = a; window.scanFrame(22 * 60); const D = window.DBG;
  out.push([a, new V(0, 0, 1).applyQuaternion(D.crescent.quaternion).toArray().map((x) => +x.toFixed(2))]); } return out; });
console.log(JSON.stringify(o)); await browser.close(); srv.close();
