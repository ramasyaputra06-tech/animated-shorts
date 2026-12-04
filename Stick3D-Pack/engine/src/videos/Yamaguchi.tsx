// "Tsutomu Yamaguchi — survivor of both atomic bombs" — 9:16 720x1280 30fps, 11 scenes (54.37 s). Puppet v4 acting + lighting v2 + open world.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, Easing, Audio, staticFile } from "remotion";
import { Box, Cyl, Ball, CanvasPlane, Surface, INK } from "../style/toon";
import { Look } from "../style/puppet";
import { Person, Lights, Grade, Sign, Desk, seg, lerp, clamp, V3 } from "../style/kit";
import { Glow, Shaft, Plant, Rug, Dust, Chair, Cabinet, Shelf, WallDoor, SideWall, Lamp, Frame } from "../style/props";
import { Cam, Key, Mug, Bench } from "../style/extra";
import { Scene, Ctx, Way, wp, gait, pop, EIO, moodAt, track, track2 } from "../style/anim";
import { Sky, RealOcean } from "../style/sea";
import { LightBeam, HotSpot, Grass } from "../style/light";
import { Clouds, Coast, Gulls } from "../style/world";
import { JpHouse, StreetClock, Station, B29, Parachute, AtomicFlash, Shockwave, SteamTrain, Rails, CherryTree, Crane, Machiya, UtilityPole, Wire, Pine, StoneLantern, Cart, WaterBarrel, Bicycle, Mountains, DirtRoad, CityInstanced, TreesInstanced, MushroomCloud, DomeHall, CastleTower, River, FlatBridge, Chimney, Torii, Pagoda, ArchBridge, KoiPond, BambooFence, Hedge, CityStreets } from "../style/japan";
import { GrassField, Minka, CountryPath, pathCurve, nearPath } from "../style/nature";
const FIELD_PATHS: [number, number][][] = [[[3.6, 9], [3.0, 3], [2.4, -1.5], [-1.5, -5.0], [-6.2, -6.6]], [[2.4, -1.5], [5.0, -6.0], [8.2, -10.0]], [[-1.5, -5.0], [-1.2, -12], [-0.8, -20.5]]];
const FIELD_CURVES = FIELD_PATHS.map(pathCurve);
const fieldAvoid = (x: number, z: number) => nearPath(FIELD_CURVES, x, z, 1.0);
import { Captions } from "../Main";

const yama: Look = { skin: "#f1d0b0", body: "#6b7a8a", outfit: "suit", tie: "#2b3350", shirt: "#f4f4f4", hair: "short", hairColor: "#141414", shoe: "#1b1b2a" };
const yamaB: Look = { ...yama, bandage: true };
const yamaOld: Look = { skin: "#ecc9a8", body: "#3a4a6a", outfit: "blazer", shirt: "#fff", hair: "grey", glasses: true, shoe: "#2a1a12" };
const boss: Look = { skin: "#e8c39e", body: "#2b2f3a", outfit: "suit", tie: "#8a1c2c", hair: "swept", hairColor: "#3a3a3a", glasses: true, shoe: "#111" };
const towns: Look[] = [{ skin: "#f1d0b0", body: "#c0392b", outfit: "shirt", hair: "bob", hairColor: "#111" }, { skin: "#e8c39e", body: "#e8dcc0", outfit: "shirt", hair: "short", hairColor: "#222", hat: "#3a3a3a" }, { skin: "#f6d6bd", body: "#2f8c5a", outfit: "hoodie", hair: "short", hairColor: "#111" }];
const SUN: V3 = [-14, 8, 10]; // low golden morning sun -> long shadows across the street
const Day: React.FC<{ t: number; fog?: string; farClouds?: boolean }> = ({ t, fog = "#d9e6f0", farClouds }) => (<>
  <fog attach="fog" args={[fog, 160, 1100]} /><Sky top="#3d86e0" bottom="#dcecfa" z={-950} y={160} k={7} />{farClouds ? <Clouds t={t} n={8} seed={7} area={[-400, 400, -700, -560]} y={[150, 230]} /> : <Clouds t={t} n={10} seed={7} area={[-150, 150, -210, -110]} y={[38, 66]} />}<Mountains z={-140} />
</>);
const ROW: [number, string, string, string, 1 | 2][] = [[-17, "#4f5866", "#7a1f2a", "米屋", 2], [-11.4, "#5a5f66", "#1f3f7a", "酒", 2], [-5.8, "#4a525e", "#2f5a3a", "茶屋", 1], [5.8, "#545c68", "#7a1f2a", "薬", 2], [11.4, "#4f5866", "#1f3f7a", "呉服", 2], [17, "#5a5f66", "#5a2a6a", "本", 1]];
// dressed street: machiya row (front wall at z0+2), back row, poles + sagging wires, pines, lanterns, carts, barrels, bicycle
const Town: React.FC<{ t: number; z0?: number; back?: boolean; dress?: boolean }> = ({ t, z0 = -6, back = true, dress = true }) => (<>
  {ROW.map(([x, roof, nor, sg, st], i) => <Machiya key={i} p={[x, 0, z0 - (i % 2) * 0.4]} w={5.2} roof={roof} noren={nor} sign={sg} t={t} storeys={st} />)}
  {back ? [-14, -6, 2, 10, 18].map((x, i) => <Machiya key={"b" + x} p={[x, 0, z0 - 9 - (i % 2)]} w={6} roof={i % 2 ? "#5a5f66" : "#4f5866"} lantern={false} />) : null}
  {dress ? <>
    {[-15, -3, 9, 21].map((x) => <UtilityPole key={x} p={[x, 0, z0 + 3.4]} />)}
    {[-15, -3, 9].map((x) => <React.Fragment key={"w" + x}><Wire a={[x - 0.8, 6.65, z0 + 3.4]} b={[x + 11.2, 6.65, z0 + 3.4]} /><Wire a={[x + 0.8, 6.65, z0 + 3.4]} b={[x + 12.8, 6.65, z0 + 3.4]} sag={0.7} /></React.Fragment>)}
    <Pine p={[-21, 0, z0 - 2]} s={1.3} /><Pine p={[22, 0, z0 - 3]} s={1.4} seed={2} /><Pine p={[-2.5, 0, z0 - 12]} s={1.6} seed={3} />
    <StoneLantern p={[-8.6, 0, z0 + 3.1]} /><StoneLantern p={[3.0, 0, z0 + 3.1]} /><Cart p={[9.6, 0, z0 + 3.4]} rotY={0.3} /><WaterBarrel p={[-3.1, 0, z0 + 3.0]} /><WaterBarrel p={[13.6, 0, z0 + 2.9]} /><Bicycle p={[-12.4, 0, z0 + 3.1]} rotY={0.1} />
  </> : null}
</>);

