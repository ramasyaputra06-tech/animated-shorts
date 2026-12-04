// Stonehenge kit (v18): sarsens, trilithons, bluestones, the full monument (build/ruin), ditch + bank, Durrington Walls houses, pigs, campfire,
// timber rails, raft, elephant, wheel/axe icons, DNA helix, urns, antler pick, hammerstone, timber circle, map of Britain/Europe (static labels).
import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, Cyl, Ball, CanvasPlane } from "./toon";
import { V3, seg, lerp, clamp } from "./kit";
import { Glow } from "./props";

const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- stone texture (lichen speckles, cracks) ---------- */
const stoneTex = (() => { const cache = new Map<string, THREE.CanvasTexture>(); return (a: string) => { const hit = cache.get(a); if (hit) return hit;
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!; g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { const x = rnd(i) * 256, y = rnd(i + 9) * 256, r = 1 + rnd(i + 3) * 5; g.fillStyle = i % 7 === 0 ? "rgba(170,180,120,.45)" : i % 3 ? "rgba(0,0,0,.08)" : "rgba(255,255,255,.10)"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(40,35,30,.28)"; g.lineWidth = 2; for (let i = 0; i < 7; i++) { g.beginPath(); let x = rnd(i + 50) * 256, y = 0; g.moveTo(x, y); while (y < 256) { x += (rnd(x + y) - 0.5) * 24; y += 18; g.lineTo(x, y); } g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; cache.set(a, t); return t; }; })();

// rough standing stone: beveled box (slightly tapered, lumpy) with texture + ink edges
const roughGeo = (() => { const cache = new Map<string, THREE.BufferGeometry>(); return (w: number, h: number, d: number, seed: number, taper = 0.85) => {
  const k = `${w}|${h}|${d}|${seed}|${taper}`; const hit = cache.get(k); if (hit) return hit;
  const g = new THREE.BoxGeometry(w, h, d, 3, 6, 2); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), u = y / h + 0.5, tp = lerp(1, taper, u);
    const n = (rnd(Math.round(x * 7) * 13 + Math.round(y * 5) * 7 + Math.round(z * 7) * 3 + seed) - 0.5) * 0.12;
    p.setXYZ(i, x * tp * (1 + n), y + (Math.abs(y) > h * 0.49 ? n * h * 0.25 : 0), z * tp * (1 + n)); }
  g.computeVertexNormals(); cache.set(k, g); return g; }; })();
export const Stone: React.FC<{ p: V3; s: V3; rot?: V3; color?: string; seed?: number; taper?: number }> = ({ p, s, rot = [0, 0, 0], color = "#b0aa9a", seed = 1, taper = 0.85 }) => {
  const geo = roughGeo(s[0], s[1], s[2], seed, taper); const tex = stoneTex(color);
  const edges = useMemo(() => new THREE.EdgesGeometry(geo, 35), [geo]);
  return (<group position={p} rotation={rot}>
    <mesh geometry={geo} castShadow receiveShadow><meshLambertMaterial map={tex} color="#ffffff" /></mesh>
    <lineSegments geometry={edges}><lineBasicMaterial color="#2a2620" /></lineSegments>
  </group>);
};
export const SARSEN = "#b9b2a0", BLUE = "#7f8c96";

// trilithon: two uprights + lintel (show = 0..1 lintel drop-in)
export const Trilithon: React.FC<{ p: V3; rotY?: number; h?: number; w?: number; seed?: number; lintel?: number }> = ({ p, rotY = 0, h = 6.6, w = 2.2, seed = 1, lintel = 1 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Stone p={[-w * 0.62, h / 2, 0]} s={[w, h, 1.3]} seed={seed} />
    <Stone p={[w * 0.62, h / 2, 0]} s={[w, h, 1.3]} seed={seed + 1} />
    {lintel > 0 ? <Stone p={[0, h + 0.55 + (1 - lintel) * 6, 0]} s={[w * 2.6, 1.1, 1.3]} seed={seed + 2} taper={1} /> : null}
  </group>
);

/* ---------- the monument ---------- */
// built: 0..1 (ditch first, then sarsens rising in order, then lintels); ruin: modern state (gaps + fallen stones)
export const Stonehenge: React.FC<{ p?: V3; s?: number; built?: number; ruin?: boolean; ditch?: boolean; avenue?: boolean }> = ({ p = [0, 0, 0], s = 1, built = 1, ruin = false, ditch = true, avenue = true }) => {
  const R = 15, N = 30;
  const missing = (i: number) => ruin && [3, 4, 9, 13, 14, 15, 18, 19, 20, 24].includes(i);
  const kS = clamp(built * 1.6 - 0.1), kL = clamp(built * 2.2 - 1.2);
  return (<group position={p} scale={s}>
    {ditch ? <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow><ringGeometry args={[52, 56, 96]} /><meshLambertMaterial color="#4f7a30" /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}><torusGeometry args={[50, 1.4, 6, 96]} /><meshLambertMaterial color="#6fa840" /></mesh>
    </> : null}
    {avenue ? <>{[-6, 6].map((x) => <mesh key={x} position={[x, 0.15, 56 + 30]} rotation={[0, 0, 0]}><boxGeometry args={[1.4, 0.5, 60]} /><meshLambertMaterial color="#6fa040" /></mesh>)}
      <Stone p={[0, 2.4, 70]} s={[2.6, 4.8, 2.2]} rot={[0.12, 0.3, 0.05]} seed={77} taper={0.7} /></> : null}
    {/* sarsen circle + continuous lintel ring */}
    {Array.from({ length: N }, (_, i) => { const a = (i / N) * Math.PI * 2, k = clamp(kS * N - i * 0.8); if (k <= 0 || missing(i)) return null;
      const fallen = ruin && (i === 21 || i === 8);
      return <group key={i} position={[Math.sin(a) * R, 0, Math.cos(a) * R]} rotation={[0, a, 0]}>
        {fallen ? <Stone p={[0, 0.6, 2.4]} s={[2.1, 4.1, 1.1]} rot={[Math.PI / 2 - 0.1, 0, 0.2]} seed={i} /> : <Stone p={[0, 2.05 * k - 2.05 * (1 - k), 0]} s={[2.1, 4.1, 1.1]} seed={i} />}
      </group>; })}
    {kL > 0 ? Array.from({ length: N }, (_, i) => { const a = ((i + 0.5) / N) * Math.PI * 2, k = clamp(kL * N - i * 0.8); if (k <= 0) return null;
      if (ruin && ![0, 1, 2, 5, 6, 26, 27, 28, 29].includes(i)) return null;
      return <group key={"l" + i} rotation={[0, a, 0]}><Stone p={[0, 4.65 + (1 - k) * 5, R]} s={[3.2, 0.8, 1.05]} seed={i + 40} taper={1} /></group>; }) : null}
    {/* inner horseshoe of 5 trilithons, opening north-east (+z) */}
    {[[-0.95, 6.0], [-0.5, 6.6], [0, 7.3], [0.5, 6.6], [0.95, 6.0]].map(([a0, h], i) => { const a = Math.PI + a0 * 1.0, r = 8.5, k = clamp(kS * 5 - i * 0.7);
      if (k <= 0 || (ruin && (i === 1 || i === 4))) return null;
      return <Trilithon key={"t" + i} p={[Math.sin(a) * r, -(1 - k) * h, Math.cos(a) * r]} rotY={a} h={h} seed={i * 3 + 90} lintel={ruin && i === 3 ? 0 : clamp(kL * 3 - i * 0.3)} />; })}
    {/* bluestone circle + horseshoe */}
    {Array.from({ length: 44 }, (_, i) => { const a = (i / 44) * Math.PI * 2, k = clamp(kS * 3 - 0.4 - i * 0.02); if (k <= 0 || (ruin && i % 3 === 1)) return null;
      return <Stone key={"b" + i} p={[Math.sin(a) * 11.5, 1.0 * k, Math.cos(a) * 11.5]} rot={[0, a, ruin && i % 5 === 0 ? 0.25 : 0]} s={[0.9, 2.0, 0.6]} color={BLUE} seed={i + 200} taper={0.75} />; })}
    {Array.from({ length: 15 }, (_, i) => { const a = Math.PI + (i / 14 - 0.5) * 2.2, k = clamp(kS * 3 - 0.6 - i * 0.03); if (k <= 0) return null;
      return <Stone key={"bh" + i} p={[Math.sin(a) * 5.6, 1.1 * k, Math.cos(a) * 5.6]} rot={[0, a, 0]} s={[0.7, 2.2, 0.5]} color={BLUE} seed={i + 300} taper={0.7} />; })}
    {built > 0.6 ? <Stone p={[0, 0.3, -3.2]} s={[4.9, 0.55, 1.0]} color="#8a6a5a" seed={999} taper={1} /> : null}
  </group>);
};

// lone bluestone pillar (Craig Rhos-y-felin style columns)
export const Bluestone: React.FC<{ p: V3; h?: number; rot?: V3; seed?: number }> = ({ p, h = 2.4, rot = [0, 0, 0], seed = 5 }) => <Stone p={[p[0], p[1] + h / 2, p[2]]} s={[0.95, h, 0.65]} rot={rot} color={BLUE} seed={seed} taper={0.75} />;

// rocky outcrop of natural pillars (quarry)
export const Outcrop: React.FC<{ p: V3; n?: number; seed?: number }> = ({ p, n = 16, seed = 3 }) => (<group position={p}>
  {Array.from({ length: n }, (_, i) => { const x = (rnd(seed + i) - 0.5) * 9, z = (rnd(seed + i + 40) - 0.5) * 4, h = 2.5 + rnd(i + seed * 3) * 4;
    return <Stone key={i} p={[x, h / 2 - 0.3, z]} s={[1.0, h, 0.8]} rot={[(rnd(i) - 0.5) * 0.2, rnd(i + 5) * 3, (rnd(i + 7) - 0.5) * 0.25]} color={i % 3 ? BLUE : "#6f7a84"} seed={seed * 10 + i} taper={0.8} />; })}
</group>);

/* ---------- earthworks / tools ---------- */
export const Ditch: React.FC<{ r: number; dug?: number; w?: number }> = ({ r, dug = 1, w = 3 }) => (<group>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}><ringGeometry args={[r - w / 2, r + w / 2, 96, 1, 0, Math.PI * 2 * dug]} /><meshLambertMaterial color="#6a5a3a" /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}><ringGeometry args={[r - w * 0.3, r + w * 0.3, 96, 1, 0, Math.PI * 2 * dug]} /><meshLambertMaterial color="#e9e4d4" /></mesh>
  {Array.from({ length: Math.floor(48 * dug) }, (_, i) => { const a = (i / 48) * Math.PI * 2; return <Ball key={i} p={[Math.sin(a) * (r + w), 0.35, Math.cos(a) * (r + w)]} r={0.9} s={[1.6, 0.5, 1]} color="#ece6d2" />; })}
</group>);
export const AntlerPick: React.FC<{ p: V3; rot?: V3; s?: number }> = ({ p, rot = [0, 0, 0], s = 1 }) => (<group position={p} rotation={rot} scale={s}>
  <Cyl p={[0, 0.6, 0]} rt={0.06} rb={0.08} h={1.2} color="#d8c6a0" line={2} /><Cyl p={[0.18, 1.0, 0]} rt={0.04} rb={0.06} h={0.5} rot={[0, 0, -0.8]} color="#d8c6a0" line={2} /><Cyl p={[-0.2, 0.25, 0]} rt={0.03} rb={0.06} h={0.45} rot={[0, 0, 1.2]} color="#d8c6a0" line={2} />
</group>);
export const HammerStone: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => <Ball p={p} r={0.3 * s} s={[1.2, 0.9, 1]} color="#9a9488" />;
export const Rails: React.FC<{ p: V3; L: number; rotY?: number; n?: number }> = ({ p, L, rotY = 0, n }) => { const k = n ?? Math.round(L / 1.6); return (<group position={p} rotation={[0, rotY, 0]}>
  {[-0.7, 0.7].map((z) => <Cyl key={z} p={[0, 0.15, z]} rt={0.16} h={L} rot={[0, 0, Math.PI / 2]} color="#8a5c34" line={2} />)}
  {Array.from({ length: k }, (_, i) => <Cyl key={i} p={[-L / 2 + (i + 0.5) * (L / k), 0.08, 0]} rt={0.12} h={2.2} rot={[Math.PI / 2, 0, 0]} color="#7a4e2a" line={1} />)}
</group>); };
// sledge carrying a stone (upright stone lying on its side)
export const StoneSledge: React.FC<{ p: V3; rotY?: number; L?: number; color?: string; ropeL?: number; ropes?: number }> = ({ p, rotY = 0, L = 4.2, color = SARSEN, ropeL = 6, ropes = 2 }) => (<group position={p} rotation={[0, rotY, 0]}>
  {[-0.6, 0.6].map((z) => <group key={z}><Box p={[0, 0.14, z]} s={[L, 0.26, 0.24]} color="#8a5a30" line={2} /><Box p={[L / 2 + 0.15, 0.32, z]} s={[0.45, 0.22, 0.24]} rot={[0, 0, 0.6]} color="#8a5a30" line={2} /></group>)}
  {[-1, 0, 1].map((x) => <Box key={x} p={[x * L * 0.33, 0.32, 0]} s={[0.2, 0.14, 1.6]} color="#7a4e28" line={1} />)}
  <Stone p={[0, 0.95, 0]} s={[L * 0.95, 1.1, 1.3]} color={color} seed={L * 10} taper={1} />
  {Array.from({ length: ropes }, (_, i) => { const z = (i - (ropes - 1) / 2) * 0.7; return <Cyl key={i} p={[L / 2 + 0.3 + ropeL / 2, 0.5, z]} rt={0.045} h={ropeL} rot={[0, 0, Math.PI / 2]} color="#c9a878" line={1} />; })}
</group>);

