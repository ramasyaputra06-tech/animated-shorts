// Lighting showcase (stills only): sun beam through a castle gate, perforated cart panel throwing light dots, rim glints, grass.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Box, Cyl, Surface, CanvasPlane, INK } from "../style/toon";
import { Look } from "../style/puppet";
import { Person, Lights, V3 } from "../style/kit";
import { WallDoor, Dust } from "../style/props";
import { Cam, Key } from "../style/extra";
import { Scene } from "../style/anim";
import { Sky } from "../style/sea";
import { LightBeam, HotSpot, PerfPanel, Glint, RimEdge, Grass } from "../style/light";

const ninja: Look = { skin: "#fbe3c8", body: "#b8283c", outfit: "shirt", hair: "short", hairColor: "#3b2415", shoe: "#1b1b2a" };
const guard: Look = { skin: "#f1d0b0", body: "#6f8a4a", outfit: "shirt", hair: "short", hairColor: "#222", hat: "#d9d4c0", shoe: "#2a1a12" };
const CAMS: Key[] = [
  { t: 0, pos: [-0.6, 2.5, 6.8], look: [1.0, 2.3, -3], fov: 55 },
  { t: 0, pos: [3.6, 2.6, 5.6], look: [0.8, 0.4, 0.8], fov: 56 },
  { t: 0, pos: [-3.5, 3.2, 3.0], look: [2.2, 2.4, -7], fov: 56 },
];
const SUN: V3 = [3, 5, -12]; // light comes from behind the wall, high
const Cart: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}>
  <Box p={[0, 0.95, 0]} s={[2.6, 0.22, 1.5]} color="#8a5a32" /><Box p={[1.6, 0.95, 0]} s={[1.2, 0.12, 0.14]} color="#7a4a2a" line={2} />
  {[-0.85, 0.85].map((z) => <group key={z} position={[0, 0.62, z]}><Cyl p={[0, 0, 0]} rt={0.62} h={0.12} color="#6b4226" rot={[Math.PI / 2, 0, 0]} /><Cyl p={[0, 0, 0.02]} rt={0.14} h={0.18} color="#2b2218" rot={[Math.PI / 2, 0, 0]} line={2} />
    {[0, 1, 2, 3].map((i) => <Box key={i} p={[0, 0, 0]} s={[1.1, 0.06, 0.06]} rot={[0, 0, (i * Math.PI) / 4]} color="#4a2e18" line={1} />)}</group>)}
