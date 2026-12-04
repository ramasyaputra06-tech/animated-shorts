// PIG WAR kit (San Juan Island 1859): expressive 3D toon pig, flags, log cabin, fences, potato patch, cannon, army tents, grave.
import React from "react";
import * as THREE from "three";
import { Box, Cyl, Ball, CanvasPlane, Shadow, INK } from "./toon";
import { V3 } from "./kit";

export type PigMood = "happy" | "hungry" | "chew" | "shock" | "dead" | "smug" | "guilty" | "angel" | "proud" | "sad";
const PINK = "#f4a6b4", PINK2 = "#e88598", SNOUT = "#f7b9c4";

// pig, forward = +x local. walk = leg phase (rad), mood drives eyes/brows/mouth, lie = fall over on side (0..1), ghost = white angel with halo
export const Pig: React.FC<{ p: V3; rotY?: number; s?: number; t?: number; walk?: number; mood?: PigMood; lookX?: number; lookY?: number; lie?: number; ghost?: boolean; chew?: number; headTilt?: number; shadow?: boolean }> = ({ p, rotY = 0, s = 1, t = 0, walk = 0, mood = "happy", lookX = 0, lookY = 0, lie = 0, ghost = false, chew = 0, headTilt = 0, shadow = true }) => {
  const body = ghost ? "#f4f6ff" : PINK, dark = ghost ? "#d8def5" : PINK2, snout = ghost ? "#ffffff" : SNOUT;
  const sw = Math.sin(walk), breathe = 1 + Math.sin(t * 3) * 0.015, dead = mood === "dead";
  const eyeS = mood === "shock" ? 1.45 : mood === "hungry" ? 1.2 : 1, pup = mood === "shock" ? 0.45 : 1;
  const lid = mood === "smug" ? 0.45 : mood === "guilty" || mood === "sad" ? 0.35 : mood === "chew" ? 0.25 : 0;
  const brow = { happy: [0.06, 0.15], hungry: [0.1, -0.25], chew: [0.04, 0.1], shock: [0.2, -0.35], dead: [0, 0], smug: [0.0, 0.35], guilty: [0.06, -0.45], angel: [0.08, -0.2], proud: [0.04, 0.3], sad: [0.04, -0.5] }[mood];
  const legRot = (k: number) => (dead ? 0 : sw * 0.45 * k);
  const bob = dead ? 0 : Math.abs(Math.cos(walk)) * 0.05 + (ghost ? Math.sin(t * 2.2) * 0.12 : 0);
  return (
    <group position={p} rotation={[0, rotY, 0]} scale={s}>
      {shadow && !ghost ? <Shadow p={[0, 0.02, 0]} r={0.95} o={0.4} /> : null}
      <group rotation={[lie * Math.PI / 2, 0, 0]} position={[0, bob + lie * 0.35, lie * 0.1]}>
        <group scale={[1, breathe, breathe]}>
          <Ball p={[0, 0.82, 0]} r={0.62} color={body} s={[1.32, 0.95, 0.92]} ink={0.05} />
          <Ball p={[-0.25, 0.5, 0]} r={0.4} color={dark} s={[1.6, 0.5, 1.2]} ink={0} />
        </group>
        {/* legs */}
        {[[0.48, 0.3, 1], [0.48, -0.3, -1], [-0.48, 0.3, -1], [-0.48, -0.3, 1]].map(([x, z, k], i) => (
          <group key={i} position={[x, 0.5, z]} rotation={[0, 0, legRot(k)]}>
            <Cyl p={[0, -0.24, 0]} rt={0.12} rb={0.11} h={0.5} color={body} line={2} />
            <Cyl p={[0, -0.47, 0]} rt={0.11} rb={0.11} h={0.08} color={ghost ? "#c8cde4" : "#6a4040"} line={1} />
          </group>))}
        {/* curly tail */}
        <group position={[-0.8, 0.98, 0]} rotation={[0, 0, Math.sin(t * 6) * 0.3]}>
          <mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.1, 0.035, 8, 16, Math.PI * 1.6]} /><meshLambertMaterial color={dark} /></mesh>
        </group>
        {/* head */}
        <group position={[0.82, 1.05, 0]} rotation={[headTilt, 0, (dead ? -0.2 : 0) + chew * Math.sin(t * 14) * 0.03]}>
          <Ball p={[0, 0, 0]} r={0.52} color={body} ink={0.05} />
          {/* ears */}
          {[1, -1].map((sd) => <group key={sd} position={[0.05, 0.42, sd * 0.28]} rotation={[sd * -0.5, 0, mood === "shock" ? 0.25 : mood === "sad" || mood === "guilty" || dead ? -0.9 : -0.35]}>
            <Cyl p={[0, 0.14, 0]} rt={0.02} rb={0.17} h={0.32} color={dark} line={2} /></group>)}
          {/* snout */}
          <group position={[0.5, -0.1, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <Cyl p={[0, 0, 0]} rt={0.21} rb={0.24} h={0.2} color={snout} line={2} />
          </group>
          {[0.09, -0.09].map((z) => <Ball key={z} p={[0.6, -0.1, z]} r={0.05} color="#7a3a4a" ink={0} s={[0.5, 1.2, 1]} />)}
          {/* eyes */}
          {[0.21, -0.21].map((z) => (
            <group key={z} position={[0.4, 0.17, z]}>
              {dead ? <>
                <Box p={[0.06, 0, 0]} s={[0.03, 0.22, 0.05]} rot={[0.8, 0, 0]} color={INK} line={0} /><Box p={[0.06, 0, 0]} s={[0.03, 0.22, 0.05]} rot={[-0.8, 0, 0]} color={INK} line={0} />
              </> : <>
                <Ball p={[0, 0, 0]} r={0.12 * eyeS} color="#ffffff" ink={0.05} s={[0.6, 1.1, 1]} />
                <Ball p={[0.065 * eyeS, lookY * 0.05 - lid * 0.03, lookX * 0.05]} r={0.055 * pup} color={INK} ink={0} />
                <Ball p={[0.09 * eyeS, 0.03, lookX * 0.05 + 0.02]} r={0.018} color="#ffffff" ink={0} />
                {lid > 0 ? <Box p={[0.05, 0.13 * eyeS - lid * 0.12, 0]} s={[0.1, lid * 0.24 * eyeS, 0.26 * eyeS]} color={body} line={0} /> : null}
              </>}
              <Box p={[0.08, 0.17 * eyeS + brow[0], 0]} s={[0.04, 0.045, 0.2]} rot={[(z > 0 ? -1 : 1) * brow[1], 0, 0]} color={ghost ? "#9aa0c0" : "#6a3040"} line={0} />
            </group>))}
          {/* mouth decal */}
          <CanvasPlane p={[0.47, -0.34, 0]} rot={[0, Math.PI / 2, 0]} s={[0.5, 0.26]} px={[200, 104]} draw={(c, W, H) => {
            c.clearRect(0, 0, W, H); c.strokeStyle = "#5a2030"; c.lineWidth = 9; c.lineCap = "round"; c.fillStyle = "#7a2034";
            const m = mood, o = m === "chew" ? 0.25 + 0.25 * Math.abs(Math.sin(t * 14)) : m === "shock" ? 0.9 : m === "hungry" ? 0.5 : 0;
            if (dead) { c.beginPath(); c.moveTo(40, 40); c.lineTo(160, 40); c.stroke(); c.fillStyle = "#ff7a9a"; c.beginPath(); c.ellipse(120, 62, 18, 26, 0, 0, 7); c.fill(); c.stroke(); return; }
            if (o > 0.05) { c.beginPath(); c.ellipse(W / 2, 40, 46, 10 + o * 40, 0, 0, 7); c.fill(); c.stroke(); if (m === "hungry") { c.fillStyle = "rgba(170,220,255,.9)"; c.beginPath(); c.ellipse(140, 80 + (t * 30) % 20, 8, 14, 0, 0, 7); c.fill(); } return; }
            const curve = m === "guilty" || m === "sad" ? -22 : m === "smug" ? 18 : 30; c.beginPath(); c.moveTo(40, 40 - curve * 0.4); c.quadraticCurveTo(W / 2, 40 + curve, 160, 40 - curve * (m === "smug" ? 1.2 : 0.4)); c.stroke();
          }} />
          {ghost ? <group position={[0, 0.82, 0]} rotation={[Math.PI / 2, 0, 0]}><mesh><torusGeometry args={[0.32, 0.05, 10, 32]} /><meshBasicMaterial color="#ffd84a" toneMapped={false} /></mesh></group> : null}
          {mood === "angel" || ghost ? <pointLight color="#ffe890" intensity={1.2} distance={3} position={[0, 0.9, 0]} /> : null}
        </group>
        {ghost ? [1, -1].map((sd) => <group key={sd} position={[0, 1.25, sd * 0.45]} rotation={[sd * (0.5 + Math.sin(t * 8) * 0.35), 0, 0]}>
          <Ball p={[0, 0, sd * 0.3]} r={0.32} color="#ffffff" s={[0.7, 0.35, 1.1]} ink={0.04} /></group>) : null}
      </group>
    </group>
  );
};

