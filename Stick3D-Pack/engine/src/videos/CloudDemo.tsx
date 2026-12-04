import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Surface } from "../style/toon";
import { Lights } from "../style/kit";
import { Cam } from "../style/extra";
import { Scene } from "../style/anim";
import { Sky } from "../style/sea";
import { Clouds } from "../style/world";
import { MushroomCloud, Mountains, CityInstanced } from "../style/japan";
export const CloudDemo: React.FC = () => { const fr = useCurrentFrame(), k = [0.3, 0.55, 0.8, 1.0][Math.min(3, Math.floor(fr / 10))]; return (<AbsoluteFill>
  <Scene first start={0} end={1.4} bg="#cfe2f4">{({ t }) => <>
    <fog attach="fog" args={["#d9e6f0", 160, 1100]} />
    <Cam t={0} keys={[{ t: 0, pos: [0, 8, 60], look: [0, 14, -30], fov: 58 }]} /><Lights warm="#ffd59a" sun={[-14, 9, 10]} at={[0, 0, -30]} spread={50} fill={1.0} power={1.5} sky="#bcd6f2" ground="#c8a070" />
    <Sky top="#3d86e0" bottom="#dcecfa" z={-950} y={160} k={7} /><Clouds t={t} n={8} seed={7} area={[-150, 150, -210, -110]} y={[38, 66]} /><Mountains z={-140} />
    <Surface p={[0, 0, -40]} s={[260, 220]} rot={[-Math.PI / 2, 0, 0]} kind="stone" a="#8f8468" b="#857a5e" unit={3} /><CityInstanced area={[-90, 90, -110, 30]} n={500} seed={5} />
    <MushroomCloud p={[0, 0, -40]} k={k} s={1.2} t={t + fr * 0.03} />
  </>}</Scene></AbsoluteFill>); };
