// World War One — Episode 1 "How the world went to war". 16:9 1280x720 30fps.
// Mix of countryballs in 3D worlds, stick-figure people scenes, 3D maps and infographics.
// This file currently holds the shared WW1 kit (countryballs, 1914 flags, trench, car, 3D Europe map) + still previews (WW1Still s=1..6).
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Box, Cyl, CanvasPlane, ramp, INK } from "../style/toon";
import { Look, Pose } from "../style/puppet";
import { Person, Lights, V3 } from "../style/kit";
import { Glow } from "../style/props";
import { Cam, Extrude, Arrow3D, Building, StreetLamp } from "../style/extra";
import { Scene } from "../style/anim";
import { Sky, Barrel, Crate } from "../style/sea";
import { Clouds } from "../style/world";
import { Flora } from "../style/flora";
import { SteamTrain, Rails, River } from "../style/japan";
import { Env, Plain } from "./Stonehenge";

/* ---------------- 1914 flags (drawn into a W x H rect) ---------------- */
export type Nation = "de" | "fr" | "uk" | "ru" | "ah" | "rs" | "ot" | "it" | "be" | "jp" | "bg";
const vstripes = (c: CanvasRenderingContext2D, x: number, y: number, W: number, H: number, cols: string[]) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x + (i * W) / cols.length, y, W / cols.length + 1, H); });
const hstripes = (c: CanvasRenderingContext2D, x: number, y: number, W: number, H: number, cols: string[]) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x, y + (i * H) / cols.length, W, H / cols.length + 1); });
const crescent = (c: CanvasRenderingContext2D, cx: number, cy: number, r: number, bg: string) => {
  c.fillStyle = "#fff"; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill(); c.fillStyle = bg; c.beginPath(); c.arc(cx + r * 0.28, cy, r * 0.8, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.17 : r * 0.42; c.lineTo(cx + r * 0.95 + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.fill();
};
export const drawFlag = (c: CanvasRenderingContext2D, n: Nation, x: number, y: number, W: number, H: number) => {
  c.save(); c.beginPath(); c.rect(x, y, W, H); c.clip();
  if (n === "de") hstripes(c, x, y, W, H, ["#16161a", "#f4f4f4", "#e0262a"]);
  else if (n === "fr") vstripes(c, x, y, W, H, ["#1f3f9e", "#f4f4f4", "#e0262a"]);
  else if (n === "it") { vstripes(c, x, y, W, H, ["#1f9a4a", "#f4f4f4", "#e0262a"]); c.fillStyle = "#c8262a"; c.fillRect(x + W * 0.45, y + H * 0.38, W * 0.1, H * 0.24); }
  else if (n === "be") vstripes(c, x, y, W, H, ["#16161a", "#f6d21a", "#e0262a"]);
  else if (n === "ru") hstripes(c, x, y, W, H, ["#f4f4f4", "#1f4fae", "#e0262a"]);
  else if (n === "rs") hstripes(c, x, y, W, H, ["#d4262a", "#1f3f9e", "#f4f4f4"]);
  else if (n === "bg") hstripes(c, x, y, W, H, ["#f4f4f4", "#1f9a4a", "#d4262a"]);
  else if (n === "ah") { hstripes(c, x, y, W, H, ["#16161a", "#f6d21a"]); }
  else if (n === "ot") { c.fillStyle = "#d4262a"; c.fillRect(x, y, W, H); crescent(c, x + W * 0.42, y + H / 2, Math.min(W, H) * 0.24, "#d4262a"); }
  else if (n === "jp") { c.fillStyle = "#f4f4f4"; c.fillRect(x, y, W, H); c.fillStyle = "#d4262a"; c.beginPath(); c.arc(x + W / 2, y + H / 2, Math.min(W, H) * 0.28, 0, Math.PI * 2); c.fill(); }
  else if (n === "uk") {
    c.fillStyle = "#1f3478"; c.fillRect(x, y, W, H); const k = Math.min(W, H);
    c.strokeStyle = "#f4f4f4"; c.lineWidth = k * 0.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + W, y + H); c.moveTo(x + W, y); c.lineTo(x, y + H); c.stroke();
    c.strokeStyle = "#d4262a"; c.lineWidth = k * 0.07; c.stroke();
    c.fillStyle = "#f4f4f4"; c.fillRect(x + W / 2 - k * 0.17, y, k * 0.34, H); c.fillRect(x, y + H / 2 - k * 0.17, W, k * 0.34);
    c.fillStyle = "#d4262a"; c.fillRect(x + W / 2 - k * 0.1, y, k * 0.2, H); c.fillRect(x, y + H / 2 - k * 0.1, W, k * 0.2);
  }
  c.restore();
};

/* ---------------- countryball ---------------- */
export type BallMood = "happy" | "angry" | "worry" | "shock" | "smug" | "sad" | "scared" | "proud";
export type Hat = "pickel" | "kepi" | "tophat" | "papakha" | "plume" | "fez" | "sajkaca" | "bersa" | "cap" | "crown" | "none";
// SphereGeometry UVs: u=0 at -x, u=0.25 faces +z (front), u=0.5 at +x -> the flag is drawn across the front half and mirrored on the back.
const flagTex = (n: Nation) => {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256; const c = cv.getContext("2d")!;
  // the flag sits a bit lower than the equator band so stripes read like the classic countryball
  drawFlag(c, n, 0, 0, 256, 256); c.save(); c.translate(512, 0); c.scale(-1, 1); drawFlag(c, n, 0, 0, 256, 256); c.restore();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const TEX: Partial<Record<Nation, THREE.CanvasTexture>> = {};
const texOf = (n: Nation) => (TEX[n] ??= flagTex(n));
const drawEyes = (c: CanvasRenderingContext2D, W: number, H: number, mood: BallMood, lookX: number, lookY: number) => {
  c.clearRect(0, 0, W, H);
  const ex = [W * 0.3, W * 0.7], ey = H * 0.5, rx = W * 0.14, ryBase = H * 0.3;
  const half = mood === "angry" || mood === "smug" ? 0.55 : mood === "sad" ? 0.6 : 0;
  const ry = ryBase * (mood === "shock" || mood === "scared" ? 1.15 : mood === "happy" ? 0.95 : 1);
  ex.forEach((x, i) => {
    c.save(); c.translate(x, ey);
    if (mood === "happy" || mood === "proud") { // closed happy arcs
      if (mood === "happy") { c.strokeStyle = INK; c.lineWidth = W * 0.035; c.lineCap = "round"; c.beginPath(); c.arc(0, ry * 0.35, rx * 0.95, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.restore(); return; }
    }
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = "#fff"; c.fill(); c.lineWidth = W * 0.022; c.strokeStyle = INK; c.stroke();
    const pr = mood === "shock" || mood === "scared" ? rx * 0.28 : rx * 0.42;
    c.save(); c.clip(); c.fillStyle = INK; c.beginPath(); c.arc(lookX * rx * 0.45, lookY * -ry * 0.4 + (half ? ry * 0.25 : 0), pr, 0, Math.PI * 2); c.fill();
    if (half) { // eyelid: flat for angry/smug, tilted for sad
      const tilt = mood === "angry" ? (i ? 0.45 : -0.45) : mood === "sad" ? (i ? -0.4 : 0.4) : 0;
      c.save(); c.rotate(tilt); c.fillStyle = "rgba(0,0,0,0)"; c.globalCompositeOperation = "destination-out"; c.fillRect(-rx * 2, -ry * 2, rx * 4, ry * 2 * half + ry * (half - 0.5) * 0); c.restore();
    }
    c.restore();
    if (half) { const tilt = mood === "angry" ? (i ? 0.45 : -0.45) : mood === "sad" ? (i ? -0.4 : 0.4) : 0; c.save(); c.rotate(tilt); c.strokeStyle = INK; c.lineWidth = W * 0.03; c.beginPath(); c.moveTo(-rx * 1.15, -ry * (1 - 2 * half) - ry * 0.02); c.lineTo(rx * 1.15, -ry * (1 - 2 * half) - ry * 0.02); c.stroke(); c.restore(); }
    if (mood === "worry" || mood === "scared") { c.strokeStyle = INK; c.lineWidth = W * 0.028; c.lineCap = "round"; c.beginPath(); const s = i ? 1 : -1; c.moveTo(-s * rx * 0.9, -ry * 1.25); c.lineTo(s * rx * 0.7, -ry * 1.5); c.stroke(); }
    c.restore();
  });
};
// mouth drawn on a separate small plane under the eyes (optional)
const drawMouth = (c: CanvasRenderingContext2D, W: number, H: number, mood: BallMood) => {
  c.clearRect(0, 0, W, H); c.strokeStyle = INK; c.lineWidth = W * 0.06; c.lineCap = "round"; c.fillStyle = "#3a0d12";
  if (mood === "shock" || mood === "scared") { c.beginPath(); c.ellipse(W / 2, H / 2, W * 0.18, H * 0.34, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }
  else if (mood === "happy" || mood === "proud") { c.beginPath(); c.arc(W / 2, H * 0.2, W * 0.28, Math.PI * 0.15, Math.PI * 0.85); c.fill(); c.stroke(); }
  else if (mood === "smug") { c.beginPath(); c.moveTo(W * 0.3, H * 0.55); c.quadraticCurveTo(W * 0.55, H * 0.75, W * 0.75, H * 0.35); c.stroke(); }
  else if (mood === "angry") { c.beginPath(); c.moveTo(W * 0.3, H * 0.6); c.quadraticCurveTo(W * 0.5, H * 0.35, W * 0.7, H * 0.6); c.stroke(); }
  else if (mood === "sad" || mood === "worry") { c.beginPath(); c.moveTo(W * 0.35, H * 0.65); c.quadraticCurveTo(W * 0.5, H * 0.45, W * 0.65, H * 0.65); c.stroke(); }
};
const HatMesh: React.FC<{ hat: Hat; r: number }> = ({ hat, r }) => {
  const y = r * 0.78;
  switch (hat) {
    case "pickel": return <group position={[0, y, 0]}><Cyl p={[0, r * 0.12, 0]} rt={r * 0.55} rb={r * 0.72} h={r * 0.42} color="#1c1c22" line={2} /><Cyl p={[0, -r * 0.06, r * 0.18]} rt={r * 0.8} h={r * 0.05} color="#1c1c22" line={2} />
      <Cyl p={[0, r * 0.52, 0]} rt={0.01} rb={r * 0.1} h={r * 0.42} color="#e8c040" line={2} /><Cyl p={[0, r * 0.22, r * 0.62]} rt={r * 0.15} h={r * 0.04} color="#e8c040" line={1} rot={[Math.PI / 2 - 0.25, 0, 0]} /></group>;
    case "kepi": return <group position={[0, y, 0]} rotation={[-0.12, 0, 0.08]}><Cyl p={[0, r * 0.18, 0]} rt={r * 0.5} rb={r * 0.58} h={r * 0.5} color="#d4262a" line={2} /><Cyl p={[0, -r * 0.02, 0]} rt={r * 0.6} h={r * 0.14} color="#1f3478" line={2} />
      <Box p={[0, -r * 0.06, r * 0.62]} s={[r * 0.8, r * 0.05, r * 0.32]} color="#16161a" line={2} rot={[0.25, 0, 0]} /></group>;
    case "tophat": return <group position={[0, y, 0]} rotation={[0, 0, -0.08]}><Cyl p={[0, r * 0.45, 0]} rt={r * 0.48} rb={r * 0.44} h={r * 0.95} color="#16161a" line={2} /><Cyl p={[0, r * 0.05, 0]} rt={r * 0.82} h={r * 0.06} color="#16161a" line={2} /><Cyl p={[0, r * 0.16, 0]} rt={r * 0.455} h={r * 0.14} color="#c0262e" line={1} /></group>;
    case "papakha": return <group position={[0, y, 0]}><Cyl p={[0, r * 0.2, 0]} rt={r * 0.64} rb={r * 0.62} h={r * 0.5} color="#9a8a78" line={2} /><Cyl p={[0, r * 0.53, 0]} rt={r * 0.5} h={r * 0.04} color="#c0262e" line={1} /></group>;
    case "plume": return <group position={[0, y, 0]}><Cyl p={[0, r * 0.12, 0]} rt={r * 0.56} rb={r * 0.62} h={r * 0.36} color="#6a7468" line={2} /><Box p={[0, -r * 0.04, r * 0.6]} s={[r * 0.7, r * 0.05, r * 0.3]} color="#16161a" line={2} rot={[0.2, 0, 0]} />
      <Cyl p={[0, r * 0.31, 0]} rt={r * 0.15} h={r * 0.05} color="#e8c040" line={1} />
      {[-2, -1, 0, 1, 2].map((a) => <Cyl key={a} p={[a * r * 0.07, r * 0.5, -r * 0.18]} rt={r * 0.02} rb={r * 0.09} h={r * 0.5} color={a % 2 ? "#1f6a2a" : "#2f8a3a"} line={1} rot={[-0.7, 0, a * 0.28]} />)}</group>;
    case "fez": return <group position={[0, y, 0]} rotation={[0, 0, 0.1]}><Cyl p={[0, r * 0.25, 0]} rt={r * 0.36} rb={r * 0.5} h={r * 0.6} color="#c0262e" line={2} /><Cyl p={[r * 0.34, r * 0.25, 0]} rt={r * 0.03} h={r * 0.5} color="#16161a" line={1} rot={[0, 0, -0.3]} /></group>;
    case "sajkaca": return <group position={[0, y, 0]}><Box p={[0, r * 0.14, 0]} s={[r * 0.6, r * 0.34, r * 1.05]} color="#5e6a3a" line={2} /><Box p={[0, r * 0.32, 0]} s={[r * 0.2, r * 0.06, r * 0.9]} color="#4a5430" line={1} /></group>;
    case "bersa": return <group position={[0, y, 0]} rotation={[0, 0, 0.25]}><Cyl p={[0, r * 0.12, 0]} rt={r * 0.42} rb={r * 0.5} h={r * 0.3} color="#16161a" line={2} /><Cyl p={[0, 0, 0]} rt={r * 0.85} h={r * 0.05} color="#16161a" line={2} />
      {[0, 1, 2, 3, 4].map((i) => <Cyl key={i} p={[r * 0.6, r * 0.25 + i * r * 0.05, -r * 0.1 + i * 0.03]} rt={r * 0.02} rb={r * 0.14} h={r * 0.8} color={i % 2 ? "#1a5a2a" : "#2f7a3a"} line={1} rot={[0.2 * (i - 2), 0, -1.0 - i * 0.12]} />)}</group>;
    case "cap": return <group position={[0, y, 0]}><Cyl p={[0, r * 0.1, 0]} rt={r * 0.55} rb={r * 0.6} h={r * 0.28} color="#3a3a42" line={2} /><Box p={[0, -r * 0.02, r * 0.6]} s={[r * 0.7, r * 0.05, r * 0.3]} color="#16161a" line={2} /></group>;
    case "crown": return <group position={[0, y + r * 0.05, 0]}><Cyl p={[0, r * 0.12, 0]} rt={r * 0.5} rb={r * 0.45} h={r * 0.34} color="#e8c040" line={2} />{[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2; return <Cyl key={i} p={[Math.sin(a) * r * 0.45, r * 0.38, Math.cos(a) * r * 0.45]} rt={0.01} rb={r * 0.1} h={r * 0.22} color="#e8c040" line={1} />; })}</group>;
    default: return null;
  }
};
export const CountryBall: React.FC<{ n: Nation; p: V3; r?: number; mood?: BallMood; hat?: Hat; rotY?: number; tilt?: number; lookX?: number; lookY?: number; mouth?: boolean; sweat?: boolean; f?: number }> = ({ n, p, r = 1, mood = "happy", hat = "none", rotY = 0, tilt = 0, lookX = 0, lookY = 0, mouth = true, sweat, f = 0 }) => {
  const bob = Math.sin(f * 0.12 + p[0]) * 0.04 * r, sq = 1 + Math.sin(f * 0.12 + p[0]) * 0.025;
  return (
    <group position={[p[0], p[1] + r * 0.96 + bob, p[2]]} rotation={[0, rotY, tilt]} scale={[1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)]}>
      <mesh castShadow receiveShadow><sphereGeometry args={[r, 40, 28]} /><meshToonMaterial map={texOf(n)} gradientMap={ramp} /></mesh>
      <mesh><sphereGeometry args={[r * 1.045, 40, 28]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
      <CanvasPlane p={[0, r * 0.12, r * 0.985]} s={[r * 1.15, r * 0.62]} px={[360, 194]} draw={(c, W, H) => drawEyes(c, W, H, mood, lookX, lookY)} />
      {mouth ? <CanvasPlane p={[0, -r * 0.3, r * 0.955]} s={[r * 0.4, r * 0.22]} px={[120, 66]} draw={(c, W, H) => drawMouth(c, W, H, mood)} /> : null}
      {sweat ? <CanvasPlane p={[r * 0.62, r * 0.42, r * 0.8]} s={[r * 0.22, r * 0.32]} px={[60, 90]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#8fd0ff"; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(W / 2, 6); c.quadraticCurveTo(W - 6, H * 0.6, W / 2, H - 6); c.quadraticCurveTo(6, H * 0.6, W / 2, 6); c.fill(); c.stroke(); }} /> : null}
      <HatMesh hat={hat} r={r} />
    </group>
  );
};
export const BALL: Record<Nation, { hat: Hat }> = { de: { hat: "pickel" }, fr: { hat: "kepi" }, uk: { hat: "tophat" }, ru: { hat: "papakha" }, ah: { hat: "plume" }, rs: { hat: "sajkaca" }, ot: { hat: "fez" }, it: { hat: "bersa" }, be: { hat: "cap" }, jp: { hat: "none" }, bg: { hat: "none" } };

/* ---------------- flags on poles ---------------- */
export const NFlag: React.FC<{ p: V3; n: Nation; f?: number; h?: number; s?: number; rotY?: number }> = ({ p, n, f = 0, h = 5, s = 1.6, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Cyl p={[0, h / 2, 0]} rt={0.06} h={h} color="#d8d4c8" line={2} /><Cyl p={[0, h + 0.08, 0]} rt={0.12} h={0.16} color="#e8c040" line={1} />
    <CanvasPlane p={[s * 0.75 + 0.05, h - s * 0.33, 0]} s={[s * 1.5, s]} rot={[0, Math.sin(f * 0.1) * 0.08, 0]} px={[300, 200]} double frame={INK} draw={(c, W, H) => drawFlag(c, n, 0, 0, W, H)} />
  </group>
);
// hanging banner on a facade (static)
export const Banner: React.FC<{ p: V3; n: Nation; w?: number; h?: number; rotY?: number }> = ({ p, n, w = 1.2, h = 3, rotY = 0 }) => (
  <CanvasPlane p={p} rot={[0, rotY, 0]} s={[w, h]} px={[120, 300]} frame={INK} draw={(c, W, H) => { c.save(); c.translate(W, 0); c.rotate(Math.PI / 2); drawFlag(c, n, 0, 0, H, W); c.restore(); }} />
);

/* ---------------- cast helpers (every person unique) ---------------- */
export const SK = ["#efc9a4", "#e2b48c", "#d6a37a", "#c89068", "#f2d2b2", "#dcae86", "#b97f58"];
const HAIRS = ["short", "swept", "curly", "bob", "long", "bun", "spiky", "ponytail", "grey", "afro", "braids"] as const;
export const HCOL = ["#2a1a10", "#7a4a22", "#c88a3a", "#3b2415", "#a0522d", "#1a1010", "#d8b070", "#5a3a22"];
export const EYES = ["round", "big", "narrow", "lashes", "small", "sleepy", "wide"] as const;
export const IRIS = ["#3a7bd5", "#2fa37a", "#8a5a2a", "#5a5a6a", "#7a3ad5"];
const BEARD = ["mustache", "none", "full", "chin", "stubble", "goatee", "none"] as const;
export const civ = (i: number, coat: string[] = ["#3a3a4a", "#6a4a3a", "#2a3a5a", "#5a5a48", "#7a3a3a", "#4a5a6a", "#8a7a5a"]): Look => ({
  skin: SK[i % 7], body: coat[(i * 3) % coat.length], outfit: i % 3 === 0 ? "suit" : i % 3 === 1 ? "blazer" : "shirt", tie: ["#c0262e", "#1f3478", "#2a2a2a", "#e8c040"][i % 4], shirt: "#f2efe6",
  hair: HAIRS[(i * 5 + 2) % 11], hairColor: HCOL[(i * 3 + 1) % 8], eyes: EYES[(i * 2 + 1) % 7], iris: IRIS[i % 5], beard: i % 4 === 2 ? "none" : BEARD[(i * 3) % 7], beardColor: HCOL[(i * 3 + 1) % 8],
  headdress: (["tophat", "cap", "straw", undefined, "cap", "tophat", undefined, "straw"] as const)[i % 8], headColor: ["#1a1a22", "#5a4a3a", "#e8dcb0", "#2a2a3a"][i % 4], glasses: i % 6 === 4, shoe: "#2a1a10",
  acc: ([[], ["freckles"], [], ["scar"], [], ["earring"]] as Look["acc"][])[i % 6], accColor: "#e8c040" });
export const lady = (i: number): Look => ({ skin: SK[(i + 2) % 7], body: ["#f2efe6", "#c86a7a", "#6a8aba", "#e8c8a0", "#7a5a8a", "#a8c8a0"][i % 6], outfit: "shirt", hair: (["bun", "long", "ponytail", "braids", "bob", "curly"] as const)[i % 6], hairColor: HCOL[(i * 5 + 2) % 8],
  eyes: (["lashes", "big", "round", "lashes", "wide", "small"] as const)[i % 6], iris: IRIS[(i + 2) % 5], headdress: i % 2 ? "straw" : undefined, headColor: ["#f2efe6", "#e8c8d0", "#d8c8a0"][i % 3], shoe: "#3a2a1a", acc: ([["necklace"], ["earring"], ["flower"], ["freckles"], ["beads"], []] as Look["acc"][])[i % 6], accColor: ["#e8c040", "#c0262e", "#f2efe6"][i % 3] });
export const soldier = (i: number, army: "uk" | "de" | "fr"): Look => ({
  skin: SK[(i * 3) % 7], body: army === "uk" ? "#8a7a4a" : army === "de" ? "#7a7c6a" : "#3a4a8a", outfit: "shirt", hair: HAIRS[(i * 7) % 11], hairColor: HCOL[(i * 5) % 8], eyes: EYES[(i * 4 + 2) % 7], iris: IRIS[(i + 3) % 5],
  beard: (["mustache", "stubble", "none", "full", "chin", "none", "goatee"] as const)[i % 7], beardColor: HCOL[(i * 5) % 8], headdress: army === "fr" ? "kepi" : army === "de" ? "helmet" : "helmet", headColor: army === "uk" ? "#6a6a48" : army === "de" ? "#5a5c4e" : "#c0262e", shoe: "#3a2a1a",
  acc: ([[], ["scar"], ["freckles"], [], ["bone"], []] as NonNullable<Look["acc"]>[])[i % 6].filter((a) => a !== "bone"), bandage: i % 9 === 5 });

/* ---------------- trench pieces ---------------- */
export const MUD = "#5a4532", MUD2 = "#4a382a", MUD_TOP = "#6a553e";
export const Sandbags: React.FC<{ x0: number; x1: number; z: number; y: number; rows?: number; rotY?: number }> = ({ x0, x1, z, y, rows = 2 }) => (
  <>{Array.from({ length: rows }, (_, r) => Array.from({ length: Math.round((x1 - x0) / 0.95) }, (_, i) => {
    const x = x0 + i * 0.95 + (r % 2) * 0.45, tone = ["#a8946a", "#9a8660", "#b4a076", "#8e7a56"][(i + r * 3) % 4];
    return <Cyl key={r + "-" + i} p={[x, y + 0.2 + r * 0.38, z + (r % 2 ? 0.08 : -0.08)]} rt={0.2} h={0.9} color={tone} line={2} rot={[0, 0.06 * ((i % 3) - 1), Math.PI / 2]} />;
  }))}</>
);
export const Wire: React.FC<{ x0: number; x1: number; z: number; y: number }> = ({ x0, x1, z, y }) => {
  const posts = Math.round((x1 - x0) / 3);
  return <>{Array.from({ length: posts + 1 }, (_, i) => <Cyl key={i} p={[x0 + i * 3, y + 0.6, z + (i % 2 ? 0.3 : -0.3)]} rt={0.06} h={1.3} color="#4a3a2a" line={2} rot={[0.15 * (i % 2 ? 1 : -1), 0, 0.1]} />)}
    {Array.from({ length: posts * 6 }, (_, i) => { const x = x0 + i * 0.5; return <mesh key={"w" + i} position={[x, y + 0.55 + Math.sin(i * 1.7) * 0.25, z]} rotation={[Math.PI / 2, i * 0.6, 0]}><torusGeometry args={[0.35, 0.02, 4, 14]} /><meshBasicMaterial color="#2a2a2a" /></mesh>; })}</>;
};
export const DeadTree: React.FC<{ p: V3; s?: number; seed?: number }> = ({ p, s = 1, seed = 1 }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 1.8, 0]} rt={0.12} rb={0.3} h={3.6} color="#3a2e26" line={2} rot={[0, 0, 0.06 * (seed % 3 - 1)]} />
    {[0, 1, 2].map((i) => <Cyl key={i} p={[(i - 1) * 0.35, 2.4 + i * 0.5, 0]} rt={0.03} rb={0.09} h={1.2 - i * 0.2} color="#3a2e26" line={1} rot={[0, (seed + i) * 1.3, (i - 1 || 0.6) * 0.9]} />)}
  </group>
);
export const Crater: React.FC<{ p: V3; r?: number }> = ({ p, r = 2 }) => (
  <group position={p}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow><circleGeometry args={[r, 24]} /><meshLambertMaterial color="#2e241c" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}><circleGeometry args={[r * 0.55, 20]} /><meshLambertMaterial color="#3a4a52" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]} castShadow receiveShadow><torusGeometry args={[r, r * 0.22, 6, 24]} /><meshToonMaterial color={MUD_TOP} gradientMap={ramp} /></mesh>
  </group>
);
export const Blast: React.FC<{ p: V3; s?: number; f?: number }> = ({ p, s = 1, f = 0 }) => (
  <group position={p} scale={s}>
    <Glow p={[0, 2, 0]} r={9} color="rgba(255,140,40,1)" o={0.55} /><Glow p={[0, 1.5, 0]} r={4} color="rgba(255,230,140,1)" o={0.9} />
    {[[0, 3, 0, 1.6], [-1.2, 4.2, 0.3, 1.3], [1.1, 4.6, -0.2, 1.4], [0.2, 6, 0, 1.8], [-0.6, 7.4, 0.2, 1.5]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y + Math.sin(f * 0.05 + i) * 0.1, z]}><dodecahedronGeometry args={[r, 1]} /><meshToonMaterial color={i < 2 ? "#ff9a3a" : "#4a4248"} gradientMap={ramp} /></mesh>)}
  </group>
);