/* ---------- Durrington Walls ---------- */
const thatchTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
  g.fillStyle = "#b38a4a"; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 500; i++) { g.strokeStyle = i % 3 ? "rgba(90,60,20,.35)" : "rgba(240,210,140,.4)"; g.lineWidth = 1.5; const x = rnd(i) * 128, y = rnd(i + 1) * 128; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd(i + 2) - 0.5) * 4, y + 12); g.stroke(); }
  t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
export const House: React.FC<{ p: V3; rotY?: number; s?: number; smoke?: boolean; t?: number }> = ({ p, rotY = 0, s = 1, smoke = true, t = 0 }) => (<group position={p} rotation={[0, rotY, 0]} scale={s}>
  <Box p={[0, 1.0, 0]} s={[5, 2.0, 5]} color="#a07a4e" line={2} />
  {[-1.6, 0, 1.6].map((x) => <Box key={x} p={[x, 1.0, 2.52]} s={[0.12, 2.0, 0.05]} color="#7a5a34" line={0} />)}
  <Box p={[0, 0.8, 2.53]} s={[1.1, 1.6, 0.06]} color="#3a2a1a" line={2} />
  <mesh position={[0, 3.3, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[4.6, 2.8, 4]} /><meshLambertMaterial map={thatchTex()} /></mesh>
  {smoke ? Array.from({ length: 4 }, (_, i) => { const k = ((t * 0.35 + i / 4) % 1); return <mesh key={i} position={[0.3 * Math.sin(k * 5 + i), 4.6 + k * 4, 0]}><sphereGeometry args={[0.35 + k * 0.6, 10, 8]} /><meshBasicMaterial color="#e6e6ea" transparent opacity={0.55 * (1 - k)} depthWrite={false} /></mesh>; }) : null}
</group>);
export const Village: React.FC<{ area: [number, number, number, number]; n?: number; seed?: number; t?: number; avoid?: (x: number, z: number) => boolean }> = ({ area, n = 30, seed = 3, t = 0, avoid }) => {
  const pts = useMemo(() => { const o: [number, number, number][] = []; let k = 0; while (o.length < n && k < n * 20) { k++; const x = lerp(area[0], area[1], rnd(seed * 31 + k)), z = lerp(area[2], area[3], rnd(seed * 17 + k * 3));
    if (avoid && avoid(x, z)) continue; if (o.some(([a, b]) => Math.hypot(a - x, b - z) < 8)) continue; o.push([x, z, rnd(k) * 1.6 - 0.8]); } return o; }, [n, seed]);
  return <>{pts.map(([x, z, r], i) => <House key={i} p={[x, 0, z]} rotY={r} s={0.9 + rnd(i) * 0.25} smoke={i % 3 === 0} t={t + i} />)}</>;
};
export const Hearth: React.FC<{ p: V3; t: number; s?: number }> = ({ p, t, s = 1 }) => (<group position={p} scale={s}>
  {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return <Ball key={i} p={[Math.sin(a) * 0.75, 0.12, Math.cos(a) * 0.75]} r={0.2} color="#8a8478" />; })}
  {[0, 1.2, 2.4].map((a) => <Cyl key={a} p={[0, 0.15, 0]} rt={0.09} h={1.3} rot={[Math.PI / 2, a, 0]} color="#5a3a1e" line={1} />)}
  {Array.from({ length: 5 }, (_, i) => { const fl = 0.75 + 0.25 * Math.sin(t * 13 + i * 2.1); return <mesh key={i} position={[(i - 2) * 0.13, 0.35 + 0.25 * fl, Math.sin(i) * 0.1]}><coneGeometry args={[0.2, 0.8 * fl, 6]} /><meshBasicMaterial color={i % 2 ? "#ffb02a" : "#ff6a1a"} /></mesh>; })}
  <Glow p={[0, 0.7, 0]} r={1.6} color="rgba(255,150,60,1)" o={0.55} />
  <pointLight position={[0, 1.0, 0]} intensity={6} distance={9} color="#ff9a40" />
