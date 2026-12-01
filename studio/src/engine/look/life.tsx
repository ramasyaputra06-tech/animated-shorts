// ENGINE look/life: a world that never stands still (reference measurement: 64 % of the pixels move on their own vs our 17 %).
// Everything here is a pure function of the frame (deterministic renders, any frame in any order):
//   LIFE.f              the current frame, set once per frame by the story set (setLife(f)) so small set parts (palms, lamps, sea)
//                       can sway / flicker without threading f through every component
//   <CloudLayer>        soft clouds drifting across the sky (a second, transparent dome inside the sky dome)
//   <Particles>         dust motes in the light, falling ash, sea spray, rising embers, rain
//   <Smoke>             puffs that rise, grow and fade (ship funnel, volcano vent, chimney)
//   <SunGlare>          sun glow + slowly turning rays where the sun is (day times only)
//   seaDrift(mat, f)    scroll a sea texture so the water moves
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {LOOK_SKY, LOOK_LIGHT, type Tod} from './look';

type V3 = [number, number, number];
export const LIFE = {f: 0};
export const setLife = (f: number) => { LIFE.f = f; };
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** gentle sway value for set parts: amplitude a (radians), period per (frames), phase from a seed */
export const sway = (seed: number, a = 0.04, per = 95) => a * Math.sin((LIFE.f / per) * Math.PI * 2 + seed * 2.3) + a * 0.35 * Math.sin((LIFE.f / (per * 0.43)) * Math.PI * 2 + seed);
/** lamp flicker multiplier ~0.85..1.1 */
export const flicker = (seed = 0) => 0.97 + 0.07 * Math.sin(LIFE.f * 0.9 + seed) + 0.05 * Math.sin(LIFE.f * 2.3 + seed * 3) - 0.08 * (hash(Math.floor(LIFE.f / 3) + seed) > 0.93 ? 1 : 0);

/** scroll a material's map (the sea): two directions so the pattern does not just slide */
export function seaDrift(mat: THREE.Material & {map?: THREE.Texture | null}, f: number, speed = 1) {
  const t = mat.map; if (!t) return;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.offset.set(f * 0.00055 * speed + 0.004 * Math.sin(f * 0.031), f * 0.0009 * speed);
}

// ---------------------------------------------------------------- clouds
const cloudCache = new Map<string, THREE.CanvasTexture>();
function cloudTex(col: string, shade: string, n: number): THREE.CanvasTexture {
  const key = col + shade + n; const hit = cloudCache.get(key); if (hit) return hit;
  const W = 2048, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!;
  let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  // flat cartoon cumulus: a shaded base, a lit body of overlapping ellipses, a soft blur (v1 radial gradients banded into rings)
  const solid = (rgba: string) => rgba.replace(/rgba\(([^,]+),([^,]+),([^,]+),[^)]+\)/, 'rgb($1,$2,$3)');
  const clouds = Array.from({length: n}, () => ({cx: r() * W, cy: H * (0.25 + r() * 0.6), w: 170 + r() * 300, puffs: Array.from({length: 6}, () => [r(), r(), r()])}));
  for (const pass of [0, 1]) {
    g.filter = 'blur(5px)'; g.fillStyle = pass === 0 ? solid(shade) : solid(col); g.globalAlpha = pass === 0 ? 0.7 : 1;
    for (const cl of clouds) for (const dx of [0, -W, W]) {
      const h = cl.w * 0.32;
      g.beginPath(); g.ellipse(cl.cx + dx, cl.cy + h * 0.35 + (pass ? -4 : 6), cl.w * 0.55, h * 0.4, 0, 0, 7); g.fill();   // flat bottom
      cl.puffs.forEach(([a, b2, c2], k) => { const x = cl.cx + dx + (a - 0.5) * cl.w * 0.85, rr = h * (0.45 + c2 * 0.5), y = cl.cy - rr * 0.35 - b2 * h * 0.25 + (pass ? -5 : 4);
        g.beginPath(); g.ellipse(x, y, rr * 1.1, rr, 0, 0, 7); g.fill(); void k; });
    }
  }
  g.filter = 'none'; g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; cloudCache.set(key, t); return t;
}
/** a cylinder band of clouds just inside the sky dome, drifting with the frame */
export const CloudLayer: React.FC<{tod: Tod; f: number; radius?: number; n?: number; speed?: number; opacity?: number}> = ({tod, f, radius = 130, n = 18, speed = 1, opacity = 0.95}) => {
  const S = LOOK_SKY[tod];
  const mat = useMemo(() => new THREE.MeshBasicMaterial({map: cloudTex(S.cloud, S.cloudShade, n), transparent: true, depthWrite: false, fog: false, side: THREE.BackSide, opacity}), [tod, n, opacity]);
  return <mesh material={mat} rotation={[0, f * 0.0007 * speed, 0]} position={[0, radius * 0.3, 0]} renderOrder={-9}>
    <cylinderGeometry args={[radius, radius, radius * 0.9, 64, 1, true]} /></mesh>;
};

