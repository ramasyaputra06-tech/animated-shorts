// World War One — Episode 1 "How the world went to war". 16:9 1280x720 30fps, 69 scenes keyed to the aligned voiceover (public/ww1-words.json).
// Mix: countryballs in 3D worlds, stick-figure people scenes, 3D maps, infographics. In-scene text is STATIC; only the big top overlays animate.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { Box, Cyl, Ball, CanvasPlane, ramp, INK } from "../style/toon";
import { Look } from "../style/puppet";
import { Person, Grade, seg, lerp, clamp, V3 } from "../style/kit";
import { Glow } from "../style/props";
import { Cam, Building, StreetLamp, Domino, Globe, Crown, Curtain, Stars } from "../style/extra";
import { Scene, Ctx } from "../style/anim";
import { Sky, Ocean, Crate, Barrel } from "../style/sea";
import { Clouds, Moon } from "../style/world";
import { Flora } from "../style/flora";
import { SteamTrain, Rails } from "../style/japan";
import { Horse } from "../style/byzantine";
import { Env, Plain } from "./Stonehenge";
import {
  CountryBall, Nation, BallMood, BALL, Europe1914, MapArrow, ll, drawFlag, NFlag, Banner, Rain,
  S1Trench, S10Keg, S22Map, S24Sarajevo, S50Berlin, S53Station, Blast, DeadTree, Crater, MachineGun, Wire,
  civ, lady, soldier, PRINCIP, GEORGE, WILLY, NICKY, GREY, GENERAL, FRANZ, SOPHIE, MUD_TOP,
} from "./WW1";
import words from "../../public/ww1-words.json";
import SCRIPT from "../../public/ww1-script.json";

/* ---------------- timing ---------------- */
const WD = words as { word: string; start: number; end: number }[];
const T = (i: number) => WD[Math.min(i, WD.length - 1)].start;
export const WW1_DUR = WD[WD.length - 1].end + 0.9;

/* ---------------- helpers ---------------- */
type B = { t: number; f: number; a: number; b: number };
const mv = (t: number, a: number, b: number, p0: V3, l0: V3, p1: V3, l1: V3, fov = 50, fov1?: number) =>
  <Cam t={t} keys={[{ t: a, pos: p0, look: l0, fov }, { t: b, pos: p1, look: l1, fov: fov1 ?? fov }]} />;
const ez = (x: number) => Easing.inOut(Easing.cubic)(clamp(x));
const lv = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
type BallSpec = { n: Nation; p: V3; r?: number; mood?: BallMood; rotY?: number; tilt?: number; lookX?: number; lookY?: number; sweat?: boolean; hat?: BallSpec["n"] extends never ? never : import("./WW1").Hat };
const Balls: React.FC<{ f: number; list: BallSpec[] }> = ({ f, list }) => <>{list.map((b, i) => <CountryBall key={i} n={b.n} p={b.p} r={b.r ?? 1.2} mood={b.mood ?? "happy"} hat={b.hat ?? BALL[b.n].hat} rotY={b.rotY ?? 0} tilt={b.tilt ?? 0} lookX={b.lookX ?? 0} lookY={b.lookY ?? 0} sweat={b.sweat} f={f + i * 7} />)}</>;

/* ---------------- reusable worlds ---------------- */
// meadow stage for countryball scenes (grass + flowers + trees around, clearing in the middle)
const Meadow: React.FC<{ t: number; pre?: "day" | "sunset" | "dusk" | "dawn" | "night"; clear?: number; n?: number }> = ({ t, pre = "day", clear = 10, n = 7000 }) => (<>
  <Env t={t} pre={pre} clouds={7} spread={26} />
  <Plain t={t} pre={pre} clear={clear} n={n} trees={90} area={[-50, 50, -70, 34]} blooms={60} />
</>);
// europe map world (sky + light + map)
const MapWorld: React.FC<{ t: number; tint?: Record<string, string>; dark?: boolean }> = ({ t, tint, dark }) => (<>
  <Sky top={dark ? "#1a1430" : "#2a4a8a"} bottom={dark ? "#6a3a3a" : "#bcd8f0"} z={-260} y={40} k={6} />
  <ambientLight intensity={dark ? 0.35 : 0.5} /><directionalLight position={[-20, 40, 18]} intensity={dark ? 1.0 : 1.6} color={dark ? "#ffb890" : "#fff2d8"} castShadow />
  <Clouds t={t} n={5} seed={5} area={[-80, 80, -90, 40]} y={[22, 30]} scale={2} color={dark ? "#8a6a7a" : undefined} />
  <Europe1914 tint={tint} />
</>);
const MapLabel: React.FC<{ lon: number; lat: number; text: string; s?: number; color?: string }> = ({ lon, lat, text, s = 1, color = "#fff" }) => {
  const [x, z] = ll(lon, lat);
  return <CanvasPlane p={[x, 1.6, z]} rot={[-Math.PI / 2, 0, 0]} s={[text.length * 0.9 * s + 1, 1.5 * s]} px={[text.length * 60 + 60, 100]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.font = "900 80px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 14; c.strokeStyle = INK; c.strokeText(text, W / 2, H / 2); c.fillStyle = color; c.fillText(text, W / 2, H / 2); }} />;
};
const at = (lon: number, lat: number, y = 1.0): V3 => { const [x, z] = ll(lon, lat); return [x, y, z]; };

// royal palace hall
const Palace: React.FC<{ t: number }> = ({ t }) => (<>
  <Sky top="#3a2a4a" bottom="#8a6a5a" z={-60} y={10} />
  <ambientLight intensity={0.55} /><directionalLight position={[-8, 14, 10]} intensity={1.3} color="#ffe6c0" castShadow /><pointLight position={[0, 7, 2]} intensity={40} distance={30} color="#ffd890" />
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 40]} /><meshLambertMaterial color="#c8b8a0" /></mesh>
  {Array.from({ length: 12 }, (_, i) => Array.from({ length: 8 }, (_, j) => (i + j) % 2 ? null : <mesh key={i + "-" + j} rotation={[-Math.PI / 2, 0, 0]} position={[-22 + i * 4, 0.01, -14 + j * 4]}><planeGeometry args={[4, 4]} /><meshLambertMaterial color="#a89880" /></mesh>))}
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><planeGeometry args={[4.5, 40]} /><meshLambertMaterial color="#9a1c2a" /></mesh>
  <Box p={[0, 7, -12]} s={[48, 14, 0.6]} color="#e8dcc4" line={2} />
  {[-15, -9, 9, 15].map((x) => <group key={x}><Cyl p={[x, 6, -10.5]} rt={0.7} h={12} color="#f2ead8" line={2} /><Box p={[x, 0.3, -10.5]} s={[2, 0.6, 2]} color="#d8ccb4" line={2} /><Box p={[x, 12.2, -10.5]} s={[2, 0.5, 2]} color="#d8ccb4" line={2} /></group>)}
  {[-12, 12].map((x) => <Curtain key={x} p={[x, 6.5, -11.6]} s={[4.5, 11]} color="#8a1a2a" />)}
  {/* portraits (no text) */}
  {[-4.5, 4.5].map((x, i) => <CanvasPlane key={x} p={[x, 7.5, -11.65]} s={[3.2, 4]} px={[160, 200]} frame="#c8a040" draw={(c, W, H) => { c.fillStyle = i ? "#3a4a3a" : "#4a3a3a"; c.fillRect(0, 0, W, H); c.fillStyle = "#e8c8a0"; c.beginPath(); c.ellipse(W / 2, H * 0.4, W * 0.18, H * 0.16, 0, 0, 7); c.fill(); c.fillStyle = i ? "#2e4a34" : "#1f2a4a"; c.fillRect(W * 0.25, H * 0.56, W * 0.5, H * 0.44); }} />)}
  <Box p={[0, 11.5, -11.6]} s={[6, 1.4, 0.2]} color="#c8a040" line={2} />
  {[-7, 0, 7].map((x) => <group key={x} position={[x, 9.5, -4]}><Cyl p={[0, 1.5, 0]} rt={0.03} h={3} color="#c8a040" line={1} /><Cyl p={[0, 0, 0]} rt={1.1} rb={0.5} h={0.5} color="#e8c040" line={2} /><Glow p={[0, 0.1, 0]} r={2.4} color="rgba(255,220,140,1)" o={0.55} /></group>)}
  {[-10, 10].map((x) => <group key={x}><Box p={[x, 0.9, -7]} s={[1.6, 1.8, 1.2]} color="#7a1a2a" line={2} /><Box p={[x, 2.6, -7.5]} s={[1.6, 3.2, 0.3]} color="#7a1a2a" line={2} /><Box p={[x, 4.3, -7.5]} s={[1.9, 0.3, 0.4]} color="#e8c040" line={2} /></group>)}
  {[-17, 17].map((x) => <group key={x}><Cyl p={[x, 0.6, -6]} rt={0.5} rb={0.4} h={1.2} color="#c8a040" line={2} /><Flora n={3} area={[x - 1, x + 1, -6.5, -5.5]} seed={x > 0 ? 3 : 4} mix={{ cypress: 1 }} /></group>)}
  <Glow p={[0, 4, -11]} r={10} color="rgba(255,230,170,1)" o={0.18} />
  {void t}
</>);

// interior room (telegraph office, sick room, war room, recruiting hall)
const Room: React.FC<{ wall?: string; floor?: string; win?: boolean; night?: boolean; W?: number }> = ({ wall = "#d8c8a8", floor = "#7a5a3a", win = true, night, W = 30 }) => (<>
  <ambientLight intensity={0.5} /><directionalLight position={[-6, 12, 10]} intensity={1.2} color={night ? "#ffcf90" : "#fff2d8"} castShadow /><pointLight position={[0, 6, 3]} intensity={30} distance={24} color="#ffd890" />
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[W, 24]} /><meshLambertMaterial color={floor} /></mesh>
  {Array.from({ length: 16 }, (_, i) => <Box key={i} p={[-W / 2 + i * (W / 16) + 0.9, 0.01, 0]} s={[0.05, 0.02, 24]} color="#5a3e24" line={0} />)}
  <Box p={[0, 5, -8]} s={[W, 10, 0.4]} color={wall} line={2} /><Box p={[0, 1, -7.75]} s={[W, 2, 0.15]} color="#6a4a2a" line={2} />
  <Box p={[-W / 2, 5, 2]} s={[0.4, 10, 20]} color={wall} line={2} /><Box p={[W / 2, 5, 2]} s={[0.4, 10, 20]} color={wall} line={2} />
  {win ? [-7, 7].map((x) => <group key={x}><Box p={[x, 5.2, -7.75]} s={[3.6, 4.2, 0.1]} color={night ? "#1a2050" : "#bfe0f0"} line={3} /><Box p={[x, 5.2, -7.7]} s={[0.12, 4.2, 0.1]} color="#f2efe6" line={1} /><Box p={[x, 5.2, -7.7]} s={[3.6, 0.12, 0.1]} color="#f2efe6" line={1} /><Curtain p={[x - 2.3, 5.2, -7.6]} s={[1, 4.8]} color="#6a2a3a" folds={3} /><Curtain p={[x + 2.3, 5.2, -7.6]} s={[1, 4.8]} color="#6a2a3a" folds={3} /></group>) : null}
</>);
const Table: React.FC<{ p: V3; w?: number; d?: number; h?: number; top?: string }> = ({ p, w = 4, d = 2, h = 1.4, top = "#6a4a2a" }) => (
  <group position={p}><Box p={[0, h, 0]} s={[w, 0.16, d]} color={top} line={2} />{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <Box key={i} p={[x * (w / 2 - 0.2), h / 2, z * (d / 2 - 0.2)]} s={[0.16, h, 0.16]} color="#4a3220" line={1} />)}</group>
);
const Paper: React.FC<{ p: V3; rot?: V3; s?: number; lines?: number; title?: string }> = ({ p, rot = [-Math.PI / 2, 0, 0], s = 1, lines = 6, title }) => (
  <CanvasPlane p={p} rot={rot} s={[0.8 * s, 1.05 * s]} px={[160, 210]} double draw={(c, W, H) => { c.fillStyle = "#f7f1dc"; c.fillRect(0, 0, W, H); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(2, 2, W - 4, H - 4); if (title) { c.fillStyle = "#1b1208"; c.font = "900 26px Georgia"; c.textAlign = "center"; c.fillText(title, W / 2, 40); } c.strokeStyle = "rgba(40,40,60,.55)"; c.lineWidth = 4; for (let i = 0; i < lines; i++) { c.beginPath(); c.moveTo(18, 70 + i * 22); c.lineTo(W - 18 - (i % 3) * 18, 70 + i * 22); c.stroke(); } }} />
);
// telegraph key + sounder
const Telegraph: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}><Box p={[0, 0.08, 0]} s={[0.9, 0.16, 0.5]} color="#5a3a22" line={2} /><Box p={[0, 0.3, 0]} s={[0.6, 0.06, 0.1]} color="#c8a040" line={1} rot={[0, 0, 0.1]} /><Cyl p={[0.28, 0.4, 0]} rt={0.08} h={0.1} color="#16161a" line={1} /></group>);

// 1914 battleship (dreadnought)
const Dreadnought: React.FC<{ p: V3; s?: number; hull?: string; t: number }> = ({ p, s = 1, hull = "#6a7280", t }) => (
  <group position={p} scale={s}>
    <Box p={[0, 0.6, 0]} s={[16, 1.6, 2.8]} color={hull} /><Box p={[8.6, 0.6, 0]} s={[1.6, 1.4, 1.6]} color={hull} rot={[0, Math.PI / 4, 0]} />
    <Box p={[0, 1.5, 0]} s={[15, 0.2, 2.6]} color="#8a6a42" line={2} />
    <Box p={[1, 2.4, 0]} s={[3.6, 1.6, 1.8]} color="#8a929e" /><Box p={[1.6, 3.6, 0]} s={[1.6, 1.0, 1.4]} color="#8a929e" /><Cyl p={[1.6, 5, 0]} rt={0.08} h={2.4} color="#3a3a42" line={1} />
    {[-0.4, 2.4].map((x) => <Cyl key={x} p={[x, 3.6, 0]} rt={0.45} h={2.4} color="#3a3e46" line={2} />)}
    {[5.4, -3.6, -6.2].map((x, i) => <group key={x} position={[x, 2.0, 0]} rotation={[0, i ? Math.PI : 0, 0]}><Cyl p={[0, 0, 0]} rt={0.8} h={0.7} color="#7a828e" line={2} />{[-0.22, 0.22].map((z) => <Cyl key={z} p={[1.4, 0.1, z]} rt={0.09} h={2.2} color="#3a3e46" line={1} rot={[0, 0, Math.PI / 2 - 0.05]} />)}</group>)}
    {Array.from({ length: 6 }, (_, i) => { const u = (t * 0.6 + i / 6) % 1; return <Glow key={i} p={[-0.4 - u * 5, 5 + u * 3, 0]} r={0.8 + u * 2} color="rgba(90,90,100,1)" o={0.6 * (1 - u)} />; })}
    {Array.from({ length: 5 }, (_, i) => { const u = (t * 0.6 + i / 5 + 0.1) % 1; return <Glow key={"b" + i} p={[2.4 - u * 5, 5 + u * 3, 0]} r={0.8 + u * 2} color="rgba(90,90,100,1)" o={0.6 * (1 - u)} />; })}
    <Glow p={[9.4, 0.1, 0]} r={2.2} color="rgba(255,255,255,1)" o={0.5} />
  </group>
);

