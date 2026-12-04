// "The Mary Celeste" — 9:16 720x1280 30fps, 12 scenes, voice-synced (54.15 s).
// S1 Dei Gratia + calendar, ghost ship | S2 climb aboard, wheel spins alone, calls out, silence crane | S3 cabin tidy | S4 food & water
// S5 hold: 1,701 barrels crane | S6 stern name board | S7 New York flashback: ten aboard | S8 ghosts fade, clean deck
// S9 empty davits | S10 log book + Azores map | S11 nine empty barrels, fumes, feared explosion | S12 abandon ship order | S13 fog finale
import React from "react";
import { AbsoluteFill, useCurrentFrame, Easing, Audio, staticFile } from "remotion";
import { Box, Cyl, Ball, CanvasPlane, Surface, INK } from "../style/toon";
import { Look } from "../style/puppet";
import { Person, Lights, Desk, Sign, Grade, seg, lerp, clamp, V3 } from "../style/kit";
import { Glow, Shaft, Shelf, Frame, Rug, Dust, Chair } from "../style/props";
import { Cam, Key, FaceGroup, hand, Mug } from "../style/extra";
import { Scene, Ctx, Way, wp, gait, pop, EIO, FadePerson, puppetTo } from "../style/anim";
import { Sky, Fog, Barrel, Crate, Lantern, Rail, ShipWheel, Sail, Ship, Lifeboat, Rope, Coil, SunDisc, SunGlint, RealOcean, Caustics } from "../style/sea";
import { LightBeam, HotSpot, PerfPanel, Glint } from "../style/light";
import { Captions } from "../Main";

/* ---------------- cast ---------------- */
const sailor: Look = { skin: "#f1d0b0", body: "#2f5d8a", outfit: "shirt", hair: "short", hairColor: "#5a3420", hat: "#22314f", shoe: "#1b1b2a" };
const captain: Look = { skin: "#f6d6bd", body: "#1b2a4a", outfit: "suit", tie: "#c9a24a", hair: "short", hairColor: "#3b2415", hat: "#0f1a33", shoe: "#111" };
const wife: Look = { skin: "#fbe3c8", body: "#7a2a4a", outfit: "blazer", shirt: "#fff", hair: "bob", hairColor: "#5a3420", shoe: "#2a1a12" };
const girl: Look = { skin: "#fbe3c8", body: "#f2a6c0", outfit: "shirt", hair: "bob", hairColor: "#c47a2a", shoe: "#7a2a4a" };
const crew: Look[] = [
  { skin: "#f1d0b0", body: "#c0392b", outfit: "shirt", hair: "short", hairColor: "#222", hat: "#2b3350" }, { skin: "#c98e62", body: "#e8dcc0", outfit: "hoodie", hair: "short", hairColor: "#111" },
  { skin: "#fbe3c8", body: "#2f8c5a", outfit: "shirt", hair: "swept", hairColor: "#c47a2a" }, { skin: "#8d5a3a", body: "#3a4a8a", outfit: "shirt", hair: "short", hairColor: "#111", hat: "#7a2a2a" },
  { skin: "#f6d6bd", body: "#8a5a32", outfit: "leather", hair: "grey" }, { skin: "#e0b48c", body: "#e5833a", outfit: "shirt", hair: "short", hairColor: "#3b2415" },
  { skin: "#fbe3c8", body: "#5a6a7a", outfit: "hoodie", hair: "swept", hairColor: "#222", hat: "#1b1b2a" },
];
const all10: { look: Look; h: number }[] = [{ look: captain, h: 3.5 }, { look: wife, h: 3.2 }, { look: girl, h: 1.7 }, ...crew.map((l) => ({ look: l, h: 3.3 }))];

/* ---------------- shared deck set (Mary Celeste, looking aft) ---------------- */
const RailZ: React.FC<{ x: number; z0: number; z1: number; color?: string }> = ({ x, z0, z1, color }) => <group rotation={[0, Math.PI / 2, 0]}><Rail x0={-z1} x1={-z0} z={x} color={color} /></group>;
const Deck: React.FC<{ t: number; f: number; sky: [string, string]; sea: [string, string]; spin?: number; dim?: boolean; sun: V3 }> = ({ t, f, sky, sea, spin = 0, dim, sun }) => (<>
  <Sky top={sky[0]} bottom={sky[1]} /><RealOcean t={t} sun={sun} color={sea[0]} y={-2.6} mirror={0.36} body={0.95} />
  <Surface p={[0, 0, -7]} s={[7.2, 30]} rot={[-Math.PI / 2, 0, 0]} kind="plank" a={dim ? "#9a8a72" : "#b08a5a"} b={dim ? "#8a7a62" : "#9c784a"} unit={1.6} />
  <Box p={[-3.7, -1.6, -7]} s={[0.3, 3.4, 30]} color="#3b2a1e" /><Box p={[3.7, -1.6, -7]} s={[0.3, 3.4, 30]} color="#3b2a1e" />
  <RailZ x={-3.55} z0={-21} z1={7} /><RailZ x={3.55} z0={-21} z1={7} />
  {[-4.5, -15].map((z, i) => <React.Fragment key={z}><Cyl p={[0, 7.5, z]} rt={0.16} rb={0.24} h={15} color="#6b4a2b" line={2} /><Box p={[0, 6.0, z]} s={[5.6, 0.14, 0.14]} color="#5a3a22" line={2} /><Box p={[0, 10.2, z]} s={[4.4, 0.14, 0.14]} color="#5a3a22" line={2} />
    <Sail p={[0, 8.1, z + 0.15]} s={[5.0, 3.6]} t={t + i} torn /><Rope a={[0, 14, z]} b={[-3.5, 1.0, z + 2.5]} /><Rope a={[0, 14, z]} b={[3.5, 1.0, z + 2.5]} /></React.Fragment>)}
  <Box p={[0, 0.2, -2.0]} s={[1.9, 0.4, 1.9]} color="#7a5232" line={3} />{[-0.5, 0, 0.5].map((x) => <Box key={x} p={[x, 0.42, -2.0]} s={[0.06, 0.04, 1.8]} color={INK} line={1} />)}
  <Box p={[0, 1.2, -17.5]} s={[4.0, 2.4, 3.2]} color="#7a5232" line={3} /><Box p={[0, 2.5, -17.5]} s={[4.3, 0.2, 3.5]} color="#5a3a22" line={2} /><Box p={[0, 1.0, -15.85]} s={[1.0, 2.0, 0.06]} color="#3b2a1e" line={2} />
  <ShipWheel p={[0, 1.75, -12.2]} spin={spin} /><Cyl p={[1.8, 0.45, -8.5]} rt={0.45} rb={0.55} h={0.9} color="#7a5232" />
  <Coil p={[2.5, 0, -0.8]} /><Coil p={[-2.6, 0, -8.0]} /><Barrel p={[2.7, 0, -5.6]} /><Barrel p={[2.0, 0, -6.2]} s={0.9} /><Crate p={[-2.6, 0, -4.8]} /><Crate p={[-2.5, 0.9, -4.8]} s={[0.8, 0.7, 0.7]} />
  <Cyl p={[-2.8, 0.75, -11]} rt={0.06} h={1.5} color="#3b2a1e" line={1} /><Ball p={[-2.8, 1.6, -11]} r={0.25} color="#c9a24a" /><Cyl p={[2.6, 0.3, -2.4]} rt={0.28} rb={0.22} h={0.6} color="#8a96b8" line={2} />
  <Lantern p={[-3.55, 1.5, 1.0]} on={dim ? 0 : 0.3} s={0.8} /><Lantern p={[3.55, 1.5, -10]} on={0} s={0.8} />
  <Dust t={t} n={8} area={[4, 5, 6]} color="rgba(230,240,255,.8)" />{void f}
</>);

