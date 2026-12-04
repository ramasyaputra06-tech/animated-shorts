// Thumbnail / cover scenes (stills): frame 0 = A (betrayal), frame 10 = B (screaming mummy)
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Box, CanvasPlane, Surface } from "../style/toon";
import { Look } from "../style/puppet";
import { Person, Lights, V3 } from "../style/kit";
import { Glow } from "../style/props";
import { Cam } from "../style/extra";
import { Scene } from "../style/anim";
import { LightBeam, Glint } from "../style/light";
import { HieroWall, Brazier, Dagger, Mummy } from "../style/egypt";

const ramses: Look = { skin: "#c98a5a", body: "#f2ead8", outfit: "shirt", hair: "none", headdress: "nemes", collar: "#e8b830", shoe: "#c9a24a" };
const tiye: Look = { skin: "#c98e62", body: "#1f6a5a", outfit: "shirt", hair: "bob", hairColor: "#0e0e14", collar: "#e8b830", shoe: "#c9a24a" };

const A = ({ t, f }: { t: number; f: number }) => (<>
  <Cam t={0} keys={[{ t: 0, pos: [-0.15, 1.85, 3.9], look: [-0.25, 2.05, 0], fov: 54 }]} />
  <Lights warm="#ffd2a0" sun={[6, 6, 8]} at={[0, 1.5, 0]} spread={6} fill={0.25} power={0.55} sky="#30182a" ground="#100408" />
  <HieroWall p={[0, 4, -4]} s={[16, 10]} a="#3a1c16" ink="#120404" />
  <Surface p={[0, 0, -1]} s={[16, 12]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#5a2a1a" b="#4a2012" />
  <LightBeam from={[-1.5, 7, -3.8]} to={[-0.8, 0, -1]} w={1.2} color="#ff6a50" o={0.14} t={2} dust={10} />
  <Glow p={[-1.6, 2.6, -2.6]} r={3.4} color="rgba(255,40,30,1)" o={0.45} /><pointLight position={[-2.4, 2.4, -0.4]} intensity={9} distance={6} decay={1.3} color="#ff3020" />
  <Brazier p={[-2.4, 0, -2.4]} t={1} seed={3} h={1.6} />
  {/* Tiye in red shadow behind, watching */}
  <Person p={[-1.25, 0, -1.3]} h={3.3} look={tiye} f={f} pose={{ mood: "grin", lookX: 1, front: "both", armR: [0.05, 0.5], armL: [-0.05, 0.5], armRK: 1, armLK: 1 }} />
  {/* the king, shocked, blade at the throat */}
  <Person p={[0.45, 0, 0]} h={3.4} look={ramses} f={f} pose={{ mood: "shock", nerv: 0.4, sweat: 1, lookX: -0.6 }} />
  <Dagger p={[-0.35, 1.32, 0.3]} rot={[0, 0, -Math.PI / 2]} s={1.0} /><Glint p={[0.75, 1.36, 0.36]} r={0.4} o={0.7} />
  <pointLight position={[1.6, 2.4, 1.8]} intensity={6} distance={6} decay={1.3} color="#9fc8ff" />
</>);

const B = ({ t, f }: { t: number; f: number }) => (<>
  <Cam t={0} keys={[{ t: 0, pos: [3.25, 3.1, -1.5], look: [1.2, 1.4, -1.5], fov: 48 }]} />
  <Lights warm="#cfe0ff" sun={[3, 10, 2]} at={[1.8, 1, -1.5]} spread={5} fill={0.2} power={0.35} sky="#101828" ground="#050608" />
  <Surface p={[0, 0, -2]} s={[18, 14]} rot={[-Math.PI / 2, 0, 0]} kind="stone" a="#2a2e36" b="#1a1c22" unit={1.6} />
  <Box p={[0.6, 0.5, -1.5]} s={[5.6, 1.0, 1.8]} color="#1a2220" /><Mummy p={[-0.6, 1.0, -1.5]} goat face="scream" />
  <pointLight position={[3.1, 2.6, -0.9]} intensity={9} distance={6} decay={1.3} color="#dfe8ff" /><pointLight position={[2.2, 1.4, -2.9]} intensity={7} distance={4} decay={1.4} color="#ff3030" />
  {/* CT laser line across the face */}
  <Box p={[1.85, 1.75, -1.5]} s={[0.02, 0.02, 1.6]} color="#ff3030" line={0} /><Glow p={[1.95, 1.75, -1.5]} r={1.0} color="rgba(255,60,60,1)" o={0.7} />
  {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Glow key={i} p={[1.5 + Math.sin(i * 2.1) * 0.9, 1.9 + (i % 3) * 0.3, -1.5 + Math.cos(i * 1.7) * 0.8]} r={0.07} color="rgba(220,230,255,1)" o={0.8} />)}
</>);

export const Thumb: React.FC = () => { const fr = useCurrentFrame(); return (<AbsoluteFill>
  <Scene first start={0} end={1} bg={fr < 10 ? "#1a0608" : "#04100c"}>{(c) => fr < 10 ? <A {...c} /> : <B {...c} />}</Scene>
</AbsoluteFill>); };
