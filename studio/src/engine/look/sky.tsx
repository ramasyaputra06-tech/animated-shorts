// TIME OF DAY sky dome for any set: painted gradient (LOOK_SKY[tod].stops, zenith -> just below the horizon), horizon glow, the sun /
// moon disc placed exactly where the light comes from (LOOK_LIGHT[tod].sunOff, so the disc and the shadows agree) and stars at night.
// Usage in a story set: <SkyDome tod={tod} />. Textures are painted once per time of day and cached.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {LOOK_SKY, LOOK_LIGHT, type Tod} from './look';

const W = 2048, H = 1024, HORIZON = H / 2;
const cache = new Map<Tod, THREE.CanvasTexture>();
let seed = 11;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

function paint(tod: Tod): THREE.CanvasTexture {
  const hit = cache.get(tod); if (hit) return hit;
  const S = LOOK_SKY[tod], c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!;
  // gradient: stop 0 = zenith (row 0) .. stop 1 = a little below the horizon
  const end = HORIZON * 1.1, gr = g.createLinearGradient(0, 0, 0, end);
  for (const [t, col] of S.stops) gr.addColorStop(t, col);
  g.fillStyle = gr; g.fillRect(0, 0, W, end); g.fillStyle = S.stops[S.stops.length - 1][1]; g.fillRect(0, end, W, H - end);
  if (S.glow) { const y = S.glow[0] * end, gg = g.createLinearGradient(0, y - H * 0.08, 0, y + H * 0.04); gg.addColorStop(0, 'rgba(0,0,0,0)'); gg.addColorStop(0.7, S.glow[1]); gg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gg; g.fillRect(0, y - H * 0.08, W, H * 0.12); }
  if (S.stars) { seed = 11; for (let i = 0; i < S.stars * 4; i++) { const x = rnd() * W, y = rnd() * HORIZON * 0.92, r = rnd() < 0.08 ? 2.2 : 1.1;
    g.fillStyle = `rgba(255,255,255,${(0.35 + rnd() * 0.65) * (1 - y / HORIZON * 0.6)})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
  // sun / moon disc where the key light comes from (SphereGeometry: x = -cos(2 pi u), z = sin(2 pi u); v = 1 at the top)
  const o = LOOK_LIGHT[tod].sunOff, hl = Math.hypot(o[0], o[2]), el = Math.atan2(o[1], hl);
  if (S.disc) {
    let u = Math.atan2(o[2], -o[0]) / (Math.PI * 2); if (u < 0) u += 1;
    const x = u * W, y = (0.5 - el / Math.PI) * H, r = S.disc.size / 180 * H, sx = 1 / Math.max(0.2, Math.cos(el));
    for (const dx of [0, -W, W]) {
      g.save(); g.translate(x + dx, y); g.scale(sx, 1);
      const gl = g.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 6); gl.addColorStop(0, S.disc.glow); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, 0, r * 6, 0, 7); g.fill();
      g.fillStyle = S.disc.col; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
      g.restore();
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; cache.set(tod, t); return t;
}

export const SkyDome: React.FC<{tod: Tod; radius?: number}> = ({tod, radius = 140}) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({side: THREE.BackSide, fog: false, depthWrite: false}), []);
  const map = paint(tod); if (mat.map !== map) { mat.map = map; mat.needsUpdate = true; }
  return <mesh material={mat} scale={radius} renderOrder={-10}><sphereGeometry args={[1, 48, 24]} /></mesh>;
};
