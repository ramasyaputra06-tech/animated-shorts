// "The Lemon-Juice Robber" (Wheeler / Dunning-Kruger) — 9:16 720x1280 30fps, 11 scenes, voice-synced.
// S1 street+bank door | S2 lobby, security-cam POV | S3 kitchen, lemon squeeze | S4 invisible-ink desk + thought bubble
// S5 bathroom Polaroid | S6 two banks, lateral track | S7 night TV news | S8a police at the door | S8b footage + "I wore the juice"
// S9 Cornell office | S10 chalkboard | S11 gauges + DK curve
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, Easing, Audio, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Box, Cyl, Ball, CanvasPlane, INK } from "../style/toon";
import { Look, drawPuppet } from "../style/puppet";
import { Person, Lights, Desk, Door, Clock, Calendar, Sign, Grade, seg, lerp, clamp, V3 } from "../style/kit";
import { Floor, WallDoor, SideWall, Glow, Shaft, Plant, Shelf, Frame, WindowCity, Lamp, Monitor, Chair, Cooler, Cabinet, Rug, Dust } from "../style/props";
import { Cam, Key, FaceGroup, hand, Globe, Building, StreetLamp, StreetSign, Taxi, Hydrant, Bench, Bin, HangLamp, Mug, Stars } from "../style/extra";
import { Captions } from "../Main";

const FPS = 30, LEAD = 6, TAIL = 8, WALK = 3.4;
type Ctx = { t: number; f: number };
type Trans = "ghost" | "zoom" | "flash" | "whip";
const EIO = Easing.inOut(Easing.cubic);

/* ---------------- looks ---------------- */
const wheeler: Look = { skin: "#f3cfa8", body: "#e8a31c", outfit: "hoodie", hair: "short", hairColor: "#3b2415", shoe: "#1b1b2a" };
const teller1: Look = { skin: "#f6d6bd", body: "#1f8a8a", outfit: "blazer", shirt: "#fff", hair: "bob", hairColor: "#5a3420", badge: "#ffc23a", shoe: "#2a1a12" };
const teller2: Look = { skin: "#c98e62", body: "#7c4dff", outfit: "suit", tie: "#ffd23a", hair: "grey", glasses: true, shoe: "#1b1b2a" };
const cop: Look = { skin: "#f1d0b0", body: "#1f3c88", outfit: "suit", hair: "short", hairColor: "#2a1a12", hat: "#14265e", badge: "#ffd23a", shoe: "#0b0d1a" };
const cop2: Look = { skin: "#a86b45", body: "#1f3c88", outfit: "suit", hair: "short", hairColor: "#111", hat: "#14265e", badge: "#ffd23a", shoe: "#0b0d1a" };
const dunning: Look = { skin: "#f6d6bd", body: "#6b5b95", outfit: "blazer", shirt: "#fff", hair: "grey", glasses: true, shoe: "#2a1a12" };
const anchor: Look = { skin: "#e0b48c", body: "#c0392b", outfit: "blazer", shirt: "#fff", hair: "swept", hairColor: "#222", shoe: "#111" };
const folk: Look[] = [
  { skin: "#fbe3c8", body: "#e53e3e", outfit: "hoodie", hair: "short", hairColor: "#222" }, { skin: "#c98e62", body: "#22a867", outfit: "shirt", hair: "bob", hairColor: "#1a1010" },
  { skin: "#fbe3c8", body: "#2d3142", outfit: "suit", tie: "#ff3b3b", hair: "grey" }, { skin: "#8d5a3a", body: "#2f8cff", outfit: "blazer", shirt: "#fff", hair: "swept", hairColor: "#111" },
];

/* ---------------- scene wrapper (4 transitions) ---------------- */
const Scene: React.FC<{ start: number; end: number; first?: boolean; trans?: Trans; bg: string; children: (c: Ctx) => React.ReactNode }> = ({ start, end, first, trans = "ghost", bg, children }) => {
  const from = Math.round(start * FPS) - (first ? 0 : LEAD), dur = Math.round(end * FPS) - from + TAIL;
  return <Sequence from={from} durationInFrames={dur} layout="none"><Inner from={from} first={first} trans={trans} bg={bg} children={children} /></Sequence>;
};
const Inner: React.FC<{ from: number; first?: boolean; trans: Trans; bg: string; children: (c: Ctx) => React.ReactNode }> = ({ from, first, trans, bg, children }) => {
  const f = useCurrentFrame(), t = (f + from) / FPS;
  const k = first ? 1 : clamp(f / (LEAD + 2)), ke = Easing.out(Easing.cubic)(k);
  const sc = !first && trans === "zoom" ? lerp(1.35, 1, ke) : 1;
  const tx = !first && trans === "whip" ? (1 - ke) * 720 : 0, blur = !first && trans === "whip" ? (1 - ke) * 14 : 0;
  return (
    <AbsoluteFill style={{ opacity: first || trans === "flash" || trans === "whip" ? 1 : k, transform: `translateX(${tx}px) scale(${sc})`, background: bg, filter: `saturate(1.32) contrast(1.07) brightness(1.02)${blur > 0.2 ? ` blur(${blur.toFixed(1)}px)` : ""}` }}>
      <ThreeCanvas shadows width={720} height={1280} camera={{ fov: 60, position: [0, 2, 8], near: 0.1, far: 200 }} gl={{ antialias: true }}>
        <color attach="background" args={[bg]} />{children({ t, f })}
      </ThreeCanvas>
      {!first && trans === "flash" ? <AbsoluteFill style={{ background: "#fff", opacity: 1 - clamp(f / 7) }} /> : null}
    </AbsoluteFill>
  );
};