/* ---------------- 1914 open car ---------------- */
const Wheel: React.FC<{ p: V3; r?: number }> = ({ p, r = 0.55 }) => (
  <group position={p}><Cyl p={[0, 0, 0]} rt={r} h={0.16} color="#16161a" rot={[Math.PI / 2, 0, 0]} line={2} /><Cyl p={[0, 0, 0.05]} rt={r * 0.72} h={0.1} color="#e8dcb0" rot={[Math.PI / 2, 0, 0]} line={1} />
    {[0, 1, 2, 3, 4, 5].map((i) => <Box key={i} p={[0, 0, 0.11]} s={[r * 1.4, 0.05, 0.03]} color="#3a2a1a" line={0} rot={[0, 0, (i * Math.PI) / 6]} />)}<Cyl p={[0, 0, 0.12]} rt={0.1} h={0.06} color="#c8a040" rot={[Math.PI / 2, 0, 0]} line={1} /></group>
);
export const Car1914: React.FC<{ p: V3; rotY?: number; color?: string }> = ({ p, rotY = 0, color = "#1f3a2a" }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.95, 0]} s={[5.2, 0.9, 2.0]} color={color} /><Box p={[2.45, 1.15, 0]} s={[1.4, 0.8, 1.5]} color="#2a2a2a" />
    <Box p={[3.2, 1.05, 0]} s={[0.12, 0.85, 1.3]} color="#c8c4b8" line={2} />
    <Box p={[1.4, 1.75, 0]} s={[0.06, 0.8, 1.8]} color="#bfe0f0" line={2} />
    <Box p={[-0.2, 1.45, 0]} s={[0.25, 0.4, 1.9]} color="#5a2a22" line={2} /><Box p={[-1.7, 1.55, 0]} s={[0.3, 0.6, 1.9]} color="#5a2a22" line={2} />
    {/* folded hood */}<Cyl p={[-2.4, 1.6, 0]} rt={0.32} h={2.0} color="#2a2420" rot={[Math.PI / 2, 0, 0]} line={2} />
    {/* fenders */}{[-1.0, 1.0].map((z) => <Box key={z} p={[0.4, 0.55, z * 1.08]} s={[5.6, 0.1, 0.4]} color="#16161a" line={2} />)}
    {[[-1.7, 1.05], [-1.7, -1.05], [2.1, 1.05], [2.1, -1.05]].map(([x, z], i) => <Wheel key={i} p={[x, 0.55, z]} />)}
    {[[3.3, 0.6], [3.3, -0.6]].map(([x, z], i) => <Cyl key={i} p={[x, 1.25, z]} rt={0.16} h={0.12} color="#ffe9a8" rot={[0, 0, Math.PI / 2]} line={2} />)}
    {/* little A-H pennants on the fenders */}{[0.7, -0.7].map((z) => <group key={z} position={[2.9, 1.4, z]}><Cyl p={[0, 0.4, 0]} rt={0.025} h={0.8} color="#c8c4b8" line={1} /><CanvasPlane p={[-0.3, 0.65, 0]} s={[0.6, 0.35]} px={[120, 70]} double frame={INK} draw={(c, W, H) => drawFlag(c, "ah", 0, 0, W, H)} /></group>)}
  </group>
);

