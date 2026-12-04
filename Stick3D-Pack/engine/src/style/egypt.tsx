// EGYPT kit (ramesses): hieroglyph walls, papyrus columns, braziers with real light, lion bed, gold throne, pylon gate, palms, dunes,
// dagger, Eye of Horus amulet, mummy (wrap progress + face: calm / screaming), sarcophagus, CT scanner + X-ray screen, canopic jars, linen rolls.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, Cyl, Ball, CanvasPlane, INK } from "./toon";
import { V3 } from "./kit";
import { Glow } from "./props";
import { Extrude } from "./extra";

const glyphs = (g: CanvasRenderingContext2D, x: number, y: number, s: number, k: number, ink: string) => {
  g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = Math.max(2, s * 0.08); const t = k % 7;
  if (t === 0) { g.beginPath(); g.ellipse(x, y, s * 0.35, s * 0.18, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, s * 0.08, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - s * 0.1, y + s * 0.18); g.lineTo(x - s * 0.2, y + s * 0.4); g.stroke(); } // eye
  else if (t === 1) { g.beginPath(); g.arc(x, y - s * 0.22, s * 0.14, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, y - s * 0.08); g.lineTo(x, y + s * 0.4); g.moveTo(x - s * 0.22, y); g.lineTo(x + s * 0.22, y); g.stroke(); } // ankh
  else if (t === 2) { g.beginPath(); g.ellipse(x, y, s * 0.22, s * 0.15, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + s * 0.15, y - s * 0.08); g.lineTo(x + s * 0.32, y - s * 0.22); g.stroke(); g.beginPath(); g.moveTo(x - s * 0.05, y + s * 0.15); g.lineTo(x - s * 0.08, y + s * 0.38); g.moveTo(x + s * 0.05, y + s * 0.15); g.lineTo(x + s * 0.06, y + s * 0.38); g.stroke(); } // bird
  else if (t === 3) { for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x - s * 0.3, y - s * 0.2 + i * s * 0.2); for (let j = 0; j < 4; j++) g.lineTo(x - s * 0.3 + (j + 0.5) * s * 0.15, y - s * 0.2 + i * s * 0.2 + (j % 2 ? 0.06 : -0.06) * s); g.stroke(); } } // water
  else if (t === 4) { g.beginPath(); g.arc(x, y, s * 0.2, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, s * 0.05, 0, 7); g.fill(); } // sun
  else if (t === 5) { g.fillRect(x - s * 0.06, y - s * 0.35, s * 0.12, s * 0.7); g.beginPath(); g.moveTo(x - s * 0.25, y - s * 0.35); g.lineTo(x + s * 0.25, y - s * 0.35); g.stroke(); } // pillar
  else { g.beginPath(); g.moveTo(x - s * 0.3, y + s * 0.3); g.quadraticCurveTo(x, y - s * 0.5, x + s * 0.3, y + s * 0.3); g.stroke(); } // reed
};
const texCache = new Map<string, THREE.CanvasTexture>();
// sandstone wall with painted registers of hieroglyphs + coloured frieze
export function hieroTex(a: string, ink: string, rep: [number, number], band = true) {
  const key = [a, ink, rep.join(), band].join("|"); const hit = texCache.get(key); if (hit) return hit;
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!; g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(0,0,0,.06)"; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % 256, (i * 53) % 256, 30, 4);
  if (band) { const cols = ["#1f5fbf", "#c0392b", "#e8b830", "#2fa37a"]; cols.forEach((cc, i) => { g.fillStyle = cc; g.fillRect(0, i * 7, 256, 6); }); }
  g.strokeStyle = "rgba(60,30,10,.5)"; g.lineWidth = 2; for (let r = 0; r < 3; r++) { g.beginPath(); g.moveTo(0, 40 + r * 72); g.lineTo(256, 40 + r * 72); g.stroke(); }
  let k = 3; for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { glyphs(g, 22 + i * 42, 76 + r * 72, 44, k, ink); k = (k * 7 + 3) % 31; }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texCache.set(key, t); return t;
}
export const HieroWall: React.FC<{ p: V3; s: [number, number]; rot?: V3; a?: string; ink?: string; unit?: number; cast?: boolean }> = ({ p, s, rot = [0, 0, 0], a = "#d9b98a", ink = "#5a2e18", unit = 3.2, cast }) => {
  const tex = hieroTex(a, ink, [s[0] / unit, s[1] / unit]);
  return <mesh position={p} rotation={rot} receiveShadow castShadow={cast}><planeGeometry args={s} /><meshLambertMaterial map={tex} shadowSide={THREE.DoubleSide} /></mesh>;
};
export const Column: React.FC<{ p: V3; h?: number; r?: number; color?: string }> = ({ p, h = 8, r = 0.55, color = "#d9b98a" }) => (
  <group position={p}><Cyl p={[0, 0.2, 0]} rt={r * 1.4} h={0.4} color="#c9a876" /><Cyl p={[0, h / 2, 0]} rt={r * 0.92} rb={r} h={h} color={color} />
    {[0.25, 0.6].map((k) => <Cyl key={k} p={[0, h * k, 0]} rt={r * 0.95} h={0.25} color={k < 0.5 ? "#1f5fbf" : "#c0392b"} line={2} />)}
    <Cyl p={[0, h + 0.45, 0]} rt={r * 1.9} rb={r * 0.95} h={0.9} color="#2fa37a" /><Box p={[0, h + 1.05, 0]} s={[r * 3.6, 0.3, r * 3.6]} color="#c9a876" /></group>
);
// brazier: real warm point light + flickering flame
export const Brazier: React.FC<{ p: V3; t: number; h?: number; on?: number; seed?: number }> = ({ p, t, h = 2.2, on = 1, seed = 0 }) => {
  const fl = 0.85 + 0.15 * Math.sin(t * 17 + seed) * Math.sin(t * 7.3 + seed * 2);
  return (<group position={p}><Cyl p={[0, h / 2, 0]} rt={0.08} rb={0.16} h={h} color="#3b2a1e" line={2} /><Cyl p={[0, h + 0.15, 0]} rt={0.5} rb={0.25} h={0.35} color="#c9a24a" />
    {on > 0 ? <><CanvasPlane p={[0, h + 0.75, 0]} s={[0.9, 1.2]} px={[64, 96]} face additive draw={(c, W, H) => { c.clearRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H * 0.72, 2, W / 2, H * 0.6, W * 0.55); g.addColorStop(0, "rgba(255,250,200,1)"); g.addColorStop(0.4, "rgba(255,170,40,.9)"); g.addColorStop(1, "rgba(255,60,0,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(W / 2, H * (0.05 + 0.08 * Math.sin(t * 11 + seed))); c.quadraticCurveTo(W * 0.95, H * 0.6, W / 2, H); c.quadraticCurveTo(W * 0.05, H * 0.6, W / 2, H * 0.05); c.fill(); }} />
      <Glow p={[0, h + 0.6, 0.2]} r={2.4} color="rgba(255,170,60,1)" o={0.55 * fl * on} /><pointLight position={[0, h + 0.8, 0]} intensity={14 * fl * on} distance={13} decay={1.1} color="#ff9a40" /></> : null}</group>);
};
export const LionBed: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}><Box p={[0, 0.95, 0]} s={[3.6, 0.3, 1.5]} color="#c9a24a" /><Box p={[0, 1.18, 0]} s={[3.4, 0.2, 1.3]} color="#f2ead8" line={2} /><Box p={[-1.3, 1.32, 0]} s={[0.7, 0.18, 1.0]} color="#7a2a4a" line={2} />
    {[-1.5, 1.5].map((x) => [-0.6, 0.6].map((z) => <Cyl key={x + "," + z} p={[x, 0.45, z]} rt={0.1} rb={0.16} h={0.9} color="#c9a24a" line={2} />))}
    <Ball p={[1.95, 1.4, 0]} r={0.38} color="#e8b830" /><Ball p={[2.2, 1.35, 0]} r={0.16} color="#c9a24a" /><Box p={[1.85, 0.75, 0]} s={[0.3, 1.0, 0.3]} color="#c9a24a" line={2} /></group>
);
export const GoldThrone: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}><Box p={[0, 0.25, 0]} s={[3.2, 0.5, 2.6]} color="#8a6a2a" /><Box p={[0, 1.1, 0.1]} s={[1.8, 0.3, 1.5]} color="#e8b830" /><Box p={[0, 0.7, 0.1]} s={[1.6, 0.6, 1.3]} color="#c0392b" line={2} />
    <Box p={[0, 2.4, -0.6]} s={[1.8, 2.6, 0.3]} color="#e8b830" /><Box p={[0, 2.4, -0.43]} s={[1.3, 2.0, 0.04]} color="#1f5fbf" line={2} />
    <CanvasPlane p={[0, 3.3, -0.4]} s={[1.6, 0.55]} px={[256, 88]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#e8b830"; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(W / 2, H / 2, 24, 0, 7); c.fill(); c.stroke(); for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(W / 2 + sd * 24, H / 2); c.quadraticCurveTo(W / 2 + sd * 90, H * 0.1, W / 2 + sd * 124, H * 0.45); c.quadraticCurveTo(W / 2 + sd * 80, H * 0.6, W / 2 + sd * 24, H * 0.62); c.fill(); c.stroke(); } }} />
    {[-0.95, 0.95].map((x) => <Box key={x} p={[x, 1.5, 0.2]} s={[0.22, 0.6, 1.3]} color="#e8b830" line={2} />)}</group>
);
// temple pylon (two sloped towers + gate) facing +z, centred on p
export const Pylon: React.FC<{ p: V3; w?: number; h?: number; color?: string }> = ({ p, w = 24, h = 14, color = "#d9b98a" }) => (
  <group position={p}>{[-1, 1].map((sd) => { const x0 = sd * (w * 0.27); return <group key={sd} position={[x0, 0, 0]}>
      <Extrude pts={[[-w * 0.22, 0], [w * 0.22, 0], [w * 0.18, h], [-w * 0.18, h]]} depth={4} color={color} line={4} />
      <mesh position={[0, h / 2, 2.02]} receiveShadow><planeGeometry args={[w * 0.4, h * 0.94]} /><meshLambertMaterial map={hieroTex("#d9b98a", "#7a3b22", [2, 3], false)} /></mesh>
      <Cyl p={[0, h + 3, 2.4]} rt={0.12} h={6} color="#6b4a2b" line={1} /><CanvasPlane p={[0.7, h + 5.2, 2.4]} s={[1.4, 0.8]} px={[64, 36]} double draw={(c, W, H) => { c.fillStyle = sd < 0 ? "#c0392b" : "#1f5fbf"; c.fillRect(0, 0, W, H); }} /></group>; })}
    <Box p={[0, h * 0.42, 0]} s={[w * 0.12, h * 0.84, 3.6]} color="#c9a876" /><Box p={[0, h * 0.3, 1.9]} s={[w * 0.08, h * 0.6, 0.1]} color="#2a1a10" line={3} />
    <Box p={[0, h * 0.68, 1.95]} s={[w * 0.11, 0.6, 0.12]} color="#e8b830" line={2} /></group>
);
export const Palm: React.FC<{ p: V3; h?: number; lean?: number; seed?: number }> = ({ p, h = 7, lean = 0.12, seed = 1 }) => (
  <group position={p} rotation={[0, seed * 1.7, lean]}>{Array.from({ length: 7 }, (_, i) => <Cyl key={i} p={[0, (i + 0.5) * h / 7, 0]} rt={0.22 - i * 0.012} rb={0.28 - i * 0.012} h={h / 7} color={i % 2 ? "#8a6a42" : "#7a5a36"} line={2} />)}
    {Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2; return <group key={"f" + i} position={[0, h, 0]} rotation={[0, a, -0.5]}><Extrude pts={[[0, 0], [1.2, 0.35], [2.8, 0.1], [3.4, -0.6], [2.6, -0.15], [1.2, -0.12]]} depth={0.05} color={i % 2 ? "#3d9a45" : "#2f8a3a"} line={2} /></group>; })}</group>
);
export const Dunes: React.FC<{ z?: number; color?: [string, string] }> = ({ z = -120, color = ["#e8c27a", "#d9ad62"] }) => (
  <>{Array.from({ length: 9 }, (_, i) => <Ball key={i} p={[-150 + i * 38, -3, z - (i % 3) * 14]} r={1} color={color[i % 2]} ink={0} s={[34 + (i * 13) % 20, 6 + (i * 7) % 7, 16]} />)}</>
);
export const Dagger: React.FC<{ p: V3; rot?: V3; s?: number }> = ({ p, rot = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={rot} scale={s}><Extrude pts={[[0, 0], [0.09, 0.08], [0.06, 1.1], [0, 1.35], [-0.06, 1.1], [-0.09, 0.08]]} depth={0.03} color="#dfe6ef" line={2} />
    <Box p={[0, -0.02, 0]} s={[0.42, 0.08, 0.1]} color="#e8b830" line={2} /><Cyl p={[0, -0.28, 0]} rt={0.05} h={0.45} color="#5a3a22" line={2} /><Ball p={[0, -0.52, 0]} r={0.08} color="#e8b830" ink={0.02} /></group>
);
export const EyeOfHorus: React.FC<{ p: V3; s?: number; glow?: number; rot?: V3; face?: boolean }> = ({ p, s = 1, glow = 1, rot, face }) => (
  <><CanvasPlane p={p} rot={rot} face={face} s={[0.9 * s, 0.6 * s]} px={[180, 120]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#2f6fd0"; c.strokeStyle = "#e8b830"; c.lineWidth = 10; c.beginPath(); c.ellipse(W * 0.5, H * 0.42, W * 0.32, H * 0.2, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = "#0b0d1a"; c.beginPath(); c.arc(W * 0.5, H * 0.42, H * 0.12, 0, 7); c.fill(); c.strokeStyle = "#e8b830"; c.beginPath(); c.moveTo(W * 0.16, H * 0.18); c.quadraticCurveTo(W * 0.5, H * 0.02, W * 0.86, H * 0.18); c.stroke();
    c.beginPath(); c.moveTo(W * 0.42, H * 0.62); c.lineTo(W * 0.38, H * 0.95); c.stroke(); c.beginPath(); c.moveTo(W * 0.58, H * 0.62); c.quadraticCurveTo(W * 0.72, H * 0.9, W * 0.86, H * 0.72); c.quadraticCurveTo(W * 0.9, H * 0.62, W * 0.8, H * 0.66); c.stroke(); }} />
    {glow > 0 ? <Glow p={[p[0], p[1], p[2] + 0.05]} r={1.2 * s} color="rgba(120,180,255,1)" o={0.6 * glow} /> : null}</>
);
// lying mummy along x (head at +x). wrap 0..1 = neck linen coverage, face: "calm" | "scream" | "king" (gold), goat = goatskin wrapping
export const Mummy: React.FC<{ p: V3; rotY?: number; s?: number; wrap?: number; face?: "calm" | "scream" | "king"; goat?: boolean; gash?: number; xray?: boolean }> = ({ p, rotY = 0, s = 1, wrap = 1, face = "calm", goat, gash = 0, xray }) => {
  const tex = useMemo(() => { const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d")!; g.fillStyle = goat ? "#8a6a42" : "#e6dcc2"; g.fillRect(0, 0, 256, 64);
    if (goat) { g.strokeStyle = "rgba(40,24,10,.5)"; g.lineWidth = 2; for (let i = 0; i < 260; i++) { const x = (i * 37) % 256, y = (i * 19) % 64; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + 7); g.stroke(); } }
    else { g.strokeStyle = "rgba(120,100,70,.55)"; g.lineWidth = 3; for (let i = -10; i < 30; i++) { g.beginPath(); g.moveTo(i * 12, 0); g.lineTo(i * 12 + 30, 64); g.stroke(); g.beginPath(); g.moveTo(i * 12 + 30, 0); g.lineTo(i * 12, 64); g.stroke(); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1); t.colorSpace = THREE.SRGBColorSpace; return t; }, [goat]);
  const mat = <meshLambertMaterial map={tex} color={xray ? "#9fe0ff" : "#ffffff"} transparent={xray} opacity={xray ? 0.35 : 1} />;
  return (<group position={p} rotation={[0, rotY, 0]} scale={s}>
    <mesh position={[0, 0.45, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow><cylinderGeometry args={[0.42, 0.3, 3.2, 18]} />{mat}</mesh>
    <mesh position={[-1.75, 0.38, 0]} castShadow><sphereGeometry args={[0.3, 14, 10]} />{mat}</mesh>
    <mesh position={[1.95, 0.52, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.22, 0.26, 0.5, 14]} />{mat}</mesh>
    <mesh position={[2.45, 0.6, 0]} castShadow><sphereGeometry args={[0.42, 18, 14]} />{mat}</mesh>
    {wrap < 1 ? <mesh position={[1.95, 0.52, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.235, 0.275, 0.5 * (1 - wrap), 14]} /><meshLambertMaterial color="#b88a6a" /></mesh> : null}
    {gash > 0 ? <CanvasPlane p={[1.95, 0.53, 0.29]} s={[0.55, 0.3]} px={[110, 60]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = xray ? `rgba(255,60,60,${gash})` : `rgba(120,20,20,${gash})`; c.lineWidth = 8; c.beginPath(); c.moveTo(8, H * 0.6); c.quadraticCurveTo(W / 2, H * 0.3, W - 8, H * 0.55); c.stroke(); }} /> : null}
    <CanvasPlane p={[2.5, 1.045, 0]} rot={[-Math.PI / 2, 0, Math.PI / 2]} s={[0.72, 0.72]} px={[144, 144]} draw={(c, W, H) => { c.clearRect(0, 0, W, H);
      if (face === "king") { c.fillStyle = "#e8b830"; c.beginPath(); c.ellipse(W / 2, H / 2, W * 0.4, H * 0.46, 0, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.fillStyle = INK; c.fillRect(W * 0.28, H * 0.4, 18, 6); c.fillRect(W * 0.6, H * 0.4, 18, 6); c.fillRect(W * 0.4, H * 0.68, 26, 5); return; }
      c.strokeStyle = "rgba(90,60,30,.7)"; c.lineWidth = 6; c.fillStyle = "#2a1a10";
      c.beginPath(); c.ellipse(W * 0.33, H * 0.4, 12, 8, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(W * 0.67, H * 0.4, 12, 8, 0, 0, 7); c.fill();
      if (face === "scream") { c.fillStyle = "#1a0c06"; c.beginPath(); c.ellipse(W / 2, H * 0.72, 22, 30, 0, 0, 7); c.fill(); c.stroke(); } else { c.beginPath(); c.moveTo(W * 0.38, H * 0.72); c.lineTo(W * 0.62, H * 0.72); c.stroke(); } }} />
  </group>);
};
export const Sarcophagus: React.FC<{ p: V3; rotY?: number; open?: number }> = ({ p, rotY = 0, open = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}><Box p={[0, 0.55, 0]} s={[4.2, 1.1, 1.6]} color="#c9a24a" /><Box p={[0, 1.12, 0]} s={[4.0, 0.06, 1.4]} color="#2a1a10" line={1} />
    <group position={[0, 1.2 + open * 0.4, -open * 1.7]} rotation={[open * 0.5, 0, 0]}><Box p={[0, 0.15, 0]} s={[4.2, 0.3, 1.6]} color="#e8b830" /><CanvasPlane p={[1.4, 0.31, 0]} rot={[-Math.PI / 2, 0, -Math.PI / 2]} s={[1.2, 1.0]} px={[120, 100]} draw={(c, W, H) => { c.fillStyle = "#1f5fbf"; c.fillRect(0, 0, W, H); c.fillStyle = "#e8b830"; c.beginPath(); c.ellipse(W / 2, H / 2, W * 0.3, H * 0.42, 0, 0, 7); c.fill(); c.fillStyle = INK; c.fillRect(W * 0.35, H * 0.42, 10, 5); c.fillRect(W * 0.57, H * 0.42, 10, 5); }} /></group></group>
);
export const CTScanner: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <mesh position={[0, 1.9, 0]} castShadow receiveShadow><torusGeometry args={[1.45, 0.55, 18, 40]} /><meshLambertMaterial color="#f2f4f8" /></mesh>
    <mesh position={[0, 1.9, 0]}><torusGeometry args={[1.5, 0.62, 18, 40]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    <Box p={[0, 0.65, 0]} s={[2.4, 1.3, 1.2]} color="#e6e9ef" /><Box p={[0, 1.95, 0.58]} s={[0.5, 0.18, 0.04]} color="#2fd4ff" line={1} />
    <Box p={[3.0, 0.75, 0]} s={[4.6, 0.22, 0.9]} color="#d9dde6" /><Box p={[3.0, 0.4, 0]} s={[1.2, 0.7, 0.7]} color="#b9bfcc" line={2} />
  </group>
);
export const Jar: React.FC<{ p: V3; head?: string; s?: number }> = ({ p, head = "#e8c27a", s = 1 }) => (<group position={p} scale={s}><Cyl p={[0, 0.4, 0]} rt={0.24} rb={0.2} h={0.8} color="#e6dcc2" line={2} /><Ball p={[0, 0.92, 0]} r={0.2} color={head} /></group>);
export const LinenRoll: React.FC<{ p: V3; rot?: V3 }> = ({ p, rot = [Math.PI / 2, 0, 0] }) => (<Cyl p={p} rt={0.16} h={0.55} color="#f2ead8" rot={rot} line={2} />);