// flags: "uk" (Union Jack) or "us" (1859, 32 stars), waving
export const Flag: React.FC<{ p: V3; kind: "uk" | "us" | "hbc"; t?: number; s?: number; pole?: number; rotY?: number }> = ({ p, kind, t = 0, s = 1, pole = 5, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    <Cyl p={[0, pole / 2, 0]} rt={0.05} rb={0.07} h={pole} color="#d8d2c4" line={2} /><Ball p={[0, pole + 0.08, 0]} r={0.12} color="#e8b830" />
    <CanvasPlane p={[0.95, pole - 0.62, 0]} s={[1.9 + Math.sin(t * 3) * 0.05, 1.1]} px={[380, 220]} double draw={(c, W, H) => {
      if (kind === "us") { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#c0202e"; c.fillRect(0, (i * H) / 13, W, H / 13 + 1); } c.fillStyle = "#1f3478"; c.fillRect(0, 0, W * 0.42, (H * 7) / 13); c.fillStyle = "#fff"; for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) { c.beginPath(); c.arc(10 + k * 18.5, 14 + r * 25, 4, 0, 7); c.fill(); } }
      else if (kind === "uk") { c.fillStyle = "#1f3478"; c.fillRect(0, 0, W, H); c.strokeStyle = "#fff"; c.lineWidth = 34; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, H); c.moveTo(W, 0); c.lineTo(0, H); c.stroke(); c.strokeStyle = "#c0202e"; c.lineWidth = 12; c.stroke(); c.fillStyle = "#fff"; c.fillRect(W / 2 - 30, 0, 60, H); c.fillRect(0, H / 2 - 30, W, 60); c.fillStyle = "#c0202e"; c.fillRect(W / 2 - 18, 0, 36, H); c.fillRect(0, H / 2 - 18, W, 36); }
      else { c.fillStyle = "#c0202e"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = "900 64px Georgia"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("H B C", W / 2, H / 2); }
      // wave shading
      for (let x = 0; x < W; x += 4) { const a = Math.sin(x / 40 - t * 5) * 0.12; c.fillStyle = a > 0 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${-a})`; c.fillRect(x, 0, 4, H); }
      c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(0, 0, W, H);
    }} />
  </group>
);

const plank = (c: CanvasRenderingContext2D, W: number, H: number, base: string) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 26) { c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(0, y, W, 3); for (let k = 0; k < 6; k++) { c.fillStyle = "rgba(60,30,10,.18)"; c.fillRect((k * 97 + y * 3) % W, y + 8, 40, 2); } } };
// log cabin with door, window, chimney and porch
export const Cabin: React.FC<{ p: V3; rotY?: number; s?: number; door?: number; smoke?: number; t?: number }> = ({ p, rotY = 0, s = 1, door = 0, t = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    {Array.from({ length: 7 }, (_, i) => <React.Fragment key={i}>
      <Cyl p={[0, 0.3 + i * 0.55, 2.0]} rt={0.28} h={6.6} color={i % 2 ? "#8a5a32" : "#7a4e2a"} rot={[0, 0, Math.PI / 2]} line={2} />
      <Cyl p={[0, 0.3 + i * 0.55, -2.0]} rt={0.28} h={6.6} color={i % 2 ? "#8a5a32" : "#7a4e2a"} rot={[0, 0, Math.PI / 2]} line={2} />
      <Cyl p={[3.0, 0.55 + i * 0.55, 0]} rt={0.28} h={4.6} color={i % 2 ? "#7a4e2a" : "#8a5a32"} rot={[Math.PI / 2, 0, 0]} line={2} />
      <Cyl p={[-3.0, 0.55 + i * 0.55, 0]} rt={0.28} h={4.6} color={i % 2 ? "#7a4e2a" : "#8a5a32"} rot={[Math.PI / 2, 0, 0]} line={2} />
    </React.Fragment>)}
    <Box p={[0, 1.9, 0]} s={[5.8, 3.8, 3.8]} color="#6a4426" line={0} />
    {/* roof */}
    {[1, -1].map((sd) => <Box key={sd} p={[0, 4.75, sd * 1.25]} s={[7.2, 0.25, 3.2]} rot={[sd * 0.62, 0, 0]} color="#5a4a3a" line={3} />)}
    <Box p={[0, 5.72, 0]} s={[7.3, 0.25, 0.4]} color="#4a3a2a" line={2} />
    {[1, -1].map((sd) => <mesh key={"g" + sd} position={[sd * 3.0, 4.05, 0]} rotation={[0, sd > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}><shapeGeometry args={[(() => { const sh = new THREE.Shape(); sh.moveTo(-2.3, 0); sh.lineTo(2.3, 0); sh.lineTo(0, 1.6); sh.closePath(); return sh; })()]} /><meshLambertMaterial color="#7a4e2a" side={2} /></mesh>)}
    {/* stone chimney */}
    <Box p={[-2.4, 4.6, -1.2]} s={[0.9, 3.6, 0.9]} color="#8a857a" line={3} />
    {/* door + window on the +z face */}
    <CanvasPlane p={[0.9, 1.25, 2.3]} s={[1.3, 2.4]} px={[130, 240]} frame={INK} draw={(c, W, H) => { plank(c, W, H, "#5a3a22"); c.fillStyle = "#e8b830"; c.beginPath(); c.arc(W * 0.8, H * 0.55, 7, 0, 7); c.fill(); }} />
    {door > 0 ? <Box p={[0.9, 1.25, 2.3]} s={[1.3, 2.4, 0.04]} color="#1a120c" line={0} /> : null}
    <CanvasPlane p={[-1.5, 2.2, 2.3]} s={[1.4, 1.1]} px={[140, 110]} frame="#3a2414" draw={(c, W, H) => { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#ffe6a0"); g.addColorStop(1, "#d89a40"); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = "#3a2414"; c.fillRect(W / 2 - 4, 0, 8, H); c.fillRect(0, H / 2 - 4, W, 8); }} />
    {/* porch */}
    <Box p={[0, 0.12, 3.0]} s={[6.4, 0.2, 1.4]} color="#8a6a42" line={2} />
    {[-3, 3].map((x) => <Cyl key={x} p={[x, 1.6, 3.6]} rt={0.1} h={3.0} color="#6a4426" line={2} />)}
    <Box p={[0, 3.15, 3.25]} s={[6.6, 0.15, 1.8]} rot={[-0.18, 0, 0]} color="#5a4a3a" line={2} />
    {/* barrel + axe stump */}
    <Cyl p={[2.4, 0.55, 3.0]} rt={0.38} h={1.0} color="#7a5232" line={2} /><Cyl p={[-2.6, 0.35, 3.3]} rt={0.4} h={0.6} color="#9a7a52" line={2} />
    {void t}
  </group>
);

// rail fence segment from a to b (x/z), ground height fn
export const Fence: React.FC<{ a: [number, number]; b: [number, number]; H?: (x: number, z: number) => number; step?: number }> = ({ a, b, H = () => 0, step = 2.2 }) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / step)), ang = Math.atan2(-dz, dx);
  return (<>{Array.from({ length: n + 1 }, (_, i) => { const x = a[0] + (dx * i) / n, z = a[1] + (dz * i) / n; return <Cyl key={i} p={[x, H(x, z) + 0.7, z]} rt={0.09} h={1.4} color="#7a5a3a" line={2} />; })}
    {Array.from({ length: n }, (_, i) => { const x = a[0] + (dx * (i + 0.5)) / n, z = a[1] + (dz * (i + 0.5)) / n, y = H(x, z); return [0.55, 1.05].map((h) => <Box key={i + "-" + h} p={[x, y + h, z]} s={[L / n + 0.2, 0.1, 0.1]} rot={[0, ang, 0]} color="#8a6a42" line={2} />); })}</>);
};

// potato patch: soil rows with leafy plants; dug = how many plants are uprooted (0..1), potatoes scatter
export const PotatoPatch: React.FC<{ p: V3; rows?: number; len?: number; dug?: number; t?: number }> = ({ p, rows = 5, len = 7, dug = 0, t = 0 }) => (
  <group position={p}>
    <Box p={[0, 0.02, 0]} s={[len + 1, 0.06, rows * 1.1 + 0.6]} color="#5a3a22" line={0} />
    {Array.from({ length: rows }, (_, r) => <React.Fragment key={r}>
      <Cyl p={[0, 0.12, (r - (rows - 1) / 2) * 1.1]} rt={0.32} h={len} color="#6a4428" rot={[0, 0, Math.PI / 2]} line={1} />
      {Array.from({ length: 6 }, (_, k) => { const x = -len / 2 + 0.6 + k * ((len - 1.2) / 5), z = (r - (rows - 1) / 2) * 1.1, gone = (r * 6 + k) / (rows * 6) < dug && r >= rows - 3; return gone ? <React.Fragment key={k}>
        <Ball p={[x + 0.3, 0.18, z + 0.35]} r={0.13} color="#c9a060" s={[1.3, 0.9, 1]} /><Ball p={[x - 0.25, 0.16, z - 0.3]} r={0.11} color="#b88a50" s={[1.2, 0.9, 1]} /><Ball p={[x, 0.15, z]} r={0.22} color="#4a2e18" s={[1, 0.4, 1]} ink={0} />
      </React.Fragment> : <group key={k} position={[x, 0.3, z]} rotation={[0, k * 1.3, Math.sin(t * 1.5 + k + r) * 0.06]}>
        {[0, 1, 2, 3, 4].map((j) => <Ball key={j} p={[Math.cos(j * 1.26) * 0.22, 0.18 + (j % 2) * 0.1, Math.sin(j * 1.26) * 0.22]} r={0.17} color={j % 2 ? "#4f8a32" : "#3f7a2a"} s={[1.2, 0.55, 0.9]} ink={0.03} />)}
        <Ball p={[0, 0.34, 0]} r={0.14} color="#5a9a3a" ink={0.03} />
      </group>; })}
    </React.Fragment>)}
  </group>
);

// 1850s field cannon on wooden carriage; fire = muzzle flash 0..1
export const Cannon: React.FC<{ p: V3; rotY?: number; s?: number; fire?: number; elev?: number }> = ({ p, rotY = 0, s = 1, fire = 0, elev = 0.12 }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    {[0.55, -0.55].map((z) => <group key={z} position={[0, 0.6, z]} rotation={[Math.PI / 2, 0, 0]}><mesh><torusGeometry args={[0.55, 0.07, 8, 24]} /><meshLambertMaterial color="#5a3a22" /></mesh>
      {[0, 1, 2, 3, 4, 5].map((k) => <Box key={k} p={[0, 0, 0]} s={[1.0, 0.06, 0.06]} rot={[0, 0, (k * Math.PI) / 6]} color="#6a4426" line={0} />)}</group>)}
    <Cyl p={[0, 0.6, 0]} rt={0.07} h={1.2} color="#3a2a1a" rot={[Math.PI / 2, 0, 0]} line={1} />
    <Box p={[-1.0, 0.45, 0]} s={[2.2, 0.22, 0.35]} rot={[0, 0, 0.32]} color="#7a5232" line={2} />
    <group position={[0.1, 0.85, 0]} rotation={[0, 0, elev]}>
      <Cyl p={[0.55, 0, 0]} rt={0.16} rb={0.26} h={2.0} color="#2f3238" rot={[0, 0, -Math.PI / 2]} line={2} />
      <Cyl p={[1.56, 0, 0]} rt={0.2} h={0.1} color="#2f3238" rot={[0, 0, -Math.PI / 2]} line={1} />
      {fire > 0 ? <CanvasPlane p={[2.4, 0, 0]} s={[2.2 * fire, 1.4 * fire]} face px={[220, 140]} additive draw={(c, W, H) => { const g = c.createRadialGradient(W * 0.3, H / 2, 4, W * 0.4, H / 2, W * 0.6); g.addColorStop(0, "rgba(255,250,210,1)"); g.addColorStop(0.4, "rgba(255,180,60,.9)"); g.addColorStop(1, "rgba(255,80,0,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H); }} /> : null}
    </group>
    <Ball p={[-0.6, 0.18, 0.9]} r={0.16} color="#22242a" /><Ball p={[-0.35, 0.18, 1.0]} r={0.16} color="#22242a" /><Ball p={[-0.48, 0.42, 0.95]} r={0.16} color="#22242a" />
  </group>
);

// white army wedge tents in rows
export const ArmyTents: React.FC<{ p: V3; n?: number; cols?: number; gap?: number; rotY?: number; color?: string }> = ({ p, n = 6, cols = 3, gap = 3.2, rotY = 0, color = "#ece6d6" }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    {Array.from({ length: n }, (_, i) => { const x = (i % cols) * gap - ((cols - 1) * gap) / 2, z = Math.floor(i / cols) * gap * 1.1; return <group key={i} position={[x, 0, z]}>
      {[1, -1].map((sd) => <Box key={sd} p={[sd * 0.55, 0.75, 0]} s={[0.05, 1.75, 2.2]} rot={[0, 0, sd * 0.56]} color={color} line={2} />)}
      <mesh position={[0, 0, 1.1]}><shapeGeometry args={[(() => { const sh = new THREE.Shape(); sh.moveTo(-1.05, 0); sh.lineTo(1.05, 0); sh.lineTo(0, 1.5); sh.closePath(); return sh; })()]} /><meshLambertMaterial color="#d8d0bc" side={2} /></mesh>
      <Box p={[0, 0.7, 1.12]} s={[0.35, 1.3, 0.02]} color="#3a3428" line={0} />
      <Cyl p={[0, 0.85, 1.25]} rt={0.03} h={1.7} color="#6a4a2a" line={1} />
    </group>; })}
  </group>
);

// small wooden grave marker
export const Grave: React.FC<{ p: V3; text?: string; rotY?: number; flowers?: boolean }> = ({ p, text = "PIG\n1859", rotY = 0, flowers = true }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Ball p={[0, 0.05, 0.6]} r={0.8} color="#5a3a22" s={[0.9, 0.22, 1.3]} ink={0.03} />
    <Box p={[0, 0.8, 0]} s={[0.18, 1.6, 0.14]} color="#8a6a42" line={3} /><Box p={[0, 1.2, 0.02]} s={[1.0, 0.16, 0.14]} color="#8a6a42" line={3} />
    <CanvasPlane p={[0, 0.7, 0.1]} s={[0.9, 0.55]} px={[180, 110]} frame={INK} draw={(c, W, H) => { c.fillStyle = "#d9c49a"; c.fillRect(0, 0, W, H); c.fillStyle = "#3a2414"; c.font = "900 34px Georgia"; c.textAlign = "center"; c.textBaseline = "middle"; text.split("\n").forEach((l, i, a) => c.fillText(l, W / 2, H / 2 + (i - (a.length - 1) / 2) * 38)); }} />
    {flowers ? [[-0.35, 0.9, "#ffd84a"], [0.3, 1.0, "#ff8ab0"], [0.0, 1.2, "#ffffff"]].map(([x, z, col], i) => <React.Fragment key={i}><Cyl p={[x as number, 0.2, z as number]} rt={0.02} h={0.35} color="#3f7a2a" line={0} /><Ball p={[x as number, 0.4, z as number]} r={0.08} color={col as string} /></React.Fragment>) : null}
  </group>
);

// thought bubble with a drawing inside (billboard)
export const Bubble: React.FC<{ p: V3; s?: number; k?: number; draw: (c: CanvasRenderingContext2D, W: number, H: number) => void }> = ({ p, s = 2, k = 1, draw }) => k <= 0.01 ? null : (
  <CanvasPlane p={p} s={[s * k, s * 0.85 * k]} face px={[400, 340]} draw={(c, W, H) => {
    c.clearRect(0, 0, W, H); c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 8;
    c.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; c.arc(W / 2 + Math.cos(a) * 120, H * 0.42 + Math.sin(a) * 85, 62, 0, 7); } c.fill();
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; c.beginPath(); c.arc(W / 2 + Math.cos(a) * 120, H * 0.42 + Math.sin(a) * 85, 62, a - 1.3, a + 1.3); c.stroke(); }
    c.beginPath(); c.ellipse(W / 2, H * 0.42, 150, 105, 0, 0, 7); c.fill();
    [[60, 300, 18], [100, 270, 26]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); });
    c.save(); c.translate(W / 2, H * 0.42); draw(c, W, H); c.restore();
  }} />
);
export const drawPotato = (c: CanvasRenderingContext2D, x = 0, y = 0, s = 1) => { c.fillStyle = "#c9a060"; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.ellipse(x, y, 70 * s, 48 * s, -0.25, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#8a6a32"; [[-25, -10], [18, 12], [30, -18]].forEach(([dx, dy]) => { c.beginPath(); c.arc(x + dx * s, y + dy * s, 5 * s, 0, 7); c.fill(); }); c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(x - 20 * s, y - 20 * s, 22 * s, 9 * s, -0.4, 0, 7); c.fill(); };