/* ---------------- 3D Europe 1914 ---------------- */
type LL = [number, number];
const POLY: { n: string; c: string; h: number; pts: LL[] }[] = [
  { n: "fr", c: "#4f7be0", h: 0.9, pts: [[-4.7, 48.5], [-1.5, 49.7], [1.6, 50.9], [2.5, 51.1], [4.2, 49.9], [5.8, 49.5], [6.6, 48.9], [7.0, 48.3], [6.9, 47.6], [6.1, 46.2], [7.0, 45.9], [7.6, 44.1], [7.5, 43.8], [3.1, 43.0], [3.0, 42.4], [-1.8, 43.4], [-1.2, 46.2], [-2.2, 47.1], [-4.7, 48.0]] },
  { n: "de", c: "#7c8290", h: 1.2, pts: [[6.0, 53.4], [7.1, 53.3], [8.6, 53.9], [8.6, 55.0], [9.6, 55.0], [10.0, 54.5], [11.0, 54.0], [14.0, 54.2], [18.5, 54.8], [21.2, 55.2], [22.8, 54.4], [22.0, 53.4], [20.8, 53.2], [19.6, 53.1], [18.5, 52.8], [17.6, 51.9], [18.3, 51.2], [18.8, 50.2], [18.0, 50.0], [16.5, 50.4], [14.8, 50.9], [12.2, 50.3], [13.8, 48.8], [13.0, 47.5], [10.0, 47.5], [9.6, 47.5], [7.6, 47.6], [6.9, 47.6], [7.0, 48.3], [6.6, 48.9], [6.1, 49.4], [6.4, 50.3], [6.0, 50.8], [5.9, 51.0], [6.0, 51.8], [7.0, 52.3], [7.1, 53.3]].slice(0, -1) as LL[] },
  { n: "be", c: "#f2c230", h: 0.8, pts: [[2.5, 51.1], [3.4, 51.4], [4.3, 51.4], [5.9, 51.0], [6.0, 50.8], [6.4, 50.3], [6.1, 49.4], [5.8, 49.5], [4.2, 49.9]] },
  { n: "nl", c: "#d8c8a0", h: 0.6, pts: [[3.4, 51.4], [4.0, 52.0], [4.7, 53.0], [6.0, 53.4], [7.1, 53.3], [7.0, 52.3], [6.0, 51.8], [5.9, 51.0], [4.3, 51.4]] },
  { n: "ch", c: "#d8c8a0", h: 1.4, pts: [[6.1, 46.2], [6.9, 47.6], [7.6, 47.6], [9.6, 47.5], [10.4, 46.6], [9.0, 45.9], [7.0, 45.9]] },
  { n: "it", c: "#5cc07a", h: 0.9, pts: [[7.0, 45.9], [9.0, 45.9], [10.4, 46.6], [12.4, 46.6], [13.6, 45.8], [12.4, 45.4], [12.3, 44.6], [13.6, 43.5], [16.0, 41.9], [18.5, 40.1], [17.0, 39.0], [16.6, 38.0], [15.6, 38.0], [15.6, 39.0], [15.0, 40.2], [12.0, 41.9], [10.5, 43.0], [8.8, 44.4], [7.5, 43.8], [7.6, 44.1]] },
  { n: "it", c: "#5cc07a", h: 0.9, pts: [[12.4, 38.1], [15.6, 38.3], [15.1, 36.7], [12.6, 37.6]] },
  { n: "ah", c: "#e8d04a", h: 1.1, pts: [[12.2, 50.3], [14.8, 50.9], [16.5, 50.4], [18.0, 50.0], [18.8, 50.2], [19.8, 50.1], [21.8, 50.6], [23.9, 50.4], [25.6, 50.2], [26.2, 49.2], [26.6, 48.2], [25.0, 47.7], [26.0, 46.5], [25.9, 45.6], [24.0, 45.4], [22.5, 44.6], [21.4, 44.8], [20.4, 44.9], [19.4, 44.9], [19.2, 44.0], [19.6, 43.2], [19.2, 43.2], [18.5, 42.4], [17.0, 43.0], [15.9, 43.7], [14.5, 45.2], [13.7, 45.6], [13.6, 45.8], [12.4, 46.6], [10.4, 46.6], [9.6, 47.5], [10.0, 47.5], [13.0, 47.5], [13.8, 48.8]] },
  { n: "rs", c: "#e0505a", h: 1.0, pts: [[19.4, 44.9], [20.4, 44.9], [21.4, 44.8], [22.5, 44.6], [22.7, 44.2], [22.4, 43.0], [23.0, 41.3], [21.0, 40.9], [20.5, 41.8], [20.1, 42.6], [19.6, 43.2], [19.2, 44.0]] },
  { n: "me", c: "#c8a0c8", h: 1.0, pts: [[18.5, 42.4], [19.2, 43.2], [19.6, 43.2], [20.1, 42.6], [19.4, 41.9]] },
  { n: "al", c: "#d8c8a0", h: 1.0, pts: [[19.4, 41.9], [20.1, 42.6], [20.5, 41.8], [21.0, 40.9], [20.8, 40.0], [20.0, 39.7], [19.3, 40.5]] },
  { n: "gr", c: "#8ad0e8", h: 0.9, pts: [[20.0, 39.7], [20.8, 40.0], [21.0, 40.9], [23.0, 41.3], [24.8, 41.0], [23.6, 40.2], [22.6, 40.5], [23.0, 39.0], [24.0, 38.2], [23.0, 37.0], [22.4, 36.5], [21.7, 36.8], [21.1, 37.8], [21.0, 38.5], [20.2, 39.4]] },
  { n: "bg", c: "#a0d070", h: 0.9, pts: [[22.7, 44.2], [24.5, 43.7], [26.0, 44.0], [27.9, 43.7], [27.9, 42.6], [28.0, 42.0], [26.4, 41.7], [25.9, 40.9], [24.8, 41.0], [23.0, 41.3], [22.4, 43.0]] },
  { n: "ro", c: "#f0a060", h: 0.9, pts: [[22.5, 44.6], [24.0, 45.4], [25.9, 45.6], [26.0, 46.5], [25.0, 47.7], [26.6, 48.2], [27.9, 47.0], [28.2, 45.5], [29.6, 45.0], [28.6, 43.7], [27.9, 43.7], [26.0, 44.0], [24.5, 43.7], [22.7, 44.2]] },
  { n: "ot", c: "#c8a070", h: 0.9, pts: [[26.4, 41.7], [28.0, 42.0], [29.1, 41.2], [26.5, 40.2], [25.9, 40.9]] },
  { n: "ot", c: "#c8a070", h: 0.9, pts: [[26.2, 39.5], [29.0, 41.2], [33.0, 42.0], [36.0, 41.7], [41.5, 41.5], [43.5, 41.0], [44.0, 39.5], [44.0, 37.0], [42.0, 37.2], [36.2, 36.6], [34.0, 36.2], [30.5, 36.4], [28.0, 36.8], [27.2, 37.9], [26.3, 38.6]] },
  { n: "ru", c: "#4aa860", h: 1.0, pts: [[21.2, 55.2], [21.0, 56.8], [24.1, 57.0], [23.5, 58.5], [24.4, 59.4], [28.0, 59.5], [30.3, 59.9], [29.0, 60.2], [25.0, 60.3], [22.0, 60.4], [21.4, 61.5], [21.3, 62.5], [46, 62.5], [46, 43], [41.5, 41.5], [39.5, 43.4], [37.5, 44.7], [38.0, 47.1], [35.0, 46.0], [36.5, 45.3], [33.5, 44.5], [32.5, 45.4], [33.6, 46.2], [31.0, 46.6], [30.1, 46.4], [29.6, 45.3], [28.2, 45.5], [27.9, 47.0], [26.6, 48.2], [26.2, 49.2], [25.6, 50.2], [23.9, 50.4], [21.8, 50.6], [19.8, 50.1], [18.8, 50.2], [18.3, 51.2], [17.6, 51.9], [18.5, 52.8], [19.6, 53.1], [20.8, 53.2], [22.0, 53.4], [22.8, 54.4]] },
  { n: "uk", c: "#e04a4a", h: 1.0, pts: [[-5.7, 50.1], [-3.0, 50.6], [1.4, 51.2], [1.7, 52.6], [0.3, 53.4], [-0.2, 54.2], [-1.6, 55.6], [-2.6, 56.1], [-1.8, 57.6], [-3.0, 58.6], [-5.0, 58.6], [-6.2, 57.5], [-5.6, 56.5], [-4.9, 54.8], [-3.2, 54.9], [-3.0, 53.4], [-4.6, 53.3], [-4.2, 52.3], [-5.2, 51.8], [-3.2, 51.4], [-4.2, 51.2]] },
  { n: "uk", c: "#e04a4a", h: 1.0, pts: [[-6.0, 52.2], [-6.2, 53.9], [-5.5, 54.4], [-6.0, 55.2], [-7.4, 55.3], [-8.5, 54.4], [-10.0, 54.2], [-10.2, 53.4], [-9.5, 52.6], [-10.3, 51.8], [-8.4, 51.6]] },
  { n: "es", c: "#e8d8b0", h: 0.9, pts: [[-1.8, 43.4], [3.1, 43.0], [3.2, 41.9], [0.9, 41.0], [-0.3, 39.5], [0.2, 38.8], [-0.7, 37.6], [-2.1, 36.7], [-5.6, 36.0], [-6.4, 36.8], [-8.9, 37.0], [-8.8, 38.7], [-9.4, 39.4], [-8.7, 41.7], [-9.3, 43.0], [-7.7, 43.8]] },
  { n: "dk", c: "#e8d8b0", h: 0.6, pts: [[8.6, 55.0], [8.1, 56.6], [8.6, 57.1], [10.6, 57.7], [10.5, 56.5], [10.2, 55.5], [9.6, 55.0]] },
  { n: "sc", c: "#e8d8b0", h: 1.1, pts: [[5.0, 62.5], [5.2, 59.3], [6.0, 58.1], [7.0, 58.0], [10.6, 59.0], [11.4, 59.0], [11.9, 58.0], [12.8, 55.4], [14.3, 55.5], [16.4, 56.6], [16.6, 57.9], [18.6, 59.3], [17.3, 60.7], [17.4, 62.5]] },
  { n: "af", c: "#e8d0a0", h: 0.7, pts: [[-11, 31], [-11, 33], [-6.8, 34.0], [-5.9, 35.8], [-2, 35.1], [3, 36.8], [10.2, 37.2], [11.1, 35.5], [11, 31]] },
];
const MS = 1.7; // world units per degree
export const ll = (lon: number, lat: number): [number, number] => [(lon - 15) * 0.67 * MS, -(lat - 48) * MS];
const inPoly = (pts: LL[], x: number, y: number) => { let ins = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins; } return ins; };
const MapTrees: React.FC<{ seed?: number }> = ({ seed = 3 }) => {
  const items = useMemo(() => { let s = seed * 9301; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); const out: { x: number; z: number; y: number; k: number }[] = [];
    POLY.forEach((P) => { if (P.n === "af") return; let tries = 0, got = 0; const lons = P.pts.map((q) => q[0]), lats = P.pts.map((q) => q[1]); const want = Math.min(26, Math.max(3, Math.round((Math.max(...lons) - Math.min(...lons)) * (Math.max(...lats) - Math.min(...lats)) * 0.35)));
      while (got < want && tries++ < want * 30) { const lon = Math.min(...lons) + r() * (Math.max(...lons) - Math.min(...lons)), lat = Math.min(...lats) + r() * (Math.max(...lats) - Math.min(...lats)); if (!inPoly(P.pts, lon, lat)) continue; const [x, z] = ll(lon, lat); out.push({ x, z, y: P.h, k: r() < 0.22 ? 1 : 0 }); got++; } });
    return out; }, [seed]);
  const cone = useMemo(() => new THREE.ConeGeometry(0.28, 0.8, 7), []), trunk = useMemo(() => new THREE.CylinderGeometry(0.06, 0.08, 0.3, 5), []), house = useMemo(() => new THREE.BoxGeometry(0.42, 0.34, 0.42), []), roof = useMemo(() => new THREE.ConeGeometry(0.36, 0.3, 4), []);
  const mats = useMemo(() => ({ g: new THREE.MeshToonMaterial({ color: "#2f7a3a", gradientMap: ramp }), t: new THREE.MeshToonMaterial({ color: "#5a3a22", gradientMap: ramp }), h: new THREE.MeshToonMaterial({ color: "#f2efe6", gradientMap: ramp }), r: new THREE.MeshToonMaterial({ color: "#c0503a", gradientMap: ramp }) }), []);
  return <>{items.map((it, i) => it.k ? <group key={i} position={[it.x, it.y, it.z]}><mesh geometry={house} material={mats.h} position={[0, 0.17, 0]} castShadow /><mesh geometry={roof} material={mats.r} position={[0, 0.49, 0]} rotation={[0, Math.PI / 4, 0]} castShadow /></group>
    : <group key={i} position={[it.x, it.y, it.z]}><mesh geometry={trunk} material={mats.t} position={[0, 0.15, 0]} /><mesh geometry={cone} material={mats.g} position={[0, 0.65, 0]} castShadow /></group>)}</>;
};
export const Europe1914: React.FC<{ tint?: Record<string, string>; trees?: boolean }> = ({ tint = {}, trees = true }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><planeGeometry args={[220, 160]} /><meshLambertMaterial color="#3f86c8" /></mesh>
    {POLY.map((P, i) => <Extrude key={i} p={[0, P.h / 2, 0]} rot={[-Math.PI / 2, 0, 0]} depth={P.h} color={tint[P.n] ?? P.c} line={3} pts={P.pts.map(([lo, la]) => { const [x, z] = ll(lo, la); return [x, -z] as [number, number]; })} />)}
    {trees ? <MapTrees /> : null}
  </group>
);
// flat arrow lying on the map from (lonA,latA) to (lonB,latB)
export const MapArrow: React.FC<{ a: LL; b: LL; y?: number; color?: string; depth?: number; k?: number }> = ({ a, b, y = 1.7, color = "#7c8290", depth = 0.5, k = 1 }) => {
  if (k < 0.08) return null;
  const [ax, az] = ll(a[0], a[1]), [bx0, bz0] = ll(b[0], b[1]), bx = ax + (bx0 - ax) * k, bz = az + (bz0 - az) * k, dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
  if (L < 2.6) return null;
  return <Arrow3D p={[(ax + bx) / 2, y, (az + bz) / 2]} rot={[-Math.PI / 2, 0, Math.atan2(-dx, -dz)]} L={L} color={color} depth={depth} />;
};

