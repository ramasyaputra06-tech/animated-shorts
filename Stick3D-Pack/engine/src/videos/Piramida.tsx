// "Who really built the pyramids?" — 16:9 1280x720 (YouTube; keys authored 9:16, Cam adapts) 30fps, 36 scenes, voice-synced (245.07 s, EN voiceover, CapCut TTS).
// Patterns from NvidiaV4 / PigWar (Cam spline, Scene transitions, moodAt acting, IK hands) + new style/giza.tsx kit.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Box, Cyl, Ball, CanvasPlane, INK } from "../style/toon";
import { Look } from "../style/puppet";
import { Person, Lights, Grade, Sign, seg, lerp, clamp, V3 } from "../style/kit";
import { Glow, Dust } from "../style/props";
import { Cam, Key, Stars } from "../style/extra";
import { Scene, Ctx, wp, gait, pop, moodAt, track, Way } from "../style/anim";
import { Sky, Ocean } from "../style/sea";
import { Clouds, Moon } from "../style/world";
import { HieroWall, Column, Brazier, Palm, Jar } from "../style/egypt";
import { LightBeam, HotSpot } from "../style/light";
import { SandGround, DesertRocks, gizaH, Pyramid, Ramp, GizaTrio, Block, Sledge, MudBox, MudHouse, Barracks, Cemetery, Oven, BreadMold, BeerJar, BreadLoaf, Cow, Goat, UFO, FilmCamera, Clapper, Skeleton, NileBoat, PapyrusSheet, GangMark, ForceGauge, Tent, Chain, Chips, Pour, WalkHorse, TinyCrowd, crowdPts, FloodWater } from "../style/giza";
import { Captions } from "../Main";

/* ---------------- cast ---------------- */
const SK = ["#a8693f", "#b87a4e", "#9a5f38", "#c48552", "#8f5a36", "#b07445"];
const worker = (i: number, body = "#efe6d0"): Look => ({ skin: SK[i % SK.length], body, outfit: "shirt", hair: i % 3 === 2 ? "none" : "short", hairColor: "#141010", shoe: "#7a5232" });
const overseer: Look = { skin: "#a8693f", body: "#f2ead8", outfit: "shirt", hair: "none", collar: "#2fa37a", shoe: "#8a6a42" };
const scribe: Look = { skin: "#b87a4e", body: "#f6f0e0", outfit: "shirt", hair: "none", collar: "#1f5fbf", shoe: "#8a6a42" };
const khufu: Look = { skin: "#b07445", body: "#f2ead8", outfit: "shirt", hair: "none", headdress: "nemes", collar: "#e8b830", shoe: "#c9a24a" };
const doctor: Look = { skin: "#9a5f38", body: "#f2ead8", outfit: "shirt", hair: "none", collar: "#c0392b", shoe: "#8a6a42" };
const baker: Look = { skin: "#c48552", body: "#e8d8b8", outfit: "shirt", hair: "bob", hairColor: "#141010", shoe: "#7a5232" };
const merer: Look = { skin: "#a8693f", body: "#f2ead8", outfit: "shirt", hair: "short", hairColor: "#141010", collar: "#e8b830", shoe: "#8a6a42" };
const herodotus: Look = { skin: "#f1d0b0", body: "#eeeadc", outfit: "shirt", hair: "grey", shoe: "#8a6a42", collar: "#3a6fd8" };
const tourist: Look = { skin: "#e8b88a", body: "#e5533a", outfit: "hoodie", hair: "short", hairColor: "#3b2415", shoe: "#222" };
const believer: Look = { skin: "#f1d0b0", body: "#2a3a5a", outfit: "hoodie", hair: "swept", hairColor: "#6a4a2a", glasses: true, shoe: "#222" };
const slave: Look = { skin: "#8f5a36", body: "#7a6a5a", outfit: "shirt", hair: "short", hairColor: "#111", shoe: "#3a2a1a" };
const villain: Look = { skin: "#c98e62", body: "#1a1a22", outfit: "leather", hair: "none", headdress: "khepresh", headColor: "#1a1a22", shoe: "#111" };
const arch1: Look = { skin: "#c98e62", body: "#c9b48a", outfit: "shirt", hair: "short", hairColor: "#1a1010", headdress: "straw", shoe: "#5a3a22" };
const arch2: Look = { skin: "#f1d0b0", body: "#d8c8a0", outfit: "blazer", shirt: "#f2f2f2", hair: "grey", glasses: true, shoe: "#5a3a22" };
const sci: Look = { skin: "#f1d0b0", body: "#f4f6fa", outfit: "blazer", shirt: "#3a6fd8", hair: "grey", glasses: true, shoe: "#222" };
const sci2: Look = { skin: "#c98e62", body: "#f4f6fa", outfit: "blazer", shirt: "#c0392b", hair: "bob", hairColor: "#1a1010", shoe: "#222" };
const farmerL = (i: number): Look => ({ skin: SK[(i + 2) % SK.length], body: i % 2 ? "#d8c49a" : "#efe6d0", outfit: "shirt", hair: "short", hairColor: "#141010", headdress: i % 3 === 0 ? "straw" : undefined, shoe: "#7a5232" });

/* ---------------- environment ---------------- */
const DAY_SUN: V3 = [-45, 34, 26];
const H = gizaH;
const Env: React.FC<{ t: number; sun?: V3; at?: V3; spread?: number; warm?: string; top?: string; bottom?: string; fog?: [string, number, number]; power?: number; fill?: number; clouds?: number; sunDisc?: { x: number; y: number; r: number; color: string } }> = ({ t, sun = DAY_SUN, at = [0, 0, 0], spread = 30, warm = "#ffe6c0", top = "#3f86d8", bottom = "#f4dcb0", fog = ["#f2dcb4", 140, 900], power = 1.25, fill = 1.0, clouds = 10, sunDisc }) => (<>
  <fog attach="fog" args={fog} /><Sky top={top} bottom={bottom} z={-950} y={160} k={6} sun={sunDisc} />
  {clouds ? <Clouds t={t} n={clouds} seed={9} area={[-420, 420, -760, -420]} y={[60, 170]} scale={4.2} /> : null}
  <Lights warm={warm} sun={sun} at={at} spread={spread} fill={fill} power={power} sky="#cfe2ff" ground="#c99a5a" />
</>);
// Giza plateau: sand, Khufu + Khafre + Menkaure far back, rocks, palms + village towards the Nile (left)
const Plateau: React.FC<{ t: number; built?: number; casing?: number; z?: number; s?: number; rocks?: [number, number, number, number]; avoid?: (x: number, z: number) => boolean; village?: boolean }> = ({ built = 1, casing = 0, z = -150, s = 2.2, rocks = [-60, 60, -60, 30], avoid, village = true }) => (<>
  <SandGround />
  <GizaTrio p={[20, 0, z]} s={s} casing={casing} built={built} />
  <DesertRocks n={140} area={rocks} seed={4} avoid={avoid} />
  <DesertRocks n={90} area={[-160, 160, -240, -70]} seed={8} s={2.2} />
  {village ? <>{[-120, -108, -96, -132, -84].map((x, i) => <Palm key={i} p={[x, H(x, -40 - i * 9), -40 - i * 9]} h={7 + (i % 3)} seed={i + 1} />)}
    {[-112, -100, -124].map((x, i) => <MudHouse key={i} p={[x, H(x, -60 - i * 6), -60 - i * 6]} seed={i} rotY={0.4 * i} />)}</> : null}
</>);
const txt: React.CSSProperties = { position: "absolute", width: "100%", textAlign: "center", fontFamily: "Inter, Arial", fontWeight: 900, color: "#fff", WebkitTextStroke: "3px #0b0d1a", textShadow: "0 6px 0 rgba(0,0,0,.35)" };
const Ov: React.FC<{ t: number; a: number; b: number; top?: number; children: React.ReactNode; zoom?: boolean }> = ({ t, a, b, top = 150, children, zoom = true }) => {
  const { width: VW, height: VH } = useVideoConfig(), w = VW > VH, sc = w ? 0.6 : 1;
  const k = seg(t, a, a + 0.3) * (1 - seg(t, b - 0.3, b)); if (k <= 0) return null;
  return <div style={{ ...txt, top: w ? top * 0.42 : top, opacity: k, transformOrigin: "50% 0", transform: `scale(${sc * (zoom ? 0.8 + 0.2 * seg(t, a, a + 0.35) : 1)})` }}>{children}</div>;
};
const Strike: React.FC<{ t: number; a: number }> = ({ t, a }) => { const k = seg(t, a, a + 0.25); if (k <= 0) return null; return <div style={{ position: "absolute", left: "50%", top: "50%", width: 260 * k, height: 18, background: "#e8302a", border: "4px solid #0b0d1a", borderRadius: 9, transform: "translate(-50%,-50%) rotate(-14deg)" }} />; };
// camera key that frames a standing subject at (x, gy, z) from distance D (feet ~65% down the frame, captions below stay clear)
const ck = (t: number, x: number, z: number, D: number, yaw = 0, camY = 2.4, fov = 46, gy = 0): Key => ({ t, pos: [x + Math.sin(yaw) * D, gy + camY, z + Math.cos(yaw) * D], look: [x, gy + 0.33 * D * Math.tan((fov * Math.PI) / 360), z], fov });
const cnt = (t: number, a: number, b: number, v0: number, v1: number) => Math.round(lerp(v0, v1, seg(t, a, b))).toLocaleString("en-US");

/* ===== S1 0–2.85 "Do you know who built the pyramids of the Egyptian pharaohs?" ===== */
const SUNSET: V3 = [30, 9, -120];
const K1: Key[] = [{ t: 0, pos: [3.4, 1.0, 17], look: [9, 9, -150], fov: 46 }, { t: 2.9, pos: [3.8, 1.3, 13.5], look: [10, 12, -150], fov: 44 }];
const S1 = ({ t, f }: Ctx) => (<>
  <Env t={t} sun={SUNSET} warm="#ffb070" top="#2a3f7a" bottom="#ffb070" fog={["#f4b080", 120, 800]} power={1.1} spread={40} sunDisc={{ x: 0.62, y: 0.62, r: 0.07, color: "#ffd890" }} />
  <Cam t={t} keys={K1} /><Plateau t={t} />
  <Person p={[4.4, H(4.4, 6), 6]} h={3.2} look={worker(0)} f={f} pose={{ ...moodAt(t, [[0, "tired"], [1.4, "proud"]]), lookY: 0.9, arms: "point", armK: seg(t, 1.2, 1.8), lean: -0.05 }} />
  <Sledge p={[3, H(3, 0), 0]} rotY={0.3} /><Block p={[13, 0.5, -2]} rot={[0, 0.6, 0]} />
  <Tent p={[-14, 0, -18]} rotY={0.5} /><Palm p={[-6, 0, 6]} h={6} seed={3} />
  <Dust t={t} n={30} area={[30, 8, 20]} color="rgba(255,210,150,.9)" />
</>);

/* ===== S2 2.85–8.39 "Most people say: slaves. Some say: aliens. But the real answer is far more surprising." ===== */
const K2: Key[] = [ck(2.85, 0, 0, 7.5), ck(4.0, 0, -2, 14, 0, 3.6, 50), ck(5.3, 0, -2, 15, 0, 4.0, 50), ck(8.4, 0, 0, 8)];
const S2 = ({ t, f }: Ctx) => {
  const sl = seg(t, 3.5, 3.9), ufo = seg(t, 4.2, 4.7), surp = t > 5.36;
  const d = (t - 3.5) * 0.6;
  return (<>
    <Env t={t} spread={40} /><Cam t={t} keys={K2} /><Plateau t={t} z={-110} s={1.6} />
    <Person p={[0, 0, 0]} h={3.2} look={tourist} f={f} pose={{ ...moodAt(t, [[2.85, "doubt"], [5.4, "shock"], [6.4, "grin"]]), arms: surp ? "shrug" : "head", armK: 1, headTilt: surp ? 0 : 0.15, lookX: t < 4.2 ? -0.7 : t < 5.3 ? 0.7 : 0, squash: surp ? -0.08 * Math.max(0, 1 - (t - 5.4) * 3) : 0 }} />
    {/* myth 1: chained slaves (left) */}
    <group position={[-4.2, 0, -10]} scale={[1, sl, 1]}>
      <Sledge p={[-2.8 + d, 0, 0]} block={[2.0, 1.4, 1.3]} ropeL={3.2} />
      {[0, 1, 2].map((i) => <Person key={i} p={[0.6 + i * 1.0 + d, 0, (i % 2) * 0.5 - 0.25]} h={2.6} look={slave} f={f + i * 5} pose={{ mood: "terrified", lean: 0.3, armR: [0.42, 0.42], armL: [0.32, 0.42], armRK: 1, armLK: 1, walk: d * 6 + i, speed: 0.6, sweat: 0.8 }} />)}
      <Chain a={[0.8 + d, 1.0, 0]} b={[2.8 + d, 1.0, 0]} />
      <Person p={[-3.6 + d, 0, 1.2]} h={2.9} look={villain} f={f} pose={{ mood: "angry", holdR: { kind: "rope", angle: -1.2 + Math.sin(t * 6) * 0.4 }, arms: "up", armK: 0.6 }} />
    </group>
    {/* myth 2: UFO (right) */}
    {ufo > 0 ? <UFO p={[4.2, lerp(30, 13, ufo), -14]} t={t} beam={seg(t, 4.6, 5.0)} s={1.1} /> : null}
    {ufo > 0 ? <Block p={[4.2, lerp(0.6, 5.5, seg(t, 4.8, 8)), -14]} rot={[0.2 * t, 0.5 * t, 0]} /> : null}
  </>);
};

/* ===== S3 8.39–13.91 "The Great Pyramid of Giza was built for Pharaoh Khufu, about 4,500 years ago." ===== */
const K3: Key[] = [ck(8.39, 0, 0, 8.5, 0.25, 0.9, 48, 0.6), ck(11, 0, 0, 10, 0.1, 1.0, 48, 0.6), { t: 13.95, pos: [3, 1.4, 13], look: [0, 10, -70], fov: 52 }];
const S3 = ({ t, f }: Ctx) => (<>
  <Env t={t} spread={34} /><Cam t={t} keys={K3} />
  <SandGround /><DesertRocks n={110} area={[-50, 50, -40, 30]} seed={5} avoid={(x, z) => Math.abs(x) < 6 && Math.abs(z) < 6} />
  <Pyramid p={[0, 0, -75]} base={80} h={52} n={26} built={0.72} /><Ramp p={[0, 0, -35]} L={26} hTop={20} w={8} rotY={Math.PI} />
  {/* platform + royal canopy */}
  <Box p={[0, 0.3, 0]} s={[6, 0.6, 5]} color="#c9a876" line={2} />{[-2.4, 2.4].map((x) => <Cyl key={x} p={[x, 2.2, -1.6]} rt={0.15} h={3.8} color="#2fa37a" line={2} />)}
  <Box p={[0, 4.15, -1.6]} s={[5.4, 0.2, 1.4]} color="#e8b830" line={2} />
  <Person p={[0, 0.6, 0]} h={3.4} look={khufu} f={f} pose={{ ...moodAt(t, [[8.39, "proud"], [11.5, "grin"]]), arms: "point", armK: seg(t, 10, 10.6), lookY: 0.4, lookX: 0.2 }} />
  <Person p={[-2.0, 0.6, -0.9]} h={3.0} look={scribe} f={f + 9} pose={{ mood: "smile", item: { kind: "paper" }, arms: "hold" }} />
  <Person p={[2.0, 0.6, -0.9]} h={3.1} look={overseer} f={f + 4} pose={{ mood: "proud", holdR: { kind: "spear" } }} />
  {crowdPts(60, [-30, 30, -48, -30], 3).length ? <TinyCrowd pts={crowdPts(60, [-30, 30, -48, -30], 3)} t={t} /> : null}
  {[[-14, 6], [15, 4], [-20, -10], [22, -14]].map(([x, z], i) => <Block key={i} p={[x, 0.5, z]} rot={[0, i, 0]} />)}
</>);

