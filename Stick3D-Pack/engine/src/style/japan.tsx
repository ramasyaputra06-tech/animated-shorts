// JAPAN 1945 kit (yamaguchi): wooden houses, station, street clock, B-29, parachutes, atomic flash + cloud (cartoon-safe),
// steam train, office (drafting table, typewriter, window), cherry tree, paper cranes, maps.
import React from "react";
import { Box, Cyl, Ball, CanvasPlane, INK } from "./toon";
import { V3 } from "./kit";
import { Glow } from "./props";
import { Extrude } from "./extra";

export const JpHouse: React.FC<{ p: V3; w?: number; d?: number; h?: number; rotY?: number; wall?: string; roof?: string; lit?: boolean }> = ({ p, w = 4, d = 3.4, h = 2.6, rotY = 0, wall = "#e8dcc0", roof = "#3a3f4d", lit }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, h / 2, 0]} s={[w, h, d]} color={wall} />{[-w / 2 + 0.1, 0, w / 2 - 0.1].map((x) => <Box key={x} p={[x, h / 2, d / 2 + 0.02]} s={[0.12, h, 0.06]} color="#5a3a22" line={2} />)}
    <Box p={[0, 0.25, d / 2 + 0.02]} s={[w, 0.5, 0.06]} color="#5a3a22" line={2} />
    {[-w / 4, w / 4].map((x) => <Box key={x} p={[x, h * 0.55, d / 2 + 0.05]} s={[w * 0.32, h * 0.45, 0.04]} color={lit ? "#ffe6a8" : "#f6efd9"} line={2} />)}
    <Extrude p={[0, h, 0]} rot={[0, Math.PI / 2, 0]} depth={w + 0.9} color={roof} line={3} pts={[[-d / 2 - 0.6, 0], [d / 2 + 0.6, 0], [d / 2 + 0.3, 0.25], [0, h * 0.55], [-d / 2 - 0.3, 0.25]]} />
    <Box p={[0, h + h * 0.55, 0]} s={[w + 1.0, 0.16, 0.3]} color="#2b2f3a" line={2} />
  </group>
);
export const StreetClock: React.FC<{ p: V3; hm: [number, number] }> = ({ p, hm }) => (
  <group position={p}><Cyl p={[0, 1.9, 0]} rt={0.08} h={3.8} color="#2b3350" line={2} />
    <CanvasPlane p={[0, 4.1, 0.05]} s={[1.0, 1.0]} px={[200, 200]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#f6efd9"; c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 8, 0, 7); c.fill(); c.stroke();
      c.lineWidth = 5; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.beginPath(); c.moveTo(W / 2 + Math.sin(a) * 70, H / 2 - Math.cos(a) * 70); c.lineTo(W / 2 + Math.sin(a) * 82, H / 2 - Math.cos(a) * 82); c.stroke(); }
      const hand = (a: number, l: number, w: number) => { c.lineWidth = w; c.lineCap = "round"; c.beginPath(); c.moveTo(W / 2, H / 2); c.lineTo(W / 2 + Math.sin(a) * l, H / 2 - Math.cos(a) * l); c.stroke(); };
      hand(((hm[0] % 12) + hm[1] / 60) / 12 * Math.PI * 2, 46, 10); hand(hm[1] / 60 * Math.PI * 2, 70, 7); c.fillStyle = INK; c.beginPath(); c.arc(W / 2, H / 2, 8, 0, 7); c.fill(); }} /></group>
);
export const Station: React.FC<{ p: V3; name: string }> = ({ p, name }) => (
  <group position={p}><Box p={[0, 2.6, 0]} s={[14, 5.2, 5]} color="#c98a5a" /><Extrude p={[0, 5.2, 0]} rot={[0, Math.PI / 2, 0]} depth={15} color="#2b3350" line={3} pts={[[-3.2, 0], [3.2, 0], [0, 2.2]]} />
    {[-5, -2.5, 0, 2.5, 5].map((x) => <Box key={x} p={[x, 2.0, 2.52]} s={[1.4, 2.4, 0.05]} color="#2a3550" line={2} />)}
    <CanvasPlane p={[0, 4.4, 2.56]} s={[6.5, 1.0]} px={[650, 100]} frame="#f6efd9" draw={(c, W, H) => { c.fillStyle = "#1d3f8a"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = "900 58px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(name, W / 2, H / 2 + 3); }} /></group>
);
export const B29: React.FC<{ p: V3; rotY?: number; s?: number; bank?: number }> = ({ p, rotY = 0, s = 1, bank = 0 }) => (
  <group position={p} rotation={[0, rotY, bank]} scale={s}>
    <Cyl p={[0, 0, 0]} rt={0.45} rb={0.45} h={7} color="#c9ced8" rot={[0, 0, Math.PI / 2]} /><Ball p={[3.6, 0, 0]} r={0.45} color="#9fd4ff" s={[1.2, 1, 1]} /><Cyl p={[-3.9, 0, 0]} rt={0.05} rb={0.42} h={1.0} color="#c9ced8" rot={[0, 0, Math.PI / 2]} />
    <Box p={[0.4, -0.05, 0]} s={[1.5, 0.1, 10.5]} color="#b9bfcc" /><Box p={[-3.6, 0.1, 0]} s={[0.9, 0.08, 3.4]} color="#b9bfcc" /><Box p={[-3.7, 0.8, 0]} s={[0.9, 1.5, 0.08]} color="#b9bfcc" />
    {[-3.4, -1.6, 1.6, 3.4].map((z) => <group key={z}><Cyl p={[0.8, -0.05, z]} rt={0.22} h={0.9} color="#8a90a0" rot={[0, 0, Math.PI / 2]} /><Box p={[1.3, -0.05, z]} s={[0.04, 0.9, 0.12]} color="#2b2f3a" line={1} rot={[0.7, 0, 0]} /></group>)}
  </group>
);
export const Parachute: React.FC<{ p: V3; s?: number; sway?: number }> = ({ p, s = 1, sway = 0 }) => (
  <group position={p} scale={s} rotation={[0, 0, sway]}><mesh position={[0, 1.2, 0]}><sphereGeometry args={[0.9, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshLambertMaterial color="#f2ead8" /></mesh>
    {[-0.8, 0.8].map((x) => <Cyl key={x} p={[x * 0.5, 0.6, 0]} rt={0.01} h={1.3} color="#5a5a5a" line={1} rot={[0, 0, x * 0.6]} />)}<Box p={[0, 0, 0]} s={[0.3, 0.35, 0.3]} color="#6b7280" line={2} /></group>
);
// atomic flash: k 0..1 growth; cartoon-safe glowing sphere + ring + rising cloud column
export const AtomicFlash: React.FC<{ p: V3; k: number; cloud?: number; s?: number; t?: number }> = ({ p, k, cloud = 0, s = 1, t = 0 }) => (
  <group position={p} scale={s}>
    {k > 0 ? <><Glow p={[0, 0, 0]} r={6 + k * 30} color="rgba(255,255,240,1)" o={Math.max(0, 1 - k * 0.6)} /><Glow p={[0, 0, 0]} r={3 + k * 12} color="rgba(255,240,200,1)" o={1} /><Ball p={[0, 0, 0]} r={1 + k * 3} color="#fff7d8" ink={0} /></> : null}
    {cloud > 0 ? <MushroomCloud p={[0, -p[1] / s, 0]} k={cloud} s={0.55} t={t} /> : null}
  </group>
);
export const Shockwave: React.FC<{ p: V3; r: number; o: number }> = ({ p, r, o }) => (o <= 0.01 ? null :
  <mesh position={p} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[Math.max(0.01, r - 0.8), r, 64]} /><meshBasicMaterial color="#fff6e0" transparent opacity={o} depthWrite={false} /></mesh>
);
export const SteamTrain: React.FC<{ p: V3; t: number; cars?: number; rotY?: number }> = ({ p, t, cars = 2, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Cyl p={[1.2, 1.4, 0]} rt={0.75} h={3.4} color="#1b1f2a" rot={[0, 0, Math.PI / 2]} /><Box p={[-1.2, 1.6, 0]} s={[1.8, 2.2, 1.7]} color="#2b2f3a" /><Box p={[-1.2, 2.85, 0]} s={[2.1, 0.2, 1.9]} color="#c0262e" line={2} />
    <Cyl p={[2.4, 2.5, 0]} rt={0.25} rb={0.18} h={0.9} color="#1b1f2a" /><Box p={[0, 0.5, 0]} s={[5.0, 0.4, 1.6]} color="#c0262e" line={2} />
    {[-1.6, -0.4, 0.8, 2.0].map((x) => <Cyl key={x} p={[x, 0.45, 0.85]} rt={0.42} h={0.12} color="#c0262e" rot={[Math.PI / 2, 0, 0]} line={2} />)}
    {Array.from({ length: 5 }, (_, i) => { const u = (t * 0.8 + i * 0.2) % 1; return <Glow key={i} p={[2.4 - u * 3, 3.2 + u * 2.2, 0]} r={0.6 + u * 1.4} color="rgba(240,240,245,1)" o={0.7 * (1 - u)} />; })}
    {Array.from({ length: cars }, (_, i) => <group key={i} position={[-4.4 - i * 4.6, 0, 0]}><Box p={[0, 1.6, 0]} s={[4.2, 2.2, 1.8]} color="#5a3a22" /><Box p={[0, 2.8, 0]} s={[4.4, 0.18, 2.0]} color="#2b2f3a" line={2} />
      {[-1.4, -0.45, 0.5, 1.45].map((x) => <Box key={x} p={[x, 1.9, 0.92]} s={[0.7, 0.6, 0.04]} color="#ffe6a8" line={1} />)}{[-1.4, 1.4].map((x) => <Cyl key={x} p={[x, 0.42, 0.9]} rt={0.36} h={0.1} color="#1b1f2a" rot={[Math.PI / 2, 0, 0]} line={2} />)}</group>)}
  </group>
);
export const Rails: React.FC<{ z: number; x0?: number; x1?: number }> = ({ z, x0 = -80, x1 = 80 }) => (
  <>{[-0.6, 0.6].map((dz) => <Box key={dz} p={[(x0 + x1) / 2, 0.08, z + dz]} s={[x1 - x0, 0.08, 0.1]} color="#6b7280" line={1} />)}{Array.from({ length: Math.round((x1 - x0) / 1.2) }, (_, i) => <Box key={i} p={[x0 + i * 1.2, 0.03, z]} s={[0.25, 0.06, 1.7]} color="#5a3a22" line={0} />)}</>
);
export const CherryTree: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}><Cyl p={[0, 1.4, 0]} rt={0.22} rb={0.32} h={2.8} color="#5a3a2a" /><Cyl p={[0.5, 2.8, 0]} rt={0.1} rb={0.16} h={1.4} color="#5a3a2a" rot={[0, 0, -0.6]} />
    {[[0, 3.6, 0, 1.4], [-1.1, 3.1, 0.3, 1.0], [1.2, 3.3, -0.2, 1.1], [0.3, 4.4, 0.2, 0.9], [-0.6, 4.0, -0.5, 0.8]].map(([x, y, z, r], i) => <Ball key={i} p={[x, y, z]} r={r} color={i % 2 ? "#ffc3d6" : "#ffb0c8"} />)}</group>
);
export const Crane: React.FC<{ p: V3; color?: string; s?: number; rotY?: number }> = ({ p, color = "#e5483f", s = 1, rotY = 0 }) => (
  <group position={p} scale={s} rotation={[0, rotY, 0]}><Extrude pts={[[-0.5, 0], [0, 0.15], [0.5, 0], [0, -0.12]]} depth={0.02} color={color} line={2} />
    <Extrude p={[0, 0.02, 0]} rot={[-Math.PI / 2, 0, 0]} pts={[[0, 0], [0.35, -0.25], [0.15, 0], [0.35, 0.25]]} depth={0.02} color={color} line={2} /></group>
);

/* ================== v2 detailed town (machiya, street dressing, mountains) ================== */
import * as THREE from "three";
import { useMemo } from "react";
import { KawaraRoof, GableEnd } from "./roof";
import { MountainRange } from "./terrain";
const TC = new Map<string, THREE.CanvasTexture>();
const tex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, W: number, H: number) => void, rep: [number, number] = [1, 1]) => {
  const k = key + rep.join(); const hit = TC.get(k); if (hit) return hit; const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TC.set(k, t); return t;
};
// kawara roof tiles: rows of rounded tiles with highlight + shadow
const roofTex = (color: string, rep: [number, number]) => tex("roof" + color, 256, 256, (g, W, H) => {
  g.fillStyle = color; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 32) { const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, "rgba(0,0,0,.35)"); gr.addColorStop(0.35, "rgba(255,255,255,.28)"); gr.addColorStop(0.6, "rgba(255,255,255,.05)"); gr.addColorStop(1, "rgba(0,0,0,.4)"); g.fillStyle = gr; g.fillRect(x, 0, 32, H); }
  for (let y = 0; y < H; y += 32) { g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(0, y + 26, W, 6); g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(0, y, W, 3); }
}, rep);
const plankTex = (a: string, rep: [number, number]) => tex("plank" + a, 128, 256, (g, W, H) => { g.fillStyle = a; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 16) { g.fillStyle = x % 32 ? "rgba(0,0,0,.12)" : "rgba(255,255,255,.06)"; g.fillRect(x, 0, 16, H); g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(x, 0, 2, H); } for (let i = 0; i < 30; i++) { g.strokeStyle = "rgba(0,0,0,.15)"; g.beginPath(); const x = (i * 37) % W, y = (i * 61) % H; g.ellipse(x, y, 3, 9, 0, 0, 7); g.stroke(); } }, rep);
// facade panels: koshi lattice, shoji doors, noren curtain, plaster with beams, upper mushiko windows
const facadeTex = (kind: "koshi" | "shoji" | "noren" | "mushiko" | "plaster", tint: string, label = "") => tex("fac" + kind + tint + label, 256, 256, (g, W, H) => {
  if (kind === "plaster") { g.fillStyle = "#efe6d2"; g.fillRect(0, 0, W, H); g.fillStyle = "rgba(120,100,70,.08)"; for (let i = 0; i < 60; i++) g.fillRect((i * 53) % W, (i * 29) % H, 20, 3); g.fillStyle = "#4a2e18"; g.fillRect(0, 0, W, 10); g.fillRect(0, H - 10, W, 10); g.fillRect(0, 0, 10, H); g.fillRect(W - 10, 0, 10, H); g.fillRect(W / 2 - 5, 0, 10, H); return; }
  if (kind === "mushiko") { g.fillStyle = "#efe6d2"; g.fillRect(0, 0, W, H); g.fillStyle = "#3a2414"; g.fillRect(30, 60, W - 60, H - 120); g.fillStyle = "#efe6d2"; for (let x = 44; x < W - 40; x += 22) g.fillRect(x, 60, 9, H - 120); g.fillStyle = "#4a2e18"; g.fillRect(0, 0, W, 8); g.fillRect(0, H - 8, W, 8); return; }
  if (kind === "koshi") { g.fillStyle = "#1e120a"; g.fillRect(0, 0, W, H); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#7a4a28"); gr.addColorStop(1, "#5a3218"); for (let x = 4; x < W; x += 12) { g.fillStyle = gr; g.fillRect(x, 0, 7, H); g.fillStyle = "rgba(255,230,180,.25)"; g.fillRect(x, 0, 2, H); } g.fillStyle = "#4a2a14"; g.fillRect(0, 0, W, 12); g.fillRect(0, H * 0.55, W, 8); g.fillRect(0, H - 12, W, 12); return; }
  if (kind === "shoji") { g.fillStyle = "#f6eedb"; g.fillRect(0, 0, W, H); g.strokeStyle = "#6b4226"; g.lineWidth = 5; for (let x = 0; x <= W; x += W / 4) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y <= H; y += H / 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } g.fillStyle = "#5a3218"; g.fillRect(0, H - 40, W, 40); g.lineWidth = 12; g.strokeRect(0, 0, W, H); return; }
  // noren: split curtain with a white crest/kanji
  g.fillStyle = "#1e120a"; g.fillRect(0, 0, W, H); g.fillStyle = tint; for (let i = 0; i < 3; i++) g.fillRect(i * W / 3 + 3, 0, W / 3 - 6, H * 0.62); g.fillStyle = "#f6eedb"; g.font = "900 70px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label || "屋", W / 2, H * 0.3); g.fillStyle = "#6b4226"; g.fillRect(0, 0, W, 10);
});
const Panel: React.FC<{ p: V3; s: [number, number]; t: THREE.Texture; rot?: V3 }> = ({ p, s, t, rot = [0, 0, 0] }) => <mesh position={p} rotation={rot} receiveShadow castShadow><planeGeometry args={s} /><meshLambertMaterial map={t} /></mesh>;
// Two-storey Kyoto-style machiya: stone base, wood posts, lattice + shoji + noren ground floor, plaster + mushiko upper floor,
// tiled pent roof between floors, main gable roof with ridge, hanging red lantern, vertical sign board.
export const Machiya: React.FC<{ p: V3; w?: number; rotY?: number; roof?: string; wood?: string; noren?: string; sign?: string; t?: number; lantern?: boolean; storeys?: 1 | 2; kawara?: boolean }> = ({ p, w = 5, rotY = 0, roof = "#3c4656", wood = "#5a3218", noren = "#1f3f7a", sign = "", t = 0, lantern = true, storeys = 2, kawara = true }) => {
  const d = 4, h1 = 2.8, h2 = storeys === 2 ? 2.2 : 0, z = d / 2 + 0.01;
  return (<group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.15, 0]} s={[w + 0.2, 0.3, d + 0.2]} color="#8a8478" line={2} />
    <Box p={[0, (h1 + h2) / 2 + 0.3, 0]} s={[w, h1 + h2, d]} color="#e6dcc6" />
    <Panel p={[-w * 0.25, 0.3 + h1 / 2, z]} s={[w * 0.46, h1]} t={facadeTex("koshi", "", "")} />
    <Panel p={[w * 0.27, 0.3 + h1 * 0.42, z]} s={[w * 0.4, h1 * 0.84]} t={facadeTex("noren", noren, sign.slice(0, 1))} />
    <Panel p={[w * 0.27, 0.3 + h1 * 0.92, z]} s={[w * 0.4, h1 * 0.16]} t={plankTex(wood, [2, 0.3])} />
    {[-w / 2 + 0.08, 0.02, w / 2 - 0.08].map((x) => <Box key={x} p={[x, 0.3 + h1 / 2, z + 0.06]} s={[0.16, h1, 0.14]} color={wood} line={2} />)}
    <Box p={[0, 0.3 + h1, z + 0.06]} s={[w + 0.1, 0.18, 0.16]} color={wood} line={2} />
    {/* pent roof */}
    {kawara ? <KawaraRoof p={[0, 0.3 + h1 + 0.05, z]} o={{ w, d: 0, rise: 0.55, over: 1.05, side: 0.25, sag: 0.06, lift: 0.08, color: roof, single: true }} /> : <>
    <mesh position={[0, 0.3 + h1 + 0.35, z + 0.55]} rotation={[-1.05, 0, 0]} receiveShadow castShadow><planeGeometry args={[w + 0.6, 1.4]} /><meshLambertMaterial map={roofTex(roof, [(w + 0.6) / 1.2, 1.2])} side={THREE.DoubleSide} /></mesh>
    <Box p={[0, 0.3 + h1 + 0.02, z + 1.15]} s={[w + 0.7, 0.1, 0.14]} color="#2b2f3a" line={2} /></>}
    {storeys === 2 ? <><Panel p={[-w * 0.2, 0.3 + h1 + h2 * 0.55, z]} s={[w * 0.5, h2 * 0.8]} t={facadeTex("mushiko", "", "")} /><Panel p={[w * 0.3, 0.3 + h1 + h2 * 0.55, z]} s={[w * 0.36, h2 * 0.8]} t={facadeTex("plaster", "", "")} /></> : null}
    {kawara ? <><KawaraRoof p={[0, 0.3 + h1 + h2, 0]} o={{ w, d, rise: 1.55, color: roof }} />{[-1, 1].map((sd) => <GableEnd key={sd} p={[0, 0.3 + h1 + h2, 0]} o={{ w, d, rise: 1.55, color: roof }} x={sd * (w / 2 + 0.01)} />)}</> : <>
    {/* main gable roof: two tiled slopes + ridge + gable ends */}
    {[-1, 1].map((sd) => <mesh key={sd} position={[0, 0.3 + h1 + h2 + 0.75, sd * (d / 4 + 0.3)]} rotation={[sd * -0.72, 0, 0]} receiveShadow castShadow><planeGeometry args={[w + 0.9, d / 2 / Math.cos(0.72) + 0.8]} /><meshLambertMaterial map={roofTex(roof, [(w + 0.9) / 1.2, 2.2])} side={THREE.DoubleSide} /></mesh>)}
    <Box p={[0, 0.3 + h1 + h2 + 1.55, 0]} s={[w + 1.1, 0.22, 0.34]} color="#2b2f3a" line={2} />{[-1, 1].map((sd) => <Box key={sd} p={[sd * (w / 2 + 0.5), 0.3 + h1 + h2 + 1.72, 0]} s={[0.24, 0.3, 0.4]} color="#2b2f3a" line={2} />)}
    {[-1, 1].map((sd) => <Extrude key={sd} p={[sd * (w / 2 - 0.02), 0.3 + h1 + h2, 0]} rot={[0, Math.PI / 2, 0]} depth={0.05} color="#efe6d2" line={2} pts={[[-d / 2, 0], [d / 2, 0], [0, 1.45]]} />)}
    </>}
    {lantern ? <group position={[w * 0.27, 0.3 + h1 - 0.55, z + 0.45]}><Cyl p={[0, 0.45, 0]} rt={0.02} h={0.3} color="#222" line={1} /><Ball p={[0, 0, 0]} r={0.28} color="#d8352a" s={[1, 1.3, 1]} /><Cyl p={[0, 0.34, 0]} rt={0.14} h={0.08} color="#222" line={1} /><Cyl p={[0, -0.34, 0]} rt={0.14} h={0.08} color="#222" line={1} />
      <Glow p={[0, 0, 0.3]} r={1.1} color="rgba(255,140,90,1)" o={0.45 + 0.08 * Math.sin(t * 3)} /></group> : null}
    {sign ? <CanvasPlane p={[-w / 2 + 0.25, 0.3 + h1 * 0.6, z + 0.55]} rot={[0, 0.25, 0]} s={[0.45, 1.6]} px={[60, 220]} frame="#2b1a10" draw={(c, W, H) => { c.fillStyle = "#e8d3a8"; c.fillRect(0, 0, W, H); c.fillStyle = "#1b1208"; c.font = "900 44px serif"; c.textAlign = "center"; c.textBaseline = "middle"; [...sign].slice(0, 4).forEach((ch, i) => c.fillText(ch, W / 2, 32 + i * 52)); }} /> : null}
  </group>);
};
export const UtilityPole: React.FC<{ p: V3; h?: number }> = ({ p, h = 7 }) => (<group position={p}><Cyl p={[0, h / 2, 0]} rt={0.11} rb={0.15} h={h} color="#6b5a46" line={2} /><Box p={[0, h - 0.5, 0]} s={[2.0, 0.12, 0.12]} color="#4a3c2e" line={2} />{[-0.8, -0.3, 0.3, 0.8].map((x) => <Cyl key={x} p={[x, h - 0.35, 0]} rt={0.05} h={0.2} color="#e6e2d6" line={1} />)}</group>);
// sagging wire between two points (cheap: chain of thin boxes)
export const Wire: React.FC<{ a: V3; b: V3; sag?: number }> = ({ a, b, sag = 0.6 }) => (<>{Array.from({ length: 10 }, (_, i) => { const u0 = i / 10, u1 = (i + 1) / 10, P = (u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(Math.PI * u) * sag, a[2] + (b[2] - a[2]) * u]; const p0 = P(u0), p1 = P(u1); const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2], L = Math.hypot(dx, dy, dz);
  return <mesh key={i} position={[(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2]} rotation={[0, -Math.atan2(dz, dx), Math.atan2(dy, Math.hypot(dx, dz))]}><boxGeometry args={[L, 0.025, 0.025]} /><meshBasicMaterial color="#1b1b22" /></mesh>; })}</>);
