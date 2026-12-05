// WW1 kit (video 07 "The Wrong Turn"). Units: metres, toon solids, the ink pass draws the outlines.
//   SarajevoQuay  the Appel Quay 1914: cobbled road along the Miljacka (x axis), Austro-Hungarian facades on the north side (z < -6),
//                 river parapet + an ANKLE-DEEP river with a visible pebble bed (z 4.6..22), the Latin Bridge (x ~28.5),
//                 the side street (Franz Joseph Street, x 24..33 going -z) and the corner deli where Princip stood (x 33..41)
//   OpenCar       1910 double phaeton: open seats, spoked wheels, fender flags, licence plate A III 118 (plateK 0..1 -> 11·11·18)
//   Bomb          the thrown bomb with a lit fuse
//   WarRoom + EuropeMap  1914 Europe on a table: country overlays light up, country balls pop up with hats, alliance lines grow
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {LIFE, seaDrift, sway} from '../../look/life';
import type {WW1Mats} from './mats';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

/** v2 GRAPHICS: a soft studio environment for reflections (glossy car paint, brass, glass, water, wet stone) - set once per scene.
 *  Only the PBR world materials use it (envMapIntensity per material); the flat 2D characters ignore it. */
let ENV: THREE.Texture | null = null;
export const WorldEnv: React.FC = () => {
  const {gl, scene} = useThree();
  if (!ENV) { const pm = new THREE.PMREMGenerator(gl); ENV = pm.fromScene(new RoomEnvironment(), 0.03).texture; pm.dispose(); }
  if (scene.environment !== ENV) scene.environment = ENV;
  return null;
};

type V3 = [number, number, number];
type M = {m: WW1Mats};
/** v2 GRAPHICS: world-size UVs (1 texture tile = `tile` metres on every face), so stone / cobble textures keep their real size
 *  instead of stretching along 150 m walls (the streaky "planks" of v1) */
const geoCache = new Map<string, THREE.BufferGeometry>();
const boxGeo = (s: V3, tile?: number) => {
  const k = s.join(',') + ':' + (tile ?? 0); let g = geoCache.get(k); if (g) return g;
  g = new THREE.BoxGeometry(...s);
  if (tile) { const uv = g.attributes.uv as THREE.BufferAttribute, dims: [number, number][] = [[s[2], s[1]], [s[2], s[1]], [s[0], s[2]], [s[0], s[2]], [s[0], s[1]], [s[0], s[1]]];
    for (let i = 0; i < uv.count; i++) { const [du, dv] = dims[Math.floor(i / 4)]; uv.setXY(i, uv.getX(i) * du / tile, uv.getY(i) * dv / tile); } }
  geoCache.set(k, g); return g;
};
const planeGeo = (w: number, h: number, tile: number) => {
  const k = 'p' + w + ',' + h + ':' + tile; let g = geoCache.get(k); if (g) return g;
  g = new THREE.PlaneGeometry(w, h); const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile, uv.getY(i) * h / tile);
  geoCache.set(k, g); return g;
};
const Box: React.FC<{mat: THREE.Material; p: V3; s: V3; r?: V3; cast?: boolean; tile?: number}> = ({mat, p, s, r = [0, 0, 0], cast = true, tile}) =>
  tile ? <mesh material={mat} position={p} rotation={r} castShadow={cast} receiveShadow geometry={boxGeo(s, tile)} />
    : <mesh material={mat} position={p} rotation={r} castShadow={cast} receiveShadow><boxGeometry args={s} /></mesh>;
const Ground: React.FC<{mat: THREE.Material; p: V3; w: number; h: number; tile: number}> = ({mat, p, w, h, tile}) =>
  <mesh material={mat} rotation={[-Math.PI / 2, 0, 0]} position={p} receiveShadow geometry={planeGeo(w, h, tile)} />;
const Cyl: React.FC<{mat: THREE.Material; p: V3; rt: number; rb: number; h: number; r?: V3; seg?: number; cast?: boolean}> = ({mat, p, rt, rb, h, r = [0, 0, 0], seg = 16, cast = true}) =>
  <mesh material={mat} position={p} rotation={r} castShadow={cast} receiveShadow><cylinderGeometry args={[rt, rb, h, seg]} /></mesh>;