</group>);
export const SunDemo: React.FC = () => { const fr = useCurrentFrame(); const cam = CAMS[Math.min(2, Math.floor(fr / 10))]; return (<AbsoluteFill>
  <Scene first start={0} end={1} bg="#9fd0ff">{({ t, f }) => <>
    <Cam t={0} keys={[cam]} /><Lights warm="#ffe6b8" sun={SUN} at={[1, 0, -2]} spread={14} sky="#cfe4ff" ground="#8aa860" fill={1.3} power={1.5} />
    <Sky top="#3f8ff0" bottom="#e6f4ff" />
    <Surface p={[0, 0, -2]} s={[40, 40]} rot={[-Math.PI / 2, 0, 0]} kind="grass" a="#4f9a2f" b="#2f6a1f" unit={2.6} />
    {/* castle wall with a gate (the wall blocks the sun; light only comes through the gate) */}
    <WallDoor z={-6} W={30} H={10} kind="stone" a="#a3a39e" b="#5a5a56" door={{ x: 2.4, w: 3.0, h: 5.0 }} unit={2.4} cast />
    <Box p={[2.4, 5.55, -5.8]} s={[3.9, 0.5, 0.6]} color="#8a8a86" line={3} /><Box p={[0.7, 2.6, -5.8]} s={[0.45, 5.2, 0.6]} color="#8a8a86" line={3} /><Box p={[4.1, 2.6, -5.8]} s={[0.45, 5.2, 0.6]} color="#8a8a86" line={3} />
    <Surface p={[2.4, 0.01, -10]} s={[3.2, 8]} rot={[-Math.PI / 2, 0, 0]} kind="stone" a="#b8b4a8" b="#6a665e" unit={1.6} />
    <Surface p={[0.85, 2.6, -10]} s={[8, 5.2]} rot={[0, Math.PI / 2, 0]} kind="stone" a="#8a8a86" b="#4a4a46" unit={1.8} cast /><Surface p={[3.95, 2.6, -10]} s={[8, 5.2]} rot={[0, -Math.PI / 2, 0]} kind="stone" a="#8a8a86" b="#4a4a46" unit={1.8} cast />
    <Box p={[0, 10.3, -6]} s={[30, 0.6, 1.2]} color="#8a8a86" line={3} />{[-12, -9, -6, -3, 0, 3, 6, 9, 12].map((x) => <Box key={x} p={[x, 11.0, -6]} s={[1.4, 0.9, 1.1]} color="#9a9a96" line={3} />)}
    <CanvasPlane p={[-2.6, 6.4, -5.9]} s={[1.7, 3.8]} px={[170, 380]} frame="#d9b23a" draw={(c, W, H) => { c.fillStyle = "#1f3f9a"; c.fillRect(0, 0, W, H); c.strokeStyle = "#d9b23a"; c.lineWidth = 8; c.strokeRect(10, 10, W - 20, H - 20); c.fillStyle = "#e8ecf2"; c.beginPath(); c.ellipse(W / 2, H * 0.4, 46, 80, 0.2, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(W / 2 - 40, H * 0.3 + i * 22); c.lineTo(W / 2 + 30, H * 0.3 + i * 22 + 8); c.stroke(); } c.fillStyle = "#d9b23a"; c.beginPath(); c.moveTo(W / 2 - 40, H * 0.82); c.lineTo(W / 2, H * 0.76); c.lineTo(W / 2 + 40, H * 0.82); c.lineTo(W / 2 + 40, H * 0.86); c.lineTo(W / 2, H * 0.8); c.lineTo(W / 2 - 40, H * 0.86); c.fill(); }} />
    {/* sun shaft pouring through the gate + bright patch where it lands */}
    <LightBeam from={[3.9, 5.0, -12]} to={[0.9, 0, 0.0]} w={2.8} o={0.12} t={t} dust={26} />
    <HotSpot p={[1.2, 0, -0.5]} s={[4.0, 9.0]} o={0.35} />
    {/* the perforated cart panel (hwacha-style): sun passes through every hole */}
    <group position={[1.3, 0, -0.6]}>
      <PerfPanel p={[0, 1.55, 0]} s={[1.9, 1.7]} rot={[-0.28, 0, 0]} color="#d8b47a" cols={13} rows={11} hole={0.36} />
      <Box p={[-1.0, 1.55, 0]} s={[0.14, 1.85, 0.5]} color="#3b2a1e" rot={[-0.28, 0, 0]} line={2} /><Box p={[1.0, 1.55, 0]} s={[0.14, 1.85, 0.5]} color="#3b2a1e" rot={[-0.28, 0, 0]} line={2} />
      <Box p={[0, 2.38, -0.24]} s={[2.1, 0.12, 0.5]} color="#c9a26a" line={2} /><Box p={[0, 0.65, 0.2]} s={[2.1, 0.3, 0.9]} color="#a87a48" line={2} />
      {[-0.8, 0.8].map((x) => <Box key={x} p={[x, 0.3, 0.25]} s={[0.22, 0.6, 0.22]} color="#c9a26a" line={2} />)}
      <RimEdge a={[-1.0, 2.45, -0.26]} b={[1.0, 2.45, -0.26]} o={0.7} /><Glint p={[0.7, 2.48, -0.1]} r={0.55} />
    </group>
    <Cart p={[-4.2, 0, -1.2]} />
    <Grass area={[-7, 7, -5.6, 4.5]} n={130} seed={4} h={0.6} skip={[-1.2, 4.2, -6, 3.6]} />
    <Surface p={[1.4, 0.015, -1.2]} s={[4.6, 9.6]} rot={[-Math.PI / 2, 0, 0]} kind="stone" a="#c9b48a" b="#a08a62" unit={2.2} />
    <Person p={[-1.0, 0, 0.3]} h={2.9} look={ninja} f={f} pose={{ mood: "deadpan", armR: [0.36, 0.5], armRK: 1, lookX: 0.6 }} />
    <Person p={[5.4, 0, -3.4]} h={2.9} look={guard} f={f + 9} pose={{ mood: "deadpan", lookX: -1, flip: true }} />
    <Dust t={t} n={10} area={[5, 5, 3]} />
  </>}</Scene></AbsoluteFill>); };
