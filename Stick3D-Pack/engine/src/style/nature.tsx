// NATURE v1: real 3D grass (instanced curved blades + wind sway + flowers) and a 3D farmhouse (minka) with thatched irimoya roof.
import React, { useMemo, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { Box, Cyl, Ball, CanvasPlane, INK } from "./toon";
import { V3 } from "./kit";
import { KawaraRoof } from "./roof";

const hash = (i: number, s: number) => { const h = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return h - Math.floor(h); };
// blade: 3 segments, tapering, slightly curved; base at y=0, height 1, width 1 (scaled per instance)
const bladeGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => { if (g) return g;
  const pos: number[] = [], col: number[] = [], idx: number[] = []; const segs = 4;
  for (let i = 0; i <= segs; i++) { const v = i / segs, w = 0.5 * (1 - v * 0.92), bend = v * v * 0.35; pos.push(-w, v, bend, w, v, bend); const c = 0.62 + v * 0.45; col.push(c, c, c, c, c, c); }
  for (let i = 0; i < segs; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }; })();
export const GrassField: React.FC<{ area: [number, number, number, number]; n?: number; t?: number; seed?: number; h?: number; skip?: [number, number, number, number][]; colors?: string[]; flowers?: number; avoid?: (x: number, z: number) => boolean }> = ({ area, n = 14000, t = 0, seed = 3, h = 0.55, skip = [], avoid, colors = ["#7cb83e", "#94c84e", "#6aa836", "#a8d860", "#86bc46"], flowers = 160 }) => {
  const ref = useRef<THREE.InstancedMesh>(null), fl = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(() => { const out: number[][] = []; let k = 0; while (out.length < n && k < n * 3) { k++; const x = area[0] + hash(k, seed) * (area[1] - area[0]), z = area[2] + hash(k, seed + 1) * (area[3] - area[2]);
    if (skip.some(([a, b, c, d]) => x > a && x < b && z > c && z < d) || (avoid && avoid(x, z))) continue; const clump = 0.6 + 0.8 * Math.abs(Math.sin(x * 0.7) * Math.cos(z * 0.6)); out.push([x, z, h * (0.55 + hash(k, seed + 2) * 0.9) * clump, 0.022 + hash(k, seed + 3) * 0.018, hash(k, seed + 4) * Math.PI * 2, hash(k, seed + 5) * 0.35, Math.floor(hash(k, seed + 6) * colors.length)]); }
    return out; }, [JSON.stringify(area), n, seed, h, JSON.stringify(skip)]);
  const mat = useMemo(() => new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), []);
  const cols = useMemo(() => colors.map((c) => new THREE.Color(c)), [colors.join()]);
  useLayoutEffect(() => { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    data.forEach(([x, z, hh, w, ry, lean, ci], i) => { const sway = Math.sin(t * 1.6 + x * 0.35 + z * 0.2) * 0.12 + Math.sin(t * 3.1 + x) * 0.03; e.set(lean + sway, ry, sway * 0.5); q.setFromEuler(e);
      m.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(w * 4, hh, w * 4)); ref.current!.setMatrixAt(i, m); ref.current!.setColorAt(i, cols[ci]); });
    ref.current!.instanceMatrix.needsUpdate = true; if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
    if (fl.current) { for (let i = 0; i < flowers; i++) { const x = area[0] + hash(i, seed + 9) * (area[1] - area[0]), z = area[2] + hash(i, seed + 10) * (area[3] - area[2]); m.compose(new THREE.Vector3(x, h * 0.75, z), q.identity(), new THREE.Vector3(0.07, 0.05, 0.07)); fl.current.setMatrixAt(i, m); fl.current.setColorAt(i, new THREE.Color(["#fff6d8", "#ffd23a", "#f6a6c8", "#c8b4ff"][i % 4])); }
      fl.current.instanceMatrix.needsUpdate = true; if (fl.current.instanceColor) fl.current.instanceColor.needsUpdate = true; } });
  const flRes = useMemo(() => [new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial()] as const, []);
  return <><instancedMesh ref={ref} args={[bladeGeo(), mat, data.length]} receiveShadow />
    {flowers > 0 ? <instancedMesh ref={fl} args={[flRes[0], flRes[1], flowers]} /> : null}</>;
};