/* =================== S1 0 – 3.8  "December 1872. The Atlantic Ocean." =================== */
const K1: Key[] = [{ t: 0, pos: [-1.0, 4.6, 7.5], look: [-2.2, 4.4, 1.8], fov: 54 }, { t: 1.8, pos: [-0.2, 4.6, 7.8], look: [-0.6, 3.6, -2], fov: 56 }, { t: 3.9, pos: [1.4, 4.2, 4.2], look: [5.0, 1.8, -28], fov: 50 }];
const S1 = ({ t, f }: Ctx) => (<>
  <Cam t={t} keys={K1} /><Lights warm="#ffe2b8" sun={[14, 7, -30]} spread={26} /><SunDisc p={[13, 7, -95]} r={3.2} /><SunGlint t={t} x={6} z0={-95} z1={4} w={10} y={0.05} />
  <Sky top="#5d6f8c" bottom="#d9d4c7" sun={{ x: 0.62, y: 0.82, r: 9, color: "rgba(255,240,200,.85)" }} /><RealOcean t={t} sun={[14, 7, -30]} color="#0b4a82" mirror={0.36} body={0.95} />
  <Ship p={[6, 0, -32]} t={t} rotY={0.5} />
  <Fog t={t} n={10} area={[30, 3, 8]} z0={-40} o={0.25} r={9} />
  {/* foreground: the Dei Gratia's bulwark and mast with a calendar */}
  <Box p={[0, 2.9, 3.2]} s={[14, 0.3, 0.4]} color="#6b4a2b" line={3} /><Box p={[0, 1.6, 3.3]} s={[14, 2.4, 0.2]} color="#4a3220" />
  <Cyl p={[-2.4, 6, 2.6]} rt={0.28} h={12} color="#7a5232" /><Rope a={[-2.4, 11, 2.6]} b={[3.5, 3.0, 3.2]} /><Coil p={[1.6, 3.05, 3.2]} />
  <CanvasPlane p={[-2.4, 4.6, 2.92]} s={[1.5, 1.8]} px={[300, 360]} frame={INK} draw={(c, W, H) => { c.fillStyle = "#f6efd9"; c.fillRect(0, 0, W, H); c.fillStyle = "#a0202e"; c.fillRect(0, 0, W, 92); c.fillStyle = "#fff"; c.font = "900 52px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("DECEMBER", W / 2, 48);
    c.fillStyle = "#1b1208"; c.font = "900 112px Georgia, serif"; c.fillText("1872", W / 2, 200); c.font = "800 30px Georgia, serif"; c.fillText("ATLANTIC", W / 2, 300); }} />
  <Lantern p={[-1.8, 4.0, 2.9]} on={0.4} s={0.8} /><Glow p={[2, 5, -20]} r={8} color="rgba(255,240,210,1)" o={0.12} />
  {void f}
</>);

