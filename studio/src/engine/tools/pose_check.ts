// ENGINE tool: motion quality of every character, without rendering. Evaluates the rig pose of every person in every frame
// (same view / direction logic as the renderer) and reports, per character and shot:
//   pops    : frames where a joint jumps far more than its neighbours (a pose snapping in 1-2 frames)  -> per minute
//   jitter  : share of motion energy above ~2.5 Hz (fast shaking = "kejang")                          -> %
//   repeat  : strongest autocorrelation at a lag of 0.7-5 s (the same movement looping)               -> 0..1
//   flips   : view changes (front <-> side <-> back), each one is an instant redraw                    -> count
// usage: VIDEO=06_krakatoa npx tsx --tsconfig src/videos/<v>/tsconfig.json src/engine/tools/pose_check.ts [--json out.json]
import * as THREE from 'three';
import {stage, velocities} from '../core/staging';
import {TOTAL} from '../core/clock';
import {camAt, CUTS, WHIP_EDITS} from '../camera/camera';
import {computePose, type Pose} from '../chars/rig';

const FPS = 30;
const vec = (p: Pose) => [p.x, p.y * 4, p.sq, p.lean, p.tilt, p.tsy, p.sh * 4, p.hd, p.hy * 4, p.turn, p.look * 0.5, p.brow * 10, ...p.aL, ...p.aR, ...p.lL.slice(0, 3), ...p.lR.slice(0, 3)];
type Track = {who: string; shot: string; f: number[]; v: number[][]; view: string[]; vis: boolean[]};
const tracks = new Map<string, Track>();
for (let f = 0; f < TOTAL; f++) {
  const st = stage(f), vel = velocities(f, st), cam = camAt(f / FPS).p;
  st.people.forEach((c, i) => {
    const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]); let view: 'front' | 'side' | 'back' = 'front', dir: 1 | -1 = 1;
    const v = c.inCar ? null : vel[i], sp = v ? Math.hypot(v.x, v.z) : 0;   // passengers: same rule as Character
    if (v && sp > 0.0015) { const vx = (v.x * Math.cos(yaw) - v.z * Math.sin(yaw)) / sp, vz = (v.x * Math.sin(yaw) + v.z * Math.cos(yaw)) / sp;
      view = Math.abs(vx) > 0.6 ? 'side' : vz >= 0 ? 'front' : 'back'; dir = vx >= 0 ? 1 : -1; }
    if (view !== 'side') dir = 1;
    const g = cam.clone().multiplyScalar(4); let w = 4; for (let q = 1; q <= 9; q++) { const wq = (10 - q) / 2; g.addScaledVector(camAt(Math.max(0, (f - q) / FPS)).p, wq); w += wq; } g.multiplyScalar(1 / w);
    const p = computePose({...c, spd: sp * 30, gazeCam: [g.x, g.y, g.z]}, f, view, dir, cam as THREE.Vector3);
    const shot = (st as any).shot ?? '';
    const key = c.who + '@' + Math.floor(f / 1e9);   // one track per character; shots split below by frame gaps
    let t = tracks.get(key); if (!t) { t = {who: c.who, shot, f: [], v: [], view: [], vis: []}; tracks.set(key, t); }
    // on screen? (in front of the lens and inside the frame + a margin): only what the viewer sees is scored
    const cc = camAt(f / FPS), fw = cc.l.clone().sub(cc.p).normalize(), to = new THREE.Vector3(c.p[0], 1, c.p[2]).sub(cc.p), dz = to.dot(fw);
    const side = to.clone().addScaledVector(fw, -dz), hx = Math.tan((cc.fov * Math.PI) / 360) * (9 / 16) * dz;
    t.f.push(f); t.v.push(vec(p)); t.view.push(view); t.vis.push(dz > 0.3 && Math.abs(side.x * fw.z - side.z * fw.x) < hx + 0.8);
  });
}
const rows: any[] = [];
// camera cuts / whips re-frame everyone at once: a change of the camera-relative gaze there is an edit, not a pose snap
const EDIT = new Set<number>(); for (const t of [...CUTS, ...WHIP_EDITS]) for (let d = -2; d <= 2; d++) EDIT.add(Math.round(t * FPS) + d);
let totPops = 0, totSec = 0;
for (const t of tracks.values()) {
  // split into continuous runs (a character appears in several shots)
  let a = 0;
  for (let b = 1; b <= t.f.length; b++) {
    if (b < t.f.length && t.f[b] === t.f[b - 1] + 1) continue;
    const F = t.f.slice(a, b), V = t.v.slice(a, b), VW = t.view.slice(a, b), VS = t.vis.slice(a, b); a = b;
    const n = F.length; if (n < 20) continue;
    const d1 = V.slice(1).map((x, i) => Math.hypot(...x.map((y, j) => y - V[i][j])));          // speed per frame
    const d2 = d1.slice(1).map((x, i) => Math.abs(x - d1[i]));                                   // acceleration
    const med = [...d1].sort((x, y) => x - y)[Math.floor(d1.length / 2)] + 0.004;
    let pops = 0; for (let k = 2; k < d1.length - 2; k++) if (VS[k + 1] && !EDIT.has(F[k + 1]) && d1[k] > 4 * Math.max(d1[k - 2], d1[k + 2], med) && d1[k] > 0.05) pops++;
    // jitter: energy of the 3-frame high-pass vs total motion energy
    let hp = 0, all = 0; for (let k = 1; k < n - 1; k++) if (VS[k] && !EDIT.has(F[k]) && !EDIT.has(F[k + 1]) && !EDIT.has(F[k - 1])) for (let j = 0; j < V[0].length; j++) { const h = V[k][j] - (V[k - 1][j] + V[k + 1][j]) / 2; hp += h * h; all += (V[k][j] - V[k - 1][j]) ** 2; }
    const jitter = all > 1e-9 ? (hp / all) * 100 / 2.25 : 0;   // ~0 % for smooth curves, 100 % for frame-to-frame noise
    // repetition = a real loop: high correlation at some lag T (1-5 s) but low at T/2 (smooth noise decays instead; a loop comes back)
    const ch = [7, 9, 12, 13, 15, 16];
    const r = (lag: number) => { let num = 0, da = 0, db = 0;
      for (const j of ch) { const m = V.reduce((s2, x) => s2 + x[j], 0) / n;
        for (let k = 0; k + lag < n; k++) { const x = V[k][j] - m, y = V[k + lag][j] - m; num += x * y; da += x * x; db += y * y; } }
      return da > 1e-6 && db > 1e-6 ? num / Math.sqrt(da * db) : 0; };
    let best = 0;
    if (n > 90) for (let lag = 30; lag < Math.min(150, n / 2); lag += 2) best = Math.max(best, r(lag) - Math.max(0, r(Math.round(lag / 2))));
    let flips = 0; for (let k = 1; k < VW.length; k++) if (VS[k] && VW[k] !== VW[k - 1]) flips++;
    const sec = n / FPS; totPops += pops; totSec += sec;
    rows.push({who: t.who, from: (F[0] / FPS).toFixed(1), sec: sec.toFixed(1), popsPerMin: +(pops / sec * 60).toFixed(1), jitter: +jitter.toFixed(1), repeat: +best.toFixed(2), flips});
  }
}
rows.sort((x, y) => +x.from - +y.from);
console.log('who'.padEnd(11) + 'from s'.padStart(7) + 'sec'.padStart(6) + 'pops/min'.padStart(10) + 'jitter%'.padStart(9) + 'repeat'.padStart(8) + 'flips'.padStart(7));
for (const r of rows) console.log(r.who.padEnd(11) + String(r.from).padStart(7) + String(r.sec).padStart(6) + String(r.popsPerMin).padStart(10) + String(r.jitter).padStart(9) + String(r.repeat).padStart(8) + String(r.flips).padStart(7));
const avg = (k: string) => (rows.reduce((s, r) => s + r[k] * +r.sec, 0) / Math.max(1, totSec)).toFixed(2);
console.log(`\nTOTAL  pops/min ${(totPops / totSec * 60).toFixed(1)}  jitter% ${avg('jitter')}  repeat ${avg('repeat')}  flips ${rows.reduce((s, r) => s + r.flips, 0)}  (${totSec.toFixed(0)} character-seconds)`);
