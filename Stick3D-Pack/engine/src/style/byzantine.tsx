// CONSTANTINOPLE 1453 kit: land walls + towers, city skyline (Hagia Sophia, churches, houses, cypresses), harbour chain on floats,
// Ottoman galley (oars, lateen sail, flag), log slipway, horse, hill, map.
import React, { useMemo, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { Box, Cyl, Ball, CanvasPlane, INK, patternTex } from "./toon";
import { V3 } from "./kit";
import { Glow } from "./props";
import { Extrude } from "./extra";

const stoneMat = (a: string, b: string, rep: [number, number]) => new THREE.MeshLambertMaterial({ map: patternTex("stone", a, b, rep) });
// wall segment along x (front face +z), with crenellations + walkway + brick bands
export const CityWall: React.FC<{ p: V3; L: number; h?: number; d?: number; rotY?: number; color?: [string, string]; ruin?: number }> = ({ p, L, h = 6, d = 2.4, rotY = 0, color = ["#c9b08a", "#8a7458"], ruin = 0 }) => {
  const mat = useMemo(() => stoneMat(color[0], color[1], [L / 2.2, h / 2.2]), [L, h, color.join()]);
  const n = Math.floor(L / 1.0);
  return (<group position={p} rotation={[0, rotY, 0]}>
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow material={mat}><boxGeometry args={[L, h, d]} /></mesh>
    {[0.3, 0.6].map((k) => <Box key={k} p={[0, h * k, d / 2 + 0.01]} s={[L, 0.18, 0.04]} color="#a0503a" line={0} />)}
    {Array.from({ length: n }, (_, i) => (ruin > 0 && Math.sin(i * 7.3) > 1 - ruin * 1.6) ? null : <Box key={i} p={[-L / 2 + 0.5 + i, h + 0.35, d / 2 - 0.2]} s={[0.55, 0.7, 0.4]} color={color[0]} line={2} />)}
  </group>);
};
export const WallTower: React.FC<{ p: V3; w?: number; h?: number; round?: boolean; color?: [string, string]; flag?: string; t?: number }> = ({ p, w = 4, h = 10, round, color = ["#c9b08a", "#8a7458"], flag, t = 0 }) => {
  const mat = useMemo(() => stoneMat(color[0], color[1], [w / 2.2, h / 2.2]), [w, h, color.join()]);
  return (<group position={p}>
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow material={mat}>{round ? <cylinderGeometry args={[w / 2, w / 2 + 0.2, h, 20]} /> : <boxGeometry args={[w, h, w]} />}</mesh>
    {[0.35, 0.7].map((k) => <Box key={k} p={[0, h * k, w / 2 + 0.02]} s={[w * 0.98, 0.2, 0.04]} color="#a0503a" line={0} />)}
    {[[-1, 1], [1, 1]].map(([sx], i) => <Box key={i} p={[sx * w * 0.22, h * 0.55, w / 2 + 0.03]} s={[0.35, 0.9, 0.04]} color="#1b1410" line={1} />)}
    {Array.from({ length: 4 }, (_, i) => <Box key={"m" + i} p={[-w / 2 + 0.45 + i * (w - 0.9) / 3, h + 0.4, w / 2 - 0.25]} s={[0.6, 0.8, 0.5]} color={color[0]} line={2} />)}
    {Array.from({ length: 4 }, (_, i) => <Box key={"n" + i} p={[-w / 2 + 0.45 + i * (w - 0.9) / 3, h + 0.4, -w / 2 + 0.25]} s={[0.6, 0.8, 0.5]} color={color[0]} line={2} />)}
    {flag ? <group position={[0, h, 0]}><Cyl p={[0, 2.2, 0]} rt={0.06} h={4.4} color="#5a3a22" line={1} /><CanvasPlane p={[0.9, 3.7, 0]} s={[1.8, 1.1]} px={[120, 72]} double draw={(c, W, H) => { c.fillStyle = flag; c.fillRect(0, 0, W, H); c.fillStyle = "#e8b830"; c.font = "900 52px serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(flag === "#7a1c4a" ? "☧" : "", W / 2, H / 2 + 2); }} /></group> : null}
  </group>);
};
// Byzantine church: cube + drum + dome (+ half domes for Hagia Sophia)
export const Church: React.FC<{ p: V3; s?: number; big?: boolean; color?: string }> = ({ p, s = 1, big, color = "#d9b98a" }) => (
  <group position={p} scale={s}>
    <Box p={[0, 3, 0]} s={big ? [14, 6, 12] : [6, 6, 6]} color={color} /><Cyl p={[0, 7.2, 0]} rt={big ? 4.6 : 2} h={2.4} color={color} />
    {Array.from({ length: big ? 16 : 8 }, (_, i) => { const a = (i / (big ? 16 : 8)) * Math.PI * 2, r = big ? 4.62 : 2.02; return <Box key={i} p={[Math.cos(a) * r, 7.3, Math.sin(a) * r]} s={[0.12, 0.9, 0.45]} color="#3a2a20" rot={[0, -a, 0]} line={0} />; })}
    <mesh position={[0, 8.4, 0]} castShadow><sphereGeometry args={[big ? 4.8 : 2.1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshLambertMaterial color="#8a9aa8" /></mesh>
    {big ? [-1, 1].map((sd) => <mesh key={sd} position={[sd * 6.2, 6, 0]} rotation={[0, 0, sd * -Math.PI / 2]} castShadow><sphereGeometry args={[3.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshLambertMaterial color="#8a9aa8" /></mesh>) : null}
    {big ? [[-7.5, -6.5], [7.5, -6.5], [-7.5, 6.5], [7.5, 6.5]].map(([x, z], i) => <Box key={"b" + i} p={[x, 4.5, z]} s={[2, 9, 2]} color={color} />) : null}
    <Cyl p={[0, (big ? 13.4 : 10.7), 0]} rt={0.05} h={0.9} color="#e8b830" line={1} />
  </group>
);
// skyline of the city behind the walls (instanced houses + domes + cypresses)
export const CitySkyline: React.FC<{ p: V3; w?: number; d?: number; seed?: number; ruin?: number }> = ({ p, w = 120, d = 50, seed = 3, ruin = 0 }) => {
  const ref = useRef<THREE.InstancedMesh>(null), roofs = useRef<THREE.InstancedMesh>(null), trees = useRef<THREE.InstancedMesh>(null);
  const N = 260, NT = 70;
  const list = useMemo(() => { const r = (i: number, k: number) => { const h = Math.sin(i * 127.1 + k * 311.7 + seed) * 43758.5453; return h - Math.floor(h); };
    return Array.from({ length: N }, (_, i) => ({ x: (r(i, 1) - 0.5) * w, z: -r(i, 2) * d, s: 2 + r(i, 3) * 2.5, h: 2.5 + r(i, 4) * 4 * (1 + (1 - r(i, 2))), c: new THREE.Color(["#e6d6b4", "#d9c09a", "#c9a87a", "#efe2c8"][Math.floor(r(i, 5) * 4)]) })); }, [w, d, seed]);
  useLayoutEffect(() => { const m = new THREE.Matrix4(), q = new THREE.Quaternion(); list.forEach((o, i) => { const hh = o.h * (1 - ruin * 0.6 * ((i % 3) / 2)); m.compose(new THREE.Vector3(o.x, hh / 2, o.z), q, new THREE.Vector3(o.s, hh, o.s)); ref.current!.setMatrixAt(i, m); ref.current!.setColorAt(i, o.c);
      m.compose(new THREE.Vector3(o.x, hh + 0.35, o.z), q, new THREE.Vector3(o.s * 1.1, 0.7, o.s * 1.1)); roofs.current!.setMatrixAt(i, m); });
    for (let i = 0; i < NT; i++) { const o = list[i * 3]; m.compose(new THREE.Vector3(o.x + 2, 2.6, o.z + 1), q, new THREE.Vector3(0.7, 3.2, 0.7)); trees.current!.setMatrixAt(i, m); }
    [ref, roofs, trees].forEach((r2) => { r2.current!.instanceMatrix.needsUpdate = true; if (r2.current!.instanceColor) r2.current!.instanceColor.needsUpdate = true; }); });
  return <group position={p}><instancedMesh ref={ref} args={[new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), N]} castShadow receiveShadow />
    <instancedMesh ref={roofs} args={[new THREE.ConeGeometry(0.72, 1, 4), new THREE.MeshLambertMaterial({ color: "#a0503a" }), N]} castShadow />
    <instancedMesh ref={trees} args={[new THREE.ConeGeometry(0.9, 1.6, 8), new THREE.MeshLambertMaterial({ color: "#2a4a2a" }), NT]} castShadow /></group>;
};
// harbour chain: big iron links along a sagging curve from a to b, carried on wooden floats
export const HarbourChain: React.FC<{ a: V3; b: V3; sag?: number; link?: number; glow?: number }> = ({ a, b, sag = 0.6, link = 0.9, glow = 0 }) => {
  const ref = useRef<THREE.InstancedMesh>(null), fl = useRef<THREE.InstancedMesh>(null);
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.floor(L / (link * 0.78)), nf = Math.floor(n / 6);
  const P = (u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(Math.PI * u) * sag + Math.sin(u * 40) * 0.05, a[2] + (b[2] - a[2]) * u];
  useLayoutEffect(() => { const m = new THREE.Matrix4(), yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
    for (let i = 0; i < n; i++) { const p = P(i / n), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(i % 2 ? Math.PI / 2 : 0, yaw, 0, "YXZ")); m.compose(new THREE.Vector3(...p), q, new THREE.Vector3(link, link * 0.62, link)); ref.current!.setMatrixAt(i, m); }
    for (let i = 0; i < nf; i++) { const p = P((i + 0.5) / nf), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw + Math.PI / 2, Math.PI / 2)); m.compose(new THREE.Vector3(p[0], p[1] - 0.45, p[2]), q, new THREE.Vector3(1, 1, 1)); fl.current!.setMatrixAt(i, m); }
    ref.current!.instanceMatrix.needsUpdate = true; fl.current!.instanceMatrix.needsUpdate = true; });
  return <><instancedMesh ref={ref} args={[new THREE.TorusGeometry(0.5, 0.13, 8, 16), new THREE.MeshLambertMaterial({ color: "#3a3a40", emissive: new THREE.Color("#ff6a20"), emissiveIntensity: glow }), n]} castShadow />
    <instancedMesh ref={fl} args={[new THREE.CylinderGeometry(0.35, 0.35, 3.2, 10), new THREE.MeshLambertMaterial({ color: "#6b4a2b" }), nf]} castShadow /></>;
};
// Ottoman galley: hull along x (bow +x), oars both sides, lateen sail, red flag. y = waterline.
export const Galley: React.FC<{ p: V3; rotY?: number; s?: number; t?: number; row?: number; flag?: string; sail?: boolean; tilt?: number; roll?: number }> = ({ p, rotY = 0, s = 1, t = 0, row = 0, flag = "#c0262e", sail = true, tilt = 0, roll = 1 }) => {
  const oars = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => { const m = new THREE.Matrix4(); let k = 0; for (const sd of [-1, 1]) for (let i = 0; i < 12; i++) { const ph = Math.sin(t * 3 * row + i * 0.0) * row, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(sd * (0.55 + ph * 0.15), ph * 0.35, 0, "YXZ"));
      m.compose(new THREE.Vector3(-5 + i * 0.85, 1.2, sd * 1.4), q, new THREE.Vector3(1, 1, 1)); oars.current!.setMatrixAt(k++, m); } oars.current!.instanceMatrix.needsUpdate = true; });
  const bob = Math.sin(t * 1.1 + p[0]) * 0.08 * roll;
  return (<group position={[p[0], p[1] + bob, p[2]]} rotation={[Math.sin(t * 0.9 + p[2]) * 0.03 * roll, rotY, tilt]} scale={s}>
    <Extrude pts={[[-6.4, 1.6], [6.0, 1.6], [7.8, 2.4], [6.8, 0.4], [5.6, -0.4], [-5.4, -0.4], [-6.6, 0.6]]} depth={2.4} color="#6b3f22" line={4} />
    <Box p={[0, 1.62, 0]} s={[12.2, 0.1, 2.3]} color="#a8794a" line={2} /><Box p={[0, 1.15, 1.22]} s={[12, 0.3, 0.04]} color="#c0262e" line={1} /><Box p={[0, 1.15, -1.22]} s={[12, 0.3, 0.04]} color="#c0262e" line={1} />
    <Box p={[-5.2, 2.2, 0]} s={[1.8, 1.2, 2.1]} color="#8a4a2a" /><Box p={[-5.2, 2.85, 0]} s={[2.0, 0.12, 2.3]} color="#e8b830" line={2} />
    <instancedMesh ref={oars} args={[(() => { const g = new THREE.BoxGeometry(0.08, 0.08, 3.4); g.translate(0, 0, 1.7); return g; })(), new THREE.MeshLambertMaterial({ color: "#8a6a42" }), 24]} castShadow />
    <Cyl p={[0.6, 4.6, 0]} rt={0.1} rb={0.16} h={6.2} color="#5a3a22" line={2} />
    {sail ? <group position={[0.6, 6.4, 0]} rotation={[0, 0.3, 0]}><Box p={[0, 0, 0]} s={[8.6, 0.12, 0.12]} color="#5a3a22" rot={[0, 0, 0.42]} line={1} />
      <CanvasPlane p={[0.4, -1.6, 0.05]} s={[7.4, 3.6]} rot={[0, 0, 0]} px={[370, 180]} double draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#f0e2c4"; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(10, H * 0.98); c.lineTo(W * 0.98, 6); c.lineTo(W * 0.72, H * 0.98); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = "rgba(192,38,46,.85)"; c.lineWidth = 10; c.beginPath(); c.moveTo(W * 0.3, H * 0.98); c.lineTo(W * 0.85, H * 0.25); c.stroke(); }} /></group> : null}
    <group position={[0.6, 7.7, 0]}><CanvasPlane p={[0.75, 0, 0]} s={[1.5 + Math.sin(t * 4) * 0.05, 0.9]} px={[120, 72]} double draw={(c, W, H) => { c.fillStyle = flag; c.fillRect(0, 0, W, H); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(1, 1, W - 2, H - 2); c.fillStyle = "#f6f2e8"; c.beginPath(); c.arc(W * 0.45, H / 2, 20, 0, 7); c.fill(); c.fillStyle = flag; c.beginPath(); c.arc(W * 0.52, H / 2, 17, 0, 7); c.fill(); }} /></group>
    <group position={[-6.4, 2.9, 0]}><Cyl p={[0, 0.9, 0]} rt={0.04} h={1.8} color="#5a3a22" line={1} /><CanvasPlane p={[-0.5, 1.5, 0]} s={[1.0, 0.6]} px={[80, 48]} double draw={(c, W, H) => { c.fillStyle = "#e8b830"; c.fillRect(0, 0, W, H); c.fillStyle = flag; c.fillRect(0, H / 3, W, H / 3); }} /></group>
  </group>);
};
// log slipway: rows of logs laid across a path; `grease` adds a glossy dark sheen
let BARK: THREE.Texture | null = null;
const barkTex = () => BARK ??= (() => { const cv = document.createElement("canvas"); cv.width = 128; cv.height = 256; const c = cv.getContext("2d")!; c.fillStyle = "#7a5634"; c.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 70; i++) { const x = (i * 37) % 128, w = 2 + (i % 4); c.fillStyle = i % 3 ? "rgba(40,24,12,.45)" : "rgba(190,150,100,.35)"; c.fillRect(x, 0, w, 256); }
  for (let i = 0; i < 10; i++) { const x = (i * 53) % 120, y = (i * 97) % 240; c.fillStyle = "rgba(30,18,8,.7)"; c.beginPath(); c.ellipse(x + 4, y + 8, 4, 8, 0, 0, 7); c.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); return t; })();
export const LogTrack: React.FC<{ pts: V3[]; n?: number; grease?: number; w?: number }> = ({ pts, n = 40, grease = 0, w = 3.2 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), [JSON.stringify(pts)]);
  useLayoutEffect(() => { const m = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const u = i / (n - 1), p = curve.getPoint(u), tg = curve.getTangent(u), yaw = Math.atan2(-tg.z, tg.x), pitch = Math.atan2(tg.y, Math.hypot(tg.x, tg.z));
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)).premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, pitch, "YXZ")));
      m.compose(new THREE.Vector3(p.x, p.y + 0.22, p.z), q, new THREE.Vector3(1, 1, 1)); ref.current!.setMatrixAt(i, m); } ref.current!.count = n; ref.current!.instanceMatrix.needsUpdate = true; });
  return <instancedMesh ref={ref} args={[new THREE.CylinderGeometry(0.22, 0.24, w, 10), new THREE.MeshStandardMaterial({ map: barkTex(), color: new THREE.Color("#ffffff").lerp(new THREE.Color("#8a7060"), grease * 0.6), roughness: 0.9 - grease * 0.65, metalness: 0.0 }), 120]} castShadow receiveShadow />;
};
export const Horse: React.FC<{ p: V3; rotY?: number; color?: string; t?: number; s?: number }> = ({ p, rotY = 0, color = "#f2ece0", t = 0, s = 1 }) => {
  const st = Math.sin(t * 2) * 0.04;
  return (<group position={p} rotation={[0, rotY, 0]} scale={s}>
    <Ball p={[0, 1.75, 0]} r={1} color={color} s={[1.35, 0.68, 0.6]} />
    {[[0.85, 0.32], [0.85, -0.32], [-0.85, 0.32], [-0.85, -0.32]].map(([x, z], i) => <group key={i}><Cyl p={[x, 0.75, z]} rt={0.11} rb={0.09} h={1.5} color={color} line={2} /><Cyl p={[x, 0.08, z]} rt={0.13} h={0.16} color="#2a2018" line={1} /></group>)}
    <group position={[1.15, 2.1, 0]} rotation={[0, 0, -0.75 + st]}><Cyl p={[0, 0.65, 0]} rt={0.26} rb={0.38} h={1.4} color={color} /><group position={[0.25, 1.35, 0]} rotation={[0, 0, -0.95]}><Ball p={[0, 0.35, 0]} r={0.36} color={color} s={[0.8, 1.35, 0.7]} />
      {[-0.13, 0.13].map((z) => <Cyl key={z} p={[-0.18, 0.4, z]} rt={0} rb={0.07} h={0.28} color={color} rot={[0, 0, 0.9]} line={1} />)}<Ball p={[0.06, 0.78, 0.2]} r={0.05} color={INK} ink={0} /><Ball p={[0.06, 0.78, -0.2]} r={0.05} color={INK} ink={0} /></group>
      <Box p={[-0.22, 0.75, 0]} s={[0.12, 1.5, 0.12]} color="#5a4030" rot={[0, 0, 0.1]} line={1} /></group>
    <group position={[-1.3, 1.9, 0]} rotation={[0, 0, 0.6 + st * 2]}><Cyl p={[0, -0.6, 0]} rt={0.14} rb={0.05} h={1.2} color="#5a4030" line={1} /></group>
    <Box p={[0, 2.42, 0]} s={[1.0, 0.18, 1.05]} color="#b01c2a" line={2} /><Box p={[0, 2.12, 0.62]} s={[1.1, 0.6, 0.04]} color="#e8b830" line={1} /><Box p={[0, 2.12, -0.62]} s={[1.1, 0.6, 0.04]} color="#e8b830" line={1} />
  </group>);
};
// smooth grassy hill (gaussian) for the Galata crossing; returns height fn as well
export const hillH = (x: number, z: number, cx = 0, cz = -30, h = 14, r = 26) => h * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2 * 1.4) / (r * r));
export const Hill: React.FC<{ cx?: number; cz?: number; h?: number; r?: number; size?: number; colors?: [string, string] }> = ({ cx = 0, cz = -30, h = 14, r = 26, size = 140, colors = ["#5f8a3a", "#7aa04a"] }) => {
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(size, size, 90, 90); g.rotateX(-Math.PI / 2); g.translate(cx, 0, cz); const pa = g.attributes.position as THREE.BufferAttribute, col: number[] = [], A = new THREE.Color(colors[0]), B = new THREE.Color(colors[1]);
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i), y = hillH(x, z, cx, cz, h, r) + Math.sin(x * 0.7) * Math.cos(z * 0.6) * 0.15; pa.setY(i, y); const c = A.clone().lerp(B, Math.min(1, y / h + (Math.sin(x * 1.3 + z) * 0.08))); col.push(c.r, c.g, c.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; }, [cx, cz, h, r, size]);
  return <mesh geometry={geo} receiveShadow castShadow><meshLambertMaterial vertexColors flatShading /></mesh>;
};

