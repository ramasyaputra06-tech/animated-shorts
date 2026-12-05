// WW1 kit: shared materials + canvas textures (Sarajevo 1914 facades, cobbles, quay stone, shallow river, the open car, flags,
// licence plate, country-ball flags). Same rules as the other kits: flat toon materials, procedural canvas textures, ink outlines.
import {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon as toon, lookColor} from '../../look/look';
import {patchToon} from '../../look/premium';

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
type G = CanvasRenderingContext2D;
export const canvasTex = (w: number, h: number, draw: (g: G) => void, rx = 1, ry = 1) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
};
const speckle = (g: G, w: number, h: number, n: number, a: string, b: string) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < 0.5 ? a : b; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } };

/** v2 GRAPHICS: physically based surfaces (sun highlights, sky reflections from the scene environment, relief from a bump map)
 *  for the WORLD only; characters stay flat 2D cards like the reference. map is also the bump map (light stone = raised). */
type PO = {color?: string; map?: THREE.Texture; rough: number; metal?: number; bump?: number; env?: number; cc?: number; ccr?: number};
const pbr = (o: PO) => {
  const base = {roughness: o.rough, metalness: o.metal ?? 0, envMapIntensity: (o.env ?? 0.55) * 0.6, ...(o.map ? {map: o.map} : {}), ...(o.color ? {color: lookColor(o.color)} : {}),
    ...(o.bump && o.map ? {bumpMap: o.map, bumpScale: o.bump} : {})};
  const m = o.cc ? new THREE.MeshPhysicalMaterial({...base, clearcoat: o.cc, clearcoatRoughness: o.ccr ?? 0.06}) : new THREE.MeshStandardMaterial(base);
  return patchToon(m, 0);
};
const FONT = '"Archivo Black", Impact, sans-serif';
const INK = '#241a1c';

