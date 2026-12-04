// GIZA kit (piramida video): sand terrain, stepped / cased pyramids (partly built + ramp), Giza trio, limestone blocks, sledge,
// mud-brick houses + barracks, workers' tombs (mini pyramid, dome), bakery oven with smoke, bread moulds, beer jars, cattle, goats,
// UFO with tractor beam, film camera + clapper, skeleton (lab), Nile cargo boat, papyrus sheet, red gang graffiti, force gauge, tent.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, Cyl, Ball, CanvasPlane, INK } from "./toon";
import { V3, lerp, clamp } from "./kit";
import { Glow } from "./props";
import { Extrude } from "./extra";

/* ---------------- terrain ---------------- */
export type HFn = (x: number, z: number) => number;
// gentle desert swells; flat work area around the origin
export const gizaH: HFn = (x, z) => {
  const sw = 0.9 * Math.sin(x * 0.045 + 0.7) * Math.sin(z * 0.05 + 1.3) + 0.6 * Math.sin(x * 0.021 - z * 0.033) + 2.2 * Math.exp(-(((x + 70) / 30) ** 2 + ((z + 60) / 22) ** 2));
  const flat = Math.exp(-((x / 26) ** 2 + (z / 22) ** 2)); return sw * (1 - flat) - 0.02;
};
export const SandGround: React.FC<{ H?: HFn; area?: [number, number, number, number]; res?: number; tone?: [string, string, string] }> = ({ H = gizaH, area = [-200, 200, -260, 60], res = 140, tone = ["#e7c58a", "#d8ad6a", "#c99a5a"] }) => {
  const geo = useMemo(() => { const [x0, x1, z0, z1] = area, g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, res, res); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const pa = g.attributes.position as THREE.BufferAttribute, col: number[] = [], A = new THREE.Color(tone[0]), B = new THREE.Color(tone[1]), C = new THREE.Color(tone[2]);
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i), y = H(x, z) + Math.sin(x * 1.3 + z * 0.4) * 0.04; pa.setY(i, y);
      const n = 0.5 + 0.5 * Math.sin(x * 0.31 + Math.sin(z * 0.23) * 2) * Math.cos(z * 0.27 - x * 0.05); const c = A.clone().lerp(B, n).lerp(C, clamp(y / 3) * 0.6); col.push(c.r, c.g, c.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; }, [area[0], area[1], area[2], area[3], res]);
  return <mesh geometry={geo} receiveShadow><meshLambertMaterial vertexColors /></mesh>;
};
const prng = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
// scattered desert stones + scrub (instanced, cheap)
export const DesertRocks: React.FC<{ n?: number; area: [number, number, number, number]; H?: HFn; seed?: number; avoid?: (x: number, z: number) => boolean; s?: number }> = ({ n = 120, area, H = gizaH, seed = 3, avoid, s = 1 }) => {
  const { rock, scrub } = useMemo(() => { const r = prng(seed), rock: number[][] = [], scrub: number[][] = [];
    for (let i = 0; i < n * 4 && rock.length + scrub.length < n; i++) { const x = lerp(area[0], area[1], r()), z = lerp(area[2], area[3], r()); if (avoid && avoid(x, z)) continue; (r() < 0.62 ? rock : scrub).push([x, H(x, z), z, (0.3 + r() * 0.9) * s, r() * 6]); }
    return { rock, scrub }; }, [n, seed, area[0], area[1], area[2], area[3]]);
  const refR = React.useRef<THREE.InstancedMesh>(null), refS = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    rock.forEach((v, i) => { e.set(v[4], v[4] * 2, 0); q.setFromEuler(e); m.compose(new THREE.Vector3(v[0], v[1] + v[3] * 0.25, v[2]), q, new THREE.Vector3(v[3] * 1.4, v[3] * 0.8, v[3])); refR.current!.setMatrixAt(i, m); }); if (refR.current) refR.current.instanceMatrix.needsUpdate = true;
    scrub.forEach((v, i) => { m.compose(new THREE.Vector3(v[0], v[1] + v[3] * 0.3, v[2]), q.identity(), new THREE.Vector3(v[3], v[3] * 0.7, v[3])); refS.current!.setMatrixAt(i, m); }); if (refS.current) refS.current.instanceMatrix.needsUpdate = true; }, [rock, scrub]);
  return (<>
    {rock.length ? <instancedMesh ref={refR} args={[undefined as any, undefined as any, rock.length]} castShadow receiveShadow><dodecahedronGeometry args={[0.6, 0]} /><meshLambertMaterial color="#b58a5a" flatShading name="flora-rock" /></instancedMesh> : null}
    {scrub.length ? <instancedMesh ref={refS} args={[undefined as any, undefined as any, scrub.length]} castShadow><icosahedronGeometry args={[0.5, 0]} /><meshLambertMaterial color="#8a8a4a" flatShading name="flora-bush" /></instancedMesh> : null}
  </>);
};

