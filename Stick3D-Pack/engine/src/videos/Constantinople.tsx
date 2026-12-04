// "The Ships That Crossed a Hill" — Constantinople 1453. 10 scenes following the user's storyboard. Voice 49.46 s. 1080x1920 60fps via ConstantinopleHD.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, Easing, Audio, staticFile } from "remotion";
import { Box, Cyl, Ball, CanvasPlane, Surface, INK } from "../style/toon";
import { Look } from "../style/puppet";
import { Person, Lights, Grade, Sign, seg, lerp, clamp, V3 } from "../style/kit";
import { Glow, Dust } from "../style/props";
import { Cam, Key, FaceGroup, hand } from "../style/extra";
import { Scene, Ctx, Way, wp, gait, pop, EIO, moodAt, track, track2 } from "../style/anim";
import { Sky, RealOcean, Fog, Rope } from "../style/sea";
import { Clouds, Moon } from "../style/world";
import { Brazier } from "../style/egypt";
import { Mountains } from "../style/japan";
import { GrassField } from "../style/nature";
import { CityWall, WallTower, Church, CitySkyline, HarbourChain, Galley, LogTrack, Horse, Hill, hillH, HillTown, HillTrees, TentCamp, GalataTower, Pier, Rowboat, Land } from "../style/byzantine";
import { Coast, Gulls } from "../style/world";
import { Flora } from "../style/flora";
import { Captions } from "../Main";

const mehmed: Look = { skin: "#e8c39e", body: "#a01c2a", outfit: "shirt", hair: "none", headdress: "turban", collar: "#e8b830", shoe: "#5a3a22" };
const jan: Look = { skin: "#d9a878", body: "#2f4a8a", outfit: "shirt", hair: "none", headdress: "cap", headColor: "#f4ecd8", collar: "#c0262e", shoe: "#3a2a18" };
const guard: Look = { skin: "#f1d0b0", body: "#5a6a7a", outfit: "leather", hair: "none", headdress: "helmet", shoe: "#2a2018" };
const guard2: Look = { ...guard, skin: "#e0b48c", body: "#6a5a4a" };
const workers: Look[] = ["#8a6a42", "#c9a878", "#6b4a2b", "#a8794a", "#5a6a3a"].map((c, i) => ({ skin: ["#d9a878", "#c98e62", "#e8c39e", "#b07445", "#d9a878"][i], body: c, outfit: "shirt", hair: "none", headdress: "cap", headColor: ["#f2ead8", "#c0262e", "#e8dcc0", "#6b4a2b", "#f2ead8"][i], shoe: "#3a2a18" } as Look));
const HC = { cx: 0, cz: -45, h: 14, r: 26 };
const hh = (x: number, z: number) => hillH(x, z, HC.cx, HC.cz, HC.h, HC.r);
const pathY = (z: number) => Math.max(-0.25, hh(0, z));
const slope = (z: number) => Math.atan2(pathY(z - 0.5) - pathY(z + 0.5), 1); // bow toward -z

/* shared city across the harbour: sea walls, towers, Hagia Sophia, skyline */
const City: React.FC<{ z?: number; x?: number; t: number; ruin?: number; rotY?: number }> = ({ z = -70, x = 0, t, ruin = 0, rotY = 0 }) => (<group position={[x, 0, z]} rotation={[0, rotY, 0]}>
  <CitySkyline p={[0, 0, -6]} w={150} d={50} seed={4} ruin={ruin} />
  <Church p={[-10, 4, -28]} s={1.25} big /><Church p={[26, 2, -20]} s={0.8} /><Church p={[-40, 2, -18]} s={0.7} /><Church p={[48, 3, -32]} s={0.75} />
  {Array.from({ length: 9 }, (_, i) => <CityWall key={i} p={[-80 + i * 20, 0, 0]} L={16} h={7} ruin={ruin} />)}
  {Array.from({ length: 10 }, (_, i) => <WallTower key={"t" + i} p={[-88 + i * 20, 0, 0]} w={4} h={11} round={i % 3 === 1} flag={i % 3 === 0 ? "#7a1c4a" : undefined} t={t} />)}
</group>);
const Water: React.FC<{ t: number; sun: V3; color?: string; sunColor?: string }> = ({ t, sun, color = "#1d4a66", sunColor = "#ffe2b8" }) => <RealOcean t={t} sun={sun} color={color} sunColor={sunColor} y={-0.3} mirror={0.38} body={0.9} />;

/* =================== S1 0 – 6.35  "April 1453. A massive iron chain stretches across the mouth of Constantinople's harbor." =================== */
const K1: Key[] = [{ t: 0, pos: [-34, 1.0, -8], look: [-18, 2.2, -22], fov: 54 }, { t: 3.2, pos: [-22, 1.6, -4], look: [0, 3, -30], fov: 58 }, { t: 6.5, pos: [-8, 2.6, 2], look: [12, 4, -40], fov: 60 }];
const S1 = ({ t, f }: Ctx) => {
  return (<>
    <fog attach="fog" args={["#e8d2c0", 40, 700]} /><Cam t={t} keys={K1} /><Lights warm="#ffc890" sun={[30, 6, -60]} at={[0, 0, -30]} spread={60} fill={1.0} power={1.2} sky="#f2c8b0" ground="#5a4a3a" />
    <Sky top="#6a7aa8" bottom="#ffcaa0" z={-950} y={160} k={7} /><Water t={t} sun={[30, 6, -60]} color="#2a5070" sunColor="#ffd0a0" />
    <Mountains z={-200} seed={11} /><City z={-75} t={t} />
    <WallTower p={[-30, 0, -16]} w={5} h={12} round flag="#7a1c4a" t={t} /><WallTower p={[34, 0, -46]} w={5} h={14} round t={t} />
    <HarbourChain a={[-28, 0.2, -16]} b={[32, 0.2, -46]} sag={0.2} link={1.0} />
    <Fog t={t} n={14} area={[60, 2, 20]} z0={-30} o={0.35} r={10} color="rgba(255,232,214,1)" />
    {void f}
  </>);
};

