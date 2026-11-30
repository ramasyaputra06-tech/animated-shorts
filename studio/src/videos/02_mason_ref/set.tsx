// Ancient Egyptian stone workshop (open-air courtyard in the sun): sandstone paving, a back wall of big ashlar blocks with a painted
// frieze, two papyrus columns, rough blocks waiting to be cut, a half-carved statue on a wooden sledge, tools, water jar, palms and a
// pyramid on the horizon. Same style as the kit sets: flat toon materials + canvas textures, chunky simplified solids, the ink pass
// outlines everything.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon as toon} from '../../engine/look/look';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};

type V3 = [number, number, number];
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rx = 1, ry = 1) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
};
/** sandstone surface: speckle, soft weathering blotches, chisel marks */
const stoneNoise = (g: CanvasRenderingContext2D, w: number, h: number, base: string, n = 1) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40 * n; i++) { const x = rnd() * w, y = rnd() * h, r = 20 + rnd() * 70; const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rnd() < 0.5 ? 'rgba(120,80,40,.10)' : 'rgba(255,240,210,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 2500 * n; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(90,55,25,.18)' : 'rgba(255,245,225,.22)'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); }
  g.strokeStyle = 'rgba(110,70,35,.16)'; g.lineWidth = 1.5;
  for (let i = 0; i < 60 * n; i++) { const x = rnd() * w, y = rnd() * h, a = 0.9 + rnd() * 0.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); g.stroke(); }
};
/** ashlar wall: staggered big blocks with dark joints, a painted frieze band with lotus / zigzag motifs (no writing) */
const wallTex = () => canvasTex(1024, 512, (g) => {
  stoneNoise(g, 1024, 512, '#dcb67c', 3);
  const rows = [0, 110, 210, 300, 400, 512];
  for (let r = 0; r < rows.length - 1; r++) {
    const y0 = rows[r], y1 = rows[r + 1]; let x = r % 2 ? -60 : 0;
    while (x < 1024) { const bw = 150 + rnd() * 110; g.fillStyle = `rgba(${rnd() < 0.5 ? '255,235,200' : '150,100,55'},${0.05 + rnd() * 0.08})`; g.fillRect(x, y0, bw, y1 - y0);
      g.fillStyle = 'rgba(70,40,20,.55)'; g.fillRect(x + bw - 3, y0, 5, y1 - y0); x += bw; }
    g.fillStyle = 'rgba(70,40,20,.6)'; g.fillRect(0, y1 - 3, 1024, 5);
    g.fillStyle = 'rgba(255,240,215,.35)'; g.fillRect(0, y0 + 2, 1024, 3);   // sunlit top lip of every course
  }
  // frieze (course 2): ochre band, blue / red lotus rhythm
  const fy = 118, fh = 84; g.fillStyle = '#c98f45'; g.fillRect(0, fy, 1024, fh);
  g.fillStyle = '#2f6f8a'; g.fillRect(0, fy, 1024, 10); g.fillRect(0, fy + fh - 10, 1024, 10);
  for (let x = 20; x < 1024; x += 64) {
    g.fillStyle = '#2f6f8a'; g.beginPath(); g.moveTo(x, fy + 66); g.quadraticCurveTo(x - 18, fy + 30, x, fy + 18); g.quadraticCurveTo(x + 18, fy + 30, x, fy + 66); g.fill();
    g.fillStyle = '#b2391f'; g.beginPath(); g.moveTo(x + 32, fy + 66); g.lineTo(x + 22, fy + 34); g.lineTo(x + 32, fy + 44); g.lineTo(x + 42, fy + 34); g.closePath(); g.fill();
    g.strokeStyle = '#3a2416'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, fy + 66); g.quadraticCurveTo(x - 18, fy + 30, x, fy + 18); g.quadraticCurveTo(x + 18, fy + 30, x, fy + 66); g.stroke();
  }
}, 3, 1);
const pavingTex = () => canvasTex(512, 512, (g) => {
  stoneNoise(g, 512, 512, '#d9b47c', 1.5);
  for (const [x, y, w, h] of [[0, 0, 256, 192], [256, 0, 256, 140], [0, 192, 170, 160], [170, 192, 342, 160], [256, 140, 256, 52], [0, 352, 300, 160], [300, 352, 212, 160]]) {
    g.fillStyle = `rgba(${rnd() < 0.5 ? '255,235,200' : '140,90,45'},${0.06 + rnd() * 0.08})`; g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(90,55,25,.55)'; g.lineWidth = 4; g.strokeRect(x, y, w, h);
  }
  g.fillStyle = 'rgba(245,230,200,.5)'; for (let i = 0; i < 400; i++) g.fillRect(rnd() * 512, rnd() * 512, 2, 2);   // stone dust
}, 6, 6);
const roughTex = (base: string) => canvasTex(256, 256, (g) => { stoneNoise(g, 256, 256, base, 0.6);
  g.strokeStyle = 'rgba(90,55,25,.3)'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { const y = rnd() * 256; g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + rnd() * 20 - 10); g.stroke(); } });