// factory town
const Factory: React.FC<{ p: V3; t: number }> = ({ p, t }) => (
  <group position={p}>
    <Box p={[0, 3, 0]} s={[14, 6, 8]} color="#9a5a3a" />{[0, 1, 2, 3].map((i) => <Box key={i} p={[-5.25 + i * 3.5, 6.8, 0]} s={[3.5, 1.6, 8.2]} color="#5a4a4a" rot={[0, 0, 0.45]} line={2} />)}
    {Array.from({ length: 6 }, (_, i) => <Box key={"w" + i} p={[-5.5 + i * 2.2, 3, 4.02]} s={[1.2, 2.2, 0.05]} color="#ffd770" line={2} />)}
    {[-4, 0.5, 4.5].map((x, i) => <group key={x}><Cyl p={[x, 8, -2.5]} rt={0.55} rb={0.8} h={10} color="#8a4a32" line={2} />{Array.from({ length: 6 }, (_, k) => { const u = (t * 0.25 + k / 6 + i * 0.13) % 1; return <Glow key={k} p={[x - u * 6, 13.3 + u * 7, -2.5]} r={1 + u * 3.5} color="rgba(70,70,78,1)" o={0.7 * (1 - u)} />; })}</group>)}
  </group>
);

/* ---------------- overlays + captions ---------------- */
const txt: React.CSSProperties = { position: "absolute", width: "100%", textAlign: "center", fontFamily: "Inter, Arial", fontWeight: 900, lineHeight: 1.08, color: "#fff", WebkitTextStroke: "10px #0b0d1a", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,.35)", letterSpacing: "0.03em", wordSpacing: "0.2em" };
const Ov: React.FC<{ t: number; a: number; b: number; top?: number; children: React.ReactNode }> = ({ t, a, b, top = 150, children }) => {
  const k = seg(t, a, a + 0.3) * (1 - seg(t, b - 0.3, b)); if (k <= 0) return null;
  return <div style={{ ...txt, top: top * 0.42, opacity: k, transformOrigin: "50% 0", transform: `scale(${0.6 * (0.85 + 0.15 * seg(t, a, a + 0.3))})` }}>{children}</div>;
};
const Date: React.FC<{ t: number; a: number; b: number; d: string; m: string; y?: string }> = ({ t, a, b, d, m, y = "1914" }) => {
  const k = seg(t, a, a + 0.35) * (1 - seg(t, b - 0.3, b)); if (k <= 0) return null;
  return <div style={{ position: "absolute", right: 40, top: 30, width: 190, opacity: k, transform: `rotate(-4deg) scale(${0.8 + 0.2 * k})`, background: "#f7f1dc", border: "7px solid #0b0d1a", borderRadius: 14, boxShadow: "0 10px 0 rgba(0,0,0,.35)", fontFamily: "Inter, Arial", fontWeight: 900, textAlign: "center", overflow: "hidden" }}>
    <div style={{ background: "#c0262e", color: "#fff", fontSize: 30, padding: "6px 0", borderBottom: "6px solid #0b0d1a" }}>{m}</div><div style={{ fontSize: 96, lineHeight: 1, color: "#0b0d1a", padding: "6px 0 0" }}>{d}</div><div style={{ fontSize: 28, color: "#5a4a3a", paddingBottom: 8 }}>{y}</div></div>;
};
type G = { text: string; a: number };
const WEAK = new Set(["a", "an", "the", "of", "to", "in", "on", "at", "by", "for", "from", "with", "and", "or", "but", "as", "that", "than", "is", "was", "were", "are", "be", "his", "her", "its", "their", "our", "your", "my", "this", "these", "those", "into", "would", "will", "had", "has", "it", "they", "we", "he", "one"]);
const GROUPS: G[] = (() => {
  const g: G[] = []; let cur: number[] = []; const S = SCRIPT as string[];
  const clean = (i: number) => S[i].replace(/[.,!?;:"…]+$/, "").replace(/^["]+/, "");
  const len = (ix: number[]) => ix.map(clean).join(" ").length;
  const flush = () => { if (cur.length) g.push({ text: cur.map(clean).join(" "), a: WD[cur[0]].start }); cur = []; };
  WD.forEach((_, i) => { cur.push(i); const punct = /[.,!?;:…]["]?$/.test(S[i]); const weak = WEAK.has(clean(i).toLowerCase());
    if (punct) { flush(); return; } const next = i + 1 < WD.length ? [...cur, i + 1] : cur;
    if (!weak && (cur.length >= 3 || len(next) > 22)) flush(); else if (cur.length >= 5) flush(); });
  flush(); return g;
})();
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const idx = GROUPS.findIndex((g, i) => t >= g.a - 0.02 && t < (GROUPS[i + 1]?.a ?? 999) - 0.02); if (idx < 0) return null; const g = GROUPS[idx];
  if (t > WD[WD.length - 1].end + 0.4) return null;
  const sc = interpolate(t - g.a, [0, 0.12], [0.8, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2.4)) });
  return <div style={{ position: "absolute", left: 40, right: 40, top: 590, fontSize: 40, textAlign: "center", fontFamily: "Inter, Arial", fontWeight: 800, lineHeight: 1.1, letterSpacing: "0.02em", wordSpacing: "0.22em", color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill", transform: `scale(${sc})` }}>{g.text}</div>;
};

/* ================= SCENES (each: start word index + builder) ================= */
const civB = (i: number) => (i % 3 === 1 ? lady(i) : civ(i + 60));
type SD = { i: number; tr?: "ghost" | "zoom" | "flash" | "whip"; bg?: string; S: (c: B) => React.ReactNode };
const SCN: SD[] = [
  // 0 HOOK: World War One — wide trench, slow push
  { i: 0, S: ({ t, f, a, b }) => <S1Trench f={f} cam={mv(t, a, b, [-9, 3.6, 0.6], [10, 3.6, -0.9], [-5.5, 3.0, 0.5], [10, 3.2, -0.9], 62, 56)} /> },
  // 1 twenty million dead: field of crosses
  { i: 3, tr: "flash", S: ({ t, f, a, b }) => <Crosses t={t} f={f} cam={mv(t, a, b, [0, 3.2, 14], [0, 1.2, -6], [0, 6.5, 18], [0, 1, -10], 52)} /> },
  // 2 four empires destroyed: crowns fall
  { i: 7, tr: "whip", S: ({ t, f, a, b }) => <CrownsFall t={t} f={f} a={a} b={b} /> },
  // 3 a whole generation lost in the mud
  { i: 10, S: ({ t, f, a, b }) => <S1Trench f={f} cam={mv(t, a, b, [6, 2.6, 0.9], [14, 2.0, -0.2], [3, 2.4, 0.9], [12, 1.6, -0.2], 54)} /> },
  // 4 the bloodiest war: over the top view of no-man's land
  { i: 17, tr: "zoom", S: ({ t, f, a, b }) => <S1Trench f={f} cam={mv(t, a, b, [6, 6.2, 3.5], [30, 3, -24], [10, 5.4, 2.5], [34, 3.5, -26], 58)} /> },
  // 5 one wrong turn: Sarajevo car at the corner
  { i: 25, tr: "whip", S: ({ t, f, a, b }) => <S24Sarajevo f={f} princip={false} car={{ x: lerp(-10, -2, ez((t - a) / (b - a))), rotY: 0.15 * ez((t - a) / (b - a)) }} cam={mv(t, a, b, [-16, 7, 14], [-4, 1.6, -2], [-11, 5, 11], [-1, 1.6, -2], 46)} /> },
  // 6 the story of WW1, part one: map flyover
  { i: 33, tr: "zoom", S: ({ t, f, a, b }) => <><MapWorld t={t} /><Balls f={f} list={[{ n: "de", p: at(10.5, 51.5), r: 1.6, mood: "smug" }, { n: "fr", p: at(2.3, 47.0), r: 1.6, mood: "happy" }, { n: "uk", p: at(-1.5, 52.6), r: 1.4, mood: "proud" }, { n: "ru", p: at(30, 55), r: 2.2, mood: "happy" }, { n: "ah", p: at(17, 47.8), r: 1.6, mood: "happy" }, { n: "it", p: at(12.5, 43), r: 1.2, mood: "happy" }, { n: "ot", p: at(33, 39.5), r: 1.6, mood: "worry" }]} />{mv(t, a, b, [0, 44, 36], [4, 0, -6], [4, 30, 26], [6, 0, -6], 50)}</> },
  // 7 In 1914 Europe ruled the world
  { i: 49, tr: "whip", S: ({ t, f, a, b }) => <><MapWorld t={t} /><Balls f={f} list={[{ n: "uk", p: at(-1.5, 52.6), r: 1.6, mood: "proud" }, { n: "fr", p: at(2.3, 47.0), r: 1.7, mood: "proud" }, { n: "de", p: at(10.5, 51.5), r: 1.7, mood: "smug" }, { n: "ru", p: at(30, 55), r: 2.2, mood: "proud" }, { n: "ah", p: at(17, 47.8), r: 1.6, mood: "happy" }]} />{mv(t, a, b, [6, 22, 24], [4, 0, -4], [2, 18, 20], [2, 0, -4], 52)}</> },
  // 8 British Empire a quarter of the planet: globe
  { i: 55, tr: "zoom", S: ({ t, f, a, b }) => <GlobeScene t={t} f={f} a={a} b={b} who={["uk"]} /> },
  // 9 the most powerful rulers were family
  { i: 65, tr: "flash", S: ({ t, f, a, b }) => <><Palace t={t} /><Cousins f={f} moods={["smile", "proud", "smile"]} />{mv(t, a, b, [0, 3.4, 13], [0, 2.6, 0], [0, 3, 10], [0, 2.4, 0], 50)}</> },
  // 10 King George V
  { i: 74, tr: "whip", S: ({ t, f, a, b }) => <><Palace t={t} /><Cousins f={f} moods={["proud", "smile", "deadpan"]} />{mv(t, a, b, [-6, 3, 6.5], [-3.2, 2.4, 0], [-5, 2.8, 5.5], [-3.2, 2.4, 0], 42)}</> },
  // 11 Kaiser Wilhelm II
  { i: 80, tr: "whip", S: ({ t, f, a, b }) => <><Palace t={t} /><Cousins f={f} moods={["smile", "cunning", "doubt"]} />{mv(t, a, b, [-1, 3, 6.5], [0, 2.4, 0], [1, 2.8, 5.5], [0, 2.4, 0], 42)}</> },
  // 12 Tsar Nicholas II
  { i: 87, tr: "whip", S: ({ t, f, a, b }) => <><Palace t={t} /><Cousins f={f} moods={["deadpan", "proud", "proud"]} />{mv(t, a, b, [5, 3, 6.5], [3.2, 2.4, 0], [6, 2.8, 5.5], [3.2, 2.4, 0], 42)}</> },
  // 13 all related, letters, weddings
  { i: 93, tr: "zoom", S: ({ t, f, a, b }) => <Letters t={t} f={f} a={a} b={b} /> },
  // 14 Willy, Nicky and Georgie
  { i: 108, tr: "whip", S: ({ t, f, a, b }) => <><Palace t={t} /><Cousins f={f} moods={["laugh", "grin", "laugh"]} hug />{mv(t, a, b, [0, 2.8, 9], [0, 2.4, 0], [0, 2.6, 7.5], [0, 2.4, 0], 46)}</> },
  // 15 surely cousins would never go to war... right?
  { i: 116, tr: "zoom", S: ({ t, f, a, b }) => <><Meadow t={t} /><Balls f={f} list={[{ n: "uk", p: [-3.2, 0, 0], r: 1.4, mood: "happy", rotY: 0.3 }, { n: "de", p: [0, 0, -0.6], r: 1.5, mood: "happy" }, { n: "ru", p: [3.4, 0, 0], r: 1.6, mood: t > T(123) - 0.1 ? "worry" : "happy", rotY: -0.3, sweat: t > T(123) - 0.1 }]} />{mv(t, a, b, [0, 3, 12], [0, 1.8, 0], [0, 2.6, 9], [0, 1.8, 0], 48)}</> },
  // 16 under the smiles, Europe was a powder keg
  { i: 124, tr: "whip", S: ({ t, f, a, b }) => <S10Keg f={f} cam={mv(t, a, b, [0, 7, 27], [0, 3.4, 0], [0, 5.4, 21], [0, 3.4, 0], 50)} /> },
  // 17 Germany the new kid... 1871 beating France
  { i: 133, tr: "zoom", S: ({ t, f, a, b }) => <><MapWorld t={t} tint={{ de: "#9aa2b4" }} /><Balls f={f} list={[{ n: "de", p: at(10.5, 51.2, 1.2 + 0.8 * ez((t - a) / 2)), r: 1.9, mood: t > T(149) ? "smug" : "happy" }, { n: "fr", p: at(2.3, 47.0), r: 1.7, mood: t > T(150) ? "sad" : "worry", lookX: 0.6, sweat: t > T(150) }]} /><MapLabel lon={10} lat={55.2} text="GERMAN EMPIRE" s={0.9} />{mv(t, a, b, [-6, 22, 14], [-7, 0, -8], [-7, 17, 10], [-7, 0, -7], 50)}</> },
  // 18 France never forgot: Alsace-Lorraine
  { i: 157, tr: "whip", S: ({ t, f, a, b }) => <AlsaceScene t={t} f={f} a={a} b={b} /> },
  // 19 Germany's factories were booming
  { i: 169, tr: "zoom", S: ({ t, f, a, b }) => <FactoryScene t={t} f={f} a={a} b={b} /> },
  // 20 race to build dreadnoughts
  { i: 187, tr: "whip", S: ({ t, f, a, b }) => <SeaRace t={t} f={f} a={a} b={b} /> },
  // 21 Austro-Hungarian patchwork of ten peoples
  { i: 200, tr: "zoom", S: ({ t, f, a, b }) => <Patchwork t={t} f={f} a={a} b={b} /> },
  // 22 Slavs in the south looked to Serbia
  { i: 223, tr: "whip", S: ({ t, f, a, b }) => <><Meadow t={t} pre="day" /><Balls f={f} list={[{ n: "ah", p: [-5, 0, -1], r: 2.0, mood: "worry", rotY: 0.4, lookX: 0.6, sweat: true }, { n: "rs", p: [4, 0, 0], r: 1.2, mood: "proud", rotY: -0.4 }]} />{[0, 1, 2].map((k) => <SmallBall key={k} f={f} p={lv([-2.6, 0, 1.5 + k * 1.2], [1.6, 0, 1.2 + k * 1.1], ez((t - a) / (b - a) * 1.3 - k * 0.1))} c={["#e8c8a0", "#a8c8e8", "#c8e8a8"][k]} mood="happy" />)}{mv(t, a, b, [0, 3.6, 13], [0, 1.8, 0], [0, 3, 11], [0, 1.8, 0], 50)}</> },
  // 23 Serbia had a big brother: Russia
  { i: 238, tr: "zoom", S: ({ t, f, a, b }) => <><Meadow t={t} /><Balls f={f} list={[{ n: "rs", p: [0.6, 0, 2.2], r: 1.1, mood: "smug" }, { n: "ru", p: [0.3, ez((t - T(244)) / 0.4) * 0, -1.5], r: 2.8, mood: "proud" }, { n: "ah", p: [-6.4, 0, 1.6], r: 1.8, mood: t > T(244) ? "scared" : "angry", rotY: 0.5, lookX: 0.6, lookY: 0.4, sweat: t > T(244) }]} />{mv(t, a, b, [-1, 4, 15], [-1, 2.4, 0], [-1, 3.4, 12.5], [-1, 2.6, 0], 50)}</> },
  // 24 Ottoman sick man of Europe, everyone wanted a piece
  { i: 245, tr: "whip", S: ({ t, f, a, b }) => <SickMan t={t} f={f} a={a} b={b} /> },
  // 25 to feel safe, the great powers chose sides
  { i: 262, tr: "zoom", S: ({ t, f, a, b }) => <Sides t={t} f={f} a={a} b={b} stage={0} /> },
  // 26 Triple Alliance
  { i: 270, tr: "whip", S: ({ t, f, a, b }) => <Sides t={t} f={f} a={a} b={b} stage={1} /> },
  // 27 Triple Entente
  { i: 278, tr: "whip", S: ({ t, f, a, b }) => <Sides t={t} f={f} a={a} b={b} stage={2} /> },
  // 28 nobody would dare attack you if you had strong friends
  { i: 286, tr: "zoom", S: ({ t, f, a, b }) => <Sides t={t} f={f} a={a} b={b} stage={3} /> },
  // 29 if one country went to war its friends would follow: dominoes on the map
  { i: 300, tr: "whip", S: ({ t, f, a, b }) => <Dominoes t={t} f={f} a={a} b={b} /> },
  // 30 one spark... and the whole continent would explode
  { i: 316, tr: "flash", S: ({ t, f, a, b }) => <KegBlow t={t} f={f} a={a} b={b} /> },
  // 31 every army had a plan: German war room
  { i: 324, tr: "whip", S: ({ t, f, a, b }) => <WarRoom t={t} f={f} a={a} b={b} /> },
  // 32 knock out France in six weeks, then Russia (map)
  { i: 337, tr: "zoom", S: ({ t, f, a, b }) => <Schlieffen t={t} f={f} a={a} b={b} k1={(t - T(340)) / 1.2} k2={(t - T(346)) / 1.4} /> },
  // 33 all Europe needed now was a spark (fuse at dusk)
  { i: 352, tr: "ghost", S: ({ t, f, a, b }) => <S10Keg f={f} cam={mv(t, a, b, [4, 6.4, 8], [1.8, 5, 0.6], [3.2, 5.8, 6], [1.9, 5.2, 0.7], 44)} /> },
  // 34 June 28th 1914, Sarajevo
  { i: 359, tr: "flash", S: ({ t, f, a, b }) => <S24Sarajevo f={f} car={null} princip={false} cam={mv(t, a, b, [-30, 20, 30], [0, 2, -12], [-20, 12, 22], [0, 2, -8], 48)} /> },
  // 35 Archduke Franz Ferdinand + Sophie arrive
  { i: 367, tr: "whip", S: ({ t, f, a, b }) => <S24Sarajevo f={f} princip={false} car={{ x: lerp(-8, 4, (t - a) / (b - a)) }} cam={mv(t, a, b, [-10, 3.6, 11], [-6, 2, -1], [2, 3.4, 10], [4, 2, -1], 46)} /> },
  // 36 hidden in the crowd, young men, Black Hand
  { i: 386, tr: "zoom", S: ({ t, f, a, b }) => <BlackHand t={t} f={f} a={a} b={b} /> },
  // 37 the cars drive along the river, bomb, bounces, explodes under the next one
  { i: 421, tr: "whip", S: ({ t, f, a, b }) => <BombScene t={t} f={f} a={a} b={b} /> },
  // 38 plan failed, young men scatter, Princip walks away
  { i: 449, tr: "zoom", S: ({ t, f, a, b }) => <PrincipWalk t={t} f={f} a={a} b={b} /> },
  // 39 Archduke furious, town hall, visit the wounded
  { i: 470, tr: "whip", S: ({ t, f, a, b }) => <TownHall t={t} f={f} a={a} b={b} /> },
  // 40 history takes a wrong turn. Literally.
  { i: 492, tr: "zoom", S: ({ t, f, a, b }) => <WrongTurn t={t} f={f} a={a} b={b} stage={0} /> },
  // 41 nobody tells the driver... wrong street, someone shouts, stops, reverse
  { i: 502, tr: "whip", S: ({ t, f, a, b }) => <WrongTurn t={t} f={f} a={a} b={b} stage={1} /> },
  // 42 right in front of Gavrilo Princip
  { i: 525, tr: "zoom", S: ({ t, f, a, b }) => <WrongTurn t={t} f={f} a={a} b={b} stage={2} /> },
  // 43 Princip steps forward and fires two shots
  { i: 531, tr: "ghost", S: ({ t, f, a, b }) => <WrongTurn t={t} f={f} a={a} b={b} stage={3} /> },
  // 44 within minutes they are dead
  { i: 538, tr: "ghost", S: ({ t, f, a, b }) => <Mourning t={t} f={f} a={a} b={b} /> },
  // 45 Austria-Hungary blamed Serbia, chance to crush
  { i: 546, tr: "whip", S: ({ t, f, a, b }) => <><Meadow t={t} pre="dusk" /><Balls f={f} list={[{ n: "ah", p: [-3, 0, 0], r: 2.0, mood: "angry", rotY: 0.4, lookX: 0.7 }, { n: "rs", p: [3.6, 0, 0.6], r: 1.2, mood: t > T(555) ? "scared" : "shock", rotY: -0.4, lookX: -0.6, sweat: true }]} />{mv(t, a, b, [0, 4, 17], [0, 1.8, 0], [0, 3.4, 14], [0, 1.8, 0], 50)}</> },
  // 46 asked Germany: will you back us? The Kaiser said yes
  { i: 563, tr: "zoom", S: ({ t, f, a, b }) => <><Meadow t={t} pre="dusk" /><Balls f={f} list={[{ n: "ah", p: [-2.6, 0, 0], r: 1.8, mood: t > T(578) ? "happy" : "worry", rotY: 0.5, lookX: 0.7 }, { n: "de", p: [2.8, 0, -0.4], r: 1.9, mood: t > T(578) ? "smug" : "proud", rotY: -0.4, lookX: -0.6, tilt: t > T(578) ? Math.sin((t - T(578)) * 9) * 0.12 * (1 - seg(t, T(578) + 0.8, T(578) + 1.2)) : 0 }]} />{mv(t, a, b, [0, 4, 16], [0, 1.9, 0], [0, 3.4, 13], [0, 1.9, 0], 50)}</> },
  // 47 Germany would stand behind Austria: the blank cheque
  { i: 580, tr: "whip", S: ({ t, f, a, b }) => <Cheque t={t} f={f} a={a} b={b} /> },
  // 48 July 23rd: the ultimatum, 48 hours
  { i: 593, tr: "zoom", S: ({ t, f, a, b }) => <Ultimatum t={t} f={f} a={a} b={b} stage={0} /> },
  // 49 Serbia accepted almost everything. Almost. Not enough.
  { i: 617, tr: "whip", S: ({ t, f, a, b }) => <Ultimatum t={t} f={f} a={a} b={b} stage={1} /> },
  // 50 July 28th: Austria-Hungary declares war on Serbia
  { i: 626, tr: "flash", S: ({ t, f, a, b }) => <WarMap t={t} f={f} a={a} b={b} arrows={[{ a: [18.5, 45.6], b: [20.6, 43.6], c: "#e8c040", k0: T(635) }]} reds={["ah", "rs"]} balls={[{ n: "ah", p: at(17, 47.8), r: 1.7, mood: "angry", lookX: 0.6 }, { n: "rs", p: at(21, 43.6), r: 1.2, mood: "scared", sweat: true, lookX: -0.6, lookY: 0.4 }]} cam={[[5, 16, 20], [5, 0, 5], [5, 12, 15], [5, 0, 5]]} /> },
  // 51 the alliances began to pull: Russia mobilises
  { i: 640, tr: "whip", S: ({ t, f, a, b }) => <Mobilise t={t} f={f} a={a} b={b} /> },
  // 52 Germany demanded that Russia stop. Russia refused.
  { i: 657, tr: "zoom", S: ({ t, f, a, b }) => <><Meadow t={t} pre="dusk" /><Balls f={f} list={[{ n: "de", p: [-3, 0, 0], r: 1.9, mood: "angry", rotY: 0.4, lookX: 0.7 }, { n: "ru", p: [3.4, 0, -0.4], r: 2.3, mood: t > T(662) ? "smug" : "doubt" as BallMood, rotY: -0.4, lookX: -0.5 }]} />{mv(t, a, b, [0, 4, 17], [0, 2, 0], [0, 3.4, 14], [0, 2, 0], 50)}</> },
  // 53 the cousins sent desperate telegrams
  { i: 664, tr: "whip", S: ({ t, f, a, b }) => <Telegrams t={t} f={f} a={a} b={b} /> },
  // 54 but the generals had their plans, the trains were already moving
  { i: 681, tr: "zoom", S: ({ t, f, a, b }) => <TroopTrain t={t} f={f} a={a} b={b} /> },
  // 55 August 1st: Germany declares war on Russia
  { i: 693, tr: "flash", S: ({ t, f, a, b }) => <WarMap t={t} f={f} a={a} b={b} arrows={[{ a: [13, 52.5], b: [24, 53.5], c: "#7c8290", k0: T(696) }]} reds={["de", "ru", "ah", "rs"]} balls={[{ n: "de", p: at(10.5, 51.2), r: 1.8, mood: "angry", lookX: 0.6 }, { n: "ru", p: at(30, 55), r: 2.2, mood: "angry", lookX: -0.6 }]} cam={[[7, 34, 18], [7, 0, -11], [7, 28, 13], [7, 0, -11]]} /> },
  // 56 August 3rd: war on France
  { i: 701, tr: "whip", S: ({ t, f, a, b }) => <WarMap t={t} f={f} a={a} b={b} arrows={[{ a: [7.8, 49.6], b: [3.5, 48.4], c: "#7c8290", k0: T(704) }]} reds={["de", "ru", "ah", "rs", "fr"]} balls={[{ n: "de", p: at(10.5, 51.2), r: 1.8, mood: "angry", lookX: -0.6 }, { n: "fr", p: at(2.0, 46.6), r: 1.7, mood: "angry", lookX: 0.6 }]} cam={[[-9, 24, 13], [-9, 0, -5], [-9, 19, 9], [-9, 0, -5]]} /> },
  // 57 through a small neutral country: Belgium
  { i: 709, tr: "zoom", S: ({ t, f, a, b }) => <Schlieffen t={t} f={f} a={a} b={b} k1={(t - T(717)) / 1.2} k2={(t - T(721)) / 1.2} belgium /> },
  // 58 Britain had promised to protect Belgium... a scrap of paper
  { i: 727, tr: "whip", S: ({ t, f, a, b }) => <Scrap t={t} f={f} a={a} b={b} /> },
  // 59 August 4th: Britain declares war on Germany
  { i: 748, tr: "flash", S: ({ t, f, a, b }) => <WarMap t={t} f={f} a={a} b={b} arrows={[{ a: [0.5, 52.0], b: [5.5, 51.3], c: "#e04a4a", k0: T(752) }]} reds={["de", "ru", "ah", "rs", "fr", "uk", "be"]} balls={[{ n: "uk", p: at(-1.5, 52.8), r: 1.7, mood: "angry", lookX: 0.6 }, { n: "de", p: at(10.5, 51.2), r: 1.8, mood: "shock", lookX: -0.6, sweat: true }]} cam={[[-11, 25, 10], [-11, 0, -10], [-11, 20, 6], [-11, 0, -10]]} /> },
  // 60 in just one week the great powers of Europe were at war
  { i: 756, tr: "zoom", S: ({ t, f, a, b }) => <WarMap t={t} f={f} a={a} b={b} arrows={[]} reds={["de", "ru", "ah", "rs", "fr", "uk", "be"]} balls={[{ n: "uk", p: at(-1.5, 52.8), r: 1.5, mood: "angry" }, { n: "fr", p: at(2.0, 46.6), r: 1.6, mood: "angry" }, { n: "de", p: at(10.5, 51.2), r: 1.7, mood: "angry" }, { n: "ah", p: at(17, 47.8), r: 1.6, mood: "angry" }, { n: "ru", p: at(30, 55), r: 2.1, mood: "angry" }, { n: "rs", p: at(21, 43.8), r: 1.0, mood: "scared" }, { n: "be", p: at(4.6, 50.6), r: 0.8, mood: "scared" }]} cam={[[-2, 44, 30], [-1, 0, -4], [-1, 36, 24], [-1, 0, -4]]} dark /> },
  // 61 with their empires came the rest of the world... even Japan
  { i: 768, tr: "whip", S: ({ t, f, a, b }) => <GlobeScene t={t} f={f} a={a} b={b} who={["uk", "fr", "ru", "de", "jp"]} japanAt={T(787)} /> },
  // 62 in London the foreign secretary at his window: the lamps are going out
  { i: 791, tr: "ghost", S: ({ t, f, a, b }) => <Lamps t={t} f={f} a={a} b={b} /> },
  // 63 but in the streets people celebrated: Berlin, Paris, London
  { i: 822, tr: "flash", S: ({ t, f, a, b }) => <S50Berlin f={f} cam={mv(t, a, b, [0, 8.5, 22], [0, 4.2, -14], [0, 5.5, 14], [0, 4.2, -14], 52)} /> },
  // 64 young men rushed to sign up
  { i: 836, tr: "whip", S: ({ t, f, a, b }) => <SignUp t={t} f={f} a={a} b={b} /> },
  // 65 it will all be over by Christmas
  { i: 853, tr: "zoom", S: ({ t, f, a, b }) => <S50Berlin f={f} cam={mv(t, a, b, [-6, 4, 10], [-2, 3.4, -10], [-3, 3.6, 8], [-1, 3.4, -10], 46)} /> },
  // 66 millions boarded the trains with flowers in their rifles
  { i: 862, tr: "whip", S: ({ t, f, a, b }) => <S53Station f={f} cam={mv(t, a, b, [-8, 7.4, 20], [-4, 1.6, 1], [0, 6.4, 17], [-1, 1.8, 0], 50)} /> },
  // 67 they had no idea what was waiting for them
  { i: 878, tr: "ghost", S: ({ t, f, a, b }) => <Departure t={t} f={f} a={a} b={b} /> },
  // 68 not brave cavalry charges and quick victories
  { i: 887, tr: "zoom", S: ({ t, f, a, b }) => <Cavalry t={t} f={f} a={a} b={b} /> },
  // 69 machine guns, poison gas... and trenches
  { i: 901, tr: "flash", S: ({ t, f, a, b }) => <GasTrench t={t} f={f} a={a} b={b} /> },
  // 70 next episode: the German army races toward Paris, one battle by a river
  { i: 913, tr: "whip", S: ({ t, f, a, b }) => <NextEp t={t} f={f} a={a} b={b} /> },
];
const CS = [...SCN.map((s, n) => (n === 0 ? 0 : T(s.i) - 0.08)), WW1_DUR];
export const WW1_SCENES = SCN.length;

/* ================= scene sets ================= */
const Crosses: React.FC<{ t: number; f: number; cam: React.ReactNode }> = ({ t, cam }) => {
  const geo = useMemo(() => { const v = new THREE.BoxGeometry(0.22, 1.8, 0.16); v.translate(0, 0.9, 0); const h = new THREE.BoxGeometry(1.0, 0.2, 0.16); h.translate(0, 1.35, 0); return [v, h]; }, []);
  const mat = useMemo(() => new THREE.MeshToonMaterial({ color: "#f2efe6", gradientMap: ramp }), []);
  const pos = useMemo(() => { const o: [number, number][] = []; for (let r = 0; r < 16; r++) for (let c = -9; c <= 9; c++) o.push([c * 2.4 + (r % 2) * 0.3, -r * 3.2]); return o; }, []);
  const ref = [React.useRef<THREE.InstancedMesh>(null), React.useRef<THREE.InstancedMesh>(null)];
  React.useLayoutEffect(() => { const m = new THREE.Matrix4(); ref.forEach((R) => { if (!R.current) return; pos.forEach(([x, z], i) => { m.makeTranslation(x, 0, z); R.current!.setMatrixAt(i, m); }); R.current.instanceMatrix.needsUpdate = true; }); }, [pos]);
  const pop = useMemo(() => { const g = new THREE.CircleGeometry(0.16, 6); g.rotateX(-Math.PI / 2); return g; }, []);
  const popRef = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => { const m = new THREE.Matrix4(); let s = 9; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); if (!popRef.current) return; for (let i = 0; i < 900; i++) { m.makeTranslation(-24 + r() * 48, 0.06, 4 - r() * 58); popRef.current.setMatrixAt(i, m); } popRef.current.instanceMatrix.needsUpdate = true; }, []);
  return (<>
    <Env t={t} pre="dusk" clouds={8} spread={30} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]} receiveShadow><planeGeometry args={[300, 200]} /><meshLambertMaterial color="#4e6a3a" /></mesh>
    {geo.map((g, k) => <instancedMesh key={k} ref={ref[k]} args={[g, mat, pos.length]} castShadow />)}
    <instancedMesh ref={popRef} args={[pop, new THREE.MeshBasicMaterial({ color: "#d4262a" }), 900]} />
    <Flora n={60} area={[-60, 60, -110, -56]} seed={4} mix={{ broad: 2, cypress: 3, pine: 2, bush: 2 }} dark />
    <Flora n={30} area={[-40, -24, -50, 8]} seed={5} mix={{ bush: 3, rock: 1 }} dark /><Flora n={30} area={[24, 40, -50, 8]} seed={6} mix={{ bush: 3, rock: 1 }} dark />
    {cam}
  </>);
};