/* ===== S4 13.91–20.88 "More than two million stone blocks. ...more than two tons. ...almost 150 m." ===== */
const K4: Key[] = [ck(13.91, 0.2, 0.3, 9.5, -0.2, 2.6), ck(15.6, 0.2, 0.3, 8, -0.1, 2.8), ck(18.3, 0.2, 0.3, 9, 0.1, 2.6), { t: 19.3, pos: [1.2, 1.9, 9.6], look: [0.1, 5, -14], fov: 50 }, { t: 20.9, pos: [1.5, 1.5, 10.2], look: [0, 18, -60], fov: 54 }];
const S4 = ({ t, f }: Ctx) => (<>
  <Env t={t} spread={30} /><Cam t={t} keys={K4} />
  <SandGround /><DesertRocks n={120} area={[-40, 40, -30, 20]} seed={6} avoid={(x, z) => Math.abs(x) < 5 && Math.abs(z) < 5} />
  <Pyramid p={[0, 0, -45]} base={70} h={46} n={30} />
  <Block p={[0.4, 0.65, 0]} s={[2.2, 1.3, 1.3]} />
  <Person p={[-1.9, 0, 0.3]} h={3.1} look={worker(1)} f={f} pose={{ ...moodAt(t, [[13.91, "strain"], [18.4, "shock"]]), lean: 0.35, armR: [0.4, 0.5], armL: [0.3, 0.52], armRK: 1, armLK: 1, sweat: 0.7, squash: -0.03 * Math.sin(t * 8) }} />
  <Person p={[2.1, 0, 0.6]} h={3.0} look={worker(2)} f={f + 6} pose={{ ...moodAt(t, [[13.91, "tired"], [18.4, "shock"]]), arms: t > 18.4 ? "head" : "chest", armK: 1, flip: true, lookY: t > 18.4 ? 1 : 0 }} />
  {[[-8, -6], [7, -8], [-12, 3], [10, 2]].map(([x, z], i) => <Block key={i} p={[x, 0.5, z]} rot={[0, i * 0.7, 0]} />)}
  <Tent p={[-16, 0, -12]} rotY={0.8} /><Sledge p={[12, 0, -14]} rotY={-0.4} />
</>);

/* ===== S5 20.88–25.28 "For nearly four thousand years, nothing built by human hands stood taller." ===== */
const S5 = ({ t, f }: Ctx) => {
  const u = seg(t, 21, 25.2, (x) => x), ang = u * Math.PI * 6, sun: V3 = [Math.cos(ang) * 60, Math.sin(ang) * 50 + 10, -30], day = clamp(0.5 + Math.sin(ang) * 0.8);
  const K: Key[] = [{ t: 20.88, pos: [40, 8, 60], look: [0, 20, -40], fov: 50 }, { t: 25.3, pos: [-30, 12, 70], look: [0, 22, -40], fov: 50 }];
  return (<>
    <Env t={t} sun={sun} top={day > 0.5 ? "#3f86d8" : "#0e1636"} bottom={day > 0.5 ? "#f4dcb0" : "#2a2a4a"} fog={[day > 0.5 ? "#f2dcb4" : "#2a2a4a", 140, 900]} power={0.4 + 0.9 * day} clouds={6} />
    <Cam t={t} keys={K} />{day < 0.5 ? <Stars p={[0, 120, -600]} s={[1400, 500]} t={t} n={140} /> : null}
    <SandGround /><Pyramid p={[0, 0, -40]} base={70} h={46} casing={1} /><Pyramid p={[-60, 0, -90]} base={64} h={44} casing={1} />
    <DesertRocks n={120} area={[-80, 80, -20, 50]} seed={7} />
    {[-30, -18, 22, 34].map((x, i) => <Palm key={i} p={[x, H(x, 30), 30 + i * 3]} h={7} seed={i} />)}
    <Person p={[6, H(6, 40), 40]} h={3.2} look={worker(3)} f={f} pose={{ mood: "proud", lookY: 1 }} />
  </>);
};

/* ===== S6 25.28–33.59 "So who could possibly build it? ...Hollywood movies showed thousands of chained slaves, whipped..." ===== */
const K6: Key[] = [{ t: 25.28, pos: [0.4, 1.8, 2.4], look: [0.3, 1.6, 0], fov: 40 }, { t: 27.1, pos: [-1.5, 2.6, 6.5], look: [1.2, 1.1, -6], fov: 50 }, { t: 29.4, pos: [-1.2, 2.8, 8], look: [1.8, 1.4, -7], fov: 50 }, { t: 33.6, pos: [3.6, 2.2, 3], look: [3.4, 1.2, -7], fov: 46 }];
const S6 = ({ t, f }: Ctx) => {
  const act = t > 29.5, d = act ? (t - 29.5) * 0.5 : 0, crack = Math.sin(t * 7);
  return (<>
    <Env t={t} sun={[-30, 40, 10]} spread={22} warm="#fff0d0" /><Cam t={t} keys={K6} />
    <SandGround /><DesertRocks n={90} area={[-40, 40, -40, 20]} seed={12} avoid={(x, z) => x > -6 && x < 16 && z > -14 && z < 6} />
    {/* painted backdrop pyramid (it's a set!) */}
    <Box p={[8, 9, -22]} s={[34, 18, 0.3]} color="#ffd9a0" line={3} />
    <CanvasPlane p={[8, 9, -21.8]} s={[33, 17]} px={[660, 340]} draw={(c, W, Hh) => { const g = c.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, "#f7a64a"); g.addColorStop(1, "#ffe0a0"); c.fillStyle = g; c.fillRect(0, 0, W, Hh); c.fillStyle = "#d89a52"; c.beginPath(); c.moveTo(120, Hh); c.lineTo(330, 60); c.lineTo(540, Hh); c.fill(); c.fillStyle = "#ffe8a0"; c.beginPath(); c.arc(560, 80, 40, 0, 7); c.fill(); }} />
    {[-6, 24].map((x) => <Box key={x} p={[x, 8, -20]} s={[0.3, 16, 0.3]} color="#6a6a6a" line={2} />)}
    <FilmCamera p={[0, 0, 0.5]} rotY={-0.5} t={act ? t : 0} />
    <Clapper p={[0.3, 1.7 + seg(t, 26.4, 27.4) * 3, 0.2]} rot={[0, 0.1, 0]} open={t < 29.4 ? 1 : 0} s={0.8} />
    {/* director chair */}
    <Box p={[-2.6, 0.8, 1.6]} s={[1.0, 0.1, 0.9]} color="#2a2a2a" line={2} /><CanvasPlane p={[-2.6, 1.5, 1.15]} s={[1.0, 0.5]} px={[200, 100]} double draw={(c, W, Hh) => { c.fillStyle = "#c0392b"; c.fillRect(0, 0, W, Hh); c.fillStyle = "#fff"; c.font = "900 40px Inter"; c.textAlign = "center"; c.fillText("DIRECTOR", W / 2, 66); }} />
    {[[-3, 0.4, 2], [-2.2, 0.4, 2], [-3, 0.4, 1.2], [-2.2, 0.4, 1.2]].map((q, i) => <Cyl key={i} p={[q[0], q[1], q[2]]} rt={0.04} h={0.8} color="#6b4a2b" line={1} />)}
    <Person p={[-2.0, 0, -1.6]} h={3.1} look={believer} f={f} pose={{ mood: act ? "grin" : "cunning", arms: act ? "point" : "chest", armK: 1, talk: act ? 1 : 0 }} />
    {/* the scene being filmed */}
    <Sledge p={[-1.6 + d, 0, -7]} block={[2.4, 1.6, 1.5]} ropeL={3.8} />
    {[0, 1, 2, 3].map((i) => <Person key={i} p={[1.3 + i * 1.05 + d, 0, -7 + (i % 2) * 0.6 - 0.3]} h={2.6} look={slave} f={f + i * 4} pose={{ mood: i % 2 ? "terrified" : "tired", lean: 0.32, armR: [0.42, 0.42], armL: [0.32, 0.42], armRK: 1, armLK: 1, walk: d * 6 + i, speed: act ? 0.6 : 0, sweat: 0.9 }} />)}
    <Chain a={[1.5 + d, 1.0, -7]} b={[4.6 + d, 1.0, -7]} />
    <Person p={[-3.6 + d, 0, -5.8]} h={2.9} look={villain} f={f} pose={{ mood: "angry", holdR: { kind: "rope", angle: act ? -1.4 + crack * 0.6 : -0.3 }, arms: "up", armK: act ? 0.7 : 0 }} />
    {[-5, 21].map((x, i) => <group key={i} position={[x, 0, -2]}><Cyl p={[0, 2.5, 0]} rt={0.08} h={5} color="#333" line={1} /><Box p={[0, 5.2, 0]} s={[0.9, 0.7, 0.7]} color="#222" line={2} /><Glow p={[0, 5.2, 0.4]} r={1.6} color="rgba(255,240,200,1)" o={0.6} /></group>)}
  </>);
};

/* ===== S7 33.59–41.78 Herodotus: "100,000 men forced to work in shifts. But he wrote 2,000 years after." ===== */
const K7: Key[] = [ck(33.59, -0.3, -0.2, 10.5, 0.3, 2.6, 46, 0.5), ck(38.4, -0.4, -0.2, 9, 0.05, 2.4, 46, 0.5), ck(41.8, -0.3, -0.2, 10, -0.3, 2.6, 46, 0.5)];
const S7 = ({ t, f }: Ctx) => (<>
  <Lights warm="#ffcf90" sun={[-6, 9, 6]} at={[0, 0, 0]} spread={10} fill={0.7} power={0.6} sky="#5a6a9a" ground="#5a3a22" /><Cam t={t} keys={K7} />
  <color attach="background" args={["#1a1420"]} />
  <Box p={[0, -0.05, -2]} s={[20, 0.1, 16]} color="#8a6a4a" line={1} />
  <MudBox p={[0, 4, -6]} s={[20, 8, 0.4]} color="#d8c8a8" />
  {[-4.5, 4.5].map((x) => <Column key={x} p={[x, 0, -5]} h={7} color="#efe8d8" />)}
  {/* window with night sky */}
  <Box p={[2.2, 4.2, -5.7]} s={[2.4, 2.6, 0.1]} color="#0e1636" line={3} /><Glow p={[2.6, 4.8, -5.6]} r={0.6} color="rgba(220,230,255,1)" o={0.7} />
  {/* desk with scrolls */}
  <Box p={[0, 1.1, -1]} s={[3.6, 0.15, 1.6]} color="#7a4e28" line={2} />{[-1.5, 1.5].map((x) => <Box key={x} p={[x, 0.55, -1]} s={[0.2, 1.1, 1.4]} color="#6a4220" line={2} />)}
  <PapyrusSheet p={[0.3, 1.19, -0.9]} s={[1.6, 1.0]} k={seg(t, 34, 38)} />
  {[-1.2, -0.9, 1.3].map((x, i) => <Cyl key={i} p={[x, 1.3, -1.3 + i * 0.2]} rt={0.12} h={0.9} rot={[0, 0, Math.PI / 2]} color="#e9d6a0" line={2} />)}
  {/* shelf of scrolls */}
  <Box p={[-5.6, 2.5, -5.5]} s={[3, 5, 0.8]} color="#5a3818" line={2} />{Array.from({ length: 12 }, (_, i) => <Cyl key={i} p={[-6.7 + (i % 4) * 0.7, 1.0 + Math.floor(i / 4) * 1.4, -5.1]} rt={0.18} h={0.6} rot={[Math.PI / 2, 0, 0]} color="#e9d6a0" line={1} />)}
  <Brazier p={[3.6, 0, -2.5]} t={t} h={1.8} />
  <Person p={[-0.8, 0, 0.2]} h={3.2} look={herodotus} f={f} pose={{ ...moodAt(t, [[33.59, "cunning"], [36.2, "proud"], [38.5, "doubt"], [40, "gulp"]]), holdR: { kind: "chalk" }, armR: [0.32, 0.4 + 0.02 * Math.sin(t * 9)], armRK: t < 38.4 ? 1 : 0, talk: t > 35 && t < 38 ? 0.6 : 0, lookX: t > 38.5 ? 1 : 0.4, sweat: t > 39 ? 0.5 : 0 }} />
</>);

/* ===== S8 41.78–47.82 "And today, some people are convinced humans could not have done it. It must have been aliens." ===== */
const K8: Key[] = [ck(41.78, 0, 0, 7.5, -0.35, 2.2), ck(45.5, 0.8, -1, 11, -0.2, 1.4, 52), { t: 47.85, pos: [-1.5, 1.2, 12], look: [2.5, 9, -14], fov: 54 }];
const S8 = ({ t, f }: Ctx) => {
  const lift = seg(t, 43.5, 47.6, (x) => x);
  return (<>
    <Env t={t} sun={[30, 40, 30]} warm="#9fb4ff" top="#070b22" bottom="#2a2a5a" fog={["#1a1a3a", 80, 500]} power={0.45} fill={0.6} clouds={0} spread={30} />
    <Stars p={[0, 140, -500]} s={[1200, 500]} t={t} n={200} /><Moon p={[-80, 110, -400]} r={12} />
    <Cam t={t} keys={K8} /><SandGround /><Pyramid p={[8, 0, -40]} base={60} h={40} n={24} built={0.85} />
    <DesertRocks n={120} area={[-40, 40, -30, 20]} seed={13} />
    <UFO p={[2.5, 20 + Math.sin(t) * 0.4, -14]} t={t} beam={1} s={1.3} />
    <Block p={[2.5, lerp(0.7, 14, lift), -14]} rot={[t * 0.4, t * 0.6, 0]} s={[2, 1.2, 1.2]} />
    <Glow p={[2.5, 0.2, -14]} r={5} color="rgba(150,255,150,1)" o={0.5} />
    <Person p={[0, 0, 0]} h={3.2} look={believer} f={f} pose={{ ...moodAt(t, [[41.78, "cunning"], [44, "grin"], [46.05, "laugh"]]), arms: "point", armK: seg(t, 42.3, 42.8), lookY: 0.8, talk: t > 42 ? 0.8 : 0, lean: -0.1 }} />
    <Box p={[-1.6, 0.6, 0.6]} s={[0.7, 1.2, 0.5]} color="#c9ccd6" line={2} />{/* tinfoil-ish cooler */}
  </>);
};