/* =================== S1 0 – 6.35  "...halfway to the train station when he realizes he forgot his hanko stamp. He turns back." =================== */
const K1: Key[] = [{ t: 0, pos: [-4.5, 3.0, 9.5], look: [-1.5, 2.4, -3], fov: 58 }, { t: 3.6, pos: [0.2, 2.6, 7.6], look: [1.2, 2.3, -2], fov: 52 }, { t: 4.9, pos: [1.2, 2.5, 5.4], look: [1.4, 2.6, -1.4], fov: 46 }, { t: 6.45, pos: [-0.6, 2.8, 7.0], look: [0, 2.4, -1.4], fov: 52 }];
const W1: Way = [[0, -6.0, -1.4], [3.55, 1.4, -1.4], [5.55, 1.4, -1.4], [6.4, -0.8, -1.4]];
const S1 = ({ t, f }: Ctx) => {
  const w = wp(t, W1), g = gait(w), pat = seg(t, 3.95, 4.15) * (1 - seg(t, 4.9, 5.2)), bub = pop(t, 4.45, 0.3) * (1 - seg(t, 5.6, 5.9));
  const m = moodAt(t, [[0, "smile"], [3.92, "shock"], [4.6, "worry"], [5.45, "gulp"]], 0.25);
  return (<>
    <Cam t={t} keys={K1} /><Lights warm="#ffd59a" sun={SUN} at={[0, 0, -3]} spread={20} fill={1.0} power={1.6} sky="#bcd6f2" ground="#c8a070" /><Day t={t} />
    <Surface p={[0, -0.01, -20]} s={[140, 90]} rot={[-Math.PI / 2, 0, 0]} kind="stone" a="#c9bba2" b="#b5a68c" unit={2.6} /><DirtRoad z={-0.4} w={6} L={90} />
    <Station p={[2, 0, -26]} name="HIROSHIMA STATION" /><Town t={t} z0={-7} />
    <StreetClock p={[-6.2, 0, -3.4]} hm={[8, 2]} /><Bench p={[0.6, 0, -3.8]} /><Plant p={[-13.8, 0, -3.6]} s={1.1} />
    {towns.map((l, i) => { const p2 = wp(t, [[0, [8, -10, 3][i], 0.6 + i * 0.7], [6.4, [3, -4, 9][i], 0.6 + i * 0.7]]); return <Person key={i} p={[p2.x, 0, p2.z]} h={3.1} look={l} f={f + i * 9} pose={{ ...gait(p2), mood: "smile" }} />; })}
    <Person p={[w.x, 0, w.z]} h={3.3} look={yama} f={f} pose={{ ...g, ...m, holdL: { kind: "case" }, front: "R", armR: track2(t, [[3.9, 0.22, 0.3], [4.15, 0.08, 0.37], [4.9, 0.08, 0.37], [5.2, 0.22, 0.3]]), armRK: pat, gripR: 0.2,
      lean: track(t, [[3.5, 0], [3.95, -0.1], [4.5, 0.05], [5.4, 0.08], [5.7, -0.03]]), headTilt: track(t, [[3.9, 0], [4.3, 0.12], [5.3, -0.08]]), lookX: t < 3.9 ? 0.5 : t < 5.5 ? 0 : -0.8 }} />
    {bub > 0.01 ? <CanvasPlane p={[w.x + 1.5, 4.2, w.z]} s={[2.0 * bub, 1.66 * bub]} px={[288, 240]} face draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.ellipse(W / 2, H * 0.42, W * 0.45, H * 0.38, 0, 0, 7); c.fill(); c.stroke(); for (const [x, y, r] of [[50, 206, 12], [28, 228, 7]] as number[][]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); }
      c.fillStyle = "#e8d3a8"; c.fillRect(W / 2 - 46, 50, 34, 90); c.strokeRect(W / 2 - 46, 50, 34, 90); c.fillStyle = "#c0262e"; c.fillRect(W / 2 - 48, 130, 38, 14); c.fillStyle = "#c0262e"; c.beginPath(); c.arc(W / 2 + 40, 110, 32, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = "900 30px serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("山口", W / 2 + 40, 112); }} /> : null}
  </>);
};

/* =================== S2 6.35 – 12.0  "At 8:15 a.m., high above Hiroshima, a B-29 drops two small parachutes." =================== */
const K2: Key[] = [{ t: 6.3, pos: [-2.6, 4.0, 1.6], look: [-3.2, 4.1, -3.6], fov: 40 }, { t: 7.6, pos: [-2.0, 3.0, 4.5], look: [-1.0, 4.0, -4], fov: 52 }, { t: 9.0, pos: [-0.6, 1.6, 6.2], look: [1, 10, -30], fov: 62 }, { t: 12.1, pos: [-0.4, 1.5, 6.4], look: [3, 10, -32], fov: 62 }];
const S2 = ({ t, f }: Ctx) => {
  const px = lerp(-40, 34, (t - 6.3) / 6), drop = (i: number) => { const d = Math.max(0, t - 10.12 - i * 0.12); return [lerp(-40, 34, (10.12 + i * 0.12 - 6.3) / 6) + d * 2 + i * 1.5, 26 - Math.min(d, 0.8) * 3 - Math.max(0, d - 0.8) * 1.0, -40] as V3; };
  const m = moodAt(t, [[6.3, "worry"], [9.2, "deadpan"], [10.2, "worry"], [11.2, "gulp"]], 0.3), shade = seg(t, 8.6, 9.0);
  return (<>
    <Cam t={t} keys={K2} /><Lights warm="#ffd59a" sun={SUN} at={[0, 0, -3]} spread={20} fill={1.0} power={1.6} sky="#bcd6f2" ground="#c8a070" /><Day t={t} />
    <Surface p={[0, -0.01, -20]} s={[140, 90]} rot={[-Math.PI / 2, 0, 0]} kind="stone" a="#c9bba2" b="#b5a68c" unit={2.6} /><DirtRoad z={0.6} w={6} L={90} /><Town t={t} z0={-7} />
    <StreetClock p={[-3.2, 0, -3.4]} hm={[8, 15]} />
    <B29 p={[px, 26, -40]} rotY={0} s={1.9} /><Glow p={[px, 26, -39]} r={3} color="rgba(255,255,255,1)" o={0.5} />
    {t > 10.12 ? [0, 1].map((i) => <Parachute key={i} p={drop(i)} s={1.6} sway={Math.sin(t * 2 + i) * 0.15} />) : null}
    <Person p={[0.4, 0, 1.0]} h={3.3} look={yama} f={f} pose={{ ...m, holdL: { kind: "case" }, front: "R", armR: [0.14, 0.86], armRK: shade, gripR: 0, lookY: seg(t, 8.4, 8.9), headTilt: -0.1 * shade, lean: -0.05 * shade }} />
  </>);
};

/* =================== S3 12.0 – 14.5  "Then the sky explodes white." — dense Hiroshima from above, river, dome hall, castle =================== */
const K3: Key[] = [{ t: 11.9, pos: [8, 24, 40], look: [-4, 6, -40], fov: 56 }, { t: 14.6, pos: [6, 22, 34], look: [-4, 8, -40], fov: 60 }];
const CITY_TREES: [number, number][] = Array.from({ length: 90 }, (_, i) => [-75 + ((i * 37) % 150), 25 - ((i * 53) % 120)] as [number, number]).filter(([x, z]) => Math.abs(z + 30) > 6);
const S3 = ({ t, f }: Ctx) => {
  const k = seg(t, 13.1, 14.3, Easing.out(Easing.cubic)), white = seg(t, 13.15, 13.4) * (1 - seg(t, 13.9, 14.4) * 0.6);
  return (<>
    <Cam t={t} keys={K3} impacts={[[13.6, 0.06]]} /><Lights warm="#ffd59a" sun={SUN} at={[0, 0, -30]} spread={70} fill={1.0} power={1.5 + 4 * white} sky="#bcd6f2" ground="#c8a070" />
    <Day t={t} /><Surface p={[0, 0, -40]} s={[260, 220]} rot={[-Math.PI / 2, 0, 0]} kind="stone" a="#8f8468" b="#857a5e" unit={3} />
    <River x0={-130} x1={130} z={-30} w={8} t={t} /><River x0={-130} x1={130} z={-74} w={6} t={t} />
    <FlatBridge p={[1.6, 0, -30]} L={10} /><FlatBridge p={[-24, 0, -30]} L={10} /><FlatBridge p={[27.2, 0, -30]} L={10} /><FlatBridge p={[1.6, 0, -74]} L={8} /><FlatBridge p={[-24, 0, -74]} L={8} />
    <CityInstanced area={[-90, 90, -120, 30]} n={620} seed={5} avoid={[[-130, 130, -35, -25], [-130, 130, -78, -70], [-16, 0, -26, -14], [16, 34, -80, -58]]} />
    <TreesInstanced pts={CITY_TREES} s={1.4} /><CityStreets area={[-90, 90, -120, 30]} main={{ x: [0], z: [-9.6, -57.6] }} t={t} gaps={[[-35, -25], [-78, -70]]} />
    <DomeHall p={[-8, 0, -20]} s={0.9} rotY={0.1} /><CastleTower p={[25, 0, -68]} s={1.1} />
    {[[30, -10], [44, -40], [-40, -50], [-58, -14]].map(([x, z], i) => <Chimney key={i} p={[x, 0, z]} h={10} t={t + i} />)}
    {[[-6, 22], [4, 24], [-14, 18], [12, 20]].map(([x, z], i) => <Machiya key={i} p={[x, 0, z]} w={5} storeys={2} lantern={false} roof={i % 2 ? "#5a5f66" : "#4f5866"} />)}
    <AtomicFlash p={[-6, 26, -34]} k={k} s={1.2} /><Shockwave p={[-6, 0.2, -34]} r={k * 90} o={0.6 * (1 - k)} />
    <Glow p={[0, 14, -10]} r={90} color="rgba(255,255,250,1)" o={white * 0.9} />{void f}
  </>);
};

/* =================== S4 14.5 – 21.1  "Three kilometers from ground zero, his eardrums burst, he goes temporarily blind, and his upper body is burned." =================== */
const K4: Key[] = [{ t: 14.4, pos: [4, 4.5, 12], look: [-10, 22, -120], fov: 60 }, { t: 16.3, pos: [2.4, 3.0, 6.4], look: [0.4, 2.6, -1], fov: 50 }, { t: 18.6, pos: [1.2, 2.6, 4.2], look: [0.3, 2.7, -1], fov: 44 }, { t: 21.2, pos: [-1.8, 3.0, 5.6], look: [0.2, 2.2, -1], fov: 50 }];
const S4 = ({ t, f }: Ctx) => {
  const ruler = seg(t, 14.6, 15.6), push = seg(t, 15.9, 16.3, Easing.out(Easing.cubic)), ear = seg(t, 16.6, 16.9) * (1 - seg(t, 18.6, 18.9)), blind = seg(t, 18.7, 19.0), soot = seg(t, 20.4, 20.9);
  const m = moodAt(t, [[14.4, "worry"], [16.0, "shock"], [16.7, "angry"], [18.7, "gulp"], [20.4, "worry"]], 0.25);
  const P: V3 = [lerp(0, 1.0, push), 0, -1.0];
  return (<>
    <Cam t={t} keys={K4} impacts={[[16.0, 0.05]]} /><Lights warm="#ffd9a8" sun={[-30, 18, -40]} at={[0, 0, -2]} spread={16} fill={0.9} power={1.4} /><Day t={t} fog="#e8dcc8" farClouds />
    <Surface p={[0, 0, -20]} s={[90, 80]} rot={[-Math.PI / 2, 0, 0]} kind="grass" a="#5f8a32" b="#4e7a28" unit={2.6} /><GrassField area={[-16, 16, -22, 7]} n={26000} t={t} seed={3} h={0.32} skip={[[-1.0, 2.2, -1.8, -0.2]]} avoid={fieldAvoid} />{FIELD_PATHS.map((pp, i) => <CountryPath key={i} pts={pp} w={i === 0 ? 1.7 : 1.3} />)}
    <MushroomCloud p={[-40, -6, -280]} k={seg(t, 14.4, 21, Easing.out(Easing.quad)) * 0.8 + 0.2} s={3.8} t={t} /><Glow p={[-34, 30, -230]} r={70} color="rgba(255,190,120,1)" o={0.25 * (1 - seg(t, 14.4, 17))} />
    <CanvasPlane p={[-4, 0.05, -20]} rot={[-Math.PI / 2, 0, -0.18]} s={[1.4, 44]} px={[60, 600]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = "#ffd23a"; c.lineWidth = 10; c.setLineDash([30, 20]); c.beginPath(); c.moveTo(W / 2, H); c.lineTo(W / 2, H * (1 - ruler)); c.stroke(); }} />
    {ruler > 0.9 ? <Sign p={[-2.6, 2.6, -14]} s={[2.4, 1.1]} text="3 KM" bg="#ffd23a" fg="#1b1b2a" size={110} /> : null}
    <Minka p={[-8.2, 0, -9.5]} rotY={0.45} /><Minka p={[9.5, 0, -13]} rotY={-0.5} roof="kawara" w={6} /><Minka p={[-1, 0, -24]} rotY={0.1} w={6.5} color="#9a7a46" /><Pine p={[11, 0, -10]} s={1.3} /><Box p={[3, 0.5, -3]} s={[2, 1, 0.3]} color="#7a5a36" />
    {t > 18.7 ? <Glow p={[P[0], 2.6, P[2] + 1.2]} r={3.5} color="rgba(255,255,255,1)" o={0.55 * blind} /> : null}
    <Person p={P} h={3.3} look={yama} f={f} pose={{ ...m, holdL: t < 16 ? { kind: "case" } : undefined, front: "both", armR: [0.24, 0.66], armL: [-0.24, 0.66], armRK: ear, armLK: ear, gripR: 0, gripL: 0, ears: ear,
      face: blind > 0 ? { lid: 0.35 + 0.6 * blind } : undefined, soot, sweat: soot * 0.6, squash: t > 15.95 && t < 16.3 ? -0.08 : 0, lean: track(t, [[15.9, 0], [16.1, 0.22], [16.8, 0.06], [20.4, 0.06], [20.8, 0.15]]), hunch: 0.3 * ear + 0.4 * soot, nerv: 0.6 * Math.max(ear, soot) }} />
    <Dust t={t} n={16} area={[6, 5, 4]} color="rgba(255,220,170,.9)" fall={t > 16} />
  </>);
};