// thatch texture (layered straw with dark bands)
const THATCH = new Map<string, THREE.CanvasTexture>();
const thatchTex = (base: string) => { const hit = THATCH.get(base); if (hit) return hit; const c = document.createElement("canvas"); c.width = 128; c.height = 128; const g = c.getContext("2d")!;
  g.fillStyle = base; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 700; i++) { const x = (i * 37) % 128, y = (i * 61 + i * i) % 128; g.strokeStyle = i % 3 ? "rgba(70,50,20,.35)" : "rgba(255,235,170,.35)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (i % 5) - 2, y + 9); g.stroke(); }
  for (let y = 0; y < 128; y += 32) { g.fillStyle = "rgba(60,40,15,.35)"; g.fillRect(0, y + 28, 128, 4); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; THATCH.set(base, t); return t; };
// thick thatched hip roof: 4 slopes built as extruded slabs (real thickness at the eaves) + kawara ridge on top
const HipThatch: React.FC<{ w: number; d: number; rise: number; over: number; y: number; color?: string }> = ({ w, d, rise, over, y, color = "#a8864e" }) => {
  const geo = useMemo(() => {
    const W = w / 2 + over, D = d / 2 + over, R = Math.max(0.2, W - D) * 0.6, th = 0.45;
    const top = [[-R, rise, 0], [R, rise, 0]], eave = [[-W, 0, -D], [W, 0, -D], [W, 0, D], [-W, 0, D]];
    const pos: number[] = [], uv: number[] = [], idx: number[] = []; let n = 0;
    const tri = (a: number[], b: number[], c: number[], uvs: number[][]) => { pos.push(...a, ...b, ...c); uv.push(...uvs[0], ...uvs[1], ...uvs[2]); idx.push(n, n + 1, n + 2); n += 3; };
    const quad = (a: number[], b: number[], c: number[], d2: number[], s: number) => { tri(a, b, c, [[0, 0], [s, 0], [s, 3]]); tri(a, c, d2, [[0, 0], [s, 3], [0, 3]]); };
    quad(eave[3], eave[2], top[1], top[0], W / 1.2); quad(eave[1], eave[0], top[0], top[1], W / 1.2); tri(eave[0], eave[3], top[0], [[0, 0], [D / 1.2, 0], [D / 2.4, 3]]); tri(eave[2], eave[1], top[1], [[0, 0], [D / 1.2, 0], [D / 2.4, 3]]);
    // eave thickness band
    const ring = [...eave, eave[0]]; for (let i = 0; i < 4; i++) { const a = ring[i], b = ring[i + 1]; quad([a[0], -th, a[2]], [b[0], -th, b[2]], b, a, Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.2); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }, [w, d, rise, over]);
  const mat = useMemo(() => new THREE.MeshLambertMaterial({ map: thatchTex(color), side: THREE.DoubleSide }), [color]);
  const R = Math.max(0.2, (w / 2 + over) - (d / 2 + over)) * 0.6;
  return <group position={[0, y, 0]}><mesh geometry={geo} material={mat} castShadow receiveShadow />
    <Box p={[0, rise + 0.12, 0]} s={[R * 2 + 0.9, 0.3, 0.7]} color="#3e4652" line={2} /><Box p={[0, rise + 0.3, 0]} s={[R * 2 + 0.6, 0.12, 0.4]} color="#59626f" line={2} />
    {[-1, 1].map((sd) => <Box key={sd} p={[sd * (R + 0.45), rise + 0.35, 0]} s={[0.2, 0.55, 0.75]} color="#3e4652" line={2} />)}</group>;
};
// MINKA farmhouse: stone footing, raised floor, engawa veranda with posts, plank walls with battens, shoji doors, thatched hip roof
export const Minka: React.FC<{ p: V3; rotY?: number; w?: number; d?: number; roof?: "thatch" | "kawara"; color?: string }> = ({ p, rotY = 0, w = 7, d = 5, roof = "thatch", color = "#a8864e" }) => {
  const hW = 2.6, fl = 0.55, z = d / 2;
  const shoji = useMemo(() => { const c = document.createElement("canvas"); c.width = 128; c.height = 160; const g = c.getContext("2d")!; g.fillStyle = "#f6eedb"; g.fillRect(0, 0, 128, 160); g.strokeStyle = "#6b4226"; g.lineWidth = 4; for (let x = 0; x <= 128; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 160); g.stroke(); } for (let y = 0; y <= 160; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); } g.fillStyle = "#6b4226"; g.fillRect(0, 140, 128, 20); g.lineWidth = 10; g.strokeRect(0, 0, 128, 160); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }, []);
  return (<group position={p} rotation={[0, rotY, 0]}>
    {Array.from({ length: 10 }, (_, i) => <Ball key={i} p={[-w / 2 + (i % 5) * (w / 4), 0.15, i < 5 ? -z : z]} r={0.28} color="#8a867c" ink={0.03} s={[1.2, 0.6, 1.2]} />)}
    <Box p={[0, fl / 2 + 0.1, 0]} s={[w, fl, d]} color="#5a3a22" />
    <Box p={[0, fl + hW / 2, -0.2]} s={[w - 0.2, hW, d - 1.2]} color="#7a5232" />
    {Array.from({ length: Math.round(w / 0.5) }, (_, i) => <Box key={"b" + i} p={[-w / 2 + 0.2 + i * 0.5, fl + hW / 2, -d / 2 + 0.38]} s={[0.07, hW, 0.06]} color="#4a2e18" line={0} />)}
    {[-1, 1].map((sd) => Array.from({ length: 6 }, (_, i) => <Box key={"s" + sd + i} p={[sd * (w / 2 - 0.08), fl + hW / 2, -d / 2 + 0.8 + i * 0.55]} s={[0.06, hW, 0.07]} color="#4a2e18" line={0} />))}
    {/* front: shoji row behind the veranda */}
    {[-2.4, -0.8, 0.8, 2.4].map((x, i) => <mesh key={"sh" + i} position={[x * (w / 7), fl + 0.1 + (hW - 0.2) / 2, z - 0.8]} receiveShadow><planeGeometry args={[1.5 * (w / 7), hW - 0.2]} /><meshLambertMaterial map={shoji} /></mesh>)}
    <Box p={[0, fl + 0.06, z - 0.35]} s={[w, 0.12, 0.9]} color="#a8794a" line={2} />{Array.from({ length: 12 }, (_, i) => <Box key={"pl" + i} p={[-w / 2 + (i + 0.5) * (w / 12), fl + 0.125, z - 0.35]} s={[0.02, 0.01, 0.9]} color="#5a3a22" line={0} />)}
    {[-w / 2 + 0.15, -w / 6, w / 6, w / 2 - 0.15].map((x) => <Box key={"pt" + x} p={[x, fl + hW / 2 + 0.1, z - 0.1]} s={[0.2, hW + 0.4, 0.2]} color="#4a2e18" line={2} />)}
    <Box p={[0, fl + hW + 0.25, z - 0.1]} s={[w + 0.1, 0.22, 0.25]} color="#4a2e18" line={2} />
    <Box p={[-w / 2 + 1.2, 0.2, z + 0.25]} s={[0.9, 0.35, 0.5]} color="#9a968c" line={2} />
    {roof === "thatch" ? <HipThatch w={w} d={d} rise={2.6} over={0.9} y={fl + hW + 0.4} color={color} /> : <KawaraRoof p={[0, fl + hW + 0.3, 0]} o={{ w, d, rise: 1.8, color: "#4f5866" }} />}
  </group>);
};