/* ---------- v14 dressing: hill town, trees, Ottoman camp, Galata tower, piers, boats ---------- */
type HFn = (x: number, z: number) => number;
const prng = (seed: number) => { let s = (seed * 9301 + 49297) % 233280 || 7; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const scatter = (n: number, area: [number, number, number, number], seed: number, avoid?: (x: number, z: number) => boolean, gap = 0) => { const r = prng(seed), out: [number, number, number][] = [];
  for (let k = 0; out.length < n && k < n * 30; k++) { const x = area[0] + r() * (area[1] - area[0]), z = area[2] + r() * (area[3] - area[2]); if (avoid && avoid(x, z)) continue; if (gap && out.some(([a, , b]) => (a - x) ** 2 + (b - z) ** 2 < gap * gap)) continue; out.push([x, r(), z]); } return out; };
const tex = (w: number, h: number, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void, rep: [number, number] = [1, 1]) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!, w, h); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
let TX: Record<string, THREE.Texture> | null = null;
const textures = () => TX ??= {
  stone: tex(128, 128, (c, W, H) => { c.fillStyle = "#e8dcc4"; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(90,70,50,.45)"; c.lineWidth = 2; for (let y = 0; y < H; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (y / 16) % 2 ? 0 : 12; x < W; x += 24) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke(); } }
    c.fillStyle = "#3a2618"; c.beginPath(); c.moveTo(48, H); c.lineTo(48, 70); c.arc(64, 70, 16, Math.PI, 0); c.lineTo(80, H); c.fill(); c.fillStyle = "#2a1a10"; c.fillRect(14, 50, 16, 22); c.fillRect(98, 50, 16, 22); }),
  upper: tex(128, 128, (c, W, H) => { c.fillStyle = "#f4efe4"; c.fillRect(0, 0, W, H); c.strokeStyle = "#6a4a2e"; c.lineWidth = 5; c.strokeRect(2, 2, W - 4, H - 4); c.beginPath(); c.moveTo(0, H - 8); c.lineTo(W, H - 8); c.stroke();
    for (const x of [14, 54, 94]) { c.fillStyle = "#6a4a2e"; c.fillRect(x - 3, 30, 26, 56); c.fillStyle = "#1e2a36"; c.fillRect(x, 34, 20, 48); c.strokeStyle = "#e8dcc4"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 10, 34); c.lineTo(x + 10, 82); c.moveTo(x, 58); c.lineTo(x + 20, 58); c.stroke(); } }),
  tile: tex(64, 64, (c, W, H) => { c.fillStyle = "#e8e0d8"; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 8) { c.fillStyle = "rgba(60,30,20,.35)"; c.fillRect(0, y + 6, W, 2); for (let x = (y / 8) % 2 ? 0 : 4; x < W; x += 8) { c.fillStyle = "rgba(60,30,20,.18)"; c.fillRect(x, y, 1, 8); } } }, [3, 3]),
  tent: tex(256, 64, (c, W, H) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "#c0262e" : "#f6efe0"; c.fillRect(i * 16, 0, 16, H); } c.fillStyle = "#e8b830"; c.fillRect(0, 0, W, 10); c.fillStyle = "#c0262e"; for (let x = 0; x < W; x += 16) { c.beginPath(); c.arc(x + 8, 10, 8, 0, Math.PI); c.fill(); } c.fillStyle = "#2a1a10"; c.fillRect(176, 26, 22, H - 26); }),
  troof: tex(256, 64, (c, W, H) => { for (let i = 0; i < 20; i++) { c.fillStyle = i % 2 ? "#c0262e" : "#f6efe0"; c.fillRect(i * 12.8, 0, 12.8, H); } c.fillStyle = "#e8b830"; c.fillRect(0, H - 6, W, 6); }),
};
const hipRoof = (() => { const v = [[-0.5, 0, 0.5], [0.5, 0, 0.5], [0.22, 1, 0], [-0.22, 1, 0], [0.5, 0, -0.5], [-0.5, 0, -0.5]], f = [[0, 1, 2], [0, 2, 3], [4, 5, 3], [4, 3, 2], [1, 4, 2], [5, 0, 3]], pos: number[] = [], uv: number[] = [];
  f.forEach((t) => t.forEach((k) => { const [x, y, z] = v[k]; pos.push(x, y, z); uv.push(x + z + 1, y); })); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; })();
