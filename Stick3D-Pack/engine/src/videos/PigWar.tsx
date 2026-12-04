// "POV: You're a pig. And you're about to start a war." — The Pig War, San Juan Island 1859. 11 scenes, ~49.5 s (timings estimated until the voiceover arrives).
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Box, Cyl, Ball, CanvasPlane, INK } from "../style/toon";
import { Look } from "../style/puppet";
import { Person, Lights, Grade, seg, lerp, clamp, V3 } from "../style/kit";
import { Glow } from "../style/props";
import { Cam, Key } from "../style/extra";
import { Scene, Ctx, pop, moodAt, track } from "../style/anim";
import { Sky, RealOcean, Ship, ShipWheel, Barrel, Crate, Coil } from "../style/sea";
import { Clouds, Gulls } from "../style/world";
import { Mountains } from "../style/japan";
import { Land } from "../style/byzantine";
import { Flora } from "../style/flora";
import { Pig, Flag, Cabin, Fence, PotatoPatch, Cannon, ArmyTents, Grave, Bubble, drawPotato } from "../style/pigwar";
import { Captions } from "../Main";

/* ---------- cast ---------- */
const farmer: Look = { skin: "#e8c39e", body: "#a8442e", outfit: "shirt", hair: "short", hairColor: "#6a3a1a", headdress: "straw", shoe: "#4a2e18" };
const brit: Look = { skin: "#f1d0b0", body: "#2a2a36", outfit: "suit", tie: "#7a1c2a", hair: "none", headdress: "tophat", shoe: "#1a1a1a" };
const usSoldier = (skin: string): Look => ({ skin, body: "#2a3a6a", outfit: "blazer", shirt: "#d8d2c0", hair: "none", headdress: "kepi", headColor: "#23315c", shoe: "#1a1a1a" });
const pickett: Look = { ...usSoldier("#f1d0b0"), badge: "#e8b830", headColor: "#1c2850" };
const marine = (skin: string): Look => ({ skin, body: "#b0202a", outfit: "blazer", shirt: "#f2ead8", hair: "none", headdress: "kepi", headColor: "#15151c", shoe: "#1a1a1a" });
const admiral: Look = { skin: "#f1d0b0", body: "#1a2340", outfit: "blazer", shirt: "#f2f2f2", tie: "#1a1a1a", hair: "grey", headdress: "bicorne", collar: "#e8b830", badge: "#e8b830", shoe: "#111" };
const SKINS = ["#f1d0b0", "#e0b48c", "#c98e62", "#e8c39e", "#d9a878", "#b07445"];

/* ---------- island world ---------- */
const H = (x: number, z: number) => {
  const base = 0.45 * Math.sin(x * 0.07 + 1) * Math.sin(z * 0.06 + 0.4) + 0.35 * Math.sin(x * 0.025 - z * 0.045) + 6.5 * Math.exp(-(((x - 38) / 16) ** 2 + ((z + 28) / 14) ** 2));
  const coast = z < -52 ? (-52 - z) * 0.22 : 0; const flat = Math.exp(-((x / 14) ** 2 + (z / 12) ** 2)); // farm yard kept flat
  return base * (1 - flat) - coast - 0.02;
};
const farmBox = (x: number, z: number) => x > -12 && x < 12 && z > -10 && z < 9;
const Island: React.FC<{ t: number; sun: V3; dense?: boolean; night?: boolean; noFarm?: boolean; sea?: string }> = ({ t, sun, dense = true, noFarm, sea = "#2a6a8a" }) => (<>
  <Land H={H} area={[-140, 140, -95, 40]} res={150} colors={["#7aa646", "#6f9a42", "#4f7a32"]} fields />
  <RealOcean t={t} sun={sun} color={sea} y={-0.35} mirror={0.36} body={0.95} />
  <Mountains z={-230} seed={5} />
  <Flora n={dense ? 190 : 120} s={1.2} mix={{ cypress: 4, pine: 3, broad: 2 }} area={[-120, 120, -58, 30]} seed={21} H={H} avoid={(x, z) => farmBox(x, z) || (x > 22 && x < 54 && z > -44 && z < -12)} />
  <Flora n={dense ? 320 : 200} mix={{ bush: 3, rock: 1 }} area={[-80, 80, -56, 24]} seed={22} H={H} gap={1.2} avoid={(x, z) => (noFarm ? false : x > -7 && x < 7 && z > -6 && z < 7)} />
  <Flora n={dense ? 1100 : 500} mix={{ grass: 1 }} area={[-24, 24, -18, 16]} seed={23} H={H} avoid={(x, z) => x > -5.5 && x < 5.5 && z > -5 && z < 4.6} />
</>);
const Farm: React.FC<{ t: number; dug?: number; door?: number }> = ({ t, dug = 0, door = 0 }) => (<>
  <Cabin p={[-1, H(-1, -7), -7]} s={0.9} door={door} t={t} />
  <Flag p={[5.5, 0, -6]} kind="us" t={t} pole={6} />
  <PotatoPatch p={[0, 0, 0.2]} rows={5} len={8} dug={dug} t={t} />
  <Fence a={[-5.5, 4.4]} b={[-1.6, 4.4]} /><Fence a={[1.6, 4.4]} b={[5.5, 4.4]} /><Fence a={[-5.5, 4.4]} b={[-5.5, -4.2]} /><Fence a={[5.5, 4.4]} b={[5.5, -4.2]} />
  <Cyl p={[-3.4, 0.5, -4.6]} rt={0.45} h={1.0} color="#7a5232" line={2} /><Box p={[3.6, 0.35, -4.8]} s={[1.2, 0.7, 0.9]} color="#9a7a52" line={2} />
  <Ball p={[7.5, 0.6, -2]} r={1.1} color="#d9b860" s={[1.3, 0.8, 1.1]} ink={0.04} />{/* hay */}
</>);
const Sea: React.FC<{ t: number; sun: V3 }> = ({ t, sun }) => <RealOcean t={t} sun={sun} color="#2a6a8a" y={-0.35} mirror={0.36} body={0.95} />;
const Warship: React.FC<{ p: V3; t: number; rotY?: number; s?: number; name: string; fire?: number }> = ({ p, t, rotY = 0, s = 1, name }) => (
  <group><Ship p={p} t={t} rotY={rotY} s={s} name={name} torn={false} roll={0.4} caustics={false} />
    <group position={p} rotation={[0, rotY, 0]} scale={s}><Flag p={[3.6, 13.2, 0]} kind="uk" t={t} s={1.1} pole={2.6} /><Flag p={[-8.2, 4.2, 0]} kind="uk" t={t + 1} s={0.8} pole={3} /></group></group>);
