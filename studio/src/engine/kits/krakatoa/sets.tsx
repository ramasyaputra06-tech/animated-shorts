// KRAKATOA kit: every set of the Krakatoa short (each one centred on the origin; a story renders one per shot).
//   RodriguesPier  night pier on Rodrigues + the police post porch (report book, oil lamp)
//   ShipDeck       deck of an 1880s steamship (funnel, masts, rigging, wheel, lifeboat, chart table with the log)
//   Krakatoa       the island volcano erupting: ash column, lava, pressure ring on the sea (t = 0..1 eruption)
//   GlobeRoom      a London study: barometer on the wall (needle), globe with the shockwave ring
//   Coast          stilt village on a beach + the tsunami wave (wave = 0 far .. 1 at the shore)
//   NewIsland      open sea with Anak Krakatau pushing out of the water, steam plume, a small sailing boat
//   Newspaper / HoseCart  props (headline page, 1880s hand-drawn hose cart with spray)
// Units: metres. Same style as the other kits: chunky simple solids, flat toon colours, the ink pass draws the outlines.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {LIFE, seaDrift, sway, flicker} from '../../look/life';
import type {KrakMats} from './mats';

type V3 = [number, number, number];
type M = {m: KrakMats};
const Box: React.FC<{mat: THREE.Material; p: V3; s: V3; r?: V3; cast?: boolean}> = ({mat, p, s, r = [0, 0, 0], cast = true}) =>
  <mesh material={mat} position={p} rotation={r} castShadow={cast} receiveShadow><boxGeometry args={s} /></mesh>;
const Cyl: React.FC<{mat: THREE.Material; p: V3; rt: number; rb: number; h: number; r?: V3; seg?: number; cast?: boolean}> = ({mat, p, rt, rb, h, r = [0, 0, 0], seg = 16, cast = true}) =>
  <mesh material={mat} position={p} rotation={r} castShadow={cast} receiveShadow><cylinderGeometry args={[rt, rb, h, seg]} /></mesh>;
const Ball: React.FC<{mat: THREE.Material; p: V3; r: number; s?: V3; cast?: boolean}> = ({mat, p, r, s = [1, 1, 1], cast = true}) =>
  <mesh material={mat} position={p} scale={s} castShadow={cast} receiveShadow><sphereGeometry args={[r, 20, 14]} /></mesh>;
/** thin round bar between two points (rigging, rails, hose) */
const Bar: React.FC<{mat: THREE.Material; a: V3; b: V3; r?: number}> = ({mat, a, b, r = 0.03}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), mid = A.clone().add(B).multiplyScalar(0.5), len = A.distanceTo(B);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return <mesh material={mat} position={mid.toArray()} quaternion={q} castShadow><cylinderGeometry args={[r, r, len, 6]} /></mesh>;
};
export const Sea: React.FC<M & {y?: number; size?: number}> = ({m, y = -0.6, size = 400}) => { seaDrift(m.sea, LIFE.f); return (   // v2: the water moves
  <mesh material={m.sea} rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow><planeGeometry args={[size, size]} /></mesh>); };
export const Palm: React.FC<M & {p: V3; h: number; lean?: number; ry?: number}> = ({m, p, h, lean = 0, ry = 0}) => (<group position={p} rotation={[0, ry, lean + sway(p[0] + p[2], 0.035, 80)]}>   {/* v2: palms sway */}
  <Cyl mat={m.trunk} p={[0, h / 2, 0]} rt={0.12} rb={0.2} h={h} seg={7} />
  {Array.from({length: 8}, (_, i) => <group key={i} position={[0, h, 0]} rotation={[0, (i / 8) * Math.PI * 2, 0]}>
    <mesh material={i % 2 ? m.palm : m.palmD} position={[0.85, -0.25, 0]} rotation={[0, 0, -0.5]} castShadow><boxGeometry args={[1.8, 0.04, 0.4]} /></mesh></group>)}
</group>);
/** open book lying on a surface (page texture = the legible handwritten line) */
const Book: React.FC<{cover: THREE.Material; page: THREE.Material; p: V3; ry?: number}> = ({cover, page, p, ry = 0}) => (<group position={p} rotation={[0, ry, 0]}>
  <Box mat={cover} p={[0, 0.01, 0]} s={[0.62, 0.02, 0.44]} />
  <mesh material={page} position={[0, 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.58, 0.4]} /></mesh>
</group>);
const OilLamp: React.FC<M & {p: V3; on: boolean}> = ({m, p, on}) => (<group position={p}>
  <Cyl mat={m.brass} p={[0, 0.04, 0]} rt={0.07} rb={0.09} h={0.08} />
  <mesh material={on ? m.lampGlow : m.glass} position={[0, 0.17, 0]}><sphereGeometry args={[0.08, 14, 10]} /></mesh>
  <Cyl mat={m.brass} p={[0, 0.27, 0]} rt={0.03} rb={0.05} h={0.06} />
  {on && <pointLight position={[0, 0.3, 0.1]} intensity={5 * flicker(p[0])} distance={6} decay={1.6} color={'#ffc070'} />}
</group>);

