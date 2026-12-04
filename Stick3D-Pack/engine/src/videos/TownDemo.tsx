// Upgraded Hiroshima street 1945 (stills): machiya, dressing, mountains, golden morning sun, human walk.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Surface } from "../style/toon";
import { Look } from "../style/puppet";
import { Person, Lights, V3 } from "../style/kit";
import { Dust } from "../style/props";
import { Cam, Key } from "../style/extra";
import { Scene, wp, gait } from "../style/anim";
import { Sky } from "../style/sea";
import { Clouds } from "../style/world";
import { HotSpot } from "../style/light";
import { Machiya, UtilityPole, Wire, Pine, StoneLantern, Cart, WaterBarrel, Bicycle, Mountains, DirtRoad, Station, StreetClock } from "../style/japan";
const yama: Look = { skin: "#f1d0b0", body: "#6b7a8a", outfit: "suit", tie: "#2b3350", shirt: "#f4f4f4", hair: "short", hairColor: "#141414", shoe: "#1b1b2a" };
const folk: Look[] = [{ skin: "#f1d0b0", body: "#c0392b", outfit: "shirt", hair: "bob", hairColor: "#111" }, { skin: "#e8c39e", body: "#e8dcc0", outfit: "shirt", hair: "short", hairColor: "#222", hat: "#3a3a3a" }, { skin: "#f6d6bd", body: "#2f6a8a", outfit: "hoodie", hair: "short", hairColor: "#111" }, { skin: "#e8c39e", body: "#7a4a8a", outfit: "blazer", shirt: "#fff", hair: "bob", hairColor: "#2a1a12" }];
const SUN: V3 = [-14, 8, 10]; // low morning sun from the left-front -> long shadows across the street
const CAMS: Key[] = [{ t: 0, pos: [-1.0, 3.3, 11.5], look: [0.2, 2.8, -3], fov: 60 }, { t: 0, pos: [1.8, 2.0, 6.2], look: [0.3, 2.0, 0.8], fov: 50 }, { t: 0, pos: [7, 5.0, 12.5], look: [0, 2.4, -2], fov: 58 }];
export const TownDemo: React.FC = () => { const fr = useCurrentFrame(), shot = Math.min(2, Math.floor(fr / 10)); return (<AbsoluteFill>
  <Scene first start={0} end={1.2} bg="#cfe2f4">{({ t, f }) => { const tt = 2.55 + (fr % 10) * 0.05; const w = wp(tt, [[0, -6, 1.4], [3.55, 1.4, 1.4]]);
    return <>
    <fog attach="fog" args={["#d9e6f0", 70, 340]} />
    <Cam t={0} keys={[CAMS[shot]]} /><Lights warm="#ffd59a" sun={SUN} at={[0, 0, -2]} spread={20} fill={1.0} power={1.6} sky="#bcd6f2" ground="#c8a070" />
    <Sky top="#3d86e0" bottom="#dcecfa" z={-360} y={70} k={3} /><Clouds t={t} n={10} seed={8} area={[-150, 150, -210, -110]} y={[38, 66]} /><Mountains />
    <Surface p={[0, -0.01, -20]} s={[140, 90]} rot={[-Math.PI / 2, 0, 0]} kind="stone" a="#c9bba2" b="#b5a68c" unit={2.6} /><DirtRoad z={1.6} w={6} L={90} />
    {/* left row + right row of machiya, varied colours and signs */}
    {[[-17, "#4f5866", "#7a1f2a", "米屋"], [-11.4, "#5a5f66", "#1f3f7a", "酒"], [-5.8, "#4a525e", "#2f5a3a", "茶屋"], [5.8, "#545c68", "#7a1f2a", "薬"], [11.4, "#4f5866", "#1f3f7a", "呉服"], [17, "#5a5f66", "#5a2a6a", "本"]].map(([x, roof, nor, sg], i) =>
      <Machiya key={i} p={[x as number, 0, -3.2 - (i % 2) * 0.4]} w={5.2} roof={roof as string} noren={nor as string} sign={sg as string} t={t} storeys={i % 3 === 2 ? 1 : 2} />)}
    {[-14, -6, 2, 10, 18].map((x, i) => <Machiya key={"b" + x} p={[x, 0, -12 - (i % 2)]} w={6} roof={i % 2 ? "#5a5f66" : "#4f5866"} lantern={false} storeys={2} />)}
    <Station p={[2, 0, -24]} name="HIROSHIMA STATION" />
    {[-15, -3, 9, 21].map((x) => <UtilityPole key={x} p={[x, 0, -0.6]} />)}{[-15, -3, 9].map((x) => <React.Fragment key={x}><Wire a={[x - 0.8, 6.65, -0.6]} b={[x + 11.2, 6.65, -0.6]} /><Wire a={[x + 0.8, 6.65, -0.6]} b={[x + 12.8, 6.65, -0.6]} sag={0.7} /></React.Fragment>)}
    <Pine p={[-21, 0, -6]} s={1.3} /><Pine p={[22, 0, -7]} s={1.4} seed={2} /><Pine p={[-2.5, 0, -16]} s={1.6} seed={3} />
    <StoneLantern p={[-8.6, 0, -0.9]} /><StoneLantern p={[3.2, 0, -0.9]} /><Cart p={[9.5, 0, -0.6]} rotY={0.3} /><WaterBarrel p={[-3.1, 0, -1.0]} /><WaterBarrel p={[13.6, 0, -1.1]} /><Bicycle p={[-12.4, 0, -0.9]} rotY={0.1} />
    <StreetClock p={[-8.0, 0, -1.0]} hm={[8, 2]} />
    {folk.map((l, i) => { const p2 = wp(tt, [[0, [7, -7, 8.5, -11][i], [3.6, 0.0, 2.2, 0.4][i]], [6, [0.5, -1.5, 14, -5][i], [3.6, 0.0, 2.2, 0.4][i]]]); return <Person key={i} p={[p2.x, 0, p2.z]} h={3.1} look={l} f={f + i * 9} pose={{ ...gait(p2), mood: "smile", lookX: Math.sin(i) }} />; })}
    {[[-4.6, -1.0, 0, "smile"], [5.2, -1.2, 2, "laugh"], [-10.5, 0.3, 1, "deadpan"], [12, 0.8, 3, "smile"], [-1.8, -6.5, 2, "smile"], [7.4, -7, 0, "deadpan"]].map(([x, z, li, md], i) => <Person key={"s" + i} p={[x as number, 0, z as number]} h={3.0} look={folk[li as number]} f={f + i * 13} pose={{ mood: md as any, lookX: (x as number) > 0 ? -0.6 : 0.6, flip: (x as number) > 0, talk: i < 2 ? 1 : 0, front: i === 3 ? "R" : undefined, armR: [0.22, 0.5], armRK: i === 3 ? 1 : 0, holdR: i === 3 ? { kind: "case", color: "#3a5a3a" } : undefined }} />)}
    <group position={[3.8, 0, -0.9]}><Cart p={[0, 0, 0]} rotY={1.4} /></group>
    <Person p={[w.x, 0, w.z]} h={3.3} look={yama} f={f} pose={{ ...gait(w), mood: "smile", holdL: { kind: "case" }, lookX: 0.4 }} />
    <HotSpot p={[-1, 0, 1.6]} s={[16, 6]} o={0.18} /><Dust t={t} n={14} area={[8, 6, 4]} color="rgba(255,230,180,.9)" />
  </>; }}</Scene></AbsoluteFill>); };