const CrownsFall: React.FC<B> = ({ t, f, a, b }) => {
  const N: Nation[] = ["de", "ah", "ru", "ot"]; const k = (i: number) => seg(t, a + 0.5 + i * 0.35, a + 1.0 + i * 0.35);
  return (<>
    <color attach="background" args={["#120c18"]} />
    <ambientLight intensity={0.35} /><spotLight position={[0, 14, 8]} angle={0.7} penumbra={0.6} intensity={300} color="#ffe6c0" castShadow />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[80, 60]} /><meshLambertMaterial color="#2a2030" /></mesh>
    <Curtain p={[0, 7, -8]} s={[30, 14]} color="#5a1420" folds={12} />
    {N.map((n, i) => { const x = -6.3 + i * 4.2, kk = k(i); return <group key={n}>
      <Box p={[x, 0.6, 0]} s={[2.6, 1.2, 2.6]} color="#3a3040" line={2} />
      <CountryBall n={n} p={[x, 1.2, 0]} r={1.25} mood={kk > 0.3 ? "sad" : "proud"} hat="none" f={f + i * 9} lookY={kk > 0.3 ? -0.5 : 0} />
      <Crown p={[x + kk * 1.6, 3.7 - kk * 3.2 + Math.sin(kk * Math.PI) * 0.8, kk * 1.2]} s={0.9} rot={[kk * 1.2, 0, -kk * 2.2]} />
      <Glow p={[x, 4, 0]} r={2.4} color="rgba(255,210,130,1)" o={0.25 * (1 - kk)} />
    </group>; })}
    {mv(t, a, b, [0, 4, 13], [0, 2, 0], [0, 3.4, 11], [0, 1.8, 0], 50)}
  </>);
};

