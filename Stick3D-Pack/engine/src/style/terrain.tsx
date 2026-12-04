// TERRAIN v1: real 3D mountain ranges (fbm ridged noise heightfield, vertex colours by height/slope), instanced forests on the slopes.
import React, { useMemo, useLayoutEffect, useRef } from "react";
import * as THREE from "three";

const hash = (x: number, y: number, s: number) => { const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
const vnoise = (x: number, y: number, s: number) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
export const ridged = (x: number, y: number, s: number) => { let f = 0, amp = 0.55, fr = 1; for (let o = 0; o < 5; o++) { const n = 1 - Math.abs(vnoise(x * fr, y * fr, s + o) * 2 - 1); f += n * n * amp; amp *= 0.5; fr *= 2.05; } return f; };
export type TerrainOpts = { x0: number; x1: number; z0: number; z1: number; peak: number; seed?: number; scale?: number; base?: number; nx?: number; nz?: number; palette?: string[]; snow?: number };
// height at (x, z): rises from the near edge (z1) to the far edge (z0)
export const terrainH = (o: TerrainOpts, x: number, z: number) => { const k = Math.min(1, Math.max(0, (o.z1 - z) / (o.z1 - o.z0))), m = k * k * (3 - 2 * k); return (o.base ?? -2) + o.peak * m * ridged(x / (o.scale ?? 60), z / (o.scale ?? 60), o.seed ?? 3); };
export const Terrain: React.FC<{ o: TerrainOpts }> = ({ o }) => {
  const geo = useMemo(() => {
    const nx = o.nx ?? 150, nz = o.nz ?? 60, pal = (o.palette ?? ["#7da05a", "#4f7f45", "#365f3a", "#6f7268", "#a8a89c"]).map((c) => new THREE.Color(c));
    const g = new THREE.PlaneGeometry(o.x1 - o.x0, o.z1 - o.z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((o.x0 + o.x1) / 2, 0, (o.z0 + o.z1) / 2);
    const p = g.attributes.position as THREE.BufferAttribute, col: number[] = [];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = terrainH(o, x, z); p.setY(i, y); }
    g.computeVertexNormals(); const n = g.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), slope = 1 - n.getY(i), hk = Math.max(0, (y - (o.base ?? -2)) / o.peak), j = hash(p.getX(i) * 0.3, p.getZ(i) * 0.3, 9) * 0.08 - 0.04;
      let c = pal[0].clone().lerp(pal[1], Math.min(1, hk * 2.2)); if (hk > 0.35) c.lerp(pal[2], Math.min(1, (hk - 0.35) * 3)); if (slope > 0.35) c.lerp(pal[3], Math.min(1, (slope - 0.35) * 2.5)); if (hk > 0.75 && o.snow) c.lerp(pal[4], Math.min(1, (hk - 0.75) * 4 * o.snow));
      c.offsetHSL(0, 0, j); col.push(c.r, c.g, c.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); return g; }, [JSON.stringify(o)]);
  return <mesh geometry={geo} receiveShadow castShadow><meshLambertMaterial vertexColors flatShading /></mesh>;
};
// conifer/broadleaf forest scattered on the terrain (instanced cones + spheres)
export const Forest: React.FC<{ o: TerrainOpts; n?: number; seed?: number; maxH?: number; size?: number }> = ({ o, n = 600, seed = 7, maxH = 0.7, size = 1 }) => {
  const cones = useRef<THREE.InstancedMesh>(null), balls = useRef<THREE.InstancedMesh>(null);
  const pts = useMemo(() => { const out: [number, number, number, number, number][] = []; let k = 0; while (out.length < n && k < n * 8) { k++; const x = o.x0 + hash(k, 1, seed) * (o.x1 - o.x0), z = o.z0 + hash(k, 2, seed) * (o.z1 - o.z0), y = terrainH(o, x, z), hk = (y - (o.base ?? -2)) / o.peak;
    if (hk < 0.05 || hk > maxH) continue; const cl = ridged(x / 14, z / 14, seed + 5); if (cl < 0.35) continue; out.push([x, y, z, (0.6 + hash(k, 3, seed) * 0.8) * size * (1 + (o.z1 - z) / 120), hash(k, 4, seed)]); } return out; }, [JSON.stringify(o), n, seed]);
  useLayoutEffect(() => { const m = new THREE.Matrix4(), q = new THREE.Quaternion(); let a = 0, b = 0;
    pts.forEach(([x, y, z, s, t]) => { const col = new THREE.Color(t > 0.5 ? "#2f5a32" : "#3d6e3a").offsetHSL(0, 0, (t - 0.5) * 0.08);
      if (t > 0.35) { m.compose(new THREE.Vector3(x, y + s * 1.6, z), q, new THREE.Vector3(s, s * 3.2, s)); cones.current!.setMatrixAt(a, m); cones.current!.setColorAt(a++, col); }
      else { m.compose(new THREE.Vector3(x, y + s, z), q, new THREE.Vector3(s * 1.4, s * 1.2, s * 1.4)); balls.current!.setMatrixAt(b, m); balls.current!.setColorAt(b++, col.offsetHSL(0.03, 0, 0.04)); } });
    cones.current!.count = a; balls.current!.count = b; [cones, balls].forEach((r) => { r.current!.instanceMatrix.needsUpdate = true; if (r.current!.instanceColor) r.current!.instanceColor.needsUpdate = true; }); });
  return <><instancedMesh ref={cones} args={[new THREE.ConeGeometry(1, 1, 7), new THREE.MeshLambertMaterial({ flatShading: true }), pts.length]} castShadow />
    <instancedMesh ref={balls} args={[new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ flatShading: true }), pts.length]} castShadow /></>;
};
// layered ranges: near green hills -> far blue ridges (aerial perspective via palette, not grey fog)
export const MountainRange: React.FC<{ z?: number; seed?: number; width?: number; forest?: boolean }> = ({ z = -130, seed = 3, width = 520, forest = true }) => {
  const near: TerrainOpts = { x0: -width / 2, x1: width / 2, z0: z - 70, z1: z + 10, peak: 34, seed, scale: 55, base: -1, nx: 140, nz: 40 };
  const mid: TerrainOpts = { x0: -width * 0.7, x1: width * 0.7, z0: z - 190, z1: z - 60, peak: 75, seed: seed + 11, scale: 80, base: -2, nx: 120, nz: 34, palette: ["#6f9a6a", "#557f62", "#4a6f62", "#6a7a7a", "#c8d2dc"] };
  const far: TerrainOpts = { x0: -width, x1: width, z0: z - 360, z1: z - 170, peak: 140, seed: seed + 23, scale: 120, base: -4, nx: 110, nz: 28, palette: ["#7f9cb0", "#7090a8", "#6a86a0", "#8a9ab0", "#eef2f6"], snow: 0.6 };
  return <><Terrain o={far} /><Terrain o={mid} /><Terrain o={near} />{forest ? <><Forest o={near} n={700} seed={seed} size={1.3} /><Forest o={mid} n={500} seed={seed + 2} size={2.4} maxH={0.6} /></> : null}</>;
};