/* ---------------- helpers ---------------- */
type Way = [number, number, number][]; // [t, x, z]
// piecewise-linear walk: walk phase = distance travelled (no foot sliding)
function wp(t: number, w: Way) {
  const first = w[0], last = w[w.length - 1];
  const sgn = (a: number, b: number) => (b - a < -0.01 ? -1 : 1);
  if (t <= first[0]) return { x: first[1], z: first[2], d: 0, mv: 0, vel: 0, flip: w.length > 1 && sgn(w[0][1], w[1][1]) < 0 };
  let d = 0, fl = false;
  for (let i = 0; i < w.length - 1; i++) {
    const [t0, x0, z0] = w[i], [t1, x1, z1] = w[i + 1], L = Math.hypot(x1 - x0, z1 - z0);
    if (Math.abs(x1 - x0) > 0.01) fl = x1 < x0;
    if (t < t1) { const k = (t - t0) / (t1 - t0); return { x: lerp(x0, x1, k), z: lerp(z0, z1, k), d: d + L * k, mv: L > 0.001 ? 1 : 0, vel: L / (t1 - t0), flip: Math.abs(x1 - x0) > 0.01 ? x1 < x0 : fl }; }
    d += L;
  }
  return { x: last[1], z: last[2], d, mv: 0, vel: 0, flip: fl };
}
const gait = (r: ReturnType<typeof wp>) => ({ walk: r.d * WALK, speed: r.mv ? clamp(r.vel / 3.2, 0.5, 1.25) : 0, flip: r.flip });
// off-screen canvas used to paint puppets into photos / TVs
let OFF: HTMLCanvasElement | null = null;
const puppetTo = (c: CanvasRenderingContext2D, look: Look, pose: Parameters<typeof drawPuppet>[4], x: number, y: number, w: number, h: number, alpha = 1) => {
  if (!OFF) { OFF = document.createElement("canvas"); OFF.width = 256; OFF.height = 384; }
  drawPuppet(OFF.getContext("2d")!, 256, 384, look, pose); c.save(); c.globalAlpha = alpha; c.drawImage(OFF, x, y, w, h); c.restore();
};
const pop = (t: number, a: number, d = 0.28) => seg(t, a, a + d, Easing.out(Easing.back(2.8)));
const tableLeg = (p: V3, c = "#6b4a2b") => <Box p={[p[0], p[1], p[2]]} s={[0.18, 1.0, 0.18]} color={c} line={2} />;
const Couch: React.FC<{ p: V3; color: string; w?: number; rotY?: number }> = ({ p, color, w = 4.4, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}><Box p={[0, 0.55, 0]} s={[w, 0.7, 1.7]} color={color} /><Box p={[0, 1.3, -0.7]} s={[w, 1.2, 0.4]} color={color} />
    <Box p={[-w / 2 + 0.2, 0.95, 0]} s={[0.4, 1.0, 1.7]} color={color} /><Box p={[w / 2 - 0.2, 0.95, 0]} s={[0.4, 1.0, 1.7]} color={color} /></group>
);
const MoneyBag: React.FC<{ p: V3; s?: number; rot?: V3 }> = ({ p, s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}><Ball p={[0, 0.3, 0]} r={0.42} color="#d9c07a" s={[1, 1.05, 1]} /><Cyl p={[0, 0.72, 0]} rt={0.1} rb={0.2} h={0.25} color="#d9c07a" line={2} /><Box p={[0, 0.84, 0]} s={[0.32, 0.07, 0.1]} color="#8a3a2a" line={1} />
    <CanvasPlane p={[0, 0.3, 0.42]} s={[0.5, 0.5]} px={[96, 96]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#1a7a3c"; c.font = "900 80px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("$", W / 2, H / 2 + 4); }} /></group>
);
const SecCam: React.FC<{ p: V3; aim: V3; blink: boolean }> = ({ p, aim, blink }) => {
  const dx = aim[0] - p[0], dz = aim[2] - p[2], yaw = Math.atan2(dx, dz), pitch = Math.atan2(p[1] - aim[1], Math.hypot(dx, dz));
  return (<group position={p}><Box p={[0, 0.5, -0.1]} s={[0.4, 0.8, 0.4]} color="#2b3350" line={2} />
    <group rotation={[0, yaw, 0]}><group rotation={[pitch, 0, 0]}><Box p={[0, 0, 0.3]} s={[0.8, 0.7, 1.4]} color="#9aa3b8" /><Cyl p={[0, 0, 1.06]} rt={0.3} rb={0.34} h={0.34} color="#1b1f33" rot={[Math.PI / 2, 0, 0]} /><Ball p={[0, 0, 1.2]} r={0.2} color="#4aa8ff" ink={0.03} />
      <Ball p={[0.28, 0.4, 0.2]} r={0.08} color={blink ? "#ff2b3b" : "#5a1a1a"} ink={0.02} /></group></group>
    {blink ? <Glow p={[0.28, 0.4, 0.4]} r={0.7} color="rgba(255,40,50,1)" o={0.6} /> : null}</group>);
};

/* =================== S1 0 – 4.5  "Pittsburgh, 1995. A man walks into a bank in broad daylight." =================== */
const K1: Key[] = [
  { t: 0, pos: [-6.0, 2.4, 10.2], look: [-1.5, 2.6, -5], fov: 62 },
  { t: 1.9, pos: [-3.0, 2.7, 9.0], look: [0.0, 2.4, -5], fov: 58 },
  { t: 3.4, pos: [0.6, 2.5, 6.4], look: [1.4, 2.3, -6], fov: 56 },
  { t: 4.7, pos: [1.2, 2.4, 3.8], look: [1.5, 2.4, -6.6], fov: 54 },
];
const DX = 1.6, W1: Way = [[1.0, -5.4, -3.3], [2.75, 1.3, -3.3], [3.05, 1.55, -4.8], [3.65, 1.55, -4.8], [4.55, 1.6, -7.4]];
const S1 = ({ t, f }: Ctx) => {
  const w = wp(t, W1), g = gait(w), reach = seg(t, 2.95, 3.25) * (1 - seg(t, 3.7, 3.95)), open = seg(t, 3.3, 3.8, EIO);
  const pedA = wp(t, [[0, 9, -4.3], [4.6, -9, -4.3]]), pedB = wp(t, [[0, -10, -4.1], [3.4, -3.6, -4.1], [4.6, -3.6, -4.1]]);
  return (<>
    <Cam t={t} keys={K1} /><Lights warm="#fff0cf" sun={[-9, 13, 9]} spread={20} />
    <CanvasPlane p={[0, 20, -45]} s={[160, 70]} px={[8, 128]} draw={(c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#3d9bff"); gr.addColorStop(1, "#d6f0ff"); c.fillStyle = gr; c.fillRect(0, 0, W, H); }} />
    <Floor kind="tile" a="#c9c1b3" b="#b8afa0" unit={2.2} w={44} d={30} />
    <Box p={[0, 0.02, 4.2]} s={[44, 0.05, 5]} color="#3a3f4d" line={1} />{[-9, -5, -1, 3, 7].map((x) => <Box key={x} p={[x, 0.06, 4.2]} s={[1.6, 0.03, 0.2]} color="#f4e27a" line={1} />)}
    <Box p={[0, 0.12, 1.6]} s={[44, 0.24, 0.3]} color="#9a9285" line={2} />
    {/* bank facade with a real doorway */}
    <WallDoor z={-6} W={12} kind="brick" a="#c46a43" b="#b55a35" door={{ x: DX, w: 2.4, h: 4.2 }} base="#5a2e18" unit={1.8} />
    <Box p={[0, 9.2, -6]} s={[12.4, 0.5, 0.8]} color="#e9dcc2" line={3} />
    <Box p={[-10.2, 4.5, -6.1]} s={[8.4, 9, 1.6]} color="#7f93b8" /><Box p={[10.2, 4.5, -6.1]} s={[8.4, 9, 1.6]} color="#c9a46a" />
    <Building p={[-12, 0, -12]} s={[6, 17, 4]} color="#5b6fa3" seed={3} lit={0.5} /><Building p={[-3, 0, -16]} s={[7, 22, 4]} color="#7b8fc0" seed={5} lit={0.4} /><Building p={[8, 0, -15]} s={[6, 15, 4]} color="#a0a8c0" seed={9} lit={0.45} /><Building p={[15, 0, -13]} s={[6, 19, 4]} color="#6a7fb0" seed={2} lit={0.4} />
    <Sign p={[DX, 5.5, -5.58]} s={[4.4, 1.2]} text="BANK" bg="#1d3f8a" fg="#ffd23a" size={120} />
    <Sign p={[-3.4, 5.6, -5.58]} s={[3.4, 1.7]} text={"PITTSBURGH\n1995"} bg="#10151f" fg="#ffd23a" size={58} />
    <Box p={[-3.4, 2.5, -5.9]} s={[2.6, 2.4, 0.12]} color="#a9dcff" line={3} /><Box p={[-3.4, 2.5, -5.84]} s={[0.1, 2.4, 0.08]} color={INK} line={1} /><Box p={[-3.4, 2.5, -5.84]} s={[2.6, 0.1, 0.08]} color={INK} line={1} />
    <Box p={[5.0, 2.5, -5.9]} s={[2.6, 2.4, 0.12]} color="#a9dcff" line={3} /><Box p={[DX, 4.85, -5.3]} s={[3.6, 0.22, 1.3]} color="#d93a3a" rot={[0.28, 0, 0]} line={3} />
    <Box p={[DX, 0.12, -5.2]} s={[3.4, 0.24, 1.6]} color="#b8afa0" line={3} /><Cyl p={[-0.35, 2.2, -5.45]} rt={0.2} h={4.4} color="#efe6d2" /><Cyl p={[3.55, 2.2, -5.45]} rt={0.2} h={4.4} color="#efe6d2" />
    <Plant p={[0.5, 0, -5.2]} s={0.9} /><Plant p={[2.9, 0, -5.2]} s={0.9} />
    <Box p={[DX, 4, -9]} s={[12, 9, 0.3]} color="#e8d9b8" /><Box p={[DX, 0.05, -8]} s={[3, 0.1, 3.5]} color="#fff3d0" line={1} /><Glow p={[DX, 2.4, -7.0]} r={2.4} color="rgba(255,226,150,1)" o={0.5} />
    <StreetLamp p={[-2.5, 0, -2.3]} on={0} /><StreetLamp p={[5.6, 0, -2.3]} on={0} flip /><Hydrant p={[3.9, 0, -2.5]} /><Bin p={[-0.3, 0, -2.4]} color="#3a6fd8" /><Bench p={[-6.6, 0, -4.7]} /><StreetSign p={[7.0, 0, -2.4]} a="MAIN ST" b="1995" />
    <Taxi p={[-8.5, 0, 5.4]} /><Taxi p={[lerp(12, -16, t / 4.7), 0, 2.9]} rotY={Math.PI} color="#e5483f" />
    <Person p={[pedA.x, 0, pedA.z]} h={3.1} look={folk[1]} f={f} pose={{ ...gait(pedA), mood: "smile" }} />
    <Person p={[pedB.x, 0, pedB.z]} h={3.0} look={folk[2]} f={f} pose={{ ...gait(pedB), mood: "deadpan" }} />
    <Door p={[DX, 0, -5.95]} color="#7a4a2a" label="PUSH" w={2.4} h={4.2} open={open} />
    <Shaft p={[-1, 5.5, 0]} s={[3, 11]} rot={[0, 0, 0.5]} o={0.12} /><Dust t={t} n={10} area={[7, 6, 4]} />
    <Person p={[w.x, 0, w.z]} h={3.4} look={wheeler} f={f} pose={{ ...gait(w), mood: t > 3.3 ? "smile" : "deadpan", arms: reach > 0.02 ? "point" : undefined, armK: reach, lookX: t > 3.6 ? 1 : 0 }} />
  </>);
};

/* =================== S2 4.5 – 9.3  "No mask. No disguise. He looks straight up at the security camera and smiles." =================== */
const K2: Key[] = [
  { t: 4.4, pos: [-5.0, 2.8, 11.8], look: [-2.6, 2.7, -3], fov: 60 },
  { t: 6.1, pos: [1.2, 3.8, 9.8], look: [-0.8, 3.0, -2], fov: 58 },
  { t: 7.3, pos: [-5.8, 6.0, 6.0], look: [-0.4, 3.1, -1.2], fov: 48 },
  { t: 8.45, pos: [-2.2, 4.3, 4.6], look: [-0.3, 3.3, 0.6], fov: 40 },
  { t: 9.5, pos: [-1.0, 3.7, 3.5], look: [-0.2, 3.2, 0.6], fov: 34 },
];
const W2: Way = [[4.6, -6.6, 0.9], [6.3, -0.2, 0.9]];
const S2 = ({ t, f }: Ctx) => {
  const w = wp(t, W2), g = gait(w), up = seg(t, 6.35, 6.75), grin = t > 8.5;
  const blink = Math.sin(t * 6) > 0;
  return (<>
    <Cam t={t} keys={K2} fovKick={[8.5]} /><Lights warm="#fff6e0" />
    <Floor kind="marble" a="#efe3cc" b="#d4c3a0" unit={2.4} w={30} d={30} />
    <WallDoor z={-8} W={26} kind="plain" a="#e6d6b4" b="#e6d6b4" base="#1f6f6f" /><SideWall x={-9} kind="plain" a="#dccaa5" b="#dccaa5" /><SideWall x={9} kind="plain" a="#dccaa5" b="#dccaa5" />
    <Box p={[0, 6.6, -7.8]} s={[26, 0.5, 0.4]} color="#1f6f6f" line={3} />
    {/* vault door */}
    <Cyl p={[-5.6, 3.3, -7.55]} rt={2.3} h={0.6} color="#8c98ad" rot={[Math.PI / 2, 0, 0]} /><Cyl p={[-5.6, 3.3, -7.2]} rt={1.7} h={0.3} color="#b9c3d4" rot={[Math.PI / 2, 0, 0]} />
    {[0, 1, 2].map((i) => <Box key={i} p={[-5.6, 3.3, -7.0]} s={[3.0, 0.16, 0.1]} color="#58627a" rot={[0, 0, (i * Math.PI) / 3]} line={2} />)}<Ball p={[-5.6, 3.3, -6.95]} r={0.36} color="#ffc23a" />
    <Sign p={[-5.6, 5.9, -7.55]} s={[2.4, 0.6]} text="VAULT" bg="#1b2540" fg="#ffd23a" size={60} />
    {/* teller counter */}
    <Box p={[4.3, 1.0, -4.4]} s={[7, 2.0, 1.4]} color="#7a4a2a" /><Box p={[4.3, 2.06, -4.4]} s={[7.3, 0.14, 1.7]} color="#d9b27a" line={3} /><Box p={[4.3, 2.75, -3.75]} s={[7, 1.3, 0.06]} color="#bfe6ff" line={2} />
    <Sign p={[4.3, 5.2, -7.6]} s={[3.6, 1.0]} text="BANK" bg="#1f6f6f" fg="#ffd23a" size={100} /><Sign p={[0.3, 3.6, -7.6]} s={[2.0, 1.2]} text={"NO\nMASKS"} bg="#fff" fg="#e5233a" size={54} />
    <Person p={[4.2, 0, -5.4]} h={3.3} look={teller1} f={f} pose={{ mood: "smile", lookX: -1 }} />
    {/* queue + stanchions */}
    {[-6, -4.2, -2.4].map((x) => <Cyl key={x} p={[x, 0.6, -2.4]} rt={0.07} h={1.2} color="#2b3350" line={2} />)}<Box p={[-5.1, 1.0, -2.4]} s={[1.8, 0.07, 0.07]} color="#c01a2e" line={1} /><Box p={[-3.3, 1.0, -2.4]} s={[1.8, 0.07, 0.07]} color="#c01a2e" line={1} />
    <Person p={[-5.4, 0, -1.2]} h={3.1} look={folk[0]} f={f} pose={{ mood: "deadpan", lookX: 1 }} /><Person p={[6.4, 0, -1.6]} h={3.1} look={folk[3]} f={f + 20} pose={{ mood: "worry", lookX: -1, flip: true }} />
    <Cyl p={[-8, 4, -6.5]} rt={0.55} h={8} color="#efe6d2" /><Cyl p={[8, 4, -6.5]} rt={0.55} h={8} color="#efe6d2" />
    <Plant p={[-2.8, 0, -7.0]} s={1.3} /><Plant p={[8.2, 0, -3]} s={1.2} /><Desk p={[-1.0, 0, -6.0]} w={3.2} top="#d9b27a" leg="#7a4a2a" /><Monitor p={[-1.2, 1.1, -6.1]} rot={[0, 0.2, 0]} /><Chair p={[-1.0, 0, -7.1]} rotY={Math.PI} color="#1f6f6f" />
    <Clock p={[1.8, 5.2, -7.55]} r={0.6} t={t} /><Frame p={[8.7, 4.2, -2]} s={[1.6, 1.2]} art={1} rot={[0, -Math.PI / 2, 0]} /><Frame p={[-8.7, 4.2, -1]} s={[1.6, 1.2]} art={0} rot={[0, Math.PI / 2, 0]} />
    <HangLamp p={[-1.5, 7.6, -1]} color="#1f6f6f" /><HangLamp p={[3.5, 7.6, -1]} color="#1f6f6f" /><Rug p={[0, 0, 0.5]} s={[6, 3.4]} a="#1f6f6f" b="#ffd23a" />
    <Cabinet p={[7.3, 0, -7.2]} w={1.6} h={2.4} color="#8a96b8" /><Shaft p={[-3, 5.5, -3]} s={[2.8, 10]} rot={[0, 0, 0.45]} o={0.14} /><Dust t={t} n={12} area={[7, 6, 4]} />
    <SecCam p={[-7.8, 6.3, -4.6]} aim={[-0.2, 3.1, 0.9]} blink={blink} />
    <Person p={[w.x, 0, w.z]} h={3.4} look={wheeler} f={f} pose={{ ...gait(w), mood: grin ? "grin" : "smile", lookY: up, lookX: 0, tilt: -0.03 * up, hunch: -0.2 * up }} />
  </>);
};

/* =================== S3 9.3 – 13.35  "McArthur Wheeler has a secret: his face is soaked in lemon juice." =================== */
const K3: Key[] = [
  { t: 9.2, pos: [3.4, 3.2, 10.6], look: [0, 2.6, -2], fov: 60 },
  { t: 11.1, pos: [1.4, 3.1, 7.2], look: [0.1, 2.9, -1], fov: 56 },
  { t: 12.7, pos: [0.5, 3.5, 4.9], look: [0.2, 3.4, -1], fov: 52 },
  { t: 13.5, pos: [0.3, 3.6, 4.4], look: [0.2, 3.5, -1], fov: 50 },
];
const lemonHand = (t: number): [number, number] => t < 11.9 ? [0.3, 0.3] : [lerp(0.3, 0.1, seg(t, 11.9, 12.2)), lerp(0.3, 1.0, seg(t, 11.9, 12.25, EIO))];
const S3 = ({ t, f }: Ctx) => {
  const h = 3.5, P: V3 = [0.2, 0, -1.0], jc = seg(t, 12.3, 13.1), lh = lemonHand(t), squeeze = t > 12.25 && t < 13.35 ? 0.12 * Math.abs(Math.sin((t - 12.25) * 9)) : 0;
  const shh = seg(t, 10.35, 10.55) * (1 - seg(t, 11.0, 11.2)), pt = seg(t, 11.3, 11.5) * (1 - seg(t, 11.8, 11.95));
  const mood = t < 10.3 ? "grin" : t < 12.3 ? "smile" : "grin";
  const armL: [number, number] | undefined = shh > 0.01 ? [-0.06, 0.52] : pt > 0.01 ? [-0.2, 0.58] : undefined;
  const armLK = Math.max(shh, pt);
  const drops = [0, 1, 2, 3, 4, 5].map((i) => { const t0 = 12.35 + i * 0.17, d = t - t0; if (d < 0 || d > 0.34) return null; const k = d / 0.34; return [P[0] + 0.1 - 0.1 * (i % 3) * 0.6, lerp(P[1] + h * 1.0, P[1] + h * 0.8, k * k), P[2] + 0.15] as V3; });
  return (<>
    <Cam t={t} keys={K3} /><Lights warm="#fff6c0" />
    <Floor kind="tile" a="#f4e6a0" b="#e3c85a" unit={1.8} w={30} d={26} />
    <WallDoor z={-8} W={26} kind="tile" a="#e9f2a0" b="#cfe36a" unit={1.6} base="#6b4a2b" /><SideWall x={-9} kind="tile" a="#e9f2a0" b="#cfe36a" /><SideWall x={9} kind="tile" a="#e9f2a0" b="#cfe36a" />
    <Box p={[-1.5, 1.0, -7.0]} s={[11, 2, 1.4]} color="#f7f2e6" /><Box p={[-1.5, 2.06, -7.0]} s={[11.3, 0.14, 1.7]} color="#6b4a2b" line={3} />
    <Box p={[-4.2, 1.4, -6.28]} s={[1.6, 1.0, 0.04]} color="#2b3350" line={1} /><Cyl p={[-4.2, 2.55, -7.0]} rt={0.07} h={0.9} color="#9aa0b8" line={2} /><Box p={[-4.2, 3.0, -6.8]} s={[0.1, 0.1, 0.5]} color="#9aa0b8" line={2} />
    {[-7.2, -2.3, 2.6].map((x, i) => <Cabinet key={x} p={[x, 4.6, -7.55]} w={2.8} h={2.1} color={i % 2 ? "#e8b84a" : "#f0d070"} />)}
    <Box p={[7.0, 2.7, -7.0]} s={[2.4, 5.4, 1.8]} color="#e8eef8" /><Box p={[6.1, 3.2, -6.05]} s={[0.1, 1.3, 0.1]} color="#9aa0b8" line={2} /><Box p={[7.0, 3.6, -6.08]} s={[2.2, 0.04, 0.04]} color={INK} line={1} />
    <WindowCity p={[1.4, 5.4, -7.85]} s={[3.2, 2.6]} /><Sign p={[-7.2, 6.9, -7.85]} s={[2.6, 0.7]} text="LEMONS!" bg="#ffe135" fg="#1b6a2a" size={64} /><Clock p={[5.0, 6.6, -7.85]} r={0.55} t={t} />
    {/* lemon crate + bowl */}
    <Box p={[-6.4, 0.6, -3.4]} s={[2.4, 1.2, 1.5]} color="#c98a4a" /><Sign p={[-6.4, 0.65, -2.63]} s={[1.6, 0.6]} text="LEMONS" bg="#fff3b0" fg="#1b6a2a" size={52} />
    {[[-7.0, 1.4, -3.4], [-6.4, 1.5, -3.2], [-5.8, 1.4, -3.5], [-6.6, 1.5, -3.7], [-6.0, 1.45, -3.1]].map((q, i) => <Ball key={i} p={q as V3} r={0.28} color="#ffe135" s={[1.2, 1, 1]} />)}
    <Cyl p={[-2.2, 2.3, -6.9]} rt={0.7} rb={0.45} h={0.4} color="#e8eef8" />{[[-2.4, 2.65, -6.9], [-2.0, 2.65, -6.8], [-2.2, 2.75, -7.0]].map((q, i) => <Ball key={i} p={q as V3} r={0.26} color="#ffe135" s={[1.2, 1, 1]} />)}
    <Shelf p={[-8.4, 0, -6.5]} w={1.8} rows={4} seed={4} wood="#b58a4a" /><Plant p={[8.2, 0, -2.5]} s={1.2} /><Desk p={[5.6, 0, -3.0]} w={3} top="#f7f2e6" leg="#c98a4a" /><Chair p={[4.2, 0, -2.4]} rotY={1.2} color="#e8b84a" />
    <Rug p={[0.2, 0, -0.5]} s={[5.6, 3.2]} a="#fff3b0" b="#6fbf4a" /><HangLamp p={[0.5, 8, -2]} color="#e8b84a" /><Frame p={[-8.7, 4.4, -2]} s={[1.6, 1.2]} art={2} rot={[0, Math.PI / 2, 0]} />
    <Shaft p={[1.4, 5.5, -5]} s={[2.8, 9]} rot={[0, 0, 0.3]} color="255,244,150" o={0.2} /><Dust t={t} n={12} area={[6, 6, 3]} />
    <Person p={P} h={h} look={wheeler} f={f} pose={{ mood, sweat: 0, juice: jc, armR: lh, armRK: 1, armL, armLK, lookX: t < 10.3 ? Math.sin(t * 2) : 0, squash: t > 12.25 && t < 13.35 ? -squeeze : 0, hunch: t > 12.3 ? 0.3 : 0 }} />
    <FaceGroup p={P}><Ball p={hand(h, lh, 0, false, 0.12)} r={0.26} color="#ffe135" s={[1.25, 1 - squeeze * 2, 1]} /></FaceGroup>
    {drops.map((d, i) => d ? <Ball key={i} p={d} r={0.07} color="#fff06a" ink={0.02} s={[0.8, 1.4, 0.8]} /> : null)}
  </>);
};


/* =================== S4 13.35 – 18.0  "Lemon juice works as invisible ink, so he figures it must make him invisible too." =================== */
const K4: Key[] = [
  { t: 13.3, pos: [-2.0, 5.9, 5.6], look: [-2.1, 1.1, -1.2], fov: 55 },
  { t: 15.0, pos: [-0.4, 4.0, 8.6], look: [-0.3, 2.6, -1.0], fov: 58 },
  { t: 18.0, pos: [0.5, 3.9, 7.8], look: [0.6, 3.9, -1.0], fov: 56 },
];
const S4 = ({ t, f }: Ctx) => {
  const h = 3.4, P: V3 = [-0.4, 0, -0.3], ink = seg(t, 13.4, 14.45, Easing.linear), fade = seg(t, 14.6, 15.4);
  const brush = t < 14.6 ? 1 : 1 - seg(t, 14.6, 14.9), bx = -0.33 + Math.sin(t * 11) * 0.05 * brush, by = 0.37 + Math.cos(t * 9) * 0.015 * brush;
  const eureka = seg(t, 15.75, 15.95) * (1 - seg(t, 16.9, 17.1)), bulb = pop(t, 15.8, 0.3), bub = pop(t, 16.25, 0.35), gone = seg(t, 17.05, 17.75);
  const armR: [number, number] | undefined = t < 14.9 ? [bx, by] : eureka > 0.01 ? [0.16, 0.98] : undefined;
  return (<>
    <Cam t={t} keys={K4} /><Lights warm="#ffd9a0" />
    <Floor kind="carpet" a="#4b2f6b" b="#3d2457" unit={2.2} w={30} d={26} />
    <WallDoor z={-8} W={26} kind="wood" a="#6b3f8a" b="#5d3478" unit={1.6} base="#2a1646" /><SideWall x={-9} kind="wood" a="#6b3f8a" b="#5d3478" /><SideWall x={9} kind="wood" a="#6b3f8a" b="#5d3478" />
    <WindowCity p={[3.6, 4.8, -7.85]} s={[3.6, 3.4]} dusk /><Frame p={[-5.6, 5.0, -7.85]} s={[1.8, 1.3]} art={1} /><Frame p={[-3.0, 5.4, -7.85]} s={[1.2, 1.6]} art={2} />
    <Shelf p={[-7.6, 0, -7.2]} w={2.8} rows={5} seed={6} wood="#2a1646" /><Plant p={[8.0, 0, -3]} s={1.3} /><Plant p={[-8, 0, 1.5]} s={1.1} /><Lamp p={[7.2, 0, -6.6]} h={3.4} color="#ffd36a" /><Glow p={[7.2, 3.8, -6.3]} r={2.4} color="rgba(255,200,110,1)" o={0.4} />
    <Clock p={[0.4, 6.4, -7.85]} r={0.6} t={t} /><Cabinet p={[5.6, 0, -7.2]} w={1.8} h={2.6} color="#7a5aa8" />
    <Desk p={[-2.4, 0, -2.2]} w={3.6} top="#d9b27a" leg="#7a4a2a" /><Lamp p={[-3.7, 1.1, -2.7]} h={1.6} color="#ffd36a" /><Glow p={[-3.7, 3.1, -2.5]} r={1.7} color="rgba(255,210,120,1)" o={0.45} />
    <Box p={[-3.0, 1.2, -1.7]} s={[0.55, 0.28, 0.4]} color="#f7f2e6" line={2} /><Ball p={[-3.0, 1.4, -1.7]} r={0.2} color="#ffe135" s={[1.1, 0.55, 1]} /><Ball p={[-2.55, 1.28, -2.0]} r={0.18} color="#ffe135" s={[1.1, 0.8, 1]} />
    <CanvasPlane p={[-1.6, 1.15, -1.6]} s={[1.9, 1.3]} rot={[-Math.PI / 2, 0, 0.12]} px={[380, 260]} frame={INK} draw={(c, W, H) => {
      c.fillStyle = "#fffaf0"; c.fillRect(0, 0, W, H); c.font = "900 84px Inter, Arial"; c.textAlign = "left"; c.textBaseline = "middle"; const txt = "SECRET"; const n = Math.floor(ink * txt.length * 10) / 10;
      c.save(); c.globalAlpha = 1 - fade; c.fillStyle = "#c28a00"; for (let i = 0; i < txt.length; i++) { const k = clamp(n - i); if (k <= 0) break; c.save(); c.beginPath(); c.rect(26 + i * 55, 0, 55 * k + 2, H); c.clip(); c.fillText(txt[i], 26 + i * 55, H / 2); c.restore(); } c.restore();
      if (fade > 0.6) { c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 3; c.setLineDash([8, 10]); c.strokeRect(18, 70, W - 36, 120); c.fillStyle = "rgba(0,0,0,.25)"; c.font = "800 34px Inter, Arial"; c.textAlign = "center"; c.fillText("...?", W / 2, H - 28); }
    }} />
    {brush > 0.05 ? <FaceGroup p={P}><Cyl p={hand(h, [bx, by], 0, false, 0.12).map((v, i) => i === 1 ? v + 0.3 : v) as V3} rt={0.035} h={0.8} color="#c98a4a" line={2} rot={[0, 0, 0.5]} /></FaceGroup> : null}
    <Rug p={[0.5, 0, 0.8]} s={[6, 3.4]} a="#6b3f8a" b="#ffd36a" /><HangLamp p={[1.0, 8, -3]} color="#ffb347" /><Dust t={t} n={14} area={[6, 6, 4]} color="rgba(255,220,160,.9)" />
    <Person p={P} h={h} look={wheeler} f={f} pose={{ mood: t < 15.7 ? "smile" : "grin", armR, armRK: 1, lookX: t < 14.9 ? -1 : 0, lookY: t > 15.7 ? 0.6 : 0, tilt: t < 14.6 ? -0.05 : 0 }} />
    {bulb > 0.01 ? <group position={[P[0] + 0.1, 3.9 + 0.1 * Math.sin(t * 6), P[2]]} scale={bulb}><Ball p={[0, 0, 0]} r={0.32} color="#fff176" /><Cyl p={[0, -0.38, 0]} rt={0.16} h={0.2} color="#9aa0b8" line={2} /><Glow p={[0, 0, 0.3]} r={1.6} color="rgba(255,240,150,1)" o={0.8} /></group> : null}
    {bub > 0.01 ? <CanvasPlane p={[1.5, 5.2, -0.3]} s={[2.9 * bub, 2.55 * bub]} px={[384, 336]} face draw={(c, W, H) => {
      c.clearRect(0, 0, W, H); c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.ellipse(W / 2, H * 0.42, W * 0.46, H * 0.38, 0, 0, 7); c.fill(); c.stroke();
      for (const [x, y, r] of [[70, 300, 16], [38, 326, 10]] as number[][]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); }
      puppetTo(c, wheeler, { t: f, mood: "grin", arms: "up", armK: 1 }, W / 2 - 78, 22, 156, 234, 1 - gone);
      if (gone > 0.05 && gone < 1) { c.strokeStyle = `rgba(0,0,0,${0.5 * (1 - gone)})`; c.lineWidth = 5; c.setLineDash([10, 10]); c.beginPath(); c.arc(W / 2, 130, 62 * (1 + gone * 0.5), 0, 7); c.stroke(); }
      if (gone > 0.9) { c.fillStyle = "#8a2be2"; c.font = "900 90px Inter, Arial"; c.textAlign = "center"; c.fillText("?", W / 2, 150); }
    }} /> : null}
  </>);
};

/* =================== S5 18.0 – 23.4  "He even tested it. He snapped a Polaroid of himself, and his face wasn't in the picture. Proof." =================== */
const K5: Key[] = [
  { t: 17.9, pos: [1.6, 3.4, 8.8], look: [0.2, 3.0, -2], fov: 60 },
  { t: 19.3, pos: [1.0, 3.5, 7.0], look: [0.3, 3.1, -2], fov: 56 },
  { t: 20.8, pos: [0.9, 3.3, 5.9], look: [0.4, 2.8, -1.9], fov: 54 },
  { t: 21.6, pos: [0.9, 3.1, 4.2], look: [0.5, 2.6, -1.9], fov: 50 },
  { t: 22.5, pos: [0.5, 3.6, 6.8], look: [0.3, 3.4, -2], fov: 58 },
  { t: 23.5, pos: [0.5, 3.7, 6.9], look: [0.3, 3.5, -2], fov: 58 },
];
const kf = (t: number, ks: [number, number, number, number, number][]) => { // [t, x, y, z, scale]
  if (t <= ks[0][0]) return ks[0].slice(1); for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) { const k = seg(t, ks[i][0], ks[i + 1][0], EIO); return [1, 2, 3, 4].map((j) => lerp(ks[i][j], ks[i + 1][j], k)); } return ks[ks.length - 1].slice(1);
};
const S5 = ({ t, f }: Ctx) => {
  const h = 3.5, J0 = 22.72, JD = 0.42, jt = clamp((t - J0) / JD), air = t > J0 && t < J0 + JD ? Math.sin(jt * Math.PI) * 0.75 : 0;
  const land = t >= J0 + JD ? Math.max(0, 1 - (t - J0 - JD) / 0.22) : 0, sq = t < 22.55 ? 0 : t < J0 ? -0.17 * seg(t, 22.55, J0, Easing.linear) : t < J0 + JD ? 0.14 : -0.24 * land;
  const P: V3 = [0.2, air, -2.0], up = seg(t, 18.2, 18.7);
  const cam: [number, number] = [lerp(0.3, 0.36, up), lerp(0.35, 0.66, up)];
  const ex = seg(t, 19.75, 20.35), flash = t > 19.31 ? Math.exp(-(t - 19.31) * 9) : 0, dev = seg(t, 20.9, 21.9);
  const ph = kf(t, [[19.75, cam[0] * h - 0.1, cam[1] * h - 0.2, 0.12, 1], [20.35, cam[0] * h - 0.1, cam[1] * h - 0.85, 0.12, 1], [20.75, -0.12 * h, 0.42 * h, 0.14, 1], [21.25, -0.1 * h, 0.5 * h, 0.9, 1.9], [22.3, -0.1 * h, 0.5 * h, 0.9, 1.9], [22.7, -0.15 * h, 0.95 * h, 0.14, 1]]);
  const grab = seg(t, 20.3, 20.6), raised = t > 22.6 ? seg(t, 22.6, 22.85) : 0;
  const armL: [number, number] | undefined = t > 20.3 ? [lerp(0.0, -0.12, grab) - raised * 0.03, lerp(0.2, 0.42, grab) + (t > 21.2 ? 0.08 : 0) + raised * 0.5] : undefined;
  const photoShown = t >= 19.75;
  const mood = t < 19.2 ? "grin" : t < 22.3 ? "smile" : "grin";
  return (<>
    <Cam t={t} keys={K5} fovKick={[19.31]} /><Lights warm="#fff0f5" />
    <Floor kind="tile" a="#f7f3ee" b="#9fd9d0" unit={1.6} w={30} d={26} />
    <WallDoor z={-8} W={26} kind="tile" a="#7fd3c6" b="#6cc4b7" unit={1.5} base="#f7f3ee" /><SideWall x={-9} kind="tile" a="#7fd3c6" b="#6cc4b7" /><SideWall x={9} kind="tile" a="#7fd3c6" b="#6cc4b7" />
    <CanvasPlane p={[1.6, 4.6, -7.8]} s={[3.4, 3.8]} px={[272, 304]} frame="#e8c06a" draw={(c, W, H) => { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#d4f1ff"); g.addColorStop(1, "#9fd0f0"); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 12; c.beginPath(); c.moveTo(40, 80); c.lineTo(120, 20); c.moveTo(70, 150); c.lineTo(190, 40); c.stroke(); }} />
    <Box p={[-5.0, 0.75, -6.3]} s={[4.4, 1.5, 2.0]} color="#fafafa" /><Box p={[-5.0, 1.45, -6.3]} s={[3.9, 0.12, 1.6]} color="#8fd3ff" line={2} /><Cyl p={[-3.4, 2.0, -6.9]} rt={0.1} h={1.0} color="#c8cfdd" line={2} />
    <Ball p={[-5.8, 1.78, -6.2]} r={0.34} color="#ffe135" /><Ball p={[-5.52, 1.74, -5.9]} r={0.1} color="#ff8a1c" ink={0.02} />
    <Box p={[5.6, 1.4, -7.0]} s={[2.0, 0.28, 1.4]} color="#fafafa" /><Cyl p={[5.6, 0.7, -7.0]} rt={0.3} rb={0.4} h={1.4} color="#fafafa" /><Cyl p={[5.6, 1.9, -7.4]} rt={0.05} h={0.6} color="#c8cfdd" line={2} />
    <Cyl p={[-8.2, 0.55, -3.0]} rt={0.5} rb={0.42} h={1.1} color="#fafafa" /><Box p={[-8.2, 1.3, -3.0]} s={[0.9, 0.9, 0.5]} color="#fafafa" />
    <Box p={[8.3, 4.2, -3.0]} s={[0.12, 0.12, 2.4]} color="#9aa0b8" line={2} /><Box p={[8.2, 3.5, -3.8]} s={[0.12, 1.4, 0.8]} color="#ff7aa8" line={2} /><Box p={[8.2, 3.5, -2.6]} s={[0.12, 1.4, 0.8]} color="#ffd36a" line={2} />
    <Shelf p={[-7.6, 3.2, -7.5]} w={2.4} rows={2} seed={8} wood="#f7f3ee" /><Plant p={[8.0, 0, -6.0]} s={1.2} /><Rug p={[0.4, 0, -0.5]} s={[5.6, 3.2]} a="#ff9ec0" b="#fff" /><Clock p={[-1.8, 6.0, -7.85]} r={0.5} t={t} />
    <WindowCity p={[-3.0, 5.2, -7.85]} s={[2.0, 2.4]} /><Lamp p={[7.2, 0, -2.2]} h={3} color="#ffd9ec" /><HangLamp p={[0.5, 8, -3]} color="#7fd3c6" /><Shaft p={[2, 5.5, -3]} s={[2.4, 9]} rot={[0, 0, 0.4]} color="255,240,250" o={0.14} />
    <Person p={P} h={h} look={wheeler} f={f} pose={{ mood, juice: 0.7, armR: cam, armRK: 1, armL, armLK: grab, squash: sq, air: air > 0 ? 1 : 0, lookX: t < 19.3 ? -1 : 0, nerv: 0.1 }} />
    <FaceGroup p={P}><group position={[cam[0] * h * (1 - sq * 0.55), cam[1] * h * (1 + sq), 0.12]} rotation={[0, 0, t > 19.31 && t < 19.5 ? 0.1 : 0]}>
      <Box p={[0, 0, 0]} s={[1.0, 0.75, 0.5]} color="#fafafa" /><Box p={[0, -0.18, 0.26]} s={[1.0, 0.1, 0.03]} color="#e5483f" line={1} /><Box p={[0, -0.28, 0.26]} s={[1.0, 0.1, 0.03]} color="#ffd23a" line={1} /><Box p={[0, 0.5, 0]} s={[0.4, 0.22, 0.3]} color="#2b3350" line={2} />
      <Cyl p={[-0.55, 0.05, 0]} rt={0.24} h={0.2} color="#1b1f33" rot={[0, 0, Math.PI / 2]} /><Ball p={[-0.66, 0.05, 0]} r={0.12} color="#4aa8ff" ink={0.02} /><Box p={[-0.1, -0.4, 0.05]} s={[0.7, 0.04, 0.4]} color="#2b3350" line={1} />
    </group></FaceGroup>
    {flash > 0.02 ? <FaceGroup p={P}><Glow p={[cam[0] * h - 0.7, cam[1] * h + 0.05, 0.5]} r={4.5} color="rgba(255,255,255,1)" o={Math.min(1, flash * 1.4)} /></FaceGroup> : null}
    {photoShown ? <FaceGroup p={P}><group position={[ph[0], ph[1], ph[2]]} scale={ph[3]}><CanvasPlane p={[0, 0, 0]} s={[0.95, 1.15]} px={[260, 320]} frame={INK} draw={(c, W, H) => {
      c.fillStyle = "#f9f7ef"; c.fillRect(0, 0, W, H); c.fillStyle = "#3a3a3a"; c.fillRect(14, 14, W - 28, H - 60);
      c.save(); c.beginPath(); c.rect(14, 14, W - 28, H - 60); c.clip(); c.globalAlpha = dev; c.fillStyle = "#bfe6ff"; c.fillRect(14, 14, W - 28, H - 60);
      c.globalAlpha = 1; puppetTo(c, wheeler, { t: f, mood: "smile", arms: "down" }, 50, 24, 160, 240, dev);
      c.globalAlpha = dev; c.fillStyle = "#bfe6ff"; c.beginPath(); c.arc(130, 24 + 146 * (240 / 384), 52, 0, 7); c.fill(); c.restore();
    }} /></group></FaceGroup> : null}
  </>);
};

/* =================== S6 23.4 – 25.35  "He robs one bank, then a second." =================== */
const K6: Key[] = [
  { t: 23.3, pos: [-3.6, 3.2, 10.8], look: [-3.0, 2.6, -3.5], fov: 60 },
  { t: 24.4, pos: [-2.6, 3.2, 10.6], look: [-2.1, 2.6, -3.5], fov: 60 },
  { t: 25.5, pos: [2.6, 3.3, 10.4], look: [2.4, 2.6, -3.5], fov: 60 },
];
const W6: Way = [[23.4, -2.0, -3.1], [24.5, -2.0, -3.1], [25.3, 2.1, -3.1]];
const S6 = ({ t, f }: Ctx) => {
  const h = 3.4, w = wp(t, W6), g = gait(w), arc = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * 0.6, lerp(a[2], b[2], k)];
  const b1 = seg(t, 23.75, 24.3, EIO), b2 = seg(t, 24.95, 25.35, EIO), note = seg(t, 23.4, 23.6) * (1 - seg(t, 23.85, 24.0));
  return (<>
    <Cam t={t} keys={K6} /><Lights warm="#fff0d0" />
    <Floor kind="marble" a="#d9c7a0" b="#b99a60" unit={2.2} w={34} d={26} />
    <Box p={[-8, 4.5, -7.8]} s={[16, 9, 0.2]} color="#1f4e8c" /><Box p={[8, 4.5, -7.8]} s={[16, 9, 0.2]} color="#9b1c2e" /><Box p={[0, 4.5, -7.6]} s={[0.9, 9, 0.5]} color="#efe6d2" line={3} />
    <Sign p={[-3.2, 6.6, -7.5]} s={[3.2, 1.7]} text={"BANK\n#1"} bg="#0f2d5c" fg="#ffd23a" size={64} /><Sign p={[3.2, 6.6, -7.5]} s={[3.2, 1.7]} text={"BANK\n#2"} bg="#5c0f1a" fg="#ffd23a" size={64} />
    {[-3.2, 3.2].map((x, i) => <React.Fragment key={x}><Box p={[x, 1.0, -4.1]} s={[4.2, 2.0, 1.2]} color={i ? "#6b1f2a" : "#173f72"} /><Box p={[x, 2.06, -4.1]} s={[4.5, 0.14, 1.5]} color="#e9d9a8" line={3} /><Box p={[x, 2.8, -3.5]} s={[4.2, 1.3, 0.05]} color="#bfe6ff" line={2} />
      <Clock p={[x + 1.8, 4.8, -7.45]} r={0.5} t={t} /><Plant p={[x - 2.4, 0, -6.4]} s={1.1} /><HangLamp p={[x, 8, -3]} color={i ? "#9b1c2e" : "#1f4e8c"} /></React.Fragment>)}
    <Box p={[-3.2, 0.03, -2.2]} s={[4.4, 0.04, 2.2]} color="#0f2d5c" line={1} /><Box p={[3.2, 0.03, -2.2]} s={[4.4, 0.04, 2.2]} color="#5c0f1a" line={1} />
    <Frame p={[-6.0, 4.6, -7.5]} s={[1.4, 1.0]} art={0} /><Frame p={[6.0, 4.6, -7.5]} s={[1.4, 1.0]} art={1} /><Cyl p={[-5.7, 0.6, -1.0]} rt={0.07} h={1.2} color="#2b3350" line={2} /><Cyl p={[5.7, 0.6, -1.0]} rt={0.07} h={1.2} color="#2b3350" line={2} />
    <Person p={[-3.2, 0, -5.0]} h={3.2} look={teller1} f={f} pose={{ mood: t > 23.55 && t < 24.4 ? "shock" : "smile", lookX: 1, armR: t > 23.7 && t < 24.4 ? [0.38, 0.62] : undefined, armRK: seg(t, 23.7, 23.85) * (1 - seg(t, 24.2, 24.4)) }} />
    <Person p={[3.2, 0, -5.0]} h={3.2} look={teller2} f={f + 9} pose={{ mood: t > 24.9 ? "shock" : "deadpan", lookX: -1, armL: t > 24.85 && t < 25.4 ? [-0.38, 0.62] : undefined, armLK: seg(t, 24.85, 25.0) }} />
    <Person p={[w.x, 0, w.z]} h={h} look={wheeler} f={f} pose={{ ...g, mood: t < 24.4 ? "angry" : "grin", armR: [0.3, 0.46], armRK: seg(t, 24.05, 24.3), armL: note > 0.01 ? [-0.32, 0.64] : undefined, armLK: note, lookX: -1 }} />
    {note > 0.01 ? <FaceGroup p={[w.x, 0, w.z]}><Sign p={[-0.32 * h, 0.64 * h + 0.35, 0.12]} s={[0.7, 0.5]} text={"GIVE ME\nTHE $$$"} bg="#fffdf0" size={42} /></FaceGroup> : null}
    {t < 24.3 ? <MoneyBag p={arc([-2.4, 2.4, -4.3], [-1.0, 1.7, -3.0], b1)} s={0.8} /> : <FaceGroup p={[w.x, 0, w.z]}><MoneyBag p={[0.3 * h, 0.46 * h - 0.3, 0.12]} s={0.8} /></FaceGroup>}
    {t > 24.9 ? <MoneyBag p={arc([2.3, 2.4, -4.3], [1.0, 1.7, -3.0], b2)} s={0.8} /> : null}
  </>);
};


/* =================== S7 25.35 – 28.45  "That night, his grinning face plays on the evening news." =================== */
const K7: Key[] = [
  { t: 25.3, pos: [-5.5, 3.4, 8.6], look: [-1.5, 2.4, -3.5], fov: 60 },
  { t: 26.7, pos: [-0.5, 3.3, 6.6], look: [1.6, 2.8, -5.0], fov: 56 },
  { t: 28.5, pos: [1.7, 3.1, 2.6], look: [2.6, 2.6, -5.6], fov: 46 },
];
const S7 = ({ t, f }: Ctx) => {
  const h = 3.4, news = t > 26.98, fl = 0.85 + 0.15 * Math.sin(f * 1.7), wave = seg(t, 27.45, 27.7) * (1 - seg(t, 28.2, 28.4));
  return (<>
    <Cam t={t} keys={K7} /><Lights warm="#8fa8ff" />
    <Floor kind="carpet" a="#1d2552" b="#161d44" unit={2.2} w={30} d={26} />
    <WallDoor z={-8} W={26} kind="wood" a="#2a3366" b="#252d5e" unit={1.6} base="#10142e" /><SideWall x={-9} kind="wood" a="#2a3366" b="#252d5e" /><SideWall x={9} kind="wood" a="#2a3366" b="#252d5e" />
    <Stars p={[-5.2, 5.0, -7.85]} s={[3.4, 3.6]} t={t} /><Box p={[-5.2, 5.0, -7.9]} s={[3.7, 3.9, 0.1]} color="#e8c06a" line={4} /><Ball p={[-4.4, 6.0, -7.7]} r={0.5} color="#f7f1c8" />
    <Box p={[3.2, 0.6, -6.2]} s={[4.0, 1.2, 1.6]} color="#6b4a2b" /><Box p={[3.2, 2.5, -6.3]} s={[3.8, 2.8, 1.8]} color="#1b1f33" line={5} />
    <CanvasPlane p={[3.2, 2.5, -5.38]} s={[3.2, 2.3]} px={[480, 345]} draw={(c, W, H) => {
      if (!news) { for (let y = 0; y < H; y += 6) for (let x = 0; x < W; x += 6) { c.fillStyle = `rgba(${(x * 7 + y * 13 + f * 37) % 160 + 60},${(x * 11 + y * 3 + f * 17) % 160 + 60},${(x * 5 + y * 17 + f * 29) % 160 + 60},1)`; c.fillRect(x, y, 6, 6); } return; }
      c.fillStyle = "#14325e"; c.fillRect(0, 0, W, H); c.fillStyle = "#c0121f"; c.fillRect(0, 0, W, 54); c.fillStyle = "#fff"; c.font = "900 40px Inter, Arial"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText("EVENING NEWS", 16, 28);
      puppetTo(c, anchor, { t: f, mood: "deadpan", arms: "down" }, 14, 70, 150, 225);
      c.fillStyle = "#6b7280"; c.fillRect(190, 70, 276, 200); puppetTo(c, wheeler, { t: f, mood: "grin", arms: "down", juice: 0.6 }, 250, 78, 150, 225);
      c.fillStyle = "rgba(0,0,0,.18)"; for (let y = 70; y < 270; y += 5) c.fillRect(190, y, 276, 2); c.fillStyle = "#ff2b3b"; c.beginPath(); c.arc(208, 90, 8, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = "800 22px Inter, Arial"; c.fillText("LIVE", 222, 91);
      c.fillStyle = "#ffd23a"; c.fillRect(0, 290, W, 55); c.fillStyle = "#111"; c.font = "900 28px Inter, Arial"; c.fillText("BANK ROBBER CAUGHT ON CAMERA", 12 - ((f * 3) % 40), 318);
    }} />
    <Glow p={[3.2, 2.5, -4.6]} r={4.2} color="rgba(120,200,255,1)" o={news ? 0.35 * fl : 0.2} />
    <Couch p={[-1.0, 0, -5.0]} color="#7a3b5a" w={4.2} /><Rug p={[0.5, 0, -1.5]} s={[6.5, 3.6]} a="#2d3a7a" b="#ffd23a" />
    <Box p={[-0.2, 0.55, -2.7]} s={[2.2, 1.1, 1.2]} color="#8a5a32" /><Box p={[-0.2, 1.15, -2.7]} s={[0.9, 0.1, 0.9]} color="#e5483f" line={2} />
    <Shelf p={[7.4, 0, -7.2]} w={2.6} rows={4} seed={7} wood="#10142e" /><Plant p={[-8, 0, -4]} s={1.3} /><Lamp p={[-3.6, 0, -6.6]} h={3.2} color="#ffd36a" /><Glow p={[-3.6, 3.7, -6.3]} r={2.0} color="rgba(255,210,120,1)" o={0.3} />
    <Frame p={[0.5, 5.6, -7.85]} s={[1.6, 1.2]} art={2} /><Clock p={[7.4, 6.4, -7.85]} r={0.5} t={t} /><HangLamp p={[1.5, 8, -3]} color="#3a4a99" o={0.5} /><Dust t={t} n={10} area={[6, 6, 3]} color="rgba(190,210,255,.8)" />
    <MoneyBag p={[-1.5, 0, -0.5]} s={0.9} /><MoneyBag p={[-3.7, 0, -0.3]} s={0.8} rot={[0, 0.6, 0]} />
    <Person p={[-2.6, 0, -1.6]} h={h} look={wheeler} f={f} pose={{ mood: "grin", lookX: 1, arms: "chest", armK: 0.7, armR: wave > 0.01 ? [0.22, 0.95 + Math.sin(t * 14) * 0.03] : undefined, armRK: wave, squash: 0.02 * Math.sin(f * 0.2) }} />
  </>);
};

/* =================== S8a 28.45 – 30.75  "Within an hour, police are at his door." =================== */
const K8: Key[] = [
  { t: 28.4, pos: [-5.0, 2.6, 9.6], look: [-1.0, 2.4, -4.5], fov: 60 },
  { t: 29.6, pos: [-1.6, 2.7, 8.4], look: [0.0, 2.5, -5.0], fov: 56 },
  { t: 30.8, pos: [0.0, 2.6, 6.8], look: [0.0, 2.7, -5.5], fov: 52 },
];
const WA: Way = [[28.5, -7.0, -3.4], [29.7, -1.0, -3.4], [29.95, -1.0, -4.5]], WB: Way = [[28.6, -9.0, -2.6], [29.95, 1.1, -3.0], [30.15, 1.1, -4.4]];
const S8a = ({ t, f }: Ctx) => {
  const a = wp(t, WA), b = wp(t, WB), knock = seg(t, 30.0, 30.1) * (1 - seg(t, 30.7, 30.8)), kx = 0.26 + 0.05 * Math.abs(Math.sin(t * 15)), sir = Math.sin(t * 9) > 0;
  return (<>
    <Cam t={t} keys={K8} /><Lights warm="#9fb4ff" />
    <Stars p={[0, 14, -40]} s={[160, 60]} t={t} n={260} />
    <Floor kind="tile" a="#2a3050" b="#222845" unit={2.2} w={44} d={30} /><Box p={[0, 0.03, -1.6]} s={[44, 0.06, 2.6]} color="#1f6b3a" line={1} />
    <WallDoor z={-6} W={14} kind="plank" a="#d9c9b0" b="#c9b79a" door={{ x: 0, w: 2.2, h: 4.0 }} base="#6b4a2b" unit={1.8} />
    <Box p={[0, 0.15, -6.0]} s={[2.8, 0.3, 0.4]} color="#8a8070" line={2} /><Box p={[0, 4.5, -6.0]} s={[14.4, 0.6, 0.8]} color="#7a4a2a" line={3} /><Box p={[0, 7.8, -6.3]} s={[15, 2.6, 1.2]} color="#7a4a2a" rot={[0, 0, 0]} line={3} />
    <Box p={[0, 3, -9]} s={[14, 7, 0.3]} color="#3a2412" /><Glow p={[0, 2.4, -7.0]} r={2.4} color="rgba(255,200,120,1)" o={0.35} />
    {[-4.3, 4.3].map((x) => <React.Fragment key={x}><Box p={[x, 2.9, -5.95]} s={[2.2, 2.1, 0.12]} color="#ffd98a" line={3} /><Box p={[x, 2.9, -5.88]} s={[0.1, 2.1, 0.08]} color={INK} line={1} /><Box p={[x, 2.9, -5.88]} s={[2.2, 0.1, 0.08]} color={INK} line={1} /></React.Fragment>)}
    <Box p={[0, 0.2, -4.0]} s={[3.2, 0.2, 0.9]} color="#a09580" line={2} /><Cyl p={[1.7, 2.3, -5.4]} rt={0.1} h={4.6} color="#efe6d2" /><Cyl p={[-1.7, 2.3, -5.4]} rt={0.1} h={4.6} color="#efe6d2" />
    <Ball p={[1.45, 4.3, -5.6]} r={0.22} color="#fff1b0" /><Glow p={[1.45, 4.3, -5.4]} r={1.5} color="rgba(255,230,160,1)" o={0.6} />
    {[-6.4, -4.8, -3.2, 3.2, 4.8, 6.4].map((x, i) => <Ball key={x} p={[x, 0.55, -5.1]} r={0.6} color="#1f7a44" s={[1, 0.9, 1]} />)}
    <Cyl p={[-9.5, 2.5, -4]} rt={0.35} h={5} color="#5a3a1e" /><Ball p={[-9.5, 6, -4]} r={2.0} color="#1c6b3c" /><Cyl p={[5.8, 1.0, -2.2]} rt={0.05} h={2} color="#9aa0b8" line={2} /><Box p={[5.8, 2.1, -2.2]} s={[0.6, 0.4, 0.4]} color="#3a6fd8" line={2} />
    {/* police car with light bar */}
    <Taxi p={[7.5, 0, 0.4]} rotY={Math.PI} color="#f2f2f2" /><Box p={[7.7, 0.85, 1.36]} s={[4.0, 0.3, 0.05]} color="#1f3c88" line={1} /><Box p={[7.5, 2.1, 0.4]} s={[1.3, 0.22, 0.5]} color="#111" line={2} />
    <Ball p={[7.0, 2.28, 0.4]} r={0.2} color={sir ? "#ff2b3b" : "#7a1a1a"} ink={0.02} /><Ball p={[8.0, 2.28, 0.4]} r={0.2} color={sir ? "#1a3a7a" : "#2b7bff"} ink={0.02} />
    <Glow p={[7.0, 2.4, 0.8]} r={6} color="rgba(255,40,60,1)" o={sir ? 0.5 : 0.08} /><Glow p={[8.0, 2.4, 0.8]} r={6} color="rgba(40,120,255,1)" o={sir ? 0.08 : 0.5} />
    <Door p={[0, 0.3, -5.95]} color="#9a5a2a" w={2.2} h={3.7} open={0} />
    <Person p={[b.x, 0, b.z]} h={3.3} look={cop2} f={f + 7} pose={{ ...gait(b), mood: "deadpan" }} />
    <Person p={[a.x, 0, a.z]} h={3.4} look={cop} f={f} pose={{ ...gait(a), mood: "deadpan", armR: knock > 0.01 ? [kx, 0.56] : undefined, armRK: knock }} />
  </>);
};

/* =================== S8b 30.75 – 35.85  "Wheeler stares at the footage in total disbelief. 'But I wore the juice,' he says." =================== */
const K8b: Key[] = [
  { t: 30.7, pos: [-2.6, 2.9, 4.8], look: [-3.0, 2.7, -5.6], fov: 44 },
  { t: 32.0, pos: [-1.6, 3.4, 8.2], look: [-0.6, 2.8, -3.5], fov: 56 },
  { t: 33.4, pos: [0.2, 3.3, 6.6], look: [0.4, 3.0, -3.0], fov: 52 },
  { t: 35.95, pos: [0.4, 3.4, 5.1], look: [0.4, 3.1, -3.0], fov: 45 },
];
const S8b = ({ t, f }: Ctx) => {
  const h = 3.4, shock = seg(t, 31.9, 32.05), head = seg(t, 32.8, 33.0) * (1 - seg(t, 33.55, 33.7)), rant = seg(t, 33.7, 33.85), shrug = seg(t, 34.5, 34.7);
  const mood = t < 31.9 ? "worry" : t < 33.7 ? "shock" : "angry";
  const armR: [number, number] | undefined = rant > 0.01 ? [0.1 + 0.02 * Math.sin(t * 10), 0.56] : undefined;
  return (<>
    <Cam t={t} keys={K8b} fovKick={[32.0, 33.7]} /><Lights warm="#ffe0b0" />
    <Floor kind="carpet" a="#7a3b2e" b="#6b3226" unit={2.2} w={30} d={26} />
    <WallDoor z={-8} W={26} kind="wood" a="#c98a4f" b="#b97a41" unit={1.6} base="#5a2e18" door={{ x: 6.6, w: 2.2, h: 4.0 }} /><SideWall x={-9} kind="wood" a="#c98a4f" b="#b97a41" /><SideWall x={9} kind="wood" a="#c98a4f" b="#b97a41" />
    <Box p={[6.6, 3, -10]} s={[4, 7, 0.3]} color="#2a1a10" /><Glow p={[6.6, 2.2, -8.6]} r={2.2} color="rgba(255,236,190,1)" o={0.45} />
    <Door p={[6.6, 0, -7.95]} color="#8a5a32" w={2.2} h={4.0} open={-1} />
    <Box p={[-3.0, 0.6, -6.4]} s={[4.0, 1.2, 1.6]} color="#4a3220" /><Box p={[-3.0, 1.35, -6.0]} s={[1.6, 0.22, 1.0]} color="#2b3350" line={2} /><Box p={[-3.0, 2.8, -6.5]} s={[3.8, 2.8, 1.8]} color="#1b1f33" line={5} />
    <CanvasPlane p={[-3.0, 2.8, -5.58]} s={[3.2, 2.3]} px={[480, 345]} draw={(c, W, H) => {
      c.fillStyle = "#6e7a72"; c.fillRect(0, 0, W, H); c.fillStyle = "#8d998f"; c.fillRect(0, H * 0.65, W, H * 0.35); c.fillStyle = "#59645d"; c.fillRect(W * 0.62, H * 0.2, W * 0.3, H * 0.4);
      puppetTo(c, wheeler, { t: f, mood: "grin", arms: "down", lookY: 1, juice: 0.5 }, W / 2 - 85, 40, 170, 255);
      c.fillStyle = "rgba(0,0,0,.14)"; for (let y = 0; y < H; y += 5) c.fillRect(0, y, W, 2); c.fillStyle = "rgba(190,255,200,.07)"; c.fillRect(0, 0, W, H);
      c.fillStyle = "#e8ffe8"; c.font = "800 26px Inter, Arial"; c.textAlign = "left"; c.fillText("CAM 2   FRI 3:42 PM", 14, 32); if (Math.floor(f / 10) % 2) { c.fillStyle = "#ff2b3b"; c.beginPath(); c.arc(W - 36, 28, 9, 0, 7); c.fill(); }
    }} />
    <Glow p={[-3.0, 2.8, -4.8]} r={3.8} color="rgba(190,255,210,1)" o={0.2} />
    <Couch p={[3.2, 0, -5.6]} color="#2f6f8a" w={4} /><MoneyBag p={[2.4, 1.0, -5.4]} s={0.8} /><MoneyBag p={[4.0, 1.0, -5.5]} s={0.8} rot={[0, 0.5, 0]} />
    <Shelf p={[-7.6, 0, -7.2]} w={2.6} rows={4} seed={9} wood="#5a2e18" /><Plant p={[-8, 0, -1]} s={1.3} /><Lamp p={[0.6, 0, -7.0]} h={3.4} color="#ffd36a" /><Glow p={[0.6, 3.9, -6.7]} r={2} color="rgba(255,210,120,1)" o={0.4} />
    <Frame p={[-0.8, 5.6, -7.85]} s={[1.6, 1.2]} art={0} /><Clock p={[2.8, 6.2, -7.85]} r={0.5} t={t} /><Rug p={[0.5, 0, -1.2]} s={[6.5, 3.6]} a="#a0522d" b="#ffd23a" /><HangLamp p={[0.5, 8, -3]} color="#c9742a" />
    <Person p={[3.8, 0, -3.2]} h={3.4} look={cop} f={f} pose={{ mood: "deadpan", arms: shrug > 0.01 ? "shrug" : "chest", armK: shrug > 0.01 ? shrug : 0.8, lookX: -1, flip: true }} />
    <Person p={[5.6, 0, -2.8]} h={3.3} look={cop2} f={f + 11} pose={{ mood: t > 34.0 ? "worry" : "deadpan", arms: "chest", armK: 0.8, lookX: -1, flip: true }} />
    <Person p={[-0.4, 0, -2.2]} h={h} look={wheeler} f={f} pose={{ mood, juice: 0.9, sweat: seg(t, 31.9, 32.1) * 0.8, armR, armRK: rant, arms: head > 0.01 ? "head" : undefined, armK: head, lookX: t < 33.7 ? -1 : 1, nerv: shock * 0.7, squash: t > 32.0 && t < 32.3 ? 0.1 * Math.sin((t - 32.0) * 10) : 0, tilt: rant > 0.01 ? -0.04 : 0, hunch: t > 31.9 && t < 33.7 ? 0.4 : 0 }} />
  </>);
};

/* =================== S9 35.85 – 40.2  "A Cornell psychologist named David Dunning reads the story and can't let it go." =================== */
const K9: Key[] = [
  { t: 35.8, pos: [5.0, 3.5, 10.0], look: [0.5, 3.0, -3], fov: 58 },
  { t: 38.2, pos: [-0.5, 3.6, 8.4], look: [0.0, 3.2, -3], fov: 54 },
  { t: 40.3, pos: [-1.2, 3.8, 6.8], look: [-0.5, 3.5, -3], fov: 50 },
];
const W9: Way = [[35.85, 2.6, -2.6], [37.2, 0.4, -2.6], [38.3, 0.4, -2.6], [39.1, -2.0, -2.6], [40.0, 1.2, -2.6]];
const S9 = ({ t, f }: Ctx) => {
  const h = 3.4, w = wp(t, W9), g = gait(w), plate = pop(t, 37.4, 0.3), read = t > 38.1 && t < 39.1;
  const q = (t0: number, x: number, y: number) => { const k = pop(t, t0, 0.25); return k > 0.01 ? <CanvasPlane key={t0} p={[w.x + x, y, w.z + 0.3]} s={[0.8 * k, 1.0 * k]} px={[96, 120]} face draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#ffd23a"; c.strokeStyle = INK; c.lineWidth = 8; c.font = "900 110px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.strokeText("?", W / 2, H / 2); c.fillText("?", W / 2, H / 2); }} /> : null; };
  return (<>
    <Cam t={t} keys={K9} /><Lights warm="#ffe0b8" />
    <Floor kind="plank" a="#6b3f22" b="#5d3519" unit={2.2} w={30} d={26} />
    <WallDoor z={-8} W={26} kind="plain" a="#8f2a2a" b="#8f2a2a" base="#3a1810" /><SideWall x={-9} kind="plain" a="#7d2424" b="#7d2424" /><SideWall x={9} kind="plain" a="#7d2424" b="#7d2424" />
    <Sign p={[0.8, 6.4, -7.85]} s={[3.8, 1.5]} text={"CORNELL\nUNIVERSITY"} bg="#b31b1b" fg="#fff" size={52} frame="#f2f2f2" />
    <WindowCity p={[-5.2, 5.0, -7.85]} s={[3.2, 3.6]} /><Frame p={[4.6, 4.6, -7.85]} s={[1.4, 1.8]} art={1} /><Frame p={[6.6, 4.6, -7.85]} s={[1.4, 1.8]} art={2} />
    <Shelf p={[-7.2, 0, -7.2]} w={2.6} rows={5} seed={2} wood="#3a1d0e" /><Shelf p={[7.4, 0, -7.2]} w={2.6} rows={5} seed={5} wood="#3a1d0e" />
    <Cyl p={[-3.6, 0.8, -6.0]} rt={0.4} rb={0.6} h={1.6} color="#3a1d0e" /><Globe p={[-3.6, 2.5, -6.0]} r={0.9} rotY={t * 0.3} />
    <Desk p={[2.4, 0, -6.0]} w={4.0} top="#d9b27a" leg="#7a4a2a" /><Lamp p={[3.8, 1.1, -6.4]} h={1.6} color="#ffd36a" /><Mug p={[1.2, 1.28, -5.7]} s={1.2} />
    {plate > 0.01 ? <group position={[2.4, 1.3, -5.2]} scale={plate}><Sign p={[0, 0, 0]} s={[1.9, 0.5]} text="DAVID DUNNING" bg="#ffc23a" fg="#2a1646" size={34} rot={[-0.4, 0, 0]} /></group> : null}
    <Chair p={[2.4, 0, -7.0]} rotY={Math.PI} color="#3a1d0e" /><Plant p={[8.2, 0, -2]} s={1.3} /><Clock p={[-1.4, 6.6, -7.85]} r={0.5} t={t} /><Rug p={[0.5, 0, -1.2]} s={[6.8, 3.6]} a="#b31b1b" b="#ffd23a" /><HangLamp p={[0, 8, -3]} color="#b31b1b" />
    <Box p={[-5.0, 0.35, -2.5]} s={[1.2, 0.7, 0.9]} color="#e8d9b8" line={2} /><Box p={[-5.0, 0.8, -2.5]} s={[1.0, 0.2, 0.8]} color="#c9742a" line={2} /><Shaft p={[-4, 5.5, -5]} s={[2.8, 10]} rot={[0, 0, 0.4]} o={0.18} /><Dust t={t} n={12} area={[6, 6, 3]} />
    <Person p={[w.x, 0, w.z]} h={h} look={dunning} f={f} pose={{ ...g, mood: t < 38.1 ? "smile" : t < 39.1 ? "deadpan" : "worry", armR: [0.27, 0.46], armRK: 1, armL: [0.1, 0.44], armLK: 1, lookX: read ? Math.sin(t * 5) : 0, sweat: t > 39.2 ? 0.6 : 0, hunch: t > 39.1 ? 0.3 : 0 }} />
    <FaceGroup p={[w.x, 0, w.z]}><CanvasPlane p={[0.19 * h, 0.4 * h, 0.2]} s={[0.85, 1.0]} px={[200, 240]} frame={INK} draw={(c, W, H) => { c.fillStyle = "#f7f1dc"; c.fillRect(0, 0, W, H); c.fillStyle = "#111"; c.font = "900 36px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "900 34px Inter, Arial"; c.fillText("LEMON", W / 2, 34); c.fillText("JUICE", W / 2, 72); c.fillText("ROBBER", W / 2, 110); c.fillStyle = "#9a9a8a"; for (let i = 0; i < 5; i++) c.fillRect(24, 140 + i * 18, W - 48, 7); }} /></FaceGroup>
    {q(39.2, -0.9, 4.7)}{q(39.5, 0.2, 5.3)}{q(39.8, 1.2, 4.6)}
  </>);
};

/* =================== S10 40.2 – 44.0  "How can a man be so wrong and so certain at the same time?" =================== */
const K10: Key[] = [
  { t: 40.1, pos: [-1.5, 3.7, 12.8], look: [0, 3.8, -4], fov: 56 },
  { t: 42.0, pos: [0, 4.0, 8.6], look: [0.6, 4.2, -5], fov: 50 },
  { t: 44.2, pos: [0.8, 4.3, 6.8], look: [1.2, 4.4, -6], fov: 45 },
];
const S10 = ({ t, f }: Ctx) => {
  const h = 3.4, kW = pop(t, 41.52, 0.3), kC = pop(t, 42.42, 0.3), kA = seg(t, 43.05, 43.5, Easing.out(Easing.cubic)), point = seg(t, 41.3, 41.5);
  return (<>
    <Cam t={t} keys={K10} fovKick={[41.52, 42.42]} /><Lights warm="#f2ffe0" />
    <Floor kind="tile" a="#cdd8c4" b="#b9c7ad" unit={2.0} w={30} d={26} />
    <WallDoor z={-8} W={26} kind="plain" a="#d7e3cf" b="#d7e3cf" base="#5a7a52" /><SideWall x={-9} kind="plain" a="#cfdcc6" b="#cfdcc6" /><SideWall x={9} kind="plain" a="#cfdcc6" b="#cfdcc6" />
    <Box p={[0, 4.6, -7.75]} s={[9.4, 5.4, 0.3]} color="#7a4a2a" line={4} />
    <CanvasPlane p={[0, 4.6, -7.55]} s={[8.8, 4.8]} px={[880, 480]} draw={(c, W, H) => {
      c.fillStyle = "#1f4a3a"; c.fillRect(0, 0, W, H); c.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < 40; i++) c.fillRect((i * 97) % W, (i * 53) % H, 160, 20);
      c.fillStyle = "#f9f7ef"; c.save(); c.translate(150, 250); c.rotate(-0.05); c.fillRect(-90, -130, 180, 250); c.fillStyle = "#bfe6ff"; c.fillRect(-78, -118, 156, 190);
      puppetTo(c, wheeler, { t: f, mood: "grin", arms: "down", juice: 0.7 }, -60, -112, 120, 180); c.fillStyle = "#e5483f"; c.fillRect(-14, -140, 28, 22); c.restore();
      c.font = "900 110px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
      if (kW > 0.01) { c.save(); c.translate(600, 130); c.scale(kW, kW); c.rotate(-0.05); c.fillStyle = "#ff6b6b"; c.fillText("WRONG", 0, 0); c.restore(); }
      if (kC > 0.01) { c.save(); c.translate(600, 290); c.scale(kC, kC); c.rotate(0.04); c.fillStyle = "#ffe066"; c.fillText("CERTAIN", 0, 0); c.restore(); }
      if (kA > 0.01) { c.strokeStyle = "#fff"; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.moveTo(600, 170); c.lineTo(600, 170 + 80 * kA); c.moveTo(560, 210 + 0); c.lineTo(560, 210); c.stroke(); c.beginPath(); c.arc(600, 210, 190 * kA, 0, Math.PI * 2 * kA); c.stroke(); c.font = "900 48px Inter, Arial"; c.fillStyle = "#fff"; if (kA > 0.9) c.fillText("AT ONCE", 600, 420); }
    }} />
    <Box p={[0, 1.75, -7.5]} s={[9.4, 0.18, 0.5]} color="#7a4a2a" line={3} /><Box p={[-2.6, 1.88, -7.2]} s={[0.5, 0.1, 0.18]} color="#fff" line={1} />
    <Clock p={[-7.2, 6.6, -7.85]} r={0.55} t={t} /><WindowCity p={[7.6, 5.4, -7.85]} s={[2.4, 3.0]} /><Plant p={[-8, 0, -6]} s={1.3} /><Bin p={[8, 0, -5]} color="#3a6fd8" /><Globe p={[8, 2.2, -3]} r={0.8} rotY={t * 0.3} tilt={0.3} />
    {[[-3.6, 1.0], [0, 1.2], [3.6, 1.0]].map(([x, z], i) => <React.Fragment key={i}><Desk p={[x, 0, z]} w={2.8} top="#d9b27a" leg="#8a5a32" /><Chair p={[x, 0, z + 1.1]} rotY={Math.PI} color="#3a6fd8" /></React.Fragment>)}
    <Shaft p={[6, 6, -5]} s={[2.6, 10]} rot={[0, 0, 0.4]} o={0.14} /><Dust t={t} n={10} area={[6, 6, 3]} />
    <Person p={[-3.0, 0, -1.2]} h={3.6} look={dunning} f={f} pose={{ mood: t < 42.4 ? "worry" : "deadpan", arms: point > 0.01 ? "point" : "chest", armK: point > 0.01 ? point : 0.6, lookX: 1, nerv: 0.1 }} />
  </>);
};

/* =================== S11 44.0 – 50.1  "...the Dunning-Kruger effect: the less skill you have, the less able you are to see that it's missing." =================== */
const K11: Key[] = [
  { t: 43.9, pos: [0, 4.1, 12.6], look: [0, 4.4, -4], fov: 58 },
  { t: 46.0, pos: [0.4, 3.7, 9.6], look: [0, 3.5, -3.2], fov: 54 },
  { t: 48.2, pos: [0, 3.5, 8.2], look: [0, 3.1, -3.2], fov: 50 },
  { t: 50.2, pos: [1.0, 3.3, 6.4], look: [1.5, 2.8, -3.0], fov: 44 },
];
const Gauge: React.FC<{ x: number; lvl: number; label: string; color: string }> = ({ x, lvl, label, color }) => (
  <group position={[x, 0, -3.0]}><Box p={[0, 2.0, 0]} s={[0.8, 4.0, 0.5]} color="#e8eef8" /><Box p={[0, 0.12 + (lvl * 3.7) / 2, 0.28]} s={[0.56, Math.max(0.02, lvl * 3.7), 0.12]} color={color} line={2} />
    {[0.25, 0.5, 0.75].map((k) => <Box key={k} p={[0.46, k * 3.8 + 0.1, 0.2]} s={[0.22, 0.05, 0.05]} color={INK} line={1} />)}<Ball p={[0, 4.2, 0]} r={0.36} color="#e8eef8" /><Sign p={[0, 4.95, 0.2]} s={[2.2, 0.55]} text={label} bg="#0f1f45" fg="#ffd23a" size={40} /></group>
);
const S11 = ({ t, f }: Ctx) => {
  const h = 3.4, prog = seg(t, 44.8, 48.4, Easing.linear), title = pop(t, 45.0, 0.35), conf = seg(t, 44.2, 46.3), skill = lerp(0.34, 0.09, seg(t, 46.44, 47.3)), cover = seg(t, 47.66, 47.85) * (1 - seg(t, 49.3, 49.45)), qk = pop(t, 49.55, 0.3);
  const pts: [number, number][] = [[0, 0.1], [0.08, 0.62], [0.15, 0.92], [0.22, 0.6], [0.32, 0.22], [0.4, 0.14], [0.55, 0.3], [0.75, 0.56], [0.95, 0.78]];
  return (<>
    <Cam t={t} keys={K11} /><Lights warm="#cfe0ff" />
    <Floor kind="tile" a="#17284f" b="#1b3160" unit={2.0} w={30} d={26} />
    <WallDoor z={-8} W={26} kind="plain" a="#14234a" b="#14234a" base="#0a1230" /><SideWall x={-9} kind="plain" a="#101c3d" b="#101c3d" /><SideWall x={9} kind="plain" a="#101c3d" b="#101c3d" />
    <Box p={[0, 5.2, -7.3]} s={[9.4, 5.8, 0.3]} color="#2b3350" line={4} />
    <CanvasPlane p={[0, 5.2, -7.1]} s={[9.0, 5.4]} px={[900, 540]} draw={(c, W, H) => {
      c.fillStyle = "#0b1736"; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(120,160,255,.2)"; c.lineWidth = 2; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(80, H * i / 8); c.lineTo(W - 20, H * i / 8); c.stroke(); }
      c.strokeStyle = "#9fb4ff"; c.lineWidth = 6; c.beginPath(); c.moveTo(80, 20); c.lineTo(80, H - 70); c.lineTo(W - 20, H - 70); c.stroke();
      c.fillStyle = "#9fb4ff"; c.font = "800 34px Inter, Arial"; c.textAlign = "center"; c.fillText("SKILL  →", W / 2, H - 22); c.save(); c.translate(36, H / 2 - 20); c.rotate(-Math.PI / 2); c.fillText("CONFIDENCE  →", 0, 0); c.restore();
      const X = (x: number) => 80 + x * (W - 110), Y = (y: number) => H - 70 - y * (H - 120); const n = prog * (pts.length - 1); c.strokeStyle = "#ffd23a"; c.lineWidth = 12; c.lineJoin = "round"; c.lineCap = "round"; c.beginPath();
      let lx = X(pts[0][0]), ly = Y(pts[0][1]); c.moveTo(lx, ly); for (let i = 1; i <= Math.floor(n); i++) { lx = X(pts[i][0]); ly = Y(pts[i][1]); c.lineTo(lx, ly); } const i0 = Math.floor(n); if (i0 < pts.length - 1) { const r = n - i0; lx = lerp(X(pts[i0][0]), X(pts[i0 + 1][0]), r); ly = lerp(Y(pts[i0][1]), Y(pts[i0 + 1][1]), r); c.lineTo(lx, ly); } c.stroke();
      c.fillStyle = "#ffd23a"; c.beginPath(); c.arc(lx, ly, 15, 0, 7); c.fill();
    }} />
    {title > 0.01 ? <group position={[0, 8.9, -6.8]} scale={title}><Sign p={[0, 0, 0]} s={[8.2, 1.7]} text={"DUNNING-KRUGER\nEFFECT"} bg="#ffd23a" fg="#14234a" size={72} frame="#fff" /></group> : null}
    <Gauge x={-2.7} lvl={conf * 0.95} label="CONFIDENCE" color="#ff5a3c" /><Gauge x={2.7} lvl={skill} label="SKILL" color="#35d36a" />
    {qk > 0.01 ? <group position={[2.7, 6.4, -2.8]} scale={qk}><Sign p={[0, 0, 0]} s={[1.0, 1.1]} text="?" bg="#ffd23a" fg="#e5233a" size={100} /></group> : null}
    <Glow p={[0, 6, -5]} r={7} color="rgba(80,120,255,1)" o={0.18} /><Dust t={t} n={14} area={[6, 6, 3]} color="rgba(200,220,255,.9)" />
    <Plant p={[-8, 0, -5]} s={1.3} /><Plant p={[8, 0, -5]} s={1.3} /><Box p={[0, 0.06, -3.2]} s={[2.0, 0.12, 1.6]} color="#ffd23a" line={3} />
    <Person p={[0, 0.12, -3.2]} h={h} look={wheeler} f={f} pose={{ mood: "grin", arms: t < 47.66 ? "up" : undefined, armK: t < 47.66 ? seg(t, 44.3, 44.6) * (1 - seg(t, 47.4, 47.66)) : 0, blind: cover, lookX: t > 49.45 ? 1 : 0, squash: 0.02 * Math.sin(f * 0.25) }} />
  </>);
};

const CUTS = [0, 4.5, 9.3, 13.35, 18.0, 23.4, 25.35, 28.45, 30.75, 35.85, 40.2, 44.0, 50.2];
const TINT: [number, string][] = [[4.5, "rgba(255,200,120,.04)"], [9.3, "rgba(255,230,180,.04)"], [13.35, "rgba(255,230,60,.06)"], [18.0, "rgba(160,80,255,.07)"], [23.4, "rgba(0,220,200,.05)"], [25.35, "rgba(255,60,40,.05)"], [28.45, "rgba(20,40,160,.12)"], [30.75, "rgba(255,40,60,.07)"], [35.85, "rgba(255,150,60,.08)"], [40.2, "rgba(200,40,40,.06)"], [44.0, "rgba(60,200,120,.05)"], [99, "rgba(40,80,255,.08)"]];
export const Wheeler: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, tint = (TINT.find(([e]) => t < e) ?? TINT[TINT.length - 1])[1];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("mix.wav")} />
      <Scene first start={CUTS[0]} end={CUTS[1]} bg="#8fd0ff">{(c) => <S1 {...c} />}</Scene>
      <Scene start={CUTS[1]} end={CUTS[2]} bg="#e6d6b4">{(c) => <S2 {...c} />}</Scene>
      <Scene start={CUTS[2]} end={CUTS[3]} bg="#ffe27a" trans="zoom">{(c) => <S3 {...c} />}</Scene>
      <Scene start={CUTS[3]} end={CUTS[4]} bg="#2b1b4d" trans="whip">{(c) => <S4 {...c} />}</Scene>
      <Scene start={CUTS[4]} end={CUTS[5]} bg="#8fe0d4" trans="flash">{(c) => <S5 {...c} />}</Scene>
      <Scene start={CUTS[5]} end={CUTS[6]} bg="#d9c7a0">{(c) => <S6 {...c} />}</Scene>
      <Scene start={CUTS[6]} end={CUTS[7]} bg="#10142e" trans="zoom">{(c) => <S7 {...c} />}</Scene>
      <Scene start={CUTS[7]} end={CUTS[8]} bg="#0a1030" trans="whip">{(c) => <S8a {...c} />}</Scene>
      <Scene start={CUTS[8]} end={CUTS[9]} bg="#c98a4f" trans="flash">{(c) => <S8b {...c} />}</Scene>
      <Scene start={CUTS[9]} end={CUTS[10]} bg="#8f2a2a">{(c) => <S9 {...c} />}</Scene>
      <Scene start={CUTS[10]} end={CUTS[11]} bg="#d7e3cf" trans="zoom">{(c) => <S10 {...c} />}</Scene>
      <Scene start={CUTS[11]} end={CUTS[12]} bg="#0d1b3d" trans="whip">{(c) => <S11 {...c} />}</Scene>
      <Grade t={t} shaft={false} tint={tint} />
      <Captions />
    </AbsoluteFill>
  );
};