const GlobeScene: React.FC<B & { who: Nation[]; japanAt?: number }> = ({ t, f, a, b, who, japanAt }) => (<>
  <color attach="background" args={["#0a0f2a"]} /><group position={[0, 0, -40]}><Stars p={[0, 0, 0]} s={[200, 120]} t={t} top="#070b26" bottom="#1a2050" n={240} /></group>
  <ambientLight intensity={0.45} /><directionalLight position={[-10, 8, 12]} intensity={1.8} color="#fff6e0" />
  <Globe p={[0, 3, 0]} r={4.2} rotY={t * 0.25} />
  {who.map((n, i) => { const ang = -1.2 + (i / Math.max(1, who.length - 1)) * 2.4, show = n === "jp" && japanAt ? seg(t, japanAt, japanAt + 0.4) : 1; if (show <= 0) return null; return <CountryBall key={n} n={n} p={[Math.sin(ang) * 6.6, 3.2 - Math.cos(ang) * 4.2 - (1 - show) * 3, 2 + Math.cos(ang) * 1.2]} r={who.length > 1 ? 1.1 : 1.7} mood={who.length > 1 ? "angry" : "proud"} hat={BALL[n].hat} f={f + i * 7} rotY={-ang * 0.4} />; })}
  {who.length === 1 ? Array.from({ length: 4 }, (_, i) => <Glow key={i} p={[Math.sin(t * 0.25 + i * 1.6) * 4.3, 3 + Math.cos(i * 2.1) * 2.4, Math.cos(t * 0.25 + i * 1.6) * 4.3]} r={1.4} color="rgba(255,80,80,1)" o={Math.cos(t * 0.25 + i * 1.6) > 0 ? 0.65 : 0} />) : null}
  {mv(t, a, b, [0, 4, 17], [0, 3, 0], [0, 3.6, 14], [0, 3, 0], 50)}
</>);

const Cousins: React.FC<{ f: number; moods: [string, string, string]; hug?: boolean }> = ({ f, moods, hug }) => (<>
  <Person p={[-3.2, 0, 0]} h={2.6} look={GEORGE} f={f} pose={{ mood: moods[0] as never, ...(hug ? { armR: [0.45, 0.7], armRK: 1 } : { arms: "chest", armK: 0.6 }), lookX: 0.4 } as never} />
  <Person p={[0, 0, -0.3]} h={2.7} look={WILLY} f={f + 9} pose={{ mood: moods[1] as never, ...(hug ? { armR: [0.45, 0.7], armRK: 1, armL: [-0.45, 0.7], armLK: 1 } : { armR: [0.3, 0.6], armRK: 1 }) } as never} />
  <Person p={[3.2, 0, 0]} h={2.65} look={NICKY} f={f + 17} pose={{ mood: moods[2] as never, ...(hug ? { armL: [-0.45, 0.7], armLK: 1 } : {}), lookX: -0.4 } as never} />
  <Shadowless />
</>);
const Shadowless: React.FC = () => null;

const Letters: React.FC<B> = ({ t, f, a, b }) => (<>
  <Palace t={t} />
  <Table p={[0, 0, 1]} w={8} d={2.4} h={1.3} top="#f2efe6" />
  <group position={[0, 1.45, 1]}>{[[-2.4, 0.2, "#f2efe6"], [-0.6, 0.1, "#f8e8c0"], [1.4, -0.1, "#f2efe6"]].map(([x, r], i) => <Paper key={i} p={[x as number, 0.02, 0]} rot={[-Math.PI / 2, 0, r as number]} s={0.8} />)}
    {/* wedding cake */}<Cyl p={[2.8, 0.35, 0]} rt={0.7} h={0.7} color="#fff6f0" line={2} /><Cyl p={[2.8, 0.95, 0]} rt={0.5} h={0.5} color="#fff6f0" line={2} /><Cyl p={[2.8, 1.4, 0]} rt={0.3} h={0.4} color="#fff6f0" line={2} /><Glow p={[2.8, 1.8, 0]} r={0.4} color="rgba(255,220,140,1)" o={0.9} /></group>
  {/* letters flying between the cousins */}
  {[0, 1, 2].map((i) => { const u = ((t - a) * 0.45 + i / 3) % 1, x = lerp(-3, 3, u) * (i % 2 ? -1 : 1); return <Paper key={i} p={[x, 3.4 + Math.sin(u * Math.PI) * 1.6, -0.4]} rot={[0.2, u * 5, 0.3]} s={0.6} />; })}
  <Person p={[-3.6, 0, -0.6]} h={2.6} look={GEORGE} f={f} pose={{ mood: "laugh", armR: [0.4, 0.8], armRK: 1 }} />
  <Person p={[0, 0, -1]} h={2.7} look={WILLY} f={f + 9} pose={{ mood: "grin", arms: "up", armK: 0.7 }} />
  <Person p={[3.6, 0, -0.6]} h={2.65} look={NICKY} f={f + 17} pose={{ mood: "smile", armL: [-0.4, 0.8], armLK: 1 }} />
  {mv(t, a, b, [0, 4.2, 12], [0, 2.2, 0], [0, 3.6, 9.5], [0, 2.2, 0], 52)}
</>);

const AlsaceScene: React.FC<B> = ({ t, f, a, b }) => {
  const pts: [number, number][] = [[5.8, 49.5], [6.6, 48.9], [7.0, 48.3], [6.9, 47.6], [7.6, 47.6], [8.2, 48.9], [6.9, 49.5], [6.4, 49.6]];
  const pulse = 0.5 + 0.5 * Math.sin(t * 5);
  return (<>
    <MapWorld t={t} tint={{ de: "#9aa2b4" }} />
    {(() => { const P = pts.map(([lo, la]) => { const [x, z] = ll(lo, la); return new THREE.Vector2(x, -z); }); return <mesh position={[0, 1.27, 0]} rotation={[-Math.PI / 2, 0, 0]}><shapeGeometry args={[new THREE.Shape(P)]} /><meshBasicMaterial color={new THREE.Color("#4f7be0").lerp(new THREE.Color("#9aa2b4"), 0.3 + 0.3 * pulse)} transparent opacity={0.92} /></mesh>; })()}
    <MapLabel lon={9.6} lat={48.4} text="ALSACE-LORRAINE" s={0.55} color="#ffd24a" />
    <Balls f={f} list={[{ n: "fr", p: at(3.0, 47.4), r: 1.6, mood: "angry", lookX: 0.8, rotY: 0.4 }, { n: "de", p: at(10.5, 51.0, 1.2), r: 1.6, mood: "smug", lookX: -0.6, rotY: -0.3 }]} />
    {mv(t, a, b, [-11, 13, 13], [-9, 0, -1], [-10, 10, 10], [-9, 0, -1], 48)}
  </>);
};

const FactoryScene: React.FC<B> = ({ t, f, a, b }) => (<>
  <Env t={t} pre="sunset" clouds={6} spread={30} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]} receiveShadow><planeGeometry args={[300, 200]} /><meshLambertMaterial color="#7a7468" /></mesh>
  <Factory p={[-12, 0, -16]} t={t} /><Factory p={[10, 0, -20]} t={t + 3} /><Factory p={[30, 0, -26]} t={t + 5} />
  {Array.from({ length: 8 }, (_, i) => <Building key={i} p={[-40 + i * 11, 0, -44]} s={[9, 8 + (i % 3) * 3, 7]} color={["#b8a088", "#c8b098", "#a89078"][i % 3]} seed={i + 1} lit={0.4} />)}
  <Rails z={-4} x0={-60} x1={60} /><group position={[lerp(-20, 6, (t - a) / (b - a)), 0.15, -4]}><SteamTrain p={[0, 0, 0]} t={t} cars={3} /></group>
  <Flora n={40} area={[-70, 70, -60, -48]} seed={8} mix={{ broad: 2, cypress: 2, bush: 2 }} />
  <CountryBall n="de" p={[-2, 0, 4]} r={1.8} mood="proud" hat="pickel" f={f} rotY={0.2} />
  {[[-7, 3.6, "strain"], [3.4, 5.2, "proud"], [6.4, 3.8, "tired"]].map(([x, z, m], i) => <Person key={i} p={[x as number, 0, z as number]} h={2.3} look={{ ...civ(i + 80), outfit: "shirt", headdress: "cap", headColor: "#3a3a42" }} f={f + i * 11} pose={{ mood: m as never, ...(i === 0 ? { arms: "box", armK: 1, lean: 0.3 } : i === 1 ? { armR: [0.3, 0.8], armRK: 1 } : { arms: "down" }) } as never} />)}
  {[[-9.5, 4.2], [-8.5, 4.6]].map(([x, z], i) => <Crate key={i} p={[x, 0.45, z]} color="#6a5a42" label={i ? undefined : "STEEL"} />)}
  {mv(t, a, b, [-4, 4.2, 18], [2, 4, -8], [2, 4, 15], [4, 4.4, -8], 54)}
</>);

const SeaRace: React.FC<B> = ({ t, f, a, b }) => { const u = (t - a); return (<>
  <Sky top="#4a7ab8" bottom="#d8e8f4" z={-260} y={40} k={6} /><ambientLight intensity={0.5} /><directionalLight position={[-20, 30, 20]} intensity={1.6} color="#fff2d8" castShadow />
  <Ocean t={t} />
  <Clouds t={t} n={7} seed={3} area={[-120, 120, -200, -100]} y={[26, 46]} scale={3} />
  <Dreadnought p={[u * 2.4 - 6, 0, -4]} t={t} hull="#6a7280" /><Dreadnought p={[u * 2.2 - 4, 0, 6]} t={t + 2} hull="#5a6270" />
  <CountryBall n="uk" p={[u * 2.4 - 6 + 4.6, 1.6, -4]} r={1.0} mood="smug" hat="tophat" f={f} rotY={0.3} />
  <CountryBall n="de" p={[u * 2.2 - 4 + 4.6, 1.6, 6]} r={1.0} mood="angry" hat="pickel" f={f} rotY={0.2} lookX={-0.4} lookY={0.3} />
  <NFlag p={[u * 2.4 - 6 - 7, 1.6, -4]} n="uk" f={f} h={3} s={1.2} rotY={Math.PI} /><NFlag p={[u * 2.2 - 4 - 7, 1.6, 6]} n="de" f={f} h={3} s={1.2} rotY={Math.PI} />
  {mv(t, a, b, [u * 2.3 - 2 - 4, 6, 24], [u * 2.3 - 5, 2, 0], [u * 2.3 + 4, 4.6, 20], [u * 2.3 - 3, 2, 0], 50)}
</>); };

