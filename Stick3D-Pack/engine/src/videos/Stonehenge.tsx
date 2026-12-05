// "Who really built Stonehenge?" — 16:9 1280x720 30fps, 53 scenes, every cut + event keyed to the aligned voiceover (public/words.json).
// Look: lush 3D plain (grass + flowers + trees, no empty land), soft continuous camera moves, puppets always alive (sway, look, gestures).
// In-scene text is STATIC (maps/signs never move or billboard); only the big top overlays animate in.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Box, Cyl, Ball } from "../style/toon";
import { Look } from "../style/puppet";
import { Person, Lights, Grade, Sign, seg, lerp, clamp, V3 } from "../style/kit";
import { Glow, Dust } from "../style/props";
import { Cam, Key, Stars } from "../style/extra";
import { Scene, Ctx, moodAt, WALK } from "../style/anim";
import { Sky, Ocean } from "../style/sea";
import { Clouds, Moon } from "../style/world";
import { Flora } from "../style/flora";
import { GrassField } from "../style/nature";
import { Hill } from "../style/byzantine";
import { Horse } from "../style/byzantine";
import { Pyramid } from "../style/giza";
import { UFO } from "../style/giza";
import { Stone, Stonehenge, Trilithon, Bluestone, Outcrop, Ditch, AntlerPick, HammerStone, Rails, StoneSledge, House, Village, Hearth, BedBox, Pig, Elephant, Campfire, RoastSpit, BonePile, Urn, TimberCircle, Raft, River, Wheel, MetalAxe, DNA, BritainMap, EuropeMap, MAPS, SARSEN, BLUE } from "../style/henge";
import { Captions } from "../Main";
import words from "../../public/words.json";

/* ---------------- timing (all from the aligned voiceover) ---------------- */
const W = words as { word: string; start: number; end: number }[];
const T = (i: number) => W[Math.min(i, W.length - 1)].start;
export const HENGE_DUR = W[W.length - 1].end + 0.35;
const CI = [0, 7, 12, 16, 20, 28, 42, 55, 68, 84, 92, 109, 120, 129, 149, 159, 179, 195, 213, 226, 238, 249, 270, 287, 302, 319, 356, 384, 399, 425, 457, 475, 488, 493, 505, 515, 526, 541, 567, 580, 611, 634, 649, 664, 678, 700, 721, 741, 790, 801, 822, 833, 867];
const C = [...CI.map((i, n) => (n === 0 ? 0 : T(i) - 0.08)), HENGE_DUR];
const span = (n: number) => [C[n], C[n + 1]] as [number, number];

/* ---------------- cast ---------------- */
// Every character is unique: hair / hair colour / eye shape / iris / beard / accessories cycle with coprime periods
// (11, 8, 7, 5, 6, 13, 9) so no two people in the film share the same combination, and neighbours differ in every trait.
const SK = ["#efc9a4", "#e2b48c", "#d6a37a", "#c89068", "#f2d2b2", "#dcae86", "#b97f58"];
const BODY = ["#a07850", "#8a6a4a", "#c9a878", "#7a5a3a", "#b08a5a", "#9a7a54", "#6e5a42", "#b89870", "#8e6e3e"];
const HAIRS = ["short", "long", "bun", "curly", "spiky", "braids", "ponytail", "afro", "swept", "mohawk", "topknot"] as const;
const HCOL = ["#2a1a10", "#7a4a22", "#c88a3a", "#3b2415", "#a0522d", "#1a1010", "#d8b070", "#5a3a22"];
const EYES = ["round", "big", "narrow", "lashes", "small", "sleepy", "wide"] as const;
const IRIS = ["#6a4a2a", "#3a7bd5", "#2fa37a", "#8a6a2a", undefined] as (string | undefined)[];
const BEARD = ["none", "full", "none", "goatee", "mustache", "chin"] as const;
const ACCS: Look["acc"][] = [["necklace"], ["earring"], ["headband"], ["feather"], ["beads"], ["freckles"], ["facepaint"], ["flower"], ["bone"], ["scar"], ["nosering"], ["earring", "beads"], ["headband", "necklace"]];
const ACOL = ["#c0392b", "#e8b830", "#2a5fbf", "#2fa37a", "#f2efe6", "#8a4fd0", "#ff8ab0", "#e5533a", "#5ac8d8"];
const uniq = (i: number) => ({ hair: HAIRS[i % 11], hairColor: HCOL[(i * 3 + 1) % 8], eyes: EYES[(i * 2) % 7], iris: IRIS[(i * 3) % 5], beard: BEARD[i % 6], acc: ACCS[(i * 5 + 2) % 13], accColor: ACOL[(i * 4) % 9] });
const folk = (i: number): Look => ({ skin: SK[i % 7], body: BODY[(i * 5 + 1) % 9], outfit: "shirt", shoe: "#5a3a22", ...uniq(i) });
const tourist: Look = { skin: "#f1d0b0", body: "#e5533a", outfit: "hoodie", hair: "short", hairColor: "#3b2415", eyes: "big", iris: "#3a7bd5", acc: ["earring"], accColor: "#c8ccd4", shoe: "#222" };
const merlin: Look = { skin: "#f2d6bc", body: "#2a3a9a", outfit: "shirt", hair: "long", hairColor: "#d8d8e0", beard: "full", beardColor: "#e8e8f0", eyes: "narrow", iris: "#5ac8d8", headdress: "wizard", headColor: "#2a3a9a", shoe: "#2a2a3a" };
const druid = (i: number): Look => ({ skin: SK[(i + 3) % 7], body: "#f2efe6", outfit: "shirt", hair: "grey", headdress: "hood", headColor: ["#f2efe6", "#e8e0c8", "#f6f2e8"][i % 3], shoe: "#6a5a4a",
  eyes: EYES[(i * 3 + 1) % 7], iris: IRIS[(i + 1) % 5], beard: (["full", "goatee", "mustache", "chin", "stubble", "none", "full", "chin"] as const)[i % 8], beardColor: ["#e8e8f0", "#b4b5be", "#8a8a94", "#d8d0c0"][i % 4], acc: ([["beads"], ["necklace"], ["scar"], ["nosering"], ["facepaint"], ["freckles"], ["earring"], ["beads", "scar"]] as Look["acc"][])[i % 8], accColor: ["#2fa37a", "#e8b830", "#2a5fbf"][i % 3] });
const writer: Look = { skin: "#f1d0b0", body: "#6a2a3a", outfit: "shirt", hair: "none", beard: "chin", beardColor: "#6a4a2a", eyes: "sleepy", iris: "#8a6a2a", headdress: "cap", headColor: "#3a2a4a", shoe: "#3a2a1a" };
const believer: Look = { skin: "#f1d0b0", body: "#2a3a5a", outfit: "hoodie", hair: "swept", hairColor: "#6a4a2a", glasses: true, eyes: "small", beard: "stubble", acc: ["earring"], accColor: "#c8ccd4", shoe: "#222" };
const arch1: Look = { skin: "#e8b88a", body: "#c9b48a", outfit: "shirt", hair: "short", hairColor: "#3a2a1a", headdress: "straw", eyes: "round", iris: "#2fa37a", beard: "mustache", acc: ["necklace"], accColor: "#c0392b", shoe: "#5a3a22" };
const arch2: Look = { skin: "#f1d0b0", body: "#d8c8a0", outfit: "blazer", shirt: "#f2f2f2", hair: "grey", glasses: true, eyes: "narrow", beard: "goatee", shoe: "#5a3a22" };
const sci: Look = { skin: "#f1d0b0", body: "#f4f6fa", outfit: "blazer", shirt: "#3a6fd8", hair: "ponytail", hairColor: "#5a3a22", glasses: true, eyes: "lashes", acc: ["earring"], accColor: "#e8b830", shoe: "#222" };
const sci2: Look = { skin: "#c98e62", body: "#f4f6fa", outfit: "blazer", shirt: "#c0392b", hair: "afro", hairColor: "#1a1010", eyes: "wide", iris: "#6a4a2a", beard: "chin", shoe: "#222" };
const modern = (i: number): Look => ({ skin: SK[(i + 2) % 7], body: ["#3a7bd5", "#e5533a", "#2fa37a", "#f2b632", "#8a4fd0", "#e85aa0", "#2ab3b3"][i % 7], outfit: i % 2 ? "hoodie" : "shirt", shoe: "#222", ...uniq(i + 40), glasses: i % 4 === 1 });

/* ---------------- motion helpers (never stiff) ---------------- */
// idle life: slight look-around + breathing arms, different per actor
const life = (t: number, i: number) => ({ lookX: Math.sin(t * 0.9 + i * 1.7) * 0.35, headTilt: Math.sin(t * 0.7 + i) * 0.06 });
// walker along a straight line between times (feet never slide)
const walk = (t: number, a: number, b: number, from: [number, number], to: [number, number]) => {
  const k = clamp((t - a) / (b - a)), e = k * k * (3 - 2 * k), x = lerp(from[0], to[0], e), z = lerp(from[1], to[1], e);
  const d = Math.hypot(to[0] - from[0], to[1] - from[1]) * e, mv = k > 0 && k < 1;
  return { p: [x, 0, z] as V3, walk: d * WALK, speed: mv ? 1 : 0, flip: to[0] < from[0] };
};
// haulers pulling a rope: lean + both hands forward + marching
const haul = (t: number, i: number, d: number, mood = "strain"): any => ({ mood: i % 3 === 1 ? "tired" : mood, lean: 0.32, armR: [0.42, 0.44], armL: [0.32, 0.44], armRK: 1, armLK: 1, walk: d * WALK + i * 0.9, speed: 0.75, sweat: 0.4, lookX: 0.2 * Math.sin(t + i) });
// smooth camera from fractions of the scene span
// ZM: global pull-back (16:9 Cam narrows fov x0.62, so shots need more distance); per-scene override via z
const ZM = 1.45;
const kf = (n: number, keys: [number, V3, V3, number?][], z = ZM): Key[] => { const [a, b] = span(n); return keys.map(([u, pos, look, fov]) => ({ t: lerp(a, b, u), pos: [look[0] + (pos[0] - look[0]) * z, Math.max(Math.min(pos[1], 1.3), look[1] + (pos[1] - look[1]) * z), look[2] + (pos[2] - look[2]) * z] as V3, look, fov: fov ?? 46 })); };
const orbit = (n: number, c: V3, r: number, y: number, a0: number, a1: number, ly = 2, fov = 46, steps = 4): Key[] => { const [a, b] = span(n); return Array.from({ length: steps + 1 }, (_, i) => { const u = i / steps, ang = lerp(a0, a1, u); return { t: lerp(a, b + 0.3, u), pos: [c[0] + Math.sin(ang) * r, y, c[2] + Math.cos(ang) * r] as V3, look: [c[0], ly, c[2]] as V3, fov }; }); };

/* ---------------- environment presets ---------------- */
export type Pre = "day" | "dawn" | "sunset" | "night" | "winter" | "dusk";
export const PRE: Record<Pre, { top: string; bottom: string; fog: string; sun: V3; warm: string; power: number; fill: number; disc?: { x: number; y: number; r: number; color: string }; ground: string; grass: string[] }> = {
  day: { top: "#4f9be8", bottom: "#e4f2ff", fog: "#dcebf6", sun: [-30, 38, 22], warm: "#fff2d8", power: 1.05, fill: 1, ground: "#6aa03e", grass: ["#7cb83e", "#94c84e", "#6aa836", "#a8d860", "#86bc46"] },
  dawn: { top: "#3a4f96", bottom: "#ffc890", fog: "#f2d2b4", sun: [30, 10, -60], warm: "#ffc890", power: 1.0, fill: 0.8, disc: { x: 0.5, y: 0.66, r: 0.06, color: "#fff0c0" }, ground: "#5f9a3c", grass: ["#7cb83e", "#94c84e", "#6aa836", "#b8d860", "#86bc46"] },
  sunset: { top: "#2a2f6a", bottom: "#ff9a50", fog: "#f0a878", sun: [-40, 9, -60], warm: "#ffb070", power: 1.15, fill: 0.6, disc: { x: 0.3, y: 0.68, r: 0.07, color: "#fff0b0" }, ground: "#5a8a38", grass: ["#7aa83a", "#98b84a", "#6a9a34", "#c8c050", "#86ac40"] },
  dusk: { top: "#1c2050", bottom: "#c86a5a", fog: "#8a6a7a", sun: [-40, 6, -60], warm: "#ff9a70", power: 0.7, fill: 0.5, ground: "#40603a", grass: ["#4a7a3a", "#5a8a40", "#3e6a32", "#6a8a44", "#52803c"] },
  night: { top: "#070b26", bottom: "#24305e", fog: "#1a2246", sun: [20, 30, -20], warm: "#8aa0ff", power: 0.32, fill: 0.45, ground: "#223a2a", grass: ["#2a4a34", "#33563a", "#264030", "#3a5e40", "#2e4e36"] },
  winter: { top: "#8aa6c8", bottom: "#f0f4f8", fog: "#e6edf4", sun: [-40, 10, -50], warm: "#ffd8b0", power: 0.95, fill: 0.9, disc: { x: 0.28, y: 0.7, r: 0.06, color: "#fff4dc" }, ground: "#d8e2e4", grass: ["#c8d4cc", "#b8c8bc", "#dfe8e4", "#a8bcae", "#ccd8d0"] },
};
const mixC = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const mixPre = (a: Pre, b: Pre, k: number) => { const A = PRE[a], B = PRE[b], kk = Math.round(k * 24) / 24; // quantised so the sky texture is rebuilt at most 24x per change
  return { ...A, top: mixC(A.top, B.top, kk), bottom: mixC(A.bottom, B.bottom, kk), fog: mixC(A.fog, B.fog, kk), warm: mixC(A.warm, B.warm, kk), ground: mixC(A.ground, B.ground, kk), power: lerp(A.power, B.power, k), fill: lerp(A.fill, B.fill, k), sun: [lerp(A.sun[0], B.sun[0], k), lerp(A.sun[1], B.sun[1], k), lerp(A.sun[2], B.sun[2], k)] as V3, disc: k < 0.5 ? A.disc : B.disc }; };