/* ===== S9 47.82–55.71 "Then, in 1990, everything changed. ...a horse walking near Giza stumbled over a small wall of mud brick." ===== */
const S9 = ({ t, f }: Ctx) => {
  const trip = 53.2, x = t < trip ? lerp(-26, -2.2, (t - 47.82) / (trip - 47.82)) : -2.2 + 0.6 * seg(t, trip, trip + 0.5), phase = (x + 26) * 1.6;
  const pitch = seg(t, trip, trip + 0.25) * 0.35 * (1 - seg(t, trip + 0.8, trip + 1.6)), puff = seg(t, trip, trip + 1.2, (u) => u);
  const hx = (tt: number) => lerp(-26, -2.2, clamp((tt - 47.82) / (trip - 47.82)));
  const K: Key[] = [ck(47.82, hx(47.82) + 1, 0, 15, -0.3, 2.8, 46, 1.2), ck(50.5, hx(50.5) + 1, 0, 14, -0.15, 2.6, 46, 1.2), ck(53.2, -1.6, 0, 12, 0.1, 2.4, 46, 1.0), { t: 55.71, pos: [2.2, 2.2, 6.2], look: [0.6, 0.4, 0], fov: 42 }];
  return (<>
    <Env t={t} sun={[60, 14, -20]} warm="#ffb070" top="#4a5aa0" bottom="#ffc090" fog={["#f0b890", 120, 800]} power={1.0} spread={30} />
    <Cam t={t} keys={K} /><Plateau t={t} z={-130} rocks={[-50, 40, -40, 20]} avoid={(a, b) => Math.abs(b) < 3 && a > -30 && a < 6} />
    <WalkHorse p={[x, 0, 0]} phase={phase} pitch={pitch} />
    <Person p={[x - 0.1, 2.2 + Math.abs(Math.sin(phase)) * 0.06, 0.05]} h={2.8} look={arch1} f={f} shadow={false} pose={{ ...moodAt(t, [[47.82, "smile"], [trip, "shock"], [trip + 1.4, "worry"]]), arms: t > trip ? "up" : "hold", armK: 1, lean: pitch * 1.4, squash: t > trip && t < trip + 0.3 ? -0.08 : 0 }} />
    {/* mud-brick wall corner sticking out of the sand */}
    <MudBox p={[0.6, 0.15, 0]} s={[1.4, 0.5, 0.5]} color="#a8784a" /><MudBox p={[1.1, 0.1, -0.9]} s={[0.5, 0.4, 1.6]} color="#a8784a" />
    {puff > 0 && puff < 1 ? [0, 1, 2, 3, 4, 5].map((i) => <Ball key={i} p={[0.2 + Math.cos(i) * puff * 1.6, 0.3 + puff * 0.9, Math.sin(i) * puff * 1.2]} r={0.25 + puff * 0.5} color="#e8cfa0" ink={0} s={[1, 1, 1]} />) : null}
  </>);
};

/* ===== S10 55.71–58.55 "Archaeologists came, and they started to dig." ===== */
const S10 = ({ t, f }: Ctx) => {
  const dig = (k: number) => Math.max(0, Math.sin((t - 55.7) * 5 + k));
  const K: Key[] = [ck(55.71, 0, -0.2, 10.5, -0.45, 4.2), ck(58.6, 0, -0.2, 8.6, -0.2, 3.0)];
  return (<>
    <Env t={t} sun={[-40, 30, 30]} spread={18} /><Cam t={t} keys={K} /><Plateau t={t} z={-120} rocks={[-40, 40, -40, 20]} avoid={(a, b) => Math.abs(a) < 7 && Math.abs(b) < 6} />
    <Box p={[0, -0.25, -1]} s={[6, 0.5, 4]} color="#b88a58" line={1} />
    <MudBox p={[-1, 0.15, -1]} s={[3.6, 0.6, 0.5]} color="#a8784a" /><MudBox p={[0.8, 0.15, -2.4]} s={[0.5, 0.6, 2.6]} color="#a8784a" />
    {[[-3.8, 1.6], [3.6, -3.2], [4.2, 1.2]].map(([x, z], i) => <Ball key={i} p={[x, 0, z]} r={1.2} color="#e2c28a" s={[1.4, 0.55, 1.2]} ink={0.02} />)}
    <Tent p={[-7, 0, -6]} rotY={0.6} /><Tent p={[7, 0, -8]} rotY={-0.4} color="#d8c8a0" />
    {/* survey grid strings */}
    {[-2.5, 0, 2.5].map((x) => <Box key={x} p={[x, 0.3, -1]} s={[0.04, 0.04, 4.4]} color="#f2f2f2" line={0} />)}
    <Person p={[-1.2, 0, 0.8]} h={3.0} look={arch1} f={f} pose={{ mood: "strain", lean: 0.3 * dig(0), arms: "up", armK: 1 - dig(0), holdR: { kind: "spear", angle: 2.6 - dig(0) * 0.6 } }} />
    <Person p={[0.6, 0, 0.9]} h={2.9} look={worker(4, "#d8c8a0")} f={f + 5} pose={{ mood: "smile", holdR: { kind: "bucket" }, walk: t * 4, speed: 0.4, flip: true }} />
    <Person p={[1.9, 0, -1.0]} h={3.1} look={arch2} f={f + 8} pose={{ mood: "proud", item: { kind: "book", color: "#3a6fd8" }, arms: "hold", lookX: -0.6 }} />
    <Person p={[-2.4, 0, -1.6]} h={2.9} look={worker(1, "#d8c8a0")} f={f + 2} pose={{ mood: "tired", lean: 0.25 * dig(1.5), holdR: { kind: "spear", angle: 2.5 - dig(1.5) * 0.6 } }} />
  </>);
};

/* ===== S11 58.55–65.73 "Beneath the sand, they found a cemetery. Hundreds of tombs. tiny pyramids, small domes of brick." ===== */
const S11 = ({ t, f }: Ctx) => {
  const K: Key[] = [{ t: 58.55, pos: [0, 40, 30], look: [0, 0, -10], fov: 50 }, { t: 61.8, pos: [10, 12, 20], look: [0, 1, -6], fov: 50 }, ck(65.8, 0, 8, 9, 0.15, 3.0)];
  return (<>
    <Env t={t} spread={45} at={[0, 0, -10]} /><Cam t={t} keys={K} /><Plateau t={t} z={-140} avoid={(a, b) => Math.abs(a) < 20 && b > -32 && b < 6} />
    <Cemetery p={[0, 0, 2]} rows={7} cols={9} gap={4.0} reveal={seg(t, 58.8, 62, (u) => u)} />
    <Person p={[-2, 0, 8]} h={3.0} look={arch2} f={f} pose={{ ...moodAt(t, [[58.55, "shock"], [61, "grin"]]), arms: "head", armK: 1 - seg(t, 61, 61.6), lookX: 0 }} />
    <Person p={[2, 0, 8.5]} h={2.9} look={arch1} f={f + 4} pose={{ mood: "laugh", arms: "up", armK: seg(t, 60.6, 61.0) }} />
    <Tent p={[-14, 0, 10]} rotY={0.4} />
  </>);
};

/* ===== S12 65.73–73.16 titles: "Overseer of the side of the pyramid. Director of the workers. Stonemason." ===== */
const S12 = ({ t, f }: Ctx) => {
  const K: Key[] = [{ t: 65.73, pos: [-0.8, 1.8, 8.6], look: [0.2, 1.9, -3], fov: 48 }, { t: 70, pos: [0.4, 1.9, 8.2], look: [0.4, 2.1, -3], fov: 48 }, { t: 73.2, pos: [1.2, 1.9, 8.6], look: [0.4, 2.0, -3], fov: 48 }];
  const tl = (a: number) => pop(t, a, 0.35);
  return (<>
    <Lights warm="#ffcf90" sun={[4, 10, 8]} at={[0, 0, -2]} spread={10} fill={0.55} power={0.5} sky="#6a5a4a" ground="#4a3020" /><Cam t={t} keys={K} />
    <color attach="background" args={["#140c08"]} />
    <Box p={[0, -0.05, -1]} s={[14, 0.1, 12]} color="#b88a58" line={1} />
    <HieroWall p={[0, 3.5, -3.2]} s={[12, 7]} a="#d9b98a" /><HieroWall p={[-4.5, 3.5, 0]} s={[8, 7]} rot={[0, Math.PI / 2, 0]} a="#cfae7e" /><HieroWall p={[4.5, 3.5, 0]} s={[8, 7]} rot={[0, -Math.PI / 2, 0]} a="#cfae7e" />
    {/* false door */}<Box p={[-2.2, 2.2, -3.1]} s={[2.0, 4.4, 0.2]} color="#c49a66" line={2} /><Box p={[-2.2, 1.7, -2.98]} s={[0.8, 3.0, 0.05]} color="#2a1a10" line={1} />
    {tl(68.62) > 0 ? <Sign p={[1.6, 4.3, -3.05]} s={[2.9 * tl(68.62), 1.0]} text={"OVERSEER OF THE\nSIDE OF THE PYRAMID"} bg="#f6ecd0" fg="#7a1a10" size={34} /> : null}
    {tl(70.6) > 0 ? <Sign p={[1.6, 3.2, -3.05]} s={[2.9 * tl(70.6), 1.0]} text={"DIRECTOR OF\nTHE WORKERS"} bg="#f6ecd0" fg="#7a1a10" size={38} /> : null}
    {tl(72.1) > 0 ? <Sign p={[1.6, 2.2, -3.05]} s={[2.9 * tl(72.1), 0.8]} text="STONEMASON" bg="#f6ecd0" fg="#7a1a10" size={44} /> : null}
    <Person p={[-0.9, 0, -1.2]} h={3.1} look={arch2} f={f} pose={{ ...moodAt(t, [[65.73, "worry"], [68.7, "shock"], [70.7, "grin"]]), holdR: { kind: "lantern" }, arms: "point", armK: 0.8, lookY: 0.6, flip: false }} />
    <Glow p={[-0.2, 2.4, -0.9]} r={1.4} color="rgba(255,200,120,1)" o={0.6} /><pointLight position={[-0.2, 2.4, -0.6]} intensity={6} distance={9} decay={1.2} color="#ffc070" />
    {[-3.6, 3.6].map((x, i) => <BeerJar key={i} p={[x, 0, -2.4]} s={0.9} />)}
    <Dust t={t} n={20} area={[8, 6, 6]} color="rgba(255,220,170,.9)" />
  </>);
};

/* ===== S13 73.16–76.92 "Inside were jars of bread and beer, food for the afterlife." ===== */
const S13 = ({ t, f }: Ctx) => {
  const K: Key[] = [{ t: 73.16, pos: [0, 1.6, 3.2], look: [0, 0.8, -1], fov: 42 }, { t: 76.95, pos: [1.2, 1.2, 2.4], look: [0, 0.7, -1], fov: 38 }];
  return (<>
    <Lights warm="#ffc080" sun={[3, 8, 6]} at={[0, 0, -1]} spread={6} fill={0.5} power={0.55} sky="#6a5a4a" ground="#4a3020" /><Cam t={t} keys={K} />
    <color attach="background" args={["#120a06"]} />
    <Box p={[0, -0.05, -1]} s={[8, 0.1, 6]} color="#a87a4e" line={1} /><HieroWall p={[0, 2, -2.2]} s={[8, 4]} a="#cfae7e" />
    {[-1.6, -0.7, 0.3, 1.3].map((x, i) => <BeerJar key={i} p={[x, 0, -1.4 + (i % 2) * 0.3]} s={0.8 + (i % 2) * 0.15} color={i % 2 ? "#b8783e" : "#c98a52"} />)}
    {[[-0.3, 0.12, -0.4], [0.3, 0.12, -0.3], [0.0, 0.3, -0.35], [0.9, 0.12, -0.2]].map((q, i) => <BreadLoaf key={i} p={q as V3} />)}
    {[[-2.2, -1.6], [2.2, -1.5]].map(([x, z], i) => <BreadMold key={i} p={[x, 0, z]} />)}
    <Person p={[-1.9, 0, -0.6]} h={2.8} look={arch1} f={f} pose={{ ...moodAt(t, [[73.16, "worry"], [74.4, "smile"]]), holdR: { kind: "lantern" }, arms: "point", armK: 0.7, lean: 0.25, lookX: 0.6 }} />
    <Glow p={[-1.9, 1.7, 0.8]} r={1.4} color="rgba(255,200,120,1)" o={0.6} /><pointLight position={[-1.9, 1.7, 0.8]} intensity={5} distance={7} decay={1.2} color="#ffc070" />
    <Dust t={t} n={18} area={[5, 3, 3]} color="rgba(255,220,170,.9)" />
  </>);
};

/* ===== S14 76.92–84.74 "These were the tombs of the pyramid builders ...buried in the shadow of their king's pyramid. Slaves would never..." ===== */
const S14 = ({ t, f }: Ctx) => {
  const u = seg(t, 77, 84.7, (x) => x), sun: V3 = [lerp(-50, 10, u), lerp(30, 14, u), lerp(10, -60, u)];
  const K: Key[] = [ck(76.92, -3, 9, 7.5, -0.3, 2.0), { t: 79.3, pos: [-1, 1.6, 20], look: [0, 18, -60], fov: 54 }, { t: 81.6, pos: [-1.5, 1.6, 19], look: [-1, 12, -60], fov: 54 }, ck(84.8, -3, 9, 8.5, 0.25, 1.6)];
  return (<>
    <Env t={t} sun={sun} spread={60} at={[0, 0, -20]} warm="#ffd8a0" /><Cam t={t} keys={K} />
    <SandGround /><Pyramid p={[0, 0, -60]} base={70} h={46} n={30} /><Pyramid p={[-70, 0, -110]} base={64} h={44} n={28} />
    <Cemetery p={[0, 0, 6]} rows={5} cols={9} gap={4.0} />
    <DesertRocks n={120} area={[-60, 60, -30, 30]} seed={14} avoid={(a, b) => Math.abs(a) < 20 && b > -16 && b < 8} />
    <Person p={[-3, 0, 9]} h={3.0} look={arch2} f={f} pose={{ ...moodAt(t, [[76.92, "proud"], [82.2, "angry"]]), arms: t > 82.2 ? "chest" : "point", armK: 1, lookY: t < 82 ? 0.6 : 0, talk: t > 82.3 ? 0.6 : 0 }} />
  </>);
};

/* ===== S15 84.74–95.39 lost city: barracks, bakeries with bread molds, breweries, fish stores ===== */
const S15 = ({ t, f }: Ctx) => {
  const K: Key[] = [{ t: 84.74, pos: [0, 60, 50], look: [0, 0, -6], fov: 50 }, { t: 88.2, pos: [16, 22, 26], look: [0, 2, -6], fov: 50 }, ck(91.6, -2.4, 3.4, 9, 0.3, 3.2), ck(95.4, -2.6, 3.4, 8, -0.2, 2.6)];
  const W1 = wp(t, [[85, -14, 6], [95.4, 10, 6]]), W2 = wp(t, [[85, 12, 9], [95.4, -6, 9]]);
  return (<>
    <Env t={t} spread={40} at={[0, 0, -6]} /><Cam t={t} keys={K} /><Plateau t={t} z={-170} s={2.4} avoid={(a, b) => Math.abs(a) < 26 && b > -30 && b < 14} />
    {[-14, -2, 10].map((z, i) => <Barracks key={i} p={[-12, 0, z - 14]} L={20} rotY={0} />)}{[-14, -2].map((z, i) => <Barracks key={"b" + i} p={[14, 0, z - 14]} L={16} />)}
    <MudBox p={[0, 1.2, -32]} s={[56, 2.4, 0.8]} color="#b8875a" />{/* wall */}
    {[[-3, 2], [3, 1], [-1, -2]].map(([x, z], i) => <Oven key={i} p={[x, 0, z]} t={t + i} rotY={i * 0.6} />)}
    {Array.from({ length: 10 }, (_, i) => <BreadMold key={i} p={[5 + (i % 5) * 0.6, 0, 2.5 + Math.floor(i / 5) * 0.6]} s={0.9} />)}
    {[-6.5, -5.4, -4.3].map((x, i) => <BeerJar key={i} p={[x, 0, 3]} s={1.2} />)}
    {/* fish drying rack */}<Box p={[9, 1.6, -3]} s={[3, 0.1, 0.1]} color="#6b4a2b" line={1} />{[7.6, 10.4].map((x) => <Cyl key={x} p={[x, 0.8, -3]} rt={0.06} h={1.6} color="#6b4a2b" line={1} />)}
    {Array.from({ length: 6 }, (_, i) => <Ball key={i} p={[7.9 + i * 0.45, 1.25, -3]} r={0.32} color="#b8c0c8" s={[0.35, 1, 0.2]} ink={0.02} />)}
    <Person p={[-1.8, 0, 3.4]} h={3.0} look={baker} f={f} pose={{ mood: "smile", arms: "box", armK: 1, item: { kind: "box", color: "#d9a05a", w: 0.3, h: 0.12 }, lean: 0.1 * Math.sin(t * 4) }} />
    <Person p={[-4.8, 0, 4.3]} h={3.0} look={worker(5)} f={f + 4} pose={{ mood: "grin", holdR: { kind: "spear", angle: 0.6 + 0.3 * Math.sin(t * 3) }, lean: 0.15 }} />
    <Person p={[W1.x, 0, W1.z]} h={3.0} look={worker(0)} f={f + 7} pose={{ mood: "smile", ...gait(W1), holdR: { kind: "bucket" } }} />
    <Person p={[W2.x, 0, W2.z]} h={2.9} look={worker(3)} f={f + 2} pose={{ mood: "laugh", ...gait(W2), talk: 0.6 }} />
    <TinyCrowd pts={crowdPts(40, [-26, 26, -30, -4], 21, H, undefined, (a) => Math.abs(a) < 2)} t={t} />
  </>);
};