// winding countryside footpath: ribbon along a Catmull-Rom curve, packed-earth texture with wheel ruts, scattered edge stones
export const pathCurve = (pts: [number, number][]) => new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "catmullrom", 0.5);
export const nearPath = (curves: THREE.CatmullRomCurve3[], x: number, z: number, w: number) => curves.some((c) => { for (let i = 0; i <= 60; i++) { const p = c.getPoint(i / 60); if ((p.x - x) ** 2 + (p.z - z) ** 2 < w * w) return true; } return false; });
let EARTH: THREE.CanvasTexture | null = null;
const earthTex = () => { if (EARTH) return EARTH; const c = document.createElement("canvas"); c.width = 128; c.height = 256; const g = c.getContext("2d")!;
  g.fillStyle = "#b99d72"; g.fillRect(0, 0, 128, 256); for (let i = 0; i < 900; i++) { g.fillStyle = i % 3 ? "rgba(90,70,45,.16)" : "rgba(255,240,210,.16)"; g.fillRect((i * 37) % 128, (i * 71 + i * i) % 256, 2 + (i % 3), 2); }
  g.fillStyle = "rgba(120,95,60,.35)"; g.fillRect(30, 0, 14, 256); g.fillRect(84, 0, 14, 256); g.fillStyle = "rgba(110,150,60,.45)"; for (let y = 0; y < 256; y += 6) { g.fillRect(58 + Math.sin(y) * 3, y, 10, 3); g.fillRect(0, y, 6 + Math.sin(y * 0.7) * 4, 3); g.fillRect(122 - Math.sin(y * 0.9) * 4, y, 8, 3); }
  EARTH = new THREE.CanvasTexture(c); EARTH.wrapS = EARTH.wrapT = THREE.RepeatWrapping; EARTH.colorSpace = THREE.SRGBColorSpace; EARTH.anisotropy = 8; return EARTH; };
export const CountryPath: React.FC<{ pts: [number, number][]; w?: number; stones?: boolean }> = ({ pts, w = 1.6, stones = true }) => {
  const { geo, st } = useMemo(() => { const c = pathCurve(pts), N = 80, L = c.getLength(), pos: number[] = [], uv: number[] = [], idx: number[] = [], st: [number, number, number][] = [];
    for (let i = 0; i <= N; i++) { const u = i / N, p = c.getPoint(u), tg = c.getTangent(u), nx = -tg.z, nz = tg.x, ww = w * (0.9 + 0.15 * Math.sin(u * 17));
      pos.push(p.x + nx * ww / 2, 0.03, p.z + nz * ww / 2, p.x - nx * ww / 2, 0.03, p.z - nz * ww / 2); uv.push(0, u * L / 2.5, 1, u * L / 2.5);
      if (i < N) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
      if (i % 4 === 0) for (const sd of [-1, 1]) if (Math.sin(i * 7.3 + sd) > 0.1) st.push([p.x + sd * nx * (ww / 2 + 0.1), p.z + sd * nz * (ww / 2 + 0.1), 0.07 + 0.05 * Math.abs(Math.sin(i * 3.7 + sd))]); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return { geo: g, st }; }, [JSON.stringify(pts), w]);
  return <><mesh geometry={geo} receiveShadow><meshLambertMaterial map={earthTex()} /></mesh>
    {stones ? st.map(([x, z, r], i) => <Ball key={i} p={[x, r * 0.3, z]} r={r} color={i % 2 ? "#9a968c" : "#8a867c"} ink={0.015} s={[1.3, 0.6, 1]} />) : null}</>;
};