// ---------------------------------------------------------------- particles
export type ParticleKind = 'dust' | 'ash' | 'spray' | 'embers' | 'rain' | 'motes';
const PK: Record<ParticleKind, {col: string; size: number; vel: V3; jitter: number; op: number; add: boolean}> = {
  dust: {col: '#fff0c8', size: 0.035, vel: [0.002, 0.0015, 0.001], jitter: 0.006, op: 0.75, add: true},
  motes: {col: '#ffd890', size: 0.05, vel: [0.001, 0.003, 0], jitter: 0.012, op: 0.9, add: true},
  ash: {col: '#4a4048', size: 0.07, vel: [0.012, -0.018, 0.004], jitter: 0.01, op: 0.85, add: false},
  spray: {col: '#f2fbff', size: 0.06, vel: [0.01, 0.02, 0], jitter: 0.02, op: 0.8, add: false},
  embers: {col: '#ffae4a', size: 0.05, vel: [0.004, 0.03, 0], jitter: 0.012, op: 1, add: true},
  rain: {col: '#bcd0ff', size: 0.03, vel: [0.01, -0.35, 0], jitter: 0, op: 0.55, add: true},
};
const dotTex = (() => { let t: THREE.CanvasTexture | null = null; return () => {
  if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); t = new THREE.CanvasTexture(c); return t; }; })();
/** n particles inside a box (centre c, half-size h), wrapping around; deterministic per frame */
export const Particles: React.FC<{kind: ParticleKind; f: number; c: V3; h: V3; n?: number; seed?: number; scale?: number}> = ({kind, f, c, h, n = 220, seed = 1, scale = 1}) => {
  const P = PK[kind];
  const {geo, mat} = useMemo(() => {
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const mat = new THREE.PointsMaterial({map: dotTex(), color: P.col, size: P.size * scale, sizeAttenuation: true, transparent: true, opacity: P.op, depthWrite: false,
      blending: P.add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false});
    return {geo, mat}; }, [kind, n, scale]);
  const a = geo.attributes.position as THREE.BufferAttribute;
  const wrap = (v: number, hh: number) => ((((v + hh) % (2 * hh)) + 2 * hh) % (2 * hh)) - hh;
  for (let i = 0; i < n; i++) {
    const s = i * 3.17 + seed * 101, sp = 0.6 + hash(s + 4) * 0.8;
    const x = (hash(s) * 2 - 1) * h[0] + P.vel[0] * f * sp + P.jitter * 6 * Math.sin(f * 0.05 * sp + s);
    const y = (hash(s + 1) * 2 - 1) * h[1] + P.vel[1] * f * sp + P.jitter * 6 * Math.sin(f * 0.043 * sp + s * 2);
    const z = (hash(s + 2) * 2 - 1) * h[2] + P.vel[2] * f * sp + P.jitter * 6 * Math.cos(f * 0.047 * sp + s);
    a.setXYZ(i, c[0] + wrap(x, h[0]), c[1] + wrap(y, h[1]), c[2] + wrap(z, h[2]));
  }
  a.needsUpdate = true;
  return <points geometry={geo} material={mat} frustumCulled={false} renderOrder={5} />;
};