/* ================= named cast ================= */
export const DRIVER: Look = { skin: "#efc9a4", body: "#3a3a42", outfit: "shirt", hair: "short", hairColor: "#2a1a10", beard: "mustache", beardColor: "#2a1a10", eyes: "small", iris: "#5a5a6a", headdress: "cap", headColor: "#2a2a3a", shoe: "#16161a" };
export const FRANZ: Look = { skin: "#f0caa8", body: "#5a7aa8", outfit: "blazer", shirt: "#f2efe6", hair: "short", hairColor: "#3b2415", beard: "mustache", beardColor: "#3b2415", eyes: "narrow", iris: "#3a7bd5", headdress: "helmet", headColor: "#2f6a3a", shoe: "#16161a", acc: ["feather"], accColor: "#2f8a3a" };
export const SOPHIE: Look = { skin: "#f2d2b2", body: "#f2efe6", outfit: "shirt", hair: "bun", hairColor: "#5a3a22", eyes: "lashes", iris: "#2fa37a", headdress: "straw", headColor: "#ffffff", shoe: "#f2efe6", acc: ["necklace", "flower"], accColor: "#c0262e" };
export const PRINCIP: Look = { skin: "#e2b48c", body: "#2a2a30", outfit: "suit", tie: "#2a2a2a", shirt: "#e8e4d8", hair: "swept", hairColor: "#1a1010", eyes: "narrow", iris: "#5a5a6a", beard: "none", shoe: "#16161a" };
export const GEORGE: Look = { skin: "#f0caa8", body: "#1f2a4a", outfit: "blazer", shirt: "#f2efe6", tie: "#16161a", hair: "short", hairColor: "#6a4a2a", beard: "full", beardColor: "#6a4a2a", eyes: "round", iris: "#3a7bd5", shoe: "#16161a", badge: "#e8c040" };
export const WILLY: Look = { skin: "#efc9a4", body: "#5a6878", outfit: "blazer", shirt: "#f2efe6", tie: "#16161a", hair: "short", hairColor: "#5a4a3a", beard: "mustache", beardColor: "#3a2a1a", eyes: "narrow", iris: "#5a5a6a", headdress: "pickel", shoe: "#16161a", badge: "#e8c040" };
export const NICKY: Look = { skin: "#f2d2b2", body: "#2e4a34", outfit: "blazer", shirt: "#f2efe6", tie: "#c0262e", hair: "swept", hairColor: "#7a5a32", beard: "full", beardColor: "#7a5a32", eyes: "big", iris: "#2fa37a", shoe: "#16161a", badge: "#e8c040" };
export const GREY: Look = { skin: "#f0caa8", body: "#2a2a30", outfit: "suit", tie: "#1f3478", shirt: "#f2efe6", hair: "grey", eyes: "sleepy", iris: "#5a5a6a", beard: "none", shoe: "#16161a" };
export const GENERAL = (i: number): Look => ({ skin: SK[(i * 2 + 1) % 7], body: "#5a6070", outfit: "blazer", shirt: "#f2efe6", hair: (["short", "grey", "swept", "short"] as const)[i % 4], hairColor: HCOL[(i * 3) % 8], beard: (["mustache", "full", "goatee", "mustache"] as const)[i % 4], beardColor: ["#d8d8e0", "#5a3a22", "#b4b5be", "#2a1a10"][i % 4], eyes: EYES[(i * 3 + 2) % 7], iris: IRIS[i % 5], headdress: "pickel", shoe: "#16161a", glasses: i === 2, badge: "#e8c040" });