/* =================== S5 21.1 – 24.1  "He survives, and takes a train home to his hometown." =================== */
const plat = (t: number) => lerp(-10, 6, (t - 21.1) / 3) - 11.75;
const K5: Key[] = Array.from({ length: 9 }, (_, i) => { const t = 20.9 + i * 0.42; return { t, pos: [plat(t) + 2.0, 3.0, 8.0] as V3, look: [plat(t) + 0.4, 2.0, -2] as V3, fov: 54 }; });
const S5 = ({ t, f }: Ctx) => {
  const tx = lerp(-10, 6, (t - 21.1) / 3);
  return (<>
    <Cam t={t} keys={K5} /><Lights warm="#ffe2b0" sun={[-14, 10, 12]} at={[0, 0, -2]} spread={20} fill={1.0} power={1.3} /><Day t={t} />
    <Surface p={[0, 0, -30]} s={[120, 90]} rot={[-Math.PI / 2, 0, 0]} kind="grass" a="#8ab85a" b="#6a9a3a" unit={3} /><Coast z={-90} />
    <Rails z={-2} />{[-24, -12, 12, 24].map((x) => <Cyl key={x} p={[x, 2.4, 1]} rt={0.1} h={4.8} color="#5a3a22" line={2} />)}
    {[[-14, -12], [9, -14], [20, -10], [-30, -13]].map(([x, z], i) => <Machiya key={i} p={[x, 0, z]} w={5} storeys={1} lantern={false} roof={i % 2 ? "#545c68" : "#4f5866"} />)}<Pine p={[-22, 0, -9]} s={1.4} /><Pine p={[2, 0, -12]} s={1.2} seed={3} />
    <SteamTrain p={[tx, 0, -2]} t={t} cars={2} />
    <Box p={[tx - 11.7, 0.75, -2]} s={[1.1, 0.12, 1.8]} color="#5a3a22" line={2} /><Box p={[tx - 12.2, 1.3, -2]} s={[0.08, 1.0, 1.8]} color="#2b2f3a" line={2} />
    <Person p={[tx - 11.75, 0.8, -2.0]} sy={0.8} h={2.9} look={{ ...yama, bandage: true }} f={f} pose={{ mood: "worry", mood2: "deadpan", moodK: seg(t, 22.0, 22.6), soot: 0.6, headTilt: -0.12, front: "R", armR: [0.18, 0.62], armRK: 1, gripR: 1, lookX: -0.6 }} />
    <Sign p={[2, 2.2, 1.6]} s={[2.6, 0.8]} text="← NAGASAKI" bg="#f6efd9" fg="#1b1b2a" size={56} /><Gulls t={t} center={[0, 18, -40]} n={4} />
  </>);
};

