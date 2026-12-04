// KAWARA ROOF v2: real curved (sori) tile geometry with raised tile rows, upturned corners, round eave tile ends (nokigawara),
// stacked ridge (noshi-gawara) with oni-gawara end plaques, visible rafter ends, curved barge boards. Cheap: instanced meshes, no outlines on small parts.
import React, { useMemo, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { Box, INK } from "./toon";
import { V3 } from "./kit";
import { Extrude } from "./extra";

const TILE = new Map<string, THREE.CanvasTexture>();
const tileTex = (base: string) => { const hit = TILE.get(base); if (hit) return hit; const c = document.createElement("canvas"); c.width = 64; c.height = 256; const g = c.getContext("2d")!;
  g.fillStyle = base; g.fillRect(0, 0, 64, 256); for (let y = 0; y < 256; y += 32) { const gr = g.createLinearGradient(0, y, 0, y + 32); gr.addColorStop(0, "rgba(255,255,255,.10)"); gr.addColorStop(0.75, "rgba(0,0,0,0)"); gr.addColorStop(0.9, "rgba(0,0,0,.35)"); gr.addColorStop(1, "rgba(0,0,0,.55)"); g.fillStyle = gr; g.fillRect(0, y, 64, 32); }
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},0.04)`; g.fillRect((i * 37) % 64, (i * 53) % 256, 6, 3); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TILE.set(base, t); return t; };
export type RoofOpts = { w: number; d: number; rise: number; over?: number; side?: number; sag?: number; lift?: number; color?: string; pitch?: number; single?: boolean };
// height of the slope surface at (u in [-W/2,W/2], v 0 ridge..1 eave)
const prof = (o: Required<RoofOpts>, u: number, v: number) => { const W = o.w + o.side * 2; const corner = Math.pow(Math.abs(u) / (W / 2), 4) * v * v * o.lift; return o.rise * (1 - v) - o.sag * Math.sin(Math.PI * v) + o.lift * 0.35 * Math.max(0, v - 0.8) ** 2 * 25 + corner; };
function slopeGeo(o: Required<RoofOpts>, dir: 1 | -1) {
  const W = o.w + o.side * 2, D = o.d / 2 + o.over, nx = Math.max(24, Math.round(W / o.pitch) * 4), ny = 14;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const u = -W / 2 + (W * i) / nx, v = j / ny, ripple = Math.abs(Math.sin((Math.PI * (u + W / 2)) / o.pitch)) * 0.07 - 0.035;
    pos.push(u, prof(o, u, v) + ripple, dir * v * D); uv.push((u + W / 2) / o.pitch, v * D / 0.32);
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d2 = c + 1; if (dir > 0) idx.push(a, c, b, b, c, d2); else idx.push(a, b, c, b, d2, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const Instanced: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; mats: THREE.Matrix4[] }> = ({ geo, mat, mats }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => { if (!ref.current) return; mats.forEach((m, i) => ref.current!.setMatrixAt(i, m)); ref.current.instanceMatrix.needsUpdate = true; });
  return <instancedMesh ref={ref} args={[geo, mat, mats.length]} castShadow receiveShadow />;
};
export const KawaraRoof: React.FC<{ p: V3; o: RoofOpts; rotY?: number }> = ({ p, o: oo, rotY = 0 }) => {
  const o: Required<RoofOpts> = { over: 0.9, side: 0.6, sag: 0.18, lift: 0.22, color: "#4f5866", pitch: 0.3, single: false, ...oo };
  const W = o.w + o.side * 2, D = o.d / 2 + o.over;
  const geos = useMemo(() => [slopeGeo(o, 1), o.single ? null : slopeGeo(o, -1)], [JSON.stringify(o)]);
  const mat = useMemo(() => { const t = tileTex(o.color).clone(); t.needsUpdate = true; t.repeat.set(1, 1); return new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }); }, [o.color]);
  const endGeo = useMemo(() => new THREE.CylinderGeometry(0.13, 0.13, 0.34, 14), []), endMat = useMemo(() => new THREE.MeshLambertMaterial({ color: new THREE.Color(o.color).offsetHSL(0, 0, 0.06) }), [o.color]);
  const capGeo = useMemo(() => new THREE.CircleGeometry(0.135, 20), []), capMat = useMemo(() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!;
    g.fillStyle = "#2a2e36"; g.beginPath(); g.arc(32, 32, 32, 0, 7); g.fill(); g.fillStyle = new THREE.Color(o.color).offsetHSL(0, 0, 0.1).getStyle(); g.beginPath(); g.arc(32, 32, 27, 0, 7); g.fill();
    g.fillStyle = "#3a3f48"; for (let k = 0; k < 3; k++) { const a = k * 2.094; g.beginPath(); g.arc(32 + Math.cos(a) * 7, 32 + Math.sin(a) * 7, 8, a, a + Math.PI); g.quadraticCurveTo(32 + Math.cos(a + 1.2) * 18, 32 + Math.sin(a + 1.2) * 18, 32 + Math.cos(a + 0.4) * 4, 32 + Math.sin(a + 0.4) * 4); g.fill(); }
    g.fillStyle = "rgba(255,255,255,.25)"; g.beginPath(); g.arc(24, 22, 6, 0, 7); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshLambertMaterial({ map: t }); }, [o.color]);
  const raftGeo = useMemo(() => new THREE.BoxGeometry(0.12, 0.12, 0.5), []), raftMat = useMemo(() => new THREE.MeshLambertMaterial({ color: "#5a3a22" }), []);
  const sides: (1 | -1)[] = o.single ? [1] : [1, -1];
  // eave tile ends: one per tile row along each eave, pointing out of the slope
  const ends: THREE.Matrix4[] = [], caps: THREE.Matrix4[] = [], rafts: THREE.Matrix4[] = [];
  for (const dir of sides) {
    const n = Math.round(W / o.pitch), slope = Math.atan2(prof(o, 0, 0.94) - prof(o, 0, 1), D * 0.06);
    for (let i = 0; i < n; i++) {
      const u = -W / 2 + o.pitch * (i + 0.5), y = prof(o, u, 1) + 0.04, z = dir * D;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(dir * (Math.PI / 2 - slope), 0, 0));
      ends.push(new THREE.Matrix4().compose(new THREE.Vector3(u, y - 0.02, z - dir * 0.1), q, new THREE.Vector3(1, 1, 1)));
      const qc = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, dir > 0 ? 0 : Math.PI, 0));
      caps.push(new THREE.Matrix4().compose(new THREE.Vector3(u, y - 0.02, z + dir * 0.075), qc, new THREE.Vector3(1.0, 1.0, 1)));
    }
    for (let x = -o.w / 2; x <= o.w / 2 + 1e-3; x += 0.45) rafts.push(new THREE.Matrix4().compose(new THREE.Vector3(x, prof(o, x, (o.d / 2 + 0.2) / D) - 0.4, dir * (o.d / 2 + 0.25)), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)));
  }
  const ridgeY = prof(o, 0, 0);
  const oni: [number, number][] = [[-0.55, 0], [0.55, 0], [0.62, 0.55], [0.42, 0.95], [0.2, 0.8], [0, 1.05], [-0.2, 0.8], [-0.42, 0.95], [-0.62, 0.55]];
  return (<group position={p} rotation={[0, rotY, 0]}>
    {geos.map((g, i) => g ? <mesh key={i} geometry={g} material={mat} castShadow receiveShadow /> : null)}
    <Instanced geo={endGeo} mat={endMat} mats={ends} /><Instanced geo={capGeo} mat={capMat} mats={caps} /><Instanced geo={raftGeo} mat={raftMat} mats={rafts} />
    {/* eave fascia (dark line under the tile ends) */}
    {sides.map((dir) => <Box key={"f" + dir} p={[0, prof(o, 0, 1) - 0.12, dir * (D - 0.1)]} s={[W, 0.12, 0.08]} color="#3a2414" line={2} />)}
    {!o.single ? <>
      {/* stacked ridge (noshi-gawara) + rounded cap */}
      {[0, 1, 2].map((k) => <Box key={k} p={[0, ridgeY + 0.06 + k * 0.11, 0]} s={[W - 0.2 - k * 0.15, 0.1, 0.5 - k * 0.08]} color={k % 2 ? "#3e4652" : "#59626f"} line={2} />)}
      <mesh position={[0, ridgeY + 0.42, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.16, 0.16, W - 0.5, 16]} /><meshLambertMaterial color={o.color} /></mesh>
      {[-1, 1].map((sd) => <Extrude key={sd} p={[sd * (W / 2 - 0.15), ridgeY + 0.05, 0]} rot={[0, Math.PI / 2, 0]} depth={0.16} color="#59626f" line={3} pts={oni.map(([x, y]) => [x * 1.0, y * 1.2])} />)}
    </> : <Box p={[0, ridgeY + 0.06, -0.08]} s={[W, 0.16, 0.24]} color="#3e4652" line={2} />}
  </group>);
};
// gable wall + curved barge boards matching the roof profile (place at the house's side walls)
export const GableEnd: React.FC<{ p: V3; o: RoofOpts; x: number }> = ({ p, o: oo, x }) => {
  const o: Required<RoofOpts> = { over: 0.9, side: 0.6, sag: 0.18, lift: 0.22, color: "#4f5866", pitch: 0.3, single: false, ...oo };
  const D = o.d / 2 + o.over, pts: [number, number][] = [];
  for (let k = 0; k <= 10; k++) { const v = k / 10 * (o.d / 2) / D; pts.push([v * D, prof(o, x, v) - 0.12]); }
  const tri: [number, number][] = [[-o.d / 2, 0], ...[...pts].reverse().map(([z, y]) => [-z, y] as [number, number]), ...pts.slice(1), [o.d / 2, 0]].map(([z, y]) => [z, Math.max(0, y)] as [number, number]);
  return (<group position={p}><Extrude p={[x, 0, 0]} rot={[0, Math.PI / 2, 0]} depth={0.06} color="#efe6d2" line={2} pts={tri} />
    <Box p={[x + Math.sign(x) * 0.04, (pts[0][1]) * 0.45, 0]} s={[0.05, 0.12, o.d]} color="#5a3218" line={1} /><Box p={[x + Math.sign(x) * 0.04, pts[0][1] * 0.45, 0]} s={[0.05, pts[0][1] * 0.9, 0.12]} color="#5a3218" line={1} /></group>);
};
