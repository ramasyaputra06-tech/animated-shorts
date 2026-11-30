// KRAKATOA kit: shared materials + canvas textures (sea, planks, whitewash, thatch, volcanic rock, ash, paper pages, globe map...).
// Same rules as the other kits: flat toon materials (lookToon), procedural canvas textures, the ink pass outlines every solid.
import {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon as toon} from '../../look/look';

let seed = 3;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
type G = CanvasRenderingContext2D;
export const canvasTex = (w: number, h: number, draw: (g: G) => void, rx = 1, ry = 1) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
};
const speckle = (g: G, w: number, h: number, n: number, a: string, b: string) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < 0.5 ? a : b; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } };

/** sea: deep blue-teal with painted wave dashes (toon water, reads in every light) */
const seaTex = () => canvasTex(512, 512, (g) => {
  g.fillStyle = '#2f6f8a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) { const x = rnd() * 512, y = rnd() * 512, r = 30 + rnd() * 90, gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rnd() < 0.5 ? 'rgba(20,60,90,.25)' : 'rgba(90,170,190,.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.lineCap = 'round';
  for (let i = 0; i < 150; i++) { const x = rnd() * 512, y = rnd() * 512, l = 10 + rnd() * 26; g.strokeStyle = rnd() < 0.7 ? 'rgba(200,236,240,.55)' : 'rgba(20,50,70,.35)'; g.lineWidth = 2 + rnd() * 2;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 4, x + l, y); g.stroke(); }
}, 40, 40);
const plankTex = (base: string, n = 6, vertical = false) => canvasTex(512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  const step = 512 / n;
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(${rnd() < 0.5 ? '255,230,190' : '60,35,20'},${0.04 + rnd() * 0.08})`; vertical ? g.fillRect(i * step, 0, step, 512) : g.fillRect(0, i * step, 512, step);
    for (let k = 0; k < 9; k++) { g.strokeStyle = 'rgba(60,35,20,.22)'; g.lineWidth = 1; g.beginPath(); const o = i * step + rnd() * step;
      if (vertical) { g.moveTo(o, 0); g.bezierCurveTo(o + 6, 170, o - 6, 340, o + 3, 512); } else { g.moveTo(0, o); g.bezierCurveTo(170, o + 6, 340, o - 6, 512, o + 3); } g.stroke(); }
    g.fillStyle = 'rgba(40,22,12,.7)'; vertical ? g.fillRect(i * step - 2, 0, 4, 512) : g.fillRect(0, i * step - 2, 512, 4);
    for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(40,22,12,.6)'; const a = rnd() * 512; vertical ? g.fillRect(i * step + 6, a, 4, 4) : g.fillRect(a, i * step + 6, 4, 4); }   // nails
  }
});
const whitewashTex = () => canvasTex(256, 256, (g) => { g.fillStyle = '#ece2cf'; g.fillRect(0, 0, 256, 256); speckle(g, 256, 256, 1500, 'rgba(150,130,100,.18)', 'rgba(255,255,255,.3)');
  for (let i = 0; i < 12; i++) { const x = rnd() * 256, y = rnd() * 256, r = 20 + rnd() * 40, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(170,140,100,.15)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } });
const thatchTex = () => canvasTex(256, 256, (g) => { g.fillStyle = '#b08a4a'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) { const x = rnd() * 256, y = rnd() * 256; g.strokeStyle = rnd() < 0.5 ? 'rgba(90,60,25,.45)' : 'rgba(230,200,130,.45)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 4 - 2, y + 14 + rnd() * 10); g.stroke(); }
  for (let y = 0; y < 256; y += 32) { g.fillStyle = 'rgba(70,45,20,.35)'; g.fillRect(0, y, 256, 3); } }, 2, 2);
const rockTex = (base: string, dark: string) => canvasTex(512, 512, (g) => { g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { const x = rnd() * 512, y = rnd() * 512, r = 20 + rnd() * 80, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rnd() < 0.5 ? dark : 'rgba(255,255,255,.08)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.strokeStyle = 'rgba(20,16,20,.35)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const x = rnd() * 512; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + rnd() * 60 - 30, 512); g.stroke(); }   // lava runnels / gullies
  speckle(g, 512, 512, 2500, 'rgba(0,0,0,.2)', 'rgba(255,255,255,.12)'); }, 3, 1);
const sandTex = () => canvasTex(512, 512, (g) => { g.fillStyle = '#e2c992'; g.fillRect(0, 0, 512, 512); speckle(g, 512, 512, 5000, 'rgba(150,110,60,.25)', 'rgba(255,250,230,.35)');
  for (let i = 0; i < 20; i++) { g.strokeStyle = 'rgba(160,120,70,.2)'; g.lineWidth = 3; g.beginPath(); const y = rnd() * 512; g.moveTo(0, y); g.bezierCurveTo(170, y + 10, 340, y - 10, 512, y + 4); g.stroke(); } }, 12, 12);
const wallpaperTex = () => canvasTex(512, 512, (g) => { g.fillStyle = '#5f7a6a'; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = 'rgba(255,240,210,.12)'; g.fillRect(x, 0, 26, 512); }
  for (let x = 32; x < 512; x += 64) for (let y = 32; y < 512; y += 64) { g.fillStyle = 'rgba(240,220,170,.35)'; g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + 8, y); g.lineTo(x, y + 12); g.lineTo(x - 8, y); g.closePath(); g.fill(); }
  g.fillStyle = '#5a3a24'; g.fillRect(0, 380, 512, 132); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 380, 512, 6); }, 3, 1);
/** old-world globe: ocean, a lat/long grid and simple tan landmass blobs (decorative, not a real map) */
const globeTex = () => canvasTex(1024, 512, (g) => {
  g.fillStyle = '#7fa8b8'; g.fillRect(0, 0, 1024, 512);
  const land = (pts: number[][]) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath(); g.fillStyle = '#e2cf9a'; g.fill(); g.strokeStyle = '#6b5a3a'; g.lineWidth = 3; g.stroke(); };
  land([[150, 120], [260, 90], [330, 140], [300, 220], [250, 250], [270, 330], [230, 430], [200, 330], [150, 250], [110, 170]]);
  land([[470, 110], [560, 90], [600, 150], [560, 200], [600, 260], [570, 380], [520, 400], [500, 300], [460, 220], [440, 160]]);
  land([[600, 100], [800, 80], [900, 130], [870, 200], [780, 230], [720, 260], [650, 210], [610, 160]]);
  land([[800, 300], [880, 290], [900, 340], [840, 370], [790, 350]]);
  land([[760, 250], [790, 255], [800, 268], [770, 272]]);   // the island arc where Krakatoa sits
  g.strokeStyle = 'rgba(40,60,80,.35)'; g.lineWidth = 1.5; for (let x = 0; x <= 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); } for (let y = 0; y <= 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
});
/** a handwritten page (report book / ship's log): ruled lines, scribbles and one legible line */
export const pageTex = (line: string) => canvasTex(512, 384, (g) => {
  g.fillStyle = '#f2e6c8'; g.fillRect(0, 0, 512, 384); speckle(g, 512, 384, 600, 'rgba(150,120,70,.15)', 'rgba(255,255,255,.2)');
  g.strokeStyle = 'rgba(90,110,150,.35)'; g.lineWidth = 1; for (let y = 40; y < 384; y += 28) { g.beginPath(); g.moveTo(20, y); g.lineTo(492, y); g.stroke(); }
  g.strokeStyle = 'rgba(40,30,50,.55)'; g.lineWidth = 2; for (let y = 40; y < 150; y += 28) { g.beginPath(); let x = 30; g.moveTo(x, y - 6); while (x < 470) { x += 8; g.lineTo(x, y - 6 + Math.sin(x * 0.7) * 4); } g.stroke(); }
  g.fillStyle = '#2a1f3a'; g.font = 'italic bold 30px serif'; const words = line.split(' '); let row = '', y = 200;
  for (const w of words) { if (g.measureText(row + w).width > 440) { g.fillText(row, 32, y); row = ''; y += 34; } row += w + ' '; } g.fillText(row, 32, y);
});
/** newspaper front page with a headline (in-world text) */
export const newspaperTex = (headline: string) => canvasTex(512, 720, (g) => {
  g.fillStyle = '#ece6d6'; g.fillRect(0, 0, 512, 720); speckle(g, 512, 720, 800, 'rgba(120,110,90,.15)', 'rgba(255,255,255,.2)');
  g.fillStyle = '#1e1a1e'; g.textAlign = 'center'; g.font = 'bold 44px serif'; g.fillText('THE MORNING GAZETTE', 256, 64);
  g.fillRect(24, 82, 464, 4); g.fillRect(24, 92, 464, 2);
  g.font = 'bold 64px serif'; const words = headline.split(' '); let row = '', y = 170;
  for (const w of words) { if (g.measureText(row + w).width > 460) { g.fillText(row.trim(), 256, y); row = ''; y += 66; } row += w + ' '; } g.fillText(row.trim(), 256, y);
  g.fillStyle = '#6a6a6a'; g.fillRect(40, y + 30, 200, 150); g.fillStyle = '#9a9a9a'; g.beginPath(); g.moveTo(60, y + 170); g.lineTo(140, y + 80); g.lineTo(220, y + 170); g.fill();   // photo: an island
  g.fillStyle = 'rgba(30,26,30,.6)'; for (let c = 0; c < 2; c++) for (let l = 0; l < 16; l++) g.fillRect(c === 0 ? 260 : 40, y + 30 + l * 14 + (c ? 160 : 0), 210, 5);
});
const barometerTex = () => canvasTex(512, 512, (g) => {
  g.fillStyle = '#f4ecd8'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
  g.strokeStyle = '#2a2230'; g.lineCap = 'round';
  for (let i = 0; i <= 40; i++) { const a = Math.PI * (0.75 + 1.5 * i / 40), r0 = i % 5 ? 200 : 180; g.lineWidth = i % 5 ? 3 : 6; g.beginPath(); g.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0); g.lineTo(256 + Math.cos(a) * 225, 256 + Math.sin(a) * 225); g.stroke(); }
  g.fillStyle = '#2a2230'; g.font = 'bold 34px serif'; g.textAlign = 'center'; g.fillText('STORMY', 140, 400); g.fillText('FAIR', 372, 400); g.fillText('CHANGE', 256, 120);
});

export function useKrakMats() {
  return useMemo(() => {
    seed = 3;
    return {
      sea: toon({map: seaTex()}, 0.4), foam: toon({color: '#eef6f4', fog: false}), seaDeep: toon({color: '#1d4b6c', fog: false}),   // wave: no haze, it must read at distance
      // the tsunami is painted flat (unlit): a low morning sun on its face otherwise clips it to cream
      waveFace: new THREE.MeshBasicMaterial({vertexColors: true, fog: false}), waveFoam: new THREE.MeshBasicMaterial({color: '#e9f4f6', fog: false}),
      plank: toon({map: plankTex('#9a6a3e', 8)}), plankD: toon({map: plankTex('#6e4528', 5, true)}), deck: toon({map: plankTex('#c09a62', 10)}),
      wood: toon({color: '#8a5a32'}), woodD: toon({color: '#5a3a22'}), rope: toon({color: '#c9a46a'}),
      whitewash: toon({map: whitewashTex()}), roofRed: toon({color: '#a8442e'}), thatch: toon({map: thatchTex()}), shutter: toon({color: '#2f6f73'}),
      rock: toon({map: rockTex('#4a4248', 'rgba(20,16,22,.35)')}), rockL: toon({map: rockTex('#6a5e58', 'rgba(30,24,22,.3)')}),
      ash: toon({color: '#4e4850', fog: false}), ashL: toon({color: '#77707a', fog: false}), ashD: toon({color: '#2e2a32', fog: false}),   // fog off: the column stays dark and heavy at any distance
      lava: new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 0.9, 0.25), toneMapped: true}),
      ring: new THREE.MeshBasicMaterial({color: '#e8f4ff', transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide}),
      sand: toon({map: sandTex()}), palm: toon({color: '#3d7a3e', side: THREE.DoubleSide}), palmD: toon({color: '#2c5e30', side: THREE.DoubleSide}), trunk: toon({color: '#8a6040'}),
      iron: toon({color: '#2e2a33'}), funnel: toon({color: '#1e1c22'}), funnelBand: toon({color: '#b2391f'}), brass: toon({color: '#c8a04a'}, 0.5),
      sail: toon({color: '#ece2c8', side: THREE.DoubleSide}), hull: toon({color: '#26242c'}), white: toon({color: '#f2eee6'}),
      wallpaper: toon({map: wallpaperTex()}), floorWood: toon({map: plankTex('#7a4a2a', 7)}), desk: toon({color: '#6a3a22'}), green: toon({color: '#2e5a4a'}),
      globe: toon({map: globeTex()}, 0.3), barometer: toon({map: barometerTex()}), needle: toon({color: '#b2391f'}),
      lampGlow: new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 1.6, 0.8), toneMapped: true}),
      glass: new THREE.MeshBasicMaterial({color: '#a8c4d4', transparent: true, opacity: 0.35, depthWrite: false}),
      reportPage: toon({map: pageTex('like the distant roar of heavy guns')}), logPage: toon({map: pageTex('I am convinced that the Day of Judgement has come.')}),
      newspaper: toon({map: newspaperTex('NEW ISLAND RISES FROM THE SEA'), side: THREE.DoubleSide}),
      cover: toon({color: '#5a2a22'}), cloth: toon({color: '#b2391f'}),
    };
  }, []);
}
export type KrakMats = ReturnType<typeof useKrakMats>;
