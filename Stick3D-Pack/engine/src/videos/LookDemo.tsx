// Reference-gap showcase (stills): open world + clouds + far coast + haze, hands in front (book / hand-in-hand), small captions, night with moon + string lights.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Box, Cyl, Ball, Surface } from "../style/toon";
import { Look } from "../style/puppet";
import { Person, Lights, Sign, Grade, V3 } from "../style/kit";
import { Glow } from "../style/props";
import { Cam, FaceGroup, hand, Stars } from "../style/extra";
import { Scene } from "../style/anim";
import { Sky, Ship, RealOcean, Barrel, Crate, Coil, Lantern, Rail, Sail, Rope } from "../style/sea";
import { Clouds, Coast, Gulls, Moon, StringLights } from "../style/world";
import { Captions } from "../Main";

const captain: Look = { skin: "#f6d6bd", body: "#1b2a4a", outfit: "suit", tie: "#c9a24a", hair: "short", hairColor: "#3b2415", hat: "#0f1a33", shoe: "#111" };
const wife: Look = { skin: "#fbe3c8", body: "#7a2a4a", outfit: "blazer", shirt: "#fff", hair: "bob", hairColor: "#5a3420", shoe: "#2a1a12" };
const girl: Look = { skin: "#fbe3c8", body: "#f2a6c0", outfit: "shirt", hair: "bob", hairColor: "#c47a2a", shoe: "#7a2a4a" };
const sailor: Look = { skin: "#f1d0b0", body: "#2f5d8a", outfit: "shirt", hair: "short", hairColor: "#5a3420", hat: "#22314f", shoe: "#1b1b2a" };
const crew: Look[] = [{ skin: "#f1d0b0", body: "#c0392b", outfit: "shirt", hair: "short", hairColor: "#222", hat: "#2b3350" }, { skin: "#c98e62", body: "#e8dcc0", outfit: "hoodie", hair: "short", hairColor: "#111" }, { skin: "#fbe3c8", body: "#2f8c5a", outfit: "shirt", hair: "swept", hairColor: "#c47a2a" }, { skin: "#8d5a3a", body: "#3a4a8a", outfit: "shirt", hair: "short", hairColor: "#111", hat: "#7a2a2a" }, { skin: "#f6d6bd", body: "#8a5a32", outfit: "leather", hair: "grey" }];

const DaySet: React.FC<{ t: number; f: number; close?: boolean }> = ({ t, f, close }) => (<>
  <fog attach="fog" args={["#cfe2f4", 110, 420]} />
  <Cam t={0} keys={[close ? { t: 0, pos: [1.3, 1.25, 3.0], look: [1.3, 1.45, -1.4], fov: 54 } : { t: 0, pos: [0.4, 3.4, 8.6], look: [0.2, 3.6, -8], fov: 60 }]} /><Lights warm="#fff0d0" sun={[-12, 14, -8]} at={[0, 0, -4]} spread={16} fill={1.0} power={1.3} />
  <Sky top="#2a78e0" bottom="#bfe0ff" z={-360} y={70} k={3} /><Clouds t={t} n={11} seed={6} area={[-150, 150, -210, -120]} y={[42, 72]} /><Coast z={-150} /><Gulls t={t} center={[2, 15, -26]} n={6} />
  <RealOcean t={t} sun={[-12, 14, -8]} color="#0c5590" y={-2.0} mirror={0.36} body={0.95} />
  <Ship p={[3, -2.0, -17]} t={t} torn={false} roll={0.2} />
  <Surface p={[0, 0, 0]} s={[22, 14]} rot={[-Math.PI / 2, 0, 0]} kind="plank" a="#b8956a" b="#a8855a" unit={1.6} /><Box p={[0, -1.0, -7.0]} s={[22, 2, 0.4]} color="#6b4a2b" />
  {[-9, -5, -1, 3, 7].map((x) => <Cyl key={x} p={[x, -0.6, -7.3]} rt={0.35} h={2.8} color="#5a3a22" />)}{[-8, 6].map((x) => <Cyl key={x} p={[x, 0.5, -6.4]} rt={0.3} h={1.0} color="#3b2a1e" />)}
  <Box p={[-10, 3.5, 2]} s={[5, 7, 7]} color="#a0503a" /><Sign p={[-7.45, 5.0, 2.2]} s={[3.0, 0.9]} text="NEW YORK" bg="#1d3f8a" fg="#ffd36a" size={60} rot={[0, Math.PI / 2, 0]} />
  <Cyl p={[-6.8, 2.6, -5.8]} rt={0.08} h={5.2} color="#2b3350" line={2} /><Cyl p={[6.8, 2.6, -5.8]} rt={0.08} h={5.2} color="#2b3350" line={2} /><StringLights a={[-6.8, 5.1, -5.8]} b={[6.8, 5.1, -5.8]} n={18} sag={1.0} t={t} />
  <Barrel p={[-5.4, 0, -2.4]} /><Barrel p={[-6.2, 0, -3.0]} /><Crate p={[5.6, 0, -2.6]} label="CARGO" /><Crate p={[6.4, 0, -1.8]} /><Coil p={[4.2, 0, 0.6]} />
  {crew.map((l, i) => <Person key={i} p={[[-5.4, -3.7, 3.4, 5.0, 6.6][i], 0, -5.4]} h={3.2} look={l} f={f + i * 7} pose={{ mood: i % 2 ? "smile" : "grin", arms: i === 2 ? "up" : undefined, armK: 1 }} />)}
  {/* captain holds the logbook in FRONT with both hands */}
  <Person p={[-1.7, 0, -1.6]} h={3.5} look={captain} f={f} pose={{ mood: "smile", front: "both", armR: [0.13, 0.4], armL: [-0.13, 0.4], armRK: 1, armLK: 1, item: { kind: "book", color: "#7a3b22", w: 0.46, h: 0.22, label: "" } }} />
  {/* wife and daughter hand in hand */}
  <Person p={[0.6, 0, -1.4]} h={3.2} look={wife} f={f + 5} pose={{ mood: "smile", front: "R", armR: [0.28, 0.234], armRK: 1, lookX: 1 }} />
  <Person p={[1.95, 0, -1.38]} h={1.7} look={girl} f={f + 9} pose={{ mood: "laugh", front: "L", armL: [-0.265, 0.44], armLK: 1, lookY: 0.6, lookX: -1 }} />
  <Ball p={[1.5, 0.75, -1.2]} r={0.075} color="#0b0d1a" ink={0} />
</>);