const DAY_SUN: V3 = [-40, 26, 18];
const DaySky = ({ t }: { t: number }) => <><fog attach="fog" args={["#d4e6f2", 120, 900]} /><Sky top="#4a88d6" bottom="#d8e8f2" z={-950} y={160} k={7} /><Clouds t={t} n={14} seed={7} area={[-360, 360, -560, -300]} y={[50, 150]} scale={4.5} /></>;

/* =================== S1 0 – 3.6  "POV: You're a pig. And you're about to start a war." =================== */
const K1: Key[] = [{ t: 0, pos: [0.4, 1.4, 3.9], look: [0, 1.5, 0], fov: 40 }, { t: 1.8, pos: [0.8, 1.55, 4.9], look: [0, 1.55, 0], fov: 42 }, { t: 2.4, pos: [2.5, 3.2, 9.5], look: [-3, 2.4, -30], fov: 52 }, { t: 3.7, pos: [3.2, 4.4, 12.5], look: [-6, 2.6, -40], fov: 56 }];
const S1 = ({ t }: Ctx) => (<>
  <DaySky t={t} /><Cam t={t} keys={K1} /><Lights warm="#ffe6c0" sun={DAY_SUN} at={[0, 0, 0]} spread={30} fill={1.0} power={1.3} />
  <Island t={t} sun={DAY_SUN} /><Farm t={t} />
  <Pig p={[0, 0, 0.8]} rotY={-Math.PI / 2 + 0.15} t={t} mood={t < 2.1 ? "happy" : "shock"} lookX={t < 2.1 ? 0 : -0.6} chew={t < 1.6 ? 1 : 0} />
  <Warship p={[-18, -0.3, -82]} t={t} rotY={0.4} s={1.3} name="HMS TRIBUNE" /><Warship p={[12, -0.3, -96]} t={t + 1} rotY={-0.3} s={1.2} name="HMS SATELLITE" />
  <Cannon p={[34, H(34, -26), -26]} rotY={Math.PI * 0.85} s={1.4} /><Flag p={[40, H(40, -28), -28]} kind="us" t={t} pole={7} />
  <Gulls t={t} n={5} center={[-8, 14, -40]} spread={10} />
</>);

/* =================== S2 3.6 – 8.0  "San Juan Island, 1859. Americans and British both claim this island." =================== */
const K2: Key[] = [{ t: 3.6, pos: [0, 60, 85], look: [0, 0, -20], fov: 50 }, { t: 5.8, pos: [0, 9, 20], look: [0, 2.5, -2], fov: 46 }, { t: 8.1, pos: [0, 3.6, 10.5], look: [0, 2.4, 0], fov: 46 }];
const S2 = ({ t, f }: Ctx) => {
  const claim = seg(t, 6.0, 6.35);
  return (<>
    <DaySky t={t} /><Cam t={t} keys={K2} /><Lights warm="#ffe6c0" sun={DAY_SUN} at={[0, 0, 0]} spread={60} fill={1.0} power={1.3} />
    <Island t={t} sun={DAY_SUN} noFarm /><Farm t={t} />
    <Flag p={[-3.2, H(-3.2, 2), 2]} kind="us" t={t} pole={4.5} /><Flag p={[3.2, H(3.2, 2), 2]} kind="uk" t={t + 2} pole={4.5} rotY={Math.PI} />
    <Person p={[-1.6, H(-1.6, 2.4), 2.4]} h={3.2} look={usSoldier(SKINS[0])} f={f} pose={{ ...moodAt(t, [[3.6, "deadpan"], [6.0, "angry"]], 0.3), arms: t < 6.0 ? "chest" : "point", armK: t < 6.0 ? 1 : claim, flip: true, lean: 0.05 * claim, talk: t > 6.1 && t < 7.2 ? 1 : 0, holdL: { kind: "rifle" }, lookX: 0.6 }} />
    <Person p={[1.6, H(1.6, 2.4), 2.4]} h={3.2} look={marine(SKINS[1])} f={f + 7} pose={{ ...moodAt(t, [[3.6, "doubt"], [6.2, "frustrated"]], 0.3), arms: t < 6.2 ? "chest" : "point", armK: t < 6.2 ? 1 : seg(t, 6.2, 6.5), lean: -0.05 * claim, talk: t > 6.6 && t < 7.6 ? 1 : 0, holdR: { kind: "rifle" }, lookX: -0.6 }} />
    <Warship p={[-30, -0.3, -80]} t={t} rotY={0.4} s={1.3} name="HMS TRIBUNE" />
  </>);
};