const SmallBall: React.FC<{ f: number; p: V3; c: string; mood?: BallMood }> = ({ f, p, c, mood = "happy" }) => (
  <group position={[p[0], p[1] + 0.7 + Math.abs(Math.sin(f * 0.18)) * 0.25, p[2]]}><mesh castShadow><sphereGeometry args={[0.7, 24, 18]} /><meshToonMaterial color={c} gradientMap={ramp} /></mesh><mesh><sphereGeometry args={[0.74, 24, 18]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    <CanvasPlane p={[0, 0.1, 0.69]} s={[0.8, 0.42]} px={[200, 105]} draw={(cx, W, H) => { cx.clearRect(0, 0, W, H); [W * 0.3, W * 0.7].forEach((x) => { cx.fillStyle = "#fff"; cx.strokeStyle = INK; cx.lineWidth = 5; cx.beginPath(); cx.ellipse(x, H / 2, W * 0.13, H * 0.36, 0, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = INK; cx.beginPath(); cx.arc(x + (mood === "worry" ? -4 : 6), H / 2, W * 0.05, 0, 7); cx.fill(); }); }} /></group>
);
const Patchwork: React.FC<B> = ({ t, f, a, b }) => {
  const cols = ["#e8c8a0", "#a8c8e8", "#c8e8a8", "#e8a8b8", "#d8c8f0", "#f0e0a0", "#b8e0d8", "#e8b890", "#c0c0e8", "#e0d0b0"];
  return (<>
    <MapWorld t={t} tint={{ ah: "#e8d04a" }} />
    <CountryBall n="ah" p={at(16.5, 47.8, 1.1)} r={2.0} mood="worry" f={f} sweat />
    {cols.map((c, i) => { const ang = (i / cols.length) * Math.PI * 2, R = 4.6 + (i % 2) * 0.8; const show = seg(t, a + 0.3 + i * 0.12, a + 0.6 + i * 0.12); const [cx, , cz] = at(16.5, 47.8); return show > 0 ? <SmallBall key={i} f={f + i * 5} p={[cx + Math.cos(ang) * R, 1.1 - (1 - show) * 2, cz + Math.sin(ang) * R * 0.6]} c={c} mood={t > T(215) ? "worry" : "happy"} /> : null; })}
    {mv(t, a, b, [2, 11, 13], [1.7, 1, -2.5], [2, 9, 10], [1.7, 1, -2.5], 48)}
  </>);
};

const SickMan: React.FC<B> = ({ t, f, a, b }) => (<>
  <Room wall="#d8c8b0" floor="#7a5a3a" />
  <group position={[0, 0, -3]}><Box p={[0, 0.7, 0]} s={[4.4, 0.6, 2.6]} color="#7a4a2a" /><Box p={[-2.1, 1.3, 0]} s={[0.3, 2, 2.6]} color="#6a3a22" /><Box p={[0.6, 1.08, 0]} s={[3.2, 0.25, 2.5]} color="#f2efe6" line={2} /><Box p={[0.8, 1.35, 0]} s={[2.6, 0.3, 2.4]} color="#5a7ab8" line={2} /><Box p={[-1.4, 1.35, 0]} s={[0.9, 0.35, 1.6]} color="#fff" line={2} /></group>
  <CountryBall n="ot" p={[-1.2, 0.95, -3]} r={1.0} mood="sad" hat="fez" f={f} sweat tilt={-0.25} />
  <group position={[-0.2, 2.6, -2.2]} rotation={[0, 0, 0.6]}><Cyl p={[0, 0, 0]} rt={0.05} h={0.7} color="#f2efe6" line={1} /><Cyl p={[0, -0.32, 0]} rt={0.07} h={0.08} color="#d4262a" line={1} /></group>
  <Balls f={f} list={[{ n: "ru", p: [-4.6, 0, 0.6], r: 1.4, mood: "smug", rotY: 0.5, lookX: 0.7 }, { n: "uk", p: [-1.6, 0, 2.2], r: 1.2, mood: "smug", rotY: 0.2, lookX: 0.4, lookY: 0.4 }, { n: "fr", p: [1.6, 0, 2.2], r: 1.2, mood: "smug", rotY: -0.2, lookX: -0.4, lookY: 0.4 }, { n: "ah", p: [4.6, 0, 0.6], r: 1.4, mood: "smug", rotY: -0.5, lookX: -0.7 }, { n: "it", p: [3.0, 0, -1.4], r: 0.9, mood: "smug", rotY: -0.4, lookX: -0.7 }]} />
  <Table p={[4.6, 0, -5.5]} w={1.6} d={1.2} h={1.1} /><Barrel p={[4.4, 1.2, -5.5]} s={0.4} color="#c0e0f0" />
  {mv(t, a, b, [0, 4.4, 13], [0, 1.6, -1], [0, 3.6, 10.5], [0, 1.6, -1.5], 50)}
</>);

const Sides: React.FC<B & { stage: number }> = ({ t, f, a, b, stage }) => {
  const L: Nation[] = ["de", "ah", "it"], R: Nation[] = ["fr", "ru", "uk"]; const k = stage === 0 ? ez((t - a - 0.4) / 1.6) : 1;
  const start: Record<string, V3> = { de: [-1, 0, 2], ah: [2, 0, -2], it: [3.4, 0, 2], fr: [-3, 0, -1], ru: [0.4, 0, -0.4], uk: [-3.6, 0, 2.6] };
  const pos = (n: Nation, i: number, side: number): V3 => lv(start[n], [side * (3.6 + i * 2.4), 0, i === 1 ? -1.2 : 0.6], k);
  const hl = stage === 1 ? "L" : stage === 2 ? "R" : "";
  return (<>
    <Meadow t={t} pre={stage === 3 ? "sunset" : "day"} clear={14} />
    {L.map((n, i) => <CountryBall key={n} n={n} p={pos(n, i, -1)} r={n === "it" ? 1.15 : 1.45} mood={hl === "R" ? "worry" : stage === 3 ? "smug" : "proud"} hat={BALL[n].hat} rotY={0.4 * k} lookX={0.5 * k} f={f + i * 7} />)}
    {R.map((n, i) => <CountryBall key={n} n={n} p={pos(n, i, 1)} r={n === "ru" ? 1.7 : 1.4} mood={hl === "L" ? "worry" : stage === 3 ? "smug" : "proud"} hat={BALL[n].hat} rotY={-0.4 * k} lookX={-0.5 * k} f={f + i * 7 + 3} />)}
    {hl ? <Glow p={[hl === "L" ? -6 : 6, 1, 0]} r={7} color={hl === "L" ? "rgba(255,200,80,1)" : "rgba(120,170,255,1)"} o={0.35} /> : null}
    {stage === 3 ? <><Box p={[0, 0.05, 0]} s={[0.4, 0.1, 10]} color="#f2efe6" line={1} /></> : null}
    {mv(t, a, b, stage === 1 ? [-5, 4, 13] : stage === 2 ? [5, 4, 13] : [0, 5, 17], stage === 1 ? [-6, 1.6, 0] : stage === 2 ? [6, 1.6, 0] : [0, 1.6, 0], stage === 1 ? [-6, 3.4, 11] : stage === 2 ? [6, 3.4, 11] : [0, 4, 14.5], stage === 1 ? [-6, 1.6, 0] : stage === 2 ? [6, 1.6, 0] : [0, 1.6, 0], 50)}
  </>);
};

const Dominoes: React.FC<B> = ({ t, f, a, b }) => {
  const names = ["SERBIA", "AUSTRIA", "RUSSIA", "GERMANY", "FRANCE", "BRITAIN"]; const pos: [number, number][] = [[20.8, 44.0], [16.5, 47.6], [27, 52], [11, 51.2], [2.6, 47.2], [-1.8, 52.6]];
  const t0 = T(306) + 0.2;
  return (<>
    <MapWorld t={t} />
    {names.map((nm, i) => { const [x, z] = ll(pos[i][0], pos[i][1]); const ang = seg(t, t0 + i * 0.55, t0 + i * 0.55 + 0.45) * 1.45; return <Domino key={nm} p={[x, 1.2, z]} yaw={[2.2, 0, 2.8, 0.1, -0.4, 0][i]} h={3.6} w={1.8} th={0.5} ang={ang} label={nm.slice(0, 3)} pips={i + 1} />; })}
    {mv(t, a, b, [-2, 30, 24], [-2, 0, -1], [-2, 24, 19], [-2, 0, -1], 50)}
  </>);
};

const KegBlow: React.FC<B> = ({ t, f, a, b }) => {
  const boom = seg(t, T(323) - 0.05, T(323) + 0.5);
  return (<>
    <S10Keg f={f} cam={mv(t, a, b, [0, 5, 19], [0, 3.6, 0], [0, 6.5, 23], [0, 4, 0], 50, 56)} />
    {boom > 0 ? <><Glow p={[0, 3, 0]} r={6 + boom * 24} color="rgba(255,170,60,1)" o={0.9 * (1 - boom * 0.3)} /><Glow p={[0, 3, 0]} r={3 + boom * 12} color="rgba(255,255,220,1)" o={0.9} /><Blast p={[0, 0, -1]} s={1 + boom * 2} f={f} /></> : null}
  </>);
};

const WarRoom: React.FC<B> = ({ t, f, a, b }) => (<>
  <Room wall="#8a7a6a" floor="#5a3e24" />
  <Banner p={[0, 6, -7.7]} n="de" w={2} h={4.4} />
  <Table p={[0, 0, 0]} w={7} d={4} h={1.4} top="#5a3a22" />
  <CanvasPlane p={[0, 1.5, 0]} rot={[-Math.PI / 2, 0, 0]} s={[6.4, 3.6]} px={[640, 360]} draw={(c, W, H) => { c.fillStyle = "#c8d8e0"; c.fillRect(0, 0, W, H); c.fillStyle = "#e8dcb0"; c.beginPath(); c.moveTo(60, 80); c.lineTo(560, 40); c.lineTo(620, 320); c.lineTo(80, 340); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.strokeStyle = "#5a4a3a"; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(300, 50); c.lineTo(330, 330); c.stroke(); c.setLineDash([]); c.strokeStyle = "#c0262e"; c.lineWidth = 14; c.beginPath(); c.moveTo(360, 140); c.quadraticCurveTo(220, 90, 170, 230); c.stroke(); c.fillStyle = "#c0262e"; c.beginPath(); c.moveTo(150, 250); c.lineTo(150, 200); c.lineTo(200, 230); c.fill(); }} />
  {[[-1.5, 0.4], [0.6, -0.6], [1.8, 0.8]].map(([x, z], i) => <group key={i} position={[x, 1.6, z]}><Cyl p={[0, 0.2, 0]} rt={0.03} h={0.4} color="#c8c8c8" line={0} /><Ball p={[0, 0.42, 0]} r={0.1} color="#c0262e" /></group>)}
  {[0, 1, 2, 3].map((i) => <Person key={i} p={[[-4.3, -1.6, 1.6, 4.3][i], 0, [-0.5, -2.6, -2.6, -0.5][i]]} h={2.5} look={GENERAL(i)} f={f + i * 9} pose={({ mood: (["cunning", "proud", "doubt", "strain"] as const)[i], ...(i === 1 ? { arms: "point", armK: 1 } : i === 3 ? { arms: "chest", armK: 1 } : {}) }) as never} />)}
  <Glow p={[0, 6, 0]} r={4} color="rgba(255,220,150,1)" o={0.35} />
  {mv(t, a, b, [0, 7, 9], [0, 1.6, -0.5], [1.5, 5.6, 7.5], [0, 1.8, -0.8], 52)}
</>);

const Schlieffen: React.FC<B & { k1: number; k2: number; belgium?: boolean }> = ({ t, f, a, b, k1, k2, belgium }) => {
  const [px, pz] = ll(2.35, 48.85), [bx, bz] = ll(4.6, 50.7);
  return (<>
    <MapWorld t={t} tint={belgium ? { be: "#ffd84a" } : {}} />
    <MapArrow a={[8.5, 51.6]} b={[4.4, 50.2]} k={clamp(k1 * 2)} /><MapArrow a={[4.0, 50.4]} b={[2.6, 48.4]} k={clamp(k1 * 2 - 1)} />
    {!belgium ? <MapArrow a={[9.5, 50.2]} b={[27, 52.5]} y={1.9} color="#5a606c" depth={0.4} k={clamp(k2)} /> : null}
    <MapLabel lon={2.35} lat={48.2} text="PARIS" s={0.7} />
    {belgium ? <MapLabel lon={4.6} lat={51.6} text="BELGIUM" s={0.6} color="#ffd24a" /> : null}
    <Cyl p={[px, 1.3, pz]} rt={0.35} h={0.8} color="#ffe070" line={2} />
    <CountryBall n="de" p={at(10.5, 51.5, 1.2)} r={1.8} mood="smug" f={f} rotY={-0.2} lookX={-0.7} />
    <CountryBall n="be" p={[bx + 0.4, 0.8, bz + 0.2]} r={belgium ? 1.2 : 0.9} mood={belgium ? "scared" : "shock"} f={f} rotY={0.3} lookX={0.7} sweat />
    <CountryBall n="fr" p={[px - 0.6, 0.9, pz + 3.4]} r={1.6} mood={k1 > 0.5 ? "scared" : "worry"} f={f} rotY={0.3} lookX={0.6} lookY={0.3} sweat={k1 > 0.5} />
    {!belgium ? <CountryBall n="ru" p={at(24, 52.5)} r={2.0} mood={k2 > 0.5 ? "angry" : "happy"} f={f} rotY={-0.5} lookX={-0.7} /> : null}
    {mv(t, a, b, [-1, 24, 33], [-1, 0, -4], [-1, 19, 28], [-1, 0, -4], 50)}
  </>);
};

const BlackHand: React.FC<B> = ({ t, f, a, b }) => {
  const MEN: Look[] = [PRINCIP, { ...civ(91), body: "#2a2a30", outfit: "suit", tie: "#2a2a2a", headdress: "cap", headColor: "#2a2a2a", beard: "none" }, { ...civ(97), body: "#3a2a2a", outfit: "suit", tie: "#2a2a2a", headdress: undefined, beard: "stubble" }, { ...civ(103), body: "#2a3040", outfit: "suit", tie: "#2a2a2a", headdress: "tophat", headColor: "#1a1a22", beard: "none" }];
  return (<>
    <S24Sarajevo f={f} car={null} princip={false} extra={<>
      {MEN.map((lk, i) => <Person key={i} p={[-6 + i * 2.6, 0.05, 4.6 + (i % 2) * 0.6]} h={2.25} look={lk} f={f + i * 7} pose={({ mood: (["angry", "cunning", "worry", "frustrated"] as const)[i], ...(i === 1 ? { arms: "chest", armK: 1 } : {}), lookX: [0.5, -0.4, 0.6, -0.6][i] }) as never} />)}
      {t > T(406) ? <group position={[-3.4, 1.4, 5.8]}><Ball p={[0, 0, 0]} r={0.28} color="#2a2a2a" /><Cyl p={[0, 0.3, 0]} rt={0.03} h={0.3} color="#c8a040" line={1} /></group> : null}
      {t > T(417) ? <CanvasPlane p={[-2.2, 4.6, 3.2]} s={[2.4, 2.4]} px={[240, 240]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "rgba(12,10,14,.92)"; c.beginPath(); c.arc(W / 2, H / 2, W * 0.46, 0, 7); c.fill(); c.strokeStyle = "#c0262e"; c.lineWidth = 10; c.stroke(); c.fillStyle = "#0b0d1a"; c.strokeStyle = "#f2efe6"; c.lineWidth = 6; c.beginPath(); c.ellipse(W / 2, H * 0.6, W * 0.17, H * 0.2, 0, 0, 7); c.fill(); c.stroke(); [-0.2, -0.07, 0.07, 0.2].forEach((dx, k) => { c.beginPath(); c.ellipse(W / 2 + dx * W, H * 0.36 - (k === 1 || k === 2 ? 10 : 0), W * 0.055, H * 0.12, 0, 0, 7); c.fill(); c.stroke(); }); }} /> : null}
    </>} cam={mv(t, a, b, [-10, 3.2, 14], [-3, 2.2, 4], [-7, 3, 11.5], [-2.6, 2.2, 4.5], 46)} />
  </>);
};

const BombScene: React.FC<B> = ({ t, f, a, b }) => {
  const tb = T(431), tx = T(441); const cx = lerp(-12, 6, (t - a) / (b - a)); const fl = seg(t, tb, tx);
  const bomb: V3 = [lerp(-5, cx - 1.8, fl), 2.2 + Math.sin(fl * Math.PI) * 3, lerp(6, -0.6, fl)];
  const ex = seg(t, tx, tx + 0.6);
  return (<>
    <S24Sarajevo f={f} princip={false} panic={t > tx} car={{ x: cx, franz: { mood: t > tx ? "shock" : "proud", lookX: -0.7 }, sophie: { mood: t > tx ? "terrified" : "smile", arms: t > tx ? "head" : undefined, armK: 1 } }} extra={<>
      <group position={[cx - 9, 0, -0.6]}><Box p={[0, 0.95, 0]} s={[5.2, 0.9, 2.0]} color="#3a2a22" /><Box p={[2.45, 1.15, 0]} s={[1.4, 0.8, 1.5]} color="#2a2a2a" /><mesh position={[-1.7, 0.55, 1.05]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.55, 0.55, 0.16, 16]} /><meshToonMaterial color="#16161a" gradientMap={ramp} /></mesh><mesh position={[2.1, 0.55, 1.05]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.55, 0.55, 0.16, 16]} /><meshToonMaterial color="#16161a" gradientMap={ramp} /></mesh></group>
      {t > tb && t < tx ? <><Ball p={bomb} r={0.25} color="#2a2a2a" /><Glow p={[bomb[0], bomb[1] + 0.35, bomb[2]]} r={0.4} color="rgba(255,200,80,1)" o={0.9} /></> : null}
      {ex > 0 ? <group position={[cx - 9, 0, -0.6]}><Glow p={[0, 1.5, 0]} r={2 + ex * 9} color="rgba(255,160,50,1)" o={0.9 * (1 - ex * 0.5)} /><Blast p={[0, 0, 0]} s={0.6 + ex * 0.8} f={f} /></group> : null}
    </>} cam={mv(t, a, b, [cx - 14, 5, 15], [cx - 3, 1.8, -1], [cx - 6, 4.2, 14], [cx - 4, 1.8, -1], 50)} />
  </>);
};

const PrincipWalk: React.FC<B> = ({ t, f, a, b }) => {
  const scatter = (i: number): V3 => [lerp(-2 + i * 1.2, -12 + i * 8, ez((t - a) / 2)), 0.05, lerp(5, 9 + i, ez((t - a) / 2))];
  const pw = t > T(457) ? (t - T(457)) : 0; const px = 2 + pw * 1.1;
  return (<>
    <S24Sarajevo f={f} car={null} princip={false} extra={<>
      {[0, 1, 2].map((i) => t < T(457) + 0.5 ? <Person key={i} p={scatter(i)} h={2.2} look={{ ...civ(91 + i * 6), body: "#2a2a30", outfit: "suit" }} f={f + i * 5} pose={{ mood: "terrified", walk: f * 0.5, speed: 1, flip: i === 0 } as never} /> : null)}
      <Person p={[px, 0.05, 6.4]} h={2.25} look={PRINCIP} f={f} pose={{ mood: t > T(463) ? "frustrated" : "worry", walk: px * 3.4, speed: pw > 0 ? 0.8 : 0, hunch: 0.3, lookY: -0.4 } as never} />
    </>} cam={mv(t, a, b, [px - 8, 3, 15], [px, 2, 5], [px - 3, 2.8, 13], [px + 1.5, 2, 5], 44)} />
  </>);
};