/* =================== S2 6.35 – 11.45  "For two weeks, the fleet of 21-year-old Sultan Mehmed II can't break through." =================== */
const K2: Key[] = [{ t: 6.3, pos: [10, 9, 34], look: [0, 3, -10], fov: 58 }, { t: 8.6, pos: [2, 6, 27], look: [-5, 4.6, 8], fov: 50 }, { t: 11.6, pos: [-0.5, 5.6, 22], look: [-5.5, 4.9, 9.7], fov: 42 }];
const FLEET: [number, number, number][] = [[-14, 0, -4], [0, 0, -6], [14, 0, -3], [-22, 0, -12], [8, 0, -14], [24, 0, -11], [-6, 0, -16]];
const S2 = ({ t, f }: Ctx) => {
  const m = moodAt(t, [[6.3, "doubt"], [8.0, "frustrated"], [9.6, "angry"]], 0.4), tag = pop(t, 8.84, 0.3);
  return (<>
    <fog attach="fog" args={["#d4e6f2", 140, 1300]} /><Cam t={t} keys={K2} /><Lights warm="#ffe0b8" sun={[-30, 18, -40]} at={[0, 0, -10]} spread={40} fill={1.0} power={1.3} />
    <Sky top="#4a88d6" bottom="#d8e8f2" z={-950} y={160} k={7} /><Clouds t={t} n={18} seed={5} area={[-360, 360, -560, -300]} y={[50, 150]} scale={4.5} /><Water t={t} sun={[-30, 18, -40]} />
    <Mountains z={-200} seed={11} /><City z={-62} t={t} />
    <HarbourChain a={[-60, 0.2, -26]} b={[60, 0.2, -30]} sag={0.3} link={1.1} />
    {FLEET.map(([x, y, z], i) => <Galley key={i} p={[x, y, z]} rotY={Math.PI / 2 + Math.sin(i) * 0.15} t={t + i} s={0.9} />)}
    <Surface p={[0, 0.05, 14]} s={[60, 14]} rot={[-Math.PI / 2, 0, 0]} kind="stone" a="#c9b48a" b="#a8946a" unit={2} /><Box p={[0, -0.4, 7.2]} s={[60, 1.0, 0.6]} color="#8a7458" line={2} />
    {[-14, -9, 8, 13].map((x, i) => <Person key={i} p={[x, 0.1, 10 + (i % 2)]} h={3.0} look={i % 2 ? workers[1] : workers[3]} f={f + i * 5} pose={{ mood: (["tired", "worry", "frustrated", "gulp"] as const)[i], mood2: (["frustrated", "gulp", "angry", "worry"] as const)[i], moodK: seg(t, 8.6 + i * 0.3, 9.2 + i * 0.3), lookX: i < 2 ? 0.5 : -0.5, lookY: -0.2, hunch: i === 0 ? 0.5 : 0, arms: i === 2 ? "point" : undefined, armK: i === 2 ? seg(t, 9.6, 9.9) : 0, flip: i >= 2, talk: i === 3 && t > 9.4 ? 1 : 0 }} />)}
    <Horse p={[-5.5, 0.1, 9.6]} rotY={-0.25} t={t} />
    <Person p={[-5.5, 2.45, 9.7]} sy={-50} h={3.0} look={mehmed} f={f} pose={{ ...m, air: 1, lookX: 0.4, front: "R", armR: [0.2, 0.45], armRK: 1, gripR: 1, lean: track(t, [[9, 0], [10, 0.08]]), headTilt: track(t, [[9.5, 0], [10.2, -0.08]]) }} />
    {tag > 0.01 ? <CanvasPlane p={[-5.5, 7.9, 9.7]} s={[4.0 * tag, 1.3 * tag]} px={[400, 130]} face draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "rgba(20,12,8,.85)"; c.beginPath(); c.roundRect(4, 4, W - 8, H - 8, 26); c.fill(); c.strokeStyle = "#e8b830"; c.lineWidth = 5; c.stroke(); c.fillStyle = "#e8b830"; c.font = "800 34px Georgia, serif"; c.textAlign = "center"; c.fillText("SULTAN MEHMED II", W / 2, 54); c.fillStyle = "#fff"; c.font = "900 44px Inter, Arial"; c.fillText("AGE 21", W / 2, 104); }} /> : null}
  </>);
};

/* shore + Galata hill shared by S3–S6 */
const onPath = (x: number, z: number) => Math.abs(x) < 3.6 && z < 10;
const townBox = (x: number, z: number) => x < -9 && x > -50 && z < -6 && z > -62;
const campBox = (x: number, z: number) => x > 8 && x < 36 && z < -2 && z > -26;
const HillSet: React.FC<{ t: number; night?: boolean }> = ({ t, night }) => (<>
  <Hill cx={HC.cx} cz={HC.cz} h={HC.h} r={HC.r} size={100} colors={night ? ["#2a3a2a", "#3a4a32"] : ["#5f8a3a", "#8ab04a"]} />
  <Water t={t} sun={night ? [-20, 30, -60] : [-30, 18, 30]} color={night ? "#0a1a30" : "#1d4a66"} sunColor={night ? "#cfe0ff" : "#ffe2b8"} />
  <HillTown n={110} area={[-50, -9, -62, -6]} seed={4} H={hh} avoid={onPath} s={1.1} />
  <GalataTower p={[-26, hh(-26, -30) - 0.5, -30]} s={0.9} />
  <TentCamp n={18} area={[8, 36, -26, -2]} seed={11} H={hh} t={t} />
  <TentCamp n={9} area={[-16, -4.5, -18, -5]} seed={3} H={hh} t={t} s={0.9} />
  <Flora n={260} s={1.15} mix={{ broad: 3, cypress: 3, pine: 2 }} area={[-50, 50, -95, -4]} seed={6} H={hh} dark={night} avoid={(x, z) => onPath(x, z) || townBox(x, z) || campBox(x, z) || (!!night && x > -22 && z < -26 && z > -66) || (x < -4 && x > -16 && z > -18 && z < -5)} />
  <Flora n={420} mix={{ bush: 3, rock: 1 }} area={[-50, 50, -95, 3]} seed={8} H={hh} dark={night} gap={1.2} avoid={(x, z) => onPath(x, z) || (!!night && x > -22 && z < -26 && z > -66)} />
  <Flora n={2600} mix={{ grass: 1 }} area={[-30, 30, -30, 4]} seed={9} H={hh} dark={night} avoid={(x, z) => Math.abs(x) < 2.2 && z < 6} />
  <Pier p={[-14, -0.3, 4]} L={8} /><Pier p={[18, -0.3, 4]} L={8} />
  {[[-16, 9], [-12, 10.5], [20, 9.5], [15, 11]].map(([x, z], i) => <Rowboat key={i} p={[x, -0.35, z]} rotY={0.3 * i} t={t} />)}
</>);