const NightSet: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const P: V3 = [1.2, 0, -1.0], lamp: [number, number] = [0.27, 0.5];
  return (<>
    <fog attach="fog" args={["#0a1430", 40, 220]} />
    <Cam t={0} keys={[{ t: 0, pos: [-1.6, 2.6, 7.4], look: [0.6, 3.4, -6], fov: 58 }]} /><Lights warm="#a8c0ff" sun={[14, 9, -30]} at={[0, 0, -4]} spread={16} fill={0.55} power={0.45} sky="#30406a" ground="#1a1a2a" />
    <Stars p={[0, 60, -340]} s={[900, 420]} t={t} top="#050a1e" bottom="#1d2a5a" n={400} /><Moon p={[26, 26, -110]} r={4.5} /><Clouds t={t} n={6} seed={9} color="#3a4a76" area={[-150, 150, -210, -120]} y={[46, 72]} />
    <Coast z={-160} green={["#1a2a40", "#16243a", "#20304a"]} light={0.9} />
    <RealOcean t={t} sun={[14, 9, -30]} color="#071a36" sunColor="#d8e6ff" y={-2.6} mirror={0.4} body={0.9} />
    <Surface p={[0, 0, -7]} s={[7.2, 30]} rot={[-Math.PI / 2, 0, 0]} kind="plank" a="#8a7050" b="#7a6244" unit={1.6} />
    <Box p={[-3.7, -1.6, -7]} s={[0.3, 3.4, 30]} color="#2a1e14" /><Box p={[3.7, -1.6, -7]} s={[0.3, 3.4, 30]} color="#2a1e14" />
    <group rotation={[0, Math.PI / 2, 0]}><Rail x0={-7} x1={21} z={-3.55} /><Rail x0={-7} x1={21} z={3.55} /></group>
    <Cyl p={[0, 7.5, -6]} rt={0.16} rb={0.24} h={15} color="#5a3a22" line={2} /><Box p={[0, 6.0, -6]} s={[5.6, 0.14, 0.14]} color="#4a2e18" line={2} /><Sail p={[0, 8.1, -5.85]} s={[5.0, 3.6]} t={t} color="#cfd6e6" />
    <StringLights a={[0, 13.5, -6]} b={[-3.5, 1.1, 2.0]} n={16} sag={0.4} t={t} /><StringLights a={[0, 13.5, -6]} b={[3.5, 1.1, 2.0]} n={16} sag={0.4} t={t + 1} />
    <Rope a={[0, 14, -6]} b={[-3.5, 1.0, -3.5]} /><Rope a={[0, 14, -6]} b={[3.5, 1.0, -3.5]} />
    <Barrel p={[2.7, 0, -4.5]} /><Crate p={[-2.6, 0, -4.4]} /><Coil p={[-2.4, 0, -0.6]} />
    <Lantern p={[-3.55, 1.5, 0.5]} on={0.8} s={0.8} /><Lantern p={[3.55, 1.5, -8]} on={0.8} s={0.8} />
    <Person p={[-1.2, 0, -1.6]} h={3.5} look={captain} f={f} pose={{ mood: "worry", front: "both", armR: [0.13, 0.42], armL: [-0.13, 0.42], armRK: 1, armLK: 1, item: { kind: "book", color: "#3b2a5a", w: 0.46, h: 0.22 }, nerv: 0.2, lookX: 1 }} />
    <Person p={P} h={3.3} look={sailor} f={f} pose={{ mood: "worry", front: "R", armR: lamp, armRK: 1, lookX: -1 }} />
    <FaceGroup p={P}><Lantern p={hand(3.3, lamp, 0, false, 0.14).map((v, i) => i === 1 ? v - 0.1 : v) as V3} s={0.8} /></FaceGroup>
  </>);
};

export const LookDemo: React.FC = () => { const fr = useCurrentFrame(); const night = fr >= 10 && fr < 20; return (<AbsoluteFill>
  <Scene first start={0} end={1.2} bg={night ? "#0a1430" : "#d6e6f4"}>{({ t, f }) => night ? <NightSet t={t + 2} f={f} /> : <DaySet t={t + 2} f={f} close={fr >= 20} />}</Scene>
  <Grade t={0} shaft={false} tint={night ? "rgba(20,40,120,.12)" : "rgba(255,220,160,.04)"} />
  <Captions compact />
</AbsoluteFill>); };