/* =================== shared office (Nagasaki, Mitsubishi, Aug 9) =================== */
const Office: React.FC<{ t: number; flash?: number }> = ({ t, flash = 0 }) => (<>
  <Lights warm="#fff0d0" sun={[8, 10, -14]} at={[0, 0, -2]} spread={12} fill={0.9} power={1.1 + flash * 6} />
  <Surface p={[0, 0, -2]} s={[20, 16]} rot={[-Math.PI / 2, 0, 0]} kind="plank" a="#a8794a" b="#986a3e" unit={1.6} />
  <WallDoor z={-6} W={20} kind="plain" a="#e6dcc4" b="#e6dcc4" door={{ x: -5.5, w: 2.2, h: 4.2 }} base="#6b4a2b" cast />
  <Box p={[-5.5, 3, -9]} s={[4, 6, 0.3]} color="#c9bfa8" /><Box p={[-5.5, 0.05, -7.5]} s={[3, 0.1, 3]} color="#a8794a" line={1} />
  <SideWall x={-9} kind="plain" a="#ddd2b8" b="#ddd2b8" />
  {/* big window on the right wall looking at the hills of Nagasaki */}
  <group position={[8.9, 3.6, -2.2]} rotation={[0, -Math.PI / 2, 0]}><CanvasPlane p={[0, 0, 0]} s={[5.4, 3.6]} px={[540, 360]} frame="#6b4a2b" draw={(c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, flash > 0.05 ? "#ffffff" : "#6aaef0"); g.addColorStop(1, flash > 0.05 ? "#fff6d8" : "#d6ecff"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (flash < 0.6) { c.globalAlpha = 1 - flash; c.fillStyle = "#4a8a3e"; c.beginPath(); c.moveTo(0, H); c.quadraticCurveTo(W * 0.25, H * 0.35, W * 0.5, H * 0.62); c.quadraticCurveTo(W * 0.75, H * 0.3, W, H * 0.55); c.lineTo(W, H); c.fill(); c.fillStyle = "#2a6aa8"; c.fillRect(0, H * 0.82, W, H * 0.18); c.globalAlpha = 1; }
    c.strokeStyle = "#6b4a2b"; c.lineWidth = 10; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.stroke(); }} /></group>
  <SideWall x={9.02} kind="plain" a="#ddd2b8" b="#ddd2b8" />
  {flash > 0.01 ? <><LightBeam from={[9, 3.6, -2.2]} to={[-2, 0, -0.5]} w={4.5} color="#ffffff" o={0.3 * flash} t={t} dust={18} /><HotSpot p={[0, 0, -1]} s={[10, 8]} o={0.8 * flash} color="255,255,245" /></> : <LightBeam from={[9, 4.6, -2.2]} to={[3, 0, -1.2]} w={3} o={0.12} t={t} dust={10} />}
  <Desk p={[2.2, 0, -3.2]} w={3.6} top="#7a5232" leg="#5a3a22" /><Chair p={[2.2, 0, -4.4]} rotY={0} color="#5a3a22" />
  <Box p={[1.4, 1.22, -3.1]} s={[0.9, 0.3, 0.6]} color="#2b2f3a" line={2} /><Box p={[1.4, 1.42, -3.3]} s={[0.8, 0.16, 0.1]} color="#f6efd9" line={1} />
  {[2.6, 3.0, 3.3].map((x, i) => <Box key={x} p={[x, 1.13 + i * 0.03, -3.0]} s={[0.7, 0.02, 0.9]} color="#f7f1dc" line={1} rot={[0, i * 0.15, 0]} />)}<Mug p={[3.6, 1.28, -3.4]} />
  <Box p={[-2.4, 1.3, -5.2]} s={[2.6, 0.12, 1.6]} color="#e6dcc4" rot={[0.5, 0, 0]} /><Box p={[-2.4, 0.6, -5.2]} s={[0.14, 1.2, 0.14]} color="#5a3a22" line={2} />
  <CanvasPlane p={[-2.4, 1.38, -5.15]} rot={[-Math.PI / 2 + 0.5, 0, 0]} s={[2.4, 1.4]} px={[240, 140]} draw={(c, W, H) => { c.fillStyle = "#2a4a8a"; c.fillRect(0, 0, W, H); c.strokeStyle = "#cfe0ff"; c.lineWidth = 2; c.strokeRect(10, 20, 120, 60); c.beginPath(); c.arc(180, 70, 30, 0, 7); c.moveTo(30, 110); c.lineTo(220, 110); c.stroke(); }} />
  <Cabinet p={[-7.6, 0, -5.2]} /><Shelf p={[5.4, 0, -5.4]} w={2.4} rows={4} seed={5} wood="#5a3a22" />
  <CanvasPlane p={[0.4, 4.6, -5.9]} s={[1.3, 1.6]} px={[200, 240]} frame={INK} draw={(c, W, H) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, W, H); c.fillStyle = "#c0262e"; c.fillRect(0, 0, W, 60); c.fillStyle = "#fff"; c.font = "900 40px Inter, Arial"; c.textAlign = "center"; c.fillText("AUG 1945", W / 2, 44); c.fillStyle = "#1b1b2a"; c.font = "900 120px Inter, Arial"; c.fillText("9", W / 2, 190); }} />
  <Sign p={[-1.8, 4.9, -5.9]} s={[2.4, 0.7]} text="MITSUBISHI" bg="#2b2f3a" fg="#f6efd9" size={50} /><Lamp p={[7.4, 0, -4.6]} h={3} />
  <Rug p={[0, 0, -0.6]} s={[6, 3.4]} a="#7a2a2a" b="#e8c06a" /><Dust t={t} n={10} area={[6, 5, 3]} />
