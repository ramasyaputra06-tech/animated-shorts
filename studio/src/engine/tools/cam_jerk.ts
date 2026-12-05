// ENGINE tool: camera smoothness without rendering. Per second: mean |second difference| of camera position (cm/frame^2)
// and of the aim direction (mrad/frame^2), cuts excluded. High sustained values = the camera shakes.
// usage: VIDEO=<v> npx tsx --tsconfig src/videos/<v>/tsconfig.json src/engine/tools/cam_jerk.ts
import {camAt, CUTS} from '../camera/camera';
import {TOTAL} from '../core/clock';
const c = Array.from({length: TOTAL}, (_, f) => camAt(f / 30));
const cut = new Set<number>(); for (const t of CUTS as number[]) { const f = Math.round(t * 30); for (let k = -2; k <= 2; k++) cut.add(f + k); }
const rows: string[] = [];
for (let s = 0; s * 30 < TOTAL - 2; s++) {
  let jp = 0, ja = 0, n = 0, mp = 0;
  for (let f = Math.max(1, s * 30); f < Math.min(TOTAL - 1, s * 30 + 30); f++) { if (cut.has(f)) continue;
    const a = c[f - 1], b = c[f], d = c[f + 1];
    const p = Math.hypot(d.p.x - 2 * b.p.x + a.p.x, d.p.y - 2 * b.p.y + a.p.y, d.p.z - 2 * b.p.z + a.p.z) * 100;
    const fa = (k: typeof a) => k.l.clone().sub(k.p).normalize();
    const A = fa(a), B = fa(b), D = fa(d);
    const q = Math.hypot(D.x - 2 * B.x + A.x, D.y - 2 * B.y + A.y, D.z - 2 * B.z + A.z) * 1000;
    jp += p; ja += q; n++; mp = Math.max(mp, q); }
  rows.push(`${String(s).padStart(3)}s  pos ${(jp / Math.max(1, n)).toFixed(2).padStart(6)}  aim ${(ja / Math.max(1, n)).toFixed(2).padStart(6)}  aimMax ${mp.toFixed(1)}`);
}
console.log(rows.join('\n'));