/** Austro-Hungarian facade: plaster, cornices, rows of tall windows with shutters, ground-floor arches (tiles every 1 storey x 2 bays) */
const facadeTex = (base: string, trim: string, shutter: string) => canvasTex(512, 512, (g) => {
  g.scale(2, 2);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256); speckle(g, 256, 256, 900, 'rgba(120,90,60,.12)', 'rgba(255,255,255,.18)');
  g.fillStyle = trim; g.fillRect(0, 0, 256, 14); g.fillRect(0, 232, 256, 6);           // cornice + sill band
  g.fillStyle = 'rgba(40,25,15,.25)'; g.fillRect(0, 14, 256, 8); g.fillRect(0, 238, 256, 5);   // shadow under the cornices
  for (const x of [34, 150]) {
    g.fillStyle = trim; g.fillRect(x - 8, 46, 88, 150);                                 // window surround
    g.fillStyle = '#1e2832'; g.fillRect(x, 54, 72, 134);                                // recess
    const gl = g.createLinearGradient(x, 54, x + 72, 188); gl.addColorStop(0, '#5a7896'); gl.addColorStop(0.5, '#2c3e52'); gl.addColorStop(1, '#3e5874');
    g.fillStyle = gl; g.fillRect(x + 5, 60, 64, 126);                                   // glass (sky reflected top-left)
    g.fillStyle = '#6a8098'; g.fillRect(x + 6, 60, 26, 60); g.fillRect(x + 40, 60, 26, 60);   // reflections
    g.strokeStyle = trim; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 36, 54); g.lineTo(x + 36, 188); g.moveTo(x, 122); g.lineTo(x + 72, 122); g.stroke();
    g.fillStyle = shutter; g.fillRect(x - 22, 54, 16, 134); g.fillRect(x + 78, 54, 16, 134);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 8, 196, 88, 6);                     // sill shadow
    g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x - 10, 192, 92, 4);               // sill highlight
    g.fillStyle = trim; g.beginPath(); g.moveTo(x - 12, 46); g.lineTo(x + 36, 28); g.lineTo(x + 84, 46); g.closePath(); g.fill();   // pediment
  }
}, 1, 1);
/** cobbles: domed stones (lit top-left, dark rim), dark sandy joints; 1 tile = 4.2 m (world UVs in sets.tsx) */
const cobbleTex = () => canvasTex(1024, 1024, (g) => {
  g.fillStyle = '#3c352d'; g.fillRect(0, 0, 1024, 1024); speckle(g, 1024, 1024, 6000, 'rgba(30,25,20,.35)', 'rgba(150,140,120,.25)');
  const S = 48;
  for (let y = 0; y < 1024; y += S) for (let x = (y / S) % 2 ? -S / 2 : 0; x < 1024; x += S) {
    const v = 92 + rnd() * 40, w = S - 6 - rnd() * 4, h = S - 6 - rnd() * 4, cx = x + S / 2 + (rnd() - 0.5) * 3, cy = y + S / 2 + (rnd() - 0.5) * 3;
    const gr = g.createRadialGradient(cx - w * 0.18, cy - h * 0.2, 2, cx, cy, w * 0.62);
    gr.addColorStop(0, `rgb(${v + 38},${v + 32},${v + 20})`); gr.addColorStop(0.55, `rgb(${v},${v - 5},${v - 16})`); gr.addColorStop(1, `rgb(${v - 48},${v - 50},${v - 56})`);
    g.fillStyle = gr; g.beginPath(); g.roundRect(cx - w / 2, cy - h / 2, w, h, 13); g.fill(); }
  speckle(g, 1024, 1024, 9000, 'rgba(40,32,24,.18)', 'rgba(255,250,235,.12)');
});
/** flagstone pavement: big worn slabs, bevelled edges; 1 tile = 2.4 m */
const paveTex = () => canvasTex(512, 512, (g) => {
  g.fillStyle = '#6e665a'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 128) for (let x = (y / 128) % 2 ? -64 : 0; x < 512; x += 128) {
    const v = 170 + rnd() * 26, gr = g.createLinearGradient(x, y, x + 128, y + 128);
    gr.addColorStop(0, `rgb(${v + 14},${v + 8},${v - 4})`); gr.addColorStop(1, `rgb(${v - 22},${v - 26},${v - 34})`);
    g.fillStyle = gr; g.fillRect(x + 4, y + 4, 120, 120); }
  speckle(g, 512, 512, 5000, 'rgba(70,60,50,.22)', 'rgba(255,255,255,.16)');
});
/** dressed stone blocks with bevels (quay walls, parapet, bridge); 1 tile = 3 m */
const stoneTex = (base: string) => canvasTex(512, 512, (g) => {
  const c = new THREE.Color(base), R = c.r * 255, G = c.g * 255, B = c.b * 255;
  g.fillStyle = `rgb(${R * 0.45},${G * 0.45},${B * 0.45})`; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) for (let x = (y / 64) % 2 ? -64 : 0; x < 512; x += 128) {
    const k = 0.86 + rnd() * 0.24, gr = g.createLinearGradient(x, y, x, y + 64);
    gr.addColorStop(0, `rgb(${R * k * 1.12},${G * k * 1.12},${B * k * 1.1})`); gr.addColorStop(0.15, `rgb(${R * k},${G * k},${B * k})`); gr.addColorStop(1, `rgb(${R * k * 0.72},${G * k * 0.72},${B * k * 0.7})`);
    g.fillStyle = gr; g.fillRect(x + 3, y + 3, 122, 58); }
  speckle(g, 512, 512, 7000, 'rgba(60,50,40,.22)', 'rgba(255,255,255,.18)');
});
/** clay roof tiles: rows of half-round tiles with a shadow under each row */
const roofTex = (base: string) => canvasTex(256, 256, (g) => {
  const c = new THREE.Color(base), R = c.r * 255, G = c.g * 255, B = c.b * 255;
  g.fillStyle = `rgb(${R * 0.55},${G * 0.55},${B * 0.55})`; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 ? -16 : 0; x < 256; x += 32) {
    const k = 0.85 + rnd() * 0.25, gr = g.createLinearGradient(x, y, x + 32, y);
    gr.addColorStop(0, `rgb(${R * k * 0.8},${G * k * 0.8},${B * k * 0.8})`); gr.addColorStop(0.4, `rgb(${R * k * 1.15},${G * k * 1.12},${B * k * 1.1})`); gr.addColorStop(1, `rgb(${R * k * 0.7},${G * k * 0.7},${B * k * 0.7})`);
    g.fillStyle = gr; g.beginPath(); g.roundRect(x + 1, y, 30, 30, [0, 0, 14, 14]); g.fill(); }
}, 4, 4);
/** fine grain for leather / painted metal / bark so they catch the light unevenly */
const grainTex = (base: string, n = 4000, k = 0.18) => canvasTex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); speckle(g, 256, 256, n, `rgba(0,0,0,${k})`, `rgba(255,255,255,${k})`); }, 2, 2);
/** riverbed: pebbles under ankle-deep water (the bomber's gag: you can see the stones) */
const pebbleTex = () => canvasTex(512, 512, (g) => {
  g.fillStyle = '#7d7462'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const x = rnd() * 512, y = rnd() * 512, r = 3 + rnd() * 10, v = 110 + rnd() * 80;
    g.fillStyle = `rgb(${v},${v - 8},${v - 24})`; g.beginPath(); g.ellipse(x, y, r, r * (0.6 + rnd() * 0.4), rnd() * 3, 0, 7); g.fill(); }
}, 6, 4);
const waterTex = () => canvasTex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2;
  for (let i = 0; i < 40; i++) { const x = rnd() * 256, y = rnd() * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 3, x + 22, y); g.stroke(); }
}, 8, 4);
/** licence plate: white enamel, black border and letters (k = 0: A III 118, 1: the armistice date) */
export const plateTex = (text: string) => canvasTex(512, 160, (g) => {
  g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, 512, 160); g.lineWidth = 14; g.strokeStyle = '#141414'; g.strokeRect(10, 10, 492, 140);
  g.fillStyle = '#141414'; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 104; g.font = `900 ${fs}px ${FONT}`;
  while (g.measureText(text).width > 440) { fs -= 4; g.font = `900 ${fs}px ${FONT}`; } g.fillText(text, 256, 84);
});
/** shop sign (corner deli where Princip stood) */
const signTex = (text: string, bg: string, fg: string) => canvasTex(512, 96, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 512, 96); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(8, 8, 496, 80);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 52px ${FONT}`; g.fillText(text, 256, 52);
});
/** horizontal / vertical tricolour (also the country-ball skins) */
export const flagTex = (cols: string[], vertical = false) => canvasTex(256, 128, (g) => {
  cols.forEach((c, i) => { g.fillStyle = c; if (vertical) g.fillRect((i * 256) / cols.length, 0, 256 / cols.length + 1, 128); else g.fillRect(0, (i * 128) / cols.length, 256, 128 / cols.length + 1); });
});
const unionTex = () => canvasTex(256, 128, (g) => {
  g.fillStyle = '#1f3a7a'; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = '#f4f1e8'; g.lineWidth = 26; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 128); g.moveTo(256, 0); g.lineTo(0, 128); g.stroke();
  g.strokeStyle = '#c8202f'; g.lineWidth = 9; g.stroke();
  g.fillStyle = '#f4f1e8'; g.fillRect(104, 0, 48, 128); g.fillRect(0, 44, 256, 40); g.fillStyle = '#c8202f'; g.fillRect(114, 0, 28, 128); g.fillRect(0, 52, 256, 24);
});

export function useWW1Mats() {
  return useMemo(() => {
    seed = 7;
    const fac = [['#e8c98e', '#f4ead2', '#5d7a5a'], ['#e6b4a4', '#f6ebde', '#6a4a3a'], ['#d8d6b8', '#f2efe0', '#4a6a7a'], ['#c9d8c4', '#f2f0e6', '#6a5a3a'], ['#efd8a8', '#fbf3e0', '#7a3a2a']];
    return {
      facades: fac.map(([b, t, s2]) => pbr({map: facadeTex(b, t, s2), rough: 0.82, bump: 0.035, env: 0.35})),
      roof: pbr({map: roofTex('#a4503a'), rough: 0.7, bump: 0.05, env: 0.4}), roofD: pbr({map: roofTex('#7a3a2c'), rough: 0.7, bump: 0.05, env: 0.4}),
      trim: pbr({color: '#f2ead6', rough: 0.75, env: 0.35}),
      cobble: pbr({map: cobbleTex(), rough: 0.62, bump: 0.06, env: 0.5}), pave: pbr({map: paveTex(), rough: 0.78, bump: 0.03, env: 0.4}),
      quay: pbr({map: stoneTex('#c4b69a'), rough: 0.8, bump: 0.05, env: 0.35}), quayD: pbr({map: stoneTex('#958a74'), rough: 0.85, bump: 0.05, env: 0.3}),
      riverbed: pbr({map: pebbleTex(), rough: 0.35, bump: 0.05, env: 0.6}),
      water: (() => { const t = waterTex(); return patchToon(new THREE.MeshStandardMaterial({color: lookColor('#7fb6c8'), map: t, bumpMap: t, bumpScale: 0.02, roughness: 0.06, metalness: 0.1, envMapIntensity: 1.4, transparent: true, opacity: 0.55, depthWrite: false}), 0); })(),
      iron: pbr({color: '#2c2c32', rough: 0.35, metal: 0.8, env: 0.9}), lampGlass: pbr({color: '#f2e2b0', rough: 0.1, env: 1.0}),
      tree: pbr({map: grainTex('#4f7a3e', 6000, 0.25), rough: 0.85, bump: 0.08, env: 0.3}), trunk: pbr({map: grainTex('#6a4a30'), rough: 0.9, bump: 0.05, env: 0.2}),
      hill: toon({color: '#7a9a5e'}), hillFar: toon({color: '#9ab088'}),
      // the car (Graf & Stift double phaeton, 1910): glossy lacquered body (clear coat = sun glints + sky reflections), red leather, polished brass
      car: pbr({color: '#26332c', rough: 0.35, cc: 1, ccr: 0.05, env: 1.0}), carD: pbr({color: '#18201c', rough: 0.4, cc: 0.8, env: 0.9}),
      leather: pbr({map: grainTex('#8a2e24', 5000, 0.12), rough: 0.5, bump: 0.02, env: 0.6}), brass: pbr({color: '#d6aa48', rough: 0.22, metal: 1, env: 1.3}),
      tyre: pbr({color: '#1c1c1e', rough: 0.85, env: 0.3}), spoke: pbr({color: '#d8d0b8', rough: 0.4, cc: 0.5, env: 0.7}),
      glass: new THREE.MeshStandardMaterial({color: '#cfe2ea', transparent: true, opacity: 0.3, roughness: 0.02, metalness: 0.3, envMapIntensity: 1.6, depthWrite: false}),
      canvasTop: pbr({map: grainTex('#c8bea2', 5000, 0.14), rough: 0.9, bump: 0.02, env: 0.3}),
      plateA: new THREE.MeshBasicMaterial({map: plateTex('A III 118')}), plateB: new THREE.MeshBasicMaterial({map: plateTex('11 · 11 · 18')}),
      plateB2: new THREE.MeshBasicMaterial({map: plateTex('11 · 11 · 18'), transparent: true, opacity: 0}),
      flagAH: toon({map: flagTex(['#141414', '#f2c21e'])}), flagRW: toon({map: flagTex(['#c8202f', '#f4f1e8', '#c8202f'])}),
      deli: toon({map: signTex('DELIKATESSEN', '#2f4a3a', '#f2d88a')}), shopGlass: pbr({color: '#34485a', rough: 0.04, metal: 0.4, env: 1.5}), awning: pbr({map: grainTex('#b0443a', 4000, 0.1), rough: 0.8, env: 0.3}),
      bomb: pbr({color: '#1a1a1c', rough: 0.3, metal: 0.6, env: 0.9}), spark: new THREE.MeshBasicMaterial({color: '#ffd070'}),
      // map
      sea: toon({color: '#3f6e95'}), land: toon({color: '#d9cfae'}), mapFrame: toon({color: '#5a3c24'}), border: toon({color: '#8a7a5a'}),
      ballAH: toon({map: flagTex(['#c8202f', '#f4f1e8', '#c8202f'])}), ballSRB: toon({map: flagTex(['#c8202f', '#2f4f9a', '#f4f1e8'])}),
      ballRU: toon({map: flagTex(['#f4f1e8', '#2f4f9a', '#c8202f'])}), ballDE: toon({map: flagTex(['#141414', '#f4f1e8', '#c8202f'])}),
      ballFR: toon({map: flagTex(['#2f4f9a', '#f4f1e8', '#c8202f'], true)}), ballUK: toon({map: unionTex()}),
      eyeW: new THREE.MeshBasicMaterial({color: '#ffffff'}), eyeK: new THREE.MeshBasicMaterial({color: '#141414'}),
      hatK: toon({color: '#1c1c20'}), hatR: toon({color: '#b0303a'}), hatG: toon({color: '#3e5a3a'}), hatFur: toon({color: '#5a4434'}), hatBrass: toon({color: '#d0a84a'}),
      fire: new THREE.MeshBasicMaterial({color: '#ff7a2a', transparent: true, opacity: 0.8, depthWrite: false}), line: new THREE.MeshBasicMaterial({color: '#ffcf5a'}),
    };
  }, []);
}
export type WW1Mats = ReturnType<typeof useWW1Mats>;