const woodTex = () => canvasTex(256, 64, (g) => { g.fillStyle = '#9a6a3a'; g.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 30; i++) { g.strokeStyle = `rgba(${rnd() < 0.5 ? '60,35,18' : '200,150,90'},.35)`; g.lineWidth = 1 + rnd() * 2; const y = rnd() * 64; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + 4, 170, y - 4, 256, y + rnd() * 6 - 3); g.stroke(); } });
const skyTex = () => canvasTex(16, 256, (g) => { const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#5f9fd8'); v.addColorStop(0.7, '#a9d0ee'); v.addColorStop(1, '#f2e2c2'); g.fillStyle = v; g.fillRect(0, 0, 16, 256); });

export const useSetData = () => useMemo(() => {
  seed = 7;
  return {
    wall: toon({map: wallTex()}), floor: toon({map: pavingTex()}),
    block: toon({map: roughTex('#d6ad72')}), blockB: toon({map: roughTex('#c99c62')}), granite: toon({map: roughTex('#9a8a86')}),
    column: toon({map: roughTex('#e2c18c')}), capital: toon({color: '#3f8a7a'}), capBand: toon({color: '#b2391f'}),
    wood: toon({map: woodTex()}), rope: toon({color: '#c9a46a'}), bronze: toon({color: '#c8893a'}, 0.4), clay: toon({color: '#b5603a'}), clayD: toon({color: '#8e4528'}),
    linen: toon({color: '#efe6d2', side: THREE.DoubleSide}), palm: toon({color: '#3d7a3e', side: THREE.DoubleSide}), palmD: toon({color: '#2c5e30', side: THREE.DoubleSide}), trunk: toon({color: '#8a6040'}),
    pyramid: toon({color: '#e8c48a'}), dune: toon({color: '#e9c992'}),
    sky: new THREE.MeshBasicMaterial({map: skyTex(), side: THREE.BackSide, fog: false, depthWrite: false}),
  };
}, []);
type Mats = ReturnType<typeof useSetData>;

const Box: React.FC<{m: THREE.Material; p: V3; s: V3; r?: V3; shadow?: boolean}> = ({m, p, s, r = [0, 0, 0], shadow = true}) => (
  <mesh material={m} position={p} rotation={r} castShadow={shadow} receiveShadow><boxGeometry args={s} /></mesh>);
const Cyl: React.FC<{m: THREE.Material; p: V3; rt: number; rb: number; h: number; r?: V3; seg?: number}> = ({m, p, rt, rb, h, r = [0, 0, 0], seg = 20}) => (
  <mesh material={m} position={p} rotation={r} castShadow receiveShadow><cylinderGeometry args={[rt, rb, h, seg]} /></mesh>);

/** papyrus column: tapered bundle shaft, red/teal bands, flared bell capital, square abacus */
const Column: React.FC<{d: Mats; p: V3; h: number}> = ({d, p, h}) => (<group position={p}>
  <Cyl m={d.block} p={[0, 0.12, 0]} rt={0.5} rb={0.56} h={0.24} />
  <Cyl m={d.column} p={[0, h / 2, 0]} rt={0.3} rb={0.4} h={h} seg={8} />
  {[0.75, 0.82, 0.89].map((k, i) => <Cyl key={i} m={i === 1 ? d.capBand : d.capital} p={[0, h * k, 0]} rt={0.33 - k * 0.04} rb={0.34 - k * 0.04} h={0.07} seg={8} />)}
  <Cyl m={d.capital} p={[0, h + 0.3, 0]} rt={0.62} rb={0.28} h={0.6} seg={8} />
  <Box m={d.block} p={[0, h + 0.68, 0]} s={[1.0, 0.16, 1.0]} />
</group>);

/** half-carved seated statue still joined to its rough block (front = +z) on a wooden sledge */
const Statue: React.FC<{d: Mats; p: V3; ry: number}> = ({d, p, ry}) => (<group position={p} rotation={[0, ry, 0]}>
  {[-0.4, 0.4].map((x) => <Box key={x} m={d.wood} p={[x, 0.07, 0]} s={[0.14, 0.14, 2.0]} />)}
  <Box m={d.wood} p={[0, 0.17, -0.7]} s={[1.1, 0.08, 0.14]} /><Box m={d.wood} p={[0, 0.17, 0.7]} s={[1.1, 0.08, 0.14]} />
  <Box m={d.granite} p={[0, 0.55, -0.1]} s={[1.0, 0.7, 1.5]} />                 {/* throne block */}
  <Box m={d.granite} p={[0, 1.35, -0.45]} s={[0.62, 0.95, 0.5]} />               {/* torso, roughed out */}
  <Box m={d.granite} p={[0, 0.98, 0.25]} s={[0.62, 0.22, 0.7]} />                {/* lap */}
  {[-0.17, 0.17].map((x) => <Box key={x} m={d.granite} p={[x, 0.68, 0.6]} s={[0.22, 0.72, 0.2]} />)}
  <mesh material={d.granite} position={[0, 2.0, -0.42]} castShadow receiveShadow><sphereGeometry args={[0.27, 16, 12]} /></mesh>   {/* finished head */}
  <mesh material={d.granite} position={[0, 2.02, -0.52]} rotation={[0.15, 0, 0]} castShadow><cylinderGeometry args={[0.36, 0.42, 0.55, 4, 1, false, Math.PI / 4]} /></mesh>   {/* nemes headdress */}
  <Box m={d.blockB} p={[0.0, 2.45, -0.6]} s={[0.9, 0.45, 0.7]} r={[0, 0, 0.04]} />   {/* uncut waste stone still on top */}
</group>);

const Palm: React.FC<{d: Mats; p: V3; h: number; lean: number}> = ({d, p, h, lean}) => (<group position={p} rotation={[0, 0, lean]}>
  <Cyl m={d.trunk} p={[0, h / 2, 0]} rt={0.14} rb={0.22} h={h} seg={7} />
  {Array.from({length: 8}, (_, i) => { const a = (i / 8) * Math.PI * 2; return (
    <group key={i} position={[0, h, 0]} rotation={[0, a, 0]}><mesh material={i % 2 ? d.palm : d.palmD} position={[0.9, -0.25, 0]} rotation={[0, 0, -0.5]} castShadow>
      <boxGeometry args={[1.9, 0.04, 0.42]} /></mesh></group>); })}
</group>);

const Jar: React.FC<{d: Mats; p: V3; s?: number}> = ({d, p, s = 1}) => (<group position={p} scale={s}>
  <mesh material={d.clay} position={[0, 0.32, 0]} scale={[1, 1.25, 1]} castShadow receiveShadow><sphereGeometry args={[0.26, 18, 14]} /></mesh>
  <Cyl m={d.clayD} p={[0, 0.66, 0]} rt={0.12} rb={0.1} h={0.16} />
</group>);

const Workshop: React.FC<{d: Mats}> = ({d}) => (<group>
  <mesh material={d.sky} scale={[120, 120, 120]}><sphereGeometry args={[1, 24, 12]} /></mesh>
  <mesh material={d.floor} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /></mesh>
  {/* back wall with frieze + a doorway to the desert */}
  <Box m={d.wall} p={[-4.2, 2.2, -5.0]} s={[6.4, 4.4, 0.8]} /><Box m={d.wall} p={[4.2, 2.2, -5.0]} s={[6.4, 4.4, 0.8]} />
  <Box m={d.wall} p={[0, 3.7, -5.0]} s={[2.0, 1.4, 0.8]} />
  <Box m={d.block} p={[0, 4.5, -4.95]} s={[14.8, 0.22, 1.0]} />
  {/* side wall, left */}
  <Box m={d.wall} p={[-7.0, 2.2, -1.0]} s={[0.8, 4.4, 8.0]} />
  {/* beyond the wall: palms, dunes, a pyramid on the horizon */}
  <Palm d={d} p={[-2.6, 0, -7.5]} h={6.0} lean={0.08} /><Palm d={d} p={[3.4, 0, -8.5]} h={6.8} lean={-0.1} /><Palm d={d} p={[0.8, 0, -11]} h={5.5} lean={0.05} />
  <mesh material={d.dune} position={[0, -6, -40]} scale={[40, 8, 10]}><sphereGeometry args={[1, 24, 12]} /></mesh>
  <mesh material={d.pyramid} position={[-9, 6, -55]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[13, 14, 4]} /></mesh>
  {/* columns */}
  <Column d={d} p={[-3.0, 0, -3.4]} h={4.0} /><Column d={d} p={[3.0, 0, -3.4]} h={4.0} />
  {/* linen awning between the columns (shade) */}
  <mesh material={d.linen} position={[0, 5.2, -2.4]} rotation={[-1.35, 0, 0]} castShadow><planeGeometry args={[6.6, 2.2]} /></mesh>
  {/* rough blocks waiting to be cut (left) */}
  <Box m={d.block} p={[-2.4, 0.45, -1.3]} s={[1.4, 0.9, 1.0]} r={[0, 0.2, 0]} />
  <Box m={d.blockB} p={[-2.2, 1.25, -1.4]} s={[1.0, 0.7, 0.8]} r={[0, -0.15, 0]} />
  <Box m={d.block} p={[-3.8, 0.55, -2.2]} s={[1.2, 1.1, 1.2]} r={[0, 0.5, 0]} />
  {/* stone work table with a squared block and tools */}
  <Box m={d.blockB} p={[2.1, 0.4, -0.6]} s={[1.6, 0.8, 0.9]} r={[0, -0.25, 0]} />
  <Box m={d.block} p={[2.0, 1.0, -0.6]} s={[0.6, 0.4, 0.45]} r={[0, 0.3, 0]} />
  <group position={[2.5, 0.82, -0.35]} rotation={[0, 0.6, 0]}>
    <Cyl m={d.wood} p={[0, 0.03, 0]} rt={0.025} rb={0.025} h={0.4} r={[0, 0, Math.PI / 2]} />
    <Box m={d.wood} p={[0.22, 0.03, 0]} s={[0.12, 0.14, 0.12]} />
  </group>
  <Cyl m={d.bronze} p={[1.6, 0.83, -0.3]} rt={0.015} rb={0.015} h={0.3} r={[0, 0.4, Math.PI / 2]} />
  {/* statue in progress (right back) */}
  <Statue d={d} p={[3.6, 0, -2.6]} ry={-0.5} />
  {/* water jars, basket of rope */}
  <Jar d={d} p={[-2.0, 0, -3.0]} /><Jar d={d} p={[-1.5, 0, -3.3]} s={0.8} />
  <Cyl m={d.rope} p={[1.0, 0.12, -2.2]} rt={0.3} rb={0.26} h={0.24} />
</group>);

type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d}) => <Workshop d={d} />;
export const SetAfter: React.FC<P> = () => null;
