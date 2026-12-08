// per shot (0.2/0.6/0.9): screen-space head boxes of all characters (needs a rendered frame for real head positions)
import { openPage } from "./stills.mjs";
const only = process.argv.slice(2);
const { srv, browser, page } = await openPage("");
const o = await page.evaluate(async (only) => { const out = []; const S = window.STORY;
  for (const sh of S.shots) { if (only.length && !only.includes(sh.id)) continue; for (const f of [0.2, 0.6, 0.9]) { const t = sh.start + (sh.end - sh.start) * f, n = Math.round(t * 60);
    window.scanFrame(n); const cam = window.CAM; cam.updateMatrixWorld(); const V = window.THREE_V; const rows = [];
    for (const C of window.CHARS) { const k = C.name; if (!C.mesh.visible) continue;
      const w = new V(); C.S.head.getWorldPosition(w); w.y += 0.12; const d = w.distanceTo(cam.position); const p = w.clone().project(cam); if (p.z > 1) continue;
      const rN = 0.29 / (d * Math.tan(cam.fov * Math.PI / 360)); const x = p.x, y = p.y; if (Math.abs(x) - rN / 0.5625 > 1 || Math.abs(y) - rN > 1) continue;
      rows.push(`${k}(${x.toFixed(2)},${y.toFixed(2)} r${rN.toFixed(2)} d${d.toFixed(2)})`); }
    out.push(`${sh.id} t=${t.toFixed(2)} ${rows.join(" ")}`); } } return out; }, only);
console.log(o.join("\n")); await browser.close(); srv.close();