// ---------------------------------------------------------------- 1 · Rodrigues: pier + police post
export const RodriguesPier: React.FC<M & {night?: boolean; flash?: number}> = ({m, night = true, flash = 0}) => (<group>
  <Sea m={m} y={-0.7} />
  {/* shore */}
  <Box mat={m.sand} p={[0, -0.4, 9]} s={[40, 0.8, 12]} cast={false} />
  {/* pier: deck + posts + low bollards */}
  <Box mat={m.plank} p={[0, -0.06, -4]} s={[2.4, 0.12, 14]} />
  {Array.from({length: 10}, (_, i) => [-1.15, 1.15].map((x) => <Cyl key={i + '' + x} mat={m.woodD} p={[x, -0.6, 2.5 - i * 1.45]} rt={0.1} rb={0.11} h={1.2} seg={8} />))}
  {[2, -3, -8].map((z) => [-1.0, 1.0].map((x) => <Cyl key={z + '' + x} mat={m.woodD} p={[x, 0.18, z]} rt={0.08} rb={0.1} h={0.36} seg={8} />))}
  <Cyl mat={m.rope} p={[0.7, 0.06, -6]} rt={0.22} rb={0.22} h={0.1} />
  {/* police post (whitewashed, red roof, teal shutters) with a porch facing the sea */}
  <group position={[4.2, 0, 4.4]} rotation={[0, -0.35, 0]}>
    <Box mat={m.whitewash} p={[0, 1.3, 0]} s={[3.6, 2.6, 3.0]} />
    <mesh material={m.roofRed} position={[0, 3.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow><coneGeometry args={[3.0, 1.2, 4]} /></mesh>
    <Box mat={m.woodD} p={[-0.7, 0.95, -1.51]} s={[0.9, 1.9, 0.04]} />
    <Box mat={night ? m.lampGlow : m.glass} p={[0.9, 1.45, -1.51]} s={[0.9, 0.8, 0.03]} cast={false} />
    {[0.38, 1.42].map((x) => <Box key={x} mat={m.shutter} p={[x, 1.45, -1.53]} s={[0.16, 0.9, 0.04]} />)}
    {/* porch: deck, posts, roof */}
    <Box mat={m.plank} p={[0, 0.06, -2.4]} s={[3.6, 0.12, 1.8]} />
    {[-1.7, 1.7].map((x) => <Cyl key={x} mat={m.wood} p={[x, 1.2, -3.2]} rt={0.07} rb={0.07} h={2.3} seg={8} />)}
    <Box mat={m.roofRed} p={[0, 2.4, -2.5]} s={[3.9, 0.1, 2.0]} r={[0.12, 0, 0]} cast={false} />   {/* v3: no shadow - it put the chief's face in the dark */}
    {/* table, chair, report book, oil lamp */}
    <Box mat={m.wood} p={[0.4, 0.78, -2.5]} s={[1.1, 0.06, 0.7]} />
    {[[-0.1, -2.2], [0.9, -2.2], [-0.1, -2.8], [0.9, -2.8]].map(([x, z], i) => <Box key={i} mat={m.woodD} p={[x, 0.42, z]} s={[0.06, 0.72, 0.06]} />)}
    <Book cover={m.cover} page={m.reportPage} p={[0.3, 0.81, -2.5]} ry={Math.PI + 0.2} />
    <OilLamp m={m} p={[0.8, 0.81, -2.65]} on={night} />
  </group>
  <Palm m={m} p={[-5, 0, 6]} h={5.5} lean={0.1} /><Palm m={m} p={[-7.5, 0, 9]} h={6.5} lean={-0.08} /><Palm m={m} p={[8.5, 0, 7]} h={5.8} lean={-0.12} />
  {/* far horizon flash ("cannon fire" = the eruption, 4,800 km away): a soft glow on the sea line */}
  {flash > 0.01 && <mesh position={[-20, 1.5, -160]} material={m.lampGlow} scale={[14 * flash, 2.5 * flash, 1]}><circleGeometry args={[1, 24]} /></mesh>}
</group>);

// ---------------------------------------------------------------- 2 · Norham Castle: steamship deck
export const ShipDeck: React.FC<M> = ({m}) => {
  const rails: React.ReactNode[] = [];
  for (const x of [-3, 3]) for (let z = -8; z <= 8; z += 1.6) rails.push(<Cyl key={x + ':' + z} mat={m.white} p={[x, 0.5, z]} rt={0.04} rb={0.04} h={1.0} seg={6} />);
  return (<group>
    <Sea m={m} y={-3.2} />
    {/* hull + deck */}
    <Box mat={m.hull} p={[0, -1.7, 0]} s={[6.4, 3.2, 18]} />
    <mesh material={m.hull} position={[0, -1.7, -9]} rotation={[0, Math.PI / 4, 0]} castShadow><boxGeometry args={[4.5, 3.2, 4.5]} /></mesh>   {/* bow */}
    <Box mat={m.deck} p={[0, 0, 0]} s={[6.2, 0.12, 19]} />
    <Box mat={m.white} p={[-3.1, 0.25, 0]} s={[0.12, 0.5, 18]} /><Box mat={m.white} p={[3.1, 0.25, 0]} s={[0.12, 0.5, 18]} />   {/* bulwarks */}
    {rails}
    <Box mat={m.wood} p={[-3, 1.0, 0]} s={[0.1, 0.08, 18]} /><Box mat={m.wood} p={[3, 1.0, 0]} s={[0.1, 0.08, 18]} />
    {/* funnel */}
    <Cyl mat={m.funnel} p={[0, 2.2, 1.5]} rt={0.75} rb={0.8} h={4.4} seg={20} />
    <Cyl mat={m.funnelBand} p={[0, 3.6, 1.5]} rt={0.77} rb={0.77} h={0.5} seg={20} />
    {/* masts, yards, furled sails, rigging */}
    {[-5, 6].map((z) => <group key={z}>
      <Cyl mat={m.wood} p={[0, 4.5, z]} rt={0.1} rb={0.16} h={9} seg={10} />
      <Cyl mat={m.wood} p={[0, 6.5, z]} rt={0.06} rb={0.06} h={4.4} r={[0, 0, Math.PI / 2]} seg={8} />
      <Cyl mat={m.sail} p={[0, 6.32, z]} rt={0.16} rb={0.16} h={4.0} r={[0, 0, Math.PI / 2]} seg={10} />
      {[-2.9, 2.9].map((x) => <Bar key={x} mat={m.rope} a={[0, 8.8, z]} b={[x, 1.0, z + 1.2]} r={0.018} />)}
      {[-2.9, 2.9].map((x) => <Bar key={'b' + x} mat={m.rope} a={[0, 8.8, z]} b={[x, 1.0, z - 1.2]} r={0.018} />)}
    </group>)}
    {/* deckhouse with door + windows */}
    <group position={[0, 0, 4.0]}>
      <Box mat={m.white} p={[0, 1.15, 0]} s={[3.2, 2.2, 2.4]} />
      <Box mat={m.woodD} p={[0, 2.32, 0]} s={[3.4, 0.14, 2.6]} />
      <Box mat={m.woodD} p={[0, 0.95, -1.21]} s={[0.8, 1.7, 0.04]} />
      {[-1.0, 1.0].map((x) => <Box key={x} mat={m.glass} p={[x, 1.45, -1.21]} s={[0.55, 0.45, 0.03]} cast={false} />)}
    </group>
    {/* ship's wheel + chart table with the log */}
    <group position={[0.8, 0, 6.8]}>
      <Box mat={m.wood} p={[0, 0.55, 0]} s={[0.25, 1.1, 0.25]} />
      <mesh material={m.wood} position={[0, 1.2, -0.16]} castShadow><torusGeometry args={[0.42, 0.04, 8, 24]} /></mesh>
      {Array.from({length: 8}, (_, i) => <Box key={i} mat={m.wood} p={[0, 1.2, -0.16]} s={[0.98, 0.04, 0.04]} r={[0, 0, (i / 8) * Math.PI]} />)}
    </group>
    <group position={[-1.6, 0, 7.7]}>   {/* chart table aft of the captain: shot from the stern, nothing in between */}
      <Box mat={m.woodD} p={[0, 0.8, 0]} s={[1.0, 0.06, 0.7]} />
      <Box mat={m.woodD} p={[0, 0.4, 0]} s={[0.2, 0.8, 0.2]} />
      <Book cover={m.cover} page={m.logPage} p={[0, 0.83, 0]} ry={-0.15} />
    </group>
    {/* lifeboat on davits, rope coils, crates, barrels */}
    <group position={[2.35, 1.6, -1.5]}>
      <mesh material={m.white} scale={[0.6, 0.45, 2.6]} castShadow><sphereGeometry args={[1, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
      <Box mat={m.wood} p={[0, 0.01, 0]} s={[1.1, 0.06, 4.6]} />
      {[-1.6, 1.6].map((z) => <Bar key={z} mat={m.iron} a={[0.7, -1.6, z]} b={[0.1, 0.6, z]} r={0.05} />)}
    </group>
    {[[-2.2, -3.0], [1.8, 2.8]].map(([x, z], i) => <mesh key={i} material={m.rope} position={[x, 0.12, z]} rotation={[-Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.3, 0.09, 8, 20]} /></mesh>)}
    <Box mat={m.wood} p={[-2.2, 0.4, -6.5]} s={[0.8, 0.7, 0.8]} /><Box mat={m.plankD} p={[-2.0, 1.05, -6.4]} s={[0.6, 0.6, 0.6]} r={[0, 0.4, 0]} />
    {[[2.3, -6.2], [2.3, -7.0]].map(([x, z], i) => <Cyl key={i} mat={m.wood} p={[x, 0.45, z]} rt={0.3} rb={0.3} h={0.8} />)}
  </group>);
};

// ---------------------------------------------------------------- 3 · Krakatoa erupting
export const Krakatoa: React.FC<M & {t?: number; ring?: number}> = ({m, t = 1, ring = 0}) => {
  const puffs = useMemo(() => { const out: [V3, number, number][] = []; let s = 5;
    const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 34; i++) { const k = i / 33, y = 7 + k * 46, spread = 3 + k * 10 + (k > 0.75 ? (k - 0.75) * 50 : 0);   // column that mushrooms at the top
      out.push([[(r() - 0.5) * spread, y, (r() - 0.5) * spread], 3 + k * 7 + r() * 2.5, r()]); }
    return out; }, []);
  return (<group>
    <Sea m={m} y={0} size={800} />
    <Cyl mat={m.rock} p={[0, 3.2, 0]} rt={2.8} rb={17} h={7} seg={14} />          {/* main cone */}
    <Cyl mat={m.rockL} p={[-11, 1.8, 6]} rt={1.5} rb={8} h={4} seg={12} />         {/* side peak */}
    <mesh material={m.sand} position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><ringGeometry args={[15, 20, 40]} /></mesh>   {/* beach rim */}
    <Cyl mat={m.lava} p={[0, 6.75, 0]} rt={2.3} rb={2.5} h={0.2} seg={14} cast={false} />
    {/* lava streams down the flanks */}
    {[0.4, 2.1, 3.9, 5.3].map((a, i) => <mesh key={i} material={m.lava} position={[Math.sin(a) * 7, 3.6, Math.cos(a) * 7]} rotation={[0.0, a, -0.0]}>
      <boxGeometry args={[0.5 * t, 0.12, 9]} /></mesh>)}
    {/* ash column (scaled by t) */}
    <group scale={[1, Math.max(0.02, t), 1]}>
      {puffs.map(([p, r, c], i) => <Ball key={i} mat={c < 0.33 ? m.ashD : c < 0.7 ? m.ash : m.ashL} p={p} r={r} cast={false} />)}
    </group>
    {/* atmospheric pressure ring racing over the sea */}
    {ring > 0 && <mesh material={m.ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.3, 0]} scale={18 + ring * 140}><ringGeometry args={[1, 1.06, 96]} /></mesh>}
  </group>);
};

// ---------------------------------------------------------------- 4 · London study: barometer + globe
export const GlobeRoom: React.FC<M & {needle?: number; ring?: number}> = ({m, needle = 0, ring = 0}) => (<group>
  <Box mat={m.floorWood} p={[0, -0.05, 0]} s={[9, 0.1, 8]} cast={false} />
  <Box mat={m.wallpaper} p={[0, 1.8, -3.05]} s={[9, 3.6, 0.1]} />
  <Box mat={m.wallpaper} p={[-4.5, 1.8, 0]} s={[0.1, 3.6, 8]} />
  {/* window with a grey London sky behind */}
  <Box mat={m.ashL} p={[2.4, 2.0, -3.6]} s={[2.4, 2.2, 0.1]} cast={false} />
  <Box mat={m.glass} p={[2.4, 2.0, -3.0]} s={[1.6, 1.6, 0.02]} cast={false} />
  {[[2.4, 2.84, 1.8, 0.1], [2.4, 1.16, 1.8, 0.1], [1.55, 2.0, 0.1, 1.78], [3.25, 2.0, 0.1, 1.78], [2.4, 2.0, 0.06, 1.7]].map(([x, y, w, h], i) => <Box key={i} mat={m.white} p={[x, y, -2.98]} s={[w, h, 0.08]} />)}
  {/* desk + lamp + papers */}
  <Box mat={m.desk} p={[1.2, 0.78, -2.0]} s={[2.0, 0.08, 0.9]} />
  <Box mat={m.desk} p={[0.4, 0.38, -2.0]} s={[0.4, 0.74, 0.8]} /><Box mat={m.desk} p={[2.0, 0.38, -2.0]} s={[0.4, 0.74, 0.8]} />
  <Book cover={m.green} page={m.reportPage} p={[1.0, 0.83, -2.0]} ry={0.3} />
  <OilLamp m={m} p={[1.9, 0.82, -2.15]} on={false} />
  {/* barometer (banjo style) on the wall: needle -1..1 = STORMY..FAIR */}
  <group position={[-1.3, 1.9, -2.98]}>
    <Box mat={m.wood} p={[0, -0.55, 0.03]} s={[0.22, 0.9, 0.06]} />
    <mesh material={m.wood} position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.42, 0.42, 0.06, 32]} /></mesh>
    <mesh material={m.brass} position={[0, 0, 0.065]}><torusGeometry args={[0.37, 0.03, 8, 32]} /></mesh>
    <mesh material={m.barometer} position={[0, 0, 0.062]}><circleGeometry args={[0.36, 40]} /></mesh>
    <group position={[0, 0, 0.075]} rotation={[0, 0, -needle * 2.0]}><Box mat={m.needle} p={[0, 0.15, 0]} s={[0.02, 0.32, 0.01]} cast={false} /></group>
    <mesh material={m.brass} position={[0, 0, 0.08]}><circleGeometry args={[0.03, 16]} /></mesh>
  </group>
  {/* globe on a stand + brass meridian + the shockwave ring around it */}
  <group position={[-2.6, 0, -0.9]}>
    <Cyl mat={m.wood} p={[0, 0.35, 0]} rt={0.06} rb={0.25} h={0.7} />
    <Cyl mat={m.wood} p={[0, 0.03, 0]} rt={0.32} rb={0.34} h={0.06} />
    <group position={[0, 1.15, 0]} rotation={[0, 0, 0.41]}>
      <Ball mat={m.globe} p={[0, 0, 0]} r={0.42} />
      <mesh material={m.brass} rotation={[0, 0, 0]}><torusGeometry args={[0.47, 0.02, 8, 40]} /></mesh>
      {ring > 0 && <mesh material={m.ring} rotation={[Math.PI / 2 + 0.3, 0.4, 0]} scale={0.44 + ring * 0.06}><torusGeometry args={[1, 0.02, 6, 48]} /></mesh>}
    </group>
  </group>
  {/* bookshelf */}
  <group position={[-4.3, 0, 1.6]}>
    <Box mat={m.desk} p={[0, 1.2, 0]} s={[0.4, 2.4, 1.6]} />
    {[0.5, 1.1, 1.7].map((y) => Array.from({length: 7}, (_, i) => <Box key={y + ':' + i} mat={i % 3 ? m.cover : m.green} p={[0.12, y + 0.18, -0.6 + i * 0.2]} s={[0.25, 0.36, 0.16]} />))}
  </group>
</group>);