export const Env: React.FC<{ t: number; pre?: Pre; to?: Pre; k?: number; clouds?: number; at?: V3; spread?: number; disc?: boolean; fogFar?: number }> = ({ t, pre: pre0 = "day", to, k = 0, clouds = 8, at = [0, 0, 0], spread = 40, disc = true, fogFar = 520 }) => {
  const P = to ? mixPre(pre0, to, clamp(k)) : PRE[pre0], nightK = to ? (to === "night" ? k : pre0 === "night" ? 1 - k : 0) : pre0 === "night" ? 1 : 0, pre: Pre = to && k > 0.5 ? to : pre0;
  return (<>
    <fog attach="fog" args={[P.fog, 90, lerp(fogFar, 2400, nightK)]} /><Sky top={P.top} bottom={P.bottom} z={-950} y={160} k={14} sun={disc ? P.disc : undefined} />
    {clouds ? <Clouds t={t} n={clouds} seed={7} area={[-460, 460, -800, -420]} y={[70, 180]} scale={4.4} drift={1.2} color={nightK > 0.5 ? "#4a5888" : pre === "sunset" || pre === "dusk" ? "#ffc8a8" : "#ffffff"} /> : null}
    {nightK > 0.45 ? <><group position={[0, 160, -900]} scale={10}><Stars p={[0, 0, 0]} s={[260, 90]} t={t} top="#070b26" bottom="#24305e" n={320} /></group><Moon p={[-160, 190, -700]} r={30} /></> : null}
    <Lights warm={P.warm} sun={P.sun} at={at} spread={spread} fill={P.fill} power={P.power} sky={pre === "night" ? "#3a4a8a" : "#cfe2ff"} ground={P.ground} />
  </>);
};
// lush plain: ground + dense grass + flowers + trees/bushes/rocks around the edges + far rolling hills. avoid(x,z) keeps a clearing.
export const Plain: React.FC<{ t: number; pre?: Pre; area?: [number, number, number, number]; clear?: number; cx?: number; cz?: number; n?: number; trees?: number; hills?: boolean; seed?: number; avoid?: (x: number, z: number) => boolean; aerial?: number; path?: [number, number][]; fields?: boolean; blooms?: number }> = ({ t, pre = "day", area = [-70, 70, -90, 120], clear = 0, cx = 0, cz = 0, n = 13000, trees = 140, hills = true, seed = 3, avoid, aerial = 0, path, fields = true, blooms = 120 }) => {
  const P = PRE[pre]; const onPath = (x: number, z: number) => !!path && nearPath(path, x, z) < 1.9;
  const av = (x: number, z: number) => (clear > 0 && Math.hypot(x - cx, z - cz) < clear) || (avoid ? avoid(x, z) : false) || onPath(x, z);
  return (<>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -200]} receiveShadow><planeGeometry args={[1600, 1200]} /><meshLambertMaterial color={P.ground} /></mesh>
    {fields ? <Patchwork pre={pre} seed={seed} inner={area} /> : null}
    {path ? <DirtPath pts={path} pre={pre} /> : null}
    <GrassField area={area} n={n} t={t} seed={seed} h={pre === "winter" ? 0.35 : 0.6} colors={P.grass} flowers={pre === "winter" || pre === "night" ? 0 : 900} avoid={av} />
    {pre !== "winter" && pre !== "night" && blooms ? <Blooms area={area} n={blooms} seed={seed + 2} avoid={av} dim={pre === "dusk"} /> : null}
    <Flora n={trees} area={[area[0] - 30, area[1] + 30, area[2] - 120, area[2] + 10]} seed={seed + 4} mix={{ broad: 4, cypress: 1, pine: 2, bush: 4, rock: 1 }} dark={pre === "night" || pre === "dusk"} />
    <Flora n={Math.round(trees * 0.9)} area={[area[0] - 20, area[1] + 20, area[2] + 10, area[3] + 20]} seed={seed + 9} mix={{ bush: 5, rock: 2, broad: 1 }} avoid={(x, z) => av(x, z) || Math.hypot(x - cx, z - cz) < Math.max(clear, 10) + 6} dark={pre === "night" || pre === "dusk"} />
    {aerial ? <><Flora n={aerial} area={[area[0] - 60, area[1] + 60, area[2] - 80, area[3] + 60]} seed={seed + 21} s={2.4} gap={3} mix={{ broad: 5, pine: 1, bush: 6, rock: 2 }} avoid={(x, z) => av(x, z) || Math.hypot(x - cx, z - cz) < Math.max(clear, 10) + 8} dark={pre === "night" || pre === "dusk"} />
      <Flora n={Math.round(aerial * 0.6)} area={[area[0] - 40, area[1] + 40, area[2] - 40, area[3] + 40]} seed={seed + 33} s={1.4} gap={1.2} mix={{ bush: 4, rock: 3 }} avoid={(x, z) => av(x, z) || Math.hypot(x - cx, z - cz) < Math.max(clear, 10) + 4} dark={pre === "night" || pre === "dusk"} /></> : null}
    {hills ? <><Hill cx={-160} cz={-330} h={34} r={120} size={1100} colors={pre === "winter" ? ["#c8d4d8", "#e4ecee"] : pre === "night" ? ["#1e3226", "#2a4030"] : ["#5f8a3a", "#7aa04a"]} />
      <Hill cx={200} cz={-380} h={42} r={140} size={1100} colors={pre === "winter" ? ["#c0ccd2", "#dde6ea"] : pre === "night" ? ["#1a2c22", "#26382c"] : ["#56803a", "#76984a"]} /></> : null}
  </>);
};

/* ---------------- world dressing (ref-style richness) ---------------- */
const hsh = (i: number, s: number) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const nearPath = (pts: [number, number][], x: number, z: number) => { let d = 1e9; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], vx = bx - ax, vz = bz - az, u = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)); d = Math.min(d, Math.hypot(x - ax - vx * u, z - az - vz * u)); } return d; };
// patchwork farm plots + dark hedgerows on the far plain (ring around the playable area)
const Patchwork: React.FC<{ pre: Pre; seed: number; inner: [number, number, number, number] }> = ({ pre, seed, inner }) => {
  const plot = React.useRef<THREE.InstancedMesh>(null), hedge = React.useRef<THREE.InstancedMesh>(null);
  const cells = React.useMemo(() => { const out: [number, number, number, number][] = []; const C = 30;
    for (let x = -480; x < 480; x += C) for (let z = -640; z < 260; z += C) { if (x + C > inner[0] - 25 && x < inner[1] + 25 && z + C > inner[2] - 25 && z < inner[3] + 25) continue; const i = out.length; out.push([x + C / 2, z + C / 2, C * (0.86 + hsh(i, seed) * 0.1), C * (0.8 + hsh(i, seed + 1) * 0.14)]); } return out; }, [seed, inner.join()]);
  const pal = pre === "winter" ? ["#e4ecee", "#d8e2e6", "#eef3f4", "#cfdade"] : pre === "night" ? ["#1e3426", "#243a2a", "#2a3a26", "#1a2e22"] : ["#8fbf4a", "#c4c85a", "#d8bf62", "#76a83a", "#a8904e", "#b6d46a", "#6a9a36", "#e0c870"];
  React.useLayoutEffect(() => { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    cells.forEach(([x, z, w, d], i) => { m.compose(new THREE.Vector3(x, 0.04, z), q, new THREE.Vector3(w, 0.06, d)); plot.current!.setMatrixAt(i, m); c.set(pal[Math.floor(hsh(i, seed + 3) * pal.length)]); if (pre === "dusk" || pre === "sunset") c.multiplyScalar(0.78); plot.current!.setColorAt(i, c);
      m.compose(new THREE.Vector3(x, 0.7, z + d / 2 + 1.6), q, new THREE.Vector3(w + 2, 1.4, 1.2)); hedge.current!.setMatrixAt(i * 2, m); m.compose(new THREE.Vector3(x + w / 2 + 1.6, 0.7, z), q, new THREE.Vector3(1.2, 1.4, d + 2)); hedge.current!.setMatrixAt(i * 2 + 1, m); });
    plot.current!.instanceMatrix.needsUpdate = true; if (plot.current!.instanceColor) plot.current!.instanceColor.needsUpdate = true; hedge.current!.instanceMatrix.needsUpdate = true; }, [cells, pre, seed]);
  const res = React.useMemo(() => [new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), new THREE.MeshLambertMaterial({ color: pre === "winter" ? "#9aaa9e" : pre === "night" ? "#14241a" : "#3f6a2a" })] as const, [pre]);
  return <><instancedMesh ref={plot} args={[res[0], res[1], cells.length]} receiveShadow />
    <instancedMesh ref={hedge} args={[res[0], res[2], cells.length * 2]} /></>;
};
// clustered wildflowers (red poppies, blue cornflowers, yellow, white) like the reference foregrounds
const Blooms: React.FC<{ area: [number, number, number, number]; n: number; seed: number; avoid?: (x: number, z: number) => boolean; dim?: boolean }> = ({ area, n, seed, avoid, dim }) => {
  const head = React.useRef<THREE.InstancedMesh>(null), stem = React.useRef<THREE.InstancedMesh>(null);
  const pts = React.useMemo(() => { const o: [number, number, number, number][] = []; for (let c = 0; c < n; c++) { const cx = area[0] + hsh(c, seed) * (area[1] - area[0]), cz = area[2] + hsh(c, seed + 1) * (area[3] - area[2]), col = Math.floor(hsh(c, seed + 2) * 4);
      for (let j = 0; j < 9; j++) { const x = cx + (hsh(c * 9 + j, seed + 3) - 0.5) * 2.6, z = cz + (hsh(c * 9 + j, seed + 4) - 0.5) * 2.6; if (avoid && avoid(x, z)) continue; o.push([x, z, col, 0.45 + hsh(c * 9 + j, seed + 5) * 0.4]); } } return o; }, [n, seed, area.join()]);
  React.useLayoutEffect(() => { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), cols = ["#e8302a", "#3a6fe0", "#ffd23a", "#fff6e8"].map((h) => new THREE.Color(h).multiplyScalar(dim ? 0.7 : 1));
    pts.forEach(([x, z, c, h], i) => { m.compose(new THREE.Vector3(x, h, z), q, new THREE.Vector3(0.16, 0.12, 0.16)); head.current!.setMatrixAt(i, m); head.current!.setColorAt(i, cols[c]); m.compose(new THREE.Vector3(x, h / 2, z), q, new THREE.Vector3(0.025, h, 0.025)); stem.current!.setMatrixAt(i, m); });
    head.current!.instanceMatrix.needsUpdate = true; if (head.current!.instanceColor) head.current!.instanceColor.needsUpdate = true; stem.current!.instanceMatrix.needsUpdate = true; }, [pts, dim]);
  const res = React.useMemo(() => [new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial(), new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: "#3f7a2a" })] as const, []);
  return <><instancedMesh ref={head} args={[res[0], res[1], pts.length]} /><instancedMesh ref={stem} args={[res[2], res[3], pts.length]} /></>;
};
// dirt path with two wheel-less foot ruts and a grassy centre line
const DirtPath: React.FC<{ pts: [number, number][]; pre?: Pre; w?: number }> = ({ pts, pre = "day", w = 3.2 }) => (<group>{pts.slice(0, -1).map(([ax, az], i) => { const [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az) + 0.4, a = Math.atan2(bx - ax, bz - az), mx = (ax + bx) / 2, mz = (az + bz) / 2;
  return <group key={i} position={[mx, 0, mz]} rotation={[0, a, 0]}><Box p={[0, 0.03, 0]} s={[w, 0.05, L]} color={pre === "winter" ? "#cfc6b6" : pre === "night" ? "#3a3428" : "#b8956a"} line={0} />
    {[-0.55, 0.55].map((x) => <Box key={x} p={[x * w * 0.5, 0.06, 0]} s={[0.35, 0.03, L]} color={pre === "night" ? "#2a2418" : "#9a7a52"} line={0} />)}<Box p={[0, 0.07, 0]} s={[0.4, 0.04, L]} color={pre === "winter" ? "#b8c8bc" : "#7aa040"} line={0} /></group>; })}</group>);
// woven wattle fence along a polyline
const Fence: React.FC<{ pts: [number, number][] }> = ({ pts }) => (<group>{pts.slice(0, -1).map(([ax, az], i) => { const [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), a = Math.atan2(bx - ax, bz - az), n = Math.max(2, Math.round(L / 1.4));
  return <group key={i} position={[ax, 0, az]} rotation={[0, a, 0]}>{Array.from({ length: n + 1 }, (_, j) => <Cyl key={j} p={[0, 0.6, (j / n) * L]} rt={0.07} h={1.2} color="#6a4a2a" line={1} />)}
    {[0.45, 0.85].map((y) => <Box key={y} p={[0, y, L / 2]} s={[0.1, 0.22, L]} color="#8a6a3a" line={1} />)}</group>; })}</group>);
// recurring gag: little blue bird, its nest grows over the film
const Bird: React.FC<{ p: V3; t: number; s?: number; fly?: number; rotY?: number }> = ({ p, t, s = 1, fly = 0, rotY = 0 }) => { const hop = fly ? 0 : Math.max(0, Math.sin(t * 5)) * 0.08, flap = fly ? Math.sin(t * 28) * 0.9 : Math.sin(t * 3) * 0.08;
  return (<group position={[p[0], p[1] + hop, p[2]]} rotation={[0, rotY + Math.sin(t * 1.3) * 0.4, 0]} scale={s}>
    <Ball p={[0, 0.3, 0]} r={0.28} s={[1.25, 1, 1]} color="#3a7be0" /><Ball p={[0.05, 0.25, 0.12]} r={0.18} s={[1.2, 1, 1]} color="#fff4e0" /><Ball p={[0.26, 0.5, 0]} r={0.18} color="#3a7be0" />
    <mesh position={[0.47, 0.5, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.06, 0.16, 8]} /><meshLambertMaterial color="#f2a020" /></mesh>
    {[1, -1].map((sd) => <mesh key={sd} position={[0.34, 0.56, sd * 0.11]}><sphereGeometry args={[0.035, 8, 6]} /><meshBasicMaterial color="#0b0d1a" /></mesh>)}
    {[1, -1].map((sd) => <group key={"w" + sd} position={[0, 0.38, sd * 0.2]} rotation={[sd * (0.3 + flap), 0, 0]}><Ball p={[-0.05, 0, sd * 0.12]} r={0.16} s={[1.4, 0.35, 1]} color="#2a5fbf" /></group>)}
    <Ball p={[-0.32, 0.36, 0]} r={0.12} s={[1.4, 0.3, 0.8]} color="#2a5fbf" /></group>); };
const Nest: React.FC<{ p: V3; t: number; k?: number; chicks?: number }> = ({ p, t, k = 1, chicks = 0 }) => k <= 0 ? null : (<group position={p} scale={k}>
  <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.42, 0.16, 6, 14]} /><meshLambertMaterial color="#8a6a3a" /></mesh>
  {Array.from({ length: 10 }, (_, i) => <Box key={i} p={[Math.sin(i * 1.9) * 0.4, 0.14, Math.cos(i * 1.9) * 0.4]} s={[0.6, 0.04, 0.04]} rot={[0, i * 0.7, 0.2]} color="#a07a44" line={0} />)}
  {Array.from({ length: chicks }, (_, i) => <group key={"c" + i} position={[(i - 1) * 0.2, 0.22 + Math.max(0, Math.sin(t * 9 + i * 2)) * 0.06, 0]}><Ball p={[0, 0.1, 0]} r={0.11} color="#ffd84a" /><mesh position={[0.1, 0.16, 0]} rotation={[0, 0, -Math.PI / 2 + Math.sin(t * 9 + i) * 0.3]}><coneGeometry args={[0.035, 0.08, 6]} /><meshLambertMaterial color="#f2a020" /></mesh></group>)}
</group>);
// spider web that grows (time passing gag)
const Web: React.FC<{ p: V3; k: number; s?: number; rotY?: number }> = ({ p, k, s = 1, rotY = 0 }) => k <= 0 ? null : (<group position={p} rotation={[0, rotY, 0]} scale={s * k}>
  {Array.from({ length: 8 }, (_, i) => <Box key={i} p={[Math.cos(i * 0.785) * 0.5, Math.sin(i * 0.785) * 0.5, 0]} s={[1.0, 0.012, 0.012]} rot={[0, 0, i * 0.785]} color="#f4f8ff" line={0} />)}
  {[0.18, 0.32, 0.46, 0.6, 0.74].map((r) => <mesh key={r}><torusGeometry args={[r * 0.7, 0.006, 4, 8]} /><meshBasicMaterial color="#f4f8ff" /></mesh>)}
  <Ball p={[0.12, 0.2, 0.02]} r={0.06} color="#1a1a22" /></group>);
// HengeTop: local frame of the front lintel (bird + nest sit there in several scenes)
const OnLintel: React.FC<{ p?: V3; s?: number; children: React.ReactNode; x?: number; i?: number }> = ({ p = HG, s = HS, children, x = 0, i = 0 }) => (<group position={p} scale={s}><group rotation={[0, ((i + 0.5) / 30) * Math.PI * 2, 0]}><group position={[x, 5.05, 15]} scale={1 / s * 1.3}>{children}</group></group></group>);

/* ---------------- overlays (big top text = OK per user; kept steady after the pop-in) ---------------- */
const txt: React.CSSProperties = { position: "absolute", width: "100%", textAlign: "center", fontFamily: "Inter, Arial", fontWeight: 900, lineHeight: 1.08, color: "#fff", WebkitTextStroke: "10px #0b0d1a", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,.35)", letterSpacing: "0.03em", wordSpacing: "0.2em" };
const Ov: React.FC<{ t: number; a: number; b: number; top?: number; children: React.ReactNode }> = ({ t, a, b, top = 150, children }) => {
  const k = seg(t, a, a + 0.3) * (1 - seg(t, b - 0.3, b)); if (k <= 0) return null;
  return <div style={{ ...txt, top: top * 0.42, opacity: k, transformOrigin: "50% 0", transform: `scale(${0.6 * (0.85 + 0.15 * seg(t, a, a + 0.3))})` }}>{children}</div>;
};
const Strike: React.FC<{ t: number; a: number; w?: number }> = ({ t, a, w = 300 }) => { const k = seg(t, a, a + 0.22); if (k <= 0) return null; return <div style={{ position: "absolute", left: "50%", top: "50%", width: w * k, height: 18, background: "#e8302a", border: "4px solid #0b0d1a", borderRadius: 9, transform: "translate(-50%,-50%) rotate(-10deg)" }} />; };
const cnt = (t: number, a: number, b: number, v0: number, v1: number) => Math.round(lerp(v0, v1, seg(t, a, b))).toLocaleString("en-US");

const Sea0 = () => <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}><planeGeometry args={[600, 600]} /><meshBasicMaterial color="#4f8fc4" /></mesh>;
const HG: V3 = [0, 0, 0]; // monument centre
const HS = 1.25;          // monument scale (sarsen ~5.1 units tall, people ~2.4)
const avoidHenge = (x: number, z: number) => Math.hypot(x, z) < 24 * HS;