// Ottoman-era town houses on any height function: stone ground floor (door + windows), overhanging painted timber upper floor (windows), tiled hip roof, eave beam, chimney
export const HillTown: React.FC<{ n?: number; area: [number, number, number, number]; seed?: number; H: HFn; avoid?: (x: number, z: number) => boolean; s?: number }> = ({ n = 120, area, seed = 3, H, avoid, s = 1 }) => {
  const low = useRef<THREE.InstancedMesh>(null), up = useRef<THREE.InstancedMesh>(null), roof = useRef<THREE.InstancedMesh>(null), beam = useRef<THREE.InstancedMesh>(null), chim = useRef<THREE.InstancedMesh>(null);
  const pts = useMemo(() => scatter(n, area, seed, avoid, 3.0 * s), [n, area[0], area[1], area[2], area[3], seed]);
  const T = textures(), mats = useMemo(() => [new THREE.MeshLambertMaterial({ map: T.stone }), new THREE.MeshLambertMaterial({ map: T.upper }), new THREE.MeshLambertMaterial({ map: T.tile, side: THREE.DoubleSide }), new THREE.MeshLambertMaterial({ color: "#4a3020" }), new THREE.MeshLambertMaterial({ color: "#b8a888" })], []);
  useLayoutEffect(() => { const m = new THREE.Matrix4(); pts.forEach(([x, k, z], i) => { const w = (2.4 + k * 1.4) * s, d = (2.2 + ((k * 13) % 1) * 1.0) * s, h1 = 1.5 * s, h2 = (1.5 + ((k * 7) % 1) * 0.5) * s, y = Math.min(H(x - w / 2, z - d / 2), H(x + w / 2, z + d / 2), H(x - w / 2, z + d / 2), H(x + w / 2, z - d / 2)) - 0.1, top = Math.max(H(x - w / 2, z - d / 2), H(x + w / 2, z + d / 2), H(x, z)), base = y, hL = top - base + h1;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.round(k * 4) * Math.PI / 2 + (k - 0.5) * 0.3, 0)), at = (yy: number) => new THREE.Vector3(x, yy, z);
      m.compose(at(base + hL / 2), q, new THREE.Vector3(w, hL, d)); low.current!.setMatrixAt(i, m); low.current!.setColorAt(i, new THREE.Color().setHSL(0.1, 0.25, 0.82 + k * 0.1));
      m.compose(at(base + hL + h2 / 2), q, new THREE.Vector3(w + 0.5 * s, h2, d + 0.5 * s)); up.current!.setMatrixAt(i, m); up.current!.setColorAt(i, new THREE.Color(["#e8c27a", "#d99a72", "#b9cbd4", "#f4ecdc", "#c98a6a", "#e6d4a8", "#a8c09a"][Math.floor(((k * 17) % 1) * 7)]));
      m.compose(at(base + hL + 0.05), q, new THREE.Vector3(w + 0.7 * s, 0.16 * s, d + 0.7 * s)); beam.current!.setMatrixAt(i, m);
      m.compose(at(base + hL + h2), q, new THREE.Vector3(w + 1.1 * s, (1.0 + k * 0.4) * s, d + 1.1 * s)); roof.current!.setMatrixAt(i, m); roof.current!.setColorAt(i, new THREE.Color(["#c4623e", "#b0503a", "#d0744a", "#a04830"][Math.floor(((k * 31) % 1) * 4)]));
      const off = new THREE.Vector3(w * 0.25, 0, 0).applyQuaternion(q); m.compose(new THREE.Vector3(x + off.x, base + hL + h2 + 0.8 * s, z + off.z), q, new THREE.Vector3(0.35 * s, 1.2 * s, 0.35 * s)); chim.current!.setMatrixAt(i, m); });
    [low, up, roof, beam, chim].forEach((r) => { r.current!.instanceMatrix.needsUpdate = true; if (r.current!.instanceColor) r.current!.instanceColor.needsUpdate = true; }); });
  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  return <><instancedMesh ref={low} args={[box, mats[0], pts.length]} castShadow receiveShadow /><instancedMesh ref={up} args={[box, mats[1], pts.length]} castShadow receiveShadow />
    <instancedMesh ref={beam} args={[box, mats[3], pts.length]} castShadow /><instancedMesh ref={roof} args={[hipRoof, mats[2], pts.length]} castShadow receiveShadow /><instancedMesh ref={chim} args={[box, mats[4], pts.length]} castShadow /></>;
};
// mixed cypress + round trees on a height function
export const HillTrees: React.FC<{ n?: number; area: [number, number, number, number]; seed?: number; H: HFn; avoid?: (x: number, z: number) => boolean; s?: number; dark?: boolean }> = ({ n = 120, area, seed = 5, H, avoid, s = 1, dark }) => {
  const cyp = useRef<THREE.InstancedMesh>(null), crown = useRef<THREE.InstancedMesh>(null), trunk = useRef<THREE.InstancedMesh>(null);
  const pts = useMemo(() => scatter(n, area, seed, avoid, 1.6 * s), [n, area[0], area[1], area[2], area[3], seed]);
  useLayoutEffect(() => { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), hide = new THREE.Matrix4().makeScale(0, 0, 0); pts.forEach(([x, k, z], i) => { const y = H(x, z), sc = s * (0.8 + k * 0.6);
      if (k < 0.45) { m.compose(new THREE.Vector3(x, y + 3.2 * sc, z), q, new THREE.Vector3(0.9 * sc, 6.4 * sc, 0.9 * sc)); cyp.current!.setMatrixAt(i, m); crown.current!.setMatrixAt(i, hide); }
      else { cyp.current!.setMatrixAt(i, hide); m.compose(new THREE.Vector3(x, y + 2.6 * sc, z), q, new THREE.Vector3(1.7 * sc, 1.4 * sc, 1.7 * sc)); crown.current!.setMatrixAt(i, m); crown.current!.setColorAt(i, new THREE.Color(dark ? "#1a2a1a" : ["#3d6e35", "#4a7a3a", "#5a8a40"][Math.floor(k * 30) % 3])); }
      m.compose(new THREE.Vector3(x, y + 0.9 * sc, z), q, new THREE.Vector3(0.25 * sc, 1.8 * sc, 0.25 * sc)); trunk.current!.setMatrixAt(i, m); });
    [cyp, crown, trunk].forEach((r) => { r.current!.instanceMatrix.needsUpdate = true; if (r.current!.instanceColor) r.current!.instanceColor.needsUpdate = true; }); });
  return <><instancedMesh ref={cyp} args={[new THREE.ConeGeometry(0.5, 1, 8), new THREE.MeshLambertMaterial({ color: dark ? "#0f1a12" : "#244a2a" }), pts.length]} castShadow />
    <instancedMesh ref={crown} args={[new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ flatShading: true }), pts.length]} castShadow receiveShadow />
    <instancedMesh ref={trunk} args={[new THREE.CylinderGeometry(0.5, 0.6, 1, 6), new THREE.MeshLambertMaterial({ color: "#5a3a22" }), pts.length]} /></>;
};
// Ottoman army camp: striped round tents (scalloped gold valance, doorway), striped cone roof, gold finial, 4 guy ropes; big ones = pavilions
export const TentCamp: React.FC<{ n?: number; area: [number, number, number, number]; seed?: number; H: HFn; avoid?: (x: number, z: number) => boolean; s?: number; t?: number }> = ({ n = 30, area, seed = 9, H, avoid, s = 1, t = 0 }) => {
  const body = useRef<THREE.InstancedMesh>(null), cap = useRef<THREE.InstancedMesh>(null), fin = useRef<THREE.InstancedMesh>(null), rope = useRef<THREE.InstancedMesh>(null), pole = useRef<THREE.InstancedMesh>(null), flag = useRef<THREE.InstancedMesh>(null);
  const pts = useMemo(() => scatter(n, area, seed, avoid, 4.2 * s), [n, area[0], area[1], area[2], area[3], seed]);
  const T = textures(), mats = useMemo(() => [new THREE.MeshLambertMaterial({ map: T.tent, side: THREE.DoubleSide }), new THREE.MeshLambertMaterial({ map: T.troof, side: THREE.DoubleSide }), new THREE.MeshLambertMaterial({ color: "#e8b830" }), new THREE.MeshLambertMaterial({ color: "#8a7a5a" }), new THREE.MeshLambertMaterial({ color: "#5a3a22" }), new THREE.MeshLambertMaterial({ color: "#c0262e", side: THREE.DoubleSide })], []);
  useLayoutEffect(() => { const m = new THREE.Matrix4(), id = new THREE.Quaternion(); let r = 0; pts.forEach(([x, k, z], i) => { const big = k > 0.82 ? 1.5 : 1, R = 1.5 * s * big * (0.9 + k * 0.2), h = 1.8 * s * big, y = H(x, z) - 0.15, rot = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, k * 40, 0));
      const tint = new THREE.Color(big > 1 ? "#ffffff" : ["#ffffff", "#9fd0b0", "#f0e0a0", "#ffffff", "#b0c8f0"][Math.floor(((k * 23) % 1) * 5)]);
      m.compose(new THREE.Vector3(x, y + h / 2, z), rot, new THREE.Vector3(R, h, R)); body.current!.setMatrixAt(i, m); body.current!.setColorAt(i, tint);
      m.compose(new THREE.Vector3(x, y + h + R * 0.55, z), rot, new THREE.Vector3(R * 1.25, R * 1.1, R * 1.25)); cap.current!.setMatrixAt(i, m); cap.current!.setColorAt(i, tint);
      m.compose(new THREE.Vector3(x, y + h + R * 1.12, z), id, new THREE.Vector3(0.22 * s * big, 0.22 * s * big, 0.22 * s * big)); fin.current!.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(x, y + h + R * 1.1 + 0.8 * s, z), id, new THREE.Vector3(0.05, 1.6 * s, 0.05)); pole.current!.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(x, y + h + R * 1.1 + 1.35 * s, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.sin(t * 3 + i) * 0.5, 0)), new THREE.Vector3(1.0 * s, 0.55 * s, 1)); flag.current!.setMatrixAt(i, m);
      for (let a = 0; a < 4; a++) { const ang = k * 40 + a * Math.PI / 2 + 0.4, top = new THREE.Vector3(x + Math.cos(ang) * R * 1.15, y + h + 0.1, z + Math.sin(ang) * R * 1.15), bot = new THREE.Vector3(x + Math.cos(ang) * R * 2.1, H(x + Math.cos(ang) * R * 2.1, z + Math.sin(ang) * R * 2.1), z + Math.sin(ang) * R * 2.1), d = top.clone().sub(bot);
        m.compose(bot.clone().add(top).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), new THREE.Vector3(0.025, d.length(), 0.025)); rope.current!.setMatrixAt(r++, m); } });
    [body, cap, fin, rope, pole, flag].forEach((q) => { q.current!.instanceMatrix.needsUpdate = true; if (q.current!.instanceColor) q.current!.instanceColor.needsUpdate = true; }); });
  const g = useMemo(() => ({ body: new THREE.CylinderGeometry(1, 1, 1, 24, 1, true), cap: (() => { const c = new THREE.ConeGeometry(1, 1, 24, 1, true); return c; })(), ball: new THREE.SphereGeometry(1, 10, 8), rod: new THREE.CylinderGeometry(1, 1, 1, 4), flag: (() => { const f = new THREE.PlaneGeometry(1, 1); f.translate(0.5, 0, 0); return f; })() }), []);
  return <><instancedMesh ref={body} args={[g.body, mats[0], pts.length]} castShadow receiveShadow /><instancedMesh ref={cap} args={[g.cap, mats[1], pts.length]} castShadow receiveShadow />
    <instancedMesh ref={fin} args={[g.ball, mats[2], pts.length]} /><instancedMesh ref={rope} args={[g.rod, mats[3], pts.length * 4]} /><instancedMesh ref={pole} args={[g.rod, mats[4], pts.length]} /><instancedMesh ref={flag} args={[g.flag, mats[5], pts.length]} castShadow /></>;
};
export const GalataTower: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (<group position={p} scale={s}>
  <mesh position={[0, 8, 0]} castShadow receiveShadow material={stoneMat("#c9b08a", "#8a7458", [3, 6])}><cylinderGeometry args={[2.2, 2.6, 16, 20]} /></mesh>
  <Cyl p={[0, 16.3, 0]} rt={2.9} h={0.5} color="#8a7458" line={2} />{Array.from({ length: 10 }, (_, i) => <Box key={i} p={[Math.cos(i / 10 * 6.283) * 2.7, 16.9, Math.sin(i / 10 * 6.283) * 2.7]} s={[0.15, 0.8, 0.15]} color="#5a3a22" line={1} />)}
  <Cyl p={[0, 18.1, 0]} rt={2.0} h={2.4} color="#d9c09a" />{[0, 1, 2, 3, 4, 5].map((i) => <Box key={i} p={[Math.cos(i * 1.047) * 2.0, 18.2, Math.sin(i * 1.047) * 2.0]} s={[0.5, 1.2, 0.5]} rot={[0, -i * 1.047, 0]} color="#2a1a10" line={0} />)}
  <Cyl p={[0, 21.6, 0]} rt={0} rb={2.4} h={4.6} color="#4a5a6a" /><Cyl p={[0, 24.3, 0]} rt={0.05} h={1.2} color="#e8b830" line={1} />
  {[4, 8, 12].map((y) => <Box key={y} p={[0, y, 2.45]} s={[0.4, 0.9, 0.2]} color="#2a1a10" line={0} />)}</group>);
