// WW1 kit: shared materials + canvas textures (Sarajevo 1914 facades, cobbles, quay stone, shallow river, the open car, flags,
// licence plate, country-ball flags). Same rules as the other kits: flat toon materials, procedural canvas textures, ink outlines.
import {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon as toon} from '../../look/look';

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
type G = CanvasRenderingContext2D;
export const canvasTex = (w: number, h: number, draw: (g: G) => void, rx = 1, ry = 1) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
};
const speckle = (g: G, w: number, h: number, n: number, a: string, b: string) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < 0.5 ? a : b; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } };
const FONT = '"Archivo Black", Impact, sans-serif';
const INK = '#241a1c';

/** Austro-Hungarian facade: plaster, cornices, rows of tall windows with shutters, ground-floor arches (tiles every 1 storey x 2 bays) */
const facadeTex = (base: string, trim: string, shutter: string) => canvasTex(256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256); speckle(g, 256, 256, 900, 'rgba(120,90,60,.12)', 'rgba(255,255,255,.18)');
  g.fillStyle = trim; g.fillRect(0, 0, 256, 14); g.fillRect(0, 232, 256, 6);           // cornice + sill band
  for (const x of [34, 150]) {
    g.fillStyle = trim; g.fillRect(x - 8, 46, 88, 150);                                 // window surround
    g.fillStyle = '#2c3a48'; g.fillRect(x, 54, 72, 134);                                // glass
    g.fillStyle = '#6a8098'; g.fillRect(x + 6, 60, 26, 60); g.fillRect(x + 40, 60, 26, 60);   // reflections
    g.strokeStyle = trim; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 36, 54); g.lineTo(x + 36, 188); g.moveTo(x, 122); g.lineTo(x + 72, 122); g.stroke();
    g.fillStyle = shutter; g.fillRect(x - 22, 54, 16, 134); g.fillRect(x + 78, 54, 16, 134);
    g.fillStyle = trim; g.beginPath(); g.moveTo(x - 12, 46); g.lineTo(x + 36, 28); g.lineTo(x + 84, 46); g.closePath(); g.fill();   // pediment
  }
}, 1, 1);
const cobbleTex = () => canvasTex(512, 512, (g) => {
  g.fillStyle = '#8a8478'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 24) for (let x = (y / 24) % 2 ? -12 : 0; x < 512; x += 24) {
    const v = 120 + rnd() * 40; g.fillStyle = `rgb(${v + 12},${v + 6},${v - 6})`; g.beginPath(); g.roundRect(x + 2, y + 2, 20, 20, 6); g.fill(); }
  speckle(g, 512, 512, 2500, 'rgba(60,50,40,.2)', 'rgba(255,250,230,.15)');
}, 8, 2);
const stoneTex = (base: string) => canvasTex(256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(60,50,40,.45)'; g.lineWidth = 3;
  for (let y = 0; y < 256; y += 42) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); for (let x = (y / 42) % 2 ? 40 : 0; x < 256; x += 80) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 42); g.stroke(); } }
  speckle(g, 256, 256, 1200, 'rgba(80,70,60,.2)', 'rgba(255,255,255,.2)');
}, 6, 1);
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
      facades: fac.map(([b, t, s]) => toon({map: facadeTex(b, t, s)})),
      roof: toon({color: '#9a4a36'}), roofD: toon({color: '#6e3426'}), trim: toon({color: '#f2ead6'}),
      cobble: toon({map: cobbleTex()}), pave: toon({color: '#b8ad98'}), quay: toon({map: stoneTex('#b9ad94')}), quayD: toon({map: stoneTex('#8f8470')}),
      riverbed: toon({map: pebbleTex()}), water: new THREE.MeshBasicMaterial({map: waterTex(), color: '#7fb6c8', transparent: true, opacity: 0.42, depthWrite: false}),
      iron: toon({color: '#2c2c32'}), lampGlass: toon({color: '#f2e2b0'}), tree: toon({color: '#4f7a3e'}), trunk: toon({color: '#6a4a30'}), hill: toon({color: '#7a9a5e'}), hillFar: toon({color: '#9ab088'}),
      // the car (Graf & Stift double phaeton, 1910): dark green-black body, red leather, brass
      car: toon({color: '#26332c'}), carD: toon({color: '#18201c'}), leather: toon({color: '#8a2e24'}), brass: toon({color: '#d0a84a'}), tyre: toon({color: '#1c1c1e'}), spoke: toon({color: '#d8d0b8'}),
      glass: new THREE.MeshBasicMaterial({color: '#cfe2ea', transparent: true, opacity: 0.25, depthWrite: false}), canvasTop: toon({color: '#c8bea2'}),
      plateA: new THREE.MeshBasicMaterial({map: plateTex('A III 118')}), plateB: new THREE.MeshBasicMaterial({map: plateTex('11 · 11 · 18')}),
      plateB2: new THREE.MeshBasicMaterial({map: plateTex('11 · 11 · 18'), transparent: true, opacity: 0}),
      flagAH: toon({map: flagTex(['#141414', '#f2c21e'])}), flagRW: toon({map: flagTex(['#c8202f', '#f4f1e8', '#c8202f'])}),
      deli: toon({map: signTex('DELIKATESSEN', '#2f4a3a', '#f2d88a')}), shopGlass: toon({color: '#34485a'}), awning: toon({color: '#b0443a'}),
      bomb: toon({color: '#1a1a1c'}), spark: new THREE.MeshBasicMaterial({color: '#ffd070'}),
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