/* =================== S3 11.45 – 14.45  "So he orders something that sounds insane." =================== */
const K3: Key[] = [{ t: 11.4, pos: [-1.0, 3.25, 7.2], look: [-1.0, 3.2, 0], fov: 30 }, { t: 12.8, pos: [-0.7, 3.2, 6.6], look: [-1.0, 3.15, 0], fov: 28 }, { t: 13.3, pos: [3, 4.6, 12], look: [-5, 8.5, -40], fov: 58 }, { t: 14.6, pos: [2.6, 4.8, 11.2], look: [-4.5, 9.5, -45], fov: 56 }];
const S3 = ({ t, f }: Ctx) => {
  const m = moodAt(t, [[11.4, "frustrated"], [12.0, "deadpan"], [12.6, "cunning"], [13.6, "proud"]], 0.3), pt = seg(t, 12.75, 13.0);
  return (<>
    <fog attach="fog" args={["#d4e6f2", 140, 1300]} /><Cam t={t} keys={K3} fovKick={[12.9]} /><Lights warm="#ffe0b8" sun={[-42, 20, -14]} at={[0, 0, 0]} spread={30} fill={1.0} power={1.3} />
    <Sky top="#4a88d6" bottom="#d8e8f2" z={-950} y={160} k={7} /><Clouds t={t} n={18} seed={5} area={[-360, 360, -560, -300]} y={[50, 150]} scale={4.5} /><Mountains z={-200} seed={13} />
    <HillSet t={t} />
    {[[4.2, -3.2, 0], [6.6, -5.0, 1], [8.6, -2.6, 2], [-6.4, -6.0, 3]].map(([x, z, i]) => <Person key={i} p={[x, hh(x, z) + 0.1, z]} h={3.1} look={jan} f={f + i * 9} pose={{ mood: (["proud", "deadpan", "doubt", "smile"] as const)[i], mood2: (["shock", "gulp", "terrified", "doubt"] as const)[i], moodK: seg(t, 13.1 + i * 0.12, 13.5 + i * 0.12), lookX: i === 3 ? 0.6 : -0.5, headTilt: i === 2 ? 0.1 * seg(t, 13.2, 13.6) : 0, lean: i === 1 ? -0.06 * seg(t, 13.2, 13.6) : 0, holdR: { kind: "spear" }, front: "R", armR: [0.22, 0.5], armRK: 1, flip: i === 3 }} />)}
    <group position={[2.6, 0, -2.5]}><Cyl p={[0, 3.2, 0]} rt={0.07} h={6.4} color="#5a3a22" line={2} /><CanvasPlane p={[0.9, 5.6, 0]} s={[1.8 + Math.sin(t * 3) * 0.06, 1.1]} px={[180, 110]} double draw={(c, W, H) => { c.fillStyle = "#c0262e"; c.fillRect(0, 0, W, H); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(2, 2, W - 4, H - 4); c.fillStyle = "#f6f2e8"; c.beginPath(); c.arc(W * 0.45, H / 2, 30, 0, 7); c.fill(); c.fillStyle = "#c0262e"; c.beginPath(); c.arc(W * 0.53, H / 2, 25, 0, 7); c.fill(); }} /></group>
    <Person p={[-1.0, 0.1, 0]} h={3.4} look={mehmed} f={f} pose={{ ...m, face: t < 12.7 ? { lid: 0.35, browTilt: -0.9 } : undefined, arms: "point", armK: pt, lookX: track(t, [[12.6, 0], [13.0, -1]]), flip: t > 12.85, lean: -0.05 * pt }} />
  </>);
};

/* =================== S4 14.45 – 18.3  "His workers build a track of wooden logs, smear it with animal fat," =================== */
const K4: Key[] = [{ t: 14.4, pos: [8, 5, 16], look: [0, 1.5, 0], fov: 54 }, { t: 18.4, pos: [5, 3.4, 8], look: [-0.5, 1.6, -2], fov: 50 }];
const TRACK = (z0: number, z1: number, n: number): V3[] => Array.from({ length: n }, (_, i) => { const z = lerp(z0, z1, i / (n - 1)); return [0, pathY(z), z]; });
const S4 = ({ t, f }: Ctx) => {
  const laid = Math.floor(lerp(14, 34, seg(t, 14.6, 17.0, Easing.linear))), grease = seg(t, 16.9, 18.1);
  const carry = wp(t, [[14.45, 6, 1.5], [15.6, 1.8, 1.5], [16.0, 1.8, 1.5], [17.2, 6, 0.5]]), dn = t > 15.6 && t < 16.0;
  const sm = Math.sin(t * 7);
  return (<>
    <fog attach="fog" args={["#d4e6f2", 140, 1300]} /><Cam t={t} keys={K4} /><Lights warm="#ffe0b8" sun={[-42, 20, -14]} at={[0, 0, 0]} spread={24} fill={1.0} power={1.4} />
    <Sky top="#4a88d6" bottom="#d8e8f2" z={-950} y={160} k={7} /><Clouds t={t} n={18} seed={5} area={[-360, 360, -560, -300]} y={[50, 150]} scale={4.5} /><Mountains z={-200} seed={13} /><HillSet t={t} />
    <GrassField area={[-14, 14, -14, 4]} n={9000} t={t} h={0.3} skip={[[-2.2, 2.2, -40, 10]]} />
    <LogTrack pts={TRACK(6, -40, 60)} n={laid} grease={grease} />
    {Array.from({ length: 8 }, (_, i) => <Cyl key={i} p={[-5 - (i % 3) * 0.55, 0.25 + Math.floor(i / 3) * 0.45, 2 + (i % 3) * 0.1]} rt={0.23} h={3.2} color="#8a5a32" rot={[Math.PI / 2, 0, 0]} />)}
    <Galley p={[0, -0.25, 14]} rotY={Math.PI / 2} t={t} sail={false} s={0.9} /><Galley p={[-10, -0.25, 18]} rotY={Math.PI / 2 + 0.2} t={t + 2} sail={false} s={0.9} />
    {/* worker carrying a log on the shoulder, puts it down */}
    <Person p={[carry.x, pathY(carry.z), carry.z]} h={3.1} look={workers[0]} f={f} pose={{ ...gait(carry), mood: dn ? "tired" : "strain", sweat: dn ? 0.4 : 0.8, front: "both", armR: [0.14, dn ? 0.4 : 0.72], armL: [-0.14, dn ? 0.4 : 0.72], armRK: t < 16 ? 1 : 0, armLK: t < 16 ? 1 : 0, hunch: dn ? 0.6 : 0.2 }} />
    {t < 16.0 ? <FaceGroup p={[carry.x, pathY(carry.z), carry.z]}><Cyl p={[0, (dn ? 0.4 : 0.72) * 3.1 + 0.1, 0.2]} rt={0.22} h={3.0} color="#8a5a32" rot={[0, 0, Math.PI / 2]} /></FaceGroup> : null}
    {/* worker smearing fat from a bucket */}
    <Person p={[2.4, pathY(-2), -2]} h={3.0} look={workers[1]} f={f + 5} pose={{ mood: "disgust", mood2: "laugh", moodK: seg(t, 17.6, 18.0), holdL: { kind: "bucket" }, front: "R", armR: [lerp(-0.32, -0.42, (sm + 1) / 2), 0.2], armRK: seg(t, 16.8, 17.0), gripR: 0, hunch: 0.7, flip: true }} />
    <Person p={[-2.6, pathY(-7), -7]} h={3.0} look={workers[2]} f={f + 9} pose={{ mood: "strain", mood2: "proud", moodK: seg(t, 16.4, 16.8), hunch: 0.7, front: "R", armR: [0.4, 0.25], armRK: 1, gripR: 1, lean: 0.12 }} />
    <Person p={[2.6, pathY(-12), -12]} h={3.0} look={workers[3]} f={f + 12} pose={{ mood: "smile", talk: t > 15.2 && t < 16.4 ? 1 : 0, hunch: 0.5, holdL: { kind: "bucket" }, front: "R", armR: [-0.4, 0.2], armRK: 1, flip: true, lookX: -0.6 }} />
    {grease > 0.05 ? Array.from({ length: 6 }, (_, i) => <Glow key={i} p={[Math.sin(i * 3) * 1.2, pathY(-1 - i * 2.2) + 0.5, -1 - i * 2.2]} r={0.5} color="rgba(255,240,200,1)" o={0.5 * grease * (0.5 + 0.5 * Math.sin(t * 5 + i))} />) : null}
  </>);
};