export const Pier: React.FC<{ p: V3; L?: number; rotY?: number }> = ({ p, L = 10, rotY = 0 }) => (<group position={p} rotation={[0, rotY, 0]}><Box p={[0, 0.5, L / 2]} s={[2.2, 0.25, L]} color="#8a6a42" line={2} />
  {Array.from({ length: Math.round(L / 2.5) + 1 }, (_, i) => [-1, 1].map((sd) => <Cyl key={i + "" + sd} p={[sd, -0.3, i * 2.5]} rt={0.14} h={1.8} color="#5a3a22" line={1} />))}</group>);
export const Rowboat: React.FC<{ p: V3; rotY?: number; color?: string; t?: number }> = ({ p, rotY = 0, color = "#7a4a2a", t = 0 }) => (<group position={[p[0], p[1] + Math.sin(t * 1.3 + p[0]) * 0.06, p[2]]} rotation={[0, rotY, Math.sin(t + p[2]) * 0.03]}>
  <Extrude pts={[[-1.8, 0.6], [1.8, 0.6], [2.3, 0.8], [1.6, -0.1], [-1.6, -0.1], [-2.1, 0.7]]} depth={1.2} color={color} line={2} /><Box p={[0, 0.55, 0]} s={[3.4, 0.06, 1.1]} color="#c9a878" line={1} /></group>);