/* ================= STILL PREVIEWS ================= */
// trench seen from INSIDE: deep mud walls on both sides, sandbag parapet, fire-step, duckboards, ladders, machine gun,
// dugout, shell bursts + flares over the lip. Enemy side = -z (left of frame when looking down +x).
export const MachineGun: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Cyl p={[0, 0.35, 0]} rt={0.18} h={0.75} color="#3a3e36" rot={[0, 0, Math.PI / 2]} line={2} /><Cyl p={[0.75, 0.35, 0]} rt={0.05} h={0.8} color="#2a2a2a" rot={[0, 0, Math.PI / 2]} line={1} />
    <Box p={[-0.45, 0.35, 0]} s={[0.2, 0.25, 0.22]} color="#3a3e36" line={2} /><Box p={[0, 0.52, 0.2]} s={[0.3, 0.12, 0.28]} color="#5a4a2a" line={1} />
    {[[-0.3, 0.35], [-0.3, -0.35], [0.35, 0]].map(([x, z], i) => <Cyl key={i} p={[x * 0.6, 0.12, z * 0.6]} rt={0.03} h={0.42} color="#2a2a2a" line={1} rot={[z * 0.9, 0, -x * 0.9]} />)}
  </group>
);
export const Ladder: React.FC<{ p: V3; h: number }> = ({ p, h }) => (
  <group position={p} rotation={[0.22, 0, 0]}>
    {[-0.32, 0.32].map((x) => <Box key={x} p={[x, h / 2, 0]} s={[0.1, h, 0.1]} color="#7a5a32" line={1} />)}
    {Array.from({ length: Math.floor(h / 0.45) }, (_, i) => <Box key={i} p={[0, 0.35 + i * 0.45, 0]} s={[0.64, 0.07, 0.08]} color="#8a6a3a" line={1} />)}
  </group>
);
export const S1Trench: React.FC<{ f: number; cam?: React.ReactNode }> = ({ f, cam }) => {
  const TOP = 3.0, X0 = -20, X1 = 70, Z = 1.8;
  const n = (a: number, b: number, step: number) => Array.from({ length: Math.round((b - a) / step) }, (_, i) => a + i * step);
  return (<>
    <Env t={f / 30} pre="dusk" clouds={6} spread={30} />
    <fog attach="fog" args={["#6a4048", 25, 140]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshLambertMaterial color={MUD2} /></mesh>
    {/* mud banks either side of the cut */}
    <Box p={[25, TOP / 2, -Z - 40]} s={[200, TOP, 80]} color={MUD_TOP} line={0} />
    <Box p={[25, TOP / 2, Z + 40]} s={[200, TOP, 80]} color={MUD_TOP} line={0} />
    {/* revetments: planks + posts on the front wall, corrugated iron + wattle on the back wall */}
    {n(X0, X1, 1.3).map((x, i) => <Box key={"fw" + i} p={[x, TOP / 2 - 0.1, -Z + 0.04]} s={[1.22, TOP - 0.2, 0.08]} color={i % 3 ? "#6a4a2a" : "#5a3e24"} line={1} />)}
    {n(X0, X1, 2.6).map((x, i) => <Box key={"fp" + i} p={[x, TOP / 2, -Z + 0.14]} s={[0.16, TOP + 0.3, 0.16]} color="#4a3220" line={1} />)}
    {n(X0, X1, 1.6).map((x, i) => <group key={"bw" + i}>{i % 4 === 3 ? null : <Box p={[x, TOP / 2 - 0.25, Z - 0.04]} s={[1.5, TOP - 0.5, 0.06]} color={i % 2 ? "#7a7a72" : "#6a6a64"} line={1} />}
      {i % 4 === 3 ? null : [0.3, 0.75, 1.2, 1.65, 2.1].map((y) => <Box key={y} p={[x, y, Z - 0.09]} s={[1.5, 0.05, 0.03]} color="#56564e" line={0} />)}</group>)}
    {/* the dugout entrance in the back wall (lantern-lit) */}
    {[4.4 * 1.6 + X0 + 1.6 * 4].map((x) => <group key="dug"><Box p={[x, 1.1, Z - 0.02]} s={[1.4, 2.2, 0.05]} color="#140e0a" line={2} /><Box p={[x, 2.3, Z - 0.1]} s={[1.8, 0.2, 0.25]} color="#5a3e24" line={2} />
      <Glow p={[x, 1.2, Z - 0.3]} r={1.6} color="rgba(255,190,90,1)" o={0.55} /><Box p={[x - 0.3, 1.0, Z - 0.08]} s={[0.6, 1.8, 0.04]} color="#5a4a3a" line={1} /></group>)}
    {/* sandbag parapet (front, high) + parados (back, lower) */}
    <Sandbags x0={X0} x1={X1} z={-Z - 0.25} y={TOP - 0.1} rows={3} />
    <Sandbags x0={X0} x1={X1} z={Z + 0.25} y={TOP - 0.1} rows={1} />
    {/* fire-step + duckboards + puddles */}
    <Box p={[(X0 + X1) / 2, 0.4, -Z + 0.5]} s={[X1 - X0, 0.8, 0.9]} color="#6a4a2a" line={1} />
    {n(X0, X1, 0.65).map((x, i) => <Box key={"d" + i} p={[x, 0.07, 0.45]} s={[0.4, 0.1, 1.3]} color={i % 5 ? "#8a6a42" : "#6a5232"} line={1} rot={[0, 0, (i % 7 === 3 ? 0.05 : 0)]} />)}
    {[[-2, 1.2], [12, 1.4], [27, 1.1], [41, 1.5]].map(([x, w], i) => <mesh key={"pu" + i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.13, 1.25]}><circleGeometry args={[w * 0.5, 16]} /><meshLambertMaterial color="#5a6a78" /></mesh>)}
    <Splashes f={f} x0={-4} x1={40} z0={-0.2} z1={1.6} y={0.12} n={90} />
    {/* ladders up the front wall, machine gun on the parapet, ammo crates, rifles leaning, lantern */}
    {[3.5, 18, 33, 49].map((x) => <Ladder key={x} p={[x, 0.8, -Z + 0.45]} h={2.8} />)}
    <MachineGun p={[9.5, TOP + 0.45, -Z - 0.1]} rotY={Math.PI / 2 + 0.1} />
    {[[11.6, 1.3, 0.2], [14.5, 1.3, -0.3], [25, 1.2, 0.4]].map(([x, z, r], i) => <Crate key={"ac" + i} p={[x, 0.45, z]} s={[0.9, 0.6, 0.55]} color="#6a5a32" rotY={r} label={i === 1 ? "AMMO" : undefined} />)}
    {[[6, 0.6], [6.35, 0.55], [21, 0.5]].map(([x, a], i) => <Cyl key={"rl" + i} p={[x, 1.1, Z - 0.3]} rt={0.04} h={2.1} color="#5a3a22" line={1} rot={[a * 0.5, 0, 0.1]} />)}
    <group position={[-1, 2.2, Z - 0.25]}><Cyl p={[0, 0, 0]} rt={0.12} h={0.3} color="#ffd27a" line={2} /><Cyl p={[0, 0.2, 0]} rt={0.05} rb={0.14} h={0.1} color="#2a2a2a" line={1} /><Glow p={[0, 0, 0]} r={1.4} color="rgba(255,200,110,1)" o={0.7} /></group>
    {/* above the lip: wire posts, dead trees, shell bursts, star-shell flares */}
    <Wire x0={X0} x1={X1} z={-Z - 6} y={TOP} />
    {[[14, -14, 1.2, 1], [34, -20, 1.6, 2], [52, -12, 1.4, 3], [26, 14, 1.3, 4], [60, 18, 1.8, 5]].map(([x, z, s2, sd], i) => <DeadTree key={i} p={[x, TOP, z]} s={s2} seed={sd} />)}
    {[[24, -24, 1.5], [46, -34, 2.2], [62, -18, 1.6]].map(([x, z, k], i) => <Blast key={i} p={[x, TOP, z]} s={k} f={f + i * 20} />)}
    <Glow p={[30, 18, -40]} r={4} color="rgba(220,255,210,1)" o={0.9} /><Glow p={[30, 18, -40]} r={16} color="rgba(220,255,210,1)" o={0.3} />
    <Glow p={[46, 6, -34]} r={26} color="rgba(255,120,40,1)" o={0.45} /><Glow p={[24, 5, -24]} r={14} color="rgba(255,150,60,1)" o={0.4} />
    <Glow p={[55, 22, -20]} r={3} color="rgba(255,240,200,1)" o={0.85} />
    {/* soldiers: on the fire-step aiming over the top, ducking, waiting on the duckboards (all different) */}
    {[
      { x: 2.0, z: 0.9, y: 0.05, mood: "terrified", pose: { arms: "head", armK: 1, nerv: 0.9, sweat: 0.7, hunch: 0.5, lookY: 0.5 } },
      { x: 5.0, z: -1.25, y: 0.8, mood: "strain", pose: { holdR: { kind: "rifle", angle: -1.25 }, armR: [-0.3, 0.68], armRK: 1, armL: [-0.15, 0.62], armLK: 1, lookX: -0.8 } },
      { x: 7.6, z: 0.6, y: 0.05, mood: "worry", pose: { holdR: { kind: "rifle", angle: 0.12 }, armR: [0.24, 0.45], armRK: 1, lookX: -0.6, lookY: 0.4 } },
      { x: 10.4, z: -1.25, y: 0.8, mood: "angry", pose: { armR: [-0.3, 0.7], armRK: 1, armL: [-0.2, 0.66], armLK: 1, lookX: -0.8 } },
      { x: 13.2, z: 1.0, y: 0.05, mood: "tired", pose: { hunch: 0.6, arms: "down", lookY: -0.6 } },
      { x: 16.0, z: -1.25, y: 0.8, mood: "gulp", pose: { holdR: { kind: "rifle", angle: -1.2 }, armR: [-0.3, 0.66], armRK: 1, nerv: 0.5, lookX: -0.7 } },
      { x: 19.5, z: 0.7, y: 0.05, mood: "frustrated", pose: { arms: "chest", armK: 1, sweat: 0.3 } },
      { x: 23.5, z: -1.25, y: 0.8, mood: "doubt", pose: { holdR: { kind: "rifle", angle: -1.2 }, armR: [-0.3, 0.66], armRK: 1, lookX: -0.8 } },
      { x: 28, z: 0.8, y: 0.05, mood: "shock", pose: { arms: "point", armK: 1, lookX: -0.6, lookY: 0.4 } },
    ].map((s2, i) => <Person key={i} p={[s2.x, s2.y, s2.z]} h={2.35} look={{ ...soldier(i + 1, "uk"), headdress: "brodie", headColor: ["#6a6a48", "#5e6040", "#72704e"][i % 3] }} f={f + i * 9} pose={{ mood: s2.mood as never, ...(s2.pose as object) }} />)}
    {cam ?? <Cam t={0} keys={[{ t: 0, pos: [-6.5, 3.1, 0.5], look: [10, 3.3, -0.9], fov: 60 }, { t: 9, pos: [-6.5, 3.1, 0.5], look: [10, 3.3, -0.9], fov: 60 }]} />}
  </>);
};