/* =========================== SCENES =========================== */
// S1 hook — dawn, fly in low over the grass toward the stones, tourist turns to us
const S1 = ({ t, f }: Ctx) => (<>
  <Env t={t} pre="dawn" /><Plain t={t} pre="dawn" clear={22 * HS} />
  <Cam t={t} keys={kf(0, [[0, [10, 3.4, 70], [0, 3, 0]], [0.55, [6, 3.2, 42], [0, 3.6, 0]], [1, [4, 3.2, 32], [0, 4.5, 0], 44]])} />
  <Stonehenge p={HG} s={HS} />
  <Person p={[5, 0, 30]} h={2.6} look={tourist} f={f} pose={{ ...moodAt(t, [[0, "doubt"], [1.2, "shock"]]), arms: "point", armK: seg(t, 0.6, 1.1), lookX: -0.4, flip: true }} />
  <Dust t={t} n={20} area={[30, 6, 40]} color="rgba(255,230,180,.9)" />
</>);
// S2 Merlin levitates a sarsen with glowing magic
const S2 = ({ t, f }: Ctx) => { const [a] = span(1), k = seg(t, a + 0.2, a + 1.6); return (<>
  <Env t={t} pre="dusk" /><Plain t={t} pre="dusk" clear={8} cz={-4} trees={110} />
  <Cam t={t} keys={kf(1, [[0, [-3, 2.2, 13], [1, 3.2, 0]], [1, [3, 2.8, 11], [0.5, 3.6, 0], 44]])} />
  <Person p={[-2.6, 0, 2.5]} h={2.6} look={merlin} f={f} pose={{ mood: "cunning", arms: "up", armK: 0.7 + 0.3 * Math.sin(t * 5), lookX: 0.6, lookY: 0.4 }} />
  <Stone p={[2.6, 1.2 + k * 3.2 + Math.sin(t * 2) * 0.2, -1]} s={[2.1, 4.1, 1.1]} rot={[0.1 * Math.sin(t), t * 0.3, 0.15]} seed={4} />
  <Glow p={[2.6, 2.6 + k * 3, -1]} r={4} color="rgba(140,120,255,1)" o={0.5 * k} />
  {Array.from({ length: 14 }, (_, i) => { const a2 = t * 2 + i * 0.45; return <Glow key={i} p={[2.6 + Math.sin(a2) * 2.2, 1 + ((t * 0.8 + i * 0.13) % 1) * 6, -1 + Math.cos(a2) * 2.2]} r={0.25} color="rgba(200,180,255,1)" o={0.9} />; })}
  <Stone p={[-6, 2.05, -6]} s={[2.1, 4.1, 1.1]} seed={8} /><Stone p={[6, 2.05, -8]} s={[2.1, 4.1, 1.1]} seed={9} />
</>); };
// S3 Druids circle with torches at night
const S3 = ({ t, f }: Ctx) => (<>
  <Env t={t} pre="night" /><Plain t={t} pre="night" clear={24 * HS} />
  <Cam t={t} keys={orbit(2, [0, 0, 32], 17, 5.5, 0.35, -0.3, 3.4)} />
  <Stonehenge p={HG} s={HS} />
  {Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + 0.3, r = 5.5; return <Person key={i} p={[Math.sin(a) * r, 0, 32 + Math.cos(a) * r]} h={2.4} look={druid(i)} f={f + i * 9} pose={{ mood: i % 2 ? "deadpan" : "proud", arms: "up", armK: 0.5 + 0.5 * Math.sin(t * 2.2 + i), holdR: { kind: "torch" }, ...life(t, i) }} />; })}
  <Campfire p={[0, 0, 32]} t={t} s={1.2} light={16} />
</>);
// S4 UFO beams up a stone
const S4 = ({ t, f }: Ctx) => { const [a] = span(3); return (<>
  <Env t={t} pre="night" /><Plain t={t} pre="night" clear={24 * HS} avoid={(x, z) => z > 22 && Math.abs(x) < 18} />
  <Cam t={t} keys={kf(3, [[0, [14, 3, 50], [0, 7, 24]], [1, [8, 2.4, 46], [0, 8, 24], 50]])} />
  <Stonehenge p={HG} s={HS} />
  <UFO p={[0, 15 + Math.sin(t * 1.5) * 0.4, 26]} t={t} beam={1} s={1.4} />
  <Stone p={[0, 1.5 + seg(t, a, a + 2) * 7, 26]} s={[2.1, 4.1, 1.1]} rot={[0.3 * t, 0.5 * t, 0]} seed={31} />
  <Person p={[7, 0, 34]} h={2.4} look={believer} f={f} pose={{ mood: "terrified", arms: "head", armK: 1, lookX: -0.6, lookY: 0.6, sweat: 0.8 }} />
</>); };
// S5 "the real answer is even more amazing" — tourist turns, grins; push in on the stones in morning light
const S5 = ({ t, f }: Ctx) => { const [a] = span(4); return (<>
  <Env t={t} pre="day" /><Plain t={t} clear={22 * HS} />
  <Cam t={t} keys={kf(4, [[0, [-4, 2.4, 13], [0, 2.8, 0]], [1, [-1.5, 2.2, 10], [0, 2.9, 0], 42]])} />
  <Stonehenge p={[6, 0, -26]} s={HS} />
  <Person p={[0, 0, 4]} h={3.0} look={tourist} f={f} pose={{ ...moodAt(t, [[a, "doubt"], [a + 1.0, "grin"]]), arms: t > a + 1 ? "point" : "chest", armK: 1, lookX: t > a + 1 ? 0.6 : -0.2 }} />
</>); };
// S6 aerial: the whole monument on the green plain
const S6 = ({ t }: Ctx) => (<>
  <Env t={t} pre="day" /><Plain t={t} clear={0} n={20000} area={[-130, 130, -150, 90]} avoid={(x, z) => Math.hypot(x, z) < 34} trees={260} aerial={520} />
  <Cam t={t} keys={orbit(5, HG, 70, 34, 0.9, 0.25, 0, 48, 5)} />
  <Stonehenge p={HG} s={HS} />
  {Array.from({ length: 10 }, (_, i) => <Pig key={i} p={[40 + (i % 4) * 3, 0, -10 + Math.floor(i / 4) * 3]} rotY={i} t={t} s={0.0001} />)}
</>);
// S7 taller than two people standing on each other's shoulders
const S7 = ({ t, f }: Ctx) => { const [a] = span(6), up = seg(t, a + 0.6, a + 1.4); return (<>
  <Env t={t} pre="day" /><Plain t={t} clear={22 * HS} />
  <Cam t={t} keys={kf(6, [[0, [3, 2.4, 14], [0, 3.6, 0]], [1, [5, 3.2, 12], [0, 4.4, 0], 50]])} />
  <Trilithon p={[0, 0, -1.5]} h={7.3 * HS * 0.8} w={2.6} seed={11} />
  <Person p={[-0.3, 0, 1.5]} h={2.8} look={folk(1)} f={f} pose={{ mood: "strain", arms: "up", armK: 1, sweat: 0.6, squash: -0.05 }} />
  <Person p={[-0.3, 2.35 * up, 1.45]} h={2.8} look={folk(2)} f={f} pose={{ mood: "terrified", arms: "up", armK: 0.6 + 0.4 * Math.sin(t * 6), lookY: 0.6 }} />
  <Person p={[4, 0, 3]} h={2.6} look={tourist} f={f} pose={{ mood: "shock", arms: "head", armK: 1, lookX: -0.7, lookY: 0.5 }} />
</>); };
// S8 25 tons = 4 elephants (giant seesaw)
const S8 = ({ t, f }: Ctx) => { const [a, b] = span(7), el = seg(t, T(61), T(61) + 1.2), tilt = lerp(0.2, 0, el); return (<>
  <Env t={t} pre="day" /><Plain t={t} clear={16} />
  <Cam t={t} keys={kf(7, [[0, [0, 4, 26], [0, 3, 0]], [0.5, [3, 5, 24], [0, 3.4, 0]], [1, [-2, 5.5, 25], [0, 3.6, 0], 50]])} />
  <Box p={[0, 0.8, 0]} s={[1.4, 1.6, 1.4]} color="#7a5a3a" line={3} />
  <group position={[0, 1.7, 0]} rotation={[0, 0, tilt]}>
    <Box p={[0, 0, 0]} s={[22, 0.35, 2.2]} color="#8a5c34" line={3} />
    <Stone p={[-8.5, 1.1, 0]} s={[4.2, 1.8, 1.6]} seed={5} taper={1} />
    {el > 0 ? [0, 1, 2, 3].map((i) => <group key={i} position={[4.4 + i * 1.9, 0.2 + (1 - seg(t, T(61) + i * 0.25, T(61) + i * 0.25 + 0.5)) * 8, (i % 2) * 0.4 - 0.2]}><Elephant p={[0, 0, 0]} rotY={Math.PI} s={0.55} t={t} /></group>) : null}
  </group>
  <Person p={[-3, 0, 5]} h={2.6} look={folk(3)} f={f} pose={{ ...moodAt(t, [[a, "doubt"], [T(61), "shock"]]), arms: "head", armK: 1, ...life(t, 2) }} />
  {void b}
</>); };
// S9 lintels: "like the roof of a giant's house" — low wide angle inside the circle looking up, a giant puppet peeks over
const S9 = ({ t, f }: Ctx) => { const [a, b] = span(8), g = seg(t, lerp(a, b, 0.55), lerp(a, b, 0.8)); return (<>
  <Env t={t} pre="day" /><Plain t={t} clear={22 * HS} />
  <Cam t={t} keys={kf(8, [[0, [3, 1.2, 8], [0, 6, -16]], [1, [-1, 1.4, 6], [1, 7, -16], 56]], 1)} />
  <Stonehenge p={HG} s={HS} />
  <OnLintel i={15} x={0.6}><Bird p={[0, 0, 0]} t={t} rotY={Math.PI / 2} s={1.4} /></OnLintel>
  <Person p={[-2.2, 0, -1]} h={2.4} look={tourist} f={f} pose={{ mood: g > 0.5 ? "shock" : "smile", arms: g > 0.5 ? "head" : "point", armK: 1, lookY: 0.8, flip: true, ...life(t, 2) }} />
</>); };
// S10 nobody could explain it — scholars scratching heads
const S10 = ({ t, f }: Ctx) => (<>
  <Env t={t} pre="day" /><Plain t={t} clear={22 * HS} />
  <Cam t={t} keys={kf(9, [[0, [10, 2.8, 36], [1, 3.4, 22]], [1, [4, 2.6, 34], [0.5, 3.4, 22], 44]])} />
  <Stonehenge p={HG} s={HS} />
  {[[-2.4, 25, writer], [0.6, 26, arch2], [3.4, 24.6, folk(5)]].map(([x, z, lk], i) => <Person key={i} p={[x as number, 0, z as number]} h={2.5} look={lk as Look} f={f + i * 7} pose={{ mood: (["doubt", "worry", "frustrated"] as const)[i], arms: i === 1 ? "shrug" : "head", armK: 0.7 + 0.3 * Math.sin(t * 3 + i), ...life(t, i) }} />)}
</>);
// S11 medieval writer by candle -> stones fly over the sea from Ireland
const S11 = ({ t, f }: Ctx) => { const [a, b] = span(10), m = lerp(a, b, 0.42), fly = seg(t, m, b); return (<>
  {t < m ? <>
    <Env t={t} pre="night" clouds={0} />
    <Cam t={t} keys={kf(10, [[0, [0, 2.6, 7], [0, 2.2, 0]], [0.42, [1.2, 2.4, 5.5], [0, 2.2, 0], 44]])} />
    <Box p={[0, 1.0, 0]} s={[3.2, 0.2, 1.6]} color="#7a4e28" line={3} /><Box p={[0, 0.5, 0]} s={[2.8, 1.0, 1.3]} color="#5a3a1e" line={2} />
    <Box p={[0, 4, -2.2]} s={[10, 8, 0.3]} color="#6a5a4a" line={2} /><Box p={[0, 0, 0]} s={[10, 0.05, 10]} color="#4a3a2a" line={0} />
    <Box p={[0.2, 1.12, 0.1]} s={[1.2, 0.03, 0.8]} color="#efe2c0" line={1} />
    <Cyl p={[-1.1, 1.35, -0.2]} rt={0.08} h={0.5} color="#f4ecd8" line={1} /><Glow p={[-1.1, 1.75, -0.2]} r={0.9} color="rgba(255,190,90,1)" o={0.7} /><pointLight position={[-1.1, 1.9, 0]} intensity={8} distance={8} color="#ffb060" />
    <Person p={[0.6, 0, 1.0]} h={2.6} look={writer} f={f} pose={{ mood: "cunning", holdR: { kind: "paper" }, arms: "hold", armK: 1, lookY: -0.3, headTilt: Math.sin(t * 2) * 0.08 }} />
  </> : <>
    <Env t={t} pre="dusk" />
    <Ocean t={t} y={0} />
    <Cam t={t} keys={kf(10, [[0.42, [-16, 9, 30], [-4, 11, -6]], [1, [-6, 10, 28], [4, 12, -6], 50]], 1)} />
    <Hill cx={-260} cz={-420} h={40} r={140} size={600} /><Hill cx={300} cz={-460} h={46} r={160} size={600} />
    {[0, 1, 2, 3].map((i) => { const k = clamp(fly * 1.3 - i * 0.12), x = lerp(-34, 30, k); return <group key={i}><Stone p={[x, 10 + Math.sin(k * Math.PI) * 6 + i * 1.6, -4 + i * 3]} s={[2.1, 4.1, 1.1]} rot={[t * 0.4 + i, t * 0.3, 0.3]} seed={i + 50} /><Glow p={[x, 10 + Math.sin(k * Math.PI) * 6 + i * 1.6, -4 + i * 3]} r={3.4} color="rgba(160,140,255,1)" o={0.35} /></group>; })}
    <Person p={[-10, 10 + Math.sin(t * 2) * 0.4, 2]} h={2.6} look={merlin} f={f} pose={{ mood: "laugh", arms: "up", armK: 1 }} />
  </>}
</>); };
// S12 Druid temple ceremony (day, mist)
const S12 = ({ t, f }: Ctx) => (<>
  <Env t={t} pre="sunset" /><Plain t={t} pre="sunset" clear={22 * HS} />
  <Cam t={t} keys={orbit(11, HG, 34, 24, -0.5, 0.2, 0, 48)} />
  <Stonehenge p={HG} s={HS} />
  {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2, r = 4.5 + (i % 2) * 1.2; return <Person key={i} p={[Math.sin(a) * r, 0, Math.cos(a) * r]} h={2.6} look={druid(i)} f={f + i * 5} pose={{ mood: (["proud", "smile", "deadpan", "cunning"] as const)[i % 4], arms: "up", armK: 0.5 + 0.5 * Math.sin(t * 3 + i * 0.8), ...life(t, i) }} />; })}
