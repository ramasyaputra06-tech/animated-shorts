import * as THREE from 'three';
import {stage, velocities} from '../core/staging';
import {camAt} from '../camera/camera';
import {computePose} from '../chars/rig';
const names = ['x','y','sq','lean','tilt','tsy','sh','hd','hy','turn','look','brow','aL0','aL1','aL2','aR0','aR1','aR2','lL0','lL1','lL2','lR0','lR1','lR2'];
const who = process.argv[2], f0 = +process.argv[3], f1 = +process.argv[4];
const V: number[][] = [], FR: number[] = [];
for (let f = f0; f < f1; f++) {
  const st = stage(f), vel = velocities(f, st), cam = camAt(f / 30).p, i = st.people.findIndex((c) => c.who === who); if (i < 0) continue;
  const c = st.people[i], v = vel[i], sp = v ? Math.hypot(v.x, v.z) : 0;
  const g = cam.clone().multiplyScalar(4); let w = 4; for (let q = 1; q <= 9; q++) { const wq = (10 - q) / 2; g.addScaledVector(camAt(Math.max(0, (f - q) / 30)).p, wq); w += wq; } g.multiplyScalar(1 / w);
  const p = computePose({...c, spd: sp * 30, gazeCam: [g.x, g.y, g.z]}, f, 'front', 1, cam as THREE.Vector3);
  V.push([p.x, p.y * 4, p.sq, p.lean, p.tilt, p.tsy, p.sh * 4, p.hd, p.hy * 4, p.turn, p.look * 0.5, p.brow * 10, ...p.aL, ...p.aR, ...p.lL.slice(0, 3), ...p.lR.slice(0, 3)]); FR.push(f);
}
const out = names.map((nm, j) => { let hp = 0, all = 0; for (let k = 1; k < V.length - 1; k++) { const h = V[k][j] - (V[k - 1][j] + V[k + 1][j]) / 2; hp += h * h; all += (V[k][j] - V[k - 1][j]) ** 2; } return [nm, hp, all] as [string, number, number]; });
const H = out.reduce((s, x) => s + x[1], 0);
console.log('jitter channels:', out.sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n, hp]) => n + ' ' + (hp / H * 100).toFixed(0) + '%').join(', '));
const d1 = V.slice(1).map((x, i) => Math.hypot(...x.map((y, j) => y - V[i][j]))), med = [...d1].sort((a, b) => a - b)[Math.floor(d1.length / 2)] + 0.004;
for (let k = 2; k < d1.length - 2; k++) if (d1[k] > 4 * Math.max(d1[k - 2], d1[k + 2], med) && d1[k] > 0.05) {
  const d = V[k + 1].map((y, j) => y - V[k][j]); const top = d.map((x, j) => [Math.abs(x), j]).sort((a, b) => b[0] - a[0]).slice(0, 3);
  console.log('pop', FR[k + 1], (FR[k + 1] / 30).toFixed(2), top.map(([x, j]) => names[j] + ':' + x.toFixed(3)).join(' ')); }