const TownHall: React.FC<B> = ({ t, f, a, b }) => (<>
  <Env t={t} pre="day" clouds={8} spread={40} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -20]} receiveShadow><planeGeometry args={[300, 200]} /><meshLambertMaterial color="#c8bca4" /></mesh>
  {/* Moorish-revival town hall: striped facade, arches, dome */}
  <group position={[0, 0, -16]}>
    <Box p={[0, 6, 0]} s={[22, 12, 8]} color="#e8c8a0" />{Array.from({ length: 6 }, (_, i) => <Box key={i} p={[0, 1 + i * 2, 4.03]} s={[22, 0.5, 0.05]} color="#c0503a" line={0} />)}
    {Array.from({ length: 5 }, (_, i) => <group key={i}><Box p={[-8 + i * 4, 3, 4.06]} s={[2.4, 4, 0.05]} color="#3a2a2a" line={2} /><Cyl p={[-8 + i * 4, 5, 4.06]} rt={1.2} h={0.05} color="#3a2a2a" rot={[Math.PI / 2, 0, 0]} line={2} /></group>)}
    <Cyl p={[0, 13.5, 0]} rt={3} rb={3.6} h={3} color="#c0503a" line={2} /><Cyl p={[0, 15.6, 0]} rt={0.1} rb={2.6} h={2} color="#c0503a" line={2} />
    {[-11, 11].map((x) => <Cyl key={x} p={[x, 7.5, 3.6]} rt={0.9} h={15} color="#e8c8a0" line={2} />)}
    <Box p={[0, 0.3, 6]} s={[10, 0.6, 3]} color="#d8ccb4" line={2} />
  </group>
  <NFlag p={[-14, 0, -10]} n="ah" f={f} h={8} s={2} /><NFlag p={[14, 0, -10]} n="ah" f={f + 12} h={8} s={2} />
  <Flora n={20} area={[-34, -16, -26, -8]} seed={12} mix={{ broad: 2, cypress: 2 }} /><Flora n={20} area={[16, 34, -26, -8]} seed={13} mix={{ broad: 2, cypress: 2 }} />
  <Person p={[-1.2, 0.6, -9.6]} h={2.5} look={FRANZ} f={f} pose={{ mood: t > T(482) ? "frustrated" : "angry", arms: t > T(482) ? "point" : "chest", armK: 1, nerv: 0.3 }} />
  <Person p={[0.9, 0.6, -9.8]} h={2.4} look={SOPHIE} f={f + 7} pose={{ mood: "worry", arms: "chest", armK: 0.8, lookX: -0.5 }} />
  {[0, 1, 2, 3].map((i) => <Person key={i} p={[-6 + i * 4, 0, -5.5 + (i % 2)]} h={2.3} look={civ(120 + i)} f={f + i * 9} pose={({ mood: (["gulp", "worry", "deadpan", "doubt"] as const)[i] }) as never} />)}
  {mv(t, a, b, [0, 3.6, 8], [0, 3.4, -12], [0, 3, 3], [0, 3, -12], 50)}
</>);

// wrong turn on Franz Joseph Street: stage 0 the turn, 1 shout + stop + reverse, 2 Princip in front, 3 two shots
const WrongTurn: React.FC<B & { stage: number }> = ({ t, f, a, b, stage }) => {
  const u = (t - a) / (b - a);
  const carX = stage === 0 ? lerp(-12, -4, ez(u)) : stage === 1 ? (t < T(520) ? lerp(-4, 3, ez((t - a) / (T(520) - a))) : t < T(522) ? 3 : lerp(3, 1.8, seg(t, T(522), b))) : 1.8;
  const rot = stage === 0 ? lerp(0, 0.35, ez(u)) : 0.35 * (1 - (stage === 1 ? ez(u) : 1)) ;
  const shots = stage === 3 ? [T(535) + 0.25, T(536) + 0.3] : [];
  const flash = shots.reduce((m, s) => Math.max(m, 1 - clamp(Math.abs(t - s) / 0.12)), 0);
  const fear = stage >= 2;
  return (<>
    <Env t={t} pre="day" clouds={6} spread={34} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -20]} receiveShadow><planeGeometry args={[300, 200]} /><meshLambertMaterial color="#b8a888" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 8]}><planeGeometry args={[200, 4]} /><meshLambertMaterial color="#cfc6b4" /></mesh>
    {Array.from({ length: 9 }, (_, i) => <Building key={i} p={[-36 + i * 8.2, 0, -10]} s={[7.6, 7 + ((i * 5) % 4) * 1.3, 6]} color={["#e8d8b8", "#d8b890", "#f0e0c0", "#c8a888"][i % 4]} seed={i + 30} lit={0.12} trim={["#8a3a2a", "#5a4a6a", "#3a5a4a"][i % 3]} />)}
    {/* the corner shop (Moritz Schiller's delicatessen) */}
    <group position={[6, 0, -4.6]}><Box p={[0, 0.02, 0]} s={[6, 0.04, 2]} color="#a89c88" line={0} /><Box p={[0, 2.6, -0.9]} s={[5.6, 0.7, 0.3]} color="#2f6a3a" line={2} /><Crate p={[-2, 0.45, 0]} color="#8a6a42" /><Barrel p={[2, 0, 0]} s={0.9} color="#7a4a22" /></group>
    <StreetLamp p={[-12, 0, -3.6]} on={0} /><StreetLamp p={[14, 0, -3.6]} on={0} flip />
    <Flora n={8} area={[-30, 30, -5.2, -4.4]} seed={21} mix={{ broad: 2, cypress: 1 }} gap={6} />
    <group position={[carX, 0, -0.4]} rotation={[0, rot, 0]}>
      <Car1914Local />
      <Person p={[1.3, 0.6, -0.3]} h={2.3} look={{ skin: "#efc9a4", body: "#3a3a42", outfit: "shirt", hair: "short", hairColor: "#2a1a10", beard: "mustache", beardColor: "#2a1a10", eyes: "small", iris: "#5a5a6a", headdress: "cap", headColor: "#2a2a3a", shoe: "#16161a" }} f={f} pose={{ mood: stage === 1 && t > T(516) ? "shock" : fear ? "terrified" : "deadpan", arms: "box", armK: 1 }} />
      <Person p={[-1.6, 0.75, 0.4]} h={2.5} look={FRANZ} f={f + 5} pose={{ mood: fear ? "shock" : "doubt", lookX: 0.6 } as never} />
      <Person p={[-2.7, 0.75, 0.3]} h={2.4} look={SOPHIE} f={f + 11} pose={{ mood: fear ? "terrified" : "worry", lookX: 0.6 } as never} />
    </group>
    {/* the man who shouts */}
    {stage === 1 ? <Person p={[-6, 0.05, 6.4]} h={2.3} look={{ ...GENERAL(5), headdress: "kepi", headColor: "#3a4a6a" }} f={f} pose={{ mood: t > T(516) ? "angry" : "doubt", arms: t > T(516) ? "point" : "down", armK: 1 }} /> : null}
    {/* Princip outside the shop */}
    <Person p={[stage >= 3 ? lerp(5.2, 3.6, seg(t, T(531), T(533))) : 5.2, 0.05, stage >= 2 ? 2.6 : -3.4]} h={2.25} look={PRINCIP} f={f} pose={{ mood: stage >= 3 ? "angry" : stage === 2 ? "shock" : "tired", arms: stage >= 3 ? "point" : "down", armK: 1, lookX: -0.7, flip: true } as never} />
    {[0, 1, 2, 3].map((i) => <Person key={i} p={[-14 + i * 3.6, 0.05, 7.4 + (i % 2) * 0.6]} h={2.2} look={civB(i + 140)} f={f + i * 9} pose={({ mood: fear ? (["terrified", "shock", "gulp", "terrified"] as const)[i] : (["doubt", "smile", "deadpan", "worry"] as const)[i], ...(fear && i % 2 ? { arms: "head", armK: 1 } : {}) }) as never} />)}
    {flash > 0 ? <Glow p={[3.2, 2.2, 2.2]} r={1 + flash * 4} color="rgba(255,240,200,1)" o={flash} /> : null}
    {stage === 0 ? mv(t, a, b, [-16, 6, 16], [-6, 1.6, -2], [-10, 5, 13], [-3, 1.6, -2], 46)
      : stage === 1 ? mv(t, a, b, [-6, 3.6, 14], [0, 1.8, -1], [-3, 3.2, 12], [2, 1.8, -1], 48)
      : stage === 2 ? mv(t, a, b, [9, 3, 11], [3.4, 2, 1], [8, 2.8, 9.5], [3.6, 2, 1.5], 42)
      : mv(t, a, b, [-4, 3.4, 12], [2.4, 2, 0.5], [-2, 3, 10], [2.4, 2, 0.5], 46)}
  </>);
};
const Car1914Local: React.FC = () => <CarAH />;
const CarAH: React.FC = () => { const C = React.useContext(CarCtx); return C; };
const CarCtx = React.createContext<React.ReactElement>(<></>);

const Mourning: React.FC<B> = ({ t, f, a, b }) => (<>
  <Env t={t} pre="dusk" clouds={8} spread={30} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -20]} receiveShadow><planeGeometry args={[300, 200]} /><meshLambertMaterial color="#8a8070" /></mesh>
  {Array.from({ length: 7 }, (_, i) => <Building key={i} p={[-24 + i * 8, 0, -12]} s={[7.6, 8 + (i % 3) * 1.5, 6]} color={["#b8a890", "#a89880", "#c0b098"][i % 3]} seed={i + 40} lit={0.3} />)}
  {/* flag at half mast */}
  <group position={[0, 0, -4]}><Cyl p={[0, 4, 0]} rt={0.07} h={8} color="#d8d4c8" line={2} /><CanvasPlane p={[1.25, 4.6, 0]} s={[2.4, 1.6]} px={[240, 160]} double frame={INK} draw={(c, W, H) => drawFlag(c, "ah", 0, 0, W, H)} /><Box p={[1.25, 4.6, 0.05]} s={[2.4, 0.18, 0.02]} color="#16161a" line={0} /></group>
  {/* two hats left on an empty bench */}
  <Box p={[-4, 0.8, 1]} s={[3.6, 0.15, 1]} color="#5a3a22" line={2} />{[-5.4, -2.6].map((x) => <Box key={x} p={[x, 0.4, 1]} s={[0.15, 0.8, 0.8]} color="#3a2a1a" line={1} />)}
  <group position={[-4.8, 1.05, 1]}><Cyl p={[0, 0, 0]} rt={0.5} h={0.1} color="#f2efe6" line={2} /><Cyl p={[0, 0.15, 0]} rt={0.3} h={0.2} color="#f2efe6" line={2} /></group>
  <group position={[-3.2, 1.05, 1]} rotation={[0, 0, 0.2]}><Cyl p={[0, 0.2, 0]} rt={0.35} rb={0.4} h={0.4} color="#2f6a3a" line={2} />{[-1, 0, 1].map((k) => <Cyl key={k} p={[0.1 * k, 0.6, 0]} rt={0.02} rb={0.07} h={0.6} color="#2f8a3a" line={1} rot={[0, 0, -0.5 + k * 0.2]} />)}</group>
  {[0, 1, 2, 3, 4].map((i) => <Person key={i} p={[1.4 + i * 2.2, 0, 1.6 + (i % 2) * 0.8]} h={2.2} look={civB(i + 150)} f={f + i * 7} pose={({ mood: (["tired", "worry", "frustrated", "gulp", "tired"] as const)[i], hunch: 0.4, lookY: -0.5 }) as never} />)}
  {mv(t, a, b, [-2, 3.4, 12], [0, 2.6, -2], [0, 3.2, 10], [0, 2.8, -2], 50)}
</>);

const Cheque: React.FC<B> = ({ t, f, a, b }) => (<>
  <Room wall="#c8b8a0" />
  <Table p={[0, 0, -1]} w={7} d={3} h={1.4} />
  <CanvasPlane p={[0, 1.52, -1]} rot={[-Math.PI / 2 + 0.0, 0, 0]} s={[5.6, 2.4]} px={[840, 360]} draw={(c, W, H) => { c.fillStyle = "#f2ead0"; c.fillRect(0, 0, W, H); c.strokeStyle = INK; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8); c.strokeStyle = "#c8a040"; c.lineWidth = 4; c.strokeRect(22, 22, W - 44, H - 44); c.fillStyle = "#3a2a1a"; c.font = "900 48px Georgia"; c.textAlign = "left"; c.fillText("PAY TO: AUSTRIA-HUNGARY", 50, 100); c.fillText("AMOUNT:", 50, 190); c.strokeStyle = "#3a2a1a"; c.lineWidth = 4; c.strokeRect(270, 145, 300, 64); c.font = "italic 900 58px Georgia"; c.fillText("Wilhelm", 560, 300); c.beginPath(); c.moveTo(540, 312); c.lineTo(800, 312); c.stroke(); }} />
  <group position={[1.6, 1.6, -0.2]} rotation={[0, 0.4, -1.2]}><Cyl p={[0, 0, 0]} rt={0.05} rb={0.02} h={1.2} color="#16161a" line={1} /></group>
  <Balls f={f} list={[{ n: "de", p: [-3.6, 0, 1.8], r: 1.5, mood: "smug", rotY: 0.4, lookX: 0.5 }, { n: "ah", p: [3.6, 0, 1.8], r: 1.5, mood: "happy", rotY: -0.4, lookX: -0.5, lookY: -0.3 }]} />
  {mv(t, a, b, [0, 6.5, 8], [0, 1.4, -1], [0, 5.4, 6.5], [0, 1.4, -1], 52)}
</>);

const Ultimatum: React.FC<B & { stage: number }> = ({ t, f, a, b, stage }) => {
  const unroll = stage === 0 ? seg(t, T(600), T(604)) : 1; const ticks = stage === 1 ? Math.min(10, Math.floor((t - a) * 3.2)) : 0;
  return (<>
    <Meadow t={t} pre="dusk" clear={12} />
    <CountryBall n="ah" p={[-4, 0, -0.5]} r={1.8} mood={stage === 1 && t > T(622) ? "angry" : "smug"} f={f} rotY={0.4} lookX={0.6} />
    <CountryBall n="rs" p={[3.6, 0, 0.2]} r={1.25} mood={stage === 1 ? (t > T(621) ? "scared" : "worry") : "shock"} f={f} rotY={-0.4} lookX={-0.6} lookY={0.3} sweat />
    {/* the scroll */}
    <group position={[-0.2, 2.2, 1]}><Cyl p={[0, 0, 0]} rt={0.2} h={2.4} color="#e8dcb0" line={2} rot={[0, 0, Math.PI / 2]} />
      <CanvasPlane p={[0, -unroll * 1.8, 0.05]} s={[2.3, unroll * 3.6 + 0.01]} px={[230, 360]} double draw={(c, W, H) => { c.fillStyle = "#f2ead0"; c.fillRect(0, 0, W, H); c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6); c.fillStyle = "#3a2a1a"; c.font = "900 30px Georgia"; c.textAlign = "center"; c.fillText("ULTIMATUM", W / 2, 44); for (let i = 0; i < 10; i++) { c.strokeStyle = "rgba(40,30,20,.55)"; c.lineWidth = 4; c.beginPath(); c.moveTo(40, 80 + i * 26); c.lineTo(W - 30 - (i % 3) * 20, 80 + i * 26); c.stroke(); if (stage === 1 && i < ticks) { c.strokeStyle = i === 9 ? "#c0262e" : "#2f8a3a"; c.lineWidth = 6; c.beginPath(); if (i === 9) { c.moveTo(14, 70 + i * 26); c.lineTo(32, 88 + i * 26); c.moveTo(32, 70 + i * 26); c.lineTo(14, 88 + i * 26); } else { c.moveTo(12, 80 + i * 26); c.lineTo(20, 88 + i * 26); c.lineTo(34, 70 + i * 26); } c.stroke(); } } }} /></group>
    {/* 48-hour clock */}
    <group position={[6.6, 0, -3]}><Box p={[0, 1.6, 0]} s={[0.4, 3.2, 0.4]} color="#5a3a22" line={2} /><Cyl p={[0, 3.6, 0]} rt={1.1} h={0.3} color="#f2efe6" rot={[Math.PI / 2, 0, 0]} line={3} />
      <group position={[0, 3.6, 0.2]} rotation={[0, 0, -(t - a) * (stage === 0 ? 2.2 : 3)]}><Box p={[0, 0.4, 0]} s={[0.08, 0.8, 0.04]} color="#16161a" line={0} /></group><group position={[0, 3.6, 0.21]} rotation={[0, 0, -(t - a) * 0.3]}><Box p={[0, 0.26, 0]} s={[0.12, 0.52, 0.04]} color="#c0262e" line={0} /></group></group>
    {mv(t, a, b, [0, 4, 14], [0.4, 2.2, 0], [0, 3.4, 11.5], [0.4, 2.2, 0], 50)}
  </>);
};