</>);

/* =================== S6 24.1 – 32.2  "Three days later, face still bandaged, he walks into the office and tells his boss what he saw: one bomb wiped out an entire city." =================== */
const K6: Key[] = [{ t: 24.0, pos: [-3.5, 3.0, 7.5], look: [-5.0, 2.5, -5], fov: 54 }, { t: 27.2, pos: [-1.6, 3.0, 7.2], look: [-1.0, 2.6, -2], fov: 54 }, { t: 29.4, pos: [0.4, 2.9, 6.2], look: [0.6, 2.7, -2], fov: 50 }, { t: 32.3, pos: [1.2, 2.9, 5.6], look: [0.8, 2.8, -2], fov: 48 }];
const W6: Way = [[24.4, -5.5, -8.0], [25.6, -5.5, -5.0], [27.4, -1.0, -1.4], [32.3, -1.0, -1.4]];
const S6 = ({ t, f }: Ctx) => {
  const w = wp(t, W6), wide = seg(t, 29.4, 29.8) * (1 - seg(t, 31.7, 32.1)), m = moodAt(t, [[24, "worry"], [28.6, "gulp"], [29.4, "shock"], [31.0, "worry"]], 0.3);
  const bm = moodAt(t, [[24, "smile"], [26.9, "deadpan"], [29.8, "worry"]], 0.35);
  return (<>
    <Cam t={t} keys={K6} /><Office t={t} />
    <Person p={[2.6, 0, -2.3]} h={3.3} look={boss} f={f} pose={{ ...bm, lookX: -1, flip: true, holdR: { kind: "paper" }, front: "R", armR: [0.2, 0.5], armRK: 1, lean: -0.04, headTilt: track(t, [[29, 0], [30, 0.1]]) }} />
    <Person p={[w.x, 0, w.z]} h={3.3} look={yamaB} f={f} pose={{ ...gait(w), ...m, soot: 0.35, talk: t > 27.8 && t < 32 ? 1 : 0, lookX: 1, front: "both", armR: [lerp(0.22, 0.46, wide), lerp(0.3, 0.9, wide)], armL: [lerp(-0.22, -0.46, wide), lerp(0.3, 0.9, wide)], armRK: Math.max(wide, seg(t, 27.8, 28.2) * 0.5), armLK: wide, gripR: 0, gripL: 0, lean: 0.06 * wide, hunch: 0.25 * (1 - wide) }} />
  </>);
};