</group>);
export const BedBox: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => (<group position={p} rotation={[0, rotY, 0]}>
  <Box p={[0, 0.25, 0]} s={[2.0, 0.5, 0.9]} color="#8a6038" line={2} /><Box p={[0, 0.45, 0]} s={[1.8, 0.12, 0.75]} color="#c9b48a" line={1} />
</group>);

/* ---------- animals ---------- */
export const Pig: React.FC<{ p: V3; rotY?: number; t?: number; s?: number; color?: string; walk?: number; roast?: boolean }> = ({ p, rotY = 0, t = 0, s = 1, color = "#e8a8a0", walk = 0, roast }) => {
  const sw = Math.sin(walk * 7) * 0.45, bob = Math.abs(Math.sin(walk * 7)) * 0.05;
  return (<group position={p} rotation={[roast ? Math.PI / 2 : 0, rotY, 0]} scale={s}>
    <Ball p={[0, 0.75 + bob, 0]} r={0.6} s={[1.55, 0.95, 1]} color={color} />
    <Ball p={[0.95, 0.85 + bob, 0]} r={0.38} color={color} /><Cyl p={[1.3, 0.8 + bob, 0]} rt={0.16} h={0.14} rot={[0, 0, Math.PI / 2]} color="#d98a84" line={2} />
    {[-1, 1].map((z) => <group key={z}><Ball p={[1.05, 1.18 + bob, z * 0.2]} r={0.12} s={[0.6, 1.2, 0.8]} color={color} /><Ball p={[1.2, 0.95 + bob, z * 0.14]} r={0.045} color="#1a1410" ink={0} /></group>)}
    {[[0.5, 0.3], [0.5, -0.3], [-0.5, 0.3], [-0.5, -0.3]].map(([x, z], i) => <group key={i} position={[x, 0.45, z]} rotation={[0, 0, (i % 2 ? 1 : -1) * sw]}><Cyl p={[0, -0.2, 0]} rt={0.09} h={0.45} color={color} line={2} /></group>)}
    <Cyl p={[-0.95, 0.95 + bob, 0]} rt={0.03} h={0.3} rot={[0, 0, 0.9 + Math.sin(t * 9) * 0.3]} color={color} line={1} />
  </group>);
};
export const Elephant: React.FC<{ p: V3; rotY?: number; s?: number; t?: number }> = ({ p, rotY = 0, s = 1, t = 0 }) => (<group position={p} rotation={[0, rotY, 0]} scale={s}>
  <Ball p={[0, 2.2, 0]} r={1.5} s={[1.5, 1.05, 1]} color="#9a9aa4" />
  <Ball p={[2.1, 2.7, 0]} r={0.95} color="#9a9aa4" />
  {[-1, 1].map((z) => <Ball key={z} p={[1.9, 2.8, z * 0.95]} r={0.8} s={[0.25, 1.1, 1]} color="#8a8a96" />)}
  {[-1, 1].map((z) => <Ball key={"e" + z} p={[2.75, 3.0, z * 0.42]} r={0.1} color="#1a1410" ink={0} />)}
  <group position={[2.85, 2.4, 0]} rotation={[0, 0, -0.25 + Math.sin(t * 2) * 0.15]}><Cyl p={[0, -0.8, 0]} rt={0.18} rb={0.3} h={1.8} color="#9a9aa4" line={2} /></group>
  {[[1, 0.6], [1, -0.6], [-1, 0.6], [-1, -0.6]].map(([x, z], i) => <Cyl key={i} p={[x, 0.75, z]} rt={0.42} h={1.6} color="#9a9aa4" line={2} />)}
  {[-1, 1].map((z) => <Cyl key={"t" + z} p={[2.75, 2.1, z * 0.5]} rt={0.05} rb={0.1} h={0.8} rot={[0, 0, -0.9]} color="#f4f0e4" line={1} />)}
</group>);