// ---------------------------------------------------------------- 5 · Coast + tsunami
const waveGeo = (() => { const s = new THREE.Shape();
  s.moveTo(-16, 0); s.lineTo(-11, 8); s.quadraticCurveTo(-5, 15.5, 2, 13.5); s.quadraticCurveTo(4.5, 12, 3, 9.6);
  s.quadraticCurveTo(0.5, 10.6, -0.8, 7.5); s.quadraticCurveTo(1.5, 2.5, 7, 0); s.lineTo(-16, 0);
  const g = new THREE.ExtrudeGeometry(s, {depth: 90, bevelEnabled: false}); g.translate(0, 0, -45);
  // painted gradient: deep blue at the foot, light teal under the crest (used with the unlit waveFace material)
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3), a = new THREE.Color('#0f3557'), b = new THREE.Color('#3f9cc8'), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { c.copy(a).lerp(b, Math.min(1, Math.max(0, pos.getY(i) / 13)) ** 1.3); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; })();
const foamGeo = (() => { const s = new THREE.Shape();
  s.moveTo(-8, 12.4); s.quadraticCurveTo(-3, 16.2, 2.2, 14.0); s.quadraticCurveTo(5.2, 12.2, 3.4, 9.0); s.lineTo(1.8, 9.4); s.quadraticCurveTo(2.6, 11.4, 0.4, 12.2); s.quadraticCurveTo(-3.4, 13.2, -8, 12.4);   // white lip, seen from the front too
  const g = new THREE.ExtrudeGeometry(s, {depth: 90.4, bevelEnabled: false}); g.translate(0, 0, -45.2); return g; })();