const WarMap: React.FC<B & { arrows: { a: [number, number]; b: [number, number]; c: string; k0: number }[]; reds: string[]; balls: BallSpec[]; cam: [V3, V3, V3, V3]; dark?: boolean }> = ({ t, f, a, b, arrows, reds, balls, cam, dark }) => {
  const pulse = 0.5 + 0.5 * Math.sin(t * 4); const red = "#" + new THREE.Color("#c83a3a").lerp(new THREE.Color("#e86a5a"), pulse * 0.6).getHexString();
  const tint: Record<string, string> = {}; reds.forEach((r) => (tint[r] = red));
  return (<>
    <MapWorld t={t} tint={tint} dark={dark} />
    {arrows.map((A, i) => <MapArrow key={i} a={A.a} b={A.b} color={A.c} k={clamp((t - A.k0) / 0.9)} y={2.1} />)}
    <Balls f={f} list={balls} />
    {dark ? [[5, 50], [14, 50], [24, 51], [20, 45], [2, 47.5]].map(([lo, la], i) => <Glow key={i} p={at(lo, la, 2.5)} r={2 + Math.sin(t * 6 + i) * 0.5} color="rgba(255,140,50,1)" o={0.6} />) : null}
    {mv(t, a, b, cam[0], cam[1], cam[2], cam[3], 50)}
  </>);
};

const Mobilise: React.FC<B> = ({ t, f, a, b }) => {
  const u = (t - a);
  return (<>
    <Env t={t} pre="dawn" clouds={8} spread={40} />
    <Plain t={t} pre="dawn" n={6000} trees={80} area={[-50, 50, -70, 30]} path={[[-60, 2], [60, 2]]} blooms={40} />
    {Array.from({ length: 18 }, (_, i) => { const row = i % 3, col = Math.floor(i / 3); const x = -8 + col * 2.6 + u * 1.6 - row * 0.4; return <Person key={i} p={[x, 0, 0.8 + row * 1.2]} h={2.2} look={{ ...soldier(i + 30, "uk"), body: "#6a7a5a", headdress: "cap", headColor: "#6a7a5a" }} f={f + i * 3} pose={{ mood: (["proud", "tired", "deadpan", "worry", "strain", "doubt"] as const)[i % 6], walk: x * 3.4, speed: 0.9, holdR: { kind: "rifle", angle: 0.2 }, armR: [0.24, 0.45], armRK: 1 } as never} />; })}
    <CountryBall n="ru" p={[8 + u * 0.4, 0, -3]} r={2.2} mood="proud" f={f} rotY={-0.4} lookX={-0.5} />
    <NFlag p={[-10 + u * 1.6, 0, 3.6]} n="ru" f={f} h={4} s={1.4} />
    {mv(t, a, b, [-6 + u * 1.2, 3.4, 14], [0 + u * 1.4, 2, 0], [2 + u * 0.8, 3.2, 12], [4 + u * 1, 2, 0], 50)}
  </>);
};

const Telegrams: React.FC<B> = ({ t, f, a, b }) => {
  const toR = ((t - a) * 0.8) % 1, toL = ((t - a) * 0.8 + 0.5) % 1;
  return (<>
    <Room wall="#c8b8a0" floor="#6a4a2a" night />
    <Box p={[0, 4, -2]} s={[0.4, 8, 12]} color="#8a7a6a" line={2} />
    {[-1, 1].map((sd) => <group key={sd} position={[sd * 5, 0, 0]}><Table p={[0, 0, -1.2]} w={3.6} d={1.8} h={1.3} /><Telegraph p={[sd * -0.8, 1.42, -1.2]} /><Paper p={[sd * 0.6, 1.4, -1.0]} rot={[-Math.PI / 2, 0, 0.3]} s={0.7} /><Glow p={[sd * 1.2, 2.6, -1.6]} r={1.2} color="rgba(255,210,130,1)" o={0.7} /><Cyl p={[sd * 1.2, 1.7, -1.6]} rt={0.18} rb={0.26} h={0.5} color="#2f6a3a" line={2} /></group>)}
    <Banner p={[-5, 6.5, -7.7]} n="de" w={1.6} h={3.4} /><Banner p={[5, 6.5, -7.7]} n="ru" w={1.6} h={3.4} />
    <Person p={[-5, 0, 0.4]} h={2.6} look={WILLY} f={f} pose={{ mood: t > T(675) ? "frustrated" : "worry", arms: "box", armK: 1, sweat: 0.5, lookX: 0.6 } as never} />
    <Person p={[5, 0, 0.4]} h={2.6} look={NICKY} f={f + 9} pose={{ mood: t > T(675) ? "terrified" : "gulp", arms: "box", armK: 1, sweat: 0.6, lookX: -0.6 } as never} />
    {/* telegram papers flying over the wall */}
    <Paper p={[lerp(-4, 4, toR), 3.4 + Math.sin(toR * Math.PI) * 2.6, -0.6]} rot={[0.2, toR * 6, 0.2]} s={0.6} title="NICKY" />
    <Paper p={[lerp(4, -4, toL), 3.4 + Math.sin(toL * Math.PI) * 2.6, -0.4]} rot={[0.2, -toL * 6, -0.2]} s={0.6} title="WILLY" />
    {mv(t, a, b, [0, 4, 11], [0, 2.4, -1], [0, 3.6, 9], [0, 2.4, -1], 54)}
  </>);
};

const TroopTrain: React.FC<B> = ({ t, f, a, b }) => {
  const x = lerp(-26, 14, (t - a) / (b - a));
  return (<>
    <Env t={t} pre="sunset" clouds={7} spread={40} />
    <Plain t={t} pre="sunset" n={6000} trees={90} area={[-50, 50, -70, 30]} avoid={(xx, z) => Math.abs(z) < 2.4} blooms={40} />
    <Rails z={0} x0={-80} x1={80} />
    <group position={[x, 0.15, 0]}><SteamTrain p={[0, 0, 0]} t={t} cars={5} /></group>
    {Array.from({ length: 5 }, (_, i) => <Person key={i} p={[x - 4.4 - i * 4.6 + 0.4, 1.4, 0.95]} h={1.7} look={soldier(i + 50, i % 2 ? "de" : "fr")} shadow={false} f={f + i * 7} pose={({ mood: (["grin", "laugh", "proud", "smile", "laugh"] as const)[i], armR: [0.34, 0.95], armRK: 1 }) as never} />)}
    <Flora n={20} area={[-60, 60, 4, 10]} seed={33} mix={{ bush: 3, broad: 1 }} />
    {mv(t, a, b, [x - 10, 4, 16], [x - 6, 1.8, 0], [x - 2, 3.6, 14], [x - 4, 1.8, 0], 50)}
  </>);
};

const Scrap: React.FC<B> = ({ t, f, a, b }) => {
  const tear = seg(t, T(744) - 0.1, T(746));
  return (<>
    <Meadow t={t} pre="sunset" clear={12} />
    <CountryBall n="uk" p={[-4.6, 0, 0]} r={1.6} mood={t > T(744) ? "shock" : "proud"} f={f} rotY={0.4} lookX={0.6} />
    <CountryBall n="be" p={[-1.6, 0, 1.6]} r={0.9} mood="scared" f={f} rotY={0.2} lookX={0.6} sweat />
    <CountryBall n="de" p={[4, 0, 0]} r={1.8} mood={t > T(740) ? "smug" : "doubt" as BallMood} f={f} rotY={-0.4} lookX={-0.6} />
    {[0, 1].map((k) => <group key={k} position={[1.3 + (k ? 1 : -1) * tear * 0.8, 2.6 - tear * (k ? 0.6 : 0.3), 1]} rotation={[0, 0, (k ? -1 : 1) * tear * 0.6]}>
      <CanvasPlane p={[(k ? 0.6 : -0.6), 0, 0]} s={[1.2, 1.7]} px={[120, 170]} double draw={(c, W, H) => { c.fillStyle = "#f2ead0"; c.fillRect(0, 0, W, H); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(2, 2, W - 4, H - 4); c.fillStyle = "#3a2a1a"; c.font = "900 22px Georgia"; c.textAlign = "center"; c.fillText(k ? "TY 1839" : "TREA", k ? W * 0.4 : W * 0.62, 30); c.strokeStyle = "rgba(40,30,20,.5)"; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(10, 60 + i * 20); c.lineTo(W - 10, 60 + i * 20); c.stroke(); } }} /></group>)}
    {mv(t, a, b, [0, 4, 13], [0, 2, 0], [0, 3.4, 10.5], [0, 2.2, 0], 50)}
  </>);
};

const Lamps: React.FC<B> = ({ t, f, a, b }) => {
  const off = (i: number) => (t > T(805) + i * 0.55 ? 0 : 1);
  return (<>
    <Env t={t} pre="night" clouds={4} spread={30} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -20]} receiveShadow><planeGeometry args={[300, 200]} /><meshLambertMaterial color="#3a3a48" /></mesh>
    {Array.from({ length: 9 }, (_, i) => <Building key={i} p={[-30 + i * 7.6, 0, -14]} s={[7, 9 + (i % 3) * 2, 6]} color={["#5a5a6a", "#4a4a5a", "#6a5a5a"][i % 3]} seed={i + 60} lit={0.45 * (i % 2 ? 1 : off(i))} />)}
    {/* Big Ben-ish clock tower silhouette (no text) */}
    <group position={[22, 0, -30]}><Box p={[0, 12, 0]} s={[4, 24, 4]} color="#4a4a58" /><Cyl p={[0, 26, 0]} rt={0.1} rb={3} h={4} color="#3a3a48" line={2} /><Cyl p={[0, 20, 2.05]} rt={1.4} h={0.1} color="#ffe6a8" rot={[Math.PI / 2, 0, 0]} line={2} /></group>
    {[-16, -8, 0, 8, 16].map((x, i) => <StreetLamp key={x} p={[x, 0, -3]} on={off(i)} flip={i % 2 === 1} />)}
    {/* Grey at the window of the Foreign Office */}
    <group position={[-6, 0, -4]}><Box p={[0, 5, 0]} s={[8, 10, 1]} color="#6a6a78" /><Box p={[0, 4.6, 0.52]} s={[2.8, 3.4, 0.05]} color="#ffd890" line={3} /><Box p={[0, 4.6, 0.56]} s={[0.12, 3.4, 0.05]} color="#3a3a48" line={1} /></group>
    <Person p={[-6, 2.9, -3.0]} h={2.4} look={GREY} f={f} shadow={false} pose={{ mood: t > T(812) ? "tired" : "worry", arms: "chest", armK: 0.5, lookY: -0.3 } as never} />
    <Moon p={[-30, 30, -60]} r={3} />
    {mv(t, a, b, [4, 3, 16], [-2, 4, -4], [0, 3.4, 12], [-4, 4.2, -4], 48)}
  </>);
};

const SignUp: React.FC<B> = ({ t, f, a, b }) => (<>
  <Env t={t} pre="day" clouds={7} spread={40} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -20]} receiveShadow><planeGeometry args={[300, 200]} /><meshLambertMaterial color="#a89c88" /></mesh>
  {Array.from({ length: 6 }, (_, i) => <Building key={i} p={[-26 + i * 10, 0, -12]} s={[9, 9 + (i % 2) * 3, 6]} color={["#c8a888", "#b89878", "#d8b898"][i % 3]} seed={i + 70} lit={0.1} />)}
  <group position={[4, 0, -6]}><Box p={[0, 2.6, 0]} s={[5, 3.6, 0.3]} color="#f2ead0" line={3} />
    <CanvasPlane p={[0, 2.6, 0.17]} s={[4.6, 3.2]} px={[460, 320]} draw={(c, W, H) => { c.fillStyle = "#f2ead0"; c.fillRect(0, 0, W, H); c.fillStyle = "#c0262e"; c.font = "900 64px Inter, Arial"; c.textAlign = "center"; c.fillText("JOIN", W / 2, 80); c.fillStyle = "#1f3478"; c.font = "900 52px Inter, Arial"; c.fillText("THE ARMY", W / 2, 150); c.fillStyle = "#1b1208"; c.font = "900 38px Inter, Arial"; c.fillText("TODAY!", W / 2, 215); c.strokeStyle = INK; c.lineWidth = 8; c.strokeRect(6, 6, W - 12, H - 12); }} />
    {[-2.2, 2.2].map((x) => <Box key={x} p={[x, 0.6, 0]} s={[0.2, 1.2, 0.2]} color="#5a3a22" line={1} />)}</group>
  <Table p={[0, 0, -1.6]} w={3} d={1.4} h={1.2} /><Paper p={[0, 1.3, -1.6]} s={0.8} />
  <Person p={[0, 0, -2.6]} h={2.5} look={{ ...soldier(70, "uk"), headdress: "cap", headColor: "#6a6a48" }} f={f} pose={{ mood: "proud", armR: [0.3, 0.6], armRK: 1 }} />
  {Array.from({ length: 9 }, (_, i) => <Person key={i} p={[-2 - i * 1.8, 0, 0.4 + (i % 2) * 0.5]} h={2.2 + (i % 3) * 0.08} look={civ(160 + i)} f={f + i * 7} pose={({ mood: (["grin", "laugh", "proud", "smile", "grin", "laugh", "doubt", "proud", "laugh"] as const)[i], ...(i % 3 === 0 ? { arms: "up", armK: 1 } : i % 3 === 1 ? { armR: [0.32, 0.92], armRK: 1 } : {}) }) as never} />)}
  <NFlag p={[10, 0, -4]} n="uk" f={f} h={6} s={1.8} /><NFlag p={[-12, 0, -6]} n="uk" f={f + 9} h={6} s={1.8} />
  {mv(t, a, b, [-14, 4, 12], [-6, 2.2, -1], [-8, 3.4, 10], [-3, 2.2, -1], 50)}
</>);

const Departure: React.FC<B> = ({ t, f, a, b }) => {
  const x = lerp(0, 22, ez((t - a) / (b - a)));
  return (<>
    <Env t={t} pre="dusk" clouds={6} spread={30} />
    <fog attach="fog" args={["#5a4a5a", 18, 80]} />
    <Plain t={t} pre="dusk" n={5000} trees={70} area={[-50, 50, -70, 30]} avoid={(xx, z) => Math.abs(z) < 2.4} blooms={0} />
    <Rails z={0} x0={-80} x1={120} /><group position={[x, 0.15, 0]}><SteamTrain p={[0, 0, 0]} t={t} cars={4} /></group>
    {[0, 1, 2, 3, 4].map((i) => <Person key={i} p={[-8 + i * 1.8, 0, 4 + (i % 2) * 0.6]} h={i === 2 ? 1.4 : 2.2} look={i % 2 ? lady(i + 40) : civ(i + 170)} f={f + i * 9} pose={({ mood: (["worry", "tired", "gulp", "worry", "frustrated"] as const)[i], armR: [0.3, 0.9], armRK: 1, lookX: 0.6 }) as never} />)}
    {mv(t, a, b, [-14, 3, 10], [0, 2, 0], [-12, 2.8, 9], [6, 2, 0], 50)}
  </>);
};