export const Pine: React.FC<{ p: V3; s?: number; seed?: number }> = ({ p, s = 1, seed = 1 }) => (<group position={p} scale={s} rotation={[0, seed, 0]}><Cyl p={[0, 1.5, 0]} rt={0.18} rb={0.3} h={3} color="#6b4a32" rot={[0, 0, 0.12]} /><Cyl p={[0.5, 2.6, 0]} rt={0.08} rb={0.12} h={1.6} color="#6b4a32" rot={[0, 0, -0.9]} />
  {[[0.2, 3.3, 0, 1.3], [1.3, 2.9, 0.2, 0.9], [-0.7, 2.6, -0.2, 0.8], [0.4, 4.1, 0.1, 0.9]].map(([x, y, z, r], i) => <Ball key={i} p={[x, y, z]} r={r} color={i % 2 ? "#2f6a3a" : "#3d7a45"} s={[1.5, 0.55, 1.2]} />)}</group>);
export const StoneLantern: React.FC<{ p: V3; on?: number }> = ({ p, on = 0 }) => (<group position={p}><Box p={[0, 0.15, 0]} s={[0.7, 0.3, 0.7]} color="#9a968c" line={2} /><Cyl p={[0, 0.8, 0]} rt={0.14} h={1.0} color="#a8a498" line={2} /><Box p={[0, 1.4, 0]} s={[0.6, 0.2, 0.6]} color="#9a968c" line={2} /><Box p={[0, 1.72, 0]} s={[0.5, 0.45, 0.5]} color="#b3ae9f" line={2} /><Box p={[0, 1.72, 0.26]} s={[0.22, 0.22, 0.02]} color={on ? "#ffd36a" : "#3a3a3a"} line={1} /><Cyl p={[0, 2.05, 0]} rt={0.05} rb={0.5} h={0.3} color="#9a968c" line={2} /><Ball p={[0, 2.25, 0]} r={0.1} color="#9a968c" ink={0.02} /></group>);
export const Cart: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => (<group position={p} rotation={[0, rotY, 0]}><Box p={[0, 0.75, 0]} s={[2.2, 0.12, 1.2]} color="#8a6a42" /><Box p={[0, 1.0, 0.6]} s={[2.2, 0.4, 0.06]} color="#7a5a36" line={2} /><Box p={[0, 1.0, -0.6]} s={[2.2, 0.4, 0.06]} color="#7a5a36" line={2} />{[-0.65, 0.65].map((z) => <Cyl key={z} p={[0, 0.5, z]} rt={0.5} h={0.08} color="#5a3a22" rot={[Math.PI / 2, 0, 0]} line={2} />)}<Box p={[1.8, 0.7, 0.4]} s={[1.6, 0.06, 0.06]} color="#7a5a36" line={1} rot={[0, 0, 0.25]} /><Box p={[1.8, 0.7, -0.4]} s={[1.6, 0.06, 0.06]} color="#7a5a36" line={1} rot={[0, 0, 0.25]} />{[-0.5, 0.2, 0.7].map((x, i) => <Box key={x} p={[x, 1.05, 0]} s={[0.5, 0.45, 0.6]} color={i % 2 ? "#c9a876" : "#b38a5a"} line={2} />)}</group>);
export const WaterBarrel: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}><Cyl p={[0, 0.45, 0]} rt={0.4} h={0.9} color="#7a5232" /><Cyl p={[0, 0.2, 0]} rt={0.42} h={0.06} color="#2b2218" line={1} /><Cyl p={[0, 0.72, 0]} rt={0.42} h={0.06} color="#2b2218" line={1} /><Cyl p={[0, 0.9, 0]} rt={0.36} h={0.02} color="#3a6aa0" line={1} /></group>);
export const Bicycle: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => (<group position={p} rotation={[0, rotY, 0]}>{[-0.6, 0.6].map((x) => <mesh key={x} position={[x, 0.42, 0]}><torusGeometry args={[0.38, 0.035, 6, 24]} /><meshLambertMaterial color="#1b1b22" /></mesh>)}<Box p={[0, 0.62, 0]} s={[1.2, 0.05, 0.05]} color="#2b4a6a" line={1} rot={[0, 0, 0.15]} /><Box p={[-0.15, 0.85, 0]} s={[0.3, 0.06, 0.12]} color="#2b2218" line={1} /><Box p={[0.55, 0.95, 0]} s={[0.06, 0.06, 0.5]} color="#555" line={1} /></group>);
export const Mountains: React.FC<{ z?: number; colors?: string[]; seed?: number }> = ({ z = -150, seed = 3 }) => <MountainRange z={z} seed={seed} />;
export const DirtRoad: React.FC<{ z?: number; w?: number; L?: number }> = ({ z = 1.6, w = 6, L = 80 }) => {
  const t2 = tex("dirt", 256, 256, (g, W, H) => { g.fillStyle = "#b9a17e"; g.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { const x = (i * 97) % W, y = (i * 61 + i * i) % H; g.fillStyle = i % 3 ? "rgba(90,70,50,.18)" : "rgba(255,240,210,.18)"; g.fillRect(x, y, 2 + (i % 4), 2); } g.strokeStyle = "rgba(90,70,50,.25)"; g.lineWidth = 10; for (const y of [70, 180]) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 8, W * 0.6, y - 8, W, y); g.stroke(); } }, [L / 6, w / 6]);
  return <><mesh position={[0, 0.015, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[L, w]} /><meshLambertMaterial map={t2} /></mesh><Box p={[0, 0.06, z - w / 2]} s={[L, 0.12, 0.3]} color="#8a8478" line={1} /><Box p={[0, 0.06, z + w / 2]} s={[L, 0.12, 0.3]} color="#8a8478" line={1} /></>;
};
void useMemo;