/* =================== S3 8.0 – 10.6  "You don't care. You just want potatoes." =================== */
const S3 = ({ t }: Ctx) => {
  const x = lerp(-9, -2.6, seg(t, 8.0, 10.4)), want = seg(t, 9.4, 9.8);
  const keys: Key[] = [{ t: 8.0, pos: [x - 0.6, 2.6, 15.5], look: [x + 0.8, 1.8, 5.8], fov: 48 }, { t: 10.6, pos: [x - 0.3, 2.4, 14.5], look: [x + 0.8, 1.8, 5.8], fov: 46 }];
  return (<>
    <DaySky t={t} /><Cam t={t} keys={keys} /><Lights warm="#ffe6c0" sun={DAY_SUN} at={[x, 0, 5]} spread={30} fill={1.0} power={1.3} />
    <Island t={t} sun={DAY_SUN} /><Farm t={t} />
    <Fence a={[-14, 4.4]} b={[-5.5, 4.4]} />
    <Pig p={[x, H(x, 5.8), 5.8]} rotY={0} t={t} walk={x * 4.2} mood={t < 9.4 ? "smug" : "hungry"} lookX={t < 9.4 ? 0.4 : -0.3} />
    <Bubble p={[x + 1.4, 3.0, 5.8]} s={2.0} k={pop(t, 9.45)} draw={(c) => { drawPotato(c, -40, 0, 1.0); drawPotato(c, 55, 20, 0.75); }} />
  </>);
};

/* =================== S4 10.6 – 14.6  "So you walk into an American farmer's garden… and start eating." =================== */
const K4: Key[] = [{ t: 10.6, pos: [-3.5, 4.6, 12.5], look: [-0.4, 0.8, 3.5], fov: 44 }, { t: 12.6, pos: [-4.2, 5.4, 11.5], look: [0.2, 0.9, 1.4], fov: 44 }, { t: 14.6, pos: [-3.8, 5.0, 11.0], look: [0.3, 0.9, 1.0], fov: 44 }];
const S4 = ({ t }: Ctx) => {
  const u = seg(t, 10.6, 12.4, Easing.inOut(Easing.quad)), px = lerp(-0.8, 0.2, u), pz = lerp(6.4, 1.4, u), eat = t > 12.5;
  return (<>
    <DaySky t={t} /><Cam t={t} keys={K4} /><Lights warm="#ffe6c0" sun={DAY_SUN} at={[0, 0, 0]} spread={30} fill={1.0} power={1.3} />
    <Island t={t} sun={DAY_SUN} /><Farm t={t} dug={eat ? seg(t, 12.5, 14.6) * 0.5 : 0} />
    <Pig p={[px, 0, pz]} rotY={eat ? -0.35 : -1.37} t={t} walk={u * 14} mood={eat ? "chew" : "hungry"} chew={eat ? 1 : 0} headTilt={eat ? 0.35 : 0} />
    {eat ? [0, 1, 2].map((i) => { const k = ((t - 12.5) * 1.4 + i / 3) % 1; return <Ball key={i} p={[0.9 + k * (i - 1) * 1.2, 0.3 + Math.sin(k * Math.PI) * 1.6, 1.2 + k * 0.8]} r={0.13} color="#c9a060" s={[1.3, 0.9, 1]} />; }) : null}
  </>);
};