/* ===== S16 95.39–104.25 bones: cattle, goats, sheep; a dozen cattle and dozens of goats every day ===== */
const S16 = ({ t, f }: Ctx) => {
  const K: Key[] = [{ t: 95.39, pos: [0, 1.4, 4], look: [0, 0.4, 0], fov: 44 }, { t: 97.3, pos: [-6, 4, 12], look: [0, 1.4, -3], fov: 50 }, { t: 101.5, pos: [-3, 4, 13], look: [-1, 1.0, -4], fov: 50 }, ck(104.3, 2.6, 1.6, 8, 0.3, 2.6)];
  const C = wp(t, [[97, -10, -1], [104.3, -2, -1]]);
  return (<>
    <Env t={t} spread={24} at={[0, 0, -3]} /><Cam t={t} keys={K} /><Plateau t={t} z={-160} avoid={(a, b) => Math.abs(a) < 16 && Math.abs(b + 3) < 10} />
    {/* bone pile */}{Array.from({ length: 22 }, (_, i) => <Cyl key={i} p={[Math.sin(i * 2.3) * 0.9, 0.08 + (i % 4) * 0.06, Math.cos(i * 1.7) * 0.6]} rt={0.05} h={0.6} rot={[Math.PI / 2, i, 0.4 * i]} color="#f2ead8" line={1} />)}
    {/* pen */}{[-10, -6, -2, 2, 6, 10].map((x) => <Cyl key={x} p={[x, 0.6, -8]} rt={0.08} h={1.2} color="#7a5232" line={1} />)}<Box p={[0, 1.05, -8]} s={[20, 0.1, 0.1]} color="#7a5232" line={1} />
    {[[-7, -10], [-3, -11], [2, -10.5], [6, -11]].map(([x, z], i) => <Cow key={i} p={[x, 0, z]} rotY={i * 0.8} t={t + i} color={i % 2 ? "#a8683a" : "#6a4a32"} />)}
    {Array.from({ length: 7 }, (_, i) => <Goat key={i} p={[-8 + i * 2.6, 0, -4.5 - (i % 2)]} rotY={i * 1.3} t={t + i} color={i % 3 ? "#e8dcc0" : "#4a3a2a"} />)}
    <Cow p={[C.x, 0, C.z]} rotY={0} t={t} color="#8a5a32" />
    <Person p={[C.x + 2.4, 0, C.z + 0.4]} h={3.0} look={worker(2)} f={f} pose={{ mood: "proud", ...gait(C), holdL: { kind: "rope", angle: -2.2 } }} />
    <Person p={[3.5, 0, 1.6]} h={3.0} look={sci2} f={f + 3} pose={{ ...moodAt(t, [[95.39, "doubt"], [98.7, "shock"], [100.5, "grin"]]), item: { kind: "book", color: "#c0392b" }, arms: "hold", flip: true }} />
  </>);
};

/* ===== S17 104.25–108.05 "These workers ate meat, something ordinary Egyptians rarely enjoyed." ===== */
const S17 = ({ t, f }: Ctx) => {
  const K: Key[] = [ck(104.25, 0, 0.2, 9, -0.35, 2.8), ck(108.1, 0, 0.2, 8, 0.3, 2.4)];
  return (<>
    <Env t={t} sun={[40, 14, -10]} warm="#ffb070" top="#5a6ab0" bottom="#ffc890" spread={14} /><Cam t={t} keys={K} />
    <SandGround /><Pyramid p={[-10, 0, -60]} base={60} h={40} n={24} built={0.8} /><Barracks p={[0, 0, -9]} L={18} />
    <DesertRocks n={60} area={[-30, 30, -20, 10]} seed={15} avoid={(a, b) => Math.abs(a) < 6 && b > -10 && b < 4} />
    <Box p={[0, 0.03, 0]} s={[5, 0.06, 2.8]} color="#c8a868" line={1} />{/* mat */}
    {[[-0.6, -0.2], [0.6, 0.2], [0, 0.4]].map(([x, z], i) => <Ball key={i} p={[x, 0.18, z]} r={0.22} color="#8a3a22" s={[1.4, 0.8, 1]} ink={0.02} />)}
    {[[-1.2, 0.5], [1.3, -0.4]].map(([x, z], i) => <BreadLoaf key={i} p={[x, 0.12, z]} />)}<BeerJar p={[0, 0, -0.9]} s={0.7} />
    {[[-1.8, 0.3, false], [1.8, 0.2, true], [-0.6, 1.4, false], [0.8, -1.3, true]].map(([x, z, fl], i) => <Person key={i} p={[x as number, 0, z as number]} h={2.7} look={worker(i)} f={f + i * 5} pose={{ ...moodAt(t, [[104.25, i % 2 ? "grin" : "smile"], [105.6 + i * 0.4, "laugh"]]), flip: fl as boolean, holdR: i % 2 ? { kind: "cup" } : undefined, armR: [0.18, 0.62 + 0.04 * Math.sin(t * 5 + i)], armRK: i % 2 ? 1 : 0, talk: (i + Math.floor(t * 2)) % 3 === 0 ? 0.8 : 0 }} />)}
    <Brazier p={[3.4, 0, -1.6]} t={t} h={1.2} />
  </>);
};

/* ===== S18 108.05–117.08 skeletons: bent spines; surprise: healed broken bones ===== */
const S18 = ({ t, f }: Ctx) => {
  const K: Key[] = [{ t: 108.05, pos: [0, 5.6, 4.6], look: [0, 0.9, -0.3], fov: 44 }, ck(113.6, 0, -0.3, 8.6, -0.15, 3.2), { t: 117.1, pos: [-0.7, 3.0, 2.8], look: [-0.2, 1.0, 0.4], fov: 38 }];
  return (<>
    <Lights warm="#f2f6ff" sun={[-4, 10, 6]} at={[0, 0, 0]} spread={8} fill={1.1} power={0.8} sky="#dfe8ff" ground="#8a8a9a" /><Cam t={t} keys={K} />
    <color attach="background" args={["#dfe6ee"]} />
    <Box p={[0, -0.05, 0]} s={[16, 0.1, 12]} color="#c8ccd6" line={1} /><Box p={[0, 4, -4.5]} s={[16, 8, 0.2]} color="#eef1f6" line={1} />
    <Box p={[0, 0.9, 0]} s={[2.2, 0.12, 4.6]} color="#f4f8ff" line={2} />{[-0.9, 0.9].map((x) => [-2, 2].map((z) => <Cyl key={x + "," + z} p={[x, 0.45, z]} rt={0.05} h={0.9} color="#8a8f9a" line={1} />))}
    <Glow p={[0, 0.98, 0]} r={2.2} color="rgba(180,220,255,1)" o={0.4} />
    <Skeleton p={[0, 0.98, 0]} rotY={Math.PI} bend={1} heal={seg(t, 114.9, 115.4)} />
    {/* light box with x-ray */}<CanvasPlane p={[2.6, 3.2, -4.35]} s={[2.6, 2.0]} px={[260, 200]} draw={(c, W, Hh) => { c.fillStyle = "#0c1a2a"; c.fillRect(0, 0, W, Hh); c.strokeStyle = "#cfe8ff"; c.lineWidth = 10; c.beginPath(); c.moveTo(60, 30); c.lineTo(110, 100); c.lineTo(100, 180); c.stroke(); c.strokeStyle = "#ffd24a"; c.lineWidth = 5; c.beginPath(); c.arc(108, 112, 18, 0, 7); c.stroke(); }} />
    <Monitorish />
    <Person p={[-1.9, 0, 0.6]} h={3.1} look={sci} f={f} pose={{ ...moodAt(t, [[108.05, "doubt"], [110.3, "worry"], [113.6, "shock"], [115.2, "grin"]]), arms: "point", armK: seg(t, 110.2, 110.6), lean: 0.15, squash: t > 113.6 && t < 113.9 ? 0.06 : 0 }} />
    <Person p={[1.9, 0, -1.2]} h={3.0} look={sci2} f={f + 5} pose={{ ...moodAt(t, [[108.05, "deadpan"], [113.7, "shock"], [115.5, "smile"]]), flip: true, arms: t > 113.7 ? "head" : "chest", armK: 1 }} />
  </>);
};
const Monitorish = () => <><Box p={[-3.6, 1.0, -3.4]} s={[2.4, 0.1, 1.2]} color="#e6e9ef" line={2} /><Box p={[-3.6, 1.7, -3.6]} s={[1.4, 0.9, 0.08]} color="#1a2230" line={2} /><Box p={[-3.6, 1.7, -3.55]} s={[1.25, 0.75, 0.02]} color="#4ac0ff" line={0} /></>;

/* ===== S19 117.08–121.51 "set in splints and cared for. There were doctors looking after the workers." ===== */
const S19 = ({ t, f }: Ctx) => {
  const K: Key[] = [ck(117.08, -0.3, 0, 8.5, 0.3, 2.6), ck(121.55, -0.3, 0, 7.5, -0.2, 2.2)];
  return (<>
    <Env t={t} sun={[-30, 30, 30]} spread={12} /><Cam t={t} keys={K} />
    <SandGround /><MudHouse p={[-5, 0, -6]} w={6} rotY={0.2} /><MudHouse p={[5, 0, -7]} seed={2} /><Pyramid p={[0, 0, -70]} base={60} h={40} n={24} built={0.7} />
    <DesertRocks n={50} area={[-24, 24, -20, 10]} seed={16} avoid={(a, b) => Math.abs(a) < 5 && Math.abs(b) < 4} />
    {/* awning */}{[-2.2, 2.2].map((x) => <Cyl key={x} p={[x, 1.5, -1.6]} rt={0.08} h={3} color="#6b4a2b" line={1} />)}<Box p={[0, 3.05, -0.6]} s={[5, 0.08, 2.6]} color="#e8dcc0" line={2} />
    <Box p={[-0.4, 0.4, 0]} s={[1.8, 0.8, 1.0]} color="#a87a4e" line={2} />
    <Person p={[-0.6, 0.8, 0]} h={2.7} look={worker(4)} f={f} pose={{ ...moodAt(t, [[117.08, "strain"], [119.6, "smile"]]), lean: -0.1, arms: "chest", armK: 1 }} />
    {/* splinted leg: two slats + linen wraps on the front leg */}
    <Box p={[0.35, 0.5, 0.3]} s={[0.12, 0.9, 0.08]} color="#c49a66" line={1} />{[0.3, 0.55, 0.8].map((y) => <Cyl key={y} p={[0.35, y, 0.3]} rt={0.12} h={0.08} color="#f2ead8" line={1} />)}
    <Person p={[1.5, 0, 0.6]} h={3.0} look={doctor} f={f + 3} pose={{ mood: "proud", flip: true, armR: [0.4, 0.3 + 0.04 * Math.sin(t * 6)], armRK: 1, lean: 0.25, talk: t > 119.5 ? 0.6 : 0 }} />
    <Person p={[-1.9, 0, -0.9]} h={2.9} look={{ ...doctor, collar: "#e8b830", skin: "#b87a4e" }} f={f + 7} pose={{ mood: "smile", holdR: { kind: "cup" }, armR: [0.3, 0.55], armRK: 1 }} />
    {[[-3.4, -1.4], [3.2, -1.2]].map(([x, z], i) => <Jar key={i} p={[x, 0, z]} />)}
  </>);
};

/* ===== S20 121.51–128.64 "How many? Not a hundred thousand. ...around twenty to thirty thousand." ===== */
const S20 = ({ t }: Ctx) => {
  const K: Key[] = [{ t: 121.51, pos: [60, 70, 90], look: [0, 10, -40], fov: 50 }, { t: 128.7, pos: [20, 30, 60], look: [0, 14, -40], fov: 50 }];
  const pts = React.useMemo(() => crowdPts(420, [-70, 70, -20, 40], 31, H, undefined, (x, z) => Math.abs(x) < 40 && z < -8), []);
  const n = Math.round(lerp(pts.length, pts.length * 0.3, seg(t, 123.7, 125.0)));
  return (<>
    <Env t={t} spread={80} at={[0, 0, -20]} /><Cam t={t} keys={K} />
    <SandGround /><Pyramid p={[0, 0, -40]} base={70} h={46} n={30} built={0.6} /><Ramp p={[0, 0, -5]} L={30} hTop={18} w={8} rotY={Math.PI} />
    <Pyramid p={[-80, 0, -110]} base={60} h={40} n={24} />
    <TinyCrowd pts={pts.slice(0, n)} t={t} s={1.3} /><DesertRocks n={100} area={[-110, 110, -60, 60]} seed={17} s={1.6} />
    {[[-40, 30], [42, 28], [-50, -10], [52, -16]].map(([x, z], i) => <Sledge key={i} p={[x, 0, z]} rotY={i} />)}
  </>);
};

/* ===== S21 128.64–133.21 "a permanent core of skilled stonemasons, carvers, and carpenters." ===== */
const S21 = ({ t, f }: Ctx) => {
  const K: Key[] = [ck(128.64, -1.2, 0.2, 12, -0.15, 2.6), ck(133.25, 1.2, 0.2, 11, 0.15, 2.4)];
  const hit = (k: number) => (t * 2.2 + k) % 1;
  return (<>
    <Env t={t} spread={16} /><Cam t={t} keys={K} /><SandGround /><Pyramid p={[0, 0, -60]} base={60} h={40} n={24} built={0.75} />
    <DesertRocks n={60} area={[-30, 30, -24, 10]} seed={18} avoid={(a, b) => Math.abs(a) < 9 && Math.abs(b) < 4} />
    {/* mason */}<Block p={[-3.8, 0.6, 0]} s={[1.6, 1.2, 1.2]} /><Chips p={[-3.2, 1.0, 0.4]} t={t} t0={Math.floor(t * 2.2) / 2.2} />
    <Person p={[-5.6, 0, 0.4]} h={3.0} look={worker(0)} f={f} pose={{ mood: "strain", holdR: { kind: "chalk" }, armR: [0.35, lerp(0.75, 0.5, hit(0) < 0.3 ? hit(0) / 0.3 : 1)], armRK: 1, armL: [0.3, 0.5], armLK: 1 }} />
    {/* carver: statue */}<Box p={[0, 0.3, -0.6]} s={[1.0, 0.6, 1.0]} color="#c9a876" line={2} /><Cyl p={[0, 1.6, -0.6]} rt={0.35} rb={0.45} h={2.0} color="#d9c49a" line={2} /><Ball p={[0, 2.9, -0.6]} r={0.38} color="#d9c49a" />
    <Person p={[-1.2, 0, 0.4]} h={2.9} look={worker(3)} f={f + 4} pose={{ mood: "proud", holdR: { kind: "chalk" }, armR: [0.3, 0.7 + 0.03 * Math.sin(t * 7)], armRK: 1 }} />
    {/* carpenter: plank on trestles + saw stroke */}<Box p={[4, 0.9, 0]} s={[2.8, 0.12, 0.6]} color="#c08a52" line={2} />{[3, 5].map((x) => <Box key={x} p={[x, 0.42, 0]} s={[0.12, 0.84, 0.5]} color="#7a4e28" line={1} />)}
    <Person p={[5.8, 0, 0.6]} h={3.0} look={worker(5)} f={f + 8} pose={{ mood: "smile", flip: true, holdR: { kind: "dagger" }, armR: [0.42 + 0.08 * Math.sin(t * 9), 0.36], armRK: 1 }} />
    {[[-8, -3], [8, -4], [-2, -5]].map(([x, z], i) => <Block key={i} p={[x, 0.5, z]} rot={[0, i, 0]} />)}
  </>);
};