</>);
// S13 "Druids came 2,000 years too late": druid arrives at an already-old mossy ruin, scratches head
const S13 = ({ t, f }: Ctx) => { const [a, b] = span(12), w = walk(t, a, lerp(a, b, 0.6), [-12, 32], [-4, 26]); return (<>
  <Env t={t} pre="day" /><Plain t={t} clear={22 * HS} path={[[-24, 50], [-13, 33], [-5, 25], [-1, 21]]} />
  <Cam t={t} keys={kf(12, [[0, [-16, 3.4, 40], [-3, 3.4, 22]], [1, [-10, 3, 37], [-3, 3.4, 22], 44]])} />
  <Stonehenge p={HG} s={HS} ruin />
  <Person p={w.p} h={2.4} look={druid(2)} f={f} pose={{ ...moodAt(t, [[a, "smile"], [lerp(a, b, 0.62), "gulp"]]), walk: w.walk, speed: w.speed, flip: w.flip, arms: t > lerp(a, b, 0.62) ? "head" : "down", armK: 1 }} />
</>); };
// S14 today: believer with a laptop, then UFO over the stones
const S14 = ({ t, f }: Ctx) => { const [a, b] = span(13), m = T(144) - 0.05; return (<>
  {t < m ? <>
    <Env t={t} pre="night" clouds={0} />
    <Cam t={t} keys={kf(13, [[0, [0, 2.6, 8], [0, 2.2, 0]], [(m - a) / (b - a), [1.5, 2.3, 6], [0, 2.2, 0], 44]])} />
    <Box p={[0, 0, 0]} s={[14, 0.05, 14]} color="#3a3048" line={0} /><Box p={[0, 4, -3]} s={[14, 8, 0.3]} color="#2a3050" line={2} />
    <Box p={[0, 1.0, 0]} s={[3.4, 0.16, 1.6]} color="#5a4a3a" line={3} />{[-1.4, 1.4].map((x) => <Box key={x} p={[x, 0.5, 0]} s={[0.15, 1.0, 1.3]} color="#4a3a2a" line={2} />)}
    <Box p={[0, 1.4, -0.3]} s={[1.5, 0.9, 0.06]} rot={[-0.2, 0, 0]} color="#1a1a22" line={2} /><Box p={[0, 1.4, -0.26]} s={[1.35, 0.78, 0.02]} rot={[-0.2, 0, 0]} color="#7af0a0" line={0} />
    <Glow p={[0, 1.5, 0.2]} r={2.2} color="rgba(120,255,170,1)" o={0.35} /><pointLight position={[0, 1.6, 0.6]} intensity={6} distance={6} color="#80ffb0" />
    <Person p={[0, 0, 1.5]} h={2.6} look={believer} f={f} pose={{ mood: "cunning", arms: "hold", armK: 1, lookY: -0.2, ...life(t, 3) }} />
  </> : <>
    <Env t={t} pre="night" /><Plain t={t} pre="night" clear={22 * HS} />
    <Cam t={t} keys={kf(13, [[(m - a) / (b - a), [20, 4, 40], [0, 8, 0]], [1, [14, 3, 34], [0, 10, 0], 52]])} />
    <Stonehenge p={HG} s={HS} />
    <UFO p={[0, 18 + Math.sin(t * 2) * 0.5, 0]} t={t} beam={seg(t, m, m + 0.6)} s={1.8} />
  </>}
</>); };
// S15 forget legends, look at evidence: archaeologist with magnifier walks in; Merlin + UFO fly off
const S15 = ({ t, f }: Ctx) => { const [a, b] = span(14), off = seg(t, a + 0.3, a + 1.6), w = walk(t, a, b, [6, 10], [1, 8]); return (<>
  <Env t={t} pre="day" /><Plain t={t} clear={22 * HS} />
  <Cam t={t} keys={kf(14, [[0, [0, 2.8, 22], [0, 3, 0]], [1, [2, 2.4, 17], [1, 2.6, 4], 44]])} />
  <Stonehenge p={[0, 0, -16]} s={HS} />
  <Person p={[-4 - off * 20, off * 12, 6]} h={2.4} look={merlin} f={f} pose={{ mood: "shock", arms: "up", armK: 1 }} />
  <UFO p={[5 + off * 30, 8 + off * 20, -2]} t={t} beam={0} s={1.0} />
  <Person p={w.p} h={2.6} look={arch1} f={f} pose={{ mood: "proud", walk: w.walk, speed: w.speed, flip: w.flip, arms: "point", armK: 0.6, lookX: -0.3 }} />
</>); };
// S16 clues in the ground, stones, bones: excavation trench
const S16 = ({ t, f }: Ctx) => { const [a, b] = span(15); return (<>
  <Env t={t} pre="day" /><Plain t={t} avoid={(x, z) => Math.abs(x) < 7.5 && Math.abs(z - 2) < 3.2} />
  <Cam t={t} keys={kf(15, [[0, [8, 6, 16], [0, 0.5, 2]], [0.5, [3, 4.5, 12], [0, 0.4, 2]], [1, [-4, 4, 11], [0, 0.4, 2], 44]], 1.1)} />
  <Stonehenge p={[0, 0, -40]} s={HS} />
  <Box p={[0, -0.25, 2]} s={[10, 0.5, 4]} color="#8a6a42" line={2} /><Box p={[0, -0.2, 2]} s={[9.4, 0.42, 3.4]} color="#b89a6a" line={1} />
  {[[-5.6, 2], [5.6, 2]].map(([x, z], i) => <Ball key={i} p={[x, 0.3, z]} r={1.1} s={[1, 0.4, 2.2]} color="#c9a878" />)}
  <AntlerPick p={[-2, 0.1, 2.4]} rot={[Math.PI / 2, 0, 0.6]} s={1.2} /><BonePile p={[2.4, -0.05, 1.6]} n={14} />
  <HammerStone p={[0.6, 0.12, 2.8]} /><Stone p={[-0.8, 0.25, 1.4]} s={[1.2, 0.5, 0.7]} seed={3} color={BLUE} taper={1} />
  {[[-3, 4.4, arch1, "proud"], [3.4, 4.6, sci, "smile"], [0.4, 5.2, arch2, "doubt"]].map(([x, z, lk, m], i) => <Person key={i} p={[x as number, 0, z as number]} h={2.4} look={lk as Look} f={f + i * 4} pose={{ mood: m as any, arms: i === 2 ? "point" : "hold", armK: 0.6 + 0.4 * Math.sin(t * 4 + i), lean: 0.2, ...life(t, i) }} />)}
  {void a}{void b}
</>); };
// S17 not built in a day: timelapse — sun sweeps, the monument grows
const S17 = ({ t }: Ctx) => { const [a, b] = span(16), k = seg(t, a, b); return (<>
  <Env t={t} pre="day" to="night" k={0.5 - 0.5 * Math.cos(Math.min(k * 3, 2.98) * Math.PI * 2)} /><Plain t={t} clear={0} avoid={avoidHenge} />
  {k > 0.86 ? <OnLintel><Nest p={[0, 0, 0]} t={t} k={seg(k, 0.86, 0.96)} /><Bird p={[0.1, 0.2, 0]} t={t} /></OnLintel> : null}
  <Cam t={t} keys={orbit(16, HG, 44, 16, -0.6, 0.4, 3, 48)} />
  <Ditch r={55 * HS} dug={1} />
  <Stonehenge p={HG} s={HS} built={k} ditch={false} />
  {Array.from({ length: 12 }, (_, i) => <Glow key={i} p={[Math.sin(i * 2.4) * 30, 1.5, Math.cos(i * 2.4) * 30]} r={0.8} color="rgba(255,240,200,1)" o={0.4 * (1 - k)} />)}
</>); };
// S18 the ditch dug with deer-antler picks (5,000 years ago)
const S18 = ({ t, f }: Ctx) => { const [a, b] = span(17), dug = lerp(0.35, 0.8, seg(t, a, b)); return (<>
  <Env t={t} pre="day" /><Plain t={t} area={[-60, 60, 20, 100]} avoid={(x, z) => Math.abs(Math.hypot(x, z) - 55 * HS) < 4.5} />
  <Cam t={t} keys={kf(17, [[0, [0, 18, 92], [0, 0, 60]], [0.4, [6, 5, 82], [2, 1, 66]], [1, [12, 3.2, 78], [6, 1.4, 66], 46]])} />
  <Ditch r={55 * HS} dug={dug} />
  {Array.from({ length: 7 }, (_, i) => { const ang = 0.05 + i * 0.07, r = 55 * HS, x = Math.sin(ang) * r, z = Math.cos(ang) * r; const sw = Math.sin(t * 6 + i * 1.3);
    return <group key={i}><Person p={[x, 0, z + 1.2]} h={2.3} look={folk(i)} f={f + i * 6} pose={{ mood: (["strain", "tired", "proud", "strain", "grin", "tired", "strain"] as const)[i], arms: sw > 0 ? "up" : "down", armK: 1, lean: 0.25 + 0.15 * sw, sweat: 0.4, ...life(t, i) }} />
      <AntlerPick p={[x + 0.7, 0.9 + sw * 0.6, z + 1.0]} rot={[0, 0, -1.2 + sw * 0.9]} s={0.9} /></group>; })}
  {Array.from({ length: 4 }, (_, i) => <Person key={"c" + i} p={[2 + i * 2.5, 0, 72 + (i % 2) * 2]} h={2.2} look={folk(i + 3)} f={f} pose={{ mood: "smile", holdR: { kind: "bucket" }, walk: t * 3 + i, speed: 0.8, lookX: 0.3 }} />)}
  {void a}{void b}
</>); };
// S19 raising a sarsen with ropes + A-frame
const S19 = ({ t, f }: Ctx) => { const [a, b] = span(18), k = seg(t, a + 0.4, b - 0.4), ang = lerp(1.2, 0, k); return (<>
  <Env t={t} pre="day" /><Plain t={t} clear={16} />
  <Cam t={t} keys={kf(18, [[0, [2, 3.4, 16], [-4, 2.8, 1]], [1, [-2, 3, 14], [-4, 3.2, 1], 48]])} />
  <Stone p={[-6, 2.6, -2]} s={[2.6, 5.2, 1.3]} seed={20} /><Stone p={[6, 2.6, -2]} s={[2.6, 5.2, 1.3]} seed={21} />
  <group position={[0, 0, 0]} rotation={[0, 0, ang]}><Stone p={[0, 2.6, 0]} s={[2.6, 5.2, 1.3]} seed={22} /></group>
  {Array.from({ length: 7 }, (_, i) => { const d = k * 3; return <Person key={i} p={[-4 - i * 1.0 - d, 0, 3 + (i % 2) * 0.8]} h={2.3} look={folk(i)} f={f + i * 4} pose={{ ...haul(t, i, d), flip: true }} />; })}
  <Cyl p={[lerp(-3.4, -5, k), lerp(3.2, 2.2, k), 1.7]} rt={0.05} h={9} rot={[0.3, 0, Math.PI / 2 - lerp(0.62, 0.3, k)]} color="#c9a878" line={1} />
  <Person p={[4, 0, 4]} h={2.3} look={folk(5)} f={f} pose={{ mood: "proud", arms: "point", armK: 1, lookX: -0.5 }} />
</>); };
// S20 same time as the Great Pyramid: split world, Stonehenge left / pyramid right
const S20 = ({ t, f }: Ctx) => (<>
  <Env t={t} pre="day" />
  <Plain t={t} area={[-70, 0, -90, 40]} clear={22 * HS} cx={-26} fields={false} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[60, 0.02, -100]}><planeGeometry args={[120, 400]} /><meshLambertMaterial color="#e8c890" /></mesh>
  <Cam t={t} keys={kf(19, [[0, [0, 14, 70], [0, 6, -10]], [1, [0, 12, 60], [0, 7, -10], 52]])} />
  <Stonehenge p={[-26, 0, -10]} s={HS} />
  <Pyramid p={[34, 0, -40]} base={48} h={32} n={20} built={0.9} rotY={Math.PI / 4} />
  {[0, 1, 2].map((i) => <Person key={i} p={[20 + i * 2, 0, 6]} h={2.4} look={{ skin: "#b07445", body: "#f2ead8", outfit: "shirt", hair: "none", shoe: "#8a6a42" }} f={f + i * 4} pose={{ ...haul(t, i, t * 1.2), flip: false }} />)}
  {[0, 1, 2].map((i) => <Person key={"b" + i} p={[-12 - i * 2, 0, 8]} h={2.4} look={folk(i)} f={f + i * 7} pose={{ ...haul(t, i, t * 1.2), flip: true }} />)}