/* =================== S5 14.6 – 19.2  "BANG. That's the end of you. But not the end of the story." =================== */
const FX = -1.6, FZ = -2.6, RY = 1.2, RZ = 0.55;
const K5: Key[] = [{ t: 14.6, pos: [-11.5, 2.4, -1.6], look: [-1.6, 1.7, -1.6], fov: 42 }, { t: 15.25, pos: [-10.6, 2.3, -1.6], look: [-1.6, 1.7, -1.6], fov: 39 }, { t: 15.3, pos: [3.4, 9.5, 7.0], look: [0.4, 0.3, 1.2], fov: 40 }, { t: 17.0, pos: [3.0, 8.0, 7.6], look: [0.4, 0.8, 1.2], fov: 40 }, { t: 19.2, pos: [3.6, 3.6, 10.5], look: [0.6, 2.0, 1.4], fov: 46 }];
const S5 = ({ t, f }: Ctx) => {
  const bang = t > 14.75 && t < 14.95 ? 1 - (t - 14.75) / 0.2 : 0, rise = seg(t, 17.0, 18.0, Easing.out(Easing.cubic));
  return (<>
    <DaySky t={t} /><Cam t={t} keys={K5} impacts={[[14.76, 0.6]]} /><Lights warm="#ffe6c0" sun={DAY_SUN} at={[0, 0, -2]} spread={30} fill={1.0} power={1.3} />
    <Island t={t} sun={DAY_SUN} /><Farm t={t} dug={0.5} door={1} />
    <Person p={[FX, H(FX, FZ), FZ]} h={3.2} look={farmer} f={f} pose={{ ...moodAt(t, [[14.6, "angry"], [15.2, "frustrated"]], 0.2), ...(t < 15.28 ? { front: "both" as const, armR: [0.9, 0.66] as [number, number], armL: [0.72, 0.68] as [number, number], armRK: 1, armLK: 1 } : { arms: "chest" as const, armK: 1 }), lean: 0.05, flip: false, lookX: 0.8, squash: bang * 0.04 }} />
    <Pig p={[0.6, 0, 1.4]} rotY={-0.4} t={t} mood={t < 14.8 ? "chew" : "dead"} lie={seg(t, 14.78, 15.1, Easing.out(Easing.bounce))} chew={t < 14.8 ? 1 : 0} />
    {rise > 0 ? <Pig p={[0.6, lerp(0.2, 1.6, rise), 1.4]} rotY={-0.9} t={t} mood={t < 18.3 ? "shock" : "smug"} ghost s={0.95} lookX={0.4} shadow={false} /> : null}
    <group visible={t < 15.28} position={[FX - 0.25, H(FX, FZ) + RY, FZ + RZ]} rotation={[0.22, 0, 0]}>
      <Box p={[0, 0, 0.05]} s={[0.12, 0.16, 0.75]} color="#6a4426" /><Box p={[0, 0.03, 0.95]} s={[0.07, 0.07, 1.3]} color="#3a3d44" /><Box p={[0, -0.12, 0.0]} s={[0.1, 0.18, 0.12]} color="#5a3820" />
      {bang > 0 ? <Glow p={[0, 0.03, 1.75]} r={1.4} color="rgba(255,220,90,1)" o={bang} /> : null}
    </group>
    {bang > 0 ? <Glow p={[-0.2, 2.2, -2.2]} r={3} color="rgba(255,230,160,1)" o={bang} /> : null}
  </>);
};

/* =================== S6 19.2 – 24.6  "Your British owner is furious. The farmer offers ten dollars. The British demand a hundred." =================== */
const K6: Key[] = [{ t: 19.2, pos: [1.6, 2.7, 9.0], look: [1.0, 2.4, 4.0], fov: 40 }, { t: 21.0, pos: [0, 2.9, 13.2], look: [0, 2.6, 4.0], fov: 44 }, { t: 22.8, pos: [-0.4, 2.8, 12.4], look: [-0.1, 2.6, 4.0], fov: 44 }, { t: 24.6, pos: [0.2, 2.9, 13.0], look: [0.2, 2.7, 4.0], fov: 46 }];
const S6 = ({ t, f }: Ctx) => {
  const offer = seg(t, 21.0, 21.4), demand = seg(t, 22.8, 23.2);
  return (<>
    <DaySky t={t} /><Cam t={t} keys={K6} /><Lights warm="#ffe6c0" sun={DAY_SUN} at={[0, 0, 4]} spread={30} fill={1.0} power={1.3} />
    <Island t={t} sun={DAY_SUN} /><Farm t={t} dug={0.5} door={1} />
    <Person p={[-1.15, 0.1, 4.0]} h={3.2} look={farmer} f={f} pose={{ ...moodAt(t, [[19.2, "worry"], [21.0, "gulp"], [21.5, "smile"], [23.0, "shock"]], 0.25), face: t > 21.4 && t < 23 ? { smile: 0.35, browTilt: 0.6 } : undefined, holdR: offer > 0 ? { kind: "bill" } : undefined, arms: offer > 0 ? "point" : "chest", armK: offer > 0 ? offer : 1, flip: true, lean: 0.06 * offer - 0.1 * demand, talk: t > 21.3 && t < 22.5 ? 1 : 0, sweat: 0.6, lookX: 0.5 }} />
    <Person p={[1.15, 0.1, 4.0]} h={3.2} look={brit} f={f + 5} pose={{ ...moodAt(t, [[19.2, "angry"], [21.4, "disgust"], [22.8, "cunning"]], 0.25), face: t < 21.4 ? { browTilt: -1, open: 0.7 } : undefined, holdR: demand > 0 ? { kind: "sign" } : undefined, arms: t < 21.2 ? "point" : demand > 0 ? "up" : "chest", armK: t < 21.2 ? 1 : demand > 0 ? demand : 1, talk: (t > 19.3 && t < 20.9) || (t > 23.1 && t < 24.4) ? 1 : 0, lean: t < 21 ? -0.12 : 0, squash: t < 21 ? Math.abs(Math.sin(t * 9)) * 0.02 : 0, lookX: -0.5 }} />
    <Pig p={[0, 4.6 + Math.sin(t * 2) * 0.15, 3.0]} rotY={-Math.PI / 2} t={t} ghost s={0.7} mood={t < 22.8 ? "smug" : "shock"} lookX={t < 22 ? -0.5 : 0.5} shadow={false} />
  </>);
};