/* ===== S22 133.21–140.08 farmers come in rotation when the Nile flood covered their fields ===== */
const S22 = ({ t, f }: Ctx) => {
  const gx = (tt: number) => lerp(-14.6, 3.4, (tt - 133.21) / 6.87);
  const K: Key[] = [{ t: 133.21, pos: [-30, 22, 30], look: [-12, 0, -6], fov: 50 }, ck(136.5, gx(136.5), 0.5, 11, -0.35, 3.2, 48, 0.9), ck(140.1, gx(140.1), 0.5, 11, 0.3, 3.0, 48, 0.9)];
  const dike = (x: number) => (Math.abs(x) < 400 ? 0.9 : 0);
  return (<>
    <Env t={t} spread={30} /><Cam t={t} keys={K} />
    <SandGround H={(x, z) => (z > -8 && z < 6 ? 0.9 : x > 30 ? gizaH(x, z) + (x - 30) * 0.1 : -1.5) + 0 * dike(x)} />
    <FloodWater y={lerp(-1.6, -0.1, seg(t, 133.2, 136))} t={t} area={[-200, 40, -260, 60]} />
    {/* village on a mound */}<Ball p={[-24, -2, -24]} r={10} color="#b8875a" s={[1.4, 0.35, 1]} ink={0} />
    {[[-28, -22], [-22, -26], [-18, -20]].map(([x, z], i) => <MudHouse key={i} p={[x, 1.1, z]} seed={i} rotY={i} />)}
    {[-34, -30, -14, -40, 4, 10].map((x, i) => <Palm key={i} p={[x, i < 4 ? 0.9 : 0.9, i < 4 ? -18 - i * 4 : -4]} h={7} seed={i} />)}
    <NileBoat p={[-14, -0.1, -40]} rotY={0.3} t={t} load={0} />
    <Pyramid p={[60, 4, -90]} base={60} h={40} n={24} built={0.75} />
    {[0, 1, 2, 3, 4].map((i) => { const W = wp(t, [[133.2, -12 - i * 1.3, 0.2 + (i % 2) * 0.7], [140.1, 6 - i * 1.3, 0.2 + (i % 2) * 0.7]]); return <Person key={i} p={[W.x, 0.9, W.z]} h={2.9} look={farmerL(i)} f={f + i * 5} pose={{ ...moodAt(t, [[133.2, i % 2 ? "tired" : "deadpan"], [137 + i * 0.3, i % 2 ? "doubt" : "smile"]]), ...gait(W), item: i % 2 ? { kind: "bag", color: "#c9a878" } : undefined, arms: i % 2 ? "hold" : "down" }} />; })}
  </>);
};

/* ===== S23 140.08–149.38 duty to the state (labor tax). hard, not always voluntary. fed, housed, cared for. ===== */
const S23 = ({ t, f }: Ctx) => {
  const K: Key[] = [ck(140.08, 0, -0.3, 11, 0, 2.8, 46, 0.4), ck(144.4, 0.6, 0.3, 9, -0.35, 2.4, 46, 0.4), ck(146.8, 1.4, 0.4, 10, 0.35, 2.6, 46, 0.4), ck(149.4, 0.4, 0, 12, 0, 3.0, 46, 0.4)];
  const give = seg(t, 147, 147.8);
  return (<>
    <Env t={t} spread={14} /><Cam t={t} keys={K} /><SandGround /><Barracks p={[0, 0, -10]} L={22} /><Pyramid p={[14, 0, -70]} base={60} h={40} n={24} built={0.7} />
    <DesertRocks n={60} area={[-30, 30, -24, 12]} seed={19} avoid={(a, b) => Math.abs(a) < 7 && b > -9 && b < 4} />
    <Box p={[-1.0, 0.8, -0.4]} s={[2.0, 0.12, 1.2]} color="#9a6a3a" line={2} />{[-1.8, -0.2].map((x) => <Box key={x} p={[x, 0.4, -0.4]} s={[0.12, 0.8, 1.0]} color="#7a4e28" line={1} />)}
    <PapyrusSheet p={[-1.0, 0.87, -0.4]} s={[1.4, 0.9]} k={1} title="LABOR DUTY" />
    <Person p={[-1.5, 0, -1.4]} h={3.0} look={scribe} f={f} pose={{ ...moodAt(t, [[140.08, "deadpan"], [146.8, "smile"]]), holdR: { kind: "chalk" }, armR: [0.3, 0.42], armRK: 1, talk: t < 144 ? 0.7 : 0 }} />
    <Person p={[0.9, 0, 0.4]} h={3.0} look={farmerL(1)} f={f + 4} pose={{ ...moodAt(t, [[140.08, "frustrated"], [144.4, "tired"], [147.6, "grin"]]), flip: true, hunch: t < 146.8 ? 0.4 : 0, sweat: t > 144 && t < 146.8 ? 0.6 : 0, holdR: give > 0.9 ? { kind: "cup" } : undefined, arms: give > 0.9 ? "hold" : "down", item: give > 0.9 ? { kind: "box", color: "#d9a05a", w: 0.2, h: 0.12 } : undefined }} />
    <Person p={[lerp(4.2, 2.2, seg(t, 146.4, 147.4)), 0, 0.8]} h={2.9} look={baker} f={f + 8} pose={{ mood: "smile", flip: true, ...(t > 146.4 && t < 147.4 ? { walk: t * 7, speed: 0.7 } : {}), arms: give < 0.9 ? "box" : "down", armK: 1, item: give < 0.9 ? { kind: "box", color: "#d9a05a", w: 0.3, h: 0.12 } : undefined }} />
    <Oven p={[6, 0, -3]} t={t} />
  </>);
};

/* ===== S24 149.38–157.39 "They were not slaves. organized teams. crews -> gangs -> smaller teams. every gang had a name." ===== */
const S24 = ({ t }: Ctx) => {
  const K: Key[] = [{ t: 149.38, pos: [0, 46, 14], look: [0, 0, -2], fov: 50 }, { t: 157.4, pos: [0, 30, 26], look: [0, 0, -4], fov: 50 }];
  const g1 = seg(t, 152.0, 153.0), g2 = seg(t, 153.6, 154.6), cols = ["#e8b830", "#2fa37a", "#3a6fd8", "#c0392b", "#9a5ad8"];
  const pts: [number, number, number, string][] = [];
  for (let i = 0; i < 200; i++) { const r = i % 10, c = Math.floor(i / 10), gang = c < 10 ? 0 : 1, team = Math.floor((c % 10) / 2);
    const x = (c - 9.5) * 0.7 + (gang ? 1 : -1) * g1 * 2.6 + (team - 2) * g2 * 1.0, z = (r - 4.5) * 0.8;
    pts.push([x, 0, z, g2 > 0.5 ? cols[team] : gang && g1 > 0.5 ? "#e8b830" : g1 > 0.5 ? "#2fa37a" : "#efe6d0"]); }
  return (<>
    <Env t={t} spread={40} /><Cam t={t} keys={K} /><SandGround /><DesertRocks n={90} area={[-50, 50, -40, 30]} seed={20} avoid={(a, b) => Math.abs(a) < 26 && Math.abs(b) < 8} />
    <TinyCrowd pts={pts} t={t} s={1.0} />
    {g2 > 0.9 ? [-1, 1].map((gs) => [0, 1, 2, 3, 4].map((tm) => { const x = gs * 5 + (gs < 0 ? -4.5 : 4.5) + (tm - 2) * 1.6 * 1 + (gs < 0 ? 0 : 0); return null; })) : null}
    {seg(t, 156.1, 156.6) > 0 ? [-1, 1].map((gs, i) => <group key={i} position={[gs * 7.5, 0, -6]} scale={[1, seg(t, 156.1, 156.6), 1]}><Cyl p={[0, 2, 0]} rt={0.1} h={4} color="#6b4a2b" line={1} /><CanvasPlane p={[1, 3.4, 0]} s={[2, 1.2]} px={[200, 120]} double draw={(c, W, Hh) => { c.fillStyle = gs < 0 ? "#2fa37a" : "#e8b830"; c.fillRect(0, 0, W, Hh); c.fillStyle = "#0b0d1a"; c.font = "900 64px Inter"; c.textAlign = "center"; c.fillText("?", W / 2, 86); }} /></group>) : null}
  </>);
};

/* ===== S25 157.39–167.64 hidden stones, red paint: "Friends of Khufu" ... "the Drunkards of Menkaure" ===== */
const S25 = ({ t, f }: Ctx) => {
  const K: Key[] = [{ t: 157.39, pos: [-2.4, 2.0, 7.4], look: [-1.4, 2.2, -2], fov: 46 }, { t: 163.1, pos: [-1.4, 2.4, 6.4], look: [-1.4, 2.6, -2], fov: 44 }, { t: 165.0, pos: [2.2, 2.6, 6.6], look: [2.4, 3.2, -2], fov: 44 }, { t: 167.7, pos: [2.8, 2.2, 7.6], look: [2.2, 2.4, -2], fov: 46 }];
  const fl = 0.85 + 0.15 * Math.sin(t * 15);
  return (<>
    <Lights warm="#ffb060" sun={[-3, 6, 6]} at={[0, 0, -1]} spread={8} fill={0.35} power={0.35} sky="#4a3a2a" ground="#2a1a10" /><Cam t={t} keys={K} />
    <color attach="background" args={["#0e0806"]} />
    {/* granite + limestone blocks of a hidden chamber */}
    {Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => <Block key={r + "," + c} p={[-4.5 + c * 3 + (r % 2) * 0.6, 0.9 + r * 1.8, -2.6]} s={[2.9, 1.75, 1.0]} color={(r + c) % 2 ? "#c9a876" : "#d9b98a"} />))}
    <Box p={[0, -0.05, 0]} s={[12, 0.1, 8]} color="#8a6a4a" line={1} /><Box p={[0, 7.4, -1]} s={[12, 0.6, 6]} color="#5a4636" line={2} />
    <GangMark p={[-1.6, 3.2, -2.08]} s={[4.6, 2.0]} text="FRIENDS" sub="OF KHUFU" k={seg(t, 159.0, 163.0, (x) => x)} />
    <GangMark p={[2.6, 5.0, -2.08]} s={[4.6, 2.0]} text="DRUNKARDS" sub="OF MENKAURE" k={seg(t, 165.0, 166.2, (x) => x)} />
    <Person p={[-2.6, 0, -0.6]} h={3.0} look={worker(1)} f={f} pose={{ ...moodAt(t, [[157.4, "cunning"], [163.1, "proud"]]), holdR: { kind: "chalk", color: "#b0201a" }, armR: [0.36, lerp(0.75, 0.55, (Math.sin(t * 3) + 1) / 2)], armRK: t < 163.2 ? 1 : 0, lookX: 0.5 }} />
    <Person p={[0.8, 0, 0.8]} h={2.9} look={worker(4)} f={f + 6} pose={{ ...moodAt(t, [[157.4, "smile"], [165.0, "laugh"]]), holdR: { kind: "torch" }, arms: "up", armK: 0.5, lookY: 0.6 }} />
    <Glow p={[0.6, 3.6, 0.9]} r={1.6} color="rgba(255,170,60,1)" o={0.6 * fl} /><pointLight position={[0.6, 3.6, 1]} intensity={9 * fl} distance={11} decay={1.2} color="#ff9a40" />
    {t > 165 ? <Person p={[3.4, 0, 0.4]} h={2.9} look={worker(2)} f={f + 2} pose={{ mood: "laugh", holdR: { kind: "cup" }, armR: [0.22, 0.65], armRK: 1, tilt: 0.08 * Math.sin(t * 4), flip: true }} /> : null}
    <Dust t={t} n={22} area={[9, 6, 4]} color="rgba(255,200,140,.9)" />
  </>);
};

/* ===== S26 167.64–175.35 quarry right next to the pyramid; copper chisels and stone hammers ===== */
const S26 = ({ t, f }: Ctx) => {
  const K: Key[] = [{ t: 167.64, pos: [14, 14, 18], look: [0, -1, 0], fov: 50 }, ck(170.0, -0.4, 0.2, 9.5, 0.4, 10, 46, -3), ck(175.4, -0.4, 0.2, 9, -0.3, 9, 46, -3)];
  const strike = (k: number) => (t * 1.8 + k) % 1;
  return (<>
    <Env t={t} spread={22} at={[0, -2, 0]} /><Cam t={t} keys={K} />
    <SandGround H={(x, z) => (Math.abs(x) < 7 && Math.abs(z) < 5 ? -3 : gizaH(x, z))} res={180} />
    {/* stepped quarry walls with chisel channels */}
    {[[0, -5.2, 14, 0], [0, 5.2, 14, 0], [-7.2, 0, 10.4, Math.PI / 2], [7.2, 0, 10.4, Math.PI / 2]].map(([x, z, L, r], i) => <Box key={i} p={[x, -1.5, z]} s={[L, 3, 0.4]} rot={[0, r, 0]} color="#d9b98a" line={2} />)}
    {Array.from({ length: 6 }, (_, i) => <Block key={i} p={[-4.5 + (i % 3) * 2.2, -2.4, -2.5 + Math.floor(i / 3) * 1.6]} s={[2.0, 1.2, 1.3]} color={i === 4 ? "#e8cfa2" : "#d9b98a"} />)}
    <Pyramid p={[0, 0, -60]} base={70} h={46} n={30} built={0.65} /><Ramp p={[0, 0, -25]} L={22} hTop={16} w={7} rotY={Math.PI} />
    {[0, 1, 2].map((i) => { const s = strike(i * 0.33); const x = -3 + i * 2.6; return <React.Fragment key={i}><Person p={[x, -3, 1.6]} h={2.8} look={worker(i)} f={f + i * 3} pose={{ mood: s < 0.2 ? "strain" : "deadpan", holdR: { kind: "chalk" }, armR: [0.3, lerp(0.85, 0.48, s < 0.18 ? s / 0.18 : 1)], armRK: 1, armL: [0.34, 0.5], armLK: 1, lean: 0.2, flip: i === 2 }} /><Chips p={[x + 0.5, -2.4, 1.2]} t={t} t0={Math.floor(t * 1.8 + i * 0.33) / 1.8 - i * 0.33 / 1.8} /></React.Fragment>; })}
    <DesertRocks n={80} area={[-40, 40, -30, 30]} seed={22} avoid={(a, b) => Math.abs(a) < 9 && Math.abs(b) < 7} />
    <Person p={[9, H(9, 6), 6]} h={3.0} look={overseer} f={f} pose={{ mood: "proud", holdR: { kind: "spear" }, flip: true }} />
  </>);
};

