// v14 realistic-ish 3D vegetation + rocks (instanced, merged geometry with vertex colours):
// broadleaf (branching trunk + 6 noisy leaf clumps), Mediterranean cypress (flame lathe), stone/umbrella pine, bush, rock.
import React, { useMemo, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const nz = (x: number, y: number, z: number) => Math.sin(x * 3.1 + y * 1.7) * Math.cos(z * 2.9 - x * 1.3) * 0.5 + Math.sin(y * 4.3 + z * 2.1) * 0.3 + Math.sin(x * 7.7 + z * 6.1 + y * 5.3) * 0.2;
const paint = (g: THREE.BufferGeometry, f: (x: number, y: number, z: number, ny: number) => THREE.Color) => { const p = g.attributes.position as THREE.BufferAttribute; g.computeVertexNormals(); const n = g.attributes.normal as THREE.BufferAttribute, c: number[] = [];
  for (let i = 0; i < p.count; i++) { const col = f(p.getX(i), p.getY(i), p.getZ(i), n.getY(i)); c.push(col.r, col.g, col.b); } g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); return g; };
const clean = (g: THREE.BufferGeometry) => { for (const k of Object.keys(g.attributes)) if (k !== "position") g.deleteAttribute(k); return mergeVertices(g, 1e-4); };
const clump = (r: number, cx: number, cy: number, cz: number, sy = 1, seed = 0, det = 3) => { const g = clean(new THREE.IcosahedronGeometry(r, det)); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.8 + 0.22 * nz(x * 1.3 + seed, y * 1.3, z * 1.3 + seed) + 0.07 * nz(x * 6 + seed, y * 6, z * 6); p.setXYZ(i, cx + x * k, cy + y * k * sy, cz + z * k); } return g; };
const branch = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number) => { const d = b.clone().sub(a), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, 6, 1); g.translate(0, L / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(a.x, a.y, a.z); return clean(g); };
const BARK = new THREE.Color("#5a3d26"), BARK2 = new THREE.Color("#7a5a3a");
const leafCol = (base: string, light: string) => { const A = new THREE.Color(base), B = new THREE.Color(light); return (x: number, y: number, z: number, ny: number) => A.clone().lerp(B, Math.min(1, Math.max(0, 0.42 + ny * 0.4 + nz(x * 2, y * 2, z * 2) * 0.18 + nz(x * 9, y * 9, z * 9) * 0.16))); };