/* ---------- fire / camp ---------- */
export const Campfire: React.FC<{ p: V3; t: number; s?: number; light?: number }> = ({ p, t, s = 1, light = 10 }) => (<group position={p} scale={s}>
  {[0, 1.1, 2.2].map((a) => <Cyl key={a} p={[0, 0.18, 0]} rt={0.12} h={1.8} rot={[Math.PI / 2, a, 0]} color="#5a3a1e" line={1} />)}
  {Array.from({ length: 7 }, (_, i) => { const fl = 0.7 + 0.3 * Math.sin(t * 11 + i * 1.7); const a = i * 0.9; return <mesh key={i} position={[Math.sin(a) * 0.25, 0.45 + 0.4 * fl, Math.cos(a) * 0.25]}><coneGeometry args={[0.3, 1.3 * fl, 6]} /><meshBasicMaterial color={i % 3 === 0 ? "#ffe07a" : i % 2 ? "#ffa02a" : "#ff5a1a"} /></mesh>; })}
  {Array.from({ length: 6 }, (_, i) => { const k = (t * 0.8 + i / 6) % 1; return <Ball key={"s" + i} p={[Math.sin(i * 2 + k * 3) * 0.3, 1.4 + k * 2.4, 0]} r={0.06} color="#ffd070" ink={0} />; })}
  <Glow p={[0, 1.0, 0]} r={3.2} color="rgba(255,150,60,1)" o={0.55} />
  <pointLight position={[0, 1.4, 0]} intensity={light} distance={16} color="#ff9a40" />
</group>);
export const RoastSpit: React.FC<{ p: V3; t: number }> = ({ p, t }) => (<group position={p}>
  <Campfire p={[0, 0, 0]} t={t} s={0.8} />
  {[-1.3, 1.3].map((x) => <group key={x}><Cyl p={[x, 0.8, 0]} rt={0.05} h={1.6} color="#5a3a1e" line={1} /></group>)}
  <Cyl p={[0, 1.55, 0]} rt={0.04} h={2.8} rot={[0, 0, Math.PI / 2]} color="#5a3a1e" line={1} />
  <group position={[0, 1.55, 0]} rotation={[t * 0.8, 0, 0]}><Ball p={[0, 0, 0]} r={0.55} s={[1.6, 0.8, 0.9]} color="#a8582a" /></group>
</group>);
export const BonePile: React.FC<{ p: V3; n?: number; seed?: number }> = ({ p, n = 40, seed = 2 }) => (<group position={p}>
  {Array.from({ length: n }, (_, i) => { const r = rnd(seed + i) * 1.6, a = rnd(seed + i + 9) * 7, y = 0.08 + (1.6 - r) * 0.25 * rnd(i);
    return <group key={i} position={[Math.sin(a) * r, y, Math.cos(a) * r]} rotation={[rnd(i) * 3, rnd(i + 1) * 3, rnd(i + 2) * 3]}><Cyl p={[0, 0, 0]} rt={0.05} h={0.6} color="#efe6cc" line={1} /><Ball p={[0, 0.3, 0]} r={0.08} color="#efe6cc" ink={0} /><Ball p={[0, -0.3, 0]} r={0.08} color="#efe6cc" ink={0} /></group>; })}
</group>);
export const Urn: React.FC<{ p: V3; s?: number; color?: string }> = ({ p, s = 1, color = "#9a6a42" }) => (<group position={p} scale={s}>
  <Cyl p={[0, 0.3, 0]} rt={0.32} rb={0.22} h={0.6} color={color} line={2} /><Cyl p={[0, 0.65, 0]} rt={0.36} rb={0.33} h={0.12} color={color} line={2} />
  {[0.18, 0.4].map((y) => <Cyl key={y} p={[0, y, 0]} rt={0.31} rb={0.3} h={0.03} color="#6a4428" line={0} />)}
</group>);
export const TimberCircle: React.FC<{ p: V3; rings?: number[]; t?: number }> = ({ p, rings = [6, 10, 14], t = 0 }) => (<group position={p}>
  {rings.map((r, j) => { const n = Math.round(r * 2.2); return Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return <Cyl key={j + "-" + i} p={[Math.sin(a) * r, 2.2 + j * 0.6, Math.cos(a) * r]} rt={0.35} rb={0.42} h={4.4 + j * 1.2} color={j % 2 ? "#8a5a32" : "#7a4e2a"} line={2} />; }); })}
  {void t}