export const S10Keg: React.FC<{ f: number; cam?: React.ReactNode }> = ({ f, cam }) => (<>
  <Env t={f / 30} pre="sunset" clouds={7} spread={26} />
  <Plain t={f / 30} pre="sunset" clear={9} n={9000} trees={110} area={[-60, 60, -80, 40]} />
  {/* the giant powder keg */}
  <group position={[0, 0, 0]}>
    <Barrel p={[0, 0, 0]} s={4} color="#8a5a2a" />
    <CanvasPlane p={[0, 2.2, 1.79]} s={[2.6, 0.8]} px={[520, 160]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#1b1208"; c.font = "900 104px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("BALKANS", W / 2, H / 2 + 4); }} />
    <Cyl p={[1.6, 4.85, 0.6]} rt={0.05} h={1.4} color="#3a2a1a" line={1} rot={[0.3, 0, -0.6]} />
    <Glow p={[2.05, 5.45, 0.8]} r={0.9} color="rgba(255,220,100,1)" o={0.95} /><Glow p={[2.05, 5.45, 0.8]} r={2.4} color="rgba(255,120,40,1)" o={0.5} />
  </group>
  {[[-4.6, 0, -2.6, 0.4], [5.4, 0, -2.2, -0.3], [-9, 0, -3, 0.2], [8.6, 0, -3.5, 0.6]].map(([x, y, z, r], i) => <Barrel key={i} p={[x, y, z]} s={1} color={["#9a6a32", "#7a4a22"][i % 2]} rot={[0, r, 0]} />)}
  {[[-2.8, -2.8, 0.7], [3.2, -3.0, -0.5], [-10.5, 1.5, 0.3]].map(([x, z, r], i) => <Crate key={i} p={[x, 0.45, z]} rotY={r} label={i === 1 ? "TNT" : undefined} />)}
  {/* countryballs on and around the keg */}
  <CountryBall n="rs" p={[0, 4.4, 0.2]} r={1.05} mood="smug" hat="sajkaca" f={f} lookX={0.4} />
  <CountryBall n="ah" p={[-3.6, 0, 3.4]} r={1.35} mood="angry" hat="plume" f={f} rotY={0.4} lookX={0.6} lookY={0.4} />
  <CountryBall n="ru" p={[3.8, 0, 3.6]} r={1.45} mood="proud" hat="papakha" f={f} rotY={-0.35} lookX={-0.5} lookY={0.4} />
  <CountryBall n="ot" p={[-7.4, 0, 4.6]} r={1.1} mood="worry" hat="fez" f={f} rotY={0.5} sweat lookX={0.6} lookY={0.5} />
  <CountryBall n="de" p={[-6.8, 0, -0.4]} r={1.4} mood="smug" hat="pickel" f={f} rotY={0.5} lookX={0.5} />
  <CountryBall n="bg" p={[7.6, 0, 1.0]} r={0.95} mood="scared" f={f} rotY={-0.5} sweat lookX={-0.6} lookY={0.5} />
  <CountryBall n="it" p={[9.8, 0, 4.6]} r={1.0} mood="sad" hat="bersa" f={f} rotY={-0.6} lookX={-0.5} />
  {cam ?? <Cam t={0} keys={[{ t: 0, pos: [0, 5.4, 21], look: [0, 3.4, 0], fov: 50 }, { t: 9, pos: [0, 5.4, 21], look: [0, 3.4, 0], fov: 50 }]} />}
</>);

type CarState = { x?: number; z?: number; rotY?: number; driver?: Pose["mood"]; franz?: object; sophie?: object };
export const S24Sarajevo: React.FC<{ f: number; cam?: React.ReactNode; car?: CarState | null; extra?: React.ReactNode; panic?: boolean; princip?: boolean }> = ({ f, cam, car, extra, panic, princip = true }) => {
  const facade = ["#e8d8b8", "#d8b890", "#f0e0c0", "#c8a888", "#e0c8a0", "#f2e6d0", "#d0b8a0"];
  return (<>
    <Env t={f / 30} pre="day" clouds={9} spread={40} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -60]} receiveShadow><planeGeometry args={[600, 400]} /><meshLambertMaterial color="#6aa03e" /></mesh>
    {/* far hills of Sarajevo with houses + trees */}
    {[[-60, -150, 34, 50], [10, -170, 44, 60], [80, -150, 30, 46]].map(([x, z, h, r], i) => <mesh key={i} position={[x, -2, z]} scale={[r, h, r * 0.6]}><sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshToonMaterial color={["#5f8a3a", "#6a9442", "#577f36"][i]} gradientMap={ramp} /></mesh>)}
    <Flora n={160} area={[-120, 120, -130, -60]} seed={11} s={2.2} gap={3} mix={{ broad: 4, cypress: 3, pine: 2, bush: 3 }} />
    {/* far bank buildings along the river */}
    {Array.from({ length: 13 }, (_, i) => <Building key={i} p={[-42 + i * 7.2, 0, -22]} s={[6.6, 6 + ((i * 7) % 4) * 1.4, 6]} color={facade[i % 7]} seed={i + 2} lit={0.15} trim={["#8a3a2a", "#5a4a6a", "#3a5a4a"][i % 3]} />)}
    <NFlag p={[-12, 0, -18]} n="ah" f={f} h={7} s={1.8} /><NFlag p={[18, 0, -18]} n="ah" f={f} h={7} s={1.8} />
    {/* Miljacka river + bridge */}
    <River x0={-80} x1={80} z={-12} w={9} t={f / 30} />
    <group position={[-24, 0, -12]}><Box p={[0, 0.9, 0]} s={[4, 0.5, 11]} color="#c8b890" /><Box p={[0, 1.4, 5]} s={[4, 0.5, 0.4]} color="#b0a078" line={2} />{[-3, 0, 3].map((z) => <Cyl key={z} p={[0, 0.3, z]} rt={0.8} h={0.6} color="#b0a078" line={2} />)}</group>
    {/* quay railing + trees + lamps */}
    <Box p={[0, 0.5, -7.2]} s={[160, 0.12, 0.12]} color="#2b3350" line={1} />
    {Array.from({ length: 40 }, (_, i) => <Box key={i} p={[-80 + i * 4, 0.25, -7.2]} s={[0.1, 0.5, 0.1]} color="#2b3350" line={0} />)}
    <Flora n={14} area={[-40, 40, -9, -7.8]} seed={4} mix={{ broad: 3, cypress: 1 }} gap={4} />
    {[-30, -14, 2, 18, 34].map((x, i) => <StreetLamp key={x} p={[x, 0, -6.6]} on={0} flip={i % 2 === 1} />)}
    {/* the street (Appel Quay) */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -1]} receiveShadow><planeGeometry args={[200, 12]} /><meshLambertMaterial color="#b8a888" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 6.5]} receiveShadow><planeGeometry args={[200, 3]} /><meshLambertMaterial color="#cfc6b4" /></mesh>
    {car === null ? null : <group position={[car?.x ?? 1, 0, car?.z ?? -0.6]} rotation={[0, car?.rotY ?? 0, 0]}>
      <Car1914 p={[0, 0, 0]} />
      <Person p={[1.3, 0.6, -0.3]} h={2.3} look={DRIVER} f={f} pose={{ mood: car?.driver ?? "deadpan", arms: "box", armK: 1 }} />
      <Person p={[-1.6, 0.75, 0.4]} h={2.5} look={FRANZ} f={f + 5} pose={(car?.franz ?? { mood: "proud", armR: [0.35, 0.8], armRK: 1, lookX: 0.4 }) as never} />
      <Person p={[-2.7, 0.75, 0.3]} h={2.4} look={SOPHIE} f={f + 11} pose={(car?.sophie ?? { mood: "smile", armL: [-0.36, 0.84], armLK: 1, lookX: 0.5 }) as never} />
    </group>}
    {extra}
    {/* crowd on both pavements (each person different + different reaction) */}
    {Array.from({ length: 12 }, (_, i) => { const x = -16 + i * 3.1 + (i % 2) * 0.6, lk = i % 3 === 1 ? lady(i) : civ(i + 4);
      const P = [{ mood: "grin", armR: [0.35, 0.85], armRK: 1 }, { mood: "smile", arms: "chest", armK: 0.8 }, { mood: "doubt", lookX: 0.6 }, { mood: "laugh", armL: [-0.3, 0.9], armLK: 1 }, { mood: "deadpan" }, { mood: "proud", armR: [0.32, 0.78], armRK: 1 }, { mood: "smile", lookY: 0.3 }, { mood: "cunning", lookX: -0.6 }][i % 8];
      const PP = panic ? [{ mood: "terrified", arms: "head", armK: 1, nerv: 0.8 }, { mood: "shock", lookX: -0.6 }, { mood: "terrified", armR: [0.3, 0.9], armRK: 1 }, { mood: "gulp", arms: "chest", armK: 1 }][i % 4] : P;
      return <Person key={i} p={[x, 0.05, 6.3 + (i % 3) * 0.5]} h={2.2 + (i % 4) * 0.08} look={lk} f={f + i * 13} pose={PP as never} />; })}
    {Array.from({ length: 9 }, (_, i) => <Person key={"r" + i} p={[-20 + i * 4.6, 0.05, -5.8 + (i % 2) * 0.4]} h={2.15 + (i % 3) * 0.1} look={i % 2 ? lady(i + 7) : civ(i + 20)} f={f + i * 7} pose={({ mood: (["smile", "grin", "worry", "proud", "laugh"] as const)[i % 5], ...(i % 2 ? { armR: [0.3, 0.86], armRK: 1 } : {}) }) as never} />)}
    {/* a lone figure who does not wave (the assassin's cell) */}
    {princip && <Person p={[13.4, 0.05, 7.4]} h={2.15} look={{ skin: "#e2b48c", body: "#2a2a30", outfit: "shirt", hair: "swept", hairColor: "#1a1010", eyes: "narrow", iris: "#5a5a6a", beard: "none", shoe: "#16161a" }} f={f} pose={{ mood: "angry", arms: "chest", armK: 1, lookX: -0.7 }} />}
    {cam ?? <Cam t={0} keys={[{ t: 0, pos: [-13, 4.2, 16], look: [2, 1.8, -4], fov: 48 }, { t: 9, pos: [-13, 4.2, 16], look: [2, 1.8, -4], fov: 48 }]} />}
  </>);
};