const Hut: React.FC<M & {p: V3; ry?: number}> = ({m, p, ry = 0}) => (<group position={p} rotation={[0, ry, 0]}>
  {[[-1, -0.9], [1, -0.9], [-1, 0.9], [1, 0.9]].map(([x, z], i) => <Cyl key={i} mat={m.woodD} p={[x, 0.5, z]} rt={0.07} rb={0.08} h={1.0} seg={6} />)}
  <Box mat={m.plankD} p={[0, 1.05, 0]} s={[2.3, 0.1, 2.1]} />
  <Box mat={m.thatch} p={[0, 1.75, 0]} s={[2.0, 1.3, 1.8]} />
  <mesh material={m.thatch} position={[0, 2.95, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[1.9, 1.3, 4]} /></mesh>
  <Box mat={m.woodD} p={[0, 1.55, 0.91]} s={[0.6, 0.9, 0.04]} />
</group>);
export const Coast: React.FC<M & {wave?: number}> = ({m, wave = 0}) => (<group>
  <Sea m={m} y={-0.35} />
  <mesh material={m.sand} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 22]} receiveShadow><planeGeometry args={[160, 56]} /></mesh>
  <mesh material={m.foam} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, -6.1]}><planeGeometry args={[120, 0.5]} /></mesh>
  <Hut m={m} p={[-4.5, 0, 2]} ry={0.2} /><Hut m={m} p={[-0.5, 0, 4]} ry={-0.1} /><Hut m={m} p={[3.8, 0, 2.6]} ry={0.3} /><Hut m={m} p={[7.5, 0, 5]} ry={-0.2} />
  {[[-8, 6], [-2.5, 9], [1.5, 1], [5.5, 9], [10, 3]].map(([x, z], i) => <Palm key={i} m={m} p={[x, 0, z]} h={5 + (i % 3) * 0.8} lean={(i % 2 ? 1 : -1) * 0.12} />)}
  {Array.from({length: 4}, (_, i) => <Box key={i} mat={m.wood} p={[-6 + i * 4.2, 0.12, -3.6 - (i % 2)]} s={[0.6, 0.25, 2.6]} r={[0, 0.3 * (i - 1.5), 0]} />)}   {/* beached canoes */}
  {wave > 0 && <group position={[0, -0.4, -70 + wave * 58]} rotation={[0, -Math.PI / 2, 0]}>
    <mesh geometry={waveGeo} material={m.waveFace} castShadow />
    <mesh geometry={foamGeo} material={m.waveFoam} castShadow />
    {/* (foam streaks removed: at a distance they merged into one pale wall) */}
  </group>}