/* =================== S5 18.3 – 22.45  "and drag his warships out of the sea. Hundreds of men haul the ropes." =================== */
const K5: Key[] = [{ t: 18.2, pos: [14, 5, 22], look: [0, 1.5, 8], fov: 56 }, { t: 22.5, pos: [10, 6, 8], look: [0, 2.5, -6], fov: 54 }];
const shipZ = (t: number) => lerp(15, -1, seg(t, 18.4, 22.45, Easing.inOut(Easing.sin)));
const S5 = ({ t, f }: Ctx) => {
  const z = shipZ(t), y = pathY(z) + (z > 6 ? -0.25 * (z - 6) / 9 : 0.35);
  return (<>
    <fog attach="fog" args={["#0a1430", 40, 600]} /><Cam t={t} keys={K5} /><Lights warm="#9fb4ff" sun={[-20, 30, -60]} at={[0, 0, 0]} spread={30} fill={0.7} power={0.6} sky="#2a3a6a" ground="#1a1a20" />
    <Sky top="#050a1e" bottom="#1d2a5a" z={-950} y={160} k={7} /><Moon p={[-60, 70, -300]} r={9} /><Mountains z={-200} seed={13} /><HillSet t={t} night />
    <LogTrack pts={TRACK(8, -40, 60)} n={34} grease={1} />
    <Galley p={[0, y, z]} rotY={Math.PI / 2} tilt={slope(z) * 0.8} t={t} sail={false} s={0.9} roll={z > 6 ? 1 : 0} />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const side = i % 2 ? 1 : -1, rz = z - 8 - Math.floor(i / 2) * 2.2, x = side * 2.4, wk = wp(t, [[18.3, x, rz + 2], [22.45, x, rz]]);
      return <React.Fragment key={i}><Person p={[x, pathY(rz), rz]} h={2.9} look={workers[i % 5]} f={f + i * 7} pose={{ ...gait(wk), flip: false, mood: (["strain", "angry", "tired", "strain", "terrified", "strain", "frustrated", "angry"] as const)[i], talk: i === 1 && Math.sin(t * 3) > 0 ? 1 : 0, sweat: 0.4 + (i % 3) * 0.25, front: "both", armR: [0.05 * -side, 0.5], armL: [0.12 * -side, 0.48], armRK: 1, armLK: 1, gripR: 1, gripL: 1, lean: 0.18, hunch: 0.3 }} />
        <Rope a={[x * 0.85, pathY(rz) + 1.45, rz]} b={[side * 0.6, y + 1.8, z - 6.4]} r={0.06} /></React.Fragment>; })}
    {[[-4.5, 4], [4.5, 2], [-4.5, -6], [4.5, -10], [-4.5, -16]].map(([x, zz], i) => <Brazier key={i} p={[x, pathY(zz), zz]} t={t} seed={i} h={2.2} />)}
    <Dust t={t} n={12} area={[8, 6, 8]} color="rgba(255,180,90,.9)" />
  </>);
};

/* =================== S6 22.45 – 27.15  "Up the hill behind Galata. Across dry land. Then down the other side." — moon silhouette =================== */
const K6: Key[] = [{ t: 22.4, pos: [48, 5, -34], look: [0, 15, -40], fov: 46 }, { t: 25.0, pos: [46, 5, -44], look: [0, 17, -45], fov: 44 }, { t: 27.2, pos: [48, 5, -56], look: [0, 13, -54], fov: 46 }];
const shipZ6 = (t: number) => lerp(-26, -66, seg(t, 22.5, 27.1, Easing.inOut(Easing.quad)));
const S6 = ({ t, f }: Ctx) => {
  const z = shipZ6(t), y = pathY(z) + 0.35;
  return (<>
    <fog attach="fog" args={["#0a1430", 260, 3000]} /><Cam t={t} keys={K6} /><Lights warm="#cfe0ff" sun={[-80, 25, -45]} at={[0, 10, -45]} spread={30} fill={0.45} power={0.7} sky="#1d2a5a" ground="#0a0a14" />
    <Sky top="#050a1e" bottom="#24346a" z={-950} y={160} k={7} />
    <Moon p={[-320, 80, -45]} r={46} /><Glow p={[-300, 80, -45]} r={220} color="rgba(190,210,255,1)" o={0.45} />
    <HillSet t={t} night /><LogTrack pts={TRACK(-10, -80, 80)} n={80} grease={1} />
    <Galley p={[0, y, z]} rotY={Math.PI / 2} tilt={slope(z) * 0.85} t={t} sail={false} s={0.9} roll={0} />
    {[0, 1, 2, 3, 4, 5].map((i) => { const side = i % 2 ? 1 : -1, rz = z - 7 - Math.floor(i / 2) * 2.2, x = side * 2.4; return <React.Fragment key={i}><Person p={[x, pathY(rz), rz]} h={2.9} look={workers[i % 5]} f={f + i * 7} pose={{ walk: (z - rz) * 2 + t * 6, speed: 0.6, mood: (["strain", "tired", "angry", "strain", "proud", "tired"] as const)[i], mood2: "proud", moodK: seg(t, 25.6, 26.4), front: "both", armR: [0.06, 0.5], armL: [0.12, 0.48], armRK: 1, armLK: 1, gripR: 1, gripL: 1, lean: 0.2 }} /><Rope a={[x * 0.85, pathY(rz) + 1.45, rz]} b={[side * 0.6, y + 1.8, z - 6.4]} r={0.06} /></React.Fragment>; })}
    {[[-4.5, -30], [4.5, -38], [-4.5, -48], [4.5, -56]].map(([x, zz], i) => <Brazier key={i} p={[x, pathY(zz), zz]} t={t} seed={i} h={2.2} />)}
  </>);
};