/* ================== v3: dense city (instanced), landmarks, garden ================== */
import { useLayoutEffect, useRef } from "react";
const rng = (seed: number) => { let k = seed * 9301 + 49297; return () => { k = (k * 9301 + 49297) % 233280; return k / 233280; }; };
const prismGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => { if (g) return g; const s = new THREE.Shape([new THREE.Vector2(-0.62, 0), new THREE.Vector2(0.62, 0), new THREE.Vector2(0, 0.55)]); g = new THREE.ExtrudeGeometry(s, { depth: 1.1, bevelEnabled: false }); g.translate(0, 0, -0.55); return g; }; })();
// v4 city: instanced 3D houses — facade-textured walls (plaster + dark lattice + windows; kura storehouses white with black base),
// gabled kawara roofs with eave overhang, ridge cap and plaster gable ends. Streets stay free on a grid.
const facadeAtlas = (kind: "machiya" | "kura") => tex("cityfac" + kind, 128, 128, (g, W, H) => {
  if (kind === "kura") { g.fillStyle = "#f4efe4"; g.fillRect(0, 0, W, H); g.fillStyle = "#2a2a30"; g.fillRect(0, H * 0.72, W, H * 0.28); g.strokeStyle = "#f4efe4"; g.lineWidth = 3; for (let x = 0; x < W; x += 16) { g.beginPath(); g.moveTo(x, H * 0.72); g.lineTo(x + 8, H); g.stroke(); } g.fillStyle = "#3a3a40"; g.fillRect(W * 0.42, H * 0.25, W * 0.16, H * 0.16); return; }
  g.fillStyle = "#efe6d2"; g.fillRect(0, 0, W, H); g.fillStyle = "#4a2a14"; g.fillRect(0, H * 0.5, W, H * 0.5);
  for (let x = 4; x < W; x += 8) { g.fillStyle = "#7a4a28"; g.fillRect(x, H * 0.52, 4, H * 0.46); }
  g.fillStyle = "#3a2414"; g.fillRect(W * 0.2, H * 0.14, W * 0.24, H * 0.22); g.fillRect(W * 0.58, H * 0.14, W * 0.24, H * 0.22); g.fillStyle = "#efe6d2"; for (let x = 0; x < 4; x++) { g.fillRect(W * 0.2 + 2 + x * 8, H * 0.14, 3, H * 0.22); g.fillRect(W * 0.58 + 2 + x * 8, H * 0.14, 3, H * 0.22); }
  g.fillStyle = "#4a2a14"; g.fillRect(0, 0, W, 4); g.fillRect(0, H * 0.46, W, 5); });
const cityRoofGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => { if (g) return g;
  const L = 0.62, E = 0.66, R = 0.42, eY = -0.08, pos: number[] = [], uv: number[] = [], idx: number[] = []; let n = 0;
  const quad = (a: number[], b: number[], c: number[], d: number[], ua: number[], ub: number[], uc: number[], ud: number[]) => { pos.push(...a, ...b, ...c, ...d); uv.push(...ua, ...ub, ...uc, ...ud); idx.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; };
  // slopes (group 0, tile texture: u along length x6, v along slope x4)
  quad([-L, R, 0], [L, R, 0], [L, eY, E], [-L, eY, E], [0, 0], [6, 0], [6, 4], [0, 4]); quad([L, R, 0], [-L, R, 0], [-L, eY, -E], [L, eY, -E], [0, 0], [6, 0], [6, 4], [0, 4]);
  // ridge cap
  quad([-L, R + 0.07, -0.06], [L, R + 0.07, -0.06], [L, R + 0.07, 0.06], [-L, R + 0.07, 0.06], [0, 0], [6, 0], [6, 0.2], [0, 0.2]);
  quad([-L, R + 0.07, 0.06], [L, R + 0.07, 0.06], [L, R - 0.01, 0.1], [-L, R - 0.01, 0.1], [0, 0], [6, 0], [6, 0.2], [0, 0.2]); quad([L, R + 0.07, -0.06], [-L, R + 0.07, -0.06], [-L, R - 0.01, -0.1], [L, R - 0.01, -0.1], [0, 0], [6, 0], [6, 0.2], [0, 0.2]);
  const slopeIdx = idx.length;
  // gable ends (group 1, plaster)
  for (const sx of [-0.5, 0.5]) { pos.push(sx, 0, -0.5, sx, 0, 0.5, sx, R - 0.04, 0); uv.push(0, 0, 1, 0, 0.5, 1); idx.push(...(sx < 0 ? [n, n + 1, n + 2] : [n, n + 2, n + 1])); n += 3; }
  g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.addGroup(0, slopeIdx, 0); g.addGroup(slopeIdx, idx.length - slopeIdx, 1); g.computeVertexNormals(); return g; }; })();