const Ball: React.FC<{mat: THREE.Material; p: V3; r: number; s?: V3; cast?: boolean}> = ({mat, p, r, s = [1, 1, 1], cast = true}) =>
  <mesh material={mat} position={p} scale={s} castShadow={cast} receiveShadow><sphereGeometry args={[r, 20, 14]} /></mesh>;
const Bar: React.FC<{mat: THREE.Material; a: V3; b: V3; r?: number}> = ({mat, a, b, r = 0.03}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), mid = A.clone().add(B).multiplyScalar(0.5), len = Math.max(1e-3, A.distanceTo(B));
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return <mesh material={mat} position={mid.toArray()} quaternion={q} castShadow><cylinderGeometry args={[r, r, len, 8]} /></mesh>;
};
const sm = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const backOut = (t: number) => { t = Math.min(1, Math.max(0, t)); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

/** facade material with its texture tiled to the building size (one tile = 7 m x 3.6 m), cached */
const facadeCache = new Map<string, THREE.Material>();
const facadeMat = (m: WW1Mats, i: number, w: number, h: number) => {
  const k = i + ':' + w + ':' + h; let x = facadeCache.get(k);
  if (!x) { const b = m.facades[i % m.facades.length] as THREE.MeshToonMaterial; x = b.clone(); const t = (b.map as THREE.Texture).clone(); t.needsUpdate = true; t.repeat.set(w / 7, h / 3.6); (x as any).map = t; if ((x as any).bumpMap) (x as any).bumpMap = t; facadeCache.set(k, x); }
  return x;
};
const House: React.FC<M & {x: number; w: number; h: number; i: number; z?: number; d?: number; ry?: number}> = ({m, x, w, h, i, z = -10, d = 8, ry = 0}) => (
  <group position={[x, 0, z]} rotation={[0, ry, 0]}>
    <Box mat={facadeMat(m, i, w, h)} p={[0, h / 2, 0]} s={[w, h, d]} />
    <Box mat={m.trim} p={[0, h + 0.15, 0]} s={[w + 0.3, 0.3, d + 0.3]} />
    <mesh material={i % 2 ? m.roof : m.roofD} position={[0, h + 0.3 + 1.0, 0]} rotation={[0, Math.PI / 4, 0]} scale={[w / 1.414 + 0.2, 1, d / 1.414 + 0.2]} castShadow><coneGeometry args={[1, 2, 4, 1]} /></mesh>
  </group>);
/** hanging Austro-Hungarian banner (black / yellow), swaying a little */
const Banner: React.FC<M & {p: V3; s?: number}> = ({m, p, s = 1}) => (
  <group position={p}><mesh material={m.flagAH} rotation={[0, 0, Math.PI / 2 + sway(p[0], 0.03, 70)]} scale={[3 * s, 1 * s, 1]}><planeGeometry args={[1, 1]} /></mesh></group>);
const Pennant: React.FC<M & {p: V3}> = ({m, p}) => (<group position={p}>
  <Cyl mat={m.iron} p={[0, 1.6, 0]} rt={0.03} rb={0.04} h={3.2} seg={6} />
  <mesh material={m.flagAH} position={[0.45, 2.9, 0]} rotation={[0, sway(p[0] * 0.7, 0.25, 55), 0]} scale={[0.9, 0.5, 1]}><planeGeometry args={[1, 1]} /></mesh>
</group>);
const Lamp: React.FC<M & {p: V3}> = ({m, p}) => (<group position={p}>
  <Cyl mat={m.iron} p={[0, 1.8, 0]} rt={0.05} rb={0.08} h={3.6} seg={8} /><Box mat={m.lampGlass} p={[0, 3.75, 0]} s={[0.3, 0.4, 0.3]} /><Box mat={m.iron} p={[0, 4.0, 0]} s={[0.42, 0.08, 0.42]} />
</group>);
const Tree: React.FC<M & {p: V3; h?: number}> = ({m, p, h = 5}) => (<group position={p} rotation={[0, 0, sway(p[0] + p[2], 0.02, 90)]}>
  <Cyl mat={m.trunk} p={[0, h * 0.35, 0]} rt={0.14} rb={0.22} h={h * 0.7} seg={7} /><Ball mat={m.tree} p={[0, h * 0.8, 0]} r={h * 0.32} s={[1, 0.85, 1]} />
</group>);

export const SarajevoQuay: React.FC<M> = ({m}) => {
  const houses = useMemo(() => { const out: {x: number; w: number; h: number; i: number}[] = []; let x = -72, i = 0;
    while (x < 72) { const w = [7, 10.5, 7, 8.5][i % 4], h = [10.8, 12.6, 9.4, 14.2][(i * 3) % 4]; if (!(x + w > 23.5 && x < 33.5)) out.push({x: x + w / 2, w, h, i}); x += w + (x + w > 23.5 && x < 33.5 ? 0 : 0.05); if (x > 23.5 && x < 33.5) x = 33.5; i++; }
    return out; }, []);
  seaDrift(m.water as any, LIFE.f, 0.6);
  return (<group>
    <WorldEnv />
    {/* road, pavements, side street */}
    <Ground mat={m.cobble} p={[0, 0, 0]} w={150} h={6} tile={4.2} />
    <Box mat={m.pave} p={[0, 0.06, -4.5]} s={[150, 0.12, 3]} cast={false} tile={2.4} /><Box mat={m.pave} p={[0, 0.06, 3.7]} s={[150, 0.12, 1.4]} cast={false} tile={2.4} />
    <Ground mat={m.cobble} p={[28.5, 0.005, -22]} w={9} h={38} tile={4.2} />
    {/* north side facades + the side street's two rows */}
    {houses.map((b, k) => <House key={k} m={m} x={b.x} w={b.w} h={b.h} i={b.i} />)}
    {[0, 1, 2].map((k) => <House key={'sw' + k} m={m} x={20.5} z={-14 - k * 9} w={8.8} h={11 + k} i={k + 1} ry={Math.PI / 2} d={7} />)}
    {[0, 1, 2].map((k) => <House key={'se' + k} m={m} x={37} z={-14 - k * 9} w={8.8} h={12 - k} i={k + 3} ry={-Math.PI / 2} d={7} />)}
    {/* corner deli (Moritz Schiller's): shop front, awning, sign */}
    <group position={[37.25, 0, -6.02]}>
      <Box mat={m.shopGlass} p={[0, 1.5, 0]} s={[6.5, 2.6, 0.06]} cast={false} />
      <Box mat={m.deli} p={[0, 3.25, 0.06]} s={[6.5, 0.8, 0.08]} cast={false} />
      <mesh material={m.awning} position={[0, 2.85, 0.75]} rotation={[0.42, 0, 0]} castShadow><boxGeometry args={[6.6, 0.06, 1.7]} /></mesh>
    </group>
    {/* banners on the facades, pennants + lamps on the river side */}
    {houses.filter((_, k) => k % 2 === 0).map((b, k) => <Banner key={'b' + k} m={m} p={[b.x, 6.2, -5.95]} />)}
    {Array.from({length: 18}, (_, k) => -68 + k * 8).map((x) => <React.Fragment key={'q' + x}>{x % 16 === 4 ? <Lamp m={m} p={[x, 0.12, 4.0]} /> : <Pennant m={m} p={[x, 0.12, 4.0]} />}</React.Fragment>)}
    {/* river: parapet, quay walls, pebble bed, a hand-breadth of water */}
    <Box mat={m.quay} p={[0, 0.55, 4.55]} s={[150, 0.9, 0.35]} tile={3} />
    <Box mat={m.quayD} p={[0, -1.2, 4.75]} s={[150, 2.6, 0.3]} tile={3} />
    <Ground mat={m.riverbed} p={[0, -2.4, 13.3]} w={150} h={17} tile={6} />
    <mesh material={m.water} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.3, 13.3]} renderOrder={2}><planeGeometry args={[150, 17]} /></mesh>
    <Box mat={m.quayD} p={[0, -1.2, 21.9]} s={[150, 2.6, 0.3]} tile={3} /><Box mat={m.pave} p={[0, 0.06, 25]} s={[150, 0.12, 6]} cast={false} tile={2.4} />
    {/* far bank: low houses, trees, the hills around Sarajevo */}
    {Array.from({length: 14}, (_, k) => -64 + k * 10).map((x, k) => <House key={'fb' + k} m={m} x={x} z={33} w={8} h={7 + (k % 3) * 1.6} i={k} d={6} ry={Math.PI} />)}
    {Array.from({length: 9}, (_, k) => -60 + k * 15).map((x) => <Tree key={'t' + x} m={m} p={[x, 0.1, 27]} />)}
    {[[-60, 120, 42], [0, 140, 55], [60, 125, 46], [-20, 170, 60], [40, 180, 70]].map(([x, z, h], k) => <mesh key={'h' + k} material={k < 3 ? m.hill : m.hillFar} position={[x, h * 0.35 - 2, z]} scale={[1.6, 0.7, 1]} castShadow={false}><sphereGeometry args={[h, 20, 12]} /></mesh>)}
    {/* the Latin Bridge (x ~28.5): stone deck on two piers */}
    <group position={[28.5, 0, 13.3]}>
      <Box mat={m.quay} p={[0, -0.25, 0]} s={[4.2, 0.5, 17.4]} tile={3} />
      {[-4.3, 4.3].map((z) => <Box key={z} mat={m.quayD} p={[0, -1.4, z]} s={[3.2, 2.2, 1.2]} tile={3} />)}
      {[-2.0, 2.0].map((x) => <Box key={x} mat={m.quay} p={[x, 0.35, 0]} s={[0.25, 0.7, 17.4]} tile={3} />)}
    </group>
  </group>);
};