</group>);
export const Raft: React.FC<{ p: V3; rotY?: number; t: number; stone?: boolean }> = ({ p, rotY = 0, t, stone = true }) => (<group position={[p[0], p[1] + Math.sin(t * 2) * 0.05, p[2]]} rotation={[Math.sin(t * 1.7) * 0.02, rotY, Math.sin(t * 1.3) * 0.025]}>
  {Array.from({ length: 7 }, (_, i) => <Cyl key={i} p={[0, 0.15, (i - 3) * 0.42]} rt={0.21} h={5.2} rot={[0, 0, Math.PI / 2]} color={i % 2 ? "#8a5c34" : "#7a5030"} line={2} />)}
  {[-1.8, 1.8].map((x) => <Cyl key={x} p={[x, 0.38, 0]} rt={0.1} h={3.0} rot={[Math.PI / 2, 0, 0]} color="#6a4426" line={1} />)}
  {stone ? <Stone p={[0, 0.85, 0]} s={[3.4, 0.9, 1.0]} color={BLUE} seed={7} taper={1} /> : null}
</group>);
export const River: React.FC<{ x0: number; x1: number; z: number; w: number; t: number; color?: string }> = ({ x0, x1, z, w, t, color = "#3f86b8" }) => (<group>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(x0 + x1) / 2, 0.06, z]} receiveShadow><planeGeometry args={[x1 - x0, w]} /><meshLambertMaterial color={color} /></mesh>
  {Array.from({ length: 40 }, (_, i) => { const x = lerp(x0, x1, ((rnd(i) + t * 0.02) % 1)), zz = z + (rnd(i + 5) - 0.5) * w * 0.8; return <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.08, zz]}><planeGeometry args={[1.6, 0.08]} /><meshBasicMaterial color="#cfe8f6" transparent opacity={0.6} /></mesh>; })}
  {[-1, 1].map((sd) => <mesh key={sd} rotation={[-Math.PI / 2, 0, 0]} position={[(x0 + x1) / 2, 0.07, z + sd * (w / 2 + 0.4)]}><planeGeometry args={[x1 - x0, 0.9]} /><meshLambertMaterial color="#8a7a4a" /></mesh>)}