const cityTileTex = () => tex("citytile", 64, 64, (g, W, H) => { g.fillStyle = "#8a909a"; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 8) { const gr = g.createLinearGradient(x, 0, x + 8, 0); gr.addColorStop(0, "rgba(0,0,0,.35)"); gr.addColorStop(0.4, "rgba(255,255,255,.3)"); gr.addColorStop(1, "rgba(0,0,0,.4)"); g.fillStyle = gr; g.fillRect(x, 0, 8, H); } for (let y = 0; y < H; y += 16) { g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(0, y + 13, W, 3); } });
export const CityInstanced: React.FC<{ area: [number, number, number, number]; n?: number; seed?: number; block?: number; avoid?: [number, number, number, number][] }> = ({ area, n = 260, seed = 4, block = 3.2, avoid = [] }) => {
  const wallsM = useRef<THREE.InstancedMesh>(null), wallsK = useRef<THREE.InstancedMesh>(null), roofs = useRef<THREE.InstancedMesh>(null);
  const list = useMemo(() => { const r = rng(seed), out: { x: number; z: number; w: number; d: number; h: number; ry: number; kura: boolean; rc: THREE.Color; wc: THREE.Color }[] = [];
    let tries = 0; while (out.length < n && tries < n * 6) { tries++; const gx = Math.floor((area[0] + r() * (area[1] - area[0])) / block) * block, gz = Math.floor((area[2] + r() * (area[3] - area[2])) / block) * block;
      if (Math.abs(gx) % (block * 4) < 0.1 || Math.abs(gz) % (block * 3) < 0.1) continue;
      if (avoid.some(([a, b, c, d]) => gx > a && gx < b && gz > c && gz < d)) continue;
      if (out.some((o) => Math.abs(o.x - gx) < 0.1 && Math.abs(o.z - gz) < 0.1)) continue;
      const kura = r() > 0.86, two = !kura && r() > 0.55, w = block * (0.78 + r() * 0.14), d = block * (0.7 + r() * 0.15), h = kura ? 2.6 : two ? 2.9 : 1.8;
      out.push({ x: gx + block / 2, z: gz + block / 2, w, d, h, ry: r() > 0.5 ? 0 : Math.PI / 2, kura, rc: new THREE.Color(["#5a606a", "#666c76", "#4e5560", "#727780", "#5e5a56"][Math.floor(r() * 5)]), wc: new THREE.Color().setHSL(0.08, 0.15, 0.85 + r() * 0.15) }); }
    return out; }, [JSON.stringify(area), n, seed, block]);
  const nm = list.filter((o) => !o.kura).length, nk = list.length - nm;
  const mats = useMemo(() => ({ wm: new THREE.MeshLambertMaterial({ map: facadeAtlas("machiya") }), wk: new THREE.MeshLambertMaterial({ map: facadeAtlas("kura") }), roof: [new THREE.MeshLambertMaterial({ map: cityTileTex(), side: THREE.DoubleSide }), new THREE.MeshLambertMaterial({ color: "#efe6d2", side: THREE.DoubleSide })] }), []);
  useLayoutEffect(() => { const m = new THREE.Matrix4(), q = new THREE.Quaternion(); let a = 0, b = 0;
    list.forEach((o, i) => { q.setFromEuler(new THREE.Euler(0, o.ry, 0)); m.compose(new THREE.Vector3(o.x, o.h / 2, o.z), q, new THREE.Vector3(o.w, o.h, o.d));
      if (o.kura) wallsK.current!.setMatrixAt(b++, m); else { wallsM.current!.setMatrixAt(a, m); wallsM.current!.setColorAt(a++, o.wc); }
      m.compose(new THREE.Vector3(o.x, o.h, o.z), q, new THREE.Vector3(o.w, o.d, o.d)); roofs.current!.setMatrixAt(i, m); roofs.current!.setColorAt(i, o.rc); });
    [wallsM, wallsK, roofs].forEach((r2) => { if (!r2.current) return; r2.current.instanceMatrix.needsUpdate = true; if (r2.current.instanceColor) r2.current.instanceColor.needsUpdate = true; }); });
  return <><instancedMesh ref={wallsM} args={[new THREE.BoxGeometry(1, 1, 1), mats.wm, Math.max(1, nm)]} castShadow receiveShadow />
    <instancedMesh ref={wallsK} args={[new THREE.BoxGeometry(1, 1, 1), mats.wk, Math.max(1, nk)]} castShadow receiveShadow />
    <instancedMesh ref={roofs} args={[cityRoofGeo(), mats.roof as unknown as THREE.Material, list.length]} castShadow receiveShadow /></>;
};
export const TreesInstanced: React.FC<{ pts: [number, number][]; s?: number; color?: string; seed?: number }> = ({ pts, s = 1, color = "#3d7a45", seed = 2 }) => {
  const crowns = useRef<THREE.InstancedMesh>(null), trunks = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => { const r = rng(seed), m = new THREE.Matrix4(); pts.forEach(([x, z], i) => { const k = s * (0.8 + r() * 0.5);
    m.compose(new THREE.Vector3(x, 1.0 * k, z), new THREE.Quaternion(), new THREE.Vector3(0.25 * k, 2 * k, 0.25 * k)); trunks.current!.setMatrixAt(i, m);
    m.compose(new THREE.Vector3(x, 2.4 * k, z), new THREE.Quaternion(), new THREE.Vector3(1.3 * k, 1.1 * k, 1.3 * k)); crowns.current!.setMatrixAt(i, m); crowns.current!.setColorAt(i, new THREE.Color(color).offsetHSL(0, 0, (r() - 0.5) * 0.12)); });
    trunks.current!.instanceMatrix.needsUpdate = true; crowns.current!.instanceMatrix.needsUpdate = true; if (crowns.current!.instanceColor) crowns.current!.instanceColor.needsUpdate = true; });
  return <><instancedMesh ref={trunks} args={[new THREE.CylinderGeometry(0.5, 0.6, 1, 6), new THREE.MeshLambertMaterial({ color: "#6b4a32" }), pts.length]} castShadow />
    <instancedMesh ref={crowns} args={[new THREE.SphereGeometry(1, 10, 8), new THREE.MeshLambertMaterial(), pts.length]} castShadow receiveShadow /></>;
};
// Hiroshima Prefectural Industrial Promotion Hall (today: the A-Bomb Dome), stylised
export const DomeHall: React.FC<{ p: V3; s?: number; rotY?: number }> = ({ p, s = 1, rotY = 0 }) => (
  <group position={p} scale={s} rotation={[0, rotY, 0]}>
    <Box p={[0, 2.4, 0]} s={[12, 4.8, 6]} color="#c9a27a" /><Box p={[0, 4.9, 0]} s={[12.4, 0.3, 6.4]} color="#8a6a4a" line={2} />
    {Array.from({ length: 10 }, (_, i) => [1.4, 3.4].map((y) => <Box key={i + "," + y} p={[-5.2 + i * 1.15, y, 3.02]} s={[0.6, 1.0, 0.05]} color="#3a4a5a" line={1} />))}
    <Box p={[0, 3.4, 0.5]} s={[4.6, 6.8, 4.6]} color="#d4b08a" /><Cyl p={[0, 7.6, 0.5]} rt={2.0} h={1.6} color="#c9a27a" />
    <mesh position={[0, 8.4, 0.5]} castShadow><sphereGeometry args={[2.0, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshLambertMaterial color="#5f9a86" /></mesh><Ball p={[0, 10.5, 0.5]} r={0.25} color="#5f9a86" ink={0.03} />
    {[-1.4, 0, 1.4].map((x) => <Box key={x} p={[x, 7.6, 2.55]} s={[0.5, 0.9, 0.05]} color="#2a3a4a" line={1} />)}
  </group>
);
export const CastleTower: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}><Box p={[0, 1.5, 0]} s={[9, 3, 9]} color="#8a8478" />
    {[0, 1, 2, 3, 4].map((k) => { const w = 6.4 - k * 1.1, y = 3 + k * 1.9; return <group key={k}><Box p={[0, y + 0.8, 0]} s={[w, 1.6, w]} color={k === 4 ? "#efe6d2" : "#3a2a20"} /><mesh position={[0, y + 1.75, 0]} castShadow><coneGeometry args={[w * 0.82, 0.9, 4, 1]} /><meshLambertMaterial color="#4f5866" /></mesh></group>; })}
    <Box p={[0, 12.8, 0]} s={[1.4, 0.4, 0.3]} color="#c9a24a" line={2} /></group>
);
export const River: React.FC<{ x0: number; x1: number; z: number; w: number; t: number }> = ({ x0, x1, z, w, t }) => {
  const tx = useMemo(() => { const c = document.createElement("canvas"); c.width = 128; c.height = 128; const g = c.getContext("2d")!; g.fillStyle = "#3f7fb8"; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect((i * 37) % 128, (i * 53) % 128, 14, 2); } const t2 = new THREE.CanvasTexture(c); t2.wrapS = t2.wrapT = THREE.RepeatWrapping; t2.repeat.set((x1 - x0) / 6, w / 6); t2.colorSpace = THREE.SRGBColorSpace; return t2; }, [x0, x1, w]);
  tx.offset.x = t * 0.05;
  return <><mesh position={[(x0 + x1) / 2, 0.02, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[x1 - x0, w]} /><meshLambertMaterial map={tx} /></mesh>
    <Box p={[(x0 + x1) / 2, 0.15, z - w / 2]} s={[x1 - x0, 0.3, 0.4]} color="#9a968c" line={1} /><Box p={[(x0 + x1) / 2, 0.15, z + w / 2]} s={[x1 - x0, 0.3, 0.4]} color="#9a968c" line={1} /></>;
};
export const FlatBridge: React.FC<{ p: V3; L: number; rotY?: number }> = ({ p, L, rotY = 0 }) => (<group position={p} rotation={[0, rotY, 0]}><Box p={[0, 0.6, 0]} s={[2.2, 0.3, L]} color="#8a8478" /><Box p={[1.05, 1.0, 0]} s={[0.12, 0.6, L]} color="#6a665e" line={1} /><Box p={[-1.05, 1.0, 0]} s={[0.12, 0.6, L]} color="#6a665e" line={1} />{[-L / 3, 0, L / 3].map((z) => <Box key={z} p={[0, 0.25, z]} s={[1.6, 0.5, 0.5]} color="#6a665e" line={1} />)}</group>);
export const Chimney: React.FC<{ p: V3; h?: number; t?: number }> = ({ p, h = 9, t = 0 }) => (<group position={p}><Cyl p={[0, h / 2, 0]} rt={0.35} rb={0.6} h={h} color="#8a5a42" /><Cyl p={[0, h - 0.3, 0]} rt={0.42} h={0.3} color="#3a2a20" line={1} />{[0, 1, 2].map((i) => { const u = (t * 0.3 + i / 3) % 1; return <Glow key={i} p={[u * 3, h + 0.6 + u * 4, 0]} r={0.8 + u * 2} color="rgba(220,220,225,1)" o={0.5 * (1 - u)} />; })}</group>);
// garden pieces
export const Torii: React.FC<{ p: V3; s?: number; rotY?: number }> = ({ p, s = 1, rotY = 0 }) => (<group position={p} scale={s} rotation={[0, rotY, 0]}>{[-1.6, 1.6].map((x) => <Cyl key={x} p={[x, 2.2, 0]} rt={0.18} rb={0.22} h={4.4} color="#d8352a" />)}<Box p={[0, 3.6, 0]} s={[3.8, 0.25, 0.3]} color="#d8352a" /><Box p={[0, 4.45, 0]} s={[4.8, 0.35, 0.45]} color="#1b1b22" /><Box p={[0, 4.25, 0]} s={[4.4, 0.25, 0.35]} color="#d8352a" /><Box p={[0, 4.0, 0]} s={[0.2, 0.5, 0.25]} color="#d8352a" line={2} /></group>);
export const Pagoda: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (<group position={p} scale={s}><Box p={[0, 0.3, 0]} s={[4, 0.6, 4]} color="#9a968c" />{[0, 1, 2, 3, 4].map((k) => { const w = 3 - k * 0.35, y = 0.6 + k * 1.6; return <group key={k}><Box p={[0, y + 0.6, 0]} s={[w * 0.7, 1.2, w * 0.7]} color={k % 2 ? "#c0392b" : "#a8302a"} /><mesh position={[0, y + 1.35, 0]} castShadow><coneGeometry args={[w * 0.95, 0.55, 4, 1]} /><meshLambertMaterial color="#3c4656" /></mesh></group>; })}<Cyl p={[0, 9.5, 0]} rt={0.06} rb={0.12} h={2.2} color="#c9a24a" line={2} /></group>);
export const ArchBridge: React.FC<{ p: V3; L?: number; rotY?: number }> = ({ p, L = 5, rotY = 0 }) => (<group position={p} rotation={[0, rotY, 0]}>{Array.from({ length: 9 }, (_, i) => { const u = i / 8 - 0.5, y = 0.9 * Math.cos(u * Math.PI) - 0.1; return <Box key={i} p={[u * L, y, 0]} s={[L / 8 + 0.06, 0.16, 1.6]} color="#8a5a32" rot={[0, 0, -Math.sin(u * Math.PI) * 0.5]} line={1} />; })}
  {[-0.85, 0.85].map((z) => Array.from({ length: 5 }, (_, i) => { const u = i / 4 - 0.5; return <Cyl key={z + "," + i} p={[u * L * 0.9, 0.9 * Math.cos(u * Math.PI) + 0.35, z]} rt={0.06} h={0.7} color="#d8352a" line={1} />; }))}
  {[-0.85, 0.85].map((z) => Array.from({ length: 8 }, (_, i) => { const u = (i + 0.5) / 8 - 0.5, y = 0.9 * Math.cos(u * Math.PI) + 0.68; return <Box key={"r" + z + i} p={[u * L * 0.9, y, z]} s={[L * 0.9 / 8 + 0.05, 0.09, 0.09]} color="#d8352a" rot={[0, 0, -Math.sin(u * Math.PI) * 0.5]} line={1} />; }))}</group>);