/** the archduke's open car. Local axes: front = +x, driver on the right (+z). wheel = spin angle, plateK 0..1 morphs the plate */
export const OpenCar: React.FC<M & {p: V3; ry?: number; wheel?: number; steer?: number; plateK?: number; flags?: boolean}> = ({m, p, ry = 0, wheel = 0, steer = 0, plateK = 0, flags = true}) => {
  m.plateB2.opacity = plateK;
  const W = (x: number, z: number, front: boolean) => (<group key={x + ':' + z} position={[x, 0.46, z]} rotation={[0, front ? steer * 0.5 : 0, 0]}>
    <group rotation={[0, 0, -wheel]}>
      <mesh material={m.tyre} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.38, 0.08, 8, 22]} /></mesh>
      {Array.from({length: 10}, (_, i) => <Box key={i} mat={m.spoke} p={[0, 0, 0]} s={[0.04, 0.7, 0.04]} r={[0, 0, (i / 10) * Math.PI]} cast={false} />)}
      <Cyl mat={m.brass} p={[0, 0, 0]} rt={0.09} rb={0.09} h={0.14} r={[Math.PI / 2, 0, 0]} />
    </group></group>);
  return (<group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.6, 1.0, 1]}><circleGeometry args={[1, 24]} /><meshBasicMaterial color="#000" transparent opacity={0.28} depthWrite={false} /></mesh>
    {W(1.55, 0.82, true)}{W(1.55, -0.82, true)}{W(-1.5, 0.82, false)}{W(-1.5, -0.82, false)}
    {/* chassis, hood, radiator, body tub */}
    <Box mat={m.carD} p={[0, 0.62, 0]} s={[4.2, 0.22, 1.5]} />
    <Box mat={m.car} p={[1.45, 0.98, 0]} s={[1.3, 0.55, 1.1]} />
    <Box mat={m.brass} p={[2.12, 0.98, 0]} s={[0.08, 0.62, 1.0]} />
    <Box mat={m.car} p={[-0.6, 1.0, 0]} s={[2.6, 0.62, 1.55]} />
    {/* fenders + running boards */}
    {[0.82, -0.82].map((z) => <group key={z}>
      <mesh material={m.carD} position={[1.55, 0.62, z]} rotation={[0, 0, 0]} scale={[0.62, 0.36, 0.22]} castShadow><sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh material={m.carD} position={[-1.5, 0.62, z]} scale={[0.62, 0.36, 0.22]} castShadow><sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <Box mat={m.carD} p={[0, 0.5, z * 1.08]} s={[2.4, 0.05, 0.28]} />
    </group>)}
    {/* seats: front bench + rear bench (red leather), windscreen, steering wheel (driver +z), folded hood behind */}
    <Box mat={m.leather} p={[0.25, 1.18, 0]} s={[0.55, 0.2, 1.4]} /><Box mat={m.leather} p={[0.0, 1.5, 0]} s={[0.14, 0.62, 1.42]} />
    <Box mat={m.leather} p={[-1.15, 1.18, 0]} s={[0.7, 0.2, 1.45]} /><Box mat={m.leather} p={[-1.55, 1.38, 0]} s={[0.14, 0.42, 1.48]} />
    <Box mat={m.glass} p={[0.72, 1.55, 0]} s={[0.03, 0.5, 1.2]} cast={false} /><Box mat={m.brass} p={[0.72, 1.82, 0]} s={[0.05, 0.05, 1.25]} />
    <group position={[0.6, 1.45, 0.4]} rotation={[0, 0, 0.9]}><mesh material={m.iron} rotation={[0, Math.PI / 2, steer * 2.2]} castShadow><torusGeometry args={[0.17, 0.025, 6, 18]} /></mesh></group>
    <mesh material={m.canvasTop} position={[-1.95, 1.1, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.2, 1.45, 0.17]} castShadow><cylinderGeometry args={[1, 1, 1, 12]} /></mesh>
    {/* fender flags */}
    {flags && [0.7, -0.7].map((z) => <group key={'f' + z} position={[2.0, 1.0, z]}><Cyl mat={m.brass} p={[0, 0.3, 0]} rt={0.015} rb={0.015} h={0.6} seg={6} />
      <mesh material={z > 0 ? m.flagAH : m.flagRW} position={[-0.18, 0.5, 0]} rotation={[0, sway(z * 3, 0.3, 40), 0]} scale={[0.36, 0.22, 1]}><planeGeometry args={[1, 1]} /></mesh></group>)}
    {/* licence plate on the back (faces -x) + the morph overlay */}
    <group position={[-1.92, 0.78, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh material={m.plateA}><planeGeometry args={[0.62, 0.2]} /></mesh>
      <mesh material={m.plateB2} position={[0, 0, 0.004]}><planeGeometry args={[0.62, 0.2]} /></mesh>
    </group>
  </group>);
};