</group>);

/* ---------- icons for "no wheels / no metal / no horses" ---------- */
export const Wheel: React.FC<{ p: V3; r?: number; rot?: V3; spin?: number }> = ({ p, r = 1.2, rot = [0, 0, 0], spin = 0 }) => (<group position={p} rotation={rot}><group rotation={[0, 0, spin]}>
  <mesh><torusGeometry args={[r, 0.14, 8, 32]} /><meshLambertMaterial color="#7a4e28" /></mesh>
  {Array.from({ length: 8 }, (_, i) => <Cyl key={i} p={[0, 0, 0]} rt={0.06} h={r * 2} rot={[0, 0, (i / 8) * Math.PI]} color="#8a5a32" line={1} />)}
  <Cyl p={[0, 0, 0]} rt={0.22} h={0.3} rot={[Math.PI / 2, 0, 0]} color="#5a3a1e" line={2} />
</group></group>);
export const MetalAxe: React.FC<{ p: V3; rot?: V3; s?: number }> = ({ p, rot = [0, 0, 0], s = 1 }) => (<group position={p} rotation={rot} scale={s}>
  <Cyl p={[0, 0, 0]} rt={0.07} h={2.2} color="#8a5a32" line={2} /><Box p={[0.35, 0.85, 0]} s={[0.7, 0.55, 0.1]} color="#c8ccd4" line={2} />
</group>);