export const KoiPond: React.FC<{ p: V3; r?: number; t: number }> = ({ p, r = 3.5, t }) => (<group position={p}><mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[r, 40]} /><meshLambertMaterial color="#2f7aa8" /></mesh>
  {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <Ball key={i} p={[Math.cos(a) * r, 0.15, Math.sin(a) * r * 0.95]} r={0.35 + (i % 3) * 0.1} color={i % 2 ? "#9a968c" : "#8a867c"} ink={0.03} s={[1.2, 0.6, 1]} />; })}
  {[0, 1, 2, 3].map((i) => { const a = t * (0.4 + i * 0.1) + i * 1.6, rr = r * (0.35 + i * 0.12); return <Ball key={"k" + i} p={[Math.cos(a) * rr, 0.06, Math.sin(a) * rr]} r={0.16} color={i % 2 ? "#ff8a2a" : "#f6f2e8"} ink={0.02} s={[1.8, 0.4, 0.8]} />; })}
  {[[-1.2, 0.8], [1.6, -1.2], [0.2, 1.8]].map(([x, z], i) => <mesh key={"l" + i} position={[x, 0.05, z]} rotation={[-Math.PI / 2, 0, i]}><circleGeometry args={[0.35, 12, 0, Math.PI * 1.8]} /><meshLambertMaterial color="#3f9a45" /></mesh>)}</group>);