/* =================== S7 27.15 – 32.45  "On the morning of April 22, the guards on the city walls look at the water and freeze." =================== */
const K7: Key[] = [{ t: 27.1, pos: [-8, 12, 14], look: [0, 9, -2], fov: 56 }, { t: 29.5, pos: [-3, 11.6, 8.5], look: [0.5, 10.2, -2], fov: 48 }, { t: 32.5, pos: [0.4, 11.5, 5.2], look: [0.4, 10.7, -1.2], fov: 40 }];
const S7 = ({ t, f }: Ctx) => {
  const m = moodAt(t, [[27.1, "deadpan"], [30.4, "worry"], [31.68, "shock"]], 0.25), arcs = [moodAt(t, [[27.1, "tired"], [30.2, "doubt"], [31.4, "terrified"]], 0.25), m, moodAt(t, [[27.1, "smile"], [30.6, "gulp"], [31.9, "shock"]], 0.25)], cal = pop(t, 28.23, 0.3) * (1 - seg(t, 29.6, 30.0));
  return (<>
    <fog attach="fog" args={["#f0d8c0", 60, 700]} /><Cam t={t} keys={K7} /><Lights warm="#ffc890" sun={[40, 10, 20]} at={[0, 8, -2]} spread={20} fill={1.0} power={1.3} />
    <Sky top="#6a8ac0" bottom="#ffd0a8" z={-950} y={160} k={7} /><Water t={t} sun={[40, 10, 20]} color="#2a5070" />
    <CityWall p={[0, 0, -2]} L={60} h={8} d={4} /><WallTower p={[-12, 0, -2]} w={5} h={12} /><WallTower p={[14, 0, -2]} w={5} h={12} round flag="#7a1c4a" t={t} />
    <City z={-40} t={t} />
    {[[-6, "#5a6a7a", 0], [0.4, "#5a6a7a", 1], [6, "#6a5a4a", 2]].map(([x, , i]) => <Person key={i as number} p={[x as number, 8.0, -1.2]} sy={8.0} h={3.2} look={i === 2 ? guard2 : guard} f={f + (i as number) * 8} pose={{ ...arcs[i as number], face: i === 0 && t < 30.2 ? { lid: 0.7 } : undefined, lookY: track(t, [[29.5, 0], [30.6, -0.6]]), holdR: { kind: "spear" }, holdL: { kind: "shield" }, front: "both", armR: [0.24, 0.5], armL: [-0.22, 0.42], armRK: 1, armLK: 1, nerv: t > 31.68 ? 0.6 : 0, lean: t > 31.68 ? -0.08 : 0, squash: t > 31.68 && t < 31.9 ? 0.05 : 0 }} />)}
    {cal > 0.01 ? <CanvasPlane p={[-5, 15, -2]} s={[3.6 * cal, 2.0 * cal]} px={[360, 200]} face draw={(c, W, H) => { c.fillStyle = "#f6efd9"; c.fillRect(0, 0, W, H); c.fillStyle = "#7a1c2a"; c.fillRect(0, 0, W, 60); c.fillStyle = "#fff"; c.font = "900 40px Georgia"; c.textAlign = "center"; c.fillText("APRIL", W / 2, 44); c.fillStyle = "#1b1208"; c.font = "900 110px Georgia"; c.fillText("22", W / 2, 170); c.strokeStyle = INK; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8); }} /> : null}
    <Fog t={t} n={8} area={[40, 2, 10]} z0={20} o={0.25} r={8} color="rgba(255,232,214,1)" />
  </>);
};

