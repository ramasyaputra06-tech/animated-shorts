// per shot (start/mid/end): characters whose head or body blocks the camera->look line, and camera->look distance
import { openPage } from "./stills.mjs";
const only = process.argv.slice(2);
const { srv, browser, page } = await openPage("");
const o = await page.evaluate((only) => { const out = []; const S = window.STORY;
  for (const sh of S.shots) { if (only.length && !only.includes(sh.id)) continue; for (const f of [0.15, 0.5, 0.9]) { const t = sh.start + (sh.end - sh.start) * f, n = Math.round(t * 60);
    const r = window.scanFrame(n); const c = window.camAt(sh, t), P = c.pos, L = c.look, d = [L[0] - P[0], L[1] - P[1], L[2] - P[2]], D = Math.hypot(...d); const blk = [];
    for (const [k, v] of Object.entries(r)) { if (!Array.isArray(v)) continue; const sc = (S.cast.find((x) => x.name === k) || {}).scale || 1;
      for (const [nm, cy, rad] of [["head", v[1] + 1.45 * sc, 0.3 * sc], ["body", v[1] + 0.8 * sc, 0.3 * sc]]) { const q = [v[0] - P[0], cy - P[1], v[2] - P[2]]; const u = (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / (D * D);
        if (u <= 0.02 || u >= 0.97) continue; const cl = [P[0] + d[0] * u - v[0], P[1] + d[1] * u - cy, P[2] + d[2] * u - v[2]]; const m = Math.hypot(...cl); if (m < rad) blk.push(`${k}.${nm}@${(u * D).toFixed(2)}`); } }
    out.push(`${sh.id} t=${t.toFixed(2)} cam=${P.map((x) => x.toFixed(2))} D=${D.toFixed(2)} block=[${blk.join(",")}]`); } } return out; }, only);
console.log(o.join("\n")); await browser.close(); srv.close();