/** the bomb: black ball, lit fuse */
export const Bomb: React.FC<M & {p: V3; f: number}> = ({m, p, f}) => (<group position={p}>
  <Ball mat={m.bomb} p={[0, 0, 0]} r={0.13} /><Cyl mat={m.iron} p={[0, 0.16, 0]} rt={0.02} rb={0.02} h={0.08} seg={6} />
  <mesh material={m.spark} position={[0, 0.22, 0]} scale={0.05 + 0.03 * Math.abs(Math.sin(f * 1.7))}><sphereGeometry args={[1, 8, 6]} /></mesh>
</group>);

// ---------------------------------------------------------------- Europe 1914 map
const P = (lon: number, lat: number): [number, number] => [(lon - 15) * 0.2, (lat - 48) * 0.2];   // map plane: 0.2 m per degree
const POLY: Record<string, [number, number][]> = {
  FR: [[-4.8, 48.4], [-1.5, 49.7], [1.6, 50.9], [4.2, 49.9], [6.1, 49.5], [7.6, 47.6], [6.1, 46.2], [7.0, 45.9], [7.5, 43.8], [3.1, 43.1], [-1.8, 43.4], [-1.2, 46.2]],
  UK: [[-5.7, 50.0], [1.4, 51.2], [1.7, 52.7], [0.1, 53.5], [-1.6, 55.6], [-3.0, 58.6], [-5.0, 58.5], [-6.2, 56.5], [-4.8, 54.8], [-3.0, 53.4], [-4.6, 52.8], [-5.3, 51.8], [-3.5, 51.4]],
  IE: [[-10, 51.6], [-6, 52.2], [-6, 54.6], [-8, 55.3], [-10, 54]],
  DE: [[6.0, 51.9], [7.0, 53.6], [8.6, 54.9], [9.9, 54.8], [11, 54.0], [14.2, 53.9], [18, 54.8], [21.3, 55.3], [22.8, 54.4], [19.5, 53.9], [17.5, 52.7], [18.8, 50.2], [16.5, 50.3], [14.8, 50.8], [12.1, 50.3], [13.8, 48.8], [13.0, 47.5], [9.6, 47.5], [7.6, 47.6], [6.1, 49.5]],
  AH: [[12.1, 50.3], [14.8, 50.8], [16.5, 50.3], [18.8, 50.2], [19.5, 50.0], [22.6, 50.4], [24, 50.6], [26.0, 48.5], [26.5, 47.9], [25.5, 46.2], [26.2, 45.4], [22.0, 44.6], [21.4, 44.8], [19.1, 44.9], [19.4, 43.3], [18.5, 42.6], [16.0, 43.5], [13.6, 45.3], [12.4, 46.6], [10.5, 46.6], [9.6, 47.5], [13.0, 47.5], [13.8, 48.8]],
  SRB: [[19.1, 44.9], [21.4, 44.8], [22.6, 44.2], [22.4, 42.3], [23.0, 41.3], [20.8, 40.9], [20.5, 42.2], [19.4, 43.3]],
  RU: [[21.3, 55.3], [21.0, 57.0], [23.5, 57.8], [28, 59.6], [30, 62], [42, 62], [42, 44], [38.5, 44.8], [36.5, 45.4], [34, 44.4], [32.5, 45.4], [30.2, 45.8], [28.2, 45.5], [26.5, 47.9], [26.0, 48.5], [24, 50.6], [22.6, 50.4], [19.5, 50.0], [18.8, 50.2], [17.5, 52.7], [19.5, 53.9], [22.8, 54.4]],
  IT: [[7.0, 45.9], [10.5, 46.6], [12.4, 46.6], [13.6, 45.5], [12.3, 44.4], [13.6, 43.5], [15.0, 41.9], [18.4, 40.2], [17.1, 39.3], [16.6, 38.0], [15.7, 38.3], [15.6, 40.0], [13.0, 41.2], [10.5, 42.9], [8.8, 44.4], [7.5, 43.8]],
  ES: [[-9.3, 43], [-1.8, 43.4], [3.2, 42.4], [0.2, 39.5], [-0.5, 37.6], [-2.1, 36.7], [-5.6, 36], [-7.4, 37.2], [-8.9, 37], [-9.5, 38.8], [-8.8, 41.9]],
  OT: [[26.0, 40.6], [28.0, 41.6], [29.1, 41.2], [31.5, 41.2], [36, 41.7], [41.5, 41.5], [42, 38], [36.2, 36.6], [30.5, 36.3], [27.3, 37], [26.2, 39.4]],
  SC: [[5, 58], [10.5, 59], [11.2, 58.9], [12.5, 56], [14.2, 55.4], [16.4, 56.6], [18.9, 60.1], [17.2, 62], [5, 62]],
  DK: [[8.1, 55.5], [8.6, 57.1], [10.6, 57.7], [10.6, 55], [9.9, 54.8], [8.6, 54.9]],
  BX: [[3.4, 51.3], [4.6, 53.2], [7.0, 53.6], [6.0, 51.9], [6.1, 49.5], [4.2, 49.9], [2.6, 51.0]],
  CH: [[6.1, 46.2], [7.6, 47.6], [9.6, 47.5], [10.5, 46.6], [9, 45.8], [6.8, 46.0]],
  RO: [[22.0, 44.6], [22.6, 44.2], [25.5, 43.7], [28.6, 43.8], [29.6, 45.2], [28.2, 45.5], [26.5, 47.9], [25.5, 46.2], [26.2, 45.4]],
  BG: [[22.4, 42.3], [22.6, 44.2], [25.5, 43.7], [28.6, 43.8], [28.0, 41.9], [26.0, 41.3], [23.0, 41.3]],
  GR: [[19.4, 41.8], [20.8, 40.9], [23.0, 41.3], [26.0, 41.3], [26.0, 40.6], [24, 40.0], [22.9, 39.5], [23.0, 37.0], [21.6, 36.8], [21.0, 38.4], [20.0, 39.6]],
};
export const COUNTRY_COL: Record<string, string> = {AH: '#d9a441', SRB: '#a65a86', RU: '#4f8a5e', DE: '#5e5e6a', FR: '#4a6fb5', UK: '#c0443a', IE: '#c0443a'};
const NEUTRAL = '#d9cfae';
/** capital (ball) positions on the map, plane coordinates */
export const CAPITAL: Record<string, [number, number]> = {AH: P(16.4, 48.2), SRB: P(20.5, 44.0), RU: P(31, 54.5), DE: P(12, 52.0), FR: P(2.35, 47.2), UK: P(-1.5, 52.6)};
const shapeGeo = (pts: [number, number][]) => { const s = new THREE.Shape(); const q = pts.map(([lo, la]) => P(lo, la)); s.moveTo(q[0][0], q[0][1]); q.slice(1).forEach(([x, y]) => s.lineTo(x, y)); s.closePath(); return new THREE.ShapeGeometry(s); };