export const BambooFence: React.FC<{ p: V3; L: number; rotY?: number }> = ({ p, L, rotY = 0 }) => (<group position={p} rotation={[0, rotY, 0]}>{Array.from({ length: Math.round(L / 0.22) }, (_, i) => <Cyl key={i} p={[-L / 2 + i * 0.22, 0.75, 0]} rt={0.07} h={1.5} color={i % 3 ? "#c9b46a" : "#b8a35a"} line={1} />)}{[0.5, 1.15].map((y) => <Box key={y} p={[0, y, 0.1]} s={[L, 0.08, 0.08]} color="#5a3a22" line={1} />)}</group>);
export const Hedge: React.FC<{ p: V3; L: number; rotY?: number }> = ({ p, L, rotY = 0 }) => (<group position={p} rotation={[0, rotY, 0]}>{Array.from({ length: Math.round(L / 0.9) }, (_, i) => <Ball key={i} p={[-L / 2 + i * 0.9 + 0.45, 0.5, 0]} r={0.6} color={i % 2 ? "#3d8a45" : "#357a3c"} s={[1, 0.85, 1]} />)}</group>);

/* ================== v5: city street network (matches CityInstanced's free grid lines) ================== */
const roadTex = (kind: "asphalt" | "earth") => tex("road" + kind, 128, 128, (g, W, H) => {
  if (kind === "asphalt") { g.fillStyle = "#5c5f66"; g.fillRect(0, 0, W, H); for (let i = 0; i < 500; i++) { g.fillStyle = i % 2 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.08)"; g.fillRect((i * 37) % W, (i * 71) % H, 2, 2); } g.strokeStyle = "rgba(0,0,0,.12)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 40); g.lineTo(W, 52); g.stroke(); return; }
  g.fillStyle = "#d6cdb6"; g.fillRect(0, 0, W, H); for (let i = 0; i < 500; i++) { g.fillStyle = i % 3 ? "rgba(90,80,60,.16)" : "rgba(255,240,210,.14)"; g.fillRect((i * 37) % W, (i * 71) % H, 3, 2); } g.strokeStyle = "rgba(90,70,50,.22)"; g.lineWidth = 6; g.beginPath(); g.moveTo(W * 0.3, 0); g.lineTo(W * 0.32, H); g.moveTo(W * 0.7, 0); g.lineTo(W * 0.68, H); g.stroke();
});
const Strip: React.FC<{ p: V3; s: [number, number]; rotY?: number; t: THREE.Texture; rep: [number, number]; y?: number }> = ({ p, s, rotY = 0, t, rep }) => {
  const tt = useMemo(() => { const c = t.clone(); c.repeat.set(...rep); c.needsUpdate = true; return c; }, [t, rep[0], rep[1]]);
  return <mesh position={p} rotation={[-Math.PI / 2, 0, rotY]} receiveShadow><planeGeometry args={s} /><meshLambertMaterial map={tt} /></mesh>;
};
export const Tram: React.FC<{ p: V3; rotY?: number }> = ({ p, rotY = 0 }) => (<group position={p} rotation={[0, rotY, 0]}>
  <Box p={[0, 1.15, 0]} s={[6.4, 1.7, 2.1]} color="#2f6a5a" /><Box p={[0, 0.45, 0]} s={[6.4, 0.4, 2.1]} color="#e8dcc0" line={2} /><Box p={[0, 2.1, 0]} s={[6.6, 0.25, 2.2]} color="#3a3f48" line={2} />
  {[-2.4, -1.2, 0, 1.2, 2.4].map((x) => <Box key={x} p={[x, 1.4, 1.06]} s={[0.9, 0.7, 0.04]} color="#ffe6a8" line={1} />)}<Box p={[0, 2.7, 0]} s={[0.06, 1.0, 0.06]} color="#222" line={1} rot={[0, 0, 0.6]} /></group>);