/* =================== S7 24.6 – 28.0  "Things escalate. Fast. America sends soldiers and cannons." =================== */
const K7: Key[] = [{ t: 24.6, pos: [45, 8.6, -4], look: [37, 7.2, -24], fov: 56 }, { t: 25.8, pos: [44, 8.4, -7], look: [37, 7.6, -25], fov: 50 }, { t: 28.0, pos: [46, 9.0, -8], look: [37, 7.6, -26], fov: 54 }];
const S7 = ({ t, f }: Ctx) => {
  const march = (t - 24.6) * 1.3;
  return (<>
    <DaySky t={t} /><Cam t={t} keys={K7} fovKick={[25.75]} /><Lights warm="#ffe6c0" sun={DAY_SUN} at={[38, 6, -26]} spread={30} fill={1.0} power={1.3} />
    <Island t={t} sun={DAY_SUN} />
    <ArmyTents p={[33, H(33, -40), -40]} n={6} cols={3} />
    <Flora n={420} mix={{ grass: 4, bush: 2, rock: 1 }} area={[24, 56, -36, -4]} seed={31} H={H} avoid={(x, z) => (x > 30 && x < 42 && z > -28 && z < -18) || (Math.abs(x - 44) < 1.6 && z > -9)} />
    <Flora n={60} mix={{ bush: 3, grass: 3, rock: 1 }} area={[38, 54, -16, -1]} seed={33} H={H} avoid={(x, z) => Math.abs(x - 45) < 1.4 && z > -9} />
    <Flora n={10} s={1.1} mix={{ cypress: 1, pine: 1, broad: 1 }} area={[47, 56, -20, -6]} seed={34} H={H} />
    <Flora n={26} s={1.2} mix={{ cypress: 2, pine: 1, broad: 1 }} area={[22, 58, -44, -8]} seed={32} H={H} avoid={(x, z) => (x > 28 && x < 48 && z > -34 && z < -6)} />
    {[[29, -22], [45, -18], [27, -30]].map(([x, z], i) => <Box key={i} p={[x, H(x, z) + 0.45, z]} s={[1.2, 0.9, 0.9]} color="#9a7a52" line={2} />)}
    <Flag p={[36, H(36, -30), -30]} kind="us" t={t} pole={7} />
    {Array.from({ length: 6 }, (_, i) => { const x = 32 + i * 1.5, z = -26 + march * 0.9 - (i % 2) * 1.2, mood = (["proud", "angry", "worry", "deadpan", "angry", "gulp"] as const)[i];
      return <Person key={i} p={[x, H(x, z), z]} h={3.2} look={i === 0 ? pickett : usSoldier(SKINS[i % 6])} f={f + i * 6} pose={{ walk: (march + i * 0.3) * 4, speed: 0.8, mood, holdR: i === 0 ? { kind: "sword", angle: -0.5 } : { kind: "rifle", angle: -0.25 }, front: "R", talk: i === 0 && t > 25.8 ? 1 : 0, lookX: 0.3 }} />; })}
    {[0, 1].map((i) => { const x = 40 + i * 4, z = -32 + i * 2 + seg(t, 25.8, 27.6) * 3; return <Cannon key={i} p={[x, H(x, z), z]} rotY={Math.PI * 0.62} s={1.2} />; })}
  </>);
};

/* =================== S8 28.0 – 34.6  "Britain sends warships. Soon, more than two thousand men are pointing guns at each other… because of you." =================== */
const K8: Key[] = [{ t: 28.0, pos: [-10, 4, -54], look: [0, 6, -95], fov: 52 }, { t: 30.6, pos: [8, 26, 10], look: [4, 0, -50], fov: 56 }, { t: 33.0, pos: [10, 22, 6], look: [6, 2, -46], fov: 54 }, { t: 33.6, pos: [6, 16, 2], look: [4, 16, -8], fov: 46 }, { t: 34.6, pos: [5, 16.2, 0], look: [4, 16.2, -8], fov: 40 }];
const S8 = ({ t, f }: Ctx) => (<>
  <DaySky t={t} /><Cam t={t} keys={K8} /><Lights warm="#ffe6c0" sun={DAY_SUN} at={[0, 0, -60]} spread={70} fill={1.0} power={1.3} />
  <Island t={t} sun={DAY_SUN} dense={false} />
  {[[-26, -84, 0.3, "HMS TRIBUNE"], [-4, -100, -0.1, "HMS SATELLITE"], [20, -88, 0.2, "HMS PLUMPER"], [-44, -104, 0.5, "HMS GANGES"], [38, -108, -0.2, "HMS PYLADES"]].map(([x, z, r, n], i) => <Warship key={i} p={[x as number, -0.3, z as number]} t={t + i} rotY={r as number} s={1.4} name={n as string} />)}
  <ArmyTents p={[-20, H(-20, -38), -38]} n={6} cols={3} />
  {Array.from({ length: 12 }, (_, i) => { const x = -26 + i * 4.2, z = -46 + (i % 2) * 1.5; return i % 3 === 1 ? <Cannon key={i} p={[x, H(x, z), z]} rotY={Math.PI / 2 + 0.1} s={1.2} /> : <Person key={i} p={[x, H(x, z), z]} h={3.2} look={usSoldier(SKINS[i % 6])} f={f + i * 4} pose={{ mood: (["angry", "worry", "terrified", "deadpan", "gulp", "frustrated"] as const)[i % 6], holdR: { kind: "rifle", angle: -1.3 }, front: "both", armR: [0.32, 0.62], armL: [0.12, 0.6], armRK: 1, armLK: 1, flip: true, sweat: i % 2 ? 0.5 : 0 }} />; })}
  <Flag p={[4, H(4, -40), -40]} kind="us" t={t} pole={7} />
  <Pig p={[4, 15.8 + Math.sin(t * 2) * 0.2, -8]} rotY={-Math.PI / 2} t={t} ghost mood={t < 34.0 ? "guilty" : "smug"} lookX={t < 34 ? -0.5 : 0} shadow={false} />
  <Gulls t={t} n={6} center={[0, 18, -70]} spread={14} />
</>);