export const S22Map: React.FC<{ f: number; cam?: React.ReactNode }> = ({ f, cam }) => {
  const [px, pz] = ll(2.35, 48.85), [bx, bz] = ll(4.6, 50.7), [dx, dz] = ll(10.5, 51.5), [lx, lz] = ll(-1.5, 52.6), [ax, az] = ll(16, 47.6);
  return (<>
    <Sky top="#2a4a8a" bottom="#bcd8f0" z={-260} y={40} k={6} />
    <Lights warm="#fff2d8" sun={[-20, 40, 18]} at={[0, 0, 0]} spread={60} power={1.05} />
    <Clouds t={f / 30} n={6} seed={5} area={[-80, 80, -90, 40]} y={[22, 30]} scale={2} />
    <Europe1914 />
    <MapArrow a={[8.5, 51.6]} b={[4.4, 50.2]} color="#7c8290" />
    <MapArrow a={[4.0, 50.4]} b={[2.6, 48.4]} color="#7c8290" />
    <MapArrow a={[9.5, 50.2]} b={[27, 52.5]} y={1.9} color="#5a606c" depth={0.4} />
    {/* static in-map labels */}
    <CanvasPlane p={[px + 1.2, 1.0, pz + 1.6]} rot={[-Math.PI / 2, 0, 0]} s={[5, 1.4]} px={[500, 140]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 12; c.font = "900 96px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.strokeText("PARIS", W / 2, H / 2); c.fillText("PARIS", W / 2, H / 2); }} />
    <Cyl p={[px, 1.3, pz]} rt={0.35} h={0.8} color="#ffe070" line={2} />
    <CanvasPlane p={[ll(16, 46.6)[0] + 6, 4.2, ll(16, 46.6)[1]]} rot={[-0.6, 0, 0]} s={[9, 2.4]} px={[900, 240]} frame={INK} draw={(c, W, H) => { c.fillStyle = "#c0262e"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = "900 150px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("6 WEEKS", W / 2, H / 2 + 8); }} />
    <CountryBall n="de" p={[dx, 1.2, dz]} r={2} mood="smug" hat="pickel" f={f} rotY={-0.2} lookX={-0.7} lookY={-0.2} />
    <CountryBall n="be" p={[bx + 0.4, 0.8, bz + 0.2]} r={1.0} mood="shock" hat="cap" f={f} rotY={0.3} lookX={0.7} sweat />
    <CountryBall n="fr" p={[px - 0.6, 0.9, pz + 3.4]} r={1.8} mood="scared" hat="kepi" f={f} rotY={0.3} lookX={0.6} lookY={0.3} sweat />
    <CountryBall n="ru" p={[ll(24, 52.5)[0], 1.0, ll(24, 52.5)[1]]} r={2.2} mood="angry" hat="papakha" f={f} rotY={-0.5} lookX={-0.7} />
    <CountryBall n="uk" p={[lx, 1.0, lz]} r={1.5} mood="worry" hat="tophat" f={f} rotY={0.4} lookX={0.6} />
    <CountryBall n="ah" p={[ax, 1.1, az]} r={1.7} mood="happy" hat="plume" f={f} rotY={-0.1} />
    {cam ?? <Cam t={0} keys={[{ t: 0, pos: [-1, 21, 31], look: [-1, 0, -4], fov: 50 }, { t: 9, pos: [-1, 21, 31], look: [-1, 0, -4], fov: 50 }]} />}
  </>);
};

export const S50Berlin: React.FC<{ f: number; cam?: React.ReactNode }> = ({ f, cam }) => {
  const facade = ["#d8c8b0", "#c8b8a0", "#e0d0b8", "#b8a890", "#d0c0a8"];
  return (<>
    <Env t={f / 30} pre="day" clouds={8} spread={40} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -20]} receiveShadow><planeGeometry args={[300, 200]} /><meshLambertMaterial color="#a89c88" /></mesh>
    {/* square: palace + buildings with flags and banners */}
    <group position={[0, 0, -30]}>
      <Box p={[0, 6, 0]} s={[40, 12, 8]} color="#d8ccb4" /><Box p={[0, 12.4, 0]} s={[41, 0.8, 9]} color="#6a7a8a" line={3} />
      <Cyl p={[0, 15, 0]} rt={3.2} rb={4} h={4.6} color="#5a8a7a" line={3} /><Cyl p={[0, 18.4, 0]} rt={0.1} rb={1.4} h={2.4} color="#5a8a7a" line={2} />
      {Array.from({ length: 10 }, (_, i) => <Cyl key={i} p={[-13.5 + i * 3, 4.2, 4.3]} rt={0.45} h={8.4} color="#ece4d4" line={2} />)}
      {/* the Kaiser's balcony */}<Box p={[0, 6.3, 5.2]} s={[6, 0.3, 2]} color="#c8bca4" line={2} />
      {[-12, -6, 6, 12].map((x) => <Banner key={x} p={[x, 8.5, 4.2]} n="de" w={1.6} h={4.2} />)}
    </group>
    <Person p={[0.6, 6.5, -24.6]} h={2.4} look={{ skin: "#efc9a4", body: "#5a6a7a", outfit: "blazer", shirt: "#f2efe6", hair: "short", hairColor: "#5a4030", beard: "mustache", beardColor: "#4a3020", eyes: "narrow", iris: "#3a7bd5", headdress: "helmet", headColor: "#c8c8d0", shoe: "#16161a" }} f={f} pose={{ mood: "proud", armR: [0.4, 0.95], armRK: 1 }} />
    {Array.from({ length: 8 }, (_, i) => <Building key={i} p={[i < 4 ? -44 + i * 0 : 44, 0, -22 + (i % 4) * 9]} s={[8, 10 + (i % 3) * 2, 8]} face={i < 4 ? "+x" : "-x"} color={facade[i % 5]} seed={i + 4} lit={0.1} />)}
    {[-30, -18, 18, 30].map((x, i) => <NFlag key={x} p={[x, 0, -16]} n="de" f={f + i * 10} h={7} s={2} />)}
    {[-24, 24].map((x, i) => <StreetLamp key={x} p={[x, 0, -6]} on={0} flip={i === 1} />)}
    <Flora n={16} area={[-38, 38, -22, -18]} seed={6} mix={{ broad: 2, cypress: 2 }} gap={5} />
    {/* the cheering crowd (rows), hats in the air */}
    {Array.from({ length: 34 }, (_, i) => { const row = Math.floor(i / 9), col = i % 9; const x = -17 + col * 4.3 + (row % 2) * 2 + Math.sin(i) * 0.6, z = -12 + row * 3.4;
      const look = i % 4 === 1 ? lady(i) : civ(i + 30); const ps = [
        { mood: "laugh", armR: [0.35, 0.95], armRK: 1, armL: [-0.35, 0.95], armLK: 1 }, { mood: "grin", armR: [0.3, 0.92], armRK: 1, holdR: { kind: "sign" } }, { mood: "proud", arms: "up", armK: 1 },
        { mood: "laugh", armL: [-0.32, 0.95], armLK: 1 }, { mood: "smile", armR: [0.36, 0.9], armRK: 1 }, { mood: "grin", arms: "up", armK: 0.9 }, { mood: "worry", lookX: 0.6 }, { mood: "laugh", armR: [0.3, 0.96], armRK: 1 }][i % 8];
      return <Person key={i} p={[x, 0, z]} h={2.2 + ((i * 7) % 5) * 0.06} look={look} f={f + i * 11} pose={ps as never} />; })}
    {/* thrown hats */}
    {[[-10, 5.5, -6], [-2, 6.4, -9], [5, 5.8, -4], [12, 6.8, -8], [-14, 6.2, -2], [16, 5.4, -1]].map(([x, y, z], i) => <group key={i} position={[x, y, z]} rotation={[0.4 * i, i, 0.3 * (i % 3)]}>{i % 2 ? <><Cyl p={[0, 0.25, 0]} rt={0.32} h={0.5} color="#16161a" line={2} /><Cyl p={[0, 0, 0]} rt={0.55} h={0.05} color="#16161a" line={2} /></> : <><Cyl p={[0, 0.12, 0]} rt={0.4} h={0.22} color="#e8dcb0" line={2} /><Cyl p={[0, 0, 0]} rt={0.62} h={0.04} color="#e8dcb0" line={2} /></>}</group>)}
    {/* paper confetti */}
    {Array.from({ length: 40 }, (_, i) => <Box key={"c" + i} p={[-20 + ((i * 37) % 40), 3 + ((i * 13) % 7), -14 + ((i * 7) % 12)]} s={[0.25, 0.02, 0.18]} color={["#f4f4f4", "#e0262a", "#16161a", "#f6d21a"][i % 4]} line={0} rot={[i, i * 2, 0]} />)}
    {cam ?? <Cam t={0} keys={[{ t: 0, pos: [0, 5.5, 14], look: [0, 4.2, -14], fov: 52 }, { t: 9, pos: [0, 5.5, 14], look: [0, 4.2, -14], fov: 52 }]} />}
  </>);
};

export const S53Station: React.FC<{ f: number; cam?: React.ReactNode }> = ({ f, cam }) => {
  return (<>
    <Env t={f / 30} pre="day" clouds={7} spread={40} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]} receiveShadow><planeGeometry args={[400, 300]} /><meshLambertMaterial color="#8a8478" /></mesh>
    {/* train shed roof on iron columns */}
    {Array.from({ length: 9 }, (_, i) => <Cyl key={i} p={[-32 + i * 8, 4.5, -10.5]} rt={0.2} h={9} color="#2b3350" line={2} />)}
    <Box p={[0, 9.2, -3.6]} s={[72, 0.3, 15]} color="#4a5468" line={3} />
    {Array.from({ length: 10 }, (_, i) => <Box key={"g" + i} p={[-32 + i * 7.2, 9.4, -3.6]} s={[3.4, 0.08, 14]} color="#bfe0f0" line={1} />)}
    {/* platform + rails + train */}
    <Box p={[0, 0.5, 5]} s={[80, 1, 13]} color="#b8ac98" />{Array.from({ length: 30 }, (_, i) => <Box key={"t" + i} p={[-40 + i * 2.8, 1.01, 5]} s={[0.05, 0.02, 13]} color="#a89c88" line={0} />)}<Box p={[0, 1.02, -1.3]} s={[80, 0.04, 0.3]} color="#f2efe6" line={0} />
    <Rails z={-4.2} x0={-60} x1={60} />
    <group position={[0, 0.15, -4.2]}><SteamTrain p={[10, 0, 0]} t={f / 30} cars={5} /></group>
    {/* chalk on the wagons: "A BERLIN!" static */}
    <CanvasPlane p={[-3.6, 2.5, -3.28]} s={[3.4, 0.5]} px={[680, 100]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#f8f8f0"; c.font = "italic 900 84px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("À BERLIN!", W / 2, H / 2); }} />
    <CanvasPlane p={[-8.2, 2.5, -3.28]} s={[3.4, 0.5]} px={[680, 100]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#f8f8f0"; c.font = "italic 900 78px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("HOME BY XMAS", W / 2, H / 2); }} />
    {/* soldiers leaning out of the wagons, waving */}
    {[-10.5, -5.9, -1.3, 3.3].map((x, i) => <Person key={"w" + i} p={[x, 1.0, -1.1]} h={2.3} look={soldier(i + 10, "fr")} f={f + i * 6} shadow={false} pose={({ mood: (["laugh", "grin", "proud", "smile", "laugh", "worry", "grin"] as const)[i], armR: [0.34, 0.95], armRK: 1 }) as never} />)}
    {/* soldiers on the platform with flowers in their rifles */}
    {Array.from({ length: 6 }, (_, i) => <group key={"s" + i}>
      <Person p={[-15 + i * 4.4, 1.0, 0.9]} h={2.4} look={soldier(i + 3, "fr")} f={f + i * 9} pose={({ mood: (["grin", "proud", "smile", "doubt", "laugh", "deadpan"] as const)[i], holdR: { kind: "rifle", angle: 0.1 }, armR: [0.24, 0.45], armRK: 1, ...(i % 2 ? { armL: [-0.32, 0.92], armLK: 1 } : {}) }) as never} />
      <Glow p={[-15 + i * 4.4 + 0.75, 3.7, 0.95]} r={0.45} color={["rgba(255,80,90,1)", "rgba(255,230,90,1)", "rgba(255,255,255,1)"][i % 3]} o={0.95} />
    </group>)}
    {/* families: hugging, crying, waving handkerchiefs */}
    {Array.from({ length: 13 }, (_, i) => { const FP = [[-13, 3.0], [-9.6, 4.6], [-6.4, 2.8], [-3.0, 5.6], [0.2, 3.2], [3.4, 4.8], [6.6, 2.9], [-11.4, 7.0], [-7.6, 8.4], [1.8, 7.6], [5.6, 8.6], [-1.6, 9.6], [8.8, 6.6]], x = FP[i][0]; const lk = i % 2 ? lady(i + 3) : civ(i + 40);
      const ps = [{ mood: "worry", arms: "chest", armK: 1 }, { mood: "terrified", armR: [0.3, 0.9], armRK: 1 }, { mood: "tired", lookY: -0.4 }, { mood: "gulp", arms: "head", armK: 0.6 }, { mood: "smile", armR: [0.32, 0.9], armRK: 1 }, { mood: "worry", armR: [0.15, 0.85], armRK: 1 }, { mood: "doubt", lookX: -0.5 }, { mood: "frustrated", arms: "chest", armK: 1 }, { mood: "proud", armL: [-0.3, 0.9], armLK: 1 }, { mood: "terrified", arms: "head", armK: 1, sweat: 0.4 }, { mood: "smile", armR: [0.3, 0.92], armRK: 1 }, { mood: "worry", lookY: 0.4 }, { mood: "laugh", armL: [-0.32, 0.9], armLK: 1 }][i];
      return <Person key={"fa" + i} p={[x, 1.0, FP[i][1]]} h={i === 2 || i === 6 ? 1.4 : 2.2} look={i === 2 || i === 6 ? { ...lk, headdress: undefined } : lk} f={f + i * 5} pose={ps as never} />; })}
    {/* luggage, kit bags and a bench in the foreground */}
    {[[-13, 7.4, 0.3], [-11.2, 8.0, -0.4], [4.4, 7.6, 0.5], [6.4, 8.2, -0.2], [-6.5, 8.4, 0.2]].map(([x, z, r], i) => <Crate key={"l" + i} p={[x, 1.42, z]} s={[1.1, 0.8, 0.6]} color={["#7a4a2a", "#5a3a22", "#8a6a42"][i % 3]} rotY={r} />)}
    <Box p={[11, 1.45, 7.6]} s={[4, 0.15, 0.9]} color="#6a4a2a" line={2} />{[9.4, 12.6].map((x) => <Box key={x} p={[x, 1.2, 7.6]} s={[0.15, 0.45, 0.8]} color="#2b3350" line={1} />)}
    {/* station building behind the tracks */}
    <group position={[0, 0, -22]}><Box p={[0, 7, 0]} s={[60, 14, 6]} color="#c8a888" />{Array.from({ length: 11 }, (_, i) => <Box key={i} p={[-25 + i * 5, 7, 3.05]} s={[2, 4, 0.06]} color="#2a3550" line={2} />)}
      <CanvasPlane p={[0, 12, 3.1]} s={[16, 2]} px={[1280, 160]} frame="#f6efd9" draw={(c, W, H) => { c.fillStyle = "#1d3f8a"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = "900 104px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("GARE DE L'EST", W / 2, H / 2 + 4); }} /></group>
    {[-16, 16].map((x, i) => <NFlag key={x} p={[x, 1, 4.2]} n="fr" f={f + i * 12} h={5} s={1.4} />)}
    {cam ?? <Cam t={0} keys={[{ t: 0, pos: [-2, 7.4, 20], look: [-2, 1.6, 1], fov: 50 }, { t: 9, pos: [-2, 7.4, 20], look: [-2, 1.6, 1], fov: 50 }]} />}
  </>);
};

// natural rain: three depth layers of short streaks (random length / brightness / thickness), slight wind slant, falls every frame
export const Rain: React.FC<{ f: number; n?: number; wind?: number; W?: number; H?: number }> = ({ f, n = 420, wind = 0.16, W = 1280, H = 720 }) => {
  const drops = useMemo(() => { let s = 12345; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    return Array.from({ length: n }, () => { const z = r(), layer = z < 0.55 ? 0 : z < 0.88 ? 1 : 2; return { x: r() * (W + 200) - 100, y: r() * H, layer, len: [10, 22, 46][layer] * (0.6 + r() * 0.8), sp: [16, 26, 42][layer] * (0.85 + r() * 0.3), o: [0.16, 0.28, 0.38][layer] * (0.5 + r() * 0.7), w: [0.8, 1.3, 2.2][layer] * (0.8 + r() * 0.4) }; }); }, [n, W, H]);
  return <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {drops.map((d, i) => { const y = (d.y + f * d.sp) % (H + 80) - 40, x = d.x + (y + 40) * wind; return <line key={i} x1={x} y1={y} x2={x - d.len * wind} y2={y - d.len} stroke={`rgba(215,225,255,${d.o})`} strokeWidth={d.w} strokeLinecap="round" />; })}
  </svg>;
};
// rain splashes on a floor strip (3D): tiny crowns that pop and fade, staggered
export const Splashes: React.FC<{ f: number; x0: number; x1: number; z0: number; z1: number; y: number; n?: number }> = ({ f, x0, x1, z0, z1, y, n = 70 }) => {
  const pts = useMemo(() => { let s = 777; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); return Array.from({ length: n }, () => ({ x: x0 + r() * (x1 - x0), z: z0 + r() * (z1 - z0), ph: r() * 18 })); }, [n, x0, x1, z0, z1]);
  const geo = useMemo(() => new THREE.RingGeometry(0.6, 1, 14), []);
  return <>{pts.map((p, i) => { const k = ((f + p.ph) % 18) / 18; return <mesh key={i} geometry={geo} position={[p.x, y + 0.01, p.z]} rotation={[-Math.PI / 2, 0, 0]} scale={0.05 + k * 0.22}><meshBasicMaterial color="#d8e4ff" transparent opacity={0.4 * (1 - k)} depthWrite={false} /></mesh>; })}</>;
};

const BG = ["#888", "#5a4250", "#ff9a50", "#bcd8f0", "#cfe2ff", "#cfe2ff", "#cfe2ff"];
const TITLES = ["", "1 · Parit (hook)", "10 · Tong mesiu Balkan", "22 · Rencana Schlieffen", "24-25 · Sarajevo 1914", "50 · Berlin merayakan perang", "53 · Kereta ke front"];
export const WW1Still: React.FC<{ s?: number; label?: boolean }> = ({ s = 1, label = true }) => {
  const f = useCurrentFrame() + 40;
  return (<AbsoluteFill>
    <Scene first start={0} end={1} bg={BG[s]}>{() => <>
      {s === 1 ? <S1Trench f={f} /> : s === 2 ? <S10Keg f={f} /> : s === 3 ? <S22Map f={f} /> : s === 4 ? <S24Sarajevo f={f} /> : s === 5 ? <S50Berlin f={f} /> : <S53Station f={f} />}
    </>}</Scene>
    {s === 1 ? <AbsoluteFill><Rain f={f} /></AbsoluteFill> : null}
    {label ? <div style={{ position: "absolute", left: 18, top: 14, padding: "4px 14px", background: "rgba(10,12,26,.72)", color: "#fff", font: "800 26px Inter, Arial", borderRadius: 8 }}>{TITLES[s]}</div> : null}
  </AbsoluteFill>);
};