// ---------------------------------------------------------------- smoke
/** puffs rising from p: each lives `life` frames, grows from r0 to r1, drifts with the wind, fades out */
export const Smoke: React.FC<{f: number; p: V3; col?: string; n?: number; life?: number; r0?: number; r1?: number; rise?: number; wind?: V3; op?: number}> =
  ({f, p, col = '#d8d4d0', n = 10, life = 90, r0 = 0.3, r1 = 1.6, rise = 4, wind = [1.5, 0, 0.3], op = 0.75}) => {
  const mats = useMemo(() => Array.from({length: n}, () => new THREE.MeshBasicMaterial({color: col, transparent: true, depthWrite: false, fog: false})), [n, col]);
  return <group>{mats.map((m, i) => {
    const q = f + (i * life) / n, age = (q % life) / life, s = i * 7.1 + Math.floor(q / life) * 3.3, k = 1 - age, r = r0 + (r1 - r0) * Math.sqrt(age);
    m.opacity = op * Math.min(1, age * 6) * Math.pow(k, 0.8);
    return <mesh key={i} material={m} position={[p[0] + wind[0] * age + (hash(s) - 0.5) * r, p[1] + rise * age, p[2] + wind[2] * age + (hash(s + 1) - 0.5) * r]}>
      <sphereGeometry args={[r, 12, 8]} /></mesh>; })}</group>;
};

// ---------------------------------------------------------------- sun glare
let glareTex: THREE.CanvasTexture | null = null, rayTex: THREE.CanvasTexture | null = null;
const glare = () => { if (glareTex) return glareTex; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,250,230,1)'); gr.addColorStop(0.12, 'rgba(255,236,190,.85)'); gr.addColorStop(0.4, 'rgba(255,214,150,.25)'); gr.addColorStop(1, 'rgba(255,200,140,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); glareTex = new THREE.CanvasTexture(c); return glareTex; };
const rays = () => { if (rayTex) return rayTex; const c = document.createElement('canvas'); c.width = 64; c.height = 512; const g = c.getContext('2d')!;
  const gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, 'rgba(255,255,255,0)'); gx.addColorStop(0.5, 'rgba(255,240,200,1)'); gx.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gx; g.fillRect(0, 0, 64, 512); g.globalCompositeOperation = 'destination-in';
  const gy = g.createLinearGradient(0, 0, 0, 512); gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(1, 'rgba(0,0,0,1)');   // bright at the bottom = at the sun g.fillStyle = gy; g.fillRect(0, 0, 64, 512);
  rayTex = new THREE.CanvasTexture(c); return rayTex; };
/** glow + 7 soft rays at the sun's position in the sky (only where the sun is above the horizon and in front of the camera) */
export const SunGlare: React.FC<{tod: Tod; f: number; cam: THREE.Vector3; strength?: number; dist?: number}> = ({tod, f, cam, strength = 1, dist = 120}) => {
  const o = LOOK_LIGHT[tod].sunOff, d = new THREE.Vector3(o[0], o[1], o[2]).normalize();
  const night = tod === 'night' || tod === 'dusk';
  const mats = useMemo(() => ({
    g: new THREE.MeshBasicMaterial({map: glare(), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false}),
    r: new THREE.MeshBasicMaterial({map: rays(), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, side: THREE.DoubleSide}),
  }), []);
  if (night || d.y < 0.02) return null;
  const pos = cam.clone().addScaledVector(d, dist);
  mats.g.opacity = 0.55 * strength; mats.r.opacity = (0.13 + 0.04 * Math.sin(f * 0.05)) * strength;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.clone().negate());
  return <group position={pos} quaternion={q}>
    <mesh material={mats.g} renderOrder={20}><planeGeometry args={[dist * 0.5, dist * 0.5]} /></mesh>
    {Array.from({length: 7}, (_, i) => { const a = (i / 7) * Math.PI * 2 + f * 0.0025 + (i % 2) * 0.2, L = dist * (0.55 + 0.35 * hash(i + 3));
      return <group key={i} rotation={[0, 0, a]}><mesh material={mats.r} position={[0, L / 2, 0]} renderOrder={21}><planeGeometry args={[dist * 0.035, L]} /></mesh></group>; })}
  </group>;
};