</>);
// S21 two kinds of stone: sarsen giant vs bluestone (static labels)
const S21 = ({ t, f }: Ctx) => { const [a] = span(20), b2 = T(244); return (<>
  <Env t={t} pre="day" /><Plain t={t} clear={12} />
  <Cam t={t} keys={kf(20, [[0, [0, 4, 15], [0, 4, 0]], [1, [3, 4.4, 13], [-0.6, 4.6, 0], 48]], 1.3)} />
  <Stone p={[-2.8, 3.2, 0]} s={[2.6, 6.4, 1.4]} seed={41} /><Bluestone p={[2.8, 0, 0]} h={2.6} seed={42} />
  <Sign p={[-2.8, 7.4, 0.4]} s={[3.0, 0.8]} text="SARSEN" bg="#fff4d8" size={110} /><Sign p={[2.8, 3.4, 0.4]} s={[3.2, 0.8]} text="BLUESTONE" bg="#dfeaf6" size={100} />
  <Person p={[0.2, 0, 3]} h={2.4} look={arch1} f={f} pose={{ ...moodAt(t, [[a, "smile"], [b2, "proud"]]), arms: "point", armK: 1, lookX: t > b2 ? -0.7 : 0.7 }} />
</>); };
// S22 2020 lab: core sample -> map: West Woods 25 km
const S22 = ({ t, f }: Ctx) => { const [a, b] = span(21), m = T(262); const k = seg(t, m, m + 1.6); return (<>
  {t < m ? <>
    <Env t={t} pre="day" clouds={0} />
    <Cam t={t} keys={kf(21, [[0, [0, 2.8, 8], [0, 1.8, 0]], [(m - a) / (b - a), [1.6, 2.4, 6.2], [0, 1.6, 0], 44]])} />
    <Box p={[0, 0, 0]} s={[16, 0.05, 14]} color="#dfe6ee" line={0} /><Box p={[0, 4, -3]} s={[16, 8, 0.3]} color="#eef3f8" line={2} />
    <Box p={[0, 1.0, 0]} s={[4.2, 0.18, 1.8]} color="#f4f6fa" line={3} />{[-1.9, 1.9].map((x) => <Box key={x} p={[x, 0.5, 0]} s={[0.15, 1.0, 1.5]} color="#c8ccd4" line={2} />)}
    <Cyl p={[0, 1.4, 0.1]} rt={0.12} h={0.75} rot={[0, 0, Math.PI / 2]} color={SARSEN} line={2} />
    <Box p={[-1.4, 1.5, -0.2]} s={[0.5, 0.8, 0.5]} color="#3a6fd8" line={2} /><Cyl p={[1.3, 1.35, 0]} rt={0.18} h={0.5} color="#bfe8ff" line={2} />
    {[[-1.6, sci, "doubt"], [1.6, sci2, "shock"]].map(([x, lk, m2], i) => <Person key={i} p={[x as number, 0, 1.4]} h={2.5} look={lk as Look} f={f + i * 5} pose={{ ...moodAt(t, [[a, "doubt"], [lerp(a, m, 0.6), m2 as string]]), arms: "hold", armK: 1, lean: 0.15, ...life(t, i) }} />)}
  </> : <>
    <Env t={t} pre="day" clouds={0} />
    <Cam t={t} keys={kf(21, [[(m - a) / (b - a), [3.6, 28, 12.6], [3.6, 0, 10.4], 46], [1, [3.6, 20, 12], [3.6, 0, 10.4], 46]])} />
    <Sea0 /><BritainMap p={[0, 0, 0]} s={30} routes={[{ pts: [MAPS.WESTWOODS, MAPS.STONEHENGE], k, color: "#ffd24a" }]} dots={[[MAPS.STONEHENGE, "#ff5a4a"], [MAPS.WESTWOODS, "#ffd24a"]]} labels={[["STONEHENGE", [0.6, 0.9]]]} />
  </>}
</>); };
// S23 bluestones: mystery, 2-5 tons
const S23 = ({ t, f }: Ctx) => { const [a] = span(22); return (<>
  <Env t={t} pre="day" /><Plain t={t} clear={22 * HS} cz={-36} avoid={(x, z) => Math.abs(x) < 4 && Math.abs(z) < 2.5} />
  <Cam t={t} keys={kf(22, [[0, [-6, 1.6, 10], [0, 1.6, 0]], [1, [-2, 1.4, 7], [0, 1.6, 0], 44]])} />
  <Stonehenge p={[0, 0, -36]} s={HS} ditch={false} avenue={false} />
  {[-2.4, 0, 2.4].map((x, i) => <Bluestone key={i} p={[x, 0, -1 - Math.abs(x) * 0.3]} h={2.6 - i * 0.2} seed={60 + i} rot={[0, i * 0.3, 0]} />)}
  <Person p={[2.2, 0, 2.2]} h={2.4} look={arch2} f={f} pose={{ ...moodAt(t, [[a, "doubt"], [T(280), "shock"]]), arms: "chest", armK: 1, ...life(t, 1), lookX: -0.6 }} />
</>); };
// S24 map: Preseli Hills (Wales) -> Stonehenge, 200+ km
const S24 = ({ t }: Ctx) => { const [a, b] = span(23), k = seg(t, T(296), T(296) + 2.4); return (<>
  <Env t={t} pre="day" clouds={0} />
  <Cam t={t} keys={kf(23, [[0, [0.3, 34, 13.5], [0.3, 0, 11], 46], [1, [0.3, 26, 13], [0.3, 0, 11], 46]])} />
  <Sea0 /><BritainMap p={[0, 0, 0]} s={34} routes={[{ pts: [MAPS.WALES, [0.48, 0.79], [0.56, 0.81], MAPS.STONEHENGE], k, color: "#7fd0ff" }]} dots={[[MAPS.STONEHENGE, "#ff5a4a"], [MAPS.WALES, "#7fd0ff"]]} labels={[["STONEHENGE", [0.64, 0.9]], ["PRESELI HILLS", [0.34, 0.84]]]} />
  {void a}{void b}
</>); };
// S25 the ancient quarries in Wales: rock pillars, wedges, hammerstones, archaeologists
const S25 = ({ t, f }: Ctx) => (<>
  <Env t={t} pre="day" /><Plain t={t} clear={10} cz={-2} seed={8} />
  <Cam t={t} keys={kf(24, [[0, [8, 3, 14], [0, 2.5, -2]], [1, [-6, 2.6, 12], [0, 2.4, -2], 46]], 1.1)} />
  <Outcrop p={[0, 0, -6]} n={18} seed={4} />
  {[[-2, 0.15, 0.5], [1.4, 0.15, 1.2], [3.2, 0.15, 0.2]].map(([x, y, z], i) => <Box key={i} p={[x, y, z]} s={[0.25, 0.25, 0.6]} rot={[0, i, 0.4]} color="#8a5c34" line={2} />)}
  {[[-0.6, 1.4], [2.2, 2.2], [-3, 1.8]].map(([x, z], i) => <HammerStone key={i} p={[x, 0.2, z]} s={1.1} />)}
  <Person p={[-3.6, 0, 3.4]} h={2.4} look={arch1} f={f} pose={{ mood: "proud", arms: "point", armK: 1, ...life(t, 0), lookX: 0.5 }} />
  <Person p={[3.8, 0, 3.6]} h={2.4} look={arch2} f={f} pose={{ mood: "smile", holdR: { kind: "paper" }, arms: "hold", armK: 1, ...life(t, 2) }} />
</>);
// S26 Welsh stone circle taken down; community "moves house" with its monument
const S26 = ({ t, f }: Ctx) => { const [a, b] = span(25), m = T(343) - 0.05, gone = seg(t, lerp(a, m, 0.55), m); return (<>
  <Env t={t} pre="day" /><Plain t={t} clear={0} seed={11} avoid={(x, z) => Math.hypot(x, z + 4) < 9 || (Math.abs(z - 5) < 2.4 && x > -40)} />
  <Cam t={t} keys={t < m ? kf(25, [[0, [0, 9, 26], [0, 1.6, -4]], [(m - a) / (b - a), [8, 6, 20], [0, 1.6, -2]]]) : kf(25, [[(m - a) / (b - a), [14, 4, 18], [0, 1.6, 4]], [1, [20, 3.2, 14], [6, 1.6, 4], 46]])} />
  {Array.from({ length: 12 }, (_, i) => { const ang = (i / 12) * Math.PI * 2, x = Math.sin(ang) * 6, z = Math.cos(ang) * 6 - 4, down = clamp(gone * 12 - i);
    return t < m ? <Bluestone key={i} p={[x, 0, z]} h={2.4} seed={i + 70} rot={[down * 1.45, ang, 0]} /> : null; })}
  {t > m ? Array.from({ length: 9 }, (_, i) => { const d = (t - m) * 1.6 + i * 2.2, x = 10 - d; return i % 3 === 0 ? <StoneSledge key={i} p={[x, 0, 5]} rotY={Math.PI} L={2.6} color={BLUE} ropeL={2.4} ropes={1} />
    : <Person key={i} p={[x - 1.5, 0, 5 + (i % 2) * 1.4 - 0.7]} h={2.2} look={folk(i)} f={f + i * 5} pose={{ mood: (["smile", "proud", "grin", "tired"] as const)[i % 4], walk: d * WALK, speed: 0.9, flip: true, holdR: i % 3 === 2 ? { kind: "bucket" } : undefined, ...life(t, i) }} />; }) : null}
  {t > m ? <Pig p={[13 - (t - m) * 1.6, 0, 6.4]} rotY={Math.PI} t={t} walk={t} s={0.8} /> : null}
  {t < m ? [0, 1, 2].map((i) => <Person key={"w" + i} p={[-3 + i * 3, 0, 6]} h={2.2} look={folk(i + 2)} f={f} pose={{ mood: (["worry", "proud", "smile"] as const)[i], arms: "point", armK: 0.5, lookY: 0.2, ...life(t, i) }} />) : null}
  {void b}
</>); };
// S27 2024 Altar Stone from far north Scotland, 700 km
const S27 = ({ t }: Ctx) => { const [a, b] = span(26), m = T(364) - 0.05, k = seg(t, T(374), T(374) + 2.4); return (<>
  {t < m ? <>
    <Env t={t} pre="day" /><Plain t={t} clear={22 * HS} />
    <Cam t={t} keys={kf(26, [[0, [0, 14, 30], [0, 0, 0]], [(m - a) / (b - a), [0, 9, 18], [0, 0, -3], 46]])} />
    <Stonehenge p={HG} s={HS} />
    <Glow p={[0, 1, -4]} r={5} color="rgba(255,90,70,1)" o={0.45 + 0.2 * Math.sin(t * 6)} />
  </> : <>
    <Env t={t} pre="day" clouds={0} />
    <Cam t={t} keys={kf(26, [[(m - a) / (b - a), [5, 20, 15.5], [5, 0, 13.5], 46], [1, [0, 66, 1], [0, 0, -1], 46]], 1)} />
    <Sea0 /><BritainMap p={[0, 0, 0]} s={34} routes={[{ pts: [MAPS.SCOTLAND, [0.46, 0.3], [0.42, 0.5], [0.5, 0.66], MAPS.STONEHENGE], k, color: "#ff8a5a" }]} dots={[[MAPS.STONEHENGE, "#ff5a4a"], [MAPS.SCOTLAND, "#ff8a5a"]]} labels={[["STONEHENGE", MAPS.STONEHENGE], ["SCOTLAND", MAPS.SCOTLAND]]} />
  </>}
</>); };
// S28 no wheels / no metal tools / no horses: three objects pop and get crossed (X are 3D bars, static)
const S28 = ({ t, f }: Ctx) => { const [a] = span(27), w1 = T(390), w2 = T(392), w3 = T(395); const X: React.FC<{ p: V3; k: number }> = ({ p, k }) => k > 0 ? <group position={p} scale={k}>{[0.8, -0.8].map((r) => <Box key={r} p={[0, 0, 0.6]} s={[4.2, 0.5, 0.3]} rot={[0, 0, r]} color="#e8302a" line={3} />)}</group> : null; return (<>
  <Env t={t} pre="day" /><Plain t={t} clear={16} />
  <Cam t={t} keys={kf(27, [[0, [0, 3.4, 20], [0, 2.4, 0]], [1, [0, 3.0, 17], [0, 2.4, 0], 48]], 1.15)} />
  <Wheel p={[-6, 2.2, 0]} r={1.6} spin={t * 2} /><X p={[-6, 2.2, 0.4]} k={seg(t, w1 + 0.3, w1 + 0.55)} />
  {t > w2 - 0.2 ? <><MetalAxe p={[0, 1.6, 0]} rot={[0, 0, -0.4]} s={1.3} /><X p={[0, 2, 0.4]} k={seg(t, w2 + 0.35, w2 + 0.6)} /></> : null}
  {t > w3 - 0.2 ? <><Horse p={[6, 0, -0.5]} rotY={-0.4} t={t} s={0.9} /><X p={[6, 2.2, 1]} k={seg(t, w3 + 0.4, w3 + 0.65)} /></> : null}
  <Person p={[3, 0, 6]} h={2.4} look={folk(2)} f={f} pose={{ ...moodAt(t, [[a, "doubt"], [w3 + 0.5, "worry"]]), arms: "shrug", armK: 1, ...life(t, 0) }} />
</>); };
// S29 experiment: ten people pull a one-ton stone over timber rails
const S29 = ({ t, f }: Ctx) => { const [a, b] = span(28), d = (t - a) * 1.4; return (<>
  <Env t={t} pre="day" /><Plain t={t} avoid={(x, z) => Math.abs(z) < 4 && x > -40 && x < 40} />
  <Rails p={[0, 0, 0]} L={60} />
  <Cam t={t} keys={kf(28, [[0, [-10 + 0, 3, 14], [0, 1.4, 0]], [1, [-6 + (b - a) * 1.4, 3.2, 12], [(b - a) * 1.4 + 2, 1.4, 0], 46]])} />
  <StoneSledge p={[-6 + d, 0.25, 0]} L={2.8} ropeL={10} />
  {Array.from({ length: 10 }, (_, i) => <Person key={i} p={[-1.5 + d + Math.floor(i / 2) * 1.9, 0.0, (i % 2 ? 1 : -1) * 0.95]} h={2.2} look={modern(i)} f={f + i * 3} pose={haul(t, i, d, i % 4 === 0 ? "grin" : "strain")} />)}
  <Person p={[8 + d * 0.3, 0, 4]} h={2.3} look={sci} f={f} pose={{ mood: "proud", holdR: { kind: "paper" }, arms: "hold", armK: 1, lookX: -0.4 }} />
</>); };
// S30 huge team of 200 hauling a 25-ton sarsen across the plain (instanced feel: many puppets in rows)
const S30 = ({ t, f }: Ctx) => { const [a, b] = span(29), d = (t - a) * 1.1; return (<>
  <Env t={t} pre="day" /><Plain t={t} avoid={(x, z) => Math.abs(z) < 8 && x > -30 && x < 70} />
  <Cam t={t} keys={kf(29, [[0, [-14, 3, 16], [0, 2, 0]], [0.45, [0, 10, 30], [14, 1, 0]], [1, [20, 26, 44], [22, 0, 0], 50]])} />
  <Rails p={[20, 0, 0]} L={90} />
  <StoneSledge p={[-4 + d, 0.25, 0]} L={6} ropeL={46} ropes={4} />
  {Array.from({ length: 56 }, (_, i) => { const row = i % 4, col = Math.floor(i / 4); return <Person key={i} p={[3 + d + col * 3.0, 0, (row - 1.5) * 1.6]} h={2.1} look={folk(i)} f={f + i * 2} pose={haul(t, i, d)} />; })}
  <Person p={[-8 + d, 0, 3]} h={2.3} look={folk(9)} f={f} pose={{ mood: "proud", arms: "up", armK: 0.6 + 0.4 * Math.sin(t * 4), lookX: 0.5 }} />
  {void b}
</>); };
// S31 bluestone on a raft along the river / coast
const S31 = ({ t, f }: Ctx) => { const [a] = span(30), d = (t - a) * 1.6; return (<>
  <Env t={t} pre="sunset" />
  <Plain t={t} pre="sunset" avoid={(x, z) => Math.abs(z) < 9} />
  <River x0={-120} x1={120} z={0} w={14} t={t} color="#4a7aa8" />
  <Cam t={t} keys={kf(30, [[0, [-14, 4, 16], [0, 1, 0]], [1, [-8 + d, 3.4, 13], [d, 1, 0], 46]])} />
  <Raft p={[-6 + d, 0.1, 0]} t={t} />
  {[0, 1, 2].map((i) => <Person key={i} p={[-7.8 + d + i * 1.8, 0.5, (i - 1) * 1.1]} h={2.0} look={folk(i + 1)} f={f + i * 6} pose={{ mood: (["strain", "proud", "tired"] as const)[i], holdR: { kind: "spear", angle: -0.5 }, arms: "hold", armK: 1, lean: 0.25 + 0.1 * Math.sin(t * 2.5 + i), ...life(t, i) }} />)}
</>); };
// S32 slow, heavy work; months: night camp beside a resting stone
const S32 = ({ t, f }: Ctx) => { const [a, b] = span(31), k = seg(t, a, b); return (<>
  <Env t={t} pre="dusk" to="night" k={seg(t, a, lerp(a, b, 0.55))} /><Plain t={t} pre="dusk" clear={9} />
  <Web p={[-6.4, 1.5, -2.4]} k={seg(k, 0.15, 0.85)} s={1.7} rotY={0.3} /><Cyl p={[-7.2, 1.2, -2.4]} rt={0.06} h={2.4} rot={[0, 0, 0.15]} color="#6a4a2a" line={1} />
  {[0, 1, 2, 3, 4].map((i) => <group key={"fl" + i} position={[-5.6 + i * 0.6, 1.25, -2.6 + (i % 2) * 0.4]} scale={seg(k, 0.3 + i * 0.1, 0.5 + i * 0.1)}><Cyl p={[0, 0.2, 0]} rt={0.02} h={0.4} color="#3f7a2a" line={0} /><Ball p={[0, 0.42, 0]} r={0.09} color={["#e8302a", "#ffd23a", "#3a6fe0", "#fff6e8", "#e8302a"][i]} /></group>)}
  <Cam t={t} keys={kf(31, [[0, [10, 2.6, 12], [0, 1.4, 0]], [1, [6, 2.2, 10], [0, 1.6, 0], 44]])} />
  <StoneSledge p={[-4, 0, -3]} L={4.5} ropeL={3} />
  <Campfire p={[0, 0, 0]} t={t} />
  {[[2.4, 1.4, "tired"], [-2.4, 1.8, "worry"], [0.4, 3.0, "tired"], [-1, -2.4, "frustrated"]].map(([x, z, m], i) => <Person key={i} p={[x as number, 0, z as number]} h={2.2} look={folk(i + 4)} f={f + i * 7} pose={{ mood: (k > 0.6 + i * 0.08 ? "tired" : m) as any, blind: i === 2 ? seg(k, 0.7, 0.8) : 0, arms: i === 3 ? "head" : "down", hunch: 0.4, ...life(t, i), lookX: -Math.sign(x as number) * 0.5 }} />)}
  <Ball p={[3, 0.35, -1]} r={0.4} s={[1.6, 0.6, 1]} color="#7a6a54" />
</>); };
// S33 "But who were these people?" — silhouettes against the dusk, camera rises
const S33 = ({ t, f }: Ctx) => (<>
  <Env t={t} pre="sunset" /><Plain t={t} pre="sunset" clear={22 * HS} />
  <Cam t={t} keys={kf(32, [[0, [0, 1.2, 30], [0, 3, 0]], [1, [0, 2.6, 26], [0, 4, 0], 46]])} />
  <Stonehenge p={HG} s={HS} />
  {Array.from({ length: 9 }, (_, i) => <Person key={i} p={[(i - 4) * 2.2, 0, 20 + (i % 2)]} h={2.4} look={folk(i)} f={f + i * 3} pose={{ mood: (["doubt", "smile", "proud", "deadpan"] as const)[i % 4], ...life(t, i) }} />)}
</>);
// S34 Durrington Walls aerial: hundreds of houses, smoke, river, the monument in the distance
const S34 = ({ t, f }: Ctx) => (<>
  <Env t={t} pre="day" /><Plain t={t} area={[-90, 90, -110, 50]} trees={180} avoid={(x, z) => Math.hypot(x, z) < 60} n={11000} />
  <River x0={-160} x1={160} z={46} w={10} t={t} />
  <Cam t={t} keys={kf(33, [[0, [0, 60, 110], [0, 0, 0], 48], [0.6, [20, 34, 70], [0, 0, -4]], [1, [24, 22, 52], [0, 0, -6], 48]])} />
  <Village area={[-55, 55, -50, 40]} n={46} t={t} />
  <DirtPath pts={[[0, 46], [2, 24], [0, 8]]} /><DirtPath pts={[[-50, -10], [-26, -4], [-9, -4]]} /><DirtPath pts={[[50, 6], [28, 2], [9, -2]]} />
  <Fence pts={[[-62, -56], [62, -56], [62, 42], [30, 44]]} /><Fence pts={[[-30, 44], [-62, 42], [-62, -56]]} />
  {[[-20, 10], [18, -20], [30, 24], [-36, -30]].map(([x, z], i) => <Campfire key={i} p={[x, 0, z]} t={t + i} s={0.8} light={4} />)}
  <TimberCircle p={[0, 0, -6]} rings={[5, 8, 11]} />
  <Stonehenge p={[-120, 0, -230]} s={HS} />
  {Array.from({ length: 16 }, (_, i) => { const r = 14 + (i % 5) * 7, a = i * 0.9 + t * 0.05; return <Person key={i} p={[Math.sin(a) * r, 0, Math.cos(a) * r]} h={2.2} look={folk(i)} f={f + i * 4} pose={{ mood: "smile", walk: t * 4 + i, speed: 0.8, flip: i % 2 === 0, holdR: i % 3 ? undefined : { kind: "bucket" } }} />; })}
</>);
// S35 inside a house: clay floor, hearth, wooden beds
const S35 = ({ t, f }: Ctx) => { const fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3); return (<>
  <Env t={t} pre="night" clouds={0} />
  <ambientLight intensity={0.25} color="#8a6a9a" />
  <pointLight position={[0, 1.6, 0]} intensity={42 * fl} distance={16} decay={1.6} color="#ff9a40" castShadow />
  <pointLight position={[4.6, 3.2, 5.5]} intensity={10} distance={9} color="#9ab8ff" />
  <Cam t={t} keys={kf(34, [[0, [0, 3.2, 9], [0, 1.4, 0]], [1, [2.5, 2.7, 7], [0, 1.4, -0.5], 50]], 1.05)} />
  <Box p={[0, 0, 0]} s={[13, 0.1, 13]} color="#b88a5a" line={0} />
  {Array.from({ length: 26 }, (_, i) => { const a2 = (i / 26) * Math.PI * 2; if (Math.cos(a2) > 0.55) return null; return <Cyl key={i} p={[Math.sin(a2) * 6.2, 2.3, Math.cos(a2) * 6.2 - 0.5]} rt={0.12} h={4.6} color={i % 2 ? "#6a4a2a" : "#7a5634"} line={1} />; })}
  {Array.from({ length: 6 }, (_, k) => <mesh key={"w" + k} position={[0, 0.5 + k * 0.7, -0.5]} rotation={[Math.PI / 2, 0, Math.PI * 0.68]}><torusGeometry args={[6.15, 0.18, 4, 40, Math.PI * 1.64]} /><meshLambertMaterial color={k % 2 ? "#8a6a3a" : "#9a7a46"} /></mesh>)}
  <mesh position={[0, 4.6, -0.5]}><coneGeometry args={[7.2, 3.6, 24, 1, true]} /><meshLambertMaterial color="#c8a050" side={THREE.DoubleSide} /></mesh>
  {[-1, 1].map((sd) => <Cyl key={sd} p={[sd * 2.6, 4.4, -0.5]} rt={0.1} h={6} rot={[0, 0, sd * 1.1]} color="#4a3220" line={1} />)}
  <Hearth p={[0, 0.05, 0]} t={t} s={1.3} /><Glow p={[0, 1, 0]} r={4.5} color="rgba(255,150,60,1)" o={0.45 * fl} />
  <BedBox p={[-4.2, 0, -3.6]} /><BedBox p={[4.2, 0, -3.6]} /><BedBox p={[-4.6, 0, 0]} rotY={Math.PI / 2} />
  {[[-4.2, -3.6], [4.2, -3.6]].map(([x, z], i) => <Ball key={"fur" + i} p={[x, 0.75, z]} r={0.9} s={[1.6, 0.25, 1]} color={i ? "#8a6a4a" : "#c8b8a0"} />)}
  {[[-2.2, -4.6], [-1.4, -4.9], [2.8, -4.7]].map(([x, z], i) => <Urn key={"u" + i} p={[x, 0, z]} s={1 + i * 0.2} />)}
  {[-1.2, -0.4, 0.4, 1.2].map((x, i) => <group key={"herb" + i} position={[x, 3.4 - Math.abs(x) * 0.1 + Math.sin(t * 1.2 + i) * 0.03, -3.2]}><Cyl p={[0, 0.3, 0]} rt={0.015} h={0.6} color="#3a2a1a" line={0} /><Ball p={[0, -0.1, 0]} r={0.22} s={[0.8, 1.4, 0.8]} color={["#5a8a3a", "#8aa04a", "#a07a3a", "#6a9a4a"][i]} /></group>)}
  <Cyl p={[0, 3.6, -0.5]} rt={0.05} h={2.4} color="#3a2a1a" line={0} /><Dust t={t} n={14} area={[2, 3, 2]} color="rgba(255,200,140,.8)" />
  {[[-2.6, 1.6, "smile"], [2.4, 1.8, "laugh"], [0.2, 3.2, "grin"]].map(([x, z, m], i) => <Person key={i} p={[x as number, 0, z as number]} h={2.3} look={folk(i + 1)} f={f + i * 5} pose={{ mood: m as any, arms: i === 1 ? "chest" : i === 0 ? "hold" : "down", holdR: i === 0 ? { kind: "cup" } : undefined, armK: 1, ...life(t, i), lookX: -Math.sign(x as number) * 0.4 }} />)}
  <Pig p={[3.6, 0, -1.4]} rotY={-2} t={t} s={0.6} />
</>); };
// S36 village life while the stones go up
const S36 = ({ t, f }: Ctx) => (<>
  <Env t={t} pre="day" /><Plain t={t} avoid={(x, z) => Math.hypot(x, z) < 26} />
  <Cam t={t} keys={kf(35, [[0, [-16, 5, 26], [0, 1.5, 0]], [1, [10, 5, 26], [0, 1.5, 0], 50]])} />
  <Village area={[-30, 30, -26, 8]} n={12} t={t} seed={5} />
  <DirtPath pts={[[-40, 14], [-10, 12], [12, 13], [44, 10]]} /><Fence pts={[[-32, -30], [-32, 6]]} /><Fence pts={[[32, 6], [32, -30]]} />
  {[[-12, 6], [10, 4]].map(([x, z], i) => <group key={"hp" + i}><Campfire p={[x, 0, z]} t={t + i} s={0.7} light={4} /><Urn p={[x + 1.6, 0, z + 0.4]} s={1.2} /><Urn p={[x + 2.3, 0, z - 0.5]} s={0.9} /></group>)}
  {[[-6, 24, "laugh", { kind: "bucket" }], [-2.5, 26, "grin", undefined], [2, 25, "proud", { kind: "spear", angle: 0.2 }], [5.5, 26.5, "smile", undefined]].map(([x, z, m, hold], i) => <Person key={"fg" + i} p={[x as number + (t - C[35]) * 0.7, 0, z as number]} h={2.4} look={folk(30 + i)} f={f + i * 9} pose={{ mood: m as any, walk: (t - C[35]) * 0.7 * WALK * 3 + i, speed: 0.6, holdR: hold as any, ...life(t, i + 3) }} />)}
  <Stonehenge p={[40, 0, -120]} s={HS} />
  {Array.from({ length: 12 }, (_, i) => { const w = walk(t, C[35] + (i % 4) * 0.2, C[36], [-14 + i * 2.4, 12 - (i % 3) * 3], [-10 + i * 2.2, 10 - (i % 3) * 3 + (i % 2 ? 2 : -2)]); return <Person key={i} p={w.p} h={2.2} look={folk(i)} f={f + i * 5} pose={{ mood: (["smile", "laugh", "grin", "proud"] as const)[i % 4], walk: w.walk, speed: w.speed, flip: w.flip, holdR: i % 3 === 0 ? { kind: "bucket" } : undefined, ...life(t, i) }} />; })}
  {[0, 1, 2, 3].map((i) => <Pig key={"p" + i} p={[-6 + i * 3 + Math.sin(t + i) * 0.6, 0, 16 + (i % 2)]} rotY={Math.sin(t * 0.5 + i)} t={t} walk={t * 0.8 + i} s={0.7} />)}
</>);
// S37 enormous parties: night feast, fires, then huge bone piles (mostly pigs)
const S37 = ({ t, f }: Ctx) => { const [a, b] = span(36), m = T(531) - 0.05; return (<>
  <Env t={t} pre="night" /><Plain t={t} pre="night" clear={18} />
  <Cam t={t} keys={t < m ? kf(36, [[0, [0, 4, 22], [0, 2, 0]], [(m - a) / (b - a), [6, 3.4, 18], [0, 2, 0], 48]]) : kf(36, [[(m - a) / (b - a), [-4, 3, 8], [1, 0.6, 0]], [1, [-1, 2.4, 6], [1, 0.6, 0], 44]])} />
  <Campfire p={[0, 0, 0]} t={t} s={1.6} light={22} /><RoastSpit p={[6, 0, -3]} t={t} /><RoastSpit p={[-6, 0, -3]} t={t + 1} />
  {Array.from({ length: 12 }, (_, i) => { const ang = (i / 12) * Math.PI * 2, r = 4.2 + (i % 2) * 1.2; return <Person key={i} p={[Math.sin(ang) * r, Math.abs(Math.sin(t * 6 + i)) * 0.25, Math.cos(ang) * r]} h={2.2} look={folk(i)} f={f + i * 3} pose={{ mood: (["laugh", "grin", "smile"] as const)[i % 3], arms: "up", armK: 0.5 + 0.5 * Math.sin(t * 6 + i), walk: t * 5 + i, speed: 0.6 }} />; })}
  {t > m ? <><BonePile p={[1, 0, 0]} n={60} seed={4} /><BonePile p={[2.4, 0, -1]} n={40} seed={9} /></> : null}
</>); };
// S38 pigs killed in mid-winter + raised all over Britain (map with converging routes)
const S38 = ({ t }: Ctx) => { const [a, b] = span(37), m = T(553) - 0.05, k = seg(t, m + 0.6, b - 0.4); return (<>
  {t < m ? <>
    <Env t={t} pre="winter" /><Plain t={t} pre="winter" clear={10} />
    <Cam t={t} keys={kf(37, [[0, [6, 2.4, 12], [0, 1, 0]], [(m - a) / (b - a), [3, 2, 9], [0, 1, 0], 44]])} />
    {[0, 1, 2, 3, 4].map((i) => <Pig key={i} p={[-4 + i * 2, 0, (i % 2) * 1.4]} rotY={Math.sin(t + i) * 0.5} t={t} walk={t * 0.6 + i} s={0.9} />)}
    <Dust t={t} n={40} area={[20, 10, 14]} color="rgba(255,255,255,1)" fall />
  </> : <>
    <Env t={t} pre="day" clouds={0} />
    <Cam t={t} keys={kf(37, [[(m - a) / (b - a), [0, 70, 8], [0, 0, 5], 46], [1, [0, 64, 7.5], [0, 0, 5], 46]], 1)} />
    <Sea0 /><BritainMap p={[0, 0, 0]} s={34} routes={[{ pts: [MAPS.SCOTLAND, [0.5, 0.4], [0.58, 0.7], MAPS.STONEHENGE], k, color: "#ffd24a" }, { pts: [MAPS.WALES, MAPS.STONEHENGE], k, color: "#ffd24a" }, { pts: [[0.72, 0.5], [0.66, 0.7], MAPS.STONEHENGE], k, color: "#ffd24a" }, { pts: [[0.8, 0.8], MAPS.STONEHENGE], k, color: "#ffd24a" }]} dots={[[MAPS.STONEHENGE, "#ff5a4a"]]} labels={[["STONEHENGE", MAPS.STONEHENGE], ["SCOTLAND", MAPS.SCOTLAND], ["WALES", [0.38, 0.7]]]} />
  </>}
</>); };
// S39 families travel with their own pigs
const S39 = ({ t, f }: Ctx) => { const [a] = span(38), d = (t - a) * 1.5; return (<>
  <Env t={t} pre="day" /><Plain t={t} avoid={(x, z) => Math.abs(z) < 3} />
  <Box p={[0, 0.02, 0]} s={[200, 0.04, 3.4]} color="#b89a6a" line={0} />
  <Cam t={t} keys={kf(38, [[0, [-12 + 0, 2.6, 11], [0, 1.4, 0]], [1, [-8 + (span(38)[1] - a) * 1.5, 2.6, 10], [(span(38)[1] - a) * 1.5, 1.4, 0], 46]])} />
  {Array.from({ length: 8 }, (_, i) => { const x = -6 + d + i * 2.4; return i % 3 === 2 ? <Pig key={i} p={[x, 0, (i % 2) * 1.0 - 0.5]} t={t} walk={d * 1.1 + i} s={0.8} />
    : <Person key={i} p={[x, 0, (i % 2) * 1.0 - 0.5]} h={i % 4 === 3 ? 1.6 : 2.3} look={folk(i)} f={f + i * 4} pose={{ mood: (["smile", "grin", "proud", "laugh"] as const)[i % 4], walk: d * WALK + i, speed: 0.9, holdR: i % 4 === 1 ? { kind: "spear", angle: 0.2 } : undefined, ...life(t, i) }} />; })}
  <Stonehenge p={[60, 0, -110]} s={HS} />
</>); };
// S40 roasting, rubbish piles, half-eaten bones, the biggest party
const S40 = ({ t, f }: Ctx) => { const [a, b] = span(39), m1 = T(594) - 0.05, m2 = T(603) - 0.05; return (<>
  <Env t={t} pre={t < m2 ? "dusk" : "night"} /><Plain t={t} pre={t < m2 ? "dusk" : "night"} clear={22 * HS} cz={-44} avoid={(x, z) => Math.hypot(x - 1.5, z) < 4} />
  <Cam t={t} keys={t < m1 ? kf(39, [[0, [4, 2.6, 10], [0, 1.4, 0]], [(m1 - a) / (b - a), [1, 2.2, 8], [0, 1.4, 0], 44]]) : t < m2 ? kf(39, [[(m1 - a) / (b - a), [5, 3, 8], [2.4, 0.9, 0.5]], [(m2 - a) / (b - a), [6.5, 2.8, 7], [2.4, 0.9, 0.5], 44]]) : kf(39, [[(m2 - a) / (b - a), [0, 10, 0], [0, 3, -44]], [1, [6, 18, 12], [0, 2, -44], 50]])} />
  <Stonehenge p={[0, 0, -44]} s={HS} />
  <RoastSpit p={[0, 0, 0]} t={t} /><BonePile p={[3, 0, 0]} n={50} seed={6} />
  {[[-2, 1.6], [2, 2.2]].map(([x, z], i) => <Person key={i} p={[x, 0, z]} h={2.3} look={folk(i + 6)} f={f + i * 4} pose={{ mood: i ? "laugh" : "grin", holdR: { kind: "cup" }, arms: "hold", armK: 1, ...life(t, i) }} />)}
  {t > m2 ? Array.from({ length: 30 }, (_, i) => { const ang = (i / 30) * Math.PI * 2, r = 26 + (i % 3) * 3; return <group key={i}><Person p={[Math.sin(ang) * r, Math.abs(Math.sin(t * 6 + i)) * 0.3, Math.cos(ang) * r - 44]} h={2.2} look={folk(i)} f={f + i * 3} pose={{ mood: "laugh", arms: "up", armK: 1 }} />{i % 6 === 0 ? <Campfire p={[Math.sin(ang) * (r - 3), 0, Math.cos(ang) * (r - 3) - 44]} t={t + i} light={8} /> : null}</group>; }) : null}
</>); };
// S41 clever engineers: masons pound a sarsen with stone hammers (mauls)
const S41 = ({ t, f }: Ctx) => (<>
  <Env t={t} pre="day" /><Plain t={t} clear={12} />
  <Cam t={t} keys={kf(40, [[0, [6, 2.6, 10], [0, 1.4, 0]], [1, [-5, 2.4, 9], [0, 1.4, 0], 44]])} />
  <Stone p={[0, 0.7, 0]} s={[6.2, 1.4, 2.2]} seed={81} taper={1} />
  {Array.from({ length: 6 }, (_, i) => { const x = -2.4 + i * 1.0, hit = Math.sin(t * 9 + i * 1.6); return <group key={i}><Person p={[x, 0, 1.8 + (i % 2) * 0.5]} h={2.2} look={folk(i)} f={f + i * 3} pose={{ mood: (["strain", "proud", "grin"] as const)[i % 3], arms: hit > 0 ? "up" : "down", armK: 1, lean: 0.2 + 0.15 * hit }} />
    <HammerStone p={[x + 0.4, 1.6 + hit * 0.7, 1.4]} s={0.9} />{hit < -0.9 ? <Glow p={[x + 0.4, 1.45, 1.1]} r={0.6} color="rgba(255,240,200,1)" o={0.8} /> : null}</group>; })}
  <Dust t={t} n={18} area={[4, 2, 2]} color="rgba(230,225,210,.9)" />
</>);
// S42 mortise & tenon: lintel lowers onto pegs (exploded view)
const S42 = ({ t, f }: Ctx) => { const [a, b] = span(41), k = seg(t, lerp(a, b, 0.25), lerp(a, b, 0.8)); return (<>
  <Env t={t} pre="day" /><Plain t={t} clear={12} />
  <Cam t={t} keys={kf(41, [[0, [4, 7.6, 10], [0, 6, 0]], [1, [2, 7.2, 8], [0, 6.4, 0], 44]])} />
  <Stone p={[-2.2, 2.8, 0]} s={[2.0, 5.6, 1.2]} seed={90} taper={0.95} /><Stone p={[2.2, 2.8, 0]} s={[2.0, 5.6, 1.2]} seed={91} taper={0.95} />
  {[-2.2, 2.2].map((x) => <Cyl key={x} p={[x, 5.85, 0]} rt={0.32} rb={0.38} h={0.5} color="#d2c8b0" line={3} />)}
  <group position={[0, lerp(9.6, 6.1, k), 0]}>
    <Stone p={[0, 0, 0]} s={[6.6, 1.0, 1.2]} seed={92} taper={1} />
    {[-2.2, 2.2].map((x) => <mesh key={x} position={[x, -0.51, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.42, 20]} /><meshBasicMaterial color="#3a3226" /></mesh>)}
  </group>
  {k < 0.98 ? [-2.2, 2.2].map((x) => <Glow key={x} p={[x, 6.1, 0]} r={0.9} color="rgba(255,220,90,1)" o={0.7} />) : null}
  <Person p={[5, 0, 3]} h={2.4} look={folk(3)} f={f} pose={{ ...moodAt(t, [[a, "doubt"], [lerp(a, b, 0.8), "proud"]]), arms: "point", armK: 1, lookY: 0.6, lookX: -0.5 }} />
</>); };
// S43 tongue & groove: lintels lock end to end like a puzzle
const S43 = ({ t, f }: Ctx) => { const [a, b] = span(42), k = seg(t, lerp(a, b, 0.2), lerp(a, b, 0.75)); return (<>
  <Env t={t} pre="day" /><Plain t={t} clear={12} />
  <Cam t={t} keys={kf(42, [[0, [0, 8, 9], [0, 6, 0]], [1, [2, 7.8, 8], [0, 6, 0], 44]])} />
  {[-4.4, 0, 4.4].map((x, i) => <Stone key={i} p={[x, 2.8, 0]} s={[2.0, 5.6, 1.2]} seed={100 + i} taper={0.95} />)}
  <Stone p={[-2.2, 6.1, 0]} s={[4.3, 1.0, 1.2]} seed={110} taper={1} /><Box p={[-0.05, 6.1, 0]} s={[0.3, 0.5, 0.5]} color="#c8bea6" line={2} />
  <group position={[2.2 + (1 - k) * 4, 6.1 + (1 - k) * 0.6, 0]}><Stone p={[0, 0, 0]} s={[4.3, 1.0, 1.2]} seed={111} taper={1} /><mesh position={[-2.16, 0, 0.62]}><planeGeometry args={[0.32, 0.52]} /><meshBasicMaterial color="#3a3226" /></mesh></group>
  {k > 0.98 ? <Glow p={[0, 6.1, 0]} r={1.2} color="rgba(255,220,90,1)" o={0.8 * (1 - seg(t, lerp(a, b, 0.8), b))} /> : null}
  <Person p={[-5, 0, 3]} h={2.4} look={folk(4)} f={f} pose={{ ...moodAt(t, [[a, "cunning"], [lerp(a, b, 0.78), "laugh"]]), arms: "up", armK: seg(t, lerp(a, b, 0.75), lerp(a, b, 0.85)), lookY: 0.6, lookX: 0.5 }} />
</>); };
// S44 curved lintels: top-down slow spin of the perfect ring
const S44 = ({ t }: Ctx) => (<>
  <Env t={t} pre="day" /><Plain t={t} clear={0} avoid={avoidHenge} />
  <Cam t={t} keys={kf(43, [[0, [0.1, 52, 6], [0, 0, 0], 46], [1, [8, 40, 18], [0, 0, 0], 46]])} />
  <group rotation={[0, t * 0.08, 0]}><Stonehenge p={HG} s={HS} /><OnLintel><Nest p={[0, 0, 0]} t={t} chicks={2} /><Bird p={[0.5, 0.1, 0]} t={t} /></OnLintel></group>
</>);
// S45 summer solstice sunrise along the avenue
const S45 = ({ t, f }: Ctx) => { const [a, b] = span(44), k = seg(t, a, b); return (<>
  <Env t={t} pre="night" to="dawn" k={seg(t, a, lerp(a, b, 0.55))} /><Plain t={t} pre="dawn" clear={22 * HS} />
  <Cam t={t} keys={kf(44, [[0, [0, 2.6, -24], [0, 3.6, 40]], [1, [0, 3.0, -18], [0, 4.2, 40], 48]])} />
  <Stonehenge p={HG} s={HS} />
  <Glow p={[0, 2 + k * 10, 260]} r={60} color="rgba(255,220,140,1)" o={0.9} /><Glow p={[0, 2 + k * 10, 250]} r={18} color="rgba(255,250,220,1)" o={1} />
  {[-1, 0, 1].map((i) => <mesh key={i} position={[i * 3, 3, 60]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.4, 140]} /><meshBasicMaterial color="#ffe6a8" transparent opacity={0.18 * k} depthWrite={false} /></mesh>)}
  {[0, 1, 2].map((i) => <Person key={i} p={[-2 + i * 2, 0, -12]} h={2.3} look={folk(i + 2)} f={f + i * 4} pose={{ mood: (["proud", "smile", "laugh"] as const)[i], arms: "up", armK: seg(t, a + 0.8 + i * 0.2, a + 1.4 + i * 0.2), flip: false, ...life(t, i) }} />)}
  {void b}
</>); };
// S46 winter solstice sunset, frost; the great winter feast
const S46 = ({ t, f }: Ctx) => { const [a, b] = span(45); return (<>
  <Env t={t} pre="winter" to="dusk" k={seg(t, lerp(a, b, 0.3), b)} /><Plain t={t} pre="winter" clear={22 * HS} />
  <Cam t={t} keys={kf(45, [[0, [0, 3, 34], [0, 3, -60]], [1, [6, 3.4, 30], [0, 3.6, -60], 48]], 1.15)} />
  <Stonehenge p={HG} s={HS} />
  <Glow p={[-60, 10, -260]} r={50} color="rgba(255,190,120,1)" o={0.8} />
  {Array.from({ length: 10 }, (_, i) => <Person key={i} p={[-8 + i * 1.8, 0, 22 + (i % 2) * 1.4]} h={2.2} look={folk(i)} f={f + i * 4} pose={{ mood: (["smile", "laugh", "grin"] as const)[i % 3], arms: i % 3 === 0 ? "up" : "down", armK: 0.5 + 0.5 * Math.sin(t * 4 + i), ...life(t, i) }} />)}
  <Campfire p={[2, 0, 25]} t={t} light={8} /><RoastSpit p={[-6, 0, 26]} t={t} />
  <Dust t={t} n={40} area={[30, 12, 20]} color="rgba(255,255,255,1)" fall />
</>); };
// S47 place for the dead: urns in the chalk at dusk, respectful mourners
const S47 = ({ t, f }: Ctx) => (<>
  <Env t={t} pre="dusk" /><Plain t={t} pre="dusk" clear={22 * HS} />
  <Cam t={t} keys={kf(46, [[0, [6, 2.6, 30], [0, 0.6, 22]], [1, [2, 2.2, 28], [0, 0.6, 22], 44]])} />
  <Stonehenge p={HG} s={HS} />
  {Array.from({ length: 9 }, (_, i) => <group key={i}><Box p={[-4 + (i % 3) * 4, 0.02, 20 + Math.floor(i / 3) * 2]} s={[1.4, 0.04, 1.4]} color="#e6e0cc" line={1} /><Urn p={[-4 + (i % 3) * 4, 0, 20 + Math.floor(i / 3) * 2]} s={1.1} /></group>)}
  {[[-6, 25, "worry"], [6, 25.5, "tired"], [0, 26.5, "deadpan"]].map(([x, z, m], i) => <Person key={i} p={[x as number, 0, z as number]} h={2.3} look={folk(i + 3)} f={f + i * 4} pose={{ mood: m as any, arms: "chest", armK: 1, hunch: 0.3, lookY: -0.4 }} />)}
  {[-8, 8].map((x) => <Campfire key={x} p={[x, 0, 22]} t={t} s={0.5} light={5} />)}
</>);
// S48 living (timber circle) vs dead (stone circle): torch procession along the river
const S48 = ({ t, f }: Ctx) => { const [a, b] = span(47), m = T(772) - 0.05, d = seg(t, m, b); return (<>
  <Env t={t} pre="dusk" /><Plain t={t} pre="dusk" area={[-90, 90, -110, 40]} avoid={(x, z) => Math.hypot(x + 40, z) < 22 || Math.hypot(x - 40, z) < 26 || Math.abs(z - 16) < 6} />
  <River x0={-140} x1={140} z={16} w={8} t={t} color="#3a5a88" />
  <Cam t={t} keys={t < m ? kf(47, [[0, [-40, 14, 50], [-40, 2, 0]], [0.3, [-36, 12, 46], [-40, 2, 0]], [(m - a) / (b - a), [36, 14, 50], [40, 2, 0]]]) : kf(47, [[(m - a) / (b - a), [-30, 6, 34], [-20, 1.5, 16]], [1, [30, 6, 34], [24, 1.5, 16], 48]])} />
  <TimberCircle p={[-40, 0, 0]} rings={[5, 9, 13]} /><Stonehenge p={[40, 0, 0]} s={1.0} ditch={false} />
  {Array.from({ length: 14 }, (_, i) => { const x = lerp(-38, 34, clamp(d * 1.25 - i * 0.03)) - i * 2.2; return <Person key={i} p={[x, 0, 11 + (i % 2) * 1.3]} h={2.2} look={folk(i)} f={f + i * 3} pose={{ mood: (["proud", "deadpan", "smile"] as const)[i % 3], walk: x * WALK, speed: 0.9, holdR: i % 2 ? { kind: "torch" } : undefined, arms: "hold", armK: i % 2 ? 1 : 0 }} />; })}
</>); };
// S49 DNA: glowing helix rising out of a farmer's field, farmers with crops
const S49 = ({ t, f }: Ctx) => { const [a] = span(48), m = T(798); return (<>
  <Env t={t} pre="day" /><Plain t={t} clear={10} />
  <Cam t={t} keys={kf(48, [[0, [0, 5, 16], [0, 5, 0]], [1, [3, 3.4, 13], [0, 3.4, 0], 46]])} />
  <DNA p={[0, 5.4, 0]} t={t} s={0.9} />
  {t > m ? [[-4, 2, "proud"], [4, 2.5, "grin"], [-1.6, 4, "smile"]].map(([x, z, mo], i) => <Person key={i} p={[x as number, 0, z as number]} h={2.4} look={folk(i)} f={f + i * 5} pose={{ mood: mo as any, holdR: i === 1 ? { kind: "spear", angle: 0.2 } : undefined, arms: i === 0 ? "point" : "down", armK: 1, ...life(t, i) }} />) : null}
  {[...Array(8)].map((_, i) => <group key={"w" + i} position={[-7 + i * 2, 0, -3]}>{[0, 1, 2].map((j) => <Cyl key={j} p={[j * 0.3, 0.6, 0]} rt={0.03} h={1.2} color="#d8b850" line={1} />)}</group>)}
  {void a}
</>); };
// S50 Europe map: Turkey -> Britain over centuries; a little family walks across the map
const S50 = ({ t, f }: Ctx) => { const [a, b] = span(49), k = seg(t, a + 0.4, b - 0.6); return (<>
  <Env t={t} pre="day" clouds={0} />
  <Cam t={t} keys={kf(49, [[0, [3, 56, 4], [3, 0, 0], 46], [1, [-3, 50, 3.5], [-3, 0, 0], 46]], 1)} />
  <Sea0 /><EuropeMap p={[0, 0, 0]} s={44} k={k} />
  {[0, 1, 2].map((i) => { const x = lerp(15, -13, k) + i * 0.9, z = lerp(9, -10, k) + (i % 2) * 0.5; return <Person key={i} p={[x, 0.05, z]} h={1.6} look={folk(i)} f={f + i * 4} pose={{ mood: "smile", walk: k * 120 + i, speed: 0.9, flip: true }} />; })}
</>); };
// S51 So who built it? Not Merlin, not the Druids, not aliens — three cut-outs pop down one by one
const S51 = ({ t, f }: Ctx) => { const [a] = span(50), w1 = T(826), w2 = T(828), w3 = T(831); const drop = (w: number) => seg(t, w + 0.25, w + 0.6); return (<>
  <Env t={t} pre="day" /><Plain t={t} clear={22 * HS} />
  <Cam t={t} keys={kf(50, [[0, [0, 3, 30], [0, 3.4, 0]], [1, [0, 3.4, 26], [0, 3.4, 0], 46]])} />
  <Stonehenge p={[0, 0, -8]} s={HS} />
  <Person p={[-5, -drop(w1) * 4, 14]} h={2.6} look={merlin} f={f} pose={{ mood: t > w1 ? "shock" : "cunning", arms: "up", armK: 1 }} />
  <Person p={[0, -drop(w2) * 4, 14]} h={2.6} look={druid(1)} f={f} pose={{ mood: t > w2 ? "gulp" : "proud", arms: "up", armK: 0.6 }} />
  <UFO p={[5, 4 + drop(w3) * 20, 14]} t={t} beam={0} s={0.7} />
  {void a}
</>); };
// S52 built by farmers with antler picks, hammers, sledges, rope — everyone celebrates under the winter sun
const S52 = ({ t, f }: Ctx) => { const [a, b] = span(51), m = T(847) - 0.05; return (<>
  <Env t={t} pre={t < m ? "day" : "sunset"} /><Plain t={t} pre={t < m ? "day" : "sunset"} clear={22 * HS} n={11000} />
  <Cam t={t} keys={t < m ? kf(51, [[0, [8, 2.4, 39], [0, 1.4, 31]], [(m - a) / (b - a), [-6, 2.4, 39], [0, 1.4, 31], 46]]) : kf(51, [[(m - a) / (b - a), [0, 6, 46], [0, 4, 0]], [1, [0, 26, 74], [0, 3, 0], 52]])} />
  <Stonehenge p={HG} s={HS} />
  {t < m ? <>
    <AntlerPick p={[-4, 0.1, 32]} rot={[Math.PI / 2, 0, 0.6]} s={1.4} /><HammerStone p={[-1.6, 0.25, 33]} s={1.4} /><StoneSledge p={[2.8, 0, 31.4]} L={3} ropeL={2} />
    <Cyl p={[0, 0.12, 34.2]} rt={0.05} h={5} rot={[0, 0.4, Math.PI / 2]} color="#c9a878" line={1} />
    {[0, 1, 2].map((i) => <Person key={i} p={[-4 + i * 4, 0, 35.5]} h={2.4} look={folk(i)} f={f + i * 4} pose={{ mood: (["proud", "grin", "smile"] as const)[i], arms: "point", armK: 0.7, lookY: -0.3, ...life(t, i) }} />)}
  </> : Array.from({ length: 40 }, (_, i) => { const ang = (i / 40) * Math.PI * 2, r = 26 + (i % 3) * 2.4; return <Person key={i} p={[Math.sin(ang) * r, Math.abs(Math.sin(t * 5 + i)) * 0.3, Math.cos(ang) * r]} h={2.3} look={folk(i)} f={f + i * 3} pose={{ mood: (["laugh", "grin", "proud", "smile"] as const)[i % 4], arms: "up", armK: 0.6 + 0.4 * Math.sin(t * 5 + i) }} />; })}
  {void b}
</>); };
// S53 5,000 years later: modern ruin at golden hour, tourists, slow pull back into the sky
const S53 = ({ t, f }: Ctx) => { const [a, b] = span(52), fl = T(876); return (<>
  <Env t={t} pre="sunset" to="dusk" k={seg(t, lerp(a, b, 0.6), b + 0.3)} /><Plain t={t} pre="sunset" clear={22 * HS} />
  <Cam t={t} keys={kf(52, [[0, [4.5, 6.6, 26.5], [1.9, 6.4, 18.6], 46], [0.35, [6, 5, 34], [1.5, 4.5, 18], 46], [0.7, [-4, 8, 44], [0, 3, 0]], [1, [0, 22, 64], [0, 3, 0], 50]], 1)} />
  <Stonehenge p={HG} s={HS} ruin />
  <OnLintel><Nest p={[0, 0, 0]} t={t} chicks={3} /><Bird p={[0.55, 0.1, 0.1]} t={t} /></OnLintel>
  <Person p={[2.6, 0, 25.5]} h={2.4} look={tourist} f={f} pose={{ ...moodAt(t, [[a, "smile"], [fl - 0.2, "laugh"]]), arms: "hold", armK: 1, item: { kind: "box", color: "#22242c", w: 0.5, h: 0.35 }, lookY: 0.7, lookX: -0.2, flip: true }} />
  {t > fl && t < fl + 0.25 ? <><Glow p={[2.4, 2.2, 24.8]} r={3} color="rgba(255,255,255,1)" o={1 - seg(t, fl, fl + 0.25)} /><pointLight position={[2.4, 2.4, 24.6]} intensity={40} distance={14} color="#ffffff" /></> : null}
  {Array.from({ length: 6 }, (_, i) => <Person key={i} p={[-12 + i * 3.2 - (i > 3 ? 4 : 0), 0, 24 + (i % 2) * 2]} h={2.3} look={modern(i)} f={f + i * 5} pose={{ mood: (["smile", "proud", "grin"] as const)[i % 3], arms: i % 2 ? "point" : "down", armK: 1, ...life(t, i), lookX: -0.3 }} />)}
</>); };

