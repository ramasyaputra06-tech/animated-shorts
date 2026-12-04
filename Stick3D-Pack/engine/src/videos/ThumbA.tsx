// Cover concept A: two dramatic backgrounds (frame 0 Hiroshima, frame 10 Nagasaki) + big puppet portrait (PuppetBig, transparent)
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Surface } from "../style/toon";
import { Lights } from "../style/kit";
import { Glow } from "../style/props";
import { Cam } from "../style/extra";
import { Scene } from "../style/anim";
import { Sky, RealOcean } from "../style/sea";
import { MushroomCloud, Mountains, CityInstanced, DomeHall, River } from "../style/japan";
import { drawPuppet, Look } from "../style/puppet";
export const ThumbA: React.FC = () => { const fr = useCurrentFrame(), naga = fr >= 10; return (<AbsoluteFill><Scene first start={0} end={1} bg="#3a1a20">{({ t }) => <>
  <fog attach="fog" args={[naga ? "#e8a070" : "#f0a060", 200, 1200]} />
  <Cam t={0} keys={[{ t: 0, pos: [0, 14, 40], look: [0, 40, -200], fov: 70 }]} />
  <Lights warm="#ffb070" sun={[-20, 8, -60]} at={[0, 0, -60]} spread={80} fill={0.8} power={1.2} sky="#ff9a60" ground="#4a2a20" />
  <Sky top={naga ? "#2a1440" : "#3a1230"} bottom={naga ? "#ff8a50" : "#ff9a40"} z={-950} y={160} k={7} /><Mountains z={-150} seed={naga ? 7 : 3} />
  <MushroomCloud p={[0, -6, -300]} k={1} s={4.4} t={naga ? 5 : 2} fire={0.35} /><Glow p={[0, 70, -280]} r={120} color="rgba(255,150,70,1)" o={0.45} />
  {naga ? <RealOcean t={1} sun={[-20, 8, -60]} color="#1a3a5a" sunColor="#ffb070" y={0} mirror={0.5} body={0.8} /> : <>
    <Surface p={[0, 0, -60]} s={[300, 260]} rot={[-Math.PI / 2, 0, 0]} kind="stone" a="#6a5a48" b="#5a4c3c" unit={3} />
    <CityInstanced area={[-90, 90, -140, 20]} n={700} seed={5} /><River x0={-130} x1={130} z={-40} w={8} t={1} /><DomeHall p={[-14, 0, -30]} s={0.9} /></>}
  {void t}
</>}</Scene></AbsoluteFill>); };
const yamaB: Look = { skin: "#f1d0b0", body: "#6b7a8a", outfit: "suit", tie: "#2b3350", shirt: "#f4f4f4", hair: "short", hairColor: "#141414", shoe: "#1b1b2a", bandage: true };
export const PuppetBig: React.FC = () => { const r = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = r.current!.getContext("2d")!; drawPuppet(c, 1024, 1536, yamaB, { t: 12, mood: "shock", mood2: "worry", moodK: 0.45, sweat: 1, soot: 0.45, nerv: 0.2, front: "both", armR: [0.2, 0.62], armL: [-0.2, 0.62], armRK: 1, armLK: 1, gripR: 0, gripL: 0, lookX: 0, lookY: 0.15, face: { eye: 1.55, browY: 1.15, browTilt: 0.9, open: 0.9, smile: -0.55, wide: 0.7, teeth: 0.4 } }); }, []);
  return <AbsoluteFill style={{ background: "transparent" }}><canvas ref={r} width={1024} height={1536} /></AbsoluteFill>; };