/* ===== S27 175.35–182.89 "To drag the blocks on wooden sledges, ...a man pouring water onto the sand in front of a sledge." ===== */
const S27 = ({ t, f }: Ctx) => {
  const d = (t - 175.35) * 0.55;
  const dd = (tt: number) => (tt - 175.35) * 0.55;
  const K: Key[] = [ck(175.35, 3.5 + dd(175.35), 0, 14, -0.3, 3.4, 48), ck(178.6, 1.8 + dd(178.6), 0.8, 8, 0.25, 2.2), ck(182.9, 4 + dd(182.9), 0.2, 12, 0.35, 2.8, 48)];
  return (<>
    <Env t={t} spread={20} at={[4, 0, 0]} /><Cam t={t} keys={K} /><Plateau t={t} z={-140} avoid={(a, b) => Math.abs(b) < 4 && a > -8 && a < 24} />
    <Sledge p={[-1 + d, 0, 0]} block={[2.8, 1.8, 1.7]} ropes={2} ropeL={9} />
    {[0, 1, 2, 3, 4, 5].map((i) => <Person key={i} p={[3.4 + i * 1.3 + d, 0, (i % 2) * 0.6 - 0.3]} h={2.7} look={worker(i)} f={f + i * 4} pose={{ mood: i % 3 ? "strain" : "tired", lean: 0.3, armR: [0.42, 0.45], armL: [0.32, 0.45], armRK: 1, armLK: 1, walk: d * 6 + i, speed: 0.55, sweat: 0.4 }} />)}
    <Person p={[2.3 + d, 0, 1.3]} h={2.8} look={worker(5, "#d8c8a0")} f={f} pose={{ mood: "proud", holdR: { kind: "bucket", angle: 1.9 }, armR: [0.3, 0.55], armRK: 1, walk: d * 6, speed: 0.4, flip: true }} />
    <Pour from={[1.7 + d, 1.1, 1.3]} to={[1.0 + d, 0.02, 0.6]} t={t} on={seg(t, 176, 176.5)} />
    <Person p={[-3 + d, 0, 1.6]} h={2.9} look={overseer} f={f} pose={{ mood: "proud", arms: "point", armK: 1, walk: d * 6, speed: 0.4, talk: 0.5 }} />
    {/* tomb-painting inset (the ancient evidence) */}
    {seg(t, 178.6, 179) > 0 ? <CanvasPlane p={[0.6 + d, 5.4, -4]} s={[4.2 * seg(t, 178.6, 179), 2.6]} px={[420, 260]} draw={(c, W, Hh) => { c.fillStyle = "#e8d2a0"; c.fillRect(0, 0, W, Hh); c.strokeStyle = "#7a3b22"; c.lineWidth = 8; c.strokeRect(0, 0, W, Hh); c.fillStyle = "#c0392b"; c.fillRect(140, 70, 120, 110); c.fillStyle = "#2a1a10"; for (let i = 0; i < 5; i++) { c.fillRect(300 + i * 22, 110, 8, 70); c.beginPath(); c.arc(304 + i * 22, 100, 10, 0, 7); c.fill(); } c.fillRect(100, 110, 8, 70); c.beginPath(); c.arc(104, 100, 10, 0, 7); c.fill(); c.fillStyle = "#3a8ad8"; for (let i = 0; i < 6; i++) c.fillRect(120 + i * 3, 130 + i * 9, 5, 6); c.fillStyle = "#7a3b22"; c.font = "900 26px Inter"; c.fillText("ANCIENT TOMB PAINTING", 70, 240); }} /> : null}
  </>);
};

/* ===== S28 182.89–190.2 "In 2014, scientists proved it works. ...cuts the pulling force almost in half." ===== */
const S28 = ({ t, f }: Ctx) => {
  const wet = seg(t, 184.6, 185.6), pull = (t * 0.6) % 1, x = lerp(-0.8, 0.8, pull);
  const K: Key[] = [ck(182.89, 0.4, 0.2, 9, 0, 3.2), { t: 185.3, pos: [1.2, 2.4, 4.4], look: [1.0, 1.3, -0.2], fov: 44 }, ck(190.25, 0.4, 0.2, 9, -0.2, 3.0)];
  return (<>
    <Lights warm="#f2f6ff" sun={[-4, 10, 6]} at={[0, 0, 0]} spread={6} fill={1.1} power={0.8} sky="#dfe8ff" ground="#8a8a9a" /><Cam t={t} keys={K} />
    <color attach="background" args={["#e4e9f0"]} />
    <Box p={[0, -0.05, 0]} s={[14, 0.1, 10]} color="#c8ccd6" line={1} /><Box p={[0, 4, -3.5]} s={[14, 8, 0.2]} color="#eef1f6" line={1} />
    <Box p={[0, 0.9, 0]} s={[3.4, 0.1, 1.6]} color="#f4f8ff" line={2} />{[-1.5, 1.5].map((xx) => [-0.6, 0.6].map((z) => <Cyl key={xx + "," + z} p={[xx, 0.45, z]} rt={0.05} h={0.9} color="#8a8f9a" line={1} />))}
    <Box p={[0, 1.0, 0]} s={[2.8, 0.12, 1.0]} color={wet > 0.5 ? "#b88a50" : "#e2c48a"} line={1} />{/* sand tray */}
    <group position={[x, 1.08, 0]} scale={0.25}><Sledge p={[0, 0, 0]} block={[2.2, 1.3, 1.3]} ropes={1} ropeL={4} /></group>
    <ForceGauge p={[1.9, 1.9, -0.2]} v={lerp(0.85, 0.42, wet) + 0.02 * Math.sin(t * 9)} label={wet > 0.5 ? "WET SAND" : "DRY SAND"} s={0.7} />
    <Person p={[-1.9, 0, 0.6]} h={3.1} look={sci2} f={f} pose={{ ...moodAt(t, [[182.89, "doubt"], [185.4, "shock"], [186.6, "grin"]]), holdR: { kind: "cup", color: "#9fd8ff" }, armR: [0.42, lerp(0.5, 0.62, wet)], armRK: t < 186 ? 1 : 0, arms: t > 186 ? "up" : "down", armK: 1 }} />
    {wet > 0 && wet < 1 ? <Pour from={[-1.3, 1.9, 0.4]} to={[-0.6, 1.07, 0.1]} t={t} on={1} /> : null}
    <Person p={[2.8, 0, -0.6]} h={3.0} look={sci} f={f + 5} pose={{ ...moodAt(t, [[182.89, "deadpan"], [185.4, "laugh"]]), flip: true, item: { kind: "book", color: "#3a6fd8" }, arms: "hold" }} />
  </>);
};

/* ===== S29 190.2–197.06 "And in 2013, on the shore of the Red Sea, archaeologists found the oldest inscribed papyrus in the world." ===== */
const S29 = ({ t, f }: Ctx) => {
  const K: Key[] = [{ t: 190.2, pos: [-30, 14, 40], look: [0, 3, -4], fov: 50 }, ck(193.4, 0.2, -0.6, 8.5, -0.2, 2.6), { t: 197.1, pos: [-0.2, 2.2, 3.8], look: [0.2, 0.8, -1.4], fov: 42 }];
  const unroll = seg(t, 194.4, 196.0);
  return (<>
    <Env t={t} sun={[-30, 36, 30]} spread={30} bottom="#e8e0c8" /><Cam t={t} keys={K} />
    <SandGround H={(x, z) => (z > 18 ? -2 : gizaH(x, z) * 0.4 + Math.max(0, -z - 4) * 0.35)} />
    <Ocean t={t} a="#1f7fb0" b="#2a9ad0" y={-0.6} />
    {/* rocky hill with cave galleries */}
    <Ball p={[0, 1, -12]} r={12} color="#b8875a" s={[1.6, 0.7, 0.8]} ink={0.05} />{[-5, 0, 5].map((x) => <Box key={x} p={[x, 1.4, -3.4]} s={[2.2, 2.8, 0.4]} color="#1a100a" line={2} />)}
    <DesertRocks n={120} area={[-40, 40, -30, 16]} seed={23} s={1.4} avoid={(a, b) => Math.abs(a) < 7 && b > -6 && b < 6} />
    <Tent p={[-12, 0, 4]} rotY={0.6} /><Tent p={[10, 0, 6]} rotY={-0.4} color="#d8c8a0" />
    <Box p={[0.2, 0.6, -1.4]} s={[1.6, 0.1, 1.0]} color="#7a5232" line={2} />
    <PapyrusSheet p={[0.2, 0.67, -1.4]} s={[lerp(0.3, 1.4, unroll), 0.8]} k={unroll} />
    <Person p={[-1.6, 0, -0.6]} h={3.0} look={arch2} f={f} pose={{ ...moodAt(t, [[190.2, "doubt"], [194.6, "shock"], [195.8, "grin"]]), lean: 0.25, armR: [0.42, 0.25], armRK: 1, armL: [0.35, 0.25], armLK: 1 }} />
    <Person p={[2.0, 0, -0.4]} h={2.9} look={arch1} f={f + 4} pose={{ ...moodAt(t, [[190.2, "smile"], [195, "laugh"]]), flip: true, holdR: { kind: "lantern" }, arms: t > 195 ? "up" : "down", armK: 1 }} />
  </>);
};

/* ===== S30 197.06–201.45 "It was the diary of an inspector named Merer. He led a team of about forty men." ===== */
const S30 = ({ t, f }: Ctx) => {
  const K: Key[] = [{ t: 197.06, pos: [0, 2.4, 6], look: [0, 2.0, 0], fov: 44 }, { t: 199.6, pos: [0, 5, 14], look: [0, 2.2, -2], fov: 52 }, { t: 201.5, pos: [2, 6, 17], look: [0, 2.2, -3], fov: 54 }];
  return (<>
    <Env t={t} spread={18} /><Cam t={t} keys={K} /><SandGround /><DesertRocks n={70} area={[-30, 30, -20, 12]} seed={24} avoid={(a, b) => Math.abs(a) < 11 && b > -9 && b < 4} />
    <NileBoat p={[0, 0.2, -12]} rotY={0} t={t} load={3} sail={false} /><Palm p={[-12, 0, -6]} h={7} seed={2} /><Palm p={[12, 0, -8]} h={8} seed={5} />
    <Person p={[0, 0, 0]} h={3.3} look={merer} f={f} pose={{ ...moodAt(t, [[197.06, "proud"], [199.6, "grin"]]), item: { kind: "paper", color: "#e9d6a0" }, arms: "hold", talk: 0.4 }} />
    {seg(t, 199.6, 200.2) > 0 ? Array.from({ length: 10 }, (_, i) => { const x = (i - 4.5) * 1.5, z = -3 - (i % 2) * 1.6; return <Person key={i} p={[x, 0, z]} h={2.8 * seg(t, 199.6 + i * 0.04, 200.0 + i * 0.04)} look={worker(i)} f={f + i * 3} pose={{ mood: (["smile", "proud", "grin", "laugh", "deadpan"] as const)[i % 5], arms: i % 3 ? "down" : "up", armK: 1 }} />; }) : null}
    {seg(t, 199.6, 200.2) > 0 ? <TinyCrowd pts={crowdPts(30, [-14, 14, -9, -6], 41, () => 0)} t={t} s={1.6} /> : null}
  </>);
};

/* ===== S31 201.45–211.64 Merer writes: loading white limestone at Tura, sailing the Nile and canals, unloading near Giza ===== */
const S31 = ({ t, f }: Ctx) => {
  const bx = lerp(-60, 40, seg(t, 201.45, 211.64, (x) => x));
  const BX = (tt: number) => lerp(-60, 40, clamp((tt - 201.45) / 10.19));
  const K: Key[] = [{ t: 201.45, pos: [BX(201.45) - 2, 3.4, 9], look: [BX(201.45) - 2.4, 2.2, 0], fov: 46 }, { t: 204.0, pos: [BX(204) + 5, 4, 13], look: [BX(204) - 6, 3.4, -10], fov: 50 }, { t: 207.5, pos: [BX(207.5) - 3, 3.6, 13], look: [BX(207.5) + 6, 3, -6], fov: 50 }, { t: 211.7, pos: [BX(211.7) - 8, 4.4, 14], look: [60, 14, -80], fov: 50 }];
  return (<>
    <Env t={t} spread={30} at={[bx, 0, 0]} /><Cam t={t} keys={K} />
    <SandGround H={(x, z) => (z > -12 && z < 14 ? -1.6 : gizaH(x, z) + 0.4)} />
    <FloodWater y={-0.3} t={t} area={[-160, 160, -12, 14]} color="#3f86b0" />
    {/* Tura cliffs: white limestone with quarry cuts */}
    {[[-62, -24, 18, 14], [-44, -26, 12, 10]].map(([x, z, w, h], i) => <group key={i}><Box p={[x, h / 2, z]} s={[w, h, 10]} color="#f2ece0" line={3} />{Array.from({ length: 3 }, (_, k) => <Box key={k} p={[x - w / 3 + k * w / 3, 2, z + 5.05]} s={[2.4, 2.2, 0.1]} color="#cfc6b4" line={1} />)}</group>)}
    {Array.from({ length: 4 }, (_, i) => <Block key={i} p={[-50 + i * 2, 0.7, -14]} color="#f4efe2" />)}
    {[-30, -12, 6, 22].map((x, i) => <Palm key={i} p={[x, 0.4, -16 - (i % 2) * 3]} h={7} seed={i} />)}{[-20, 10, 30].map((x, i) => <Palm key={"s" + i} p={[x, 0.4, 18 + (i % 2) * 2]} h={6} seed={i + 4} />)}
    <DesertRocks n={110} area={[-120, 120, -60, -18]} seed={25} />
    <Pyramid p={[70, 0.4, -90]} base={60} h={40} n={24} built={0.9} casing={0} />
    <NileBoat p={[bx, -0.1, 0]} rotY={0} t={t} load={3} />
    <Person p={[bx - 3.2, 0.95, 0.2]} h={2.6} look={merer} f={f} shadow={false} pose={{ mood: "proud", holdR: { kind: "chalk" }, item: { kind: "paper", color: "#e9d6a0" }, arms: "hold", lookX: 0.4 }} />
    {[-4.6, 3.6].map((dx, i) => <Person key={i} p={[bx + dx, 0.95, -0.4]} h={2.5} look={worker(i + 2)} f={f + i * 5} shadow={false} pose={{ mood: "strain", holdR: { kind: "spear", angle: 2.4 + 0.2 * Math.sin(t * 2 + i) }, lean: 0.2 }} />)}
  </>);
};

/* ===== S32 211.64–217.46 "That limestone became the outer casing of the Great Pyramid, which once gleamed white under the sun." ===== */
const S32 = ({ t, f }: Ctx) => {
  const K: Key[] = [{ t: 211.64, pos: [0, 2, 70], look: [0, 30, -40], fov: 50 }, { t: 217.5, pos: [-26, 18, 80], look: [0, 30, -40], fov: 50 }];
  return (<>
    <Env t={t} sun={[-60, 50, 40]} spread={70} at={[0, 0, -40]} power={1.35} /><Cam t={t} keys={K} />
    <Plateau t={t} z={-40} s={1.8} casing={seg(t, 212, 214)} rocks={[-80, 80, -10, 60]} />
    <Glow p={[-14, 40, -20]} r={10} color="rgba(255,255,240,1)" o={0.55 * seg(t, 213, 214)} />
    {[[-10, 46], [12, 44]].map(([x, z], i) => <Person key={i} p={[x, H(x, z), z]} h={3.1} look={worker(i + 1)} f={f + i * 4} pose={{ mood: "proud", lookY: 1, arms: i ? "up" : "point", armK: 1 }} />)}
  </>);
};