// roads on the grid lines CityInstanced keeps free: main avenues (asphalt, sidewalks, tram rails, poles, trees) + side lanes (packed earth)
export const CityStreets: React.FC<{ area: [number, number, number, number]; block?: number; main?: { x?: number[]; z?: number[] }; t?: number; gaps?: [number, number][] }> = ({ area, block = 3.2, main = { x: [0], z: [-3 * 3.2 * 4] }, t = 0, gaps = [] }) => {
  const xs: number[] = [], zs: number[] = [];
  for (let gx = Math.ceil(area[0] / (block * 4)) * block * 4; gx <= area[1]; gx += block * 4) xs.push(gx + block / 2);
  for (let gz = Math.ceil(area[2] / (block * 3)) * block * 3; gz <= area[3]; gz += block * 3) zs.push(gz + block / 2);
  const isMainX = (x: number) => (main.x ?? []).some((m) => Math.abs(m + block / 2 - x) < 0.1), isMainZ = (z: number) => (main.z ?? []).some((m) => Math.abs(m + block / 2 - z) < 0.1);
  const W = area[1] - area[0], D = area[3] - area[2], cx = (area[0] + area[1]) / 2, cz = (area[2] + area[3]) / 2;
  const asphalt = roadTex("asphalt"), earth = roadTex("earth");
  const segs: [number, number][] = []; { let z0 = area[2]; [...gaps].sort((a, b) => a[0] - b[0]).forEach(([a, b]) => { if (a > z0) segs.push([z0, a]); z0 = Math.max(z0, b); }); if (z0 < area[3]) segs.push([z0, area[3]]); }
  const inGap = (z: number) => gaps.some(([a, b]) => z > a - block && z < b + block);
  const poles: V3[] = [], trees: [number, number][] = [];
  xs.filter(isMainX).forEach((x) => { for (let z = area[2]; z < area[3]; z += 9) { if (inGap(z)) continue; poles.push([x + block * 0.55, 0, z]); trees.push([x - block * 0.55, z + 4.5]); } });
  zs.filter(isMainZ).forEach((z) => { for (let x = area[0]; x < area[1]; x += 9) { poles.push([x, 0, z + block * 0.55]); trees.push([x + 4.5, z - block * 0.55]); } });
  const tramX = area[0] + ((t * 6) % W);
  return (<>
    {xs.map((x) => isMainX(x) ? null : segs.map(([a, b]) => <Strip key={"x" + x + a} p={[x, 0.025, (a + b) / 2]} s={[block * 0.82, b - a]} t={earth} rep={[1, (b - a) / 5]} />))}
    {zs.map((z) => isMainZ(z) || inGap(z) ? null : <Strip key={"z" + z} p={[cx, 0.026, z]} s={[W, block * 0.72]} rotY={0} t={earth} rep={[W / 5, 1]} />)}
    {[...xs.filter(isMainX).flatMap((x) => segs.map(([a, b]) => ({ x, z: (a + b) / 2, along: "z" as const, L: b - a }))), ...zs.filter(isMainZ).map((z) => ({ x: cx, z, along: "x" as const, L: W }))].map(({ x, z, along, L }, i) => {
      const rw = block * 1.05, rot = along === "z" ? 0 : Math.PI / 2;
      return <group key={"m" + i} position={[x, 0, z]} rotation={[0, rot, 0]}>
        <Strip p={[0, 0.04, 0]} s={[rw, L]} t={asphalt} rep={[1, L / 6]} />
        {[-1, 1].map((sd) => <React.Fragment key={sd}><Box p={[sd * (rw / 2 + 0.25), 0.09, 0]} s={[0.5, 0.18, L]} color="#c9c2b2" line={0} /><Box p={[sd * (rw / 2 + 0.02), 0.1, 0]} s={[0.08, 0.2, L]} color="#8a867c" line={0} /></React.Fragment>)}
        {[-0.45, 0.45].map((r) => <Box key={r} p={[r, 0.06, 0]} s={[0.07, 0.04, L]} color="#9aa0a8" line={0} />)}
        {Array.from({ length: Math.floor(L / 4) }, (_, k) => <Box key={"c" + k} p={[0, 0.055, -L / 2 + k * 4 + 2]} s={[0.12, 0.02, 1.6]} color="#e8e2d0" line={0} />)}
      </group>; })}
    {poles.map((p, i) => <UtilityPole key={"p" + i} p={p} h={6} />)}
    <TreesInstanced pts={trees} s={0.65} color="#4a8a45" seed={12} />
    {(main.z ?? []).slice(0, 1).map((m) => <Tram key="tram" p={[tramX, 0, m + block / 2 - 0.45]} />)}
  </>);
};

/* ================== v6: volumetric mushroom cloud (instanced puffs, rolling toroidal cap, fire core, dust skirt) ================== */
export const MushroomCloud: React.FC<{ p: V3; k: number; s?: number; t?: number; fire?: number }> = ({ p, k, s = 1, t = 0, fire }) => {
  const fill = useRef<THREE.InstancedMesh>(null), ink = useRef<THREE.InstancedMesh>(null);
  const N = 260;
  const geo = useMemo(() => new THREE.IcosahedronGeometry(1, 2), []);
  const mats = useMemo(() => ({ fill: new THREE.MeshLambertMaterial({ emissive: new THREE.Color("#6a5a4c"), emissiveIntensity: 0.55 }), ink: new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }) }), []);
  useLayoutEffect(() => {
    const H = 24 * Math.min(1, k * 1.25), capY = H, R = 8.5 * Math.min(1, 0.35 + k), rr = 4.2 * Math.min(1, 0.4 + k), fz = fire ?? Math.max(0, 1 - k * 1.6);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), list: [number, number, number, number, THREE.Color][] = [];
    const smoke = (y: number, top: boolean) => { const base = new THREE.Color("#a89488"), lit = new THREE.Color("#fff6ea"), c = base.clone().lerp(lit, top ? 0.9 : 0.2 + Math.min(0.55, y / (H + 1) * 0.55)); return c; };
    // stem: turbulent column
    for (let i = 0; i < 70; i++) { const u = i / 70, y = u * H * 0.92, a = i * 2.39 + t * 0.4, r0 = 1.4 + u * 1.9 + Math.sin(i * 1.7 + t) * 0.3, ox = Math.cos(a) * r0 * 0.55, oz = Math.sin(a) * r0 * 0.55;
      const c = smoke(y, false); if (u < 0.35) c.lerp(new THREE.Color("#ff8a3a"), fz * (1 - u / 0.35) * 0.9); list.push([ox, y, oz, r0, c]); }
    // toroidal cap rolling outward
    for (let i = 0; i < 26; i++) for (let j = 0; j < 6; j++) { const a = (i / 26) * Math.PI * 2, b = (j / 6) * Math.PI * 2 + t * 0.5, rad = R + rr * Math.cos(b), y = capY + rr * Math.sin(b) * 0.8;
      const c = smoke(y, Math.sin(b) > 0); if (Math.sin(b) < -0.2) c.lerp(new THREE.Color("#5a4a42"), 0.4); if (Math.cos(b) < 0) c.lerp(new THREE.Color("#ff9a4a"), fz * 0.7);
      list.push([Math.cos(a) * rad, y, Math.sin(a) * rad, rr * (0.68 + 0.12 * Math.sin(i * 3.1 + j)), c]); }
    // dome on top
    for (let i = 0; i < 18; i++) { const a = i * 2.4, rad = (i % 3) * R * 0.28; list.push([Math.cos(a) * rad, capY + rr * 0.9 + (2 - i % 3) * 0.8, Math.sin(a) * rad, rr * 0.75, smoke(capY + 5, true)]); }
    // condensation ring around the stem
    const ringK = Math.max(0, Math.min(1, (k - 0.3) * 2.5));
    if (ringK > 0) for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; list.push([Math.cos(a) * (3.4 + ringK * 2.6), H * 0.58 + Math.sin(i * 2.1) * 0.25, Math.sin(a) * (3.4 + ringK * 2.6), 1.5 * ringK, new THREE.Color("#ece6da")]); }
    // ground dust skirt
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2 + i * 0.1, rad = 4 + k * 14 + Math.sin(i * 2.3) * 2; list.push([Math.cos(a) * rad, 0.6 + (i % 3) * 0.5, Math.sin(a) * rad, 1.6 + (i % 4) * 0.5, new THREE.Color("#9a8670")]); }
    list.slice(0, N).forEach(([x, y, z, r, c], i) => { m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(r, r * 0.92, r)); fill.current!.setMatrixAt(i, m); fill.current!.setColorAt(i, c);
      m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(r * 1.06, r * 0.98, r * 1.06)); ink.current!.setMatrixAt(i, m); });
    fill.current!.count = ink.current!.count = Math.min(N, list.length); fill.current!.instanceMatrix.needsUpdate = true; ink.current!.instanceMatrix.needsUpdate = true; if (fill.current!.instanceColor) fill.current!.instanceColor.needsUpdate = true;
  });
  const fz = fire ?? Math.max(0, 1 - k * 1.6), H = 22 * Math.min(1, k * 1.25);
  return (<group position={p} scale={s}>
    <instancedMesh ref={ink} args={[geo, mats.ink, N]} /><instancedMesh ref={fill} args={[geo, mats.fill, N]} castShadow />
    <directionalLight position={[10, 30, 60]} intensity={0.9} color="#fff2dc" /><hemisphereLight args={["#fff6ea", "#8a7060", 0.5]} />
    {fz > 0.02 ? <><Glow p={[0, H * 0.15, 3]} r={8} color="rgba(255,150,60,1)" o={0.6 * fz} /><Glow p={[0, H, 6]} r={10} color="rgba(255,170,80,1)" o={0.45 * fz} /><pointLight position={[0, H * 0.5, 6]} intensity={30 * fz} distance={80} decay={1} color="#ffa050" /></> : null}
  </group>);
};