type BallKind = 'AH' | 'SRB' | 'RU' | 'DE' | 'FR' | 'UK';
/** a country ball: flag skin, two eyes (+ angry brows), national hat; k = pop-in 0..1, yaw = turn toward the camera, angry 0..1 */
const CountryBall: React.FC<M & {kind: BallKind; at: [number, number]; k: number; yaw: number; angry: number; f: number}> = ({m, kind, at, k, yaw, angry, f}) => {
  const skin = {AH: m.ballAH, SRB: m.ballSRB, RU: m.ballRU, DE: m.ballDE, FR: m.ballFR, UK: m.ballUK}[kind];
  const s = backOut(k), r = 0.36, bob = 0.02 * Math.sin(f * 0.12 + at[0]);
  if (k <= 0) return null;
  return (<group position={[at[0], 0.02 + bob, -at[1]]} scale={s} rotation={[0, yaw, 0]}>
    <Ball mat={skin} p={[0, r, 0]} r={r} />
    {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.13, r + 0.06, r * 0.9]}>
      <mesh material={m.eyeW}><circleGeometry args={[0.085, 18]} /></mesh>
      <mesh material={m.eyeK} position={[0, -0.01, 0.002]}><circleGeometry args={[0.035, 12]} /></mesh>
      <Box mat={m.eyeK} p={[0, 0.11, 0.004]} s={[0.17, 0.035, 0.01]} r={[0, 0, -sd * 0.45 * angry]} cast={false} />
    </group>)}
    {kind === 'DE' && <><Ball mat={m.hatK} p={[0, r * 1.85, 0]} r={0.2} s={[1, 0.6, 1]} /><Cyl mat={m.hatBrass} p={[0, r * 1.85 + 0.2, 0]} rt={0.0} rb={0.04} h={0.2} seg={8} /></>}
    {kind === 'RU' && <Cyl mat={m.hatFur} p={[0, r * 1.95, 0]} rt={0.2} rb={0.22} h={0.24} seg={14} />}
    {kind === 'FR' && <><Cyl mat={m.hatR} p={[0, r * 1.95, 0]} rt={0.15} rb={0.18} h={0.22} seg={14} /><Box mat={m.hatK} p={[0, r * 1.85 - 0.08, 0.15]} s={[0.24, 0.03, 0.12]} /></>}
    {kind === 'UK' && <><Cyl mat={m.hatK} p={[0, r * 2.05, 0]} rt={0.15} rb={0.15} h={0.3} seg={14} /><Cyl mat={m.hatK} p={[0, r * 1.86, 0]} rt={0.25} rb={0.25} h={0.03} seg={16} /></>}
    {kind === 'AH' && <><Ball mat={m.hatG} p={[0, r * 1.9, 0]} r={0.22} s={[1.3, 0.45, 0.8]} /><Ball mat={m.hatG} p={[0.05, r * 1.9 + 0.17, -0.05]} r={0.09} s={[0.6, 1.6, 0.6]} /></>}
    {kind === 'SRB' && <Ball mat={m.hatG} p={[0, r * 1.88, 0]} r={0.18} s={[1.2, 0.5, 0.7]} />}
  </group>);
};

