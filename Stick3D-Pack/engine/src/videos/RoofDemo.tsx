import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Surface } from "../style/toon";
import { Lights, V3 } from "../style/kit";
import { Cam } from "../style/extra";
import { Scene } from "../style/anim";
import { Sky } from "../style/sea";
import { Clouds } from "../style/world";
import { Machiya, Mountains, DirtRoad, Pine, UtilityPole, StoneLantern } from "../style/japan";
const SUN: V3 = [-12, 10, 10];
// frame 0: old roof close, 10: new roof close, 20: new roof street, 30: new roof low angle under the eaves
const CAM = [{ pos: [2.2, 5.4, 10.5], look: [0, 4.2, -3] }, { pos: [2.2, 5.4, 10.5], look: [0, 4.2, -3] }, { pos: [-2, 4.2, 15], look: [0, 3.4, -4] }, { pos: [4.5, 11.5, 7.5], look: [0.5, 5.0, -3.4] }];
export const RoofDemo: React.FC = () => { const fr = useCurrentFrame(), k = Math.min(3, Math.floor(fr / 10)), c = CAM[k]; return (<AbsoluteFill>
  <Scene first start={0} end={1.4} bg="#cfe2f4">{({ t }) => <>
    <fog attach="fog" args={["#d9e6f0", 70, 340]} />
    <Cam t={0} keys={[{ t: 0, pos: c.pos as V3, look: c.look as V3, fov: 54 }]} /><Lights warm="#ffd59a" sun={SUN} at={[0, 2, -3]} spread={16} fill={1.0} power={1.6} sky="#bcd6f2" ground="#c8a070" />
    <Sky top="#3d86e0" bottom="#dcecfa" z={-360} y={70} k={3} /><Clouds t={t} n={10} seed={8} area={[-150, 150, -210, -110]} y={[38, 66]} /><Mountains />
    <Surface p={[0, -0.01, -20]} s={[140, 90]} rot={[-Math.PI / 2, 0, 0]} kind="stone" a="#c9bba2" b="#b5a68c" unit={2.6} /><DirtRoad z={1.6} w={6} L={90} />
    {[[-11.4, "#4f5866", "#7a1f2a", "米屋"], [-5.7, "#5a5f66", "#1f3f7a", "酒"], [0, "#4a525e", "#2f5a3a", "茶屋"], [5.7, "#545c68", "#7a1f2a", "薬"], [11.4, "#4f5866", "#5a2a6a", "呉服"]].map(([x, roof, nor, sg], i) =>
      <Machiya key={i} p={[x as number, 0, -3.2]} w={5.2} roof={k === 0 ? (["#7a4a2a", "#3c4656"][i % 2]) : (roof as string)} noren={nor as string} sign={sg as string} t={t} storeys={i === 3 ? 1 : 2} kawara={k > 0} />)}
    {[-9, -1, 7].map((x, i) => <Machiya key={"b" + x} p={[x, 0, -12]} w={6} roof={k === 0 ? "#7a4a2a" : "#4f5866"} lantern={false} kawara={k > 0} />)}
    <Pine p={[-17, 0, -6]} s={1.3} /><Pine p={[17, 0, -7]} s={1.4} seed={2} /><UtilityPole p={[-3, 0, -0.6]} /><UtilityPole p={[9, 0, -0.6]} /><StoneLantern p={[3.2, 0, -0.9]} />
  </>}</Scene></AbsoluteFill>); };