/* =================== S9 34.6 – 41.0  "Then a British admiral looks at the whole thing and says: we are NOT starting a war over a pig." =================== */
const K9: Key[] = [{ t: 34.6, pos: [-6, 4.4, 4], look: [6, 3.2, -6], fov: 46 }, { t: 37.2, pos: [-2, 3.6, 6.5], look: [1.5, 3.2, 0], fov: 40 }, { t: 39.0, pos: [0.5, 3.6, 6.0], look: [0.6, 3.4, 0], fov: 34 }, { t: 41.0, pos: [0.8, 3.5, 5.0], look: [0.6, 3.4, 0], fov: 32 }];
const S9 = ({ t, f }: Ctx) => {
  const turn = t > 37.2, no = seg(t, 38.9, 39.2);
  return (<>
    <DaySky t={t} /><Cam t={t} keys={K9} fovKick={[38.95]} /><Lights warm="#ffe6c0" sun={DAY_SUN} at={[0, 1, 0]} spread={20} fill={1.0} power={1.3} />
    <Sea t={t} sun={DAY_SUN} /><Mountains z={-230} seed={5} />
    {/* deck */}
    <group position={[0, 1.2, 0]}>
      <Box p={[0, 0, -1]} s={[22, 0.3, 9]} color="#b08a5a" line={2} />
      {Array.from({ length: 12 }, (_, i) => <Box key={i} p={[-10.5 + i * 1.9, 0.16, -1]} s={[0.04, 0.02, 9]} color="#7a5a3a" line={0} />)}
      <Box p={[0, 0.7, 3.4]} s={[22, 1.2, 0.3]} color="#3b2a1e" line={2} /><Box p={[0, 1.35, 3.4]} s={[22, 0.15, 0.45]} color="#e8dcc0" line={2} />
      <Box p={[0, 0.7, -5.4]} s={[22, 1.2, 0.3]} color="#3b2a1e" line={2} />
      <Cyl p={[4.5, 7, -3]} rt={0.25} rb={0.32} h={14} color="#6b4a2b" line={2} /><Cyl p={[-6, 7, -3]} rt={0.25} rb={0.32} h={14} color="#6b4a2b" line={2} />
      <ShipWheel p={[-7.5, 1.6, 0]} spin={0} />
      <Barrel p={[6.5, 0.6, 2.2]} /><Crate p={[7.8, 0.6, 1.6]} /><Coil p={[-3.5, 0.2, 2.4]} />
      {[-9, -4, 3, 8].map((x) => <Cannon key={x} p={[x, 0.15, -4.2]} rotY={Math.PI / 2} s={0.9} />)}
      <Flag p={[9.5, 1.2, 2.8]} kind="uk" t={t} pole={4} />
    </group>
    <Person p={[0.6, 1.36, 0]} h={3.3} look={admiral} f={f} sy={1.36} pose={{ ...moodAt(t, [[34.6, "doubt"], [36.2, "frustrated"], [37.4, "deadpan"], [38.9, "angry"]], 0.3), arms: t > 36.2 && t < 37.6 ? "head" : no > 0 ? "point" : "down", armK: t > 36.2 && t < 37.6 ? seg(t, 36.2, 36.5) : no, flip: !turn, lookX: turn ? 0 : 0.8, talk: t > 37.6 && t < 40.6 ? 1 : 0, lean: turn ? -0.06 * no : 0.04, headTilt: t > 36.2 && t < 37.6 ? 0.12 : 0 }} />
    <Person p={[-3.2, 1.36, -1.5]} h={3.1} look={marine(SKINS[2])} f={f + 9} sy={1.36} pose={{ ...moodAt(t, [[34.6, "proud"], [39.0, "gulp"]], 0.3), holdR: { kind: "rifle" }, lookX: 0.6, flip: false }} />
    <Pig p={[-3.4, 5.6 + Math.sin(t * 2) * 0.15, -1.5]} rotY={-Math.PI / 2 + 0.3} t={t} ghost s={0.5} mood={t < 39 ? "guilty" : "happy"} lookX={0.4} shadow={false} />
    {/* far shore with the US camp */}
    <Box p={[30, -0.2, -70]} s={[90, 1.5, 30]} color="#6f9a42" line={0} />
  </>);
};