/* ===== S33 217.46–222.52 "For the first time, we could read the words of one of the people who actually helped build the pyramids." ===== */
const S33 = ({ t, f }: Ctx) => {
  const K: Key[] = [{ t: 217.46, pos: [0, 3.4, 1.4], look: [0, 1.0, -0.4], fov: 40 }, { t: 222.55, pos: [1.6, 2.6, 3.4], look: [0, 1.3, -0.4], fov: 44 }];
  return (<>
    <Lights warm="#ffd8a0" sun={[-4, 8, 6]} at={[0, 0, 0]} spread={6} fill={0.7} power={0.6} sky="#a8a0c0" ground="#5a3a22" /><Cam t={t} keys={K} />
    <color attach="background" args={["#2a1e18"]} />
    <Box p={[0, -0.05, 0]} s={[12, 0.1, 10]} color="#6a4a32" line={1} /><Box p={[0, 0.9, -0.4]} s={[3.2, 0.12, 1.8]} color="#5a3818" line={2} />
    <PapyrusSheet p={[0, 0.97, -0.4]} s={[2.6, 1.5]} k={1} glow={seg(t, 218, 219.5)} />
    <Glow p={[0, 1.2, -0.4]} r={2.2} color="rgba(255,200,90,1)" o={0.5 * seg(t, 218, 219.5)} />
    <Person p={[-1.9, 0, 0.3]} h={3.0} look={arch2} f={f} pose={{ ...moodAt(t, [[217.46, "worry"], [219, "smile"], [220.5, "proud"]]), lean: 0.25, holdR: { kind: "lantern" }, armR: [0.4, 0.45], armRK: 1, lookY: -0.4 }} />
    <Brazier p={[2.6, 0, -1.4]} t={t} h={1.4} />
  </>);
};

/* ===== S34 222.52–230.43 "Not slaves. Not aliens. farmers, stonemasons, bakers, cooks, doctors, and sailors." ===== */
const ROLES: [string, Look, number][] = [["FARMER", farmerL(0), 226.14], ["STONEMASON", worker(1), 226.8], ["BAKER", baker, 227.5], ["COOK", worker(3, "#e8d8b8"), 228.0], ["DOCTOR", doctor, 228.6], ["SAILOR", merer, 229.3]];
const S34 = ({ t, f }: Ctx) => {
  const K: Key[] = [{ t: 222.52, pos: [0, 2.2, 16], look: [0, 6, -40], fov: 50 }, ck(226.2, 0, -0.4, 14, 0, 2.8, 50, 0.9), ck(230.45, 0, -0.4, 13, 0.12, 2.6, 50, 0.9)];
  return (<>
    <Env t={t} sun={[-40, 22, 30]} warm="#ffd090" spread={16} /><Cam t={t} keys={K} />
    <Plateau t={t} z={-110} s={1.8} avoid={(a, b) => Math.abs(a) < 10 && Math.abs(b) < 4} />
    {ROLES.map(([name, look, a], i) => { const k = pop(t, a, 0.3), x = ((i % 3) - 1) * 1.9, z = i < 3 ? 0.6 : -1.6; return k > 0 ? <React.Fragment key={i}>
      <Person p={[x, 0, z]} h={3.0 * (0.6 + 0.4 * k)} look={look} f={f + i * 4} pose={{ mood: (["proud", "grin", "smile", "laugh", "proud", "grin"] as const)[i], arms: i % 2 ? "chest" : "down", armK: 1, holdR: i === 0 ? { kind: "spear" } : i === 1 ? { kind: "chalk" } : i === 5 ? { kind: "rope", angle: -2.6 } : undefined, item: i === 2 ? { kind: "box", color: "#d9a05a", w: 0.26, h: 0.12 } : undefined }} />
      <Sign p={[x, 3.35, z + 0.2]} s={[1.75 * k, 0.48]} text={name} bg="#f6ecd0" fg="#7a1a10" size={30} face /></React.Fragment> : null; })}
  </>);
};

/* ===== S35 230.43–239.2 "Ordinary people who worked hard, ate together, laughed, gave their gangs funny names, and were proudly buried beside their greatest work." ===== */
const S35 = ({ t, f }: Ctx) => {
  const K: Key[] = [ck(230.43, 0, 0, 9, -0.35, 2.8), ck(235, 0, 0, 9.5, 0.25, 2.6), { t: 239.25, pos: [3, 2.4, 15], look: [0, 8, -40], fov: 52 }];
  return (<>
    <Env t={t} sun={[50, 8, -60]} warm="#ff9a50" top="#3a3f8a" bottom="#ffa060" fog={["#f0a070", 100, 700]} power={0.9} spread={24} sunDisc={{ x: 0.75, y: 0.58, r: 0.06, color: "#ffd890" }} />
    <Cam t={t} keys={K} /><SandGround /><Pyramid p={[0, 0, -70]} base={70} h={46} n={30} /><Cemetery p={[-24, 0, -20]} rows={3} cols={6} gap={4} />
    <Barracks p={[16, 0, -12]} L={18} rotY={-0.3} /><DesertRocks n={90} area={[-40, 40, -30, 14]} seed={27} avoid={(a, b) => Math.abs(a) < 7 && Math.abs(b) < 5} />
    <Brazier p={[0, 0, 0]} t={t} h={0.6} />
    {[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2 + 0.3, x = Math.cos(a) * 2.0, z = Math.sin(a) * 1.5; return <Person key={i} p={[x, 0, z]} h={2.8} look={i === 5 ? baker : worker(i)} f={f + i * 6} pose={{ ...moodAt(t, [[230.43, i % 2 ? "smile" : "tired"], [232 + i * 0.3, "laugh"], [236 + i * 0.2, "proud"]]), flip: x > 0, holdR: i % 2 ? { kind: "cup" } : undefined, armR: [0.2, 0.62 + 0.04 * Math.sin(t * 5 + i)], armRK: i % 2 ? 1 : 0, talk: (i + Math.floor(t * 1.5)) % 3 === 0 ? 0.8 : 0 }} />; })}
    <Glow p={[0, 1.0, 0]} r={1.4} color="rgba(255,160,60,1)" o={0.45} />
    <CanvasPlane p={[2.4, 3.0, -3]} s={[1.6, 1.0]} px={[160, 100]} double draw={(c, W, Hh) => { c.fillStyle = "#e8b830"; c.fillRect(0, 0, W, Hh); c.fillStyle = "#b0201a"; c.font = "900 26px Inter"; c.textAlign = "center"; c.fillText("DRUNKARDS", W / 2, 44); c.fillText("OF MENKAURE", W / 2, 78); }} />
    <Cyl p={[1.6, 1.6, -3]} rt={0.06} h={3.2} color="#6b4a2b" line={1} />
  </>);
};

/* ===== S36 239.2–245.07 "Four and a half thousand years later, the pyramid is still standing. And now, we know their names." ===== */
const S36 = ({ t, f }: Ctx) => {
  const K: Key[] = [{ t: 239.2, pos: [1, 1.2, 41], look: [0, 6, -60], fov: 50 }, { t: 245.1, pos: [3, 1.6, 47], look: [0, 6, -60], fov: 50 }];
  return (<>
    <Env t={t} sun={[60, 10, -60]} warm="#ff9a50" top="#2a2f6a" bottom="#ff9a60" fog={["#e89a70", 120, 800]} power={0.9} spread={60} at={[0, 0, -30]} sunDisc={{ x: 0.8, y: 0.62, r: 0.06, color: "#ffd890" }} />
    <Cam t={t} keys={K} /><Plateau t={t} z={-60} s={1.15} rocks={[-60, 60, -10, 30]} avoid={(a, b) => Math.abs(a) < 4 && b > 28} />
    {/* modern visitors */}
    {[[-1.6, 32, tourist], [0.2, 32.8, believer], [1.9, 32.2, arch2]].map(([x, z, lk], i) => <Person key={i} p={[x as number, H(x as number, z as number), z as number]} h={3.0} look={lk as Look} f={f + i * 4} pose={{ mood: (["grin", "proud", "smile"] as const)[i], lookY: 1, arms: i === 0 ? "point" : "down", armK: 1 }} />)}
  </>);
};

/* ---------------- timeline ---------------- */
export const PYR_CUTS = [0, 2.85, 8.39, 13.91, 20.88, 25.28, 33.59, 41.78, 47.82, 55.71, 58.55, 65.73, 73.16, 76.92, 84.74, 95.39, 104.25, 108.05, 117.08, 121.51, 128.64, 133.21, 140.08, 149.38, 157.39, 167.64, 175.35, 182.89, 190.2, 197.06, 201.45, 211.64, 217.46, 222.52, 230.43, 239.2, 245.07];
const SC = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S29, S30, S31, S32, S33, S34, S35, S36];
const TR: ("ghost" | "zoom" | "flash" | "whip")[] = ["ghost", "whip", "zoom", "ghost", "whip", "zoom", "ghost", "flash", "whip", "zoom", "ghost", "zoom", "whip", "ghost", "zoom", "whip", "ghost", "flash", "whip", "zoom", "ghost", "whip", "zoom", "ghost", "zoom", "whip", "ghost", "flash", "whip", "zoom", "ghost", "flash", "zoom", "whip", "ghost", "ghost"];
const BG = ["#ffb070", "#f4dcb0", "#f4dcb0", "#f4dcb0", "#f4dcb0", "#f4dcb0", "#1a1420", "#2a2a5a", "#ffc090", "#f4dcb0", "#f4dcb0", "#140c08", "#120a06", "#f4dcb0", "#f4dcb0", "#f4dcb0", "#ffc890", "#dfe6ee", "#f4dcb0", "#f4dcb0", "#f4dcb0", "#f4dcb0", "#f4dcb0", "#f4dcb0", "#0e0806", "#f4dcb0", "#f4dcb0", "#e4e9f0", "#e8e0c8", "#f4dcb0", "#f4dcb0", "#f4dcb0", "#2a1e18", "#f4dcb0", "#ffa060", "#ff9a60"];

export const Piramida: React.FC<{ noCaptions?: boolean; only?: number }> = ({ noCaptions, only }) => {
  const f = useCurrentFrame(), t = f / useVideoConfig().fps, C = PYR_CUTS;
  const black = seg(t, 244.2, 245.07);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SC.map((S, i) => (only !== undefined && only !== i) ? null : <Scene key={i} first={i === 0} start={C[i]} end={C[i + 1]} bg={BG[i]} trans={TR[i]}>{(c) => <S {...c} />}</Scene>)}
      <Grade t={t} shaft={false} tint={t < 2.85 || t > 230.4 ? "rgba(255,140,60,.07)" : "rgba(255,220,170,.03)"} />
      {/* ---- overlays (top area; captions own the lower third) ---- */}
      <Ov t={t} a={0.2} b={2.8} top={120}><div style={{ fontSize: 74 }}>WHO BUILT</div><div style={{ fontSize: 96, color: "#ffd24a" }}>THE PYRAMIDS?</div></Ov>
      <Ov t={t} a={3.64} b={8.2} top={130} zoom={false}><div style={{ display: "flex", justifyContent: "space-around", fontSize: 68 }}><div style={{ position: "relative" }}>SLAVES?<Strike t={t} a={5.6} /></div><div style={{ position: "relative", opacity: seg(t, 4.29, 4.5) }}>ALIENS?<Strike t={t} a={5.8} /></div></div></Ov>
      <Ov t={t} a={9.4} b={13.7} top={140}><div style={{ fontSize: 60 }}>PHARAOH KHUFU</div><div style={{ fontSize: 100, color: "#ffd24a" }}>~2560 BC</div></Ov>
      <Ov t={t} a={13.95} b={15.6} top={150}><div style={{ fontSize: 110, color: "#ffd24a" }}>{cnt(t, 13.95, 15.4, 0, 2300000)}</div><div style={{ fontSize: 56 }}>STONE BLOCKS</div></Ov>
      <Ov t={t} a={15.7} b={18.3} top={150}><div style={{ fontSize: 120, color: "#ffd24a" }}>2+ TONS</div><div style={{ fontSize: 56 }}>EACH (ON AVERAGE)</div></Ov>
      <Ov t={t} a={18.5} b={20.8} top={150}><div style={{ fontSize: 130, color: "#ffd24a" }}>{cnt(t, 18.5, 19.6, 0, 146)} m</div><div style={{ fontSize: 56 }}>TALL</div></Ov>
      <Ov t={t} a={21.0} b={25.1} top={150}><div style={{ fontSize: 54 }}>TALLEST BUILDING ON EARTH</div><div style={{ fontSize: 96, color: "#ffd24a" }}>~3,800 YEARS</div></Ov>
      <Ov t={t} a={33.8} b={38.3} top={140}><div style={{ fontSize: 54 }}>HERODOTUS · ~450 BC</div><div style={{ fontSize: 110, color: "#ff6a4a" }}>100,000?</div></Ov>
      <Ov t={t} a={38.5} b={41.6} top={140}><div style={{ fontSize: 50 }}>PYRAMID ▸▸▸▸▸▸ HERODOTUS</div><div style={{ fontSize: 92, color: "#ffd24a" }}>~2,000 YEARS LATER</div></Ov>
      <Ov t={t} a={46.0} b={47.7} top={150}><div style={{ fontSize: 130, color: "#9cff9c" }}>ALIENS?!</div></Ov>
      <Ov t={t} a={48.0} b={51.2} top={150}><div style={{ fontSize: 170, color: "#ffd24a" }}>1990</div><div style={{ fontSize: 52 }}>GIZA, EGYPT</div></Ov>
      <Ov t={t} a={60.66} b={63.5} top={150}><div style={{ fontSize: 66 }}>HUNDREDS</div><div style={{ fontSize: 92, color: "#ffd24a" }}>OF TOMBS</div></Ov>
      <Ov t={t} a={73.3} b={76.7} top={140}><div style={{ fontSize: 72, color: "#ffd24a" }}>BREAD + BEER</div><div style={{ fontSize: 48 }}>FOR THE AFTERLIFE</div></Ov>
      <Ov t={t} a={82.3} b={84.6} top={150}><div style={{ fontSize: 84 }}>SLAVES?</div><div style={{ fontSize: 110, color: "#ff5a4a" }}>NEVER.</div></Ov>
      <Ov t={t} a={88.2} b={91.4} top={130}><div style={{ fontSize: 52 }}>THE LOST CITY OF THE</div><div style={{ fontSize: 76, color: "#ffd24a" }}>PYRAMID BUILDERS</div></Ov>
      <Ov t={t} a={98.8} b={104.0} top={140}><div style={{ fontSize: 96, color: "#ffd24a" }}>~{cnt(t, 98.8, 100, 0, 11)} CATTLE</div><div style={{ fontSize: 64 }}>+ DOZENS OF GOATS</div><div style={{ fontSize: 50 }}>EVERY DAY (EST.)</div></Ov>
      <Ov t={t} a={115.0} b={116.9} top={150}><div style={{ fontSize: 72, color: "#ffd24a" }}>HEALED</div><div style={{ fontSize: 72 }}>FRACTURES</div></Ov>
      <Ov t={t} a={122.0} b={124.6} top={150} zoom={false}><div style={{ position: "relative", fontSize: 130, color: "#ff6a4a" }}>100,000<Strike t={t} a={123.7} /></div></Ov>
      <Ov t={t} a={124.7} b={128.4} top={150}><div style={{ fontSize: 96, color: "#ffd24a" }}>20,000–30,000</div><div style={{ fontSize: 56 }}>WORKERS (EST.)</div></Ov>
      <Ov t={t} a={135.4} b={139.9} top={140}><div style={{ fontSize: 58 }}>NILE FLOOD</div><div style={{ fontSize: 80, color: "#7fd0ff" }}>= WORK SEASON</div></Ov>
      <Ov t={t} a={140.4} b={144.2} top={150}><div style={{ fontSize: 96, color: "#ffd24a" }}>LABOR TAX</div></Ov>
      <Ov t={t} a={146.9} b={149.2} top={130}><div style={{ fontSize: 64 }}>FED · HOUSED</div><div style={{ fontSize: 64, color: "#9cff9c" }}>CARED FOR</div></Ov>
      <Ov t={t} a={149.4} b={151.6} top={150}><div style={{ fontSize: 120, color: "#ff5a4a", transform: "rotate(-6deg)", border: "10px solid #ff5a4a", display: "inline-block", padding: "0 24px", borderRadius: 24 }}>NOT SLAVES</div></Ov>
      <Ov t={t} a={152.1} b={156.0} top={150}><div style={{ fontSize: 64 }}>CREW ▸ GANGS ▸ <span style={{ color: "#ffd24a" }}>TEAMS</span></div></Ov>
      <Ov t={t} a={156.1} b={157.3} top={150}><div style={{ fontSize: 70, color: "#ffd24a" }}>EVERY GANG HAD A NAME</div></Ov>
      <Ov t={t} a={170.0} b={175.1} top={140}><div style={{ fontSize: 60 }}>COPPER CHISELS</div><div style={{ fontSize: 60, color: "#ffd24a" }}>+ STONE HAMMERS</div></Ov>
      <Ov t={t} a={182.9} b={185.0} top={150}><div style={{ fontSize: 160, color: "#ffd24a" }}>2014</div></Ov>
      <Ov t={t} a={185.4} b={190.0} top={140}><div style={{ fontSize: 60 }}>WET SAND</div><div style={{ fontSize: 100, color: "#9cff9c" }}>≈ HALF THE FORCE</div></Ov>
      <Ov t={t} a={190.3} b={193.6} top={150}><div style={{ fontSize: 160, color: "#ffd24a" }}>2013</div><div style={{ fontSize: 52 }}>RED SEA COAST</div></Ov>
      <Ov t={t} a={194.6} b={196.9} top={130}><div style={{ fontSize: 56 }}>OLDEST INSCRIBED</div><div style={{ fontSize: 84, color: "#ffd24a" }}>PAPYRUS</div></Ov>
      <Ov t={t} a={197.2} b={201.3} top={130}><div style={{ fontSize: 64 }}>THE DIARY OF</div><div style={{ fontSize: 120, color: "#ffd24a" }}>MERER</div><div style={{ fontSize: 50, opacity: seg(t, 199.6, 200) }}>+ ~40 MEN</div></Ov>
      <Ov t={t} a={204.0} b={207.0} top={150}><div style={{ fontSize: 76, color: "#ffd24a" }}>TURA QUARRIES</div><div style={{ fontSize: 50 }}>WHITE LIMESTONE</div></Ov>
      <Ov t={t} a={207.5} b={211.4} top={150}><div style={{ fontSize: 70 }}>▸ NILE ▸ CANALS ▸</div><div style={{ fontSize: 80, color: "#ffd24a" }}>GIZA</div></Ov>
      <Ov t={t} a={213.0} b={217.2} top={130}><div style={{ fontSize: 58 }}>ORIGINAL</div><div style={{ fontSize: 84, color: "#fff8e0" }}>WHITE CASING</div></Ov>
      <Ov t={t} a={222.7} b={226.0} top={140} zoom={false}><div style={{ display: "flex", justifyContent: "space-around", fontSize: 68 }}><div style={{ position: "relative" }}>SLAVES<Strike t={t} a={224.0} /></div><div style={{ position: "relative" }}>ALIENS<Strike t={t} a={224.9} /></div></div></Ov>
      <Ov t={t} a={239.4} b={244.9} top={130}><div style={{ fontSize: 56 }}>~4,500 YEARS LATER</div><div style={{ fontSize: 80, color: "#ffd24a", opacity: seg(t, 242.9, 243.3) }}>WE KNOW THEIR NAMES</div></Ov>
      {black > 0 ? <AbsoluteFill style={{ background: "#000", opacity: black }} /> : null}
      {noCaptions ? null : <Captions compact />}
    </AbsoluteFill>
  );
};
void Box; void Cyl; void Ball; void INK; void LightBeam; void HotSpot; void track; void clamp; void MudBox; void Jar; void Column; void HieroWall;
export type _W = Way;