/* ---------------- pyramids ---------------- */
const stoneTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  g.fillStyle = "#d9b98a"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(90,60,30,.45)"; g.lineWidth = 2;
  for (let r = 0; r < 8; r++) { g.beginPath(); g.moveTo(0, r * 32); g.lineTo(256, r * 32); g.stroke(); for (let k = 0; k < 6; k++) { const x = ((k * 47 + r * 23) % 256); g.beginPath(); g.moveTo(x, r * 32); g.lineTo(x, r * 32 + 32); g.stroke(); } }
  g.fillStyle = "rgba(255,255,255,.08)"; for (let i = 0; i < 90; i++) g.fillRect((i * 71) % 256, (i * 37) % 256, 10, 3);
  t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
// stepped core: n courses (boxes); built 0..1 = completed fraction of courses; casing 0..1 = smooth white limestone shell (whole pyramid)
export const Pyramid: React.FC<{ p: V3; base?: number; h?: number; n?: number; built?: number; casing?: number; color?: string; rotY?: number }> = ({ p, base = 40, h = 26, n = 18, built = 1, casing = 0, color = "#d9b98a", rotY = 0 }) => {
  const tex = stoneTex(); const k = Math.max(1, Math.round(n * built));
  const mat = useMemo(() => { const m = new THREE.MeshLambertMaterial({ color, map: tex }); return m; }, [color]);
  return (<group position={p} rotation={[0, rotY, 0]}>
    {casing < 0.99 ? Array.from({ length: k }, (_, i) => { const w = base * (1 - i / n), hh = h / n; tex.repeat.set(w / 6, 1); return <mesh key={i} position={[0, hh * (i + 0.5), 0]} castShadow receiveShadow material={mat}><boxGeometry args={[w, hh, w]} /></mesh>; }) : null}
    {casing > 0.01 ? <mesh position={[0, h / 2, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow><coneGeometry args={[base / Math.SQRT2 * 1.01, h * 1.005, 4, 1]} /><meshLambertMaterial color="#f3ecdc" transparent={casing < 0.99} opacity={casing} /></mesh> : null}
  </group>);
};
// earth/mud-brick ramp leaning on a pyramid face (+z side), from ground at distance L up to height hTop
export const Ramp: React.FC<{ p: V3; L: number; hTop: number; w?: number; rotY?: number }> = ({ p, L, hTop, w = 6, rotY = 0 }) => {
  const ang = Math.atan2(hTop, L), len = Math.hypot(L, hTop);
  return <group position={p} rotation={[0, rotY, 0]}><group position={[0, hTop / 2, L / 2]} rotation={[ang, 0, 0]}><Box p={[0, -0.4, 0]} s={[w, 0.8, len]} color="#b8875a" line={2} /></group>
    <Extrude pts={[[0, 0], [L, 0], [0, hTop]]} depth={w * 0.9} color="#a87a4e" rot={[0, -Math.PI / 2, 0]} p={[-w * 0.45, 0, 0]} line={1} /></group>;
};
// Khufu (big), Khafre, Menkaure + queens; casing: Khafre keeps a white cap like today
export const GizaTrio: React.FC<{ p: V3; s?: number; casing?: number; built?: number }> = ({ p, s = 1, casing = 0, built = 1 }) => (
  <group position={p} scale={s}>
    <Pyramid p={[0, 0, 0]} base={46} h={30} n={22} casing={casing} built={built} />
    <Pyramid p={[-52, 0, -40]} base={43} h={29} n={22} casing={casing} />
    <Pyramid p={[-92, 0, -78]} base={22} h={14} n={14} casing={casing} color="#d2a878" />
    {[-30, -36, -42].map((x, i) => <Pyramid key={i} p={[x * 0.25 + 30, 0, 18 + i * 9]} base={6} h={4} n={6} color="#cfa676" />)}
  </group>
);
export const Block: React.FC<{ p: V3; s?: V3; rot?: V3; color?: string }> = ({ p, s = [1.6, 1.0, 1.0], rot = [0, 0, 0], color = "#e2c79a" }) => <Box p={p} s={s} rot={rot} color={color} line={2} />;
// wooden sledge (runners along x) with a block; +x = front where ropes go
export const Sledge: React.FC<{ p: V3; rotY?: number; block?: V3; color?: string; ropes?: number; ropeL?: number }> = ({ p, rotY = 0, block = [2.2, 1.3, 1.3], color = "#e8cfa2", ropes = 2, ropeL = 5 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    {[-0.55, 0.55].map((z) => <group key={z}><Box p={[0, 0.12, z]} s={[3.0, 0.24, 0.22]} color="#8a5a30" line={2} /><Box p={[1.55, 0.3, z]} s={[0.4, 0.2, 0.22]} rot={[0, 0, 0.6]} color="#8a5a30" line={2} /></group>)}
    {[-1, 0, 1].map((x) => <Box key={x} p={[x, 0.3, 0]} s={[0.18, 0.14, 1.5]} color="#7a4e28" line={1} />)}
    <Box p={[0, 0.37 + block[1] / 2, 0]} s={block} color={color} line={2} />
    {Array.from({ length: ropes }, (_, i) => { const z = (i - (ropes - 1) / 2) * 0.6; return <Cyl key={i} p={[1.6 + ropeL / 2, 0.45, z]} rt={0.04} h={ropeL} rot={[0, 0, Math.PI / 2]} color="#c9a878" line={1} />; })}
  </group>
);

/* ---------------- buildings ---------------- */
const mudTex = (() => { const cache = new Map<string, THREE.CanvasTexture>(); return (a: string) => { const hit = cache.get(a); if (hit) return hit; const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
  g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.strokeStyle = "rgba(60,35,15,.28)"; g.lineWidth = 1.5; for (let r = 0; r < 10; r++) { g.beginPath(); g.moveTo(0, r * 13); g.lineTo(128, r * 13); g.stroke(); for (let k = 0; k < 4; k++) { const x = (k * 32 + (r % 2) * 16); g.beginPath(); g.moveTo(x, r * 13); g.lineTo(x, r * 13 + 13); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; cache.set(a, t); return t; }; })();
export const MudBox: React.FC<{ p: V3; s: V3; color?: string; rotY?: number }> = ({ p, s, color = "#c4935f", rotY = 0 }) => {
  const mat = useMemo(() => { const t = mudTex(color).clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, s[0] / 2.2), Math.max(1, s[1] / 2.2)); return new THREE.MeshLambertMaterial({ map: t }); }, [color, s[0], s[1]]);
  return <mesh position={p} rotation={[0, rotY, 0]} castShadow receiveShadow material={mat}><boxGeometry args={s} /></mesh>;
};
// mud-brick house, flat roof, dark doorway on +z, small window, roof clutter
export const MudHouse: React.FC<{ p: V3; w?: number; d?: number; h?: number; rotY?: number; color?: string; seed?: number }> = ({ p, w = 4, d = 3.5, h = 2.8, rotY = 0, color = "#c4935f", seed = 1 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <MudBox p={[0, h / 2, 0]} s={[w, h, d]} color={color} /><Box p={[0, h + 0.1, 0]} s={[w + 0.2, 0.2, d + 0.2]} color="#a8784a" line={2} />
    <Box p={[w * 0.18, 0.85, d / 2 + 0.01]} s={[0.8, 1.7, 0.04]} color="#2a1a10" line={1} /><Box p={[-w * 0.25, h * 0.65, d / 2 + 0.01]} s={[0.5, 0.35, 0.04]} color="#2a1a10" line={1} />
    {seed % 2 ? <Cyl p={[-w * 0.3, h + 0.5, -d * 0.2]} rt={0.3} rb={0.22} h={0.6} color="#b06a3a" line={1} /> : <Box p={[w * 0.25, h + 0.35, -d * 0.2]} s={[0.9, 0.5, 0.7]} color="#d9c08a" line={1} />}
  </group>
);
// long workers' gallery (barracks): segmented roof, row of doorways on +z
export const Barracks: React.FC<{ p: V3; L?: number; d?: number; h?: number; rotY?: number }> = ({ p, L = 20, d = 4, h = 3, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}><MudBox p={[0, h / 2, 0]} s={[L, h, d]} color="#c08c58" /><Box p={[0, h + 0.12, 0]} s={[L + 0.3, 0.24, d + 0.3]} color="#9a6e44" line={2} />
    {Array.from({ length: Math.floor(L / 3) }, (_, i) => <Box key={i} p={[-L / 2 + 1.5 + i * 3, 0.9, d / 2 + 0.01]} s={[0.9, 1.8, 0.04]} color="#2a1a10" line={1} />)}</group>
);
export const MiniPyramidTomb: React.FC<{ p: V3; s?: number; color?: string }> = ({ p, s = 1, color = "#c4935f" }) => (
  <group position={p} scale={s}><MudBox p={[0, 0.3, 0]} s={[2.4, 0.6, 2.4]} color={color} />
    <mesh position={[0, 1.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow><coneGeometry args={[1.45, 2.0, 4, 1]} /><meshLambertMaterial color={color} /></mesh>
    <Box p={[0, 0.5, 1.21]} s={[0.5, 0.8, 0.04]} color="#2a1a10" line={1} /></group>
);
export const DomeTomb: React.FC<{ p: V3; s?: number; color?: string }> = ({ p, s = 1, color = "#b9895a" }) => (
  <group position={p} scale={s}><MudBox p={[0, 0.4, 0]} s={[2.2, 0.8, 2.2]} color={color} />
    <mesh position={[0, 0.8, 0]} castShadow receiveShadow><sphereGeometry args={[1.0, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshLambertMaterial color={color} /></mesh>
    <Box p={[0, 0.55, 1.11]} s={[0.45, 0.7, 0.04]} color="#2a1a10" line={1} /></group>
);
// cemetery field: rows of mini pyramids + domes
export const Cemetery: React.FC<{ p: V3; rows?: number; cols?: number; gap?: number; H?: HFn; reveal?: number }> = ({ p, rows = 5, cols = 8, gap = 4.2, H = gizaH, reveal = 1 }) => {
  const items = useMemo(() => { const r = prng(11), out: [number, number, number, number][] = []; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) out.push([(j - (cols - 1) / 2) * gap + (r() - 0.5) * 1.2, -i * gap + (r() - 0.5), r() < 0.55 ? 0 : 1, 0.7 + r() * 0.6]); return out; }, [rows, cols, gap]);
  return <group>{items.map(([x, z, k, s], i) => { const X = p[0] + x, Z = p[2] + z, y = H(X, Z) - (1 - clamp(reveal * items.length - i)) * 3.2 * s; return k ? <DomeTomb key={i} p={[X, y, Z]} s={s} /> : <MiniPyramidTomb key={i} p={[X, y, Z]} s={s} />; })}</group>;
};
// domed bread oven with fire mouth, smoke puffs
export const Oven: React.FC<{ p: V3; t: number; rotY?: number; smoke?: boolean }> = ({ p, t, rotY = 0, smoke = true }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0, 0]} castShadow receiveShadow><sphereGeometry args={[1.1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshLambertMaterial color="#a8683a" /></mesh>
    <Box p={[0, 0.4, 1.0]} s={[0.6, 0.55, 0.2]} color="#1a0c06" line={1} /><Glow p={[0, 0.45, 1.15]} r={0.7} color="rgba(255,150,40,1)" o={0.7 + 0.2 * Math.sin(t * 13)} />
    <pointLight position={[0, 0.6, 1.5]} intensity={4} distance={5} decay={1.4} color="#ff9a40" />
    {smoke ? Array.from({ length: 4 }, (_, i) => { const u = ((t * 0.35 + i / 4) % 1); return <Ball key={i} p={[Math.sin(i * 2 + t) * 0.2 * u, 1.1 + u * 3.2, -u * 0.5]} r={0.25 + u * 0.55} color="#d8d2c8" ink={0} s={[1, 1, 1]} />; }) : null}
  </group>
);
export const BreadMold: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => <group position={p} scale={s}><Cyl p={[0, 0.35, 0]} rt={0.12} rb={0.32} h={0.7} color="#b5733f" line={2} /></group>;
export const BeerJar: React.FC<{ p: V3; s?: number; color?: string }> = ({ p, s = 1, color = "#c98a52" }) => (
  <group position={p} scale={s}><Ball p={[0, 0.55, 0]} r={0.42} color={color} s={[1, 1.25, 1]} ink={0.03} /><Cyl p={[0, 1.08, 0]} rt={0.16} rb={0.2} h={0.25} color={color} line={2} /><Ball p={[0, 1.24, 0]} r={0.17} color="#7a5232" ink={0.02} /></group>
);
export const BreadLoaf: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => <Ball p={p} r={0.28 * s} color="#d9a05a" s={[1.2, 0.7, 1]} ink={0.02} />;

/* ---------------- animals ---------------- */
export const Cow: React.FC<{ p: V3; rotY?: number; color?: string; t?: number; s?: number; head?: number }> = ({ p, rotY = 0, color = "#a8683a", t = 0, s = 1, head = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    <Ball p={[0, 1.35, 0]} r={1} color={color} s={[1.25, 0.62, 0.62]} />
    {[[0.8, 0.3], [0.8, -0.3], [-0.8, 0.3], [-0.8, -0.3]].map(([x, z], i) => <Cyl key={i} p={[x, 0.5, z]} rt={0.12} rb={0.1} h={1.0} color={color} line={2} />)}
    <group position={[1.25, 1.55 - head * 0.6, 0]} rotation={[0, 0, -0.2 - head * 0.6 + Math.sin(t * 1.7) * 0.05]}><Ball p={[0.3, 0, 0]} r={0.38} color={color} s={[1.3, 0.9, 0.8]} /><Ball p={[0.72, -0.1, 0]} r={0.22} color="#e8c8a8" s={[0.8, 0.9, 1.1]} ink={0.03} />
      {[-1, 1].map((sd) => <Cyl key={sd} p={[0.25, 0.42, sd * 0.32]} rt={0.03} rb={0.07} h={0.55} rot={[sd * 0.7, 0, 0.2]} color="#f2ead8" line={1} />)}
      <Ball p={[0.55, 0.12, 0.22]} r={0.05} color={INK} ink={0} /><Ball p={[0.55, 0.12, -0.22]} r={0.05} color={INK} ink={0} /></group>
    <Cyl p={[-1.3, 1.25, 0]} rt={0.04} h={0.9} rot={[0, 0, -0.3 + Math.sin(t * 3) * 0.2]} color={color} line={1} />
  </group>
);
export const Goat: React.FC<{ p: V3; rotY?: number; color?: string; t?: number; s?: number }> = ({ p, rotY = 0, color = "#e8dcc0", t = 0, s = 1 }) => <Cow p={p} rotY={rotY} color={color} t={t} s={0.55 * s} head={0.3 + 0.3 * Math.max(0, Math.sin(t * 1.3))} />;

/* ---------------- story props ---------------- */
export const UFO: React.FC<{ p: V3; t: number; beam?: number; s?: number }> = ({ p, t, beam = 0, s = 1 }) => (
  <group position={p} scale={s} rotation={[0.08 * Math.sin(t * 1.3), 0, 0.06 * Math.sin(t * 1.1)]}>
    <Ball p={[0, 0, 0]} r={1} color="#b8c2d0" s={[3.2, 0.55, 3.2]} /><Ball p={[0, 0.45, 0]} r={1.05} color="#7fe0ff" s={[1, 0.8, 1]} ink={0.04} />
    {Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2 + t * 2; return <Ball key={i} p={[Math.cos(a) * 2.7, -0.1, Math.sin(a) * 2.7]} r={0.18} color={i % 2 ? "#ffe14a" : "#ff5a4a"} ink={0.02} />; })}
    {beam > 0 ? <mesh position={[0, -6.5, 0]}><coneGeometry args={[3.4, 13, 32, 1, true]} /><meshBasicMaterial color="#9cff9c" transparent opacity={0.22 * beam} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh> : null}
  </group>
);
export const FilmCamera: React.FC<{ p: V3; rotY?: number; t?: number }> = ({ p, rotY = 0, t = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    {[0, 2.1, 4.2].map((a, i) => <Cyl key={i} p={[Math.cos(a) * 0.35, 0.8, Math.sin(a) * 0.35]} rt={0.04} h={1.7} rot={[Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4]} color="#2a2a2a" line={1} />)}
    <Box p={[0, 1.85, 0]} s={[0.9, 0.6, 0.5]} color="#1e1e24" line={2} /><Cyl p={[0.6, 1.85, 0]} rt={0.18} rb={0.24} h={0.4} rot={[0, 0, Math.PI / 2]} color="#3a3a44" line={2} />
    {[-0.3, 0.25].map((x, i) => <group key={i} position={[x, 2.45, 0]} rotation={[0, 0, t * 4 * (i ? 1 : -1)]}><Cyl p={[0, 0, 0]} rt={0.3} h={0.1} rot={[Math.PI / 2, 0, 0]} color="#2a2a30" line={2} /></group>)}
  </group>
);
export const Clapper: React.FC<{ p: V3; rot?: V3; open?: number; s?: number; text?: string }> = ({ p, rot = [0, 0, 0], open = 0, s = 1, text = "SLAVES" }) => (
  <group position={p} rotation={rot} scale={s}>
    <CanvasPlane p={[0, 0, 0]} s={[1.4, 1.0]} px={[280, 200]} double draw={(c, W, H) => { c.fillStyle = "#1a1a1a"; c.fillRect(0, 0, W, H); c.strokeStyle = "#fff"; c.lineWidth = 4; c.strokeRect(10, 10, W - 20, H - 20); c.fillStyle = "#fff"; c.font = "bold 40px Inter, Arial"; c.textAlign = "center"; c.fillText("HOLLYWOOD", W / 2, 80); c.font = "bold 30px Inter, Arial"; c.fillText(`SCENE 1 · "${text}"`, W / 2, 140); }} />
    <group position={[-0.7, 0.55, 0.01]} rotation={[0, 0, open * 0.5]}><CanvasPlane p={[0.7, 0.1, 0]} s={[1.4, 0.2]} px={[280, 40]} double draw={(c, W, H) => { for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? "#fff" : "#1a1a1a"; c.beginPath(); c.moveTo(i * 40, 0); c.lineTo(i * 40 + 40, 0); c.lineTo(i * 40 + 20, H); c.lineTo(i * 40 - 20, H); c.fill(); } }} /></group>
  </group>
);
// lab skeleton lying on a light table (top view drawing on a plane): bent spine, one healed bone highlighted
export const Skeleton: React.FC<{ p: V3; rotY?: number; s?: number; heal?: number; bend?: number }> = ({ p, rotY = 0, s = 1, heal = 0, bend = 1 }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    <CanvasPlane p={[0, 0.02, 0]} rot={[-Math.PI / 2, 0, 0]} s={[1.6, 4.2]} px={[200, 520]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = "#f6efe0"; c.fillStyle = "#f6efe0"; c.lineCap = "round"; c.lineWidth = 9;
      c.beginPath(); c.ellipse(W / 2, 50, 34, 42, 0, 0, 7); c.fill(); c.fillStyle = "#2a2018"; c.beginPath(); c.arc(W / 2 - 13, 44, 8, 0, 7); c.arc(W / 2 + 13, 44, 8, 0, 7); c.fill();
      c.beginPath(); c.moveTo(W / 2, 92); c.quadraticCurveTo(W / 2 + 26 * bend, 190, W / 2, 270); c.stroke();
      for (let i = 0; i < 6; i++) { const y = 115 + i * 18; c.beginPath(); c.moveTo(W / 2, y); c.quadraticCurveTo(W / 2 - 50, y + 4, W / 2 - 40, y + 18); c.moveTo(W / 2, y); c.quadraticCurveTo(W / 2 + 50, y + 4, W / 2 + 40, y + 18); c.stroke(); }
      c.beginPath(); c.ellipse(W / 2, 285, 42, 20, 0, 0, 7); c.stroke(); for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(W / 2 + sd * 22, 300); c.lineTo(W / 2 + sd * 30, 400); c.lineTo(W / 2 + sd * 32, 500); c.stroke(); c.beginPath(); c.moveTo(W / 2 + sd * 46, 100); c.lineTo(W / 2 + sd * 70, 190); c.lineTo(W / 2 + sd * 76, 270); c.stroke(); }
      if (heal > 0) { c.strokeStyle = `rgba(255,190,40,${heal})`; c.lineWidth = 6; c.beginPath(); c.arc(W / 2 - 30, 400, 22, 0, 7); c.stroke(); c.fillStyle = `rgba(255,210,80,${heal})`; c.beginPath(); c.ellipse(W / 2 - 30, 400, 9, 6, 0, 0, 7); c.fill(); } }} />
  </group>
);
// Nile cargo boat (bow +x): hull, mast, sail, deck load of white limestone blocks
export const NileBoat: React.FC<{ p: V3; rotY?: number; t: number; s?: number; load?: number; sail?: boolean }> = ({ p, rotY = 0, t, s = 1, load = 3, sail = true }) => (
  <group position={[p[0], p[1] + Math.sin(t * 1.4) * 0.06, p[2]]} rotation={[Math.sin(t * 1.1) * 0.02, rotY, Math.sin(t * 0.9) * 0.015]} scale={s}>
    <Extrude pts={[[-5.5, 1.4], [-4.6, 0.3], [-3, -0.2], [3, -0.2], [4.8, 0.4], [6, 1.6], [4.6, 0.9], [-4.4, 0.9]]} depth={2.6} color="#9a6a3a" p={[0, 0, -1.3]} line={3} />
    <Box p={[0, 0.95, 0]} s={[8.6, 0.12, 2.4]} color="#b88a5a" line={2} />
    {Array.from({ length: load }, (_, i) => <Box key={i} p={[-2.6 + i * 1.7, 1.55, (i % 2) * 0.4 - 0.2]} s={[1.5, 1.1, 1.1]} color="#f4efe2" line={2} />)}
    <Cyl p={[1.4, 4.2, 0]} rt={0.1} h={6.6} color="#6b4a2b" line={2} />
    {sail ? <CanvasPlane p={[1.4, 4.8, 0.05]} rot={[0, Math.PI / 2, 0]} s={[3.6, 4.2]} px={[180, 210]} double draw={(c, W, H) => { c.fillStyle = "#efe4c8"; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(120,90,50,.5)"; c.lineWidth = 3; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(0, i * H / 6); c.lineTo(W, i * H / 6); c.stroke(); } c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(0, 0, W, H); }} /> : null}
    <Cyl p={[-5.2, 1.6, 0]} rt={0.06} h={2.4} rot={[0, 0, 0.9]} color="#6b4a2b" line={1} />
  </group>
);
// papyrus sheet (flat plane) with hieratic lines; k = how much is written / revealed
export const PapyrusSheet: React.FC<{ p: V3; s?: [number, number]; rot?: V3; k?: number; glow?: number; title?: string }> = ({ p, s = [2.4, 1.6], rot = [-Math.PI / 2, 0, 0], k = 1, glow = 0, title }) => (
  <CanvasPlane p={p} rot={rot} s={s} px={[480, 320]} draw={(c, W, H) => { c.fillStyle = "#e9d6a0"; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(150,110,50,.35)"; c.lineWidth = 2; for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(i * 20 + 6, 0); c.lineTo(i * 20 + 2, H); c.stroke(); }
    c.fillStyle = glow > 0 ? `rgba(${lerp(40, 200, glow)},${lerp(24, 120, glow)},10,1)` : "#2a1a0a"; const n = Math.floor(k * 60);
    for (let i = 0; i < n; i++) { const col = 9 - Math.floor(i / 6), row = i % 6; const x = col * 46 + 24, y = row * 46 + 30; c.fillRect(x, y, 6 + ((i * 7) % 22), 5); c.beginPath(); c.arc(x + 8, y + 16, 5, 0, 7); c.fill(); c.fillRect(x + 16, y + 10, 4, 16); }
    if (title) { c.fillStyle = "#b0201a"; c.font = "bold 34px Inter, Arial"; c.fillText(title, 16, H - 16); }
    c.strokeStyle = "rgba(90,60,20,.7)"; c.lineWidth = 5; c.strokeRect(0, 0, W, H); }} />
);
// red ochre gang graffiti on stone, painted progressively (k 0..1)
export const GangMark: React.FC<{ p: V3; s?: [number, number]; rot?: V3; text: string; sub?: string; k?: number }> = ({ p, s = [5, 2.2], rot = [0, 0, 0], text, sub, k = 1 }) => (
  <CanvasPlane p={p} rot={rot} s={s} px={[640, 280]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.save(); c.beginPath(); c.rect(0, 0, W * k, H); c.clip();
    c.fillStyle = "rgba(170,30,20,.92)"; c.font = "900 78px Inter, Arial"; c.textAlign = "center"; c.fillText(text, W / 2, sub ? 120 : 160); if (sub) { c.font = "800 46px Inter, Arial"; c.fillStyle = "rgba(170,30,20,.8)"; c.fillText(sub, W / 2, 200); }
    c.strokeStyle = "rgba(170,30,20,.85)"; c.lineWidth = 7; c.beginPath(); c.moveTo(60, 236); c.lineTo(W - 60, 236); c.stroke(); c.restore(); }} />
);
// dial gauge: value 0..1
export const ForceGauge: React.FC<{ p: V3; v: number; label?: string; s?: number; rot?: V3 }> = ({ p, v, label = "PULL", s = 1, rot = [0, 0, 0] }) => (
  <CanvasPlane p={p} rot={rot} s={[1.8 * s, 1.8 * s]} px={[260, 260]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#fbf6ea"; c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); c.arc(W / 2, H / 2, 118, 0, 7); c.fill(); c.stroke();
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.8 + i * 0.14); c.lineWidth = 4; c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * 92, H / 2 + Math.sin(a) * 92); c.lineTo(W / 2 + Math.cos(a) * 108, H / 2 + Math.sin(a) * 108); c.stroke(); }
    c.strokeStyle = "#2fa35a"; c.lineWidth = 14; c.beginPath(); c.arc(W / 2, H / 2, 100, Math.PI * 0.8, Math.PI * 1.5); c.stroke(); c.strokeStyle = "#d0302a"; c.beginPath(); c.arc(W / 2, H / 2, 100, Math.PI * 1.5, Math.PI * 2.2); c.stroke();
    const a = Math.PI * (0.8 + v * 1.4); c.strokeStyle = "#c0201a"; c.lineWidth = 9; c.beginPath(); c.moveTo(W / 2, H / 2); c.lineTo(W / 2 + Math.cos(a) * 90, H / 2 + Math.sin(a) * 90); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(W / 2, H / 2, 14, 0, 7); c.fill();
    c.font = "900 30px Inter, Arial"; c.textAlign = "center"; c.fillText(label, W / 2, H / 2 + 62); }} />
);
// archaeologist dig tent (a-frame, canvas)
export const Tent: React.FC<{ p: V3; rotY?: number; color?: string; s?: number }> = ({ p, rotY = 0, color = "#e8dcc0", s = 1 }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}><Extrude pts={[[-2, 0], [2, 0], [0, 2.4]]} depth={3.2} color={color} p={[0, 0, -1.6]} line={2} /><Box p={[0, 0.8, 1.61]} s={[1.0, 1.6, 0.03]} color="#3a2a1a" line={1} /></group>
);
// chain between two points (links as small torii)
export const Chain: React.FC<{ a: V3; b: V3; sag?: number; n?: number }> = ({ a, b, sag = 0.3, n = 10 }) => (
  <group>{Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * sag, z = lerp(a[2], b[2], u); return <mesh key={i} position={[x, y, z]} rotation={[0, Math.atan2(b[2] - a[2], b[0] - a[0]) * -1, i % 2 ? Math.PI / 2 : 0]}><torusGeometry args={[0.09, 0.03, 6, 10]} /><meshLambertMaterial color="#6a6a72" /></mesh>; })}</group>
);
// copper chisel + stone hammer props (held separately) and chips flying from a strike
export const Chips: React.FC<{ p: V3; t: number; t0: number }> = ({ p, t, t0 }) => { const u = t - t0; if (u < 0 || u > 0.5) return null;
  return <>{[0, 1, 2, 3, 4].map((i) => <Ball key={i} p={[p[0] + Math.cos(i * 1.3) * u * 3, p[1] + u * 2.6 - 9 * u * u, p[2] + Math.sin(i * 1.3) * u * 2]} r={0.06} color="#f2e6c8" ink={0.01} />)}</>; };