/* =================== S8 32.45 – 39.15  "Around seventy Ottoman ships are already floating inside the harbor, right behind the chain..." =================== */
const K8: Key[] = [{ t: 32.4, pos: [-110, 62, 6], look: [0, 0, -4], fov: 50 }, { t: 36.2, pos: [-88, 54, 4], look: [30, 0, -4], fov: 48 }, { t: 39.3, pos: [-62, 46, 2], look: [62, 2, -4], fov: 46 }];
const INSIDE: [number, number, number][] = Array.from({ length: 24 }, (_, i) => [-74 + (i % 8) * 17 + (Math.floor(i / 8) % 2) * 7 + Math.sin(i * 3.1) * 2, 0, -12 + Math.floor(i / 8) * 10 + Math.sin(i * 1.7) * 1.2]);
const nH = (x: number, z: number) => z > -17 ? -1 : Math.min(1, (-17 - z) / 5) * 1.2 + hillH(x, z, -10, -62, 18, 30) + hillH(x, z, 55, -78, 11, 30) + hillH(x, z, -80, -70, 9, 26);
const sH = (x: number, z: number) => z < 21 ? -1 : 0.3;
const nTrack = (x: number, z: number) => Math.abs(x + 10) < 5 && z < -14;
const S8 = ({ t, f }: Ctx) => {
  const hl = seg(t, 36.9, 37.3), pulse = 0.5 + 0.5 * Math.sin(t * 6), n70 = pop(t, 32.8, 0.3) * (1 - seg(t, 35.4, 35.8));
  return (<>
    <fog attach="fog" args={["#d4e6f2", 220, 1600]} /><Cam t={t} keys={K8} /><Lights warm="#ffe0b8" sun={[30, 40, 40]} at={[10, 0, 0]} spread={110} fill={1.0} power={1.3} />
    <group rotation={[0, -Math.PI / 2, 0]}><Sky top="#4a88d6" bottom="#d8e8f2" z={-950} y={160} k={7} /></group><Water t={t} sun={[30, 40, 40]} /><Clouds t={t} n={8} seed={5} area={[100, 500, -300, 300]} y={[90, 160]} scale={2.5} />
    {/* north bank: Galata hill, town, tower, camp, the log track down to the water */}
    <Land H={nH} area={[-160, 160, -150, -14]} res={180} fields /><Flora n={500} mix={{ bush: 3, rock: 1 }} area={[-150, 150, -148, -18]} seed={10} H={nH} s={1.6} gap={1.6} avoid={nTrack} />
    <HillTown n={260} area={[-95, 12, -55, -19]} seed={7} H={nH} avoid={nTrack} s={1.3} />
    <GalataTower p={[-40, nH(-40, -36) - 0.5, -36]} s={1.3} />
    <TentCamp n={70} area={[14, 110, -110, -22]} seed={12} H={nH} t={t} s={1.3} />
    <Flora n={420} mix={{ broad: 3, cypress: 3, pine: 2 }} area={[-150, 150, -148, -20]} seed={9} H={nH} s={1.6} avoid={(x, z) => nTrack(x, z) || (x > -95 && x < 12 && z > -55) || (x > 14 && x < 110 && z > -110 && z < -22 && ((x * 7 + z * 3) % 5 > 1.5))} />
    <LogTrack pts={Array.from({ length: 40 }, (_, i) => { const z = lerp(-14, -100, i / 39); return [-10, nH(-10, z), z] as V3; })} n={40} grease={0.6} w={4} />
    {[-80, -55, -28, 6, 30].map((x, i) => <Pier key={i} p={[x, -0.3, -16]} L={9} rotY={Math.PI} />)}
    {/* south bank: the city */}
    <City z={22} t={t} rotY={Math.PI} /><Land H={sH} area={[-160, 160, 21, 140]} res={20} colors={["#c9b48a", "#c9b48a", "#b8a47a"]} />
    <group position={[10, 0, 34]} rotation={[0, Math.PI, 0]}><CitySkyline p={[0, 0, 0]} w={240} d={80} seed={9} /></group>
    <Church p={[-30, 2, 60]} s={1.5} big /><Church p={[30, 1, 50]} s={1.0} /><Church p={[-75, 1, 45]} s={0.9} />
    {[-70, -40, -5, 30].map((x, i) => <Pier key={"s" + i} p={[x, -0.3, 21]} L={8} rotY={0} />)}
    {[[-68, 14], [-42, 15], [-3, 13.5], [32, 15], [-58, -12], [4, -10]].map(([x, z], i) => <Rowboat key={i} p={[x, -0.35, z]} rotY={i} t={t} color={i % 2 ? "#7a4a2a" : "#5a6a7a"} />)}
    {/* ships inside the harbour */}
    {INSIDE.map(([x, y, z], i) => <Galley key={i} p={[x, y, z]} rotY={Math.sin(i * 2.3) * 0.12} t={t + i} sail={i % 2 === 0} s={0.85} row={1} />)}
    <Gulls t={t} n={10} center={[-20, 22, 0]} spread={40} />
    {/* mouth of the harbour: chain + far Asian shore */}
    <WallTower p={[95, 0, 22]} w={5} h={12} round flag="#7a1c4a" t={t} /><WallTower p={[95, nH(95, -22), -22]} w={5} h={11} round t={t} />
    <HarbourChain a={[95, 0.2, 20]} b={[95, 0.2, -20]} sag={0.3} link={1.6} glow={hl * (0.6 + 0.4 * pulse)} />
    <group rotation={[0, -Math.PI / 2, 0]}><Coast z={-330} seed={7} lighthouse={false} /></group>
    {n70 > 0.01 ? <CanvasPlane p={[-20, 18, -2]} s={[28 * n70, 9.6 * n70]} px={[520, 180]} face draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "rgba(20,12,8,.85)"; c.beginPath(); c.roundRect(4, 4, W - 8, H - 8, 34); c.fill(); c.strokeStyle = "#e8b830"; c.lineWidth = 6; c.stroke(); c.fillStyle = "#ffd36a"; c.font = "900 96px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("~70 SHIPS", W / 2, H / 2 + 4); }} /> : null}
    {hl > 0.01 ? <><Glow p={[95, 2, 0]} r={34} color="rgba(255,120,40,1)" o={0.35 * hl * pulse} /><CanvasPlane p={[95, 14 + Math.sin(t * 5) * 0.8, 0]} s={[22 * hl, 13 * hl]} px={[440, 260]} face draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "rgba(20,10,6,.85)"; c.beginPath(); c.roundRect(6, 6, W - 12, 150, 34); c.fill(); c.strokeStyle = "#ffb040"; c.lineWidth = 6; c.stroke(); c.fillStyle = "#ffb040"; c.font = "900 92px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("CHAIN", W / 2, 84); c.beginPath(); c.moveTo(W / 2 - 50, 170); c.lineTo(W / 2 + 50, 170); c.lineTo(W / 2, 252); c.fill(); }} /></> : null}
    {void f}
  </>);
};

/* =================== S9 39.15 – 42.7  "Now the city is under attack from two directions at once." — map =================== */
const K9: Key[] = [{ t: 39.1, pos: [0, 9.8, 0.9], look: [0, 0, 0], fov: 52 }, { t: 42.8, pos: [0, 8.7, 0.7], look: [0, 0, 0], fov: 52 }];
const S9 = ({ t, f }: Ctx) => {
  const a1 = seg(t, 39.5, 40.7, Easing.out(Easing.cubic)), a2 = seg(t, 40.3, 41.5, Easing.out(Easing.cubic)), ttl = seg(t, 39.2, 39.6);
  return (<>
    <Cam t={t} keys={K9} impacts={[[41.1, 0.02], [41.9, 0.02]]} /><Lights warm="#ffd090" sun={[-4, 10, 4]} at={[0, 0, 0]} spread={8} fill={0.7} power={0.9} />
    <Surface p={[0, -0.02, 0]} s={[14, 14]} rot={[-Math.PI / 2, 0, 0]} kind="plank" a="#5a3a22" b="#4a2e18" unit={1.4} />
    <CanvasPlane p={[0, 0.02, 0]} rot={[-Math.PI / 2, 0, 0]} s={[4.2, 7.4]} px={[630, 1110]} frame="#3a2414" draw={(c, W, H) => {
      const X = (x: number) => x * W, Y = (y: number) => y * H;
      c.fillStyle = "#ead9b0"; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(120,80,40,${0.03 + (i % 7) * 0.006})`; c.fillRect((i * 97) % W, (i * 233) % H, 3, 3); }
      c.fillStyle = "#86b6cc"; c.strokeStyle = "#3a5a6a"; c.lineWidth = 3;
      c.beginPath(); c.moveTo(X(1), 0); c.lineTo(X(0.8), 0); c.bezierCurveTo(X(0.76), Y(0.15), X(0.82), Y(0.22), X(0.78), Y(0.3)); c.bezierCurveTo(X(0.6), Y(0.3), X(0.4), Y(0.33), X(0.12), Y(0.37)); c.bezierCurveTo(X(0.3), Y(0.42), X(0.6), Y(0.43), X(0.78), Y(0.42)); c.bezierCurveTo(X(0.8), Y(0.5), X(0.78), Y(0.56), X(0.76), Y(0.6)); c.bezierCurveTo(X(0.6), Y(0.75), X(0.4), Y(0.9), X(0.3), Y(1)); c.lineTo(X(1), Y(1)); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#d8c08e"; c.strokeStyle = "#7a1c2a"; c.lineWidth = 6; c.beginPath(); c.moveTo(X(0.28), Y(0.405)); c.bezierCurveTo(X(0.5), Y(0.44), X(0.65), Y(0.44), X(0.77), Y(0.43)); c.bezierCurveTo(X(0.78), Y(0.5), X(0.77), Y(0.56), X(0.75), Y(0.6)); c.bezierCurveTo(X(0.6), Y(0.73), X(0.42), Y(0.86), X(0.33), Y(0.95)); c.lineTo(X(0.28), Y(0.95)); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "rgba(122,28,42,.35)"; for (let i = 0; i < 90; i++) { const u = (i * 0.618) % 1, v = (i * 0.381) % 1, x = 0.31 + u * 0.42 * (1 - v * 0.6), y = 0.45 + v * 0.45; c.fillRect(X(x), Y(y), 7, 7); }
      c.fillStyle = "#c0a070"; c.beginPath(); c.arc(X(0.55), Y(0.52), 16, Math.PI, 0); c.fill();
      c.strokeStyle = "#2a1a10"; c.lineWidth = 5; c.setLineDash([2, 7]); c.beginPath(); c.moveTo(X(0.785), Y(0.3)); c.lineTo(X(0.785), Y(0.425)); c.stroke();
      c.strokeStyle = "#5a3a22"; c.lineWidth = 4; c.setLineDash([12, 10]); c.beginPath(); c.moveTo(X(0.84), Y(0.12)); c.quadraticCurveTo(X(0.62), Y(0.14), X(0.56), Y(0.33)); c.stroke(); c.setLineDash([]);
      c.fillStyle = "#3a2414"; c.textAlign = "center"; c.font = "900 38px Georgia, serif"; c.fillText("CONSTANTINOPLE", X(0.52), Y(0.68)); c.font = "italic 800 30px Georgia, serif"; c.fillText("Golden Horn", X(0.45), Y(0.395)); c.fillText("GALATA", X(0.55), Y(0.2)); c.save(); c.translate(X(0.9), Y(0.55)); c.rotate(Math.PI / 2); c.fillText("Bosphorus", 0, 0); c.restore(); c.fillText("Sea of Marmara", X(0.72), Y(0.9)); c.fillText("Ottoman camp", X(0.14), Y(0.6));
      c.fillStyle = "#7a1c2a"; c.font = "900 58px Georgia, serif"; c.fillText("TWO FRONTS", X(0.5), Y(0.075)); c.globalAlpha = ttl; c.globalAlpha = 1;
      [[0.3, 0.375], [0.36, 0.37], [0.62, 0.38], [0.68, 0.372], [0.66, 0.35], [0.33, 0.355]].forEach(([x, y]) => { c.fillStyle = "#c0262e"; c.beginPath(); c.ellipse(X(x), Y(y), 14, 6, 0, 0, 7); c.fill(); });
      const arrow = (pts: number[][], k: number) => { if (k <= 0) return; const n = Math.max(2, Math.floor(pts.length * k)); c.strokeStyle = "#d81e2a"; c.lineWidth = 26; c.lineCap = "round"; c.beginPath(); c.moveTo(X(pts[0][0]), Y(pts[0][1])); for (let i = 1; i < n; i++) c.lineTo(X(pts[i][0]), Y(pts[i][1])); c.stroke();
        const [x, y] = pts[n - 1], [px, py] = pts[n - 2], ang = Math.atan2(Y(y) - Y(py), X(x) - X(px)); c.fillStyle = "#d81e2a"; c.beginPath(); c.moveTo(X(x) + Math.cos(ang) * 40, Y(y) + Math.sin(ang) * 40); c.lineTo(X(x) + Math.cos(ang + 2.4) * 46, Y(y) + Math.sin(ang + 2.4) * 46); c.lineTo(X(x) + Math.cos(ang - 2.4) * 46, Y(y) + Math.sin(ang - 2.4) * 46); c.fill(); };
      arrow(Array.from({ length: 20 }, (_, i) => [0.03 + i * 0.0115, 0.74 - Math.sin(i / 19 * Math.PI) * 0.02]), a1);
      arrow(Array.from({ length: 20 }, (_, i) => [0.5 + Math.sin(i / 19 * 1.6) * 0.03, 0.3 + i * 0.012]), a2);
      [[0.28, 0.62, 41.1], [0.28, 0.82, 41.5], [0.5, 0.43, 41.9], [0.38, 0.42, 42.2], [0.28, 0.72, 42.4]].forEach(([x, y, tt]) => { const k = clamp(1 - (t - tt) * 2.5); if (t > tt && k > 0) { const r = 40 + (t - tt) * 120, g = c.createRadialGradient(X(x), Y(y), 2, X(x), Y(y), r); g.addColorStop(0, `rgba(255,250,200,${k})`); g.addColorStop(0.5, `rgba(255,150,40,${k * 0.8})`); g.addColorStop(1, "rgba(255,90,20,0)"); c.fillStyle = g; c.beginPath(); c.arc(X(x), Y(y), r, 0, 7); c.fill(); } });
    }} />
    {[[-2.55, -3.2], [2.55, 3.3]].map(([x, z], i) => <group key={i}><Cyl p={[x, 0.5, z]} rt={0.14} h={1.0} color="#f2ead8" /><Glow p={[x, 1.2, z]} r={0.9} color="rgba(255,190,90,1)" o={0.8} /><pointLight position={[x, 1.4, z]} intensity={5} distance={8} decay={1.2} color="#ffb060" /></group>)}
    {void f}
  </>);
};

/* =================== S10 42.7 – 49.5  "Five weeks later, Constantinople falls, and an empire ... comes to an end." =================== */
const K10: Key[] = [{ t: 42.6, pos: [0, 7, 36], look: [0, 7, -2], fov: 52 }, { t: 45.3, pos: [3, 7, 29], look: [0, 6.5, -4], fov: 50 }, { t: 45.4, pos: [-30, 12, 140], look: [0, 12, -40], fov: 46 }, { t: 49.6, pos: [-24, 10, 120], look: [0, 12, -40], fov: 44 }];
const S10 = ({ t, f }: Ctx) => {
  const late = t > 45.37, fall = seg(t, 44.0, 45.3), dark = seg(t, 48.0, 49.4);
  const blocks = Array.from({ length: 14 }, (_, i) => { const d = Math.max(0, t - 44.0 - (i % 5) * 0.08), x0 = -6 + (i % 7) * 2, y0 = 7.2 + Math.floor(i / 7) * 0.9; return [x0 + d * (i % 2 ? 1.5 : -1.2), Math.max(0.4, y0 - 0.5 * 18 * d * d + 2 * d), 0.5 + d * 3] as V3; });
  return (<>
    <fog attach="fog" args={[late ? "#c06030" : "#b89880", 40, late ? 900 : 300]} /><Cam t={t} keys={K10} impacts={[[42.9, 0.06], [43.6, 0.05], [44.68, 0.08]]} />
    <Lights warm={late ? "#ff8a40" : "#ffb070"} sun={late ? [0, 4, -80] : [-20, 12, 10]} at={[0, 0, -20]} spread={late ? 80 : 20} fill={late ? 0.5 : 0.8} power={late ? 1.1 : 1.0} sky={late ? "#ff9a60" : "#d0a080"} ground="#2a1a14" />
    <Sky top={late ? "#2a1430" : "#6a5a60"} bottom={late ? "#ff7a30" : "#d8b090"} z={-950} y={160} k={7} />
    {late ? <><Glow p={[0, 10, -500]} r={160} color="rgba(255,150,60,1)" o={0.7} /><Water t={t} sun={[0, 4, -80]} color="#3a2a3a" sunColor="#ff9a50" /><City z={-40} t={t} ruin={0.6} /></> : <>
      <Surface p={[0, 0, 0]} s={[80, 60]} rot={[-Math.PI / 2, 0, 0]} kind="stone" a="#8a7458" b="#6a5a44" unit={2} />
      <CityWall p={[-14, 0, -2]} L={16} h={8} d={4} ruin={0.3} /><CityWall p={[14, 0, -2]} L={16} h={8} d={4} ruin={0.3} /><CityWall p={[0, 0, -2]} L={12} h={8 * (1 - fall * 0.7)} d={4} ruin={0.6} />
      <WallTower p={[-7, 0, -2]} w={5} h={12} /><WallTower p={[8, 0, -2]} w={5} h={12 * (1 - fall * 0.5)} />
      {t > 44 && blocks.map((b, i) => <Box key={i} p={b} s={[1.0, 0.75, 1.1]} rot={[Math.max(0, t - 44) * (i % 3), i, Math.max(0, t - 44) * 2]} color="#b8a07a" />)}
      {[42.9, 43.6, 44.68].map((tt, i) => t > tt && t < tt + 0.6 ? <Glow key={i} p={[[-4, 6, 0][i], 6, 1]} r={8 * (t - tt + 0.2)} color="rgba(255,220,150,1)" o={1 - (t - tt) / 0.6} /> : null)}
      <City z={-30} t={t} ruin={0.3} />
    </>}
    {Array.from({ length: 14 }, (_, i) => { const u = (t * 0.15 + i / 14) % 1; return <Glow key={"s" + i} p={[late ? -30 + i * 5 : -10 + i * 1.6, (late ? 10 : 6) + u * 14, late ? -40 : -1]} r={(late ? 10 : 3) + u * (late ? 12 : 6)} color="rgba(60,50,50,1)" o={0.45 * (1 - u)} />; })}
    {dark > 0 ? <CanvasPlane p={[0, 0, 0]} s={[1, 1]} px={[4, 4]} draw={() => {}} /> : null}{void f}
  </>);
};

const CUTS = [0, 6.35, 11.45, 14.45, 18.3, 22.45, 27.15, 32.45, 39.15, 42.7, 49.6];
const TINT: [number, string][] = [[6.35, "rgba(255,170,120,.06)"], [18.3, "rgba(255,210,150,.04)"], [27.15, "rgba(20,40,120,.14)"], [32.45, "rgba(255,170,110,.06)"], [42.7, "rgba(255,210,150,.04)"], [99, "rgba(255,90,30,.10)"]];
export const Constantinople: React.FC<{ noCaptions?: boolean }> = ({ noCaptions }) => {
  const f = useCurrentFrame(), t = f / useVideoConfig().fps, yr = clamp((t - 0.4) / 0.5) * (1 - clamp((t - 2.7) / 0.7)), tint = (TINT.find(([e]) => t < e) ?? TINT[TINT.length - 1])[1], black = seg(t, 48.4, 49.45);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("mix.wav")} />
      <Scene first start={CUTS[0]} end={CUTS[1]} bg="#e8d2c0">{(c) => <S1 {...c} />}</Scene>
      <Scene start={CUTS[1]} end={CUTS[2]} bg="#e8d8c8" trans="whip">{(c) => <S2 {...c} />}</Scene>
      <Scene start={CUTS[2]} end={CUTS[3]} bg="#e8d8c8" trans="zoom">{(c) => <S3 {...c} />}</Scene>
      <Scene start={CUTS[3]} end={CUTS[4]} bg="#e8d8c8">{(c) => <S4 {...c} />}</Scene>
      <Scene start={CUTS[4]} end={CUTS[5]} bg="#0a1430">{(c) => <S5 {...c} />}</Scene>
      <Scene start={CUTS[5]} end={CUTS[6]} bg="#0a1430" trans="zoom">{(c) => <S6 {...c} />}</Scene>
      <Scene start={CUTS[6]} end={CUTS[7]} bg="#f0d8c0" trans="flash">{(c) => <S7 {...c} />}</Scene>
      <Scene start={CUTS[7]} end={CUTS[8]} bg="#f0dcc8" trans="whip">{(c) => <S8 {...c} />}</Scene>
      <Scene start={CUTS[8]} end={CUTS[9]} bg="#2a1a10" trans="zoom">{(c) => <S9 {...c} />}</Scene>
      <Scene start={CUTS[9]} end={CUTS[10]} bg="#b89880" trans="flash">{(c) => <S10 {...c} />}</Scene>
      <Grade t={t} shaft={false} tint={tint} />
      {yr > 0 ? <div style={{ position: "absolute", top: 190, width: "100%", textAlign: "center", opacity: yr, transform: `scale(${0.85 + 0.15 * yr + t * 0.02})`, fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 210, letterSpacing: 6, background: "linear-gradient(#fff4c8, #e8a030 70%, #b06a18)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 6px 0 rgba(30,14,6,.9)) drop-shadow(0 0 30px rgba(255,170,80,.6))" }}>1453</div> : null}
      {black > 0 ? <AbsoluteFill style={{ background: "#000", opacity: black }} /> : null}
      {noCaptions ? null : <Captions compact />}
    </AbsoluteFill>
  );
};

/* cover helper: big transparent Mehmed portrait */
import { drawPuppet } from "../style/puppet";
import { useEffect, useRef } from "react";
export const PuppetMehmed: React.FC = () => { const r = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = r.current!.getContext("2d")!; c.translate(300, 0); drawPuppet(c, 1024, 1536, mehmed, { t: 12, mood: "deadpan", mood2: "grin", moodK: 0.55, arms: "point", armK: 1, flip: true, lookX: -0.6, lookY: -0.25, face: { lid: 0.38, browTilt: -0.75, smile: 0.55, eye: 1.05 } }); }, []);
  return <AbsoluteFill style={{ background: "transparent" }}><canvas ref={r} width={1400} height={1536} /></AbsoluteFill>; };
// thumbnail puppet: terrified Byzantine guard (spear + shield)
export const PuppetGuard: React.FC = () => { const r = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = r.current!.getContext("2d")!; c.translate(188, 0); drawPuppet(c, 1024, 1536, guard, { t: 12, mood: "terrified", face: { eye: 1.8, pupil: 0.38, open: 1.15, teeth: 0.7, browY: 1.25, browTilt: 1, smile: -0.9, wide: 0.8 }, holdR: { kind: "spear" }, holdL: { kind: "shield" }, front: "both", armR: [0.24, 0.5], armL: [-0.22, 0.42], armRK: 1, armLK: 1, lookX: -0.5, lookY: -0.1, nerv: 0.6, lean: -0.08 }); }, []);
  return <AbsoluteFill style={{ background: "transparent" }}><canvas ref={r} width={1400} height={1536} /></AbsoluteFill>; };