const SC = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30, S31, S32, S33, S34, S35, S36, S37, S38, S39, S40, S41, S42, S43, S44, S45, S46, S47, S48, S49, S50, S51, S52, S53];
const TR = ["ghost", "whip", "zoom", "whip", "flash", "ghost", "zoom", "whip", "ghost", "zoom", "whip", "ghost", "zoom", "whip", "flash", "ghost", "zoom", "ghost", "whip", "zoom", "ghost", "whip", "ghost", "zoom", "whip", "ghost", "flash", "zoom", "whip", "ghost", "zoom", "ghost", "ghost", "flash", "zoom", "ghost", "whip", "ghost", "zoom", "ghost", "whip", "zoom", "ghost", "whip", "flash", "ghost", "ghost", "zoom", "flash", "ghost", "zoom", "whip", "ghost"] as const;
const BG = SC.map(() => "#cfe2f6");

export const Stonehenge169: React.FC<{ noCaptions?: boolean; only?: number }> = ({ noCaptions, only }) => {
  const f = useCurrentFrame(), t = f / useVideoConfig().fps, D = HENGE_DUR;
  const black = seg(t, D - 0.7, D);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SC.map((S, i) => (only !== undefined && only !== i) ? null : <Scene key={i} first={i === 0} start={C[i]} end={C[i + 1]} bg={BG[i]} trans={TR[i] as any}>{(c) => <S {...c} />}</Scene>)}
      <Grade t={t} shaft={false} tint="rgba(255,196,130,.07)" /><div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 60%, rgba(30,10,0,.28) 100%)" }} />
      {/* ---- big top overlays ---- */}
      <Ov t={t} a={0.2} b={C[1]} top={110}><div style={{ fontSize: 70 }}>WHO REALLY BUILT</div><div style={{ fontSize: 110, color: "#ffd24a" }}>STONEHENGE?</div></Ov>
      <Ov t={t} a={T(9)} b={C[2]} top={140}><div style={{ fontSize: 110, color: "#b8a8ff" }}>MERLIN?</div></Ov>
      <Ov t={t} a={T(14)} b={C[3]} top={140}><div style={{ fontSize: 110, color: "#ffffff" }}>DRUIDS?</div></Ov>
      <Ov t={t} a={T(19)} b={C[4]} top={140}><div style={{ fontSize: 110, color: "#9cff9c" }}>ALIENS?</div></Ov>
      <Ov t={t} a={T(30)} b={C[6]} top={140}><div style={{ fontSize: 56 }}>SALISBURY PLAIN</div><div style={{ fontSize: 96, color: "#ffd24a" }}>ENGLAND</div></Ov>
      <Ov t={t} a={T(55) + 0.2} b={T(61) - 0.1} top={150}><div style={{ fontSize: 130, color: "#ffd24a" }}>~{cnt(t, T(55), T(58), 0, 25)} TONS</div></Ov>
      <Ov t={t} a={T(61) + 0.4} b={C[8]} top={150}><div style={{ fontSize: 100, color: "#ffd24a" }}>= 4 ELEPHANTS</div></Ov>
      <Ov t={t} a={T(92) + 0.2} b={T(100)} top={140}><div style={{ fontSize: 60 }}>THE MIDDLE AGES</div><div style={{ fontSize: 90, color: "#ffd24a" }}>~1136 AD</div></Ov>
      <Ov t={t} a={T(120)} b={C[13]} top={130}><div style={{ fontSize: 60 }}>THE DRUIDS CAME</div><div style={{ fontSize: 92, color: "#ffd24a" }}>~2,000 YEARS LATER</div></Ov>
      <Ov t={t} a={T(144)} b={C[14]} top={140}><div style={{ fontSize: 120, color: "#9cff9c" }}>ALIENS?!</div></Ov>
      <Ov t={t} a={T(168)} b={C[16]} top={140}><div style={{ fontSize: 60 }}>CLUES IN THE</div><div style={{ fontSize: 80, color: "#ffd24a" }}>GROUND, STONES & BONES</div></Ov>
      <Ov t={t} a={T(186)} b={C[17]} top={150}><div style={{ fontSize: 110, color: "#ffd24a" }}>1,000+ YEARS</div></Ov>
      <Ov t={t} a={T(195) + 0.2} b={C[18]} top={140}><div style={{ fontSize: 110, color: "#ffd24a" }}>~3000 BC</div><div style={{ fontSize: 56 }}>ANTLER PICKS</div></Ov>
      <Ov t={t} a={T(213) + 0.2} b={C[19]} top={150}><div style={{ fontSize: 110, color: "#ffd24a" }}>~2500 BC</div></Ov>
      <Ov t={t} a={T(226) + 0.3} b={C[20]} top={140}><div style={{ fontSize: 60 }}>SAME TIME AS</div><div style={{ fontSize: 90, color: "#ffd24a" }}>THE GREAT PYRAMID</div></Ov>
      <Ov t={t} a={T(249)} b={T(262) - 0.1} top={150}><div style={{ fontSize: 150, color: "#ffd24a" }}>2020</div></Ov>
      <Ov t={t} a={T(262) + 0.3} b={C[22]} top={140}><div style={{ fontSize: 70 }}>WEST WOODS</div><div style={{ fontSize: 100, color: "#ffd24a" }}>~25 km</div></Ov>
      <Ov t={t} a={T(280)} b={C[23]} top={150}><div style={{ fontSize: 110, color: "#7fd0ff" }}>2–5 TONS</div><div style={{ fontSize: 56 }}>EACH BLUESTONE</div></Ov>
      <Ov t={t} a={T(296)} b={C[24]} top={140}><div style={{ fontSize: 70 }}>PRESELI HILLS, WALES</div><div style={{ fontSize: 100, color: "#7fd0ff" }}>200+ km</div></Ov>
      <Ov t={t} a={T(356)} b={T(364) - 0.1} top={150}><div style={{ fontSize: 150, color: "#ffd24a" }}>2024</div></Ov>
      <Ov t={t} a={T(364) + 0.2} b={T(380) - 0.1} top={140}><div style={{ fontSize: 76 }}>THE ALTAR STONE</div><div style={{ fontSize: 80, color: "#ff8a5a" }}>6 TONS</div></Ov>
      <Ov t={t} a={T(380)} b={C[27]} top={150}><div style={{ fontSize: 120, color: "#ff8a5a" }}>~700 km</div></Ov>
      <Ov t={t} a={T(390)} b={C[28]} top={130}><div style={{ display: "flex", justifyContent: "space-around", fontSize: 64 }}><div>NO WHEELS</div><div style={{ opacity: seg(t, T(392), T(392) + 0.2) }}>NO METAL</div><div style={{ opacity: seg(t, T(395), T(395) + 0.2) }}>NO HORSES</div></div></Ov>
      <Ov t={t} a={T(414)} b={C[29]} top={140}><div style={{ fontSize: 100, color: "#ffd24a" }}>10 PEOPLE</div><div style={{ fontSize: 64 }}>PULL 1 TON</div></Ov>
      <Ov t={t} a={T(445)} b={C[30]} top={140}><div style={{ fontSize: 110, color: "#ffd24a" }}>~200 PEOPLE</div><div style={{ fontSize: 56 }}>FOR ONE GIANT</div></Ov>
      <Ov t={t} a={T(480)} b={C[32]} top={150}><div style={{ fontSize: 120, color: "#ffd24a" }}>MONTHS</div></Ov>
      <Ov t={t} a={T(493) + 1.2} b={C[34]} top={130}><div style={{ fontSize: 66 }}>DURRINGTON WALLS</div><div style={{ fontSize: 64, color: "#ffd24a" }}>THE BUILDERS' VILLAGE</div></Ov>
      <Ov t={t} a={T(531) + 0.5} b={C[37]} top={150}><div style={{ fontSize: 100, color: "#ffd24a" }}>MOSTLY PIGS</div></Ov>
      <Ov t={t} a={T(541) + 0.3} b={T(553) - 0.1} top={150}><div style={{ fontSize: 100, color: "#cfe8ff" }}>MID-WINTER</div></Ov>
      <Ov t={t} a={T(603)} b={C[40]} top={140}><div style={{ fontSize: 64 }}>THE BIGGEST PARTY IN</div><div style={{ fontSize: 96, color: "#ffd24a" }}>ANCIENT BRITAIN</div></Ov>
      <Ov t={t} a={T(634) + 0.3} b={C[42]} top={150}><div style={{ fontSize: 76, color: "#ffd24a" }}>PEG INTO HOLE</div></Ov>
      <Ov t={t} a={T(649) + 0.3} b={C[43]} top={150}><div style={{ fontSize: 76, color: "#ffd24a" }}>LOCKED LIKE A PUZZLE</div></Ov>
      <Ov t={t} a={T(686)} b={C[45]} top={140}><div style={{ fontSize: 96, color: "#ffd24a" }}>SUMMER SOLSTICE</div><div style={{ fontSize: 56 }}>SUNRISE</div></Ov>
      <Ov t={t} a={T(700)} b={C[46]} top={140}><div style={{ fontSize: 96, color: "#cfe8ff" }}>WINTER SOLSTICE</div><div style={{ fontSize: 56 }}>SUNSET</div></Ov>
      <Ov t={t} a={T(729) + 0.4} b={C[47]} top={150}><div style={{ fontSize: 96, color: "#ffd24a" }}>~200 PEOPLE</div><div style={{ fontSize: 56 }}>BURIED HERE</div></Ov>
      <Ov t={t} a={T(754)} b={T(772) - 0.2} top={140}><div style={{ fontSize: 70 }}>WOOD: <span style={{ color: "#ffd24a" }}>THE LIVING</span></div><div style={{ fontSize: 70 }}>STONE: <span style={{ color: "#cfe8ff" }}>THE DEAD</span></div></Ov>
      <Ov t={t} a={T(798)} b={C[49]} top={150}><div style={{ fontSize: 110, color: "#9cff9c" }}>FARMERS</div></Ov>
      <Ov t={t} a={T(815)} b={C[50]} top={150}><div style={{ fontSize: 90, color: "#ffd24a" }}>~6,000 YEARS AGO</div></Ov>
      <Ov t={t} a={T(826)} b={C[51]} top={130}><div style={{ display: "flex", justifyContent: "space-around", fontSize: 68 }}><div style={{ position: "relative" }}>MERLIN<Strike t={t} a={T(826) + 0.3} w={260} /></div><div style={{ position: "relative", opacity: seg(t, T(828), T(828) + 0.2) }}>DRUIDS<Strike t={t} a={T(828) + 0.3} w={260} /></div><div style={{ position: "relative", opacity: seg(t, T(831), T(831) + 0.2) }}>ALIENS<Strike t={t} a={T(831) + 0.3} w={260} /></div></div></Ov>
      <Ov t={t} a={T(867)} b={D - 0.3} top={130}><div style={{ fontSize: 60 }}>~5,000 YEARS LATER</div><div style={{ fontSize: 86, color: "#ffd24a", opacity: seg(t, T(876), T(876) + 0.3) }}>STILL STANDING</div></Ov>
      {black > 0 ? <AbsoluteFill style={{ background: "#000", opacity: black }} /> : null}
      {noCaptions ? null : <Captions compact />}
    </AbsoluteFill>
  );
};
void Ball; void Cyl; void Trilithon; void Hearth; void Elephant; void lerp;

