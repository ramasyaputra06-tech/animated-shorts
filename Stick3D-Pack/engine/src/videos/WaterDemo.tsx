// Water lighting showcase (stills only): mirror reflections, sun glitter path, caustics on the hull, backlit rim.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Person, Lights, V3 } from "../style/kit";
import { Cam, Key } from "../style/extra";
import { Scene } from "../style/anim";
import { Sky, Ship, Lifeboat, SunDisc, SunGlint, RealOcean, Caustics, Fog, Rope } from "../style/sea";
import { Glint } from "../style/light";
import { Look } from "../style/puppet";

const captain: Look = { skin: "#f6d6bd", body: "#1b2a4a", outfit: "suit", tie: "#c9a24a", hair: "short", hairColor: "#3b2415", hat: "#0f1a33", shoe: "#111" };
const wife: Look = { skin: "#fbe3c8", body: "#7a2a4a", outfit: "blazer", shirt: "#fff", hair: "bob", hairColor: "#5a3420", shoe: "#2a1a12" };
const crewA: Look = { skin: "#f1d0b0", body: "#c0392b", outfit: "shirt", hair: "short", hairColor: "#222", hat: "#2b3350" };
type Shot = { cam: Key; sun: V3; disc: V3; sky: [string, string]; water: string; ship: V3; rotY: number; warm: string };
const SHOTS: Shot[] = [
  // A: golden hour, sun behind the ship -> glitter path straight to camera, ship reflected in the water
  { cam: { t: 0, pos: [-3.5, 2.2, 12], look: [3, 3.2, -18], fov: 56 }, sun: [22, 6, -60], disc: [44, 12, -120], sky: ["#2d4f86", "#ffc27a"], water: "#0d3550", ship: [2, 0, -18], rotY: 0.35, warm: "#ffd49a" },
  // B: morning side light on the hull -> caustics dancing on the planks, rippled reflection
  { cam: { t: 0, pos: [-7.5, 2.4, 9.5], look: [1.0, 2.6, -4.0], fov: 56 }, sun: [-30, 18, 26], disc: [-60, 36, 52], sky: ["#3f8ff0", "#dff0ff"], water: "#0f4a66", ship: [2, 0, -6], rotY: 0.18, warm: "#fff0d0" },
  // C: lifeboat at noon-ish haze, sun ahead
  { cam: { t: 0, pos: [0.5, 1.9, 7.5], look: [0.2, 1.0, -3], fov: 54 }, sun: [6, 9, -50], disc: [12, 20, -110], sky: ["#5a7fb0", "#f4eee0"], water: "#164a63", ship: [14, 0, -40], rotY: -0.3, warm: "#fff2dc" },
];
export const WaterDemo: React.FC = () => { const fr = useCurrentFrame(); const blue = fr >= 30, S = SHOTS[Math.min(2, Math.floor((fr % 30) / 10))]; return (<AbsoluteFill>
  <Scene first start={0} end={2} bg={S.sky[1]}>{({ t, f }) => <>
    <Cam t={0} keys={[S.cam]} /><Lights warm={S.warm} sun={S.sun} at={S.ship} spread={16} fill={0.9} power={1.3} />
    <Sky top={S.sky[0]} bottom={S.sky[1]} /><SunDisc p={S.disc} r={3.4} />
    {blue ? <RealOcean t={t + 3} sun={S.sun} color={["#0a3c6c", "#0b4a82", "#0a4476"][Math.floor((fr % 30) / 10)]} mirror={0.5} body={0.85} /> : <RealOcean t={t + 3} sun={S.sun} color={S.water} />}
    <SunGlint t={t} x={S.disc[0] * 0.08} z0={S.disc[2]} z1={S.cam.pos[2] - 1} w={fr % 30 < 10 ? 9 : 6} y={0.05} color="255,236,190" />
    <Ship p={S.ship} t={t} rotY={S.rotY} roll={0.15} />
    {/* caustics on both hull sides near the waterline */}
    <group position={S.ship} rotation={[0, S.rotY, 0]}>
      <Caustics p={[0.4, 0.75, 2.13]} s={[17, 1.6]} t={t + 2} o={0.6} />
      <Caustics p={[0.4, 0.75, -2.13]} s={[17, 1.6]} t={t + 5} rot={[0, Math.PI, 0]} o={0.6} />
    </group>
    {fr % 30 >= 20 ? <group position={[0.3, 0, -1.5]} rotation={[0, 0.35, 0]}>
      <Lifeboat p={[0, -0.28, 0]} s={0.95} />
      {[-1.0, -0.1, 0.8].map((x, i) => <Person key={i} p={[x, 0.15, 0.05]} h={1.6} look={[captain, wife, crewA][i]} f={f + i * 5} shadow={false} pose={{ mood: "worry", armR: [0.3, 0.44], armRK: 1 }} />)}
      <Rope a={[1.7, 0.6, 0.6]} b={[2.6, -0.1, 1.3]} r={0.04} color="#8a5a32" />
      <Caustics p={[0, 0.25, 0.73]} s={[4, 0.6]} t={t} o={0.7} />
    </group> : null}
    {fr % 30 < 10 ? <><Glint p={[0.3, 9.6, -16.6]} r={1.0} /><Glint p={[4.8, 3.2, -17.4]} r={0.8} /></> : null}
    <Fog t={t} n={8} area={[40, 2, 8]} z0={-70} o={0.16} r={14} color="rgba(255,236,210,1)" />
  </>}</Scene></AbsoluteFill>); };