/* =================== S10 41.0 – 45.4  "Both armies stay on the island for twelve years. Nobody fires a shot." =================== */
const K10: Key[] = [{ t: 41.0, pos: [0, 9, 26], look: [0, 1.5, -2], fov: 50 }, { t: 43.4, pos: [-0.8, 4.4, 15], look: [-1.0, 1.7, 1.5], fov: 46 }, { t: 45.4, pos: [-1.4, 3.2, 11.5], look: [-1.6, 1.8, 2.0], fov: 46 }];
const S10 = ({ t, f }: Ctx) => {
  const day = (t - 41.0) * 2.2, sunA = day * Math.PI * 2, sun: V3 = [Math.cos(sunA) * 50, 18 + Math.sin(sunA) * 26, -20];
  return (<>
    <DaySky t={t} /><Cam t={t} keys={K10} /><Lights warm="#ffe6c0" sun={sun} at={[0, 0, 0]} spread={40} fill={1.0} power={1.2} />
    <Island t={t} sun={DAY_SUN} />
    <ArmyTents p={[-11, 0, -8]} n={6} cols={3} /><Flag p={[-7, H(-7, -1), -1]} kind="us" t={t} pole={6} />
    <ArmyTents p={[11, 0, -8]} n={6} cols={3} color="#f2ead8" /><Flag p={[7, H(7, -1), -1]} kind="uk" t={t + 2} pole={6} />
    <Cannon p={[-4.4, H(-4.4, 1), 1]} rotY={0} s={1.1} />
    {/* flower growing out of the barrel */}
    <group position={[-4.4 + 1.9, H(-4.4, 1) + 1.15, 1]} scale={seg(t, 43.4, 44.6)}><Cyl p={[0, 0.3, 0]} rt={0.03} h={0.6} color="#3f7a2a" line={0} /><Ball p={[0, 0.65, 0]} r={0.16} color="#ffd84a" /><Ball p={[0, 0.65, 0.12]} r={0.08} color="#a85a1a" /></group>
    <Person p={[-4.6, H(-4.6, 2.6), 2.6]} h={3.2} look={usSoldier(SKINS[3])} f={f} pose={{ mood: "tired", face: { lid: 0.85 }, lean: 0.12, headTilt: 0.25, hunch: 0.4, holdR: { kind: "rifle", angle: 0.3 } }} />
    <Person p={[2.6, H(2.6, 2.4), 2.4]} h={3.2} look={marine(SKINS[4])} f={f + 6} pose={{ ...moodAt(t, [[41, "deadpan"], [43, "tired"]], 0.4), talk: t > 42.2 && t < 42.8 ? 1 : 0, face: { open: t > 42.2 && t < 42.9 ? 0.9 : 0 }, arms: "shrug", armK: 0.6, flip: true }} />
    <Person p={[-1.6, H(-1.6, 4.2), 4.2]} h={3.0} look={usSoldier(SKINS[5])} f={f + 3} pose={{ mood: "smile", arms: "shrug", armK: seg(t, 42, 42.4), talk: 0.5, lookX: 0.5 }} />
    <Person p={[0.2, H(0.2, 4.4), 4.4]} h={3.0} look={marine(SKINS[0])} f={f + 11} pose={{ mood: "laugh", flip: true, lookX: -0.5, talk: 0.6 }} />
  </>);
};

/* =================== S11 45.4 – 49.5  "The only casualty of the entire war… was you." =================== */
const K11: Key[] = [{ t: 45.4, pos: [0, 3.2, 12], look: [0, 1.6, 0], fov: 44 }, { t: 49.5, pos: [0, 2.4, 7.2], look: [0.3, 1.9, 0], fov: 42 }];
const SUNSET: V3 = [-30, 6, -60];
const S11 = ({ t }: Ctx) => (<>
  <fog attach="fog" args={["#f0c8a0", 80, 700]} /><Sky top="#5a6aa8" bottom="#ffb070" z={-950} y={160} k={7} /><Clouds t={t} n={10} seed={9} area={[-360, 360, -560, -300]} y={[40, 120]} scale={4} color="#ffd6b8" />
  <Cam t={t} keys={K11} /><Lights warm="#ffb070" sun={SUNSET} at={[0, 0, 0]} spread={30} fill={1.0} power={1.1} sky="#f2c0a0" ground="#5a4a3a" />
  <Island t={t} sun={SUNSET} sea="#3a5a80" />
  <Grave p={[0, H(0, 0), 0]} text={"HERE LIES\nTHE PIG\n1859"} />
  <Flag p={[-3.6, H(-3.6, -3.5), -3.5]} kind="us" t={t} pole={3.4} s={0.8} /><Flag p={[3.6, H(3.6, -3.5), -3.5]} kind="uk" t={t + 1} pole={3.4} s={0.8} rotY={Math.PI} />
  <Pig p={[0.2, 2.6 + Math.sin(t * 2) * 0.12, -0.8]} rotY={-Math.PI / 2 - 0.3} t={t} ghost s={0.62} mood={t < 47.6 ? "sad" : "proud"} lookX={t < 47.6 ? 0.3 : 0} shadow={false} />
</>);

