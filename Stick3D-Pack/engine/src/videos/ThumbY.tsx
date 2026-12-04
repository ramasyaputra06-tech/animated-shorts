import React from "react";
import { AbsoluteFill } from "remotion";
import { Surface } from "../style/toon";
import { Look } from "../style/puppet";
import { Person, Lights, Sign } from "../style/kit";
import { Glow } from "../style/props";
import { Cam } from "../style/extra";
import { Scene } from "../style/anim";
import { Sky } from "../style/sea";
import { MushroomCloud, Mountains } from "../style/japan";
import { GrassField } from "../style/nature";
const yamaB: Look = { skin: "#f1d0b0", body: "#6b7a8a", outfit: "suit", tie: "#2b3350", shirt: "#f4f4f4", hair: "short", hairColor: "#141414", shoe: "#1b1b2a", bandage: true };
export const ThumbY: React.FC = () => (<AbsoluteFill><Scene first start={0} end={1} bg="#f2b27a">{({ t, f }) => <>
  <fog attach="fog" args={["#f0c8a0", 160, 1100]} />
  <Cam t={0} keys={[{ t: 0, pos: [0, 2.2, 6.4], look: [0, 4.6, -40], fov: 66 }]} />
  <Lights warm="#ffcf9a" sun={[0, 10, 12]} at={[0, 1.5, 0]} spread={8} fill={0.9} power={1.3} sky="#ffd0a0" ground="#6a8a3a" />
  <Sky top="#3a2a5a" bottom="#ffb070" z={-950} y={160} k={7} /><Mountains z={-140} />
  <MushroomCloud p={[-46, -6, -300]} k={0.95} s={3.2} t={2} fire={0.25} /><MushroomCloud p={[46, -6, -300]} k={0.95} s={3.2} t={5} fire={0.25} />
  <Glow p={[-70, 40, -280]} r={60} color="rgba(255,170,90,1)" o={0.35} /><Glow p={[70, 40, -280]} r={60} color="rgba(255,170,90,1)" o={0.35} />
  <Sign p={[-5.6, 1.4, -16]} s={[5.0, 1.3]} text="HIROSHIMA" bg="#c0262e" fg="#fff" size={110} /><Sign p={[5.6, 1.4, -16]} s={[5.0, 1.3]} text="NAGASAKI" bg="#c0262e" fg="#fff" size={110} />
  <Surface p={[0, 0, -20]} s={[90, 80]} rot={[-Math.PI / 2, 0, 0]} kind="grass" a="#5f8a32" b="#4e7a28" unit={2.6} /><GrassField area={[-8, 8, -14, 5]} n={14000} t={1} h={0.32} skip={[[-1, 1, -0.8, 0.8]]} />
  <Person p={[0, 0, 0]} h={3.4} look={yamaB} f={f} pose={{ mood: "shock", soot: 0.4, sweat: 1, arms: "head", armK: 1, gripR: 0, gripL: 0, nerv: 0.3, lookY: 0.4 }} />
  <pointLight position={[0, 3, 2.5]} intensity={8} distance={7} decay={1.2} color="#fff0e0" />{void t}
</>}</Scene></AbsoluteFill>);