/** the map on a table: on = {country: 0..1 colour-in}, balls = {kind: pop 0..1}, links = [from, to, grow 0..1], war = [from, to, 0..1] arrow */
export const EuropeMap: React.FC<M & {f: number; cam: THREE.Vector3; on: Record<string, number>; balls: Partial<Record<BallKind, number>>; angry?: Partial<Record<BallKind, number>>;
  links: [BallKind, BallKind, number][]; war?: [BallKind, BallKind, number][]}> = ({m, f, cam, on, balls, angry = {}, links, war = []}) => {
  const geos = useMemo(() => Object.fromEntries(Object.entries(POLY).map(([k, p]) => [k, shapeGeo(p)])), []);
  const mats = useMemo(() => Object.fromEntries(Object.keys(POLY).map((k) => [k, new THREE.MeshToonMaterial({color: NEUTRAL})])), []);
  for (const k of Object.keys(POLY)) { const c = new THREE.Color(NEUTRAL).lerp(new THREE.Color(COUNTRY_COL[k] ?? NEUTRAL), on[k === 'IE' ? 'UK' : k] ?? 0); (mats[k] as THREE.MeshToonMaterial).color.copy(c); }
  const c3 = (kd: BallKind, y = 0.45): V3 => [CAPITAL[kd][0], y, -CAPITAL[kd][1]];
  return (<group>
    <Box mat={m.mapFrame} p={[0, -0.08, 0]} s={[11.4, 0.14, 6.2]} />
    <mesh material={m.sea} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} receiveShadow><planeGeometry args={[10.9, 5.7]} /></mesh>
    {Object.keys(POLY).map((k) => <mesh key={k} geometry={geos[k]} material={mats[k]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow />)}
    {links.map(([a, b, g], i) => g > 0 && <Bar key={'l' + i} mat={m.line} a={c3(a, 0.5)} b={new THREE.Vector3(...c3(a, 0.5)).lerp(new THREE.Vector3(...c3(b, 0.5)), sm(g)).toArray() as V3} r={0.035} />)}
    {war.map(([a, b, g], i) => { if (g <= 0) return null; const A = new THREE.Vector3(...c3(a, 0.35)), B = new THREE.Vector3(...c3(b, 0.35)), E = A.clone().lerp(B, sm(g) * 0.82);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
      return <group key={'w' + i}><Bar mat={m.fire} a={A.toArray() as V3} b={E.toArray() as V3} r={0.07} /><mesh material={m.fire} position={E.toArray()} quaternion={q}><coneGeometry args={[0.16, 0.32, 10]} /></mesh></group>; })}
    {(Object.keys(balls) as BallKind[]).map((kd) => { const at = CAPITAL[kd], yaw = Math.atan2(cam.x - at[0], cam.z + at[1]);
      return <CountryBall key={kd} m={m} kind={kd} at={at} k={balls[kd] ?? 0} yaw={yaw} angry={angry[kd] ?? 0} f={f} />; })}
    {(Object.keys(balls) as BallKind[]).map((kd) => { const k = balls[kd] ?? 0; if (k <= 0 || k >= 1.6) return null; const at = CAPITAL[kd];
      return <mesh key={'r' + kd} material={m.fire} position={[at[0], 0.03, -at[1]]} rotation={[-Math.PI / 2, 0, 0]} scale={0.4 + k * 0.9}><ringGeometry args={[0.8, 0.92, 32]} /></mesh>; })}
  </group>);
};

/** a dim general-staff room around the map table (walls, window light, hanging lamp) */
export const WarRoom: React.FC<M> = ({m}) => (<group><WorldEnv />
  <Ground mat={m.pave} p={[0, -1.0, 0]} w={30} h={30} tile={2.4} />
  <Box mat={m.facades[2]} p={[0, 3, -7]} s={[30, 8, 0.3]} /><Box mat={m.facades[2]} p={[-9, 3, 0]} s={[0.3, 8, 30]} /><Box mat={m.facades[2]} p={[9, 3, 0]} s={[0.3, 8, 30]} />
  {[-4.5, -1.6, 1.6, 4.5].map((x) => <Box key={x} mat={m.carD} p={[x, -0.55, 0]} s={[0.3, 0.9, 0.3]} />)}
  <Cyl mat={m.iron} p={[0, 4.2, 0]} rt={0.02} rb={0.02} h={3} seg={6} /><mesh material={m.lampGlass} position={[0, 2.6, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.6, 0.4, 16, 1, true]} /></mesh>
</group>);