export const PIG_CUTS = [0, 3.6, 8.0, 10.6, 14.6, 19.2, 24.6, 28.0, 34.6, 41.0, 45.4, 49.5];
export const PigWar: React.FC<{ noCaptions?: boolean }> = ({ noCaptions }) => {
  const f = useCurrentFrame(), t = f / useVideoConfig().fps, C = PIG_CUTS;
  const title = seg(t, 4.6, 5.0) * (1 - seg(t, 7.4, 7.9)), men = seg(t, 30.8, 31.2) * (1 - seg(t, 33.2, 33.5)), year = Math.round(lerp(1860, 1872, seg(t, 41.6, 44.6))), yrK = seg(t, 41.3, 41.6) * (1 - seg(t, 45.0, 45.3));
  const quote = seg(t, 38.0, 38.3) * (1 - seg(t, 40.7, 41.0)), black = seg(t, 48.8, 49.5), flash = t > 14.75 && t < 15.05 ? 1 - (t - 14.75) / 0.3 : 0;
  const pov = seg(t, 0.15, 0.4) * (1 - seg(t, 3.2, 3.55));
  const txt: React.CSSProperties = { position: "absolute", width: "100%", textAlign: "center", fontFamily: "Inter, Arial", fontWeight: 900, color: "#fff", WebkitTextStroke: "3px #0b0d1a", textShadow: "0 6px 0 rgba(0,0,0,.35)" };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Scene first start={C[0]} end={C[1]} bg="#d8e8f2">{(c) => <S1 {...c} />}</Scene>
      <Scene start={C[1]} end={C[2]} bg="#d8e8f2" trans="whip">{(c) => <S2 {...c} />}</Scene>
      <Scene start={C[2]} end={C[3]} bg="#d8e8f2" trans="zoom">{(c) => <S3 {...c} />}</Scene>
      <Scene start={C[3]} end={C[4]} bg="#d8e8f2">{(c) => <S4 {...c} />}</Scene>
      <Scene start={C[4]} end={C[5]} bg="#d8e8f2" trans="whip">{(c) => <S5 {...c} />}</Scene>
      <Scene start={C[5]} end={C[6]} bg="#d8e8f2" trans="zoom">{(c) => <S6 {...c} />}</Scene>
      <Scene start={C[6]} end={C[7]} bg="#d8e8f2" trans="whip">{(c) => <S7 {...c} />}</Scene>
      <Scene start={C[7]} end={C[8]} bg="#d8e8f2" trans="whip">{(c) => <S8 {...c} />}</Scene>
      <Scene start={C[8]} end={C[9]} bg="#d8e8f2" trans="zoom">{(c) => <S9 {...c} />}</Scene>
      <Scene start={C[9]} end={C[10]} bg="#d8e8f2" trans="flash">{(c) => <S10 {...c} />}</Scene>
      <Scene start={C[10]} end={C[11]} bg="#f0c8a0">{(c) => <S11 {...c} />}</Scene>
      <Grade t={t} shaft={false} tint={t > 45.4 ? "rgba(255,140,60,.08)" : "rgba(255,220,170,.03)"} />
      {pov > 0 ? <div style={{ ...txt, top: 110, fontSize: 92, opacity: pov, transform: `scale(${0.8 + 0.2 * pov})` }}>POV: YOU'RE A PIG 🐷</div> : null}
      {title > 0 ? <div style={{ ...txt, top: 170, opacity: title, transform: `scale(${0.85 + 0.15 * title})` }}><div style={{ fontSize: 84 }}>SAN JUAN ISLAND</div><div style={{ fontSize: 150, color: "#ffd24a" }}>1859</div></div> : null}
      {men > 0 ? <div style={{ ...txt, top: 170, opacity: men, transform: `scale(${0.7 + 0.3 * men})` }}><div style={{ fontSize: 150, color: "#ff5a4a" }}>2,000+</div><div style={{ fontSize: 70 }}>MEN · GUNS AIMED</div></div> : null}
      {yrK > 0 ? <div style={{ ...txt, top: 160, opacity: yrK }}><div style={{ fontSize: 60 }}>STILL NO WAR…</div><div style={{ fontSize: 170, color: "#ffd24a" }}>{year}</div></div> : null}
      {quote > 0 ? <div style={{ position: "absolute", top: 150, left: 60, right: 60, opacity: quote, transform: `scale(${0.8 + 0.2 * quote})`, background: "#fff", border: "8px solid #0b0d1a", borderRadius: 40, padding: "28px 30px", fontFamily: "Inter, Arial", fontWeight: 900, fontSize: 56, textAlign: "center", color: "#0b0d1a", boxShadow: "0 10px 0 rgba(0,0,0,.3)" }}>"We are <span style={{ color: "#d0202e" }}>NOT</span> starting a war over a <span style={{ color: "#e8608a" }}>PIG</span>."</div> : null}
      {flash > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: flash }} /> : null}
      {black > 0 ? <AbsoluteFill style={{ background: "#000", opacity: black }} /> : null}
      {noCaptions ? null : <Captions compact />}
    </AbsoluteFill>
  );
};
void INK; void CanvasPlane; void clamp; void track;
/* dev: aiming pose test */
import { drawPuppet } from "../style/puppet";
import { useEffect, useRef } from "react";
export const PigPoseTest: React.FC = () => { const r = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = r.current!.getContext("2d")!; const V: [boolean, number][] = [[false, -1.57], [false, 1.57], [true, -1.57], [true, 1.57]];
    V.forEach(([fl, a], i) => { c.save(); c.translate((i % 2) * 700, Math.floor(i / 2) * 800); c.scale(0.5, 0.5); drawPuppet(c, 1024, 1536, farmer, { t: 1, mood: "angry", flip: fl, holdR: { kind: "rifle", angle: a }, front: "both", armR: [0.42, 0.62], armL: [0.18, 0.6], armRK: 1, armLK: 1 }); c.restore(); c.fillStyle = "#000"; c.font = "40px sans-serif"; c.fillText(`${fl} ${a}`, (i % 2) * 700 + 20, Math.floor(i / 2) * 800 + 760); }); }, []);
  return <AbsoluteFill style={{ background: "#fff" }}><canvas ref={r} width={1400} height={1600} /></AbsoluteFill>; };