// cast sheet: every named character + the first 24 villagers, 4 druids, 6 modern people (checks that nobody looks alike)
export const HengeCast: React.FC<{ row?: number }> = ({ row = 0 }) => {
  const f = useCurrentFrame(), t = 3 + f / 30;
  const named: Look[] = [tourist, merlin, writer, believer, arch1, arch2, sci, sci2];
  const rows: Look[][] = [named, Array.from({ length: 8 }, (_, i) => folk(i)), Array.from({ length: 8 }, (_, i) => folk(i + 8)), Array.from({ length: 8 }, (_, i) => folk(i + 16)), [...Array.from({ length: 4 }, (_, i) => druid(i)), ...Array.from({ length: 4 }, (_, i) => modern(i))]];
  const L = rows[row];
  return (<AbsoluteFill style={{ background: "#cfe2f6" }}><Scene first start={0} end={99} bg="#cfe2f6">{() => <>
    <Env t={t} pre="day" clouds={0} /><Plain t={t} clear={0} n={3000} trees={0} hills={false} />
    <Cam t={t} keys={[{ t: 0, pos: [0, 2.0, 15], look: [0, 1.9, 0], fov: 50 }, { t: 99, pos: [0, 2.0, 15], look: [0, 1.9, 0], fov: 50 }]} />
    {L.map((lk, i) => <Person key={i} p={[(i - 3.5) * 1.95, 0, 0]} h={3.0} look={lk} f={f + i * 7} pose={{ mood: (["smile", "grin", "proud", "cunning", "doubt", "laugh", "deadpan", "worry"] as const)[i % 8] }} />)}
  </>}</Scene></AbsoluteFill>);
};