const Cavalry: React.FC<B> = ({ t, f, a, b }) => {
  const u = t - a; const fall = seg(t, T(898), T(900) + 0.4);
  return (<>
    <Meadow t={t} pre="day" clear={18} n={6000} />
    {Array.from({ length: 5 }, (_, i) => { const x = -12 + u * 6 + (i % 2) * 1.5, z = -4 + i * 1.6; return <group key={i}><Horse p={[x, 0, z]} t={t * 6 + i} color={["#6a4a2a", "#3a2a1a", "#8a6a4a", "#2a2a2a", "#a08060"][i]} />
      <Person p={[x - 0.1, 2.3, z + 0.3]} h={2.0} look={{ ...soldier(i + 90, "fr"), headdress: "helmet", headColor: "#c8c8d0" }} shadow={false} f={f + i * 5} pose={({ mood: fall > 0.5 ? "shock" : (["proud", "grin", "angry", "proud", "grin"] as const)[i], holdR: { kind: "sword", angle: -0.6 }, armR: [0.3, 0.85], armRK: 1 }) as never} /></group>; })}
    {fall > 0 ? <CanvasPlane p={[u * 6 - 4, 3.6, 4]} s={[4, 4]} px={[200, 200]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = "#e8302a"; c.lineWidth = 26; c.beginPath(); c.moveTo(30, 30); c.lineTo(W - 30, H - 30); c.moveTo(W - 30, 30); c.lineTo(30, H - 30); c.stroke(); }} /> : null}
    {mv(t, a, b, [-14 + u * 6, 4, 24], [-6 + u * 6, 2.4, -1], [-10 + u * 6, 3.6, 21], [-4 + u * 6, 2.4, -1], 50)}
  </>);
};

const GasTrench: React.FC<B> = ({ t, f, a, b }) => {
  const g = seg(t, T(909) - 0.2, T(911));
  return (<>
    <S1Trench f={f} cam={mv(t, a, b, [-6, 4.2, 0.6], [10, 3.2, -1], [-9, 3.4, 0.5], [10, 3, -0.9], 58, 64)} />
    {g > 0 ? Array.from({ length: 14 }, (_, i) => <Glow key={i} p={[i * 3 - 2 + Math.sin(t + i) * 0.6, 2.6 + (i % 3) * 0.8, -6 + g * 5 - (i % 4)]} r={3 + (i % 3)} color="rgba(170,210,80,1)" o={0.4 * g} />) : null}
  </>);
};

const NextEp: React.FC<B> = ({ t, f, a, b }) => {
  const [px, pz] = ll(2.35, 48.85);
  return (<>
    <MapWorld t={t} />
    <MapArrow a={[7, 50.8]} b={[3.4, 49.2]} color="#7c8290" k={clamp((t - T(918)) / 1.2)} />
    {/* the river Marne */}
    <mesh position={[0, 0.93, 0]} rotation={[-Math.PI / 2, 0, 0]}>{(() => { const pts = [[1.6, 48.95], [2.6, 48.95], [3.2, 49.05], [4.0, 48.95], [4.9, 48.75]].map(([lo, la]) => { const [x, z] = ll(lo, la); return new THREE.Vector3(x, -z, 0); }); return <tubeGeometry args={[new THREE.CatmullRomCurve3(pts), 30, 0.18, 6]} />; })()}<meshBasicMaterial color="#3f86c8" /></mesh>
    <MapLabel lon={3.6} lat={49.6} text="MARNE" s={0.5} color="#9cd0ff" /><MapLabel lon={2.35} lat={48.2} text="PARIS" s={0.6} />
    <Cyl p={[px, 1.3, pz]} rt={0.35} h={0.8} color="#ffe070" line={2} />
    <CountryBall n="de" p={at(7.6, 50.6, 1.2)} r={1.6} mood="smug" f={f} rotY={-0.4} lookX={-0.7} />
    <CountryBall n="fr" p={[px - 0.8, 0.9, pz + 2.4]} r={1.5} mood="angry" f={f} rotY={0.4} lookX={0.6} />
    <CountryBall n="uk" p={at(-1.2, 51.8)} r={1.2} mood="angry" f={f} rotY={0.4} lookX={0.6} />
    {mv(t, a, b, [-11, 20, 10], [-11, 0, -5], [-11, 16, 7], [-11, 0, -5], 48)}
  </>);
};

/* ================= composition ================= */
export const WW1Ep1: React.FC<{ noCaptions?: boolean; only?: number }> = ({ noCaptions, only }) => {
  const f = useCurrentFrame(), t = f / useVideoConfig().fps, D = WW1_DUR;
  const black = seg(t, D - 0.8, D);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <CarCtx.Provider value={<CarModel />}>
      {SCN.map((s, i) => (only !== undefined && only !== i) ? null : <Scene key={i} first={i === 0} start={CS[i]} end={CS[i + 1]} bg={s.bg ?? "#cfe2f6"} trans={(s.tr ?? "ghost") as never}>{(c: Ctx) => s.S({ t: c.t, f: c.f, a: CS[i], b: CS[i + 1] })}</Scene>)}
      </CarCtx.Provider>
      <Grade t={t} shaft={false} tint="rgba(255,196,130,.05)" /><div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 58%, rgba(20,10,0,.32) 100%)" }} />
      {/* rain on the trench shots */}
      {[0, 3, 4, 69].map((n) => t >= CS[n] && t < CS[n + 1] ? <AbsoluteFill key={n}><Rain f={f} /></AbsoluteFill> : null)}
      {/* ---- big top overlays ---- */}
      <Ov t={t} a={0.15} b={T(3) - 0.05} top={120}><div style={{ fontSize: 150, color: "#ffd24a" }}>WORLD WAR I</div></Ov>
      <Ov t={t} a={T(3)} b={T(7) - 0.05} top={140}><div style={{ fontSize: 130, color: "#ff6a5a" }}>{Math.round(lerp(0, 20, seg(t, T(3), T(5)))).toString()},000,000</div><div style={{ fontSize: 60 }}>DEAD</div></Ov>
      <Ov t={t} a={T(7)} b={T(10) - 0.05} top={140}><div style={{ fontSize: 110, color: "#ffd24a" }}>4 EMPIRES</div><div style={{ fontSize: 60 }}>DESTROYED</div></Ov>
      <Ov t={t} a={T(28)} b={CS[6]} top={140}><div style={{ fontSize: 110, color: "#ffd24a" }}>ONE WRONG TURN</div></Ov>
      <Ov t={t} a={T(33) + 0.2} b={CS[7]} top={110}><div style={{ fontSize: 120, color: "#ffd24a" }}>WORLD WAR I</div><div style={{ fontSize: 56 }}>PART 1: HOW THE WORLD WENT TO WAR</div></Ov>
      <Ov t={t} a={T(50)} b={CS[8]} top={150}><div style={{ fontSize: 150, color: "#ffd24a" }}>1914</div></Ov>
      <Ov t={t} a={T(59)} b={CS[9]} top={140}><div style={{ fontSize: 100, color: "#ff6a5a" }}>1/4 OF THE PLANET</div><div style={{ fontSize: 56 }}>THE BRITISH EMPIRE</div></Ov>
      <Ov t={t} a={T(74) + 0.2} b={CS[11]} top={140}><div style={{ fontSize: 76, color: "#ffd24a" }}>KING GEORGE V</div><div style={{ fontSize: 56 }}>BRITAIN</div></Ov>
      <Ov t={t} a={T(80) + 0.2} b={CS[12]} top={140}><div style={{ fontSize: 76, color: "#ffd24a" }}>KAISER WILHELM II</div><div style={{ fontSize: 56 }}>GERMANY</div></Ov>
      <Ov t={t} a={T(87) + 0.2} b={CS[13]} top={140}><div style={{ fontSize: 76, color: "#ffd24a" }}>TSAR NICHOLAS II</div><div style={{ fontSize: 56 }}>RUSSIA</div></Ov>
      <Ov t={t} a={T(93)} b={CS[14]} top={140}><div style={{ fontSize: 96, color: "#ffd24a" }}>COUSINS</div></Ov>
      <Ov t={t} a={T(112)} b={CS[15]} top={130}><div style={{ display: "flex", justifyContent: "space-around", fontSize: 78, color: "#ffd24a" }}><div>WILLY</div><div style={{ opacity: seg(t, T(113), T(113) + 0.2) }}>NICKY</div><div style={{ opacity: seg(t, T(115), T(115) + 0.2) }}>GEORGIE</div></div></Ov>
      <Ov t={t} a={T(123)} b={CS[16]} top={150}><div style={{ fontSize: 130, color: "#ffd24a" }}>RIGHT?</div></Ov>
      <Ov t={t} a={T(131)} b={CS[17]} top={150}><div style={{ fontSize: 100, color: "#ff8a5a" }}>A POWDER KEG</div></Ov>
      <Ov t={t} a={T(148)} b={CS[18]} top={150}><div style={{ fontSize: 140, color: "#ffd24a" }}>1871</div></Ov>
      <Ov t={t} a={T(197)} b={CS[21]} top={150}><div style={{ fontSize: 100, color: "#ffd24a" }}>DREADNOUGHTS</div></Ov>
      <Ov t={t} a={T(211)} b={CS[22]} top={150}><div style={{ fontSize: 100, color: "#ffd24a" }}>10+ PEOPLES</div></Ov>
      <Ov t={t} a={T(249)} b={CS[25]} top={140}><div style={{ fontSize: 86, color: "#ffd24a" }}>"THE SICK MAN</div><div style={{ fontSize: 86, color: "#ffd24a" }}>OF EUROPE"</div></Ov>
      <Ov t={t} a={T(275)} b={CS[27]} top={150}><div style={{ fontSize: 100, color: "#ffd24a" }}>TRIPLE ALLIANCE</div></Ov>
      <Ov t={t} a={T(283)} b={CS[28]} top={150}><div style={{ fontSize: 100, color: "#7fc0ff" }}>TRIPLE ENTENTE</div></Ov>
      <Ov t={t} a={T(331) + 0.2} b={CS[32]} top={140}><div style={{ fontSize: 96, color: "#ffd24a" }}>THE SCHLIEFFEN PLAN</div></Ov>
      <Ov t={t} a={T(343)} b={CS[33]} top={150}><div style={{ fontSize: 120, color: "#ff6a5a" }}>6 WEEKS</div></Ov>
      <Ov t={t} a={T(359)} b={CS[35]} top={130}><div style={{ fontSize: 66 }}>28 JUNE 1914</div><div style={{ fontSize: 110, color: "#ffd24a" }}>SARAJEVO</div></Ov>
      <Ov t={t} a={T(367) + 0.2} b={T(380)} top={140}><div style={{ fontSize: 70, color: "#ffd24a" }}>ARCHDUKE FRANZ FERDINAND</div><div style={{ fontSize: 50 }}>HEIR TO THE THRONE OF AUSTRIA-HUNGARY</div></Ov>
      <Ov t={t} a={T(419)} b={CS[37]} top={150}><div style={{ fontSize: 100, color: "#ff6a5a" }}>THE BLACK HAND</div></Ov>
      <Ov t={t} a={T(460)} b={CS[39]} top={140}><div style={{ fontSize: 86, color: "#ffd24a" }}>GAVRILO PRINCIP</div><div style={{ fontSize: 56 }}>AGE 19</div></Ov>
      <Ov t={t} a={T(499)} b={CS[41]} top={150}><div style={{ fontSize: 110, color: "#ffd24a" }}>A WRONG TURN</div></Ov>
      <Ov t={t} a={T(587)} b={CS[48]} top={150}><div style={{ fontSize: 96, color: "#9cff9c" }}>THE "BLANK CHEQUE"</div></Ov>
      <Ov t={t} a={T(599)} b={CS[49]} top={140}><div style={{ fontSize: 96, color: "#ffd24a" }}>ULTIMATUM</div><div style={{ fontSize: 70, color: "#ff6a5a", opacity: seg(t, T(613), T(613) + 0.3) }}>48 HOURS</div></Ov>
      <Ov t={t} a={T(621)} b={CS[50]} top={150}><div style={{ fontSize: 120, color: "#ff6a5a" }}>ALMOST.</div></Ov>
      <Ov t={t} a={T(635)} b={CS[51]} top={150}><div style={{ fontSize: 110, color: "#ff6a5a" }}>WAR</div></Ov>
      <Ov t={t} a={T(650)} b={CS[52]} top={150}><div style={{ fontSize: 100, color: "#ffd24a" }}>MOBILISATION</div></Ov>
      <Ov t={t} a={T(745)} b={CS[59]} top={140}><div style={{ fontSize: 96, color: "#ffd24a" }}>"A SCRAP OF PAPER"</div></Ov>
      <Ov t={t} a={T(758)} b={CS[61]} top={150}><div style={{ fontSize: 110, color: "#ff6a5a" }}>ONE WEEK</div></Ov>
      <Ov t={t} a={T(778)} b={CS[62]} top={130}><div style={{ display: "flex", justifyContent: "space-around", fontSize: 60 }}><div>INDIA</div><div style={{ opacity: seg(t, T(779), T(779) + 0.2) }}>CANADA</div><div style={{ opacity: seg(t, T(780), T(780) + 0.2) }}>AUSTRALIA</div><div style={{ opacity: seg(t, T(781), T(781) + 0.2) }}>AFRICA</div></div><div style={{ fontSize: 76, color: "#ff6a5a", opacity: seg(t, T(787), T(787) + 0.3) }}>+ JAPAN</div></Ov>
      <Ov t={t} a={T(804)} b={CS[63]} top={110}><div style={{ fontSize: 58, color: "#ffe6a8" }}>"THE LAMPS ARE GOING OUT</div><div style={{ fontSize: 58, color: "#ffe6a8" }}>ALL OVER EUROPE"</div><div style={{ fontSize: 34, opacity: 0.85 }}>SIR EDWARD GREY, FOREIGN SECRETARY</div></Ov>
      <Ov t={t} a={T(853)} b={CS[66]} top={140}><div style={{ fontSize: 96, color: "#ffd24a" }}>"OVER BY CHRISTMAS"</div></Ov>
      <Ov t={t} a={T(907)} b={T(912) + 0.6} top={130}><div style={{ display: "flex", justifyContent: "space-around", fontSize: 66, color: "#ff6a5a" }}><div>MACHINE GUNS</div><div style={{ opacity: seg(t, T(909), T(909) + 0.2) }}>POISON GAS</div></div><div style={{ fontSize: 110, color: "#ffd24a", opacity: seg(t, T(912), T(912) + 0.3) }}>TRENCHES</div></Ov>
      <Ov t={t} a={T(915)} b={D - 0.2} top={110}><div style={{ fontSize: 56 }}>NEXT EPISODE</div><div style={{ fontSize: 100, color: "#ffd24a" }}>THE MARNE</div><div style={{ fontSize: 50, color: "#ff6a5a", opacity: seg(t, T(935), T(935) + 0.3) }}>SUBSCRIBE!</div></Ov>
      <Date t={t} a={T(359)} b={CS[36]} d="28" m="JUNE" />
      <Date t={t} a={T(593)} b={CS[49]} d="23" m="JULY" />
      <Date t={t} a={T(626)} b={CS[51]} d="28" m="JULY" />
      <Date t={t} a={T(693)} b={CS[56]} d="1" m="AUGUST" />
      <Date t={t} a={T(701)} b={CS[57]} d="3" m="AUGUST" />
      <Date t={t} a={T(748)} b={CS[60]} d="4" m="AUGUST" />
      {black > 0 ? <AbsoluteFill style={{ background: "#000", opacity: black }} /> : null}
      {noCaptions ? null : <Captions t={t} />}
    </AbsoluteFill>
  );
};
// the car model is shared through context so WrongTurn reuses the exact 1914 car
import { Car1914 } from "./WW1";
const CarModel: React.FC = () => <Car1914 p={[0, 0, 0]} />;
void Ball; void Wire; void Crater; void DeadTree; void MachineGun; void MUD_TOP; void Barrel; void SOPHIE;