/* =================== S7 32.2 – 37.6  "His boss doesn't believe it. You're an engineer, he says, do the math, how could one bomb do that?" =================== */
const K7: Key[] = [{ t: 32.1, pos: [-2.4, 3.0, 4.0], look: [2.4, 2.6, -2.6], fov: 48 }, { t: 37.7, pos: [-1.6, 2.9, 3.0], look: [2.4, 2.7, -2.6], fov: 44 }];
const S7 = ({ t, f }: Ctx) => {
  const tap = Math.max(0, Math.sin(t * 9)) * seg(t, 35.2, 35.4) * (1 - seg(t, 36.0, 36.2)), shake = seg(t, 32.3, 32.6) * (1 - seg(t, 33.2, 33.4));
  const bm = moodAt(t, [[32.1, "deadpan"], [32.7, "angry"], [34.6, "deadpan"], [36.0, "angry"]], 0.3);
  return (<>
    <Cam t={t} keys={K7} /><Office t={t} />
    <Person p={[2.6, 0, -2.3]} h={3.3} look={boss} f={f} pose={{ ...bm, lookX: -1, flip: true, talk: t > 33.5 && t < 37.4 ? 1 : 0, holdR: { kind: "paper", angle: -0.2 + tap * 0.15 }, front: "R", armR: [0.24, 0.55 + tap * 0.03], armRK: 1, arms: t > 36 ? "shrug" : undefined, armK: seg(t, 36.0, 36.3),
      headTilt: Math.sin(t * 6) * 0.07 * shake + track(t, [[33.5, 0], [34, 0.08], [35.2, -0.05]]), lean: track(t, [[33.5, 0], [34.2, 0.1], [36, 0.05]]) }} />
    <Person p={[-1.0, 0, -1.4]} h={3.3} look={yamaB} f={f} pose={{ mood: "worry", mood2: "gulp", moodK: seg(t, 36.4, 36.8), soot: 0.35, lookX: 1, hunch: 0.35, front: "R", armR: [0.1, 0.42], armRK: 1, gripR: 0.6 }} />
  </>);
};

/* =================== S8 37.6 – 41.2  "At that exact moment, the window flashes blinding white." =================== */
const K8: Key[] = [{ t: 37.5, pos: [-3.0, 3.4, 11.0], look: [2.0, 3.0, -2], fov: 60 }, { t: 39.6, pos: [-2.6, 3.3, 10.2], look: [2.3, 3.1, -2], fov: 58 }, { t: 41.3, pos: [-2.8, 3.4, 10.6], look: [2.2, 3.0, -2], fov: 60 }];
const S8 = ({ t, f }: Ctx) => {
  const fl = seg(t, 39.55, 39.75) * (1 - seg(t, 40.6, 41.2) * 0.5), turn = seg(t, 39.6, 39.9);
  const m = moodAt(t, [[37.5, "gulp"], [39.65, "shock"]], 0.15);
  return (<>
    <Cam t={t} keys={K8} impacts={[[39.7, 0.05]]} fovKick={[39.6]} /><Office t={t} flash={fl} />
    <Person p={[2.6, 0, -2.3]} h={3.3} look={boss} f={f} pose={{ ...m, lookX: 1, flip: false, holdR: t < 39.7 ? { kind: "paper" } : undefined, front: "R", armR: [0.2, 0.5], armRK: 1 - turn, arms: "head", armK: turn, face: fl > 0.3 ? { lid: 0.6 } : undefined, lean: -0.12 * turn }} />
    <Person p={[-1.0, 0, -1.4]} h={3.3} look={yamaB} f={f} pose={{ ...m, soot: 0.35, lookX: 1, arms: "head", armK: turn, face: fl > 0.3 ? { lid: 0.6 } : undefined, hunch: 0.5 * turn, lean: -0.1 * turn }} />
    {t > 39.7 && t < 40.4 ? [0, 1, 2, 3, 4, 5].map((i) => { const d = t - 39.7; return <Box key={i} p={[2.4 + i * 0.3 - d * 4, 1.15 + d * 2 - d * d * 4, -3 + Math.sin(i) * 0.4]} s={[0.6, 0.02, 0.8]} color="#f7f1dc" line={1} rot={[d * 5 + i, i, d * 3]} />; }) : null}
  </>);
};

/* =================== S9 41.2 – 43.0  "His hometown is Nagasaki." =================== */
const K9: Key[] = [{ t: 41.1, pos: [-6, 9, 30], look: [14, 24, -120], fov: 60 }, { t: 43.1, pos: [-4, 8, 24], look: [16, 26, -120], fov: 60 }];
const S9 = ({ t, f }: Ctx) => (<>
  <Cam t={t} keys={K9} /><Lights warm="#ffe8c8" sun={[20, 20, -40]} at={[0, 0, -10]} spread={40} fill={1.0} power={1.2} /><Day t={t} fog="#e8e0d0" farClouds />
  <RealOcean t={t} sun={[20, 20, -40]} color="#0c5590" y={-0.3} mirror={0.36} body={0.95} />
  {[-60, -30, 30, 60].map((x, i) => <Ball key={x} p={[x, -4, -70 - (i % 2) * 10]} r={1} color={i % 2 ? "#4a8a3e" : "#3d7a35"} ink={0} s={[34, 20, 18]} />)}
  {Array.from({ length: 14 }, (_, i) => <Machiya key={i} p={[-36 + (i % 7) * 12, 0, -42 - Math.floor(i / 7) * 10]} w={6} roof={i % 2 ? "#5a5f66" : "#4f5866"} storeys={i % 3 === 0 ? 1 : 2} lantern={false} />)}<Pine p={[-44, 0, -46]} s={2} /><Pine p={[46, 0, -50]} s={2.2} seed={2} />
  <Box p={[0, -0.2, -46]} s={[90, 0.4, 20]} color="#b9ae98" /><MushroomCloud p={[52, -6, -280]} k={0.25 + seg(t, 41.2, 43.0) * 0.55} s={3.8} t={t} /><Glow p={[46, 20, -235]} r={80} color="rgba(255,240,215,1)" o={0.55 * (1 - seg(t, 41.2, 42.6))} />
  <Sign p={[-6, 8, -10]} s={[6, 1.6]} text="NAGASAKI" bg="#c0262e" fg="#fff" size={150} /><Gulls t={t} center={[-4, 12, -20]} n={5} />{void f}
</>);