const GEO: Record<string, () => THREE.BufferGeometry> = {
  broad: () => { const T = new THREE.Vector3(0, 2.0, 0), parts = [branch(new THREE.Vector3(0, 0, 0), T, 0.26, 0.17)];
    const tips: THREE.Vector3[] = [[1.0, 3.0, 0.3], [-0.9, 3.2, -0.4], [0.2, 3.5, -0.9], [-0.2, 3.3, 1.0]].map(([x, y, z]) => new THREE.Vector3(x, y, z)); tips.forEach((p) => parts.push(branch(T, p, 0.14, 0.06)));
    const wood = paint(mergeGeometries(parts)!, () => BARK.clone().lerp(BARK2, Math.random() * 0.3));
    const leaves = paint(mergeGeometries([clump(1.1, 1.2, 3.3, 0.3, 0.8, 1), clump(1.05, -1.1, 3.5, -0.4, 0.8, 2), clump(1.0, 0.2, 3.7, -1.15, 0.8, 3), clump(1.0, -0.2, 3.6, 1.15, 0.8, 4), clump(1.2, 0, 4.7, 0, 0.85, 5), clump(0.9, 1.0, 4.4, -0.7, 0.85, 6), clump(0.85, -0.9, 4.5, 0.8, 0.85, 7), clump(0.75, 1.5, 3.9, 1.0, 0.8, 8), clump(0.75, -1.5, 4.0, -1.0, 0.8, 9), clump(0.7, 0.6, 5.3, 0.4, 0.85, 10), clump(0.8, -0.6, 3.0, 0.2, 0.75, 11)])!, leafCol("#2f5a26", "#8ab84a"));
    return mergeGeometries([wood, leaves])!; },
  cypress: () => { const prof: THREE.Vector2[] = []; for (let i = 0; i <= 16; i++) { const u = i / 16; prof.push(new THREE.Vector2(Math.max(0.001, 0.62 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.05)), 0.8) * (1 - u * 0.55)), 0.8 + u * 6.4)); }
    const g = clean(new THREE.LatheGeometry(prof, 16)); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.16 * nz(x * 3, y * 1.6, z * 3) + 0.08 * nz(x * 9, y * 5, z * 9); p.setXYZ(i, x * k, y, z * k); }
    const leaves = paint(g, leafCol("#173a1c", "#4a7a3a")), trunk = paint(branch(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1.2, 0), 0.16, 0.12), () => BARK.clone());
    return mergeGeometries([trunk, leaves])!; },
  pine: () => { const a = new THREE.Vector3(0, 0, 0), b = new THREE.Vector3(0.3, 2.6, 0.1), c = new THREE.Vector3(0.1, 4.6, -0.1);
    const wood = paint(mergeGeometries([branch(a, b, 0.24, 0.18), branch(b, c, 0.18, 0.12), branch(b, new THREE.Vector3(1.6, 4.4, 0.5), 0.11, 0.06), branch(b, new THREE.Vector3(-1.4, 4.5, -0.6), 0.11, 0.06)])!, () => new THREE.Color("#6a4a32"));
    const can = paint(mergeGeometries([clump(1.6, 0.1, 5.0, 0, 0.42, 11), clump(1.3, 1.6, 4.8, 0.5, 0.4, 12), clump(1.3, -1.5, 4.85, -0.5, 0.4, 13), clump(1.1, 0.4, 5.3, 1.3, 0.4, 14), clump(1.1, -0.3, 5.3, -1.3, 0.4, 15)])!, leafCol("#24461f", "#5f8a3a"));
    return mergeGeometries([wood, can])!; },
  bush: () => paint(mergeGeometries([clump(0.7, 0, 0.45, 0, 0.8, 21, 1), clump(0.55, 0.6, 0.4, 0.2, 0.8, 22, 1), clump(0.5, -0.5, 0.38, -0.2, 0.8, 23, 1)])!, leafCol("#2f5226", "#7aa848")),
  grass: () => { const parts: THREE.BufferGeometry[] = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.12 + (i % 3) * 0.08, h = 0.45 + (i % 4) * 0.14, g = new THREE.ConeGeometry(0.035, h, 3, 1); g.translate(0, h / 2, 0); g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35))); g.translate(Math.cos(a) * r, 0, Math.sin(a) * r); parts.push(clean(g)); }
    return paint(mergeGeometries(parts)!, (x, y) => new THREE.Color("#3f6a24").lerp(new THREE.Color("#a8c860"), Math.min(1, y * 1.4))); },
  rock: () => { const g = clean(new THREE.DodecahedronGeometry(0.7, 1)); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.8 + 0.3 * nz(x * 2, y * 2, z * 2); p.setXYZ(i, x * k * 1.2, Math.max(-0.1, y * k * 0.7), z * k); }
    return paint(g, (x, y, z, ny) => new THREE.Color("#8a857a").lerp(new THREE.Color("#c4bcaa"), 0.4 + ny * 0.3 + nz(x * 3, y * 3, z * 3) * 0.2)); },
};
const CACHE: Record<string, THREE.BufferGeometry> = {};
export const floraGeo = (k: string) => (CACHE[k] ??= GEO[k]());
const prng = (seed: number) => { let s = (seed * 9301 + 49297) % 233280 || 7; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
export type Kind = "broad" | "cypress" | "pine" | "bush" | "rock" | "grass";
// scatter vegetation on a height function. mix = relative weights per kind.
export const Flora: React.FC<{ n?: number; area: [number, number, number, number]; seed?: number; H?: (x: number, z: number) => number; avoid?: (x: number, z: number) => boolean; s?: number; dark?: boolean; mix?: Partial<Record<Kind, number>>; gap?: number }> = ({ n = 120, area, seed = 5, H = () => 0, avoid, s = 1, dark, mix = { broad: 3, cypress: 3, pine: 1, bush: 3, rock: 1 }, gap = 1.4 }) => {
  const kinds = Object.keys(mix) as Kind[], tot = kinds.reduce((a, k) => a + (mix[k] ?? 0), 0);
  const groups = useMemo(() => { const r = prng(seed), out: Record<string, [number, number, number, number, number][]> = {}; kinds.forEach((k) => (out[k] = [])); const all: [number, number][] = [];
    for (let i = 0; all.length < n && i < n * 30; i++) { const x = area[0] + r() * (area[1] - area[0]), z = area[2] + r() * (area[3] - area[2]); let u = r() * tot, kind = kinds[0]; for (const k of kinds) { u -= mix[k] ?? 0; if (u <= 0) { kind = k; break; } }
      if (avoid && avoid(x, z)) continue; const g = kind === "grass" ? 0 : kind === "bush" || kind === "rock" ? gap * 0.5 : gap; if (g > 0 && all.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < g * g * s * s)) continue; all.push([x, z]); out[kind].push([x, H(x, z), z, s * (0.75 + r() * 0.55), r() * 6.28]); }
    return out; }, [n, area.join(), seed, s]);
  return <>{kinds.map((k) => groups[k].length ? <FloraKind key={k} kind={k} pts={groups[k]} dark={dark} /> : null)}</>;
};
const FloraKind: React.FC<{ kind: Kind; pts: [number, number, number, number, number][]; dark?: boolean }> = ({ kind, pts, dark }) => {
  const ref = useRef<THREE.InstancedMesh>(null), geo = floraGeo(kind), mat = useMemo(() => { const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.name = "flora-" + kind; return m; }, [kind]);
  useLayoutEffect(() => { const m = new THREE.Matrix4(); pts.forEach(([x, y, z, sc, ry], i) => { m.compose(new THREE.Vector3(x, y - 0.1, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(sc, sc * (0.9 + (ry % 1) * 0.25), sc)); ref.current!.setMatrixAt(i, m);
      ref.current!.setColorAt(i, dark ? new THREE.Color(0.18, 0.22, 0.3) : new THREE.Color().setHSL(0, 0, 0.88 + (ry % 1) * 0.12)); }); ref.current!.instanceMatrix.needsUpdate = true; if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true; });
  return <instancedMesh ref={ref} args={[geo, mat, pts.length]} castShadow receiveShadow />;
};