/* ---------------- YouTube thumbnail 16:9 (1920x1080) ---------------- */
export const HengeThumb: React.FC = () => {
  const f = useCurrentFrame(), t = 5;
  const tt: React.CSSProperties = { fontFamily: "Inter, Arial", fontWeight: 900, lineHeight: 0.9, letterSpacing: -2, WebkitTextStroke: "14px #0b0d1a", paintOrder: "stroke fill", textShadow: "0 14px 0 rgba(0,0,0,.5), 0 0 60px rgba(0,0,0,.45)" };
  const tag = (txt: string, x: number, y: number, r: number, bg: string) => <div style={{ position: "absolute", left: x, top: y, padding: "4px 26px 10px", background: bg, border: "8px solid #0b0d1a", borderRadius: 16, transform: `rotate(${r}deg)`, boxShadow: "0 12px 22px rgba(0,0,0,.45)" }}>
    <div style={{ ...tt, WebkitTextStroke: "0px", fontSize: 78, color: "#fff", textShadow: "0 5px 0 rgba(0,0,0,.35)", position: "relative" }}>{txt}
      <div style={{ position: "absolute", left: -12, right: -12, top: "46%", height: 13, background: "#fff", borderRadius: 7, transform: "rotate(-5deg)", boxShadow: "0 3px 0 #0b0d1a" }} /></div></div>;
  return (<AbsoluteFill>
    <Scene first start={0} end={1} bg="#ff9a50">{() => <>
      <Env t={t} pre="sunset" clouds={6} />
      <Plain t={t} pre="sunset" clear={22 * HS} n={20000} />
      <Cam t={0} keys={[{ t: 0, pos: [-8, 2.2, 50], look: [2, 6.5, 0], fov: 52 }, { t: 9, pos: [-8, 2.2, 50], look: [2, 6.5, 0], fov: 52 }]} />
      <Stonehenge p={HG} s={HS} />
      <group position={[-13, 0, 32]} rotation={[0, 0.35, 0]}>
        <StoneSledge p={[0, 0, 0]} />
        {[0, 1, 2, 3].map((i) => <Person key={i} p={[3.4 + i * 1.3, 0, i % 2 ? 0.45 : -0.45]} h={2.4} look={folk(i + 3)} f={f + i * 7} pose={{ mood: i % 2 ? "strain" : "proud", lean: 0.35, armR: [0.42, 0.42], armL: [0.32, 0.42], armRK: 1, armLK: 1, sweat: 0.4 }} />)}
      </group>
      <Person p={[-2.4, 0, 42]} h={2.4} look={tourist} f={f} pose={{ mood: "terrified", nerv: 0.7, sweat: 0.8, arms: "head", armK: 1, lookX: 0.6, lookY: 0.3 }} />
    </>}</Scene>
    <AbsoluteFill style={{ pointerEvents: "none", background: "linear-gradient(rgba(0,0,0,0) 70%, rgba(60,25,10,.38) 100%), radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 52%, rgba(10,5,20,.6) 100%)" }}>
      <div style={{ ...tt, position: "absolute", left: 56, top: 34, fontSize: 190, color: "#fff" }}>WHO REALLY</div>
      <div style={{ ...tt, position: "absolute", left: 50, top: 210, fontSize: 190, color: "#ffd21f" }}>BUILT THIS?</div>
      {tag("MERLIN?", 1300, 70, -6, "#6a3ad8")}{tag("DRUIDS?", 1360, 240, 5, "#2a8a4a")}{tag("ALIENS?", 1290, 410, -4, "#e8302a")}
    </AbsoluteFill>
  </AbsoluteFill>);
};