/* ---------- DNA helix ---------- */
export const DNA: React.FC<{ p: V3; t: number; h?: number; s?: number }> = ({ p, t, h = 8, s = 1 }) => (<group position={p} rotation={[0, t * 0.9, 0]} scale={s}>
  {Array.from({ length: 26 }, (_, i) => { const y = (i / 25) * h - h / 2, a = i * 0.55; const x = Math.sin(a) * 1.2, z = Math.cos(a) * 1.2;
    return <group key={i}><Ball p={[x, y, z]} r={0.22} color="#4ab0ff" /><Ball p={[-x, y, -z]} r={0.22} color="#ff6a9a" /><Cyl p={[0, y, 0]} rt={0.05} h={2.4} rot={[0, -a, Math.PI / 2]} color={i % 2 ? "#ffd24a" : "#7af0a0"} line={1} /></group>; })}
  <Glow p={[0, 0, 0]} r={5} color="rgba(120,200,255,1)" o={0.25} />
</group>);

/* ---------- maps (static labels; only the route lines animate) ---------- */
type MP = [number, number];
const BRITAIN: MP[] = [[0.47, 0.06], [0.55, 0.05], [0.58, 0.12], [0.53, 0.2], [0.6, 0.27], [0.62, 0.36], [0.68, 0.45], [0.72, 0.56], [0.78, 0.64], [0.84, 0.72], [0.86, 0.8], [0.8, 0.86], [0.66, 0.88], [0.52, 0.9], [0.4, 0.93], [0.32, 0.9], [0.4, 0.84], [0.5, 0.8], [0.44, 0.75], [0.34, 0.74], [0.3, 0.68], [0.38, 0.64], [0.42, 0.58], [0.36, 0.52], [0.42, 0.46], [0.4, 0.38], [0.34, 0.32], [0.38, 0.24], [0.34, 0.16], [0.42, 0.1]];
const IRELAND: MP[] = [[0.12, 0.5], [0.22, 0.45], [0.28, 0.52], [0.27, 0.64], [0.2, 0.72], [0.1, 0.7], [0.07, 0.6]];
export const MAPS = { STONEHENGE: [0.62, 0.83] as MP, WALES: [0.4, 0.76] as MP, WESTWOODS: [0.64, 0.79] as MP, SCOTLAND: [0.5, 0.12] as MP };
const routeAt = (pts: MP[], k: number): MP[] => { if (k <= 0) return [pts[0]]; const segs = pts.length - 1, u = k * segs, i = Math.min(segs - 1, Math.floor(u)), f = u - i; const o = pts.slice(0, i + 1); o.push([lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]); return o; };
export const BritainMap: React.FC<{ p: V3; s: number; rot?: V3; routes?: { pts: MP[]; k: number; color: string }[]; labels?: [string, MP, string?][]; dots?: [MP, string][] }> = ({ p, s, rot = [-Math.PI / 2, 0, 0], routes = [], labels = [], dots = [] }) => (
  <CanvasPlane p={p} s={[s, s * 1.25]} rot={rot} px={[1024, 1280]} draw={(c, W, H) => {
    c.fillStyle = "#4f8fc4"; c.fillRect(0, 0, W, H);
    c.strokeStyle = "rgba(255,255,255,.12)"; c.lineWidth = 2; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(0, i * H / 14); c.lineTo(W, i * H / 14); c.stroke(); }
    for (const poly of [BRITAIN, IRELAND]) { c.beginPath(); poly.forEach(([x, y], i) => (i ? c.lineTo(x * W, y * H) : c.moveTo(x * W, y * H))); c.closePath(); c.fillStyle = "#8cc06a"; c.fill(); c.lineWidth = 8; c.strokeStyle = "#2f4a22"; c.stroke(); }
    c.fillStyle = "#6aa04e"; c.beginPath(); c.ellipse(0.42 * W, 0.2 * H, 70, 120, 0.2, 0, 7); c.fill(); // highlands tint
    for (const r of routes) { const pts = routeAt(r.pts, r.k); c.lineWidth = 16; c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "#0b0d1a"; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x * W, y * H) : c.moveTo(x * W, y * H))); c.stroke(); c.lineWidth = 9; c.strokeStyle = r.color; c.setLineDash([26, 14]); c.stroke(); c.setLineDash([]); }
    for (const [m, col] of dots) { c.fillStyle = col; c.strokeStyle = "#0b0d1a"; c.lineWidth = 6; c.beginPath(); c.arc(m[0] * W, m[1] * H, 18, 0, 7); c.fill(); c.stroke(); }
    c.font = "900 46px Inter, Arial"; c.textAlign = "center"; c.lineWidth = 10; c.strokeStyle = "#0b0d1a"; c.lineJoin = "round";
    for (const [txt, m, col] of labels) { c.fillStyle = col ?? "#fff"; c.strokeText(txt, m[0] * W, m[1] * H - 34); c.fillText(txt, m[0] * W, m[1] * H - 34); }
  }} />
);
// Europe map for the farmers' migration (Anatolia -> Britain)
const EUROPE: MP[][] = [
  [[0.05, 0.25], [0.2, 0.18], [0.35, 0.22], [0.5, 0.15], [0.7, 0.2], [0.95, 0.22], [0.95, 0.7], [0.85, 0.68], [0.78, 0.6], [0.7, 0.62], [0.62, 0.72], [0.55, 0.62], [0.48, 0.7], [0.42, 0.62], [0.36, 0.7], [0.3, 0.64], [0.24, 0.72], [0.12, 0.7], [0.1, 0.55], [0.2, 0.5], [0.26, 0.42], [0.18, 0.36], [0.08, 0.38]],
  [[0.12, 0.12], [0.18, 0.06], [0.22, 0.14], [0.2, 0.3], [0.15, 0.32], [0.13, 0.2]],
  [[0.72, 0.68], [0.95, 0.66], [0.95, 0.8], [0.74, 0.8]],
];
export const EuropeMap: React.FC<{ p: V3; s: number; rot?: V3; k: number }> = ({ p, s, rot = [-Math.PI / 2, 0, 0], k }) => (
  <CanvasPlane p={p} s={[s, s * 0.7]} rot={rot} px={[1280, 896]} draw={(c, W, H) => {
    c.fillStyle = "#4f8fc4"; c.fillRect(0, 0, W, H);
    for (const poly of EUROPE) { c.beginPath(); poly.forEach(([x, y], i) => (i ? c.lineTo(x * W, y * H) : c.moveTo(x * W, y * H))); c.closePath(); c.fillStyle = "#a8c87a"; c.fill(); c.lineWidth = 7; c.strokeStyle = "#2f4a22"; c.stroke(); }
    const route: MP[] = [[0.84, 0.72], [0.7, 0.58], [0.6, 0.48], [0.48, 0.4], [0.36, 0.36], [0.26, 0.3], [0.18, 0.22]]; const pts = routeAt(route, k);
    c.lineWidth = 18; c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "#0b0d1a"; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x * W, y * H) : c.moveTo(x * W, y * H))); c.stroke(); c.lineWidth = 10; c.strokeStyle = "#ffd24a"; c.setLineDash([30, 16]); c.stroke(); c.setLineDash([]);
    c.font = "900 50px Inter, Arial"; c.textAlign = "center"; c.lineWidth = 10; c.strokeStyle = "#0b0d1a";
    for (const [txt, x, y] of [["BRITAIN", 0.17, 0.08], ["TURKEY", 0.84, 0.84], ["EUROPE", 0.55, 0.3]] as [string, number, number][]) { c.fillStyle = "#fff"; c.strokeText(txt, x * W, y * H); c.fillText(txt, x * W, y * H); }
  }} />
);
export { seg };