/* ===== YouTube thumbnail 16:9 (composition PiramidaThumb, 1920x1080): myths (chained slaves + UFO) crossed out, shocked tourist, Great Pyramid at sunset ===== */
const BigX: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (<div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: s, height: s, transform: "translate(-50%,-50%)" }}>
  {[45, -45].map((r) => <div key={r} style={{ position: "absolute", left: 0, top: "50%", width: "100%", height: s * 0.16, marginTop: -s * 0.08, background: "#e8302a", border: "7px solid #0b0d1a", borderRadius: s * 0.08, transform: `rotate(${r}deg)`, boxShadow: "0 10px 18px rgba(0,0,0,.45)" }} />)}
</div>);
export const PiramidaThumb: React.FC = () => {
  const f = useCurrentFrame(), t = 6;
  const tt: React.CSSProperties = { fontFamily: "Inter, Arial", fontWeight: 900, lineHeight: 0.95, WebkitTextStroke: "10px #0b0d1a", paintOrder: "stroke fill", textShadow: "0 12px 0 rgba(0,0,0,.45), 0 0 40px rgba(255,140,40,.55)" };
  return (<AbsoluteFill>
    <Scene first start={0} end={1} bg="#f4b080">{() => <>
      <Env t={t} sun={SUNSET} warm="#ffb070" top="#2a3f7a" bottom="#ffb070" fog={["#f4b080", 140, 900]} power={1.15} spread={40} clouds={6} sunDisc={{ x: 0.55, y: 0.5, r: 0.06, color: "#ffd890" }} />
      <Cam t={0} keys={[{ t: 0, pos: [1.5, 2.0, 18], look: [3.5, 5.2, -60], fov: 56 }]} />
      <Plateau t={t} z={-190} s={1.15} rocks={[-60, 60, -60, 0]} />
      <Palm p={[-7.5, 0, 4]} h={6.5} seed={2} /><Tent p={[-12, 0, -8]} rotY={0.6} /><Block p={[-1, 0.5, 2]} rot={[0, 0.4, 0]} />
      <Person p={[-1.9, 0, 10]} h={3.4} look={tourist} f={f} pose={{ mood: "shock", nerv: 0.6, sweat: 0.6, arms: "head", armK: 1, lookX: 0.6, lookY: 0.4, squash: -0.05 }} />
      <group position={[7, 0, -4]}>
        <Sledge p={[-2.6, 0, 0]} block={[2.0, 1.4, 1.3]} ropeL={3.2} />
        {[0, 1, 2].map((i) => <Person key={i} p={[0.6 + i * 1.0, 0, (i % 2) * 0.5 - 0.25]} h={2.6} look={slave} f={f + i * 5} pose={{ mood: "terrified", lean: 0.3, armR: [0.42, 0.42], armL: [0.32, 0.42], armRK: 1, armLK: 1, walk: i, speed: 0.6, sweat: 0.8 }} />)}
        <Chain a={[0.8, 1.0, 0]} b={[2.8, 1.0, 0]} />
        <Person p={[-3.4, 0, 1.2]} h={2.9} look={villain} f={f} pose={{ mood: "angry", holdR: { kind: "rope", angle: -1.2 }, arms: "up", armK: 0.6 }} />
      </group>
      <UFO p={[14, 9.5, -14]} t={t} beam={1} s={1.2} /><Block p={[14, 4, -14]} rot={[0.4, 0.9, 0.1]} />
      <Dust t={t} n={30} area={[30, 8, 20]} color="rgba(255,210,150,.9)" />
    </>}</Scene>
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ ...tt, position: "absolute", left: 60, top: 40, fontSize: 150, color: "#fff" }}>WHO REALLY</div>
      <div style={{ ...tt, position: "absolute", left: 60, top: 195, fontSize: 190, color: "#ffc428" }}>BUILT THIS?</div>
      <BigX x={76} y={58} s={300} /><BigX x={82} y={34} s={220} />
      <div style={{ position: "absolute", right: 50, bottom: 46, padding: "14px 36px", background: "#e8302a", border: "8px solid #0b0d1a", borderRadius: 18, transform: "rotate(-3deg)", ...tt, WebkitTextStroke: "0px", fontSize: 76, color: "#fff", textShadow: "0 6px 0 rgba(0,0,0,.35)" }}>NOT SLAVES. NOT ALIENS.</div>
    </AbsoluteFill>
  </AbsoluteFill>);
};

/* ===== Thumbnail v2 (PiramidaThumb2, 1920x1080): pro layout — low dramatic angle, half-built Great Pyramid backlit by the sun, worker crew hauling a block,
   big shocked face foreground right, 2-line hook top-left + red arrow to the crew ===== */
export const PiramidaThumb2: React.FC = () => {
  const f = useCurrentFrame(), t = 6, SUN: V3 = [34, 20, 12];
  const tt: React.CSSProperties = { fontFamily: "Inter, Arial", fontWeight: 900, lineHeight: 0.9, letterSpacing: -2, WebkitTextStroke: "14px #0b0d1a", paintOrder: "stroke fill", textShadow: "0 14px 0 rgba(0,0,0,.5), 0 0 60px rgba(0,0,0,.45)" };
  return (<AbsoluteFill>
    <Scene first start={0} end={1} bg="#ff9a50">{() => <>
      <Env t={t} sun={SUN} at={[0, 0, 0]} warm="#ffb468" top="#1a2a5e" bottom="#ff9448" fog={["#f0a070", 400, 3000]} power={1.5} spread={26} fill={0.3} clouds={6} sunDisc={{ x: 0.97, y: 0.68, r: 0.07, color: "#fff2c0" }} />
      <directionalLight position={[120, 50, -20]} intensity={3.2} color="#ffa050" />
      <Cam t={0} keys={[{ t: 0, pos: [2, 1.6, 15], look: [-1, 13, -100], fov: 60 }]} />
      <SandGround /><DesertRocks n={120} area={[-60, 60, -50, 12]} seed={6} />
      <group position={[8, 0, -150]} rotation={[0, Math.PI / 4, 0]}>
        {Array.from({ length: 30 }, (_, i) => { const n = 34, w = 96 * (1 - i / n), hh = 64 / n; return <Box key={i} p={[0, hh * (i + 0.5), 0]} s={[w, hh, w]} color={i % 2 ? "#e2b26c" : "#c8964f"} line={3} />; })}
        {[[-6, 4], [5, -5], [-2, -7], [7, 6], [0, 8]].map(([x, z], i) => <Box key={"t" + i} p={[x, 64 * 30 / 34 + 0.9, z]} s={[3.2, 1.8, 2.2]} color="#d9b27a" line={2} />)}
      </group>
      <Pyramid p={[-70, 0, -230]} base={70} h={46} n={24} rotY={Math.PI / 4} />
      
      
      <Tent p={[-30, 0, -40]} rotY={0.5} /><Tent p={[24, 0, -55]} rotY={-0.4} /><Palm p={[20, 0, -30]} h={8} seed={2} /><Palm p={[26, 0, -36]} h={7} seed={5} />
      {/* hauling crew */}
      <group position={[-5.2, 0, 1.5]} rotation={[0, 0.3, 0]}>
        <Sledge p={[0, 0, 0]} block={[2.4, 1.6, 1.6]} ropeL={5.5} />
        {[0, 1, 2, 3, 4].map((i) => <Person key={i} p={[2.4 + i * 1.05, 0, (i % 2) * 0.7 - 0.35]} h={2.6} look={worker(i)} f={f + i * 7} pose={{ mood: i % 2 ? "strain" : "proud", lean: 0.35, armR: [0.42, 0.42], armL: [0.32, 0.42], armRK: 1, armLK: 1, walk: i * 1.3, speed: 0.6, sweat: 0.4 }} />)}
        <Person p={[-0.4, 0, 1.6]} h={2.6} look={worker(5)} f={f} pose={{ mood: "grin", holdR: { kind: "bucket" }, arms: "point", armK: 0.6 }} />
      </group>
      <Block p={[-4.2, 0.3, 11]} s={[1.0, 0.6, 0.7]} rot={[0, -0.3, 0]} />
      {[[15, -14, 0.2], [17.4, -15, -0.3], [16.2, -14.4, 0.1]].map(([x, z, r], i) => <Block key={i} p={[x, i === 2 ? 1.55 : 0.5, z]} s={[2.2, 1.0, 1.3]} rot={[0, r, 0]} />)}
      <Sledge p={[-16, 0, -22]} rotY={0.9} block={[2.2, 1.4, 1.4]} /><Tent p={[-24, 0, -30]} rotY={0.3} />
      <Person p={[3.3, 0, 9.6]} h={3.4} look={tourist} f={f} pose={{ mood: "terrified", nerv: 0.7, sweat: 0.8, arms: "head", armK: 1, lookX: -0.8, lookY: 0.3, squash: -0.06 }} />
      <Dust t={t} n={60} area={[40, 10, 30]} color="rgba(255,215,150,.95)" />
    </>}</Scene>
    <AbsoluteFill style={{ pointerEvents: "none", background: "linear-gradient(rgba(0,0,0,0) 68%, rgba(60,25,10,.38) 100%), radial-gradient(ellipse at 45% 50%, rgba(0,0,0,0) 50%, rgba(10,5,20,.6) 100%)" }}>
      <div style={{ ...tt, position: "absolute", left: 56, top: 30, fontSize: 210, color: "#fff" }}>THEY LIED</div>
      <div style={{ ...tt, position: "absolute", left: 50, top: 220, fontSize: 210, color: "#ffd21f" }}>TO YOU</div>
      <div style={{ position: "absolute", left: 830, top: 250, padding: "6px 30px 10px", background: "#e8302a", border: "9px solid #0b0d1a", borderRadius: 16, transform: "rotate(-6deg)", boxShadow: "0 14px 24px rgba(0,0,0,.45)" }}>
        <div style={{ ...tt, WebkitTextStroke: "0px", fontSize: 92, color: "#fff", textShadow: "0 5px 0 rgba(0,0,0,.35)", position: "relative" }}>SLAVES?
          <div style={{ position: "absolute", left: -10, right: -10, top: "48%", height: 14, background: "#fff", borderRadius: 7, transform: "rotate(-4deg)", boxShadow: "0 3px 0 #0b0d1a" }} /></div></div>
      <div style={{ position: "absolute", left: 40, top: 800, padding: "12px 34px 20px", background: "rgba(11,13,26,.82)", border: "7px solid #ffd21f", borderRadius: 22, boxShadow: "0 14px 30px rgba(0,0,0,.5)" }}>
        <div style={{ ...tt, WebkitTextStroke: "0px", fontSize: 104, color: "#fff", textShadow: "0 6px 0 rgba(0,0,0,.5)" }}>SO WHO BUILT<br /><span style={{ color: "#ffd21f" }}>THE PYRAMIDS?</span></div></div>
      <svg width="1920" height="1080" style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M 900 400 Q 880 470 790 500" fill="none" stroke="#0b0d1a" strokeWidth="44" strokeLinecap="round" />
        <path d="M 900 400 Q 880 470 790 500" fill="none" stroke="#ff2a2a" strokeWidth="26" strokeLinecap="round" />
        <polygon points="800,455 720,520 820,555" fill="#ff2a2a" stroke="#0b0d1a" strokeWidth="10" strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>);
};