</group>);

// ---------------------------------------------------------------- 6 · Anak Krakatau rising from the sea
export const NewIsland: React.FC<M & {t?: number}> = ({m, t = 1}) => (<group>
  <Sea m={m} y={-0.3} size={800} />   {/* v2: below the dock top (y 0): at y 0 they z-fought and the dock flickered */}
  <group position={[0, -2.2 + 2.6 * t, -26]}>
    <Ball mat={m.rock} p={[0, 0, 0]} r={7} s={[1, 0.42, 1]} />
    <Ball mat={m.rockL} p={[2.5, 1.2, 1]} r={2.4} s={[1, 0.6, 1]} />
    <Cyl mat={m.lava} p={[0, 2.95, 0]} rt={0.9} rb={1.0} h={0.15} seg={12} cast={false} />
  </group>
  {/* steam + ash plume */}
  {Array.from({length: 14}, (_, i) => { const k = i / 13; return <Ball key={i} mat={i % 4 === 0 ? m.ashL : m.white} p={[Math.sin(i * 1.7) * (0.6 + k * 4), 3 + k * 26 * t, -26 + Math.cos(i * 1.3) * (0.5 + k * 3)]} r={1.4 + k * 4.5} cast={false} />; })}
  {/* a little boat for scale */}
  <group position={[-9, 0.15, -8]} rotation={[0, 0.6, 0]}>
    <mesh material={m.wood} scale={[0.6, 0.35, 2]} castShadow><sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
    <Cyl mat={m.wood} p={[0, 1.4, 0.2]} rt={0.04} rb={0.05} h={2.8} seg={6} />
    <mesh material={m.sail} position={[0.02, 1.6, 0.9]} rotation={[0, Math.PI / 2, 0]} castShadow><planeGeometry args={[1.3, 2.0]} /></mesh>
  </group>
</group>);