/* =================== S2 3.8 – 10.15  "A sailor climbs aboard ... nobody at the wheel. He calls out. Silence." =================== */
const K2: Key[] = [
  { t: 3.75, pos: [1.8, 2.5, 5.2], look: [-3.4, 0.6, -0.4], fov: 58 },
  { t: 5.8, pos: [1.0, 2.7, 6.0], look: [-1.6, 1.4, -2.0], fov: 58 },
  { t: 7.4, pos: [1.2, 3.0, 2.2], look: [0.0, 1.8, -12], fov: 48 },
  { t: 8.5, pos: [1.6, 2.9, 3.2], look: [-1.0, 2.4, -2.6], fov: 52 },
  { t: 9.6, pos: [3.0, 9.0, 6.0], look: [-0.6, 0, -5], fov: 58 },
  { t: 10.4, pos: [3.2, 10.4, 6.6], look: [-0.6, 0, -5.5], fov: 58 },
];
const S2 = ({ t, f }: Ctx) => {
  const h = 3.4, cl = seg(t, 4.35, 5.4, Easing.linear), over = seg(t, 5.4, 5.95, EIO);
  const w = wp(t, [[5.95, -2.9, -0.6], [6.7, -1.0, -2.6]]);
  const x = t < 5.4 ? -4.15 : t < 5.95 ? lerp(-4.15, -2.9, over) : w.x, z = t < 5.95 ? -0.6 : w.z;
  const y = t < 5.4 ? lerp(-2.7, 0.0, cl) + Math.abs(Math.sin(cl * Math.PI * 4)) * 0.08 : t < 5.95 ? Math.sin(over * Math.PI) * 1.1 : 0;
  const climbing = t < 5.4, rung = Math.sin(t * 9);
  const call = seg(t, 8.25, 8.4) * (1 - seg(t, 9.0, 9.2)), bub = pop(t, 8.32, 0.25) * (1 - seg(t, 9.05, 9.25));
  return (<>
    <Cam t={t} keys={K2} /><Lights warm="#fff0d6" sun={[-12, 10, -6]} spread={20} at={[0, 0, -6]} />
    <Deck t={t} f={f} sun={[-12, 10, -6]} sky={["#4f7fb8", "#dfe6ec"]} sea={["#0b4a82", "#2a6584"]} spin={t * 0.8 + Math.sin(t * 1.3) * 0.5} />
    {t < 5.5 ? <><Rope a={[-3.9, 1.0, -0.2]} b={[-3.9, -2.6, -0.2]} /><Rope a={[-3.9, 1.0, -1.0]} b={[-3.9, -2.6, -1.0]} />{[-2.2, -1.5, -0.8, -0.1, 0.6].map((yy) => <Box key={yy} p={[-3.9, yy, -0.6]} s={[0.06, 0.06, 0.9]} color="#c9a878" line={1} />)}</> : null}
    <Person p={[x, y, z]} sy={climbing ? -9 : 0} h={h} look={sailor} f={f} pose={{ ...(t > 5.95 ? gait(w) : {}), mood: t < 6.6 ? "deadpan" : t < 8.25 ? "worry" : t < 9.1 ? "shock" : "worry",
      armR: climbing ? [0.18, 0.95 + rung * 0.05] : call > 0.01 ? [0.2, 0.98] : undefined, armRK: climbing ? 1 : call, armL: climbing ? [-0.18, 0.95 - rung * 0.05] : undefined, armLK: climbing ? 1 : 0,
      air: t > 5.4 && t < 5.95 ? 1 : 0, lookX: t > 6.8 && t < 8.2 ? 0.6 : Math.sin(t * 1.5) * 0.6, nerv: t > 9.2 ? 0.3 : 0 }} />
    {bub > 0.01 ? <CanvasPlane p={[x + 0.45, 3.8, z + 0.8]} s={[2.0 * bub, 1.08 * bub]} px={[312, 168]} face draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.ellipse(W / 2, H * 0.42, W * 0.45, H * 0.36, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(60, 120); c.lineTo(30, 160); c.lineTo(100, 128); c.fill();
      c.fillStyle = "#1b1b2a"; c.font = "900 64px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("HELLO?!", W / 2, H * 0.44); }} /> : null}
  </>);
};

/* =================== S3 10.15 – 15.4  "He searches below deck. The cabins are tidy. The crew's belongings are still in place." =================== */
const K3: Key[] = [
  { t: 10.1, pos: [2.0, 3.4, 6.6], look: [-2.6, 2.8, -3], fov: 58 },
  { t: 11.7, pos: [1.0, 3.0, 6.6], look: [-0.4, 2.1, -2.5], fov: 56 },
  { t: 13.2, pos: [3.4, 2.6, 4.4], look: [2.2, 1.2, -3.5], fov: 50 },
  { t: 15.5, pos: [-0.8, 2.6, 4.4], look: [-3.4, 1.4, -2.6], fov: 50 },
];
const S3 = ({ t, f }: Ctx) => {
  const h = 3.3, dn = seg(t, 10.3, 11.2, Easing.linear), w = wp(t, [[11.25, -3.0, -2.4], [12.2, -0.6, -0.6]]);
  const y = t < 11.2 ? lerp(3.1, 0, dn) : 0, P: V3 = [t < 11.25 ? -3.0 : w.x, y, t < 11.25 ? -2.4 : w.z], lamp: [number, number] = [0.3, 0.52];
  return (<>
    <Cam t={t} keys={K3} /><Lights power={0.5} warm="#ffd49a" />
    <Surface p={[0, 0, -2]} s={[16, 16]} rot={[-Math.PI / 2, 0, 0]} kind="plank" a="#8a5a32" b="#7a4f2a" unit={1.4} />
    <Surface p={[0, 2.6, -6]} s={[16, 5.2]} kind="wood" a="#a8703e" b="#9a6434" unit={1.6} /><Surface p={[-6, 2.6, -2]} s={[16, 5.2]} rot={[0, Math.PI / 2, 0]} kind="wood" a="#9a6434" b="#8a5a2e" />
    <Surface p={[6, 2.6, -2]} s={[16, 5.2]} rot={[0, -Math.PI / 2, 0]} kind="wood" a="#9a6434" b="#8a5a2e" /><Box p={[0, 5.3, -2]} s={[12, 0.2, 10]} color="#6b4226" />
    {[-4, -1.5, 1, 3.5].map((z) => <Box key={z} p={[0, 5.1, z - 2]} s={[12, 0.3, 0.3]} color="#4a2e18" line={2} />)}
    <Box p={[-3.0, 5.25, -2.4]} s={[1.6, 0.3, 1.6]} color="#fff4d6" line={2} /><Glow p={[-3.0, 5.0, -2.4]} r={1.6} color="rgba(255,240,200,1)" o={0.8} />
    <LightBeam from={[-2.6, 5.3, -2.9]} to={[-1.8, 0, -1.6]} w={1.5} o={0.16} t={t} dust={16} /><HotSpot p={[-1.8, 0, -1.4]} s={[2.4, 2.4]} o={0.55} />
    {[0.3, 1.0, 1.7, 2.4, 3.1, 3.8, 4.5].map((yy) => <Box key={yy} p={[-3.0, yy, -3.2]} s={[1.0, 0.08, 0.08]} color="#c9a878" line={1} />)}<Box p={[-3.5, 2.5, -3.2]} s={[0.1, 5, 0.1]} color="#c9a878" line={1} /><Box p={[-2.5, 2.5, -3.2]} s={[0.1, 5, 0.1]} color="#c9a878" line={1} />
    {/* tidy bunk */}
    <Box p={[3.4, 0.7, -4.6]} s={[3.6, 0.5, 1.6]} color="#5a3a22" /><Box p={[3.4, 1.05, -4.6]} s={[3.4, 0.25, 1.4]} color="#3a6fd8" line={2} /><Box p={[2.1, 1.25, -4.6]} s={[0.7, 0.2, 1.1]} color="#f6efd9" line={2} /><Box p={[3.9, 1.2, -4.6]} s={[2.2, 0.05, 1.42]} color="#e8dcc0" line={1} />
    <Box p={[3.4, 2.9, -4.6]} s={[3.6, 0.3, 1.6]} color="#5a3a22" /><Box p={[3.4, 3.15, -4.6]} s={[3.4, 0.2, 1.4]} color="#a0202e" line={2} />
    <Desk p={[1.8, 0, -1.8]} w={2.4} d={1.4} top="#7a4f2a" leg="#4a2e18" /><Mug p={[1.3, 1.28, -1.7]} s={1.1} /><Box p={[2.2, 1.18, -1.8]} s={[0.7, 0.12, 0.5]} color="#2a4a7a" line={2} /><Ball p={[2.6, 1.25, -1.5]} r={0.12} color="#f6efd9" s={[1.4, 0.4, 1.4]} />
    <Lantern p={[1.8, 1.45, -2.2]} s={0.7} on={0.6} /><Chair p={[1.8, 0, -0.6]} color="#5a3a22" />
    <Box p={[-4.4, 0.45, -1.0]} s={[1.6, 0.9, 1.0]} color="#7a3b22" line={3} /><Box p={[-4.4, 0.92, -1.0]} s={[1.7, 0.12, 1.1]} color="#c9a24a" line={2} />
    <Box p={[-5.8, 3.0, 0.0]} s={[0.12, 1.6, 0.9]} color="#1f3c88" line={2} /><Ball p={[-5.85, 3.9, 1.2]} r={0.3} color="#22314f" s={[1, 0.5, 1]} /><Box p={[-5.8, 2.6, 1.5]} s={[0.1, 1.1, 0.7]} color="#e8dcc0" line={2} />
    <Box p={[-5.0, 0.3, 0.8]} s={[0.35, 0.6, 0.5]} color="#1b1208" line={2} /><Box p={[-4.5, 0.3, 0.8]} s={[0.35, 0.6, 0.5]} color="#1b1208" line={2} />
    <Box p={[5.2, 0.6, -0.4]} s={[1.0, 1.2, 0.8]} color="#2b2218" line={3} /><Cyl p={[5.2, 1.4, -0.4]} rt={0.25} h={0.08} color="#c9a24a" rot={[Math.PI / 2, 0, 0]} line={1} />
    <Frame p={[0.2, 3.0, -5.95]} s={[1.6, 1.1]} art={0} /><CanvasPlane p={[-2.2, 3.2, -5.94]} s={[1.8, 1.2]} px={[240, 160]} frame="#4a2e18" draw={(c, W, H) => { c.fillStyle = "#f2e2b8"; c.fillRect(0, 0, W, H); c.strokeStyle = "#8a5a32"; c.lineWidth = 4; c.beginPath(); c.moveTo(20, 120); c.bezierCurveTo(80, 40, 160, 140, 220, 50); c.stroke(); c.fillStyle = "#2f8c5a"; c.beginPath(); c.arc(60, 60, 18, 0, 7); c.fill(); c.fillStyle = "#a0202e"; c.font = "900 40px Georgia"; c.fillText("X", 170, 80); }} />
    {[-0.9, 4.2].map((x) => <React.Fragment key={x}><Cyl p={[x, 3.6, -5.92]} rt={0.42} h={0.12} color="#c9a24a" rot={[Math.PI / 2, 0, 0]} /><Cyl p={[x, 3.6, -5.88]} rt={0.3} h={0.06} color="#7fb6e8" rot={[Math.PI / 2, 0, 0]} line={1} /></React.Fragment>)}
    <Rug p={[0, 0, 0]} s={[4.4, 2.8]} a="#7a2a2a" b="#e8c06a" /><Dust t={t} n={12} area={[5, 4, 3]} color="rgba(255,220,160,.9)" />
    <Person p={P} sy={0} h={h} look={sailor} f={f} pose={{ ...(t > 11.25 ? gait(w) : {}), mood: t < 12.3 ? "worry" : "deadpan", armR: lamp, armRK: 1, armL: t < 11.2 ? [-0.15, 0.9] : undefined, armLK: 1, lookX: t < 13 ? Math.sin(t * 1.7) : t < 14.6 ? 1 : -1, nerv: 0.2 }} />
    <FaceGroup p={P}><Lantern p={hand(h, lamp, 0, false, 0.12).map((v, i) => i === 1 ? v - 0.1 : v) as V3} s={0.8} /></FaceGroup>
  </>);
};

/* =================== S4 15.4 – 18.65  "There are six months of food and fresh water on board." =================== */
const K4: Key[] = [{ t: 15.3, pos: [-3.5, 2.8, 6.4], look: [-1.5, 2.0, -3], fov: 58 }, { t: 17.0, pos: [0.5, 2.9, 6.2], look: [0.8, 2.2, -3], fov: 56 }, { t: 18.8, pos: [3.0, 2.6, 5.0], look: [3.4, 1.8, -3], fov: 52 }];
const S4 = ({ t, f }: Ctx) => {
  const six = pop(t, 15.65, 0.3), drip = (t * 2.2) % 1, tap = seg(t, 17.3, 17.5);
  return (<>
    <Cam t={t} keys={K4} /><Lights power={0.5} warm="#f2f0c8" />
    <Surface p={[0, 0, -2]} s={[18, 16]} rot={[-Math.PI / 2, 0, 0]} kind="plank" a="#6b5a32" b="#5e4e2a" unit={1.4} />
    <Surface p={[0, 2.6, -6]} s={[18, 5.2]} kind="wood" a="#5f7a4a" b="#55703f" unit={1.6} /><Box p={[0, 5.3, -2]} s={[18, 0.2, 10]} color="#4a3a22" />
    {[-5, -2, 1, 4].map((x) => <Box key={x} p={[x, 2.6, -5.8]} s={[0.3, 5.2, 0.3]} color="#3a2a16" line={2} />)}
    <Shelf p={[-4.5, 0, -5.4]} w={3.0} rows={4} seed={3} wood="#4a3a22" /><Shelf p={[-0.5, 0, -5.4]} w={2.6} rows={4} seed={8} wood="#4a3a22" />
    {[[-6.5, 0, -2.5, "FLOUR"], [-5.4, 0, -2.0, "BISCUIT"], [-6.2, 0.9, -2.4, "PORK"], [-2.8, 0, -2.2, "BEANS"], [-2.8, 0.9, -2.2, "SALT"]].map(([x, y, z, l], i) => <Crate key={i} p={[x as number, y as number, z as number]} label={l as string} color={i % 2 ? "#b07a40" : "#c48a4a"} />)}
    {[[-4.2, -1.0], [-3.6, -0.6]].map(([x, z], i) => <Ball key={i} p={[x, 0.45, z]} r={0.5} color="#d9c79a" s={[1, 0.9, 1]} />)}
    {[-1.4, -0.4].map((x, i) => <React.Fragment key={x}><Rope a={[x, 5.2, -2]} b={[x, 3.9, -2]} /><Ball p={[x, 3.5, -2]} r={0.38} color="#c0603a" s={[0.9, 1.25, 0.9]} /></React.Fragment>)}
    {/* fresh water casks with a dripping tap */}
    {[[2.2, -3.6], [3.8, -3.6], [5.4, -3.6]].map(([x, z], i) => <Barrel key={i} p={[x, 0, z]} s={1.7} color="#7a5232" label="WATER" />)}<Barrel p={[3.0, 1.9, -3.6]} s={1.5} color="#7a5232" />
    <Cyl p={[3.8, 0.75, -2.75]} rt={0.06} h={0.3} color="#c9a24a" rot={[Math.PI / 2, 0, 0]} line={1} />
    <Ball p={[3.8, lerp(0.6, 0.05, drip * drip), -2.6]} r={0.06} color="#9fd4ff" ink={0.015} s={[0.8, 1.3, 0.8]} /><Cyl p={[3.8, 0.12, -2.6]} rt={0.26} rb={0.2} h={0.24} color="#8a96b8" line={2} />
    {six > 0.01 ? <group position={[-0.9, 4.0, -5.7]} scale={six}><CanvasPlane p={[0, 0, 0]} s={[3.0, 1.3]} px={[450, 195]} draw={(c, W, H) => { c.fillStyle = "#2a2a20"; c.fillRect(0, 0, W, H); c.strokeStyle = "#f2efe0"; c.lineWidth = 8; c.lineCap = "round"; for (let i = 0; i < 6; i++) { if (i === 5) { c.beginPath(); c.moveTo(20, 50); c.lineTo(230, 140); c.stroke(); continue; } c.beginPath(); c.moveTo(40 + i * 40, 30); c.lineTo(40 + i * 40, 160); c.stroke(); }
      c.fillStyle = "#f2efe0"; c.font = "900 56px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("6", 330, 70); c.font = "800 34px Georgia, serif"; c.fillText("MONTHS", 340, 135); }} /></group> : null}
    <Lantern p={[1.0, 4.4, -2]} on={0.7} /><Glow p={[1.0, 3.6, -1.6]} r={4} color="rgba(255,230,160,1)" o={0.25} />
    {[-3.2, -0.2, 2.6].map((x, i) => <React.Fragment key={x}><LightBeam from={[x + 0.3, 5.2, -2.6]} to={[x - 0.6, 0, -0.8]} w={0.35} d={1.6} o={0.18} t={t + i} dust={6} /><HotSpot p={[x - 0.6, 0, -0.8]} s={[0.7, 2.0]} o={0.5} /></React.Fragment>)}<Dust t={t} n={10} area={[6, 4, 3]} />
    <Person p={[1.4, 0, -1.2]} h={3.3} look={sailor} f={f} pose={{ mood: t < 17 ? "worry" : "smile", lookX: t < 17 ? -1 : 1, armR: tap > 0.01 ? [0.46, 0.34] : undefined, armRK: tap, nerv: 0.1 }} />
  </>);
};

/* =================== S5 18.65 – 24.3  "In the hold, more than seventeen hundred barrels of alcohol, almost all of them untouched." =================== */
const K5: Key[] = [{ t: 18.6, pos: [0.8, 2.0, 6.0], look: [0, 2.0, -2], fov: 56 }, { t: 20.4, pos: [2.0, 4.6, 7.5], look: [0, 0.8, -6], fov: 58 }, { t: 22.6, pos: [2.8, 5.4, 6.4], look: [0, 0, -9], fov: 60 }, { t: 24.4, pos: [3.0, 5.6, 5.8], look: [0, 0, -10], fov: 60 }];
const S5 = ({ t, f }: Ctx) => {
  const n = Math.round(1701 * seg(t, 19.85, 21.3, Easing.out(Easing.quad))), raise = seg(t, 18.8, 19.2);
  return (<>
    <Cam t={t} keys={K5} /><Lights power={1.3} warm="#ffe2b0" sun={[1.5, 14, 2.5]} at={[0, 0, -6]} spread={14} fill={0.7} />
    {/* deck overhead blocks the sun; light only enters through the grating hatch */}
    <Surface p={[0, 6.1, 1.0]} s={[11, 4]} rot={[Math.PI / 2, 0, 0]} kind="plank" a="#3e2a1a" b="#352214" cast /><Surface p={[0, 6.1, -13.4]} s={[11, 13.8]} rot={[Math.PI / 2, 0, 0]} kind="plank" a="#3e2a1a" b="#352214" cast />
    <Surface p={[-3.4, 6.1, -5.25]} s={[4.2, 2.5]} rot={[Math.PI / 2, 0, 0]} kind="plank" a="#3e2a1a" b="#352214" cast /><Surface p={[3.4, 6.1, -5.25]} s={[4.2, 2.5]} rot={[Math.PI / 2, 0, 0]} kind="plank" a="#3e2a1a" b="#352214" cast />
    <PerfPanel p={[0, 6.1, -5.25]} s={[2.6, 2.5]} rot={[Math.PI / 2, 0, 0]} color="#5a3a22" cols={7} rows={7} hole={0.62} />
    <LightBeam from={[0.3, 6.2, -4.9]} to={[-0.6, 0, -6.4]} w={2.2} o={0.11} t={t} dust={22} />
    <Surface p={[0, 0, -8]} s={[16, 30]} rot={[-Math.PI / 2, 0, 0]} kind="plank" a="#4a3220" b="#3e2a1a" unit={1.4} />
    <Surface p={[-5.5, 3, -8]} s={[30, 6]} rot={[0, Math.PI / 2, 0]} kind="wood" a="#5a3a22" b="#4e321c" /><Surface p={[5.5, 3, -8]} s={[30, 6]} rot={[0, -Math.PI / 2, 0]} kind="wood" a="#5a3a22" b="#4e321c" />
    {[0, -4, -8, -12, -16].map((z) => <React.Fragment key={z}><Box p={[0, 5.8, z]} s={[11, 0.35, 0.35]} color="#3b2414" line={2} /><Box p={[-5.2, 3, z]} s={[0.35, 6, 0.35]} color="#3b2414" line={2} /><Box p={[5.2, 3, z]} s={[0.35, 6, 0.35]} color="#3b2414" line={2} /></React.Fragment>)}
    {Array.from({ length: 14 }, (_, r) => Array.from({ length: 6 }, (_, c) => <Barrel key={r * 6 + c} p={[-2.6 + c * 1.04, 0, -1.4 - r * 1.04]} s={0.95} color={(r + c) % 3 ? "#9a5a2a" : "#8a4f24"} label={r === 0 ? "ALC" : undefined} />))}
    <CanvasPlane p={[0, 5.2, -0.15]} s={[4.6, 0.95]} px={[690, 142]} draw={(c, W, H) => { c.fillStyle = "#2a1a10"; c.fillRect(0, 0, W, H); c.strokeStyle = "#ffd36a"; c.lineWidth = 6; c.strokeRect(6, 6, W - 12, H - 12); c.fillStyle = "#ffd36a"; c.font = "900 84px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(`${n.toLocaleString("en-US")} BARRELS`, W / 2, H / 2 + 4); }} />
    {[-6, -12].map((z) => <Lantern key={z} p={[0, 4.9, z]} on={0.6} />)}<Glow p={[0, 2, -6]} r={9} color="rgba(255,170,80,1)" o={0.16} /><Dust t={t} n={16} area={[4, 5, 8]} color="rgba(255,210,150,.9)" />
    <Person p={[0.6, 0, 0.6]} h={3.2} look={sailor} f={f} pose={{ mood: t < 20 ? "worry" : "shock", armR: [lerp(0.3, 0.16, raise), lerp(0.5, 0.95, raise)], armRK: 1, lookY: 0.3, nerv: 0.2 }} />
    <FaceGroup p={[0.6, 0, 0.6]}><Lantern p={hand(3.2, [lerp(0.3, 0.16, raise), lerp(0.5, 0.95, raise)], 0, false, 0.12).map((v, i) => i === 1 ? v - 0.1 : v) as V3} s={0.8} /></FaceGroup>
  </>);
};

/* =================== S6 24.3 – 26.35  "The ship is the Mary Celeste." =================== */
const K6: Key[] = [{ t: 24.2, pos: [5.0, 1.2, 26], look: [0, 3.4, 4], fov: 58 }, { t: 25.3, pos: [0.8, 2.1, 18.4], look: [0, 1.9, 8.6], fov: 50 }, { t: 26.5, pos: [0.3, 2.0, 17.0], look: [0, 1.9, 8.6], fov: 48 }];
const S6 = ({ t, f }: Ctx) => (<>
  <Cam t={t} keys={K6} fovKick={[25.19]} /><Lights warm="#ffc890" sun={[-16, 6, -10]} at={[0, 2, 6]} spread={22} /><SunDisc p={[-40, 7, -90]} r={3.4} halo="rgba(255,170,90,1)" /><SunGlint t={t} x={-14} z0={-90} z1={10} w={14} y={0.05} color="255,200,140" />
  <Sky top="#1a2448" bottom="#e8a05a" sun={{ x: 0.3, y: 0.86, r: 12, color: "rgba(255,220,150,.9)" }} /><RealOcean t={t} sun={[-16, 6, -10]} color="#0a3c6c" sunColor="#ffd8a0" mirror={0.36} body={0.95} />
  <Ship p={[0, 0, 0]} t={t} rotY={Math.PI / 2} roll={0.5} />
  <Glow p={[0, 1.9, 9.2]} r={3.0} color="rgba(255,210,120,1)" o={0.25 * seg(t, 25.1, 25.4)} /><Fog t={t} n={8} area={[20, 2, 6]} z0={-20} o={0.2} r={8} color="rgba(255,220,190,1)" />{void f}
</>);

/* =================== S7 26.35 – 31.95  "Ten people sailed on her from New York, including the captain, his wife and their two-year-old daughter." =================== */
const K7: Key[] = [
  { t: 26.3, pos: [0, 4.4, 15], look: [0, 3.4, -6], fov: 58 }, { t: 28.5, pos: [0, 3.2, 10.6], look: [0, 2.6, -5], fov: 56 },
  { t: 29.4, pos: [-1.6, 2.9, 5.6], look: [-1.6, 2.5, -3.5], fov: 50 }, { t: 30.3, pos: [0.3, 2.8, 5.4], look: [0.3, 2.3, -3.5], fov: 50 }, { t: 31.3, pos: [1.6, 1.8, 3.6], look: [1.5, 1.3, -3.2], fov: 50 }, { t: 32.1, pos: [1.6, 1.8, 3.4], look: [1.5, 1.3, -3.2], fov: 50 },
];
const S7 = ({ t, f }: Ctx) => {
  const wv = (a: number) => seg(t, a, a + 0.18) * (1 - seg(t, a + 1.2, a + 1.4));
  const jt = clamp((t - 30.9) / 0.45), jump = t > 30.9 && t < 31.35 ? Math.sin(jt * Math.PI) * 0.45 : 0;
  return (<>
    <Cam t={t} keys={K7} /><Lights warm="#fff0c8" sun={[-12, 14, -8]} spread={22} /><SunDisc p={[-30, 40, -100]} r={3} />
    <Sky top="#7fb8e8" bottom="#f6e7c8" /><RealOcean t={t} sun={[-12, 14, -8]} color="#0c5590" y={-2.0} mirror={0.36} body={0.95} />
    <Ship p={[2, -2.0, -15]} t={t} torn={false} roll={0.3} />
    <Surface p={[0, 0, 2]} s={[30, 18]} rot={[-Math.PI / 2, 0, 0]} kind="plank" a="#b8956a" b="#a8855a" unit={1.6} /><Box p={[0, -1.0, -7.0]} s={[30, 2, 0.4]} color="#6b4a2b" />
    {[-10, -6, 6, 10].map((x) => <Cyl key={x} p={[x, 0.5, -6.6]} rt={0.3} h={1.0} color="#5a3a22" />)}
    <Box p={[-11, 3.5, 3]} s={[6, 7, 8]} color="#a0503a" /><Sign p={[-7.95, 5.0, 3.2]} s={[3.2, 1.0]} text="NEW YORK" bg="#1d3f8a" fg="#ffd36a" size={64} rot={[0, Math.PI / 2, 0]} />
    <Sign p={[7.0, 3.0, -6.2]} s={[2.4, 0.8]} text="PIER 50" bg="#f6efd9" fg="#1b1208" size={60} /><Cyl p={[7.0, 1.3, -6.2]} rt={0.08} h={2.6} color="#5a3a22" line={2} />
    <Crate p={[5.5, 0, -2.5]} label="CARGO" /><Crate p={[6.4, 0, -1.8]} /><Barrel p={[-5.6, 0, -2.0]} /><Barrel p={[-6.4, 0, -2.6]} /><Coil p={[4.2, 0, 0.5]} />
    {crew.map((l, i) => { const x = -4.8 + i * 1.6; return <Person key={i} p={[x, 0, -6.0]} h={3.2} look={l} f={f + i * 7} pose={{ mood: i % 2 ? "smile" : "grin", armR: [0.22, 0.95 + Math.sin(t * 8 + i) * 0.04], armRK: wv(26.4 + i * 0.12) }} />; })}
    <Person p={[-1.6, 0, -3.5]} h={3.5} look={captain} f={f} pose={{ mood: "smile", armR: [0.2, 0.9], armRK: wv(29.1) }} />
    <Person p={[0.3, 0, -3.5]} h={3.2} look={wife} f={f + 5} pose={{ mood: "smile", armL: [-0.2, 0.92 + Math.sin(t * 9) * 0.04], armLK: wv(29.95) }} />
    <Person p={[1.5, jump, -3.2]} sy={0} h={1.7} look={girl} f={f + 9} pose={{ mood: t > 30.8 ? "laugh" : "smile", arms: t > 30.8 && t < 31.9 ? "up" : undefined, armK: 1, air: jump > 0 ? 1 : 0, squash: t > 31.35 && t < 31.55 ? -0.12 : 0 }} />
    {[[-1.6, 29.1], [0.3, 29.95], [1.5, 30.74]].map(([x, a], i) => { const k = seg(t, a, a + 0.25) * (1 - seg(t, a + 1.0, a + 1.2)); return k > 0.01 ? <Glow key={i} p={[x, 1.6, -3.3]} r={2.6} color="rgba(255,240,180,1)" o={0.4 * k} /> : null; })}
    <Shaft p={[2, 6, -4]} s={[3, 12]} rot={[0, 0, 0.4]} o={0.16} /><Dust t={t} n={10} area={[8, 6, 4]} />
  </>);
};

/* =================== S8 31.95 – 36.35  "Every single one of them is gone. No blood. No sign of a fight." =================== */
const K8: Key[] = [{ t: 31.9, pos: [0.5, 13, 3.5], look: [0, 0, -4.5], fov: 56 }, { t: 33.9, pos: [1.5, 11, 5.0], look: [0, 0, -5], fov: 56 }, { t: 35.0, pos: [2.6, 1.6, 3.6], look: [0.6, 1.0, -3.6], fov: 52 }, { t: 36.5, pos: [-0.4, 1.4, 2.8], look: [0.6, 0.9, -3.8], fov: 50 }];
const ghostPos: V3[] = [[-1.6, 0, -2.6], [0.6, 0, -3.4], [1.6, 0, -1.6], [-2.4, 0, -6.2], [2.4, 0, -7.0], [-0.8, 0, -8.6], [1.2, 0, -10.2], [-2.2, 0, -10.8], [2.6, 0, -4.0], [-1.0, 0, -5.4]];
const S8 = ({ t, f }: Ctx) => (<>
  <Cam t={t} keys={K8} /><Lights warm="#d6dce6" sun={[-12, 12, -6]} power={0.7} spread={20} at={[0, 0, -6]} />
  <Deck t={t} f={f} sun={[-12, 12, -6]} sky={["#4a5566", "#a9b2bb"]} sea={["#1f4260", "#2e4658"]} spin={0.4 + Math.sin(t * 0.9) * 0.3} dim />
  {all10.map((m, i) => { const a = 1 - seg(t, 32.1 + i * 0.17, 32.5 + i * 0.17); return <FadePerson key={i} p={ghostPos[i]} h={m.h} look={m.look} f={f + i * 5} alpha={a} tint="rgba(200,220,255,.35)" pose={{ mood: "deadpan", lookX: Math.sin(i) }} />; })}
  {/* untouched table: cup still standing, chair upright, clean boards */}
  <Box p={[0.6, 0.55, -3.8]} s={[1.6, 0.08, 1.1]} color="#7a4f2a" line={2} />{[[-0.1, -4.2], [1.3, -4.2], [-0.1, -3.4], [1.3, -3.4]].map(([x, z], i) => <Box key={i} p={[x, 0.27, z]} s={[0.1, 0.54, 0.1]} color="#5a3a22" line={1} />)}
  <Mug p={[0.4, 0.77, -3.7]} s={1.1} /><Ball p={[0.95, 0.62, -3.9]} r={0.16} color="#f6efd9" s={[1.5, 0.3, 1.5]} /><Chair p={[0.6, 0, -2.6]} color="#5a3a22"/>
  <Fog t={t} n={10} area={[8, 3, 8]} z0={-8} o={0.22} r={4} color="rgba(220,230,240,1)" />
</>);

/* =================== S9 36.35 – 38.1  "Just one missing lifeboat," =================== */
const K9: Key[] = [{ t: 36.3, pos: [-3.0, 4.6, 10.5], look: [-6.4, 3.6, 2.4], fov: 52 }, { t: 38.3, pos: [-4.6, 4.4, 8.4], look: [-6.5, 3.6, 2.6], fov: 48 }];
const S9 = ({ t, f }: Ctx) => {
  const dash = seg(t, 36.9, 37.3), sw = Math.sin(t * 2.2) * 0.25;
  return (<>
    <Cam t={t} keys={K9} /><Lights warm="#e8eef2" sun={[-14, 10, 8]} power={0.8} spread={22} />
    <Sky top="#3a5066" bottom="#b8c6cc" /><RealOcean t={t} sun={[-14, 10, 8]} color="#0d4868" mirror={0.36} body={0.95} />
    <Ship p={[0, 0, 0]} t={t} roll={0.4} />
    {[-7.6, -5.4].map((x) => <React.Fragment key={x}><Cyl p={[x, 3.9, 2.2]} rt={0.08} h={2.4} color="#2b3350" line={2} /><Box p={[x, 5.05, 2.75]} s={[0.12, 0.12, 1.2]} color="#2b3350" line={2} />
      <group position={[x, 5.0, 3.3]} rotation={[sw, 0, sw * 0.3]}><Cyl p={[0, -0.9, 0]} rt={0.03} h={1.8} color="#c9a878" line={1} /><Box p={[0.05, -1.82, 0.02]} s={[0.12, 0.08, 0.12]} color="#c9a878" line={1} rot={[0, 0, 0.6]} /></group></React.Fragment>)}
    {dash > 0.01 ? <CanvasPlane p={[-6.5, 3.3, 3.35]} s={[3.6, 1.2]} px={[360, 120]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.globalAlpha = dash; c.strokeStyle = "#fff"; c.lineWidth = 7; c.setLineDash([18, 12]); c.beginPath(); c.moveTo(10, 14); c.lineTo(W - 10, 14); c.lineTo(W - 50, H - 12); c.lineTo(50, H - 12); c.closePath(); c.stroke(); c.fillStyle = "rgba(255,255,255,.12)"; c.fill(); }} /> : null}
    <Fog t={t} n={8} area={[18, 3, 6]} z0={-12} o={0.22} r={7} />{void f}
  </>);
};

/* =================== S10 38.1 – 42.15  "and a final log entry made more than a week earlier, near the Azores." =================== */
const K10: Key[] = [{ t: 38.0, pos: [-0.8, 6.4, 3.6], look: [-0.9, 1.1, -0.4], fov: 54 }, { t: 40.0, pos: [0.4, 6.0, 3.4], look: [0.4, 1.1, -0.6], fov: 52 }, { t: 42.3, pos: [1.6, 5.4, 2.6], look: [1.8, 1.1, -0.8], fov: 46 }];
const S10 = ({ t, f }: Ctx) => {
  const write = seg(t, 38.3, 39.4, Easing.linear), flip = seg(t, 39.7, 40.7, Easing.linear), day = Math.round(lerp(25, 34, flip)), pin = seg(t, 41.0, 41.3, Easing.out(Easing.bounce));
  const dateTxt = day <= 30 ? `NOV ${day}` : `DEC ${day - 30}`;
  return (<>
    <Cam t={t} keys={K10} /><Lights power={0.5} warm="#ffdca0" />
    <Surface p={[0, 0, 0]} s={[12, 10]} rot={[-Math.PI / 2, 0, 0]} kind="plank" a="#3b2414" b="#33200f" unit={1.4} />
    <Box p={[0, 0.9, -0.5]} s={[6.4, 0.12, 3.4]} color="#6b3f22" line={3} /><Box p={[0, 0.45, -0.5]} s={[6.0, 0.8, 3.0]} color="#4a2e18" />
    <CanvasPlane p={[-1.2, 0.98, -0.3]} s={[2.4, 1.7]} rot={[-Math.PI / 2, 0, -0.06]} px={[480, 340]} frame="#5a2e18" draw={(c, W, H) => {
      c.fillStyle = "#f2e6c4"; c.fillRect(0, 0, W, H); c.fillStyle = "#c9b48a"; c.fillRect(W / 2 - 3, 0, 6, H); c.strokeStyle = "rgba(90,60,30,.25)"; c.lineWidth = 2; for (let y = 40; y < H; y += 28) { c.beginPath(); c.moveTo(14, y); c.lineTo(W - 14, y); c.stroke(); }
      c.fillStyle = "#3a2a1a"; c.font = "italic 700 22px Georgia, serif"; c.textAlign = "left"; ["Nov 22  fresh breeze", "Nov 23  heavy sea", "Nov 24  wind W"].forEach((s, i) => c.fillText(s, 16, 62 + i * 28)); ["Nov 25 - 8 a.m.", "St. Mary's Isle", "bore SSW"].forEach((s, i) => { const k = clamp(write * 3 - i); if (k <= 0) return; c.save(); c.beginPath(); c.rect(W / 2 + 12, 40 + i * 28, (W / 2 - 24) * k, 30); c.clip(); c.fillStyle = "#14233d"; c.font = "italic 800 24px Georgia, serif"; c.fillText(s, W / 2 + 16, 62 + i * 28); c.restore(); });
      c.fillStyle = "#a0202e"; c.font = "900 26px Georgia, serif"; if (write > 0.95) c.fillText("— LAST ENTRY —", W / 2 + 20, 175); }} />
    <Cyl p={[0.4, 1.3, -1.4]} rt={0.18} rb={0.22} h={0.6} color="#1b1b2a" line={2} /><Cyl p={[0.55, 1.75, -1.35]} rt={0.02} rb={0.05} h={1.2} color="#f6efd9" rot={[0, 0, -0.5]} line={1} />
    <Cyl p={[-3.0, 1.2, -1.6]} rt={0.14} h={0.6} color="#f6efd9" line={2} /><Glow p={[-3.0, 1.7, -1.5]} r={1.4} color="rgba(255,200,110,1)" o={0.7 + 0.1 * Math.sin(f * 0.8)} />
    {/* calendar pages flipping: last entry -> found */}
    <CanvasPlane p={[-0.2, 1.4, -1.9]} s={[1.0, 1.1]} rot={[-0.5, 0, 0]} px={[200, 220]} frame={INK} draw={(c, W, H) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, W, H); c.fillStyle = "#a0202e"; c.fillRect(0, 0, W, 60); c.fillStyle = "#fff"; c.font = "900 40px Georgia"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("1872", W / 2, 32); c.fillStyle = "#1b1208"; c.font = "900 50px Georgia"; c.fillText(dateTxt, W / 2, 140); }} />
    {/* chart of the Atlantic with the Azores */}
    <CanvasPlane p={[1.9, 0.98, -0.5]} s={[2.6, 2.0]} rot={[-Math.PI / 2, 0, 0.05]} px={[520, 400]} frame="#5a2e18" draw={(c, W, H) => {
      c.fillStyle = "#cfe0d4"; c.fillRect(0, 0, W, H); c.fillStyle = "#e8d9a8"; c.strokeStyle = "#5a3a22"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(110, 0); c.bezierCurveTo(90, 120, 140, 200, 70, 400); c.lineTo(0, 400); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(W, 40); c.bezierCurveTo(430, 120, 470, 260, 400, 400); c.lineTo(W, 400); c.fill(); c.stroke();
      c.fillStyle = "#e8d9a8"; for (const [x, y] of [[330, 190], [352, 205], [345, 222], [372, 228], [366, 246]]) { c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.stroke(); }
      c.strokeStyle = "#a0202e"; c.setLineDash([10, 8]); c.lineWidth = 4; c.beginPath(); c.moveTo(105, 120); c.bezierCurveTo(200, 140, 280, 200, 358, 230); c.stroke(); c.setLineDash([]);
      c.fillStyle = "#1b1208"; c.font = "800 22px Georgia"; c.fillText("NEW YORK", 16, 108); c.fillText("AZORES", 316, 280); c.font = "italic 26px Georgia"; c.fillText("Atlantic", 180, 330); }} />
    {pin > 0.01 ? <group position={[2.85, 1.0 + (1 - pin) * 1.5, -0.25]}><Cyl p={[0, 0.25, 0]} rt={0.02} h={0.5} color="#9aa0b8" line={1} /><Ball p={[0, 0.55, 0]} r={0.14} color="#e5233a" /></group> : null}
    <Box p={[3.6, 1.05, -1.6]} s={[0.6, 0.2, 0.6]} color="#c9a24a" line={2} /><Cyl p={[3.6, 1.2, -1.6]} rt={0.24} h={0.06} color="#f6efd9" line={1} /><Dust t={t} n={8} area={[4, 3, 2]} color="rgba(255,220,160,.9)" />
  </>);
};

/* =================== S11 42.15 – 47.7  "Nine of those barrels were later found empty. Maybe the captain smelled fumes, feared an explosion," =================== */
const K11: Key[] = [{ t: 42.1, pos: [0, 1.8, 6.0], look: [0, 0.8, -2], fov: 56 }, { t: 44.4, pos: [1.8, 2.6, 7.2], look: [0.4, 1.8, -2], fov: 56 }, { t: 46.6, pos: [1.4, 3.5, 8.4], look: [1.2, 3.2, -1], fov: 54 }, { t: 47.8, pos: [1.3, 3.6, 8.0], look: [1.2, 3.3, -1], fov: 53 }];
const S11 = ({ t, f }: Ctx) => {
  const W: Way = [[44.6, 4.8, 0.9], [45.5, 1.4, 0.9]], w = wp(t, W), cap = t > 44.55, sniff = seg(t, 45.6, 45.9), fear = seg(t, 46.68, 46.85), boom = pop(t, 46.9, 0.3);
  return (<>
    <Cam t={t} keys={K11} fovKick={[46.68]} /><Lights power={0.5} warm="#ffb08a" />
    <Surface p={[0, 0, -6]} s={[16, 24]} rot={[-Math.PI / 2, 0, 0]} kind="plank" a="#4a2a1a" b="#3e2216" unit={1.4} /><Surface p={[0, 3, -9]} s={[16, 6]} kind="wood" a="#5a2e22" b="#4e281c" />
    {[-1, -5].map((z) => <Box key={z} p={[0, 5.6, z]} s={[12, 0.35, 0.35]} color="#3b1a10" line={2} />)}
    {Array.from({ length: 4 }, (_, r) => Array.from({ length: 9 }, (_, c) => { const i = c, front = r === 0, k = front ? seg(t, 42.3 + i * 0.16, 42.5 + i * 0.16) : 0;
      return <React.Fragment key={r * 9 + c}><Barrel p={[-3.6 + c * 0.9, 0, -1.2 - r * 0.95]} s={0.82} color={front && k > 0.5 ? "#d9a06a" : "#8a4f24"} label={front && k > 0.5 ? "EMPTY" : undefined} />
        {front && k > 0.01 && t < 44.6 ? <Glow p={[-3.6 + c * 0.9, 0.5, -0.8]} r={0.9} color="rgba(255,90,60,1)" o={0.5 * k} /> : null}</React.Fragment>; }))}
    <CanvasPlane p={[0, 3.9, -6]} s={[2.2, 1.0]} px={[330, 150]} draw={(c, W2, H) => { c.fillStyle = "#2a1410"; c.fillRect(0, 0, W2, H); c.fillStyle = "#ffd36a"; c.font = "900 80px Georgia"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(`${Math.round(9 * seg(t, 42.3, 43.9, Easing.linear))} EMPTY`, W2 / 2, H / 2 + 4); }} />
    {cap ? Array.from({ length: 10 }, (_, i) => { const u = (t * 0.35 + i * 0.1) % 1; return <Glow key={i} p={[-3.4 + (i % 9) * 0.9 + Math.sin(t + i) * 0.2, 0.9 + u * 3.2, -1.0]} r={0.8 + u} color="rgba(140,255,120,1)" o={0.35 * (1 - u) * seg(t, 44.8, 45.4)} />; }) : null}
    <Lantern p={[0, 5.0, -3]} on={0.6} /><Glow p={[0, 2, -2]} r={7} color="rgba(255,120,80,1)" o={0.12} />
    {[-2.4, 2.2].map((x, i) => <React.Fragment key={x}><LightBeam from={[x + 0.4, 5.8, -3.2]} to={[x - 0.5, 0, -0.4]} w={0.3} d={2.2} o={0.16} t={t + i} dust={5} /><HotSpot p={[x - 0.5, 0.02, -0.6]} s={[0.6, 2.4]} o={0.45} /></React.Fragment>)}<Dust t={t} n={10} area={[5, 4, 3]} />
    {cap ? <Person p={[w.x, 0, w.z]} h={3.5} look={captain} f={f} pose={{ ...gait(w), mood: t < 45.6 ? "deadpan" : t < 46.68 ? "worry" : "shock", tilt: -0.08 * sniff * (1 - fear), hunch: 0.4 * sniff, lookX: -1, nerv: fear * 0.8, sweat: fear, arms: fear > 0.01 ? "head" : undefined, armK: fear, squash: t > 46.68 && t < 46.9 ? 0.08 : 0 }} /> : null}
    {boom > 0.01 ? <CanvasPlane p={[2.0, 4.7, 0.8]} s={[2.0 * boom, 1.7 * boom]} px={[336, 288]} face draw={(c, W2, H) => { c.clearRect(0, 0, W2, H); c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.ellipse(W2 / 2, H * 0.42, W2 * 0.45, H * 0.38, 0, 0, 7); c.fill(); c.stroke();
      for (const [x, y, r] of [[60, 250, 14], [34, 274, 8]] as number[][]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); }
      c.save(); c.translate(W2 / 2, H * 0.42); c.fillStyle = "#ff8a1c"; c.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 50 : 100 + Math.sin(f + i) * 6; c.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.75); } c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#ffe14a"; c.font = "900 52px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("BOOM", 0, 4); c.restore(); }} /> : null}
  </>);
};

/* =================== S12 47.7 – 49.75  "and ordered everyone into the lifeboat." =================== */
const K12: Key[] = [{ t: 47.6, pos: [4.6, 3.6, 7.6], look: [-1.0, 2.0, -2.6], fov: 58 }, { t: 49.9, pos: [3.0, 3.0, 5.8], look: [-2.0, 1.8, -2.6], fov: 54 }];
const S12 = ({ t, f }: Ctx) => {
  const pt = seg(t, 47.75, 47.95);
  return (<>
    <Cam t={t} keys={K12} /><Lights warm="#c8d0dc" sun={[-10, 12, -4]} power={0.55} spread={20} />
    <Deck t={t} f={f} sun={[-10, 12, -4]} sky={["#2a3344", "#7a8494"]} sea={["#183a58", "#22405a"]} spin={t * 0.3} />
    <Lifeboat p={[-4.4, 0.4, -2.6]} rotY={Math.PI / 2} s={0.95} /><Cyl p={[-3.9, 1.6, -4.6]} rt={0.07} h={3.2} color="#2b3350" line={2} /><Cyl p={[-3.9, 1.6, -0.6]} rt={0.07} h={3.2} color="#2b3350" line={2} />
    <Rope a={[-4.4, 3.2, -4.4]} b={[-4.4, 1.2, -4.0]} /><Rope a={[-4.4, 3.2, -0.8]} b={[-4.4, 1.2, -1.2]} />
    <Person p={[2.2, 0, -1.2]} h={3.5} look={captain} f={f} pose={{ mood: "angry", arms: "point", armK: pt, flip: true, nerv: 0.5, sweat: 0.6 }} />
    {[wife, crew[0], crew[2], crew[4]].map((l, i) => { const w = wp(t, [[47.7, 1.0 + i * 1.1, -4.0 + (i % 2) * 1.2], [49.75, -2.6 + i * 0.5, -3.6 + (i % 2) * 1.6]]); return <Person key={i} p={[w.x, 0, w.z]} h={3.2} look={l} f={f + i * 6} pose={{ ...gait(w), mood: "worry", nerv: 0.3 }} />; })}
    {(() => { const w = wp(t, [[47.7, 0.6, -2.6], [49.75, -2.2, -2.2]]); return <Person p={[w.x, 0, w.z]} h={1.7} look={girl} f={f + 4} pose={{ ...gait(w), mood: "worry" }} />; })()}
    <Fog t={t} n={8} area={[10, 3, 10]} z0={-10} o={0.18} r={5} />
  </>);
};

/* =================== S13 49.75 – 54.2  "But the ship never sank. And not one of them was ever seen again." =================== */
const K13: Key[] = [{ t: 49.7, pos: [2.0, 5.0, 14], look: [3.0, 2.6, -14], fov: 54 }, { t: 51.6, pos: [0.5, 6.0, 15.5], look: [-1.5, 1.6, -12], fov: 56 }, { t: 54.3, pos: [-0.5, 7.2, 17], look: [-3.0, 1.2, -16], fov: 58 }];
const S13 = ({ t, f }: Ctx) => {
  const k = seg(t, 49.75, 54.2, Easing.linear), bx = lerp(-1.5, -9.5, k), bz = lerp(-8, -22, k), thick = seg(t, 51.6, 53.3), oar = Math.sin(t * 3);
  return (<>
    <Cam t={t} keys={K13} /><Lights warm="#f2ead8" sun={[6, 10, -24]} power={0.8} spread={30} at={[0, 0, -14]} /><SunDisc p={[10, 13, -110]} r={3} halo="rgba(255,240,220,1)" /><SunGlint t={t} x={4} z0={-110} z1={10} w={14} y={0.05} color="255,250,235" />
    <Sky top="#8a96a6" bottom="#e6e9ec" /><RealOcean t={t} sun={[6, 10, -24]} color="#2a5578" mirror={0.3} body={1.0} />
    <Ship p={[lerp(8, 10, k), 0, -26]} t={t} rotY={-0.3} />
    <group position={[bx, 0, bz]}>
      <Lifeboat p={[0, -0.25, 0]} s={0.9} rotY={0.4} />
      {[-1.0, -0.2, 0.6, 1.3].map((x, i) => <Person key={i} p={[x, 0.15, 0.05]} h={1.5} look={i === 0 ? captain : i === 1 ? wife : crew[i]} f={f + i * 5} shadow={false} pose={{ mood: "worry", armR: [0.3, 0.42 + oar * 0.05], armRK: 1 }} />)}
      <Rope a={[1.6, 0.6, 0.6]} b={[2.4 + oar * 0.2, -0.1, 1.2]} r={0.04} color="#8a5a32" />
      <group rotation={[0, 0.4, 0]}><Caustics p={[0, 0.2, 0.7]} s={[3.8, 0.6]} t={t} o={0.7} /></group>
    </group>
    <Fog t={t} n={14} area={[22, 4, 10]} z0={-24} o={0.28} r={9} />
    <Glow p={[bx, 1.2, bz + 1.2]} r={4 + thick * 6} color="rgba(236,240,244,1)" o={0.2 + thick * 0.85} /><Glow p={[bx + 1, 2, bz + 2]} r={3 + thick * 5} color="rgba(236,240,244,1)" o={thick * 0.8} />
    {void f}
  </>);
};

const CUTS = [0, 3.8, 10.15, 15.4, 18.65, 24.3, 26.35, 31.95, 36.35, 38.1, 42.15, 47.7, 49.75, 54.3];
const TINT: [number, string][] = [[3.8, "rgba(120,150,190,.08)"], [10.15, "rgba(90,130,190,.08)"], [15.4, "rgba(255,160,60,.08)"], [18.65, "rgba(160,200,80,.06)"], [24.3, "rgba(255,130,40,.08)"], [26.35, "rgba(255,170,90,.06)"], [31.95, "rgba(255,190,110,.14)"], [36.35, "rgba(120,140,170,.14)"], [38.1, "rgba(80,140,160,.1)"], [42.15, "rgba(255,170,80,.1)"], [47.7, "rgba(255,80,60,.08)"], [49.75, "rgba(60,80,140,.12)"], [99, "rgba(220,225,235,.08)"]];
export const Celeste: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30, tint = (TINT.find(([e]) => t < e) ?? TINT[TINT.length - 1])[1];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("mix.wav")} />
      <Scene first start={CUTS[0]} end={CUTS[1]} bg="#8a9ab0">{(c) => <S1 {...c} />}</Scene>
      <Scene start={CUTS[1]} end={CUTS[2]} bg="#8a9ab0" trans="zoom">{(c) => <S2 {...c} />}</Scene>
      <Scene start={CUTS[2]} end={CUTS[3]} bg="#6b4226">{(c) => <S3 {...c} />}</Scene>
      <Scene start={CUTS[3]} end={CUTS[4]} bg="#4a3a22" trans="whip">{(c) => <S4 {...c} />}</Scene>
      <Scene start={CUTS[4]} end={CUTS[5]} bg="#2a1a10">{(c) => <S5 {...c} />}</Scene>
      <Scene start={CUTS[5]} end={CUTS[6]} bg="#1a2448" trans="flash">{(c) => <S6 {...c} />}</Scene>
      <Scene start={CUTS[6]} end={CUTS[7]} bg="#7fb8e8" trans="zoom">{(c) => <S7 {...c} />}</Scene>
      <Scene start={CUTS[7]} end={CUTS[8]} bg="#4a5566">{(c) => <S8 {...c} />}</Scene>
      <Scene start={CUTS[8]} end={CUTS[9]} bg="#3a5066" trans="whip">{(c) => <S9 {...c} />}</Scene>
      <Scene start={CUTS[9]} end={CUTS[10]} bg="#33200f" trans="zoom">{(c) => <S10 {...c} />}</Scene>
      <Scene start={CUTS[10]} end={CUTS[11]} bg="#3e2216">{(c) => <S11 {...c} />}</Scene>
      <Scene start={CUTS[11]} end={CUTS[12]} bg="#2a3344" trans="flash">{(c) => <S12 {...c} />}</Scene>
      <Scene start={CUTS[12]} end={CUTS[13]} bg="#8a96a6">{(c) => <S13 {...c} />}</Scene>
      <Grade t={t} shaft={false} tint={tint} />
      <Captions />
    </AbsoluteFill>
  );
};