// any height function → vertex-coloured land (sand at the shoreline, grass, darker high ground)
export const Land: React.FC<{ H: HFn; area: [number, number, number, number]; res?: number; colors?: [string, string, string]; fields?: boolean }> = ({ H, area, res = 120, colors = ["#d9c49a", "#6f9a42", "#4f7a32"], fields }) => {
  const geo = useMemo(() => { const [x0, x1, z0, z1] = area, g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, res, res); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const pa = g.attributes.position as THREE.BufferAttribute, col: number[] = [], S = new THREE.Color(colors[0]), G = new THREE.Color(colors[1]), D = new THREE.Color(colors[2]);
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i), y = H(x, z) + Math.sin(x * 0.9) * Math.cos(z * 0.7) * 0.12; pa.setY(i, y); const fx = Math.floor(x / 14 + Math.sin(z * 0.05) * 1.5), fz = Math.floor(z / 10), fh = Math.abs(Math.sin(fx * 12.9898 + fz * 78.233) * 43758.5) % 1, field = fields && y > 0.6 && y < 9 ? new THREE.Color(["#7a9a3a", "#a8a04a", "#8aaa48", "#c8b060", "#6a8a34", "#9a8a50"][Math.floor(fh * 6)]) : null;
    const c = y < 0.55 ? S.clone() : field ? field.lerp(G, 0.25) : G.clone().lerp(D, Math.min(1, y / 18 + Math.sin(x * 0.4 + z * 0.3) * 0.12)); col.push(c.r, c.g, c.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; }, [area[0], area[1], area[2], area[3], res]);
  return <mesh geometry={geo} receiveShadow castShadow><meshLambertMaterial vertexColors flatShading /></mesh>;
};