/* =================== S10 43.0 – 47.5  "Once again he's three kilometers from ground zero. Once again he survives." =================== */
const K10: Key[] = [{ t: 42.9, pos: [0, 3.4, 8.8], look: [0, 3.6, -4], fov: 56 }, { t: 47.6, pos: [0.2, 3.0, 7.2], look: [0.2, 3.0, -4], fov: 52 }];
const S10 = ({ t, f }: Ctx) => {
  const c1 = seg(t, 43.2, 43.7), c2 = seg(t, 43.9, 44.8), up = seg(t, 46.5, 47.1, Easing.out(Easing.back(1.6)));
  return (<>
    <Cam t={t} keys={K10} /><Lights warm="#fff0d8" sun={[-6, 12, 10]} at={[0, 0, -3]} spread={10} fill={1.0} power={1.0} />
    <Surface p={[0, 0, -2]} s={[20, 14]} rot={[-Math.PI / 2, 0, 0]} kind="plank" a="#8a6a4a" b="#7a5c3e" unit={1.6} /><Surface p={[0, 4.5, -6]} s={[20, 9]} kind="plain" a="#2a3550" b="#2a3550" />
    <CanvasPlane p={[0, 4.2, -5.9]} s={[8.4, 5.6]} px={[840, 560]} frame="#6b4a2b" draw={(c, W, H) => {
      c.fillStyle = "#bfe0f2"; c.fillRect(0, 0, W, H); c.fillStyle = "#9fd07a"; c.strokeStyle = "#3a6a2a"; c.lineWidth = 4;
      c.beginPath(); c.moveTo(140, 520); c.bezierCurveTo(120, 420, 220, 380, 330, 330); c.bezierCurveTo(470, 260, 560, 190, 700, 120); c.bezierCurveTo(760, 90, 820, 110, 800, 160); c.bezierCurveTo(700, 230, 560, 300, 420, 380); c.bezierCurveTo(300, 450, 230, 520, 140, 520); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(90, 520); c.bezierCurveTo(60, 470, 110, 430, 160, 450); c.bezierCurveTo(200, 480, 170, 540, 90, 520); c.fill(); c.stroke();
      const city = (x: number, y: number, name: string, k: number) => { c.fillStyle = "#1b1b2a"; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.font = "900 30px Inter, Arial"; c.fillText(name, x + 16, y - 14); if (k > 0) { c.strokeStyle = "#e5233a"; c.lineWidth = 7; c.beginPath(); c.arc(x, y, 60 * k, 0, Math.PI * 2 * k); c.stroke(); c.fillStyle = "#e5233a"; c.font = "900 24px Inter, Arial"; if (k > 0.95) c.fillText("3 km", x - 28, y + 92); } };
      city(330, 330, "HIROSHIMA", c1); city(150, 470, "NAGASAKI", c2);
      if (c2 > 0.5) { c.strokeStyle = "#ffd23a"; c.lineWidth = 6; c.setLineDash([16, 12]); c.beginPath(); c.moveTo(330, 330); c.quadraticCurveTo(220, 380, 150, 470); c.stroke(); c.setLineDash([]); } }} />
    <Person p={[2.8, -1.6 + 1.6 * up, -2.0]} sy={0} h={3.3} look={yamaB} f={f} pose={{ mood: "worry", mood2: "smile", moodK: seg(t, 46.8, 47.3), soot: 0.3, arms: up > 0.5 ? "up" : undefined, armK: seg(t, 46.9, 47.2), gripR: 0, gripL: 0, lookX: -0.6, lean: -0.05 }} />
    <Box p={[2.8, 0.3, -1.2]} s={[2.2, 0.6, 0.4]} color="#6b4a2b" />
  </>);
};

/* =================== S11 47.5 – 54.4  "He lives to 93, ..." — full Japanese garden: koi pond, red bridge, torii, pagoda, sakura, family =================== */
const K11: Key[] = [{ t: 47.4, pos: [-3.0, 4.2, 12.5], look: [0, 3.0, -4], fov: 58 }, { t: 51.0, pos: [-1.2, 3.4, 9.0], look: [0, 2.6, -2], fov: 54 }, { t: 54.5, pos: [0, 3.1, 7.4], look: [0, 2.6, -2], fov: 50 }];
const SAKURA: [number, number, number][] = [[-7.5, -6, 1.3], [7.5, -7, 1.4], [-12, -12, 1.5], [12, -13, 1.5], [-4, -16, 1.3], [5, -18, 1.4], [-16, -4, 1.2], [16, -3, 1.2]];
const S11 = ({ t, f }: Ctx) => {
  const age = Math.round(lerp(29, 93, seg(t, 47.6, 48.6, Easing.out(Easing.quad)))), cert = seg(t, 49.0, 49.4);
  return (<>
    <Cam t={t} keys={K11} /><Lights warm="#ffd59a" sun={[-12, 9, 8]} at={[0, 0, -4]} spread={18} fill={1.0} power={1.5} sky="#bcd6f2" ground="#8ab85a" />
    <fog attach="fog" args={["#e2ecf4", 160, 1100]} /><Sky top="#3d86e0" bottom="#e2eef8" z={-950} y={160} k={7} /><Clouds t={t} n={10} seed={11} area={[-150, 150, -210, -110]} y={[38, 66]} />
    <Mountains z={-150} seed={7} />
    <Surface p={[0, 0, -20]} s={[140, 100]} rot={[-Math.PI / 2, 0, 0]} kind="grass" a="#8ab85a" b="#6a9a3a" unit={2.6} />
    <Surface p={[0, 0.012, -2]} s={[2.4, 20]} rot={[-Math.PI / 2, 0, 0.05]} kind="stone" a="#ddd3c0" b="#bdb19a" unit={1.2} />
    <CityInstanced area={[-90, 90, -130, -50]} n={260} seed={9} /><Pagoda p={[-14, 0, -26]} s={1.3} /><Torii p={[0, 0, -12]} s={1.1} />
    <KoiPond p={[-5.2, 0, -4.2]} r={3.2} t={t} /><ArchBridge p={[-5.2, 0, -4.2]} L={5.6} rotY={0.3} /><KoiPond p={[6.5, 0, -9]} r={2.4} t={t + 3} />
    {SAKURA.map(([x, z, k], i) => <CherryTree key={i} p={[x, 0, z]} s={k} />)}
    <BambooFence p={[0, 0, -20]} L={34} /><Hedge p={[-6.0, 0, 2.6]} L={4} /><Hedge p={[6.4, 0, 2.6]} L={4} /><Hedge p={[9, 0, -3]} L={5} rotY={Math.PI / 2} />
    <StoneLantern p={[-2.4, 0, -5.4]} /><StoneLantern p={[2.4, 0, -5.4]} /><StoneLantern p={[-1.8, 0, -9]} /><StoneLantern p={[1.8, 0, -9]} />
    {Array.from({ length: 26 }, (_, i) => { const u = (t * 0.12 + i * 0.037) % 1; return <Ball key={i} p={[-8 + (i * 1.7) % 16 + Math.sin(t + i) * 0.5, 6.5 - u * 6.5, -8 + ((i * 2.3) % 10) + Math.cos(i) * 0.6]} r={0.07} color="#ffc3d6" ink={0} />; })}
    {[[-2.2, 1.2, -1.6, "#e5483f"], [2.4, 1.0, -1.2, "#ffd23a"], [-1.6, 0.9, -0.4, "#3a8ad8"]].map(([x, y, z, col], i) => <Crane key={i} p={[x as number, y as number, z as number]} color={col as string} rotY={i} s={0.9} />)}
    <Box p={[-2.2, 0.5, -1.6]} s={[0.5, 1.0, 0.5]} color="#b9ad96" /><Box p={[2.4, 0.4, -1.2]} s={[0.5, 0.8, 0.5]} color="#b9ad96" /><Box p={[-1.6, 0.35, -0.4]} s={[0.5, 0.7, 0.5]} color="#b9ad96" />
    <Bench p={[0.2, 0, -3.2]} />
    {/* family + visitors */}
    <Person p={[2.6, 0, -2.2]} h={3.0} look={{ skin: "#f1d0b0", body: "#c0392b", outfit: "blazer", shirt: "#fff", hair: "bob", hairColor: "#2a1a12", shoe: "#2a1a12" }} f={f + 5} pose={{ mood: "smile", lookX: -1, flip: true, front: "L", armL: [-0.24, 0.32], armLK: 1 }} />
    <Person p={[3.55, 0, -2.0]} h={1.8} look={{ skin: "#f6d6bd", body: "#ffd23a", outfit: "shirt", hair: "short", hairColor: "#111", shoe: "#c0392b" }} f={f + 9} pose={{ mood: "laugh", lookX: -1, flip: true, front: "R", armR: [-0.28, 0.5], armRK: 1, holdR: { kind: "scroll", color: "#ff9ec0" } }} />
    {[0, 1, 2].map((i) => { const p2 = wp(t, [[47.4, [-14, 12, -10][i], [-7.5, -8.5, -11][i]], [54.5, [-6, 5, -4][i], [-7.5, -8.5, -11][i]]]); return <Person key={i} p={[p2.x, 0, p2.z]} h={2.9} look={towns[i]} f={f + i * 7} pose={{ ...gait(p2), mood: "smile" }} />; })}
    <Person p={[0.2, 0, -1.6]} h={3.1} look={yamaOld} f={f} pose={{ mood: "smile", mood2: "grin", moodK: seg(t, 52.0, 52.5), front: "both", armR: [0.15, 0.33], armL: [-0.15, 0.33], armRK: cert, armLK: cert, gripR: 0.8, gripL: 0.8, headTilt: Math.sin(t * 0.8) * 0.05, hunch: 0.15, lookX: track(t, [[47.5, 0], [50.5, 0.6], [52, 0]]) }} />
    <CanvasPlane p={[0, 4.9, -1.6]} s={[1.8, 0.9]} px={[240, 120]} face draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "rgba(20,20,30,.7)"; c.beginPath(); c.roundRect(0, 0, W, H, 30); c.fill(); c.fillStyle = "#ffd23a"; c.font = "900 84px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(age), W / 2, H / 2 + 4); }} />
    {cert > 0.5 ? <CanvasPlane p={[0.2, 1.1, -1.2]} s={[1.05, 0.6]} px={[280, 160]} face draw={(c, W, H) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, W, H); c.strokeStyle = "#c9a24a"; c.lineWidth = 8; c.strokeRect(6, 6, W - 12, H - 12); c.fillStyle = "#1b1b2a"; c.font = "800 22px Georgia, serif"; c.textAlign = "center"; c.fillText("SURVIVOR OF", W / 2, 46); c.fillText("BOTH BOMBS", W / 2, 74); c.fillStyle = "#c0262e"; c.beginPath(); c.arc(W / 2 - 40, 118, 20, 0, 7); c.arc(W / 2 + 40, 118, 20, 0, 7); c.fill(); }} /> : null}
  </>);
};