// water stream poured from a jar (arc of droplets)
export const Pour: React.FC<{ from: V3; to: V3; t: number; on?: number }> = ({ from, to, t, on = 1 }) => on <= 0 ? null : (
  <>{Array.from({ length: 12 }, (_, i) => { const u = ((t * 2.2 + i / 12) % 1); const x = lerp(from[0], to[0], u), y = lerp(from[1], to[1], u * u), z = lerp(from[2], to[2], u); return <Ball key={i} p={[x, y, z]} r={0.07 + u * 0.03} color="#8fd0ff" ink={0} />; })}
    <mesh position={[to[0], to[1] + 0.03, to[2]]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.9 * on, 20]} /><meshLambertMaterial color="#9a6a3a" transparent opacity={0.6} /></mesh></>
);

/* ---------------- moving horse (legs swing with distance: no sliding) ---------------- */
export const WalkHorse: React.FC<{ p: V3; rotY?: number; phase: number; color?: string; s?: number; pitch?: number; rider?: boolean }> = ({ p, rotY = 0, phase, color = "#8a5a32", s = 1, pitch = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}><group rotation={[0, 0, -pitch]} position={[0, Math.abs(Math.sin(phase)) * 0.06, 0]}>
    <Ball p={[0, 1.75, 0]} r={1} color={color} s={[1.35, 0.66, 0.58]} />
    {[[0.85, 0.3, 0], [0.85, -0.3, Math.PI], [-0.85, 0.3, Math.PI], [-0.85, -0.3, 0]].map(([x, z, ph], i) => (
      <group key={i} position={[x, 1.55, z]} rotation={[0, 0, Math.sin(phase + ph) * 0.45 + (i < 2 ? pitch * 1.2 : 0)]}><Cyl p={[0, -0.75, 0]} rt={0.12} rb={0.09} h={1.5} color={color} line={2} /><Cyl p={[0, -1.47, 0]} rt={0.13} h={0.16} color="#2a2018" line={1} /></group>))}
    <group position={[1.15, 2.1, 0]} rotation={[0, 0, -0.75 + Math.sin(phase * 2) * 0.05]}><Cyl p={[0, 0.65, 0]} rt={0.26} rb={0.38} h={1.4} color={color} /><group position={[0.25, 1.35, 0]} rotation={[0, 0, -0.95]}><Ball p={[0, 0.35, 0]} r={0.36} color={color} s={[0.8, 1.35, 0.7]} />
      {[-0.13, 0.13].map((z) => <Cyl key={z} p={[-0.18, 0.4, z]} rt={0} rb={0.07} h={0.28} color={color} rot={[0, 0, 0.9]} line={1} />)}<Ball p={[0.06, 0.78, 0.2]} r={0.05} color={INK} ink={0} /><Ball p={[0.06, 0.78, -0.2]} r={0.05} color={INK} ink={0} /></group>
      <Box p={[-0.1, 0.7, 0]} s={[0.12, 1.3, 0.1]} color="#2a1a10" line={1} /></group>
    <Cyl p={[-1.35, 1.65, 0]} rt={0.05} rb={0.14} h={1.1} rot={[0, 0, -0.5 + Math.sin(phase) * 0.15]} color="#2a1a10" line={1} />
    <Box p={[0, 2.38, 0]} s={[1.0, 0.16, 0.9]} color="#a8302a" line={2} />
  </group></group>
);
/* ---------------- cheap instanced crowd (tiny far workers): body capsule + head ---------------- */
export const TinyCrowd: React.FC<{ pts: [number, number, number, string][]; t?: number; s?: number }> = ({ pts, t = 0, s = 1 }) => {
  const refB = React.useRef<THREE.InstancedMesh>(null), refH = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => { const m = new THREE.Matrix4(), c = new THREE.Color();
    pts.forEach(([x, y, z, col], i) => { const b = Math.abs(Math.sin(t * 6 + i)) * 0.05; m.makeTranslation(x, y + 0.55 * s + b, z); m.scale(new THREE.Vector3(s, s, s)); refB.current!.setMatrixAt(i, m); refB.current!.setColorAt(i, c.set(col)); m.makeTranslation(x, y + 1.25 * s + b, z); m.scale(new THREE.Vector3(s, s, s)); refH.current!.setMatrixAt(i, m); });
    refB.current!.instanceMatrix.needsUpdate = true; if (refB.current!.instanceColor) refB.current!.instanceColor.needsUpdate = true; refH.current!.instanceMatrix.needsUpdate = true; });
  return (<><instancedMesh ref={refB} args={[undefined as any, undefined as any, pts.length]} castShadow><capsuleGeometry args={[0.24, 0.6, 3, 8]} /><meshLambertMaterial /></instancedMesh>
    <instancedMesh ref={refH} args={[undefined as any, undefined as any, pts.length]} castShadow><sphereGeometry args={[0.22, 8, 6]} /><meshLambertMaterial color="#a8683a" /></instancedMesh></>);
};
export const crowdPts = (n: number, area: [number, number, number, number], seed: number, H: HFn = gizaH, cols = ["#efe6d0", "#e8dcc0", "#f2ead8"], avoid?: (x: number, z: number) => boolean): [number, number, number, string][] => {
  const r = prng(seed), out: [number, number, number, string][] = []; for (let i = 0; out.length < n && i < n * 20; i++) { const x = lerp(area[0], area[1], r()), z = lerp(area[2], area[3], r()); if (avoid && avoid(x, z)) continue; out.push([x, H(x, z), z, cols[Math.floor(r() * cols.length)]]); } return out; };
/* ---------------- flood water (cheap animated plane) ---------------- */
export const FloodWater: React.FC<{ y: number; t: number; area?: [number, number, number, number]; color?: string }> = ({ y, t, area = [-200, 200, -260, 60], color = "#4f8fb0" }) => {
  const tex = useMemo(() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!; g.fillStyle = color; g.fillRect(0, 0, 128, 128); g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 2; for (let i = 0; i < 14; i++) { g.beginPath(); const yy = (i * 37) % 128, xx = (i * 53) % 128; g.moveTo(xx, yy); g.quadraticCurveTo(xx + 10, yy - 4, xx + 20, yy); g.stroke(); } const tt = new THREE.CanvasTexture(c); tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(30, 24); tt.colorSpace = THREE.SRGBColorSpace; return tt; }, [color]);
  tex.offset.set(t * 0.02, t * 0.01);
  return <mesh position={[(area[0] + area[1]) / 2, y, (area[2] + area[3]) / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[area[1] - area[0], area[3] - area[2]]} /><meshPhongMaterial map={tex} transparent opacity={0.92} shininess={80} specular={new THREE.Color(0.5, 0.5, 0.45)} /></mesh>;
};