// ---------------------------------------------------------------- props
/** newspaper page held up toward the camera (place it at the reader's hands) */
export const Newspaper: React.FC<M & {p: V3; ry?: number; s?: number}> = ({m, p, ry = 0, s = 1}) => (<group position={p} rotation={[0, ry, 0]} scale={s}>
  <mesh material={m.newspaper} rotation={[-0.12, 0, 0]} castShadow><planeGeometry args={[0.46, 0.65]} /></mesh>
</group>);
/** 1880s hand-drawn hose cart; nozzle aims up at the sky, spray = 0..1 */
export const HoseCart: React.FC<M & {p: V3; ry?: number; spray?: number}> = ({m, p, ry = 0, spray = 0}) => {
  const hose = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.75, 0), new THREE.Vector3(-0.4, 0.15, 0.6), new THREE.Vector3(-1.1, 0.05, 0.9), new THREE.Vector3(-1.5, 0.6, 1.0), new THREE.Vector3(-1.6, 1.0, 0.95)]), 40, 0.04, 8), []);
  return (<group position={p} rotation={[0, ry, 0]}>
    {[-0.55, 0.55].map((z) => <group key={z} position={[0, 0.62, z]}>
      <mesh material={m.cloth} castShadow><torusGeometry args={[0.58, 0.04, 8, 28]} /></mesh>
      {Array.from({length: 6}, (_, i) => <Box key={i} mat={m.cloth} p={[0, 0, 0]} s={[1.12, 0.035, 0.035]} r={[0, 0, (i / 6) * Math.PI]} />)}
    </group>)}
    <Cyl mat={m.iron} p={[0, 0.62, 0]} rt={0.04} rb={0.04} h={1.2} r={[Math.PI / 2, 0, 0]} />
    <Cyl mat={m.cloth} p={[0, 0.75, 0]} rt={0.32} rb={0.32} h={0.9} r={[Math.PI / 2, 0, 0]} />
    <Cyl mat={m.brass} p={[0, 0.75, 0]} rt={0.34} rb={0.34} h={0.06} r={[Math.PI / 2, 0, 0]} />
    <Bar mat={m.wood} a={[0, 0.7, 0]} b={[1.4, 0.95, 0]} r={0.04} /><Bar mat={m.wood} a={[1.4, 0.95, -0.35]} b={[1.4, 0.95, 0.35]} r={0.04} />
    <mesh geometry={hose} material={m.ashD} castShadow />
    <Cyl mat={m.brass} p={[-1.6, 1.12, 0.95]} rt={0.02} rb={0.05} h={0.3} />
    {spray > 0 && <mesh material={m.ring} position={[-1.6, 1.27 + 1.6 * spray, 0.95]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.35 * spray, 3.2 * spray, 12, 1, true]} /></mesh>}
  </group>);
};