const CUTS = [0, 6.35, 12.0, 14.5, 21.1, 24.1, 32.2, 37.6, 41.2, 43.0, 47.5, 54.4];
const TINT: [number, string][] = [[12, "rgba(255,220,160,.04)"], [14.5, "rgba(255,255,255,.04)"], [21.1, "rgba(255,170,90,.08)"], [24.1, "rgba(255,210,140,.05)"], [37.6, "rgba(255,220,170,.05)"], [41.2, "rgba(255,255,255,.08)"], [47.5, "rgba(60,100,160,.05)"], [99, "rgba(255,190,140,.08)"]];
export const Yamaguchi: React.FC<{ noCaptions?: boolean }> = ({ noCaptions }) => {
  const f = useCurrentFrame(), t = f / useVideoConfig().fps, tint = (TINT.find(([e]) => t < e) ?? TINT[TINT.length - 1])[1];
  const white = Math.max(seg(t, 13.15, 13.35) * (1 - seg(t, 13.6, 14.6)), seg(t, 39.6, 39.75) * (1 - seg(t, 39.9, 40.8)));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("mix.wav")} />
      <Scene first start={CUTS[0]} end={CUTS[1]} bg="#cfe2f4">{(c) => <S1 {...c} />}</Scene>
      <Scene start={CUTS[1]} end={CUTS[2]} bg="#cfe2f4" trans="zoom">{(c) => <S2 {...c} />}</Scene>
      <Scene start={CUTS[2]} end={CUTS[3]} bg="#cfe2f4" trans="whip">{(c) => <S3 {...c} />}</Scene>
      <Scene start={CUTS[3]} end={CUTS[4]} bg="#e8dcc8" trans="flash">{(c) => <S4 {...c} />}</Scene>
      <Scene start={CUTS[4]} end={CUTS[5]} bg="#cfe2f4">{(c) => <S5 {...c} />}</Scene>
      <Scene start={CUTS[5]} end={CUTS[6]} bg="#e6dcc4" trans="zoom">{(c) => <S6 {...c} />}</Scene>
      <Scene start={CUTS[6]} end={CUTS[7]} bg="#e6dcc4">{(c) => <S7 {...c} />}</Scene>
      <Scene start={CUTS[7]} end={CUTS[8]} bg="#e6dcc4" trans="whip">{(c) => <S8 {...c} />}</Scene>
      <Scene start={CUTS[8]} end={CUTS[9]} bg="#e8e0d0">{(c) => <S9 {...c} />}</Scene>
      <Scene start={CUTS[9]} end={CUTS[10]} bg="#2a3550" trans="zoom">{(c) => <S10 {...c} />}</Scene>
      <Scene start={CUTS[10]} end={CUTS[11]} bg="#f2e2cc">{(c) => <S11 {...c} />}</Scene>
      <Grade t={t} shaft={false} tint={tint} />
      {white > 0.01 ? <AbsoluteFill style={{ background: "#fffdf4", opacity: white }} /> : null}
      {noCaptions ? null : <Captions compact />}
    </AbsoluteFill>
  );
};
