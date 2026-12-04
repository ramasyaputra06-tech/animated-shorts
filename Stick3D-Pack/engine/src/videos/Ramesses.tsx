// "The Murder of Ramesses III" — 9:16 720x1280 30fps, 15 scenes, voice-synced (54.02 s). Lighting v2 + open world + compact captions.
import React from "react";
import { AbsoluteFill, useCurrentFrame, Easing, Audio, staticFile } from "remotion";
import { Box, Cyl, Ball, CanvasPlane, Surface, INK } from "../style/toon";
import { Look } from "../style/puppet";
import { Person, Lights, Grade, seg, lerp, clamp, V3 } from "../style/kit";
import { Glow, Shaft, Plant, Rug, Dust, Monitor, Chair, Frame } from "../style/props";
import { Cam, Key, FaceGroup, hand, Curtain, Stars } from "../style/extra";
import { Scene, Ctx, Way, wp, gait, pop, EIO, puppetTo, kf } from "../style/anim";
import { Sky, Rope } from "../style/sea";
import { LightBeam, HotSpot, Glint } from "../style/light";
import { Clouds, Moon } from "../style/world";
import { HieroWall, Column, Brazier, LionBed, GoldThrone, Pylon, Palm, Dunes, Dagger, EyeOfHorus, Mummy, Sarcophagus, CTScanner, Jar, LinenRoll } from "../style/egypt";
import { Captions } from "../Main";

/* ---------------- cast ---------------- */
const ramses: Look = { skin: "#c98a5a", body: "#f2ead8", outfit: "shirt", hair: "none", headdress: "nemes", collar: "#e8b830", shoe: "#c9a24a" };
const ramses4: Look = { skin: "#c48552", body: "#f2ead8", outfit: "shirt", hair: "none", headdress: "pschent", collar: "#e8b830", shoe: "#c9a24a" };
const ramses4bare: Look = { ...ramses4, headdress: undefined, hair: "short", hairColor: "#111" };
const tiye: Look = { skin: "#c98e62", body: "#2fa37a", outfit: "shirt", hair: "bob", hairColor: "#0e0e14", collar: "#e8b830", shoe: "#c9a24a" };
const wifeB: Look = { skin: "#b87a4e", body: "#c0392b", outfit: "shirt", hair: "bob", hairColor: "#111", collar: "#e8b830", shoe: "#c9a24a" };
const pentawer: Look = { skin: "#c48552", body: "#e8dcc0", outfit: "shirt", hair: "short", hairColor: "#111", collar: "#2fa37a", shoe: "#8a6a42" };
const assassin: Look = { skin: "#9a6a45", body: "#2a2230", outfit: "hoodie", hair: "none", headdress: "veil", headColor: "#2a2230", shoe: "#111" };
const guard: Look = { skin: "#a86b45", body: "#c9a876", outfit: "leather", hair: "none", headdress: "khepresh", shoe: "#5a3a22" };
const judge: Look = { skin: "#b87a4e", body: "#f2ead8", outfit: "shirt", hair: "none", headdress: "veil", headColor: "#f2ead8", collar: "#1f5fbf", shoe: "#8a6a42" };
const embalmer: Look = { skin: "#b07445", body: "#f2ead8", outfit: "shirt", hair: "none", collar: "#c0392b", shoe: "#8a6a42" };
const sci: Look = { skin: "#f1d0b0", body: "#f4f6fa", outfit: "blazer", shirt: "#3a6fd8", hair: "grey", glasses: true, shoe: "#222" };
const sci2: Look = { skin: "#c98e62", body: "#f4f6fa", outfit: "blazer", shirt: "#c0392b", hair: "bob", hairColor: "#1a1010", badge: "#2fd46a", shoe: "#222" };
const visitors: Look[] = [{ skin: "#fbe3c8", body: "#3a6fd8", outfit: "hoodie", hair: "short", hairColor: "#3b2415" }, { skin: "#c98e62", body: "#e5833a", outfit: "shirt", hair: "bob", hairColor: "#111" }, { skin: "#f6d6bd", body: "#5a6a7a", outfit: "blazer", shirt: "#fff", hair: "grey", glasses: true }];

/* ---------------- shared harem chamber (night, braziers, moon slits) ---------------- */
const Chamber: React.FC<{ t: number; moon?: V3; wall?: string; curtain?: string; beams?: boolean }> = ({ t, moon = [-8, 12, 10], wall = "#c49a66", curtain = "#7a1f3a", beams = true }) => (<>
  <Lights warm="#9fb4ff" sun={moon} at={[0, 0, -2]} spread={14} fill={0.6} power={0.55} sky="#3a4a7a" ground="#4a3020" />
  <Surface p={[0, 0, -2]} s={[26, 24]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#c9a876" b="#b38f60" unit={1.6} />
  <HieroWall p={[0, 4.5, -7]} s={[26, 9]} a={wall} /><HieroWall p={[-8, 4.5, -2]} s={[20, 9]} rot={[0, Math.PI / 2, 0]} a={wall} /><HieroWall p={[8, 4.5, -2]} s={[20, 9]} rot={[0, -Math.PI / 2, 0]} a={wall} />
  {[-5.2, 5.2].map((x) => [-5.6, -1.2].map((z) => <Column key={x + "," + z} p={[x, 0, z]} h={7.2} />))}
  <Box p={[0, 8.9, -2]} s={[16, 0.4, 12]} color="#8a6a42" />
  {beams ? [-2.5, 1.5].map((x, i) => <React.Fragment key={x}><Box p={[x, 8.6, -6.8]} s={[1.0, 1.6, 0.2]} color="#0d1430" line={2} /><LightBeam from={[x, 8.4, -6.8]} to={[x - 1.2, 0, -1.5]} w={0.9} d={0.6} color="#a8c4ff" o={0.1} t={t + i} dust={8} /><HotSpot p={[x - 1.2, 0, -1.5]} s={[1.6, 2.4]} o={0.35} color="160,190,255" /></React.Fragment>) : null}
  <Curtain p={[-6.4, 4.2, -6.8]} s={[2.6, 8]} color={curtain} /><Curtain p={[6.4, 4.2, -6.8]} s={[2.6, 8]} color={curtain} />
  <Brazier p={[-3.6, 0, -4.4]} t={t} seed={1} /><Brazier p={[3.8, 0, -4.2]} t={t} seed={2} />
  <Jar p={[-6.6, 0, -2.8]} /><Jar p={[-6.0, 0, -3.3]} head="#7a5a36" /><Plant p={[6.6, 0, -1.2]} s={1.1} pot="#c9a24a" /><Rug p={[0, 0, 0]} s={[6.5, 4]} a="#7a1f3a" b="#e8b830" />
  <Dust t={t} n={12} area={[6, 6, 4]} color="rgba(255,210,150,.9)" />
</>);

/* =================== S1 0 – 3.0  "A blade touches Pharaoh Ramesses III's throat." =================== */
const K1: Key[] = [{ t: 0, pos: [2.0, 2.7, 7.8], look: [0.4, 2.2, -1], fov: 56 }, { t: 1.4, pos: [1.6, 2.2, 5.6], look: [0.5, 1.8, -0.5], fov: 50 }, { t: 3.1, pos: [1.1, 1.9, 3.6], look: [0.7, 1.6, 0], fov: 44 }];
const S1 = ({ t, f }: Ctx) => {
  const k = seg(t, 0.4, 2.44, EIO), dx = lerp(-0.6, 0.72, k), touch = t > 2.44;
  return (<>
    <Cam t={t} keys={K1} fovKick={[2.44]} /><Chamber t={t} />
    <LionBed p={[1.4, 0, -2.6]} />
    <Person p={[-0.55, 0, -0.55]} h={3.5} look={assassin} f={f} pose={{ mood: "angry", armR: [lerp(0.1, 0.37, k), lerp(0.75, 0.42, k)], armRK: 1, lookX: 1 }} />
    <Person p={[0.6, 0, 0]} h={3.4} look={ramses} f={f} pose={{ mood: touch ? "shock" : "smile", lookX: touch ? -1 : 0.3, nerv: touch ? 0.6 : 0, squash: touch && t < 2.7 ? -0.05 : 0 }} />
    <Dagger p={[dx, 1.3, 0.25]} rot={[0, 0, -Math.PI / 2]} s={0.9} /><Glint p={[dx + 1.0, 1.33, 0.3]} r={0.5} o={0.6 + 0.4 * Math.sin(t * 6)} />
  </>);
};

/* =================== S2 3.0 – 6.0  "It happens inside the royal harem at Medinet Habu." =================== */
const K2: Key[] = [{ t: 2.9, pos: [-5, 12, 22], look: [0, 6, -36], fov: 58 }, { t: 6.2, pos: [-1.2, 5.5, 4], look: [0, 6.5, -36], fov: 58 }];
const S2 = ({ t, f }: Ctx) => (<>
  <fog attach="fog" args={["#141a3a", 60, 260]} />
  <Cam t={t} keys={K2} /><Lights warm="#9fb4ff" sun={[-20, 16, 22]} at={[0, 0, -20]} spread={34} fill={1.2} power={0.9} sky="#3a4a8a" ground="#6a5030" />
  <Stars p={[0, 70, -340]} s={[900, 420]} t={t} top="#050a1e" bottom="#2a2a5a" n={420} /><Moon p={[-40, 42, -160]} r={5} /><Clouds t={t} n={5} seed={12} color="#3a4a76" area={[-150, 150, -210, -120]} y={[46, 72]} />
  <Surface p={[0, 0, -30]} s={[200, 160]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#c9a06a" b="#bf965e" unit={6} /><Dunes z={-150} color={["#8a7a6a", "#7a6a5e"]} />
  <Pylon p={[0, 0, -40]} /><Box p={[0, 3, -48]} s={[40, 6, 14]} color="#b9966a" />
  {[-1, 1].map((sd) => [0, 1, 2, 3].map((i) => <React.Fragment key={sd + "," + i}><Column p={[sd * 4.5, 0, -6 - i * 8]} h={4} r={0.35} /><Brazier p={[sd * 3.3, 0, -4 - i * 8]} t={t} seed={i + sd} h={1.6} /></React.Fragment>))}
  {[[-16, -20], [-22, -32], [17, -18], [24, -30], [-12, -8], [13, -6]].map(([x, z], i) => <Palm key={i} p={[x, 0, z]} h={8 + (i % 3)} seed={i + 1} />)}
  {[-8, 8].map((x) => <React.Fragment key={x}><Box p={[x, 9.5, -38]} s={[1.4, 2, 0.3]} color="#ffcf7a" line={2} /><Glow p={[x, 9.5, -37.5]} r={3} color="rgba(255,190,90,1)" o={0.6} /></React.Fragment>)}
  <Person p={[0.8, 0, -10]} h={3.2} look={guard} f={f} pose={{ mood: "deadpan" }} /><Person p={[-0.9, 0, -14]} h={3.2} look={guard} f={f + 7} pose={{ mood: "deadpan", flip: true }} />
</>);

/* =================== S3 6.0 – 8.3  "One cut, straight down to the bone." =================== */
const K3: Key[] = [{ t: 5.9, pos: [-1.2, 1.2, 4.2], look: [0.4, 2.3, -0.2], fov: 50 }, { t: 8.4, pos: [-0.6, 1.4, 3.2], look: [0.5, 2.1, 0], fov: 44 }];
const S3 = ({ t, f }: Ctx) => {
  const slash = seg(t, 6.3, 6.5), bone = seg(t, 7.5, 7.8);
  return (<>
    <Cam t={t} keys={K3} impacts={[[6.35, 0.05]]} fovKick={[6.35]} /><Chamber t={t} curtain="#5a1430" />
    <Person p={[-0.6, 0, -0.6]} h={3.5} look={assassin} f={f} pose={{ mood: "angry", armR: [lerp(0.15, 0.5, slash), lerp(0.62, 0.5, slash)], armRK: 1, lookX: 1, tilt: 0.05 * slash }} />
    <Person p={[0.6, 0, 0]} h={3.4} look={ramses} f={f} pose={{ mood: "shock", nerv: 0.9, sweat: 0.7, arms: t > 6.5 ? "head" : undefined, armK: seg(t, 6.5, 6.7), squash: t > 6.35 && t < 6.6 ? -0.08 : 0 }} />
    {slash > 0.01 && t < 7.3 ? <CanvasPlane p={[0.65, 1.95, 0.3]} s={[2.2, 0.5]} px={[220, 50]} additive draw={(c, W, H) => { c.clearRect(0, 0, W, H); const a = 1 - seg(t, 6.6, 7.3); const g = c.createLinearGradient(0, 0, W * slash, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, `rgba(255,250,230,${a})`); c.strokeStyle = g; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(10, H * 0.7); c.quadraticCurveTo(W / 2, H * 0.2, W * slash - 6, H * 0.45); c.stroke(); }} /> : null}
    {bone > 0.01 ? <CanvasPlane p={[1.55, 2.75, 0.6]} s={[1.1 * bone, 1.1 * bone]} px={[150, 150]} face draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#0e1a2a"; c.strokeStyle = "#9fe0ff"; c.lineWidth = 6; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 4, 0, 7); c.fill(); c.stroke();
      c.fillStyle = "#cfefff"; for (let i = 0; i < 4; i++) { c.fillRect(W * 0.38, H * 0.14 + i * 30, W * 0.24, 20); } c.strokeStyle = "#ff3b3b"; c.lineWidth = 7; c.beginPath(); c.moveTo(W * 0.12, H * 0.5); c.lineTo(W * 0.5, H * 0.52); c.stroke(); }} /> : null}
  </>);
};

/* =================== S4 8.3 – 11.6  "At the same moment, another blade takes off his big toe." =================== */
const K4: Key[] = [{ t: 8.2, pos: [2.6, 1.0, 3.4], look: [0.2, 0.3, -0.2], fov: 50 }, { t: 11.7, pos: [1.8, 0.8, 2.4], look: [0.2, 0.25, -0.1], fov: 46 }];
const S4 = ({ t, f }: Ctx) => {
  const sw = seg(t, 9.6, 10.2, Easing.in(Easing.cubic)), off = t > 10.2, dt = Math.max(0, t - 10.2), g = 14;
  const toe: V3 = off ? [0.62 + dt * 2.2, Math.max(0.12, 0.18 + 3.2 * Math.min(dt, 0.5) - 0.5 * g * Math.min(dt, 0.5) ** 2), 0.55 + dt * 0.9] : [0.62, 0.18, 0.55];
  return (<>
    <Cam t={t} keys={K4} impacts={[[10.2, 0.04]]} /><Chamber t={t} beams={false} />
    {/* stylised foot on the floor: sandal + toes */}
    <Box p={[0, 0.06, 0]} s={[0.9, 0.08, 1.6]} color="#8a6a42" line={3} /><Box p={[0, 0.25, -0.1]} s={[0.8, 0.32, 1.4]} color="#c98a5a" line={3} /><Box p={[0, 0.3, -0.25]} s={[0.92, 0.06, 0.12]} color="#c9a24a" line={2} />
    {[-0.3, -0.12, 0.05, 0.2].map((x, i) => <Ball key={i} p={[x, 0.16, 0.66]} r={0.09} color="#c98a5a" ink={0.025} />)}
    <Ball p={toe} r={0.13} color="#c98a5a" ink={0.03} />
    <Dagger p={[lerp(1.8, 0.75, sw), lerp(1.8, 0.35, sw), 0.55]} rot={[0, 0, lerp(-0.6, 0.6, sw) + Math.PI]} s={0.7} />
    {t > 10.2 && t < 10.5 ? <Glow p={[0.6, 0.25, 0.6]} r={1.2} color="rgba(255,255,230,1)" o={1 - (t - 10.2) / 0.3} /> : null}
    <Person p={[1.9, 0, -1.6]} h={3.4} look={assassin} f={f} pose={{ mood: "angry", armR: [-0.1, lerp(0.75, 0.2, sw)], armRK: 1, front: "R", lookX: -1, flip: true }} />
  </>);
};

/* =================== S5 11.6 – 14.5  "The mastermind is Tiye, one of the king's wives." =================== */
const K5: Key[] = [{ t: 11.5, pos: [0, 2.6, 9.5], look: [0, 2.4, -3], fov: 56 }, { t: 14.6, pos: [0.4, 2.7, 5.2], look: [0.2, 2.5, -2.2], fov: 46 }];
const S5 = ({ t, f }: Ctx) => {
  const open = seg(t, 11.7, 12.6, EIO), name = pop(t, 12.7, 0.3);
  return (<>
    <Cam t={t} keys={K5} /><Chamber t={t} wall="#a9805a" curtain="#2fa37a" beams={false} />
    <Person p={[0, 0, -2.4]} h={3.3} look={tiye} f={f} pose={{ mood: "smile", front: "both", armR: [0.06, 0.5], armL: [-0.06, 0.5], armRK: 1, armLK: 1, lookX: Math.sin(t * 1.5) * 0.6 }} />
    <Curtain p={[-1.4 - open * 1.8, 4.2, -1.2]} s={[2.8, 8.4]} color="#5a1430" /><Curtain p={[1.4 + open * 1.8, 4.2, -1.2]} s={[2.8, 8.4]} color="#5a1430" />
    <Brazier p={[-1.6, 0, -1.6]} t={t} seed={4} h={1.4} /><Brazier p={[1.6, 0, -1.6]} t={t} seed={5} h={1.4} />
    {[-3.2, 3.2].map((x, i) => <Person key={x} p={[x, 0, -4.2]} h={3.1} look={i ? wifeB : { ...tiye, body: "#e5833a" }} f={f + 11 * i} pose={{ mood: "deadpan", lookX: -Math.sign(x) }} />)}
    {name > 0.01 ? <CanvasPlane p={[0, 5.6, -2.3]} s={[2.6 * name, 1.0 * name]} px={[260, 100]} face draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#e8b830"; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(6, 6, W - 12, H - 12, 40); c.fill(); c.stroke(); c.fillStyle = "#5a2e18"; c.font = "900 54px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TIYE", W / 2, H / 2 + 3); }} /> : null}
  </>);
};

/* =================== S6 14.5 – 17.5  "She wants her son, Prince Pentawer, on the throne." =================== */
const K6: Key[] = [{ t: 14.4, pos: [-3.0, 2.6, 7.0], look: [-0.6, 2.2, -2], fov: 54 }, { t: 16.9, pos: [0.4, 2.8, 7.4], look: [1.6, 2.6, -3.2], fov: 54 }, { t: 17.6, pos: [0.8, 2.9, 7.0], look: [2.0, 2.8, -3.4], fov: 52 }];
const S6 = ({ t, f }: Ctx) => {
  const bub = pop(t, 16.0, 0.35);
  return (<>
    <Cam t={t} keys={K6} /><Chamber t={t} wall="#c9a06a" curtain="#1f3f9a" />
    <GoldThrone p={[2.4, 0, -3.6]} /><Glow p={[2.4, 2.6, -3.2]} r={3} color="rgba(255,220,120,1)" o={0.3 + 0.1 * Math.sin(t * 3)} />
    <Person p={[-1.8, 0, -1.0]} h={3.3} look={tiye} f={f} pose={{ mood: "smile", front: "R", armR: [0.3, 0.52], armRK: seg(t, 14.7, 15.0), lookX: 1 }} />
    <Person p={[-0.4, 0, -1.0]} h={2.9} look={pentawer} f={f} pose={{ mood: t > 16 ? "grin" : "smile", lookX: 1, lookY: 0.3 }} />
    {bub > 0.01 ? <CanvasPlane p={[1.2, 5.4, -1]} s={[2.8 * bub, 2.4 * bub]} px={[336, 288]} face draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.ellipse(W / 2, H * 0.42, W * 0.45, H * 0.38, 0, 0, 7); c.fill(); c.stroke(); for (const [x, y, r] of [[60, 250, 14], [34, 274, 8]] as number[][]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); }
      c.fillStyle = "#e8b830"; c.fillRect(W / 2 - 60, 150, 120, 50); c.fillRect(W / 2 - 50, 90, 100, 70); c.strokeRect(W / 2 - 60, 150, 120, 50); puppetTo(c, { ...pentawer, headdress: "pschent", hair: "none" }, { t: f, mood: "grin" }, W / 2 - 55, 20, 110, 165); }} /> : null}
  </>);
};

/* =================== S7 17.5 – 19.7  "The king dies, but the coup fails." =================== */
const K7: Key[] = [{ t: 17.4, pos: [0, 3.0, 8.4], look: [0, 1.4, -2], fov: 56 }, { t: 19.8, pos: [0, 3.4, 9.2], look: [0, 1.8, -2.4], fov: 58 }];
const S7 = ({ t, f }: Ctx) => {
  const fall = seg(t, 17.65, 18.15, Easing.in(Easing.quad)), gA = wp(t, [[18.5, -7, -1.2], [19.15, -1.5, -1.2]]), gB = wp(t, [[18.5, 7, -1.0], [19.15, 1.5, -1.0]]), cross = seg(t, 19.1, 19.3);
  return (<>
    <Cam t={t} keys={K7} impacts={[[18.15, 0.03]]} /><Chamber t={t} curtain="#3a1020" />
    {/* the king's crook and flail drop to the floor */}
    <Cyl p={[-0.5 + fall * 0.4, lerp(1.6, 0.06, fall), -0.4]} rt={0.05} h={1.6} color="#1f3f9a" rot={[0, 0, lerp(0.2, Math.PI / 2, fall)]} line={2} />
    <Cyl p={[0.6 - fall * 0.3, lerp(1.7, 0.06, fall), -0.2]} rt={0.05} h={1.3} color="#e8b830" rot={[0, 0, lerp(-0.3, -Math.PI / 2, fall)]} line={2} />
    <Person p={[0, 0, -2.4]} h={2.9} look={pentawer} f={f} pose={{ mood: t < 18.6 ? "grin" : "shock", nerv: t > 18.6 ? 0.8 : 0, sweat: t > 18.8 ? 0.8 : 0, arms: t > 19.15 ? "up" : undefined, armK: 1 }} />
    {[gA, gB].map((g2, i) => <React.Fragment key={i}><Person p={[g2.x, 0, g2.z]} h={3.4} look={guard} f={f + i * 5} pose={{ ...gait(g2), mood: "angry", front: "R", armR: [0.18, 0.5], armRK: 1 }} />
      <Cyl p={[g2.x + (i ? -1 : 1) * cross * 0.6, 1.9, g2.z + 0.2]} rt={0.05} h={4.2} color="#6b4a2b" rot={[0, 0, (i ? 1 : -1) * cross * 0.7]} line={2} /><Ball p={[g2.x + (i ? -1 : 1) * cross * 1.9, 1.9 + 2.0 * Math.cos(cross * 0.7), g2.z + 0.2]} r={0.12} color="#dfe6ef" ink={0.02} /></React.Fragment>)}
  </>);
};

/* =================== S8 19.7 – 24.0  "The crown passes to Ramesses IV, and the plotters are dragged to trial." =================== */
const K8: Key[] = [{ t: 19.6, pos: [-4, 3.2, 6.5], look: [-4, 2.8, -2.6], fov: 52 }, { t: 21.6, pos: [-3.4, 3.2, 7.0], look: [-3.6, 2.8, -2.6], fov: 54 }, { t: 22.6, pos: [1.6, 3.6, 8.5], look: [2.6, 2.2, -2], fov: 58 }, { t: 24.1, pos: [2.4, 3.6, 8.2], look: [3.0, 2.0, -2], fov: 58 }];
const S8 = ({ t, f }: Ctx) => {
  const cr = seg(t, 20.0, 20.75, EIO), crowned = t > 20.75;
  const plot = (i: number) => wp(t, [[22.1 + i * 0.12, 9 + i * 1.4, -0.6 + i * 0.3], [23.4 + i * 0.12, 2.6 + i * 1.3, -0.8 + i * 0.3]]);
  return (<>
    <Cam t={t} keys={K8} /><Lights warm="#ffd9a0" sun={[-10, 14, 8]} at={[0, 0, -2]} spread={16} fill={0.8} power={1.1} />
    <Surface p={[0, 0, -2]} s={[30, 24]} rot={[-Math.PI / 2, 0, 0]} kind="marble" a="#e6d6b4" b="#c9b48a" unit={2} />
    <HieroWall p={[0, 4.5, -7]} s={[30, 9]} a="#e0c08a" /><Box p={[0, 8.9, -2]} s={[30, 0.4, 12]} color="#8a6a42" />
    {[-8, -0.5, 7].map((x) => <Column key={x} p={[x, 0, -5.4]} h={7.2} />)}<LightBeam from={[-6, 9, -6]} to={[-4, 0, -2]} w={2} o={0.12} t={t} /><HotSpot p={[-4, 0, -2.2]} s={[3, 3.5]} o={0.4} />
    <GoldThrone p={[-4, 0, -3.4]} /><Person p={[-4, 0.85, -3.0]} h={3.1} look={crowned ? ramses4 : ramses4bare} f={f} pose={{ mood: crowned ? "smile" : "deadpan", lookY: crowned ? 0 : 0.7 }} />
    {!crowned ? <group position={[-4, lerp(6.4, 3.85, cr), -2.95]}><Cyl p={[0, 0.45, 0]} rt={0.18} rb={0.36} h={0.9} color="#f4f1e6" /><Ball p={[0, 0.95, 0]} r={0.16} color="#f4f1e6" /><Cyl p={[0, 0.2, 0]} rt={0.45} rb={0.5} h={0.4} color="#c0392b" /></group> : null}
    <Person p={[-5.8, 0, -1.8]} h={3.2} look={judge} f={f + 3} pose={{ mood: "smile", arms: !crowned ? "up" : undefined, armK: 1 }} />
    {/* tribunal */}
    <Box p={[4.2, 1.0, -4.4]} s={[5.4, 0.25, 1.4]} color="#8a5a32" /><Box p={[4.2, 0.5, -4.4]} s={[5.0, 1.0, 1.2]} color="#6b4226" />
    {[2.6, 4.2, 5.8].map((x, i) => <Person key={x} p={[x, 0, -5.4]} h={3.2} look={judge} f={f + i * 9} pose={{ mood: "angry", lookX: -0.5 }} />)}
    {[0, 1, 2].map((i) => { const w2 = plot(i), gw = wp(t, [[22.1 + i * 0.12, 10 + i * 1.4, 0.3 + i * 0.3], [23.4 + i * 0.12, 3.6 + i * 1.3, 0.1 + i * 0.3]]);
      return <React.Fragment key={i}><Person p={[w2.x, 0, w2.z]} h={3.0} look={i === 0 ? tiye : i === 1 ? pentawer : assassin} f={f + i * 4} pose={{ ...gait(w2), mood: "worry", nerv: 0.6, sweat: 0.6, front: "both", armR: [0.06, 0.42], armL: [-0.06, 0.42], armRK: 1, armLK: 1, hunch: 0.4, flip: true }} />
        <Person p={[gw.x, 0, gw.z]} h={3.4} look={guard} f={f + i * 6} pose={{ ...gait(gw), mood: "angry", flip: true }} /><Rope a={[w2.x, 1.3, w2.z + 0.1]} b={[gw.x - 0.4, 1.5, gw.z]} r={0.03} color="#8a6a42" /></React.Fragment>; })}
  </>);
};

/* =================== S9 24.0 – 26.3  "Pentawer is left to take his own life." =================== */
const K9: Key[] = [{ t: 23.9, pos: [2.4, 3.0, 6.4], look: [0, 2.0, -2], fov: 52 }, { t: 26.4, pos: [1.2, 2.6, 4.6], look: [0, 1.9, -2], fov: 46 }];
const S9 = ({ t, f }: Ctx) => {
  const dim = 1 - seg(t, 25.5, 26.2);
  return (<>
    <Cam t={t} keys={K9} /><Lights warm="#8fa8e0" sun={[-3, 14, -6]} at={[0, 0, -2]} spread={10} fill={0.35} power={0.9} sky="#1a2240" ground="#20180f" />
    <Surface p={[0, 0, -2]} s={[14, 12]} rot={[-Math.PI / 2, 0, 0]} kind="stone" a="#7a6a56" b="#4a3e30" unit={1.6} />
    <HieroWall p={[0, 4, -5]} s={[14, 8]} a="#6a5a46" ink="#2a1a10" /><HieroWall p={[-5, 4, -1]} s={[10, 8]} rot={[0, Math.PI / 2, 0]} a="#5a4a3a" ink="#2a1a10" /><HieroWall p={[5, 4, -1]} s={[10, 8]} rot={[0, -Math.PI / 2, 0]} a="#5a4a3a" ink="#2a1a10" />
    <Surface p={[0, 7.2, -1]} s={[10, 8]} rot={[Math.PI / 2, 0, 0]} kind="stone" a="#3a3028" b="#2a221a" cast />
    <Box p={[-1.0, 6.4, -4.9]} s={[1.2, 0.9, 0.2]} color="#0d1430" line={2} /><LightBeam from={[-1.1, 6.4, -4.9]} to={[0.2, 0, -1.5]} w={0.9} color="#a8c4ff" o={0.12} t={t} dust={10} /><HotSpot p={[0.2, 0, -1.6]} s={[1.6, 2.2]} o={0.35} color="160,190,255" />
    <Box p={[1.6, 0.9, -1.8]} s={[1.4, 0.12, 0.9]} color="#5a3a22" line={2} /><Box p={[1.6, 0.45, -1.8]} s={[0.2, 0.9, 0.2]} color="#4a2e18" line={2} />
    <Cyl p={[1.4, 1.12, -1.7]} rt={0.16} rb={0.1} h={0.32} color="#c9a24a" line={2} /><Cyl p={[1.85, 1.0, -1.9]} rt={0.05} h={0.12} color="#e6dcc2" line={1} />
    {dim > 0.02 ? <><Glow p={[1.85, 1.2, -1.85]} r={0.9} color="rgba(255,190,90,1)" o={0.8 * dim} /><pointLight position={[1.85, 1.3, -1.6]} intensity={6 * dim} distance={6} decay={1.2} color="#ffb060" /></> : null}
    <Person p={[-0.3, 0, -1.6]} h={2.9} look={pentawer} f={f} pose={{ mood: "worry", lookX: 1, lookY: -0.4, hunch: 0.6, nerv: 0.3, sweat: 0.3 }} />
  </>);
};

/* =================== S10 26.3 – 34.4  "Then the embalmers do something strange. They slip an Eye of Horus amulet into the wound and wrap the king's neck..." =================== */
const K10: Key[] = [{ t: 26.2, pos: [-3.5, 4.2, 8.0], look: [0.4, 1.6, -1.5], fov: 56 }, { t: 28.8, pos: [-1.6, 3.6, 5.6], look: [0.8, 1.4, -1.2], fov: 52 }, { t: 30.6, pos: [1.0, 3.8, 1.6], look: [1.9, 1.2, -1.2], fov: 44 }, { t: 32.6, pos: [0.2, 4.4, 2.4], look: [1.9, 1.2, -1.2], fov: 46 }, { t: 34.5, pos: [-1.0, 4.8, 4.0], look: [1.4, 1.4, -1.4], fov: 50 }];
const S10 = ({ t, f }: Ctx) => {
  const am = kf(t, [[29.0, 1.9, 2.6, 0.2], [30.0, 2.05, 1.9, -0.6], [31.1, 2.1, 1.28, -1.1]]), inW = t > 31.1, wrap = seg(t, 31.8, 34.0, Easing.linear);
  const reach = seg(t, 28.9, 29.2) * (1 - seg(t, 31.2, 31.5));
  return (<>
    <Cam t={t} keys={K10} /><Lights warm="#ffe2b0" sun={[6, 14, -6]} at={[0, 0, -2]} spread={14} fill={0.8} power={1.2} />
    <Surface p={[0, 0, -2]} s={[26, 22]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#d9b98a" b="#c9a876" unit={1.8} />
    <HieroWall p={[0, 4.5, -7]} s={[26, 9]} a="#d9b98a" cast /><Surface p={[0, 8.6, -2.5]} s={[20, 9]} rot={[Math.PI / 2, 0, 0]} kind="plank" a="#6b4a2b" b="#5a3a22" cast />
    {[-5.2, 5.2].map((x) => <Column key={x} p={[x, 0, -5]} h={8} />)}
    {[-1.5, 0.4, 2.3].map((x, i) => <LightBeam key={x} from={[x + 1.6, 8.7, -5.8]} to={[x - 0.3, 0, -0.6]} w={0.45} d={1.8} o={0.16} t={t + i} dust={8} />)}
    <Box p={[1.2, 0.5, -1.2]} s={[5.6, 1.0, 1.6]} color="#bfae8a" /><Box p={[1.2, 1.04, -1.2]} s={[5.8, 0.08, 1.8]} color="#e6dcc2" line={2} />
    <Mummy p={[0.0, 1.1, -1.2]} wrap={wrap} gash={inW ? 0 : 1} face="calm" />
    {Array.from({ length: Math.floor(wrap * 6) }, (_, i) => <Cyl key={i} p={[1.95, 1.62, -1.2]} rt={0.3 + i * 0.035} h={0.12 + i * 0.04} color="#f2ead8" rot={[0, 0, Math.PI / 2]} line={1} />)}
    {t > 28.9 && !inW ? <EyeOfHorus p={am as V3} s={0.6} glow={1} face /> : null}{inW && wrap < 0.3 ? <Glow p={[1.95, 1.6, -0.9]} r={1.1} color="rgba(120,180,255,1)" o={0.8 * (1 - wrap / 0.3)} /> : null}
    <Jar p={[-2.8, 1.04, -1.4]} s={0.8} head="#2a2a2a" /><Jar p={[-3.3, 1.04, -0.9]} s={0.8} head="#c98a5a" /><Jar p={[3.6, 1.04, -1.6]} s={0.8} head="#e8c27a" /><LinenRoll p={[3.2, 1.2, -0.7]} /><LinenRoll p={[3.6, 1.2, -0.6]} />
    <Box p={[-5.5, 0.6, -2.5]} s={[1.6, 1.2, 1.0]} color="#8a6a42" line={3} /><Plant p={[6.2, 0, -3]} s={1.1} pot="#c9a24a" />
    <Person p={[2.4, 0, -3.0]} h={3.3} look={embalmer} f={f} pose={{ mood: t < 28.2 ? "deadpan" : "worry", lookX: t < 28.9 ? -0.6 : -1, front: "R", armR: [lerp(-0.1, -0.1, reach), lerp(0.42, 0.36, reach)], armRK: reach, lookY: -0.5 }} />
    <Person p={[-0.6, 0, -3.0]} h={3.2} look={{ ...embalmer, collar: "#1f5fbf" }} f={f + 6} pose={{ mood: t < 28.2 ? "deadpan" : "worry", lookX: t < 28.6 ? 1 : 0.4, front: "both", armR: [0.18, 0.44], armL: [0.06, 0.44], armRK: wrap > 0 ? 1 : 0, armLK: wrap > 0 ? 1 : 0, lookY: -0.5 }} />
    <Dust t={t} n={14} area={[6, 6, 3]} color="rgba(255,230,180,.9)" />
  </>);
};

/* =================== S11 34.4 – 36.3  "For over 3000 years," =================== */
const K11: Key[] = [{ t: 34.3, pos: [0, 3.2, 7.4], look: [0, 1.4, -2], fov: 54 }, { t: 36.4, pos: [0, 4.6, 6.0], look: [0, 1.2, -2], fov: 52 }];
const S11 = ({ t, f }: Ctx) => {
  const yrs = Math.round(3000 * seg(t, 34.7, 35.9, Easing.out(Easing.quad))), day = (Math.sin(t * 20) + 1) / 2, sweep = (t - 34.4) * 3;
  return (<>
    <Cam t={t} keys={K11} /><Lights warm="#ffd9a0" sun={[Math.sin(sweep) * 6, 12, -4]} at={[0, 0, -2]} spread={10} fill={0.4} power={0.4 + 0.8 * day} />
    <Surface p={[0, 0, -2]} s={[16, 12]} rot={[-Math.PI / 2, 0, 0]} kind="stone" a="#a68a62" b="#7a6446" unit={1.6} />
    <HieroWall p={[0, 4, -5]} s={[16, 8]} a="#c9a06a" /><HieroWall p={[-6, 4, -1]} s={[10, 8]} rot={[0, Math.PI / 2, 0]} a="#b9905a" /><HieroWall p={[6, 4, -1]} s={[10, 8]} rot={[0, -Math.PI / 2, 0]} a="#b9905a" />
    <Sarcophagus p={[0, 0, -1.6]} /><Jar p={[-2.6, 0, -2.2]} /><Jar p={[2.6, 0, -2.4]} head="#2a2a2a" /><Jar p={[2.9, 0, -1.6]} head="#c98a5a" />
    <LightBeam from={[Math.sin(sweep) * 3, 8, -4.6]} to={[Math.sin(sweep) * 1.2, 0, -0.5]} w={0.8} o={0.1 + 0.12 * day} t={t} dust={8} />
    <Ball p={[-1.6, 0.05, -0.2]} r={1} color="#d9b98a" ink={0} s={[1.8, 0.2 + 0.6 * seg(t, 34.4, 36.2), 1.2]} /><Ball p={[1.9, 0.05, 0.4]} r={1} color="#d9b98a" ink={0} s={[1.4, 0.15 + 0.5 * seg(t, 34.4, 36.2), 1.0]} />
    <CanvasPlane p={[0, 4.6, -4.9]} s={[4.6, 1.2]} px={[460, 120]} draw={(c, W, H) => { c.fillStyle = "#2a1a10"; c.fillRect(0, 0, W, H); c.strokeStyle = "#e8b830"; c.lineWidth = 6; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = "#e8b830"; c.font = "900 76px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(`${yrs.toLocaleString("en-US")} YEARS`, W / 2, H / 2 + 4); }} />
    <Dust t={t} n={18} area={[5, 6, 3]} color="rgba(255,220,160,.9)" />{void f}
  </>);
};

/* =================== S12 36.3 – 39.2  "the world believes Ramesses III died peacefully." =================== */
const K12: Key[] = [{ t: 36.2, pos: [-1.0, 3.6, 9.0], look: [0.6, 1.8, -1.5], fov: 58 }, { t: 39.3, pos: [1.2, 3.4, 6.0], look: [0.8, 1.4, -1.5], fov: 52 }];
const S12 = ({ t, f }: Ctx) => (<>
  <Cam t={t} keys={K12} /><Lights warm="#ffffff" sun={[-6, 14, 8]} at={[0, 0, -2]} spread={12} fill={1.0} power={1.0} />
  <Surface p={[0, 0, -2]} s={[24, 18]} rot={[-Math.PI / 2, 0, 0]} kind="marble" a="#e8e6e2" b="#d6d2cc" unit={2} />
  <Surface p={[0, 4.5, -6]} s={[24, 9]} kind="plain" a="#2a3a5a" b="#2a3a5a" /><Frame p={[-4.2, 4, -5.9]} s={[2.4, 1.6]} art={0} /><Frame p={[4.2, 4, -5.9]} s={[2.4, 1.6]} art={2} />
  <Box p={[0.6, 0.5, -1.5]} s={[5.6, 1.0, 1.8]} color="#2b2f3a" /><Mummy p={[-0.6, 1.0, -1.5]} face="king" />
  {[[-2.3, -0.55], [3.5, -0.55], [-2.3, -2.45], [3.5, -2.45]].map(([x, z], i) => <Box key={i} p={[x, 1.6, z]} s={[0.06, 1.2, 0.06]} color="#c9d6e6" line={1} />)}<Box p={[0.6, 2.2, -0.55]} s={[5.86, 0.06, 0.06]} color="#c9d6e6" line={1} /><Box p={[0.6, 2.2, -2.45]} s={[5.86, 0.06, 0.06]} color="#c9d6e6" line={1} />
  {[-1.4, 2.6].map((x) => <React.Fragment key={x}><Cyl p={[x, 4.6, -1.5]} rt={0.05} h={3.6} color="#2b3350" line={1} /><Glow p={[x, 2.7, -1.2]} r={1.4} color="rgba(255,250,220,1)" o={0.5} /></React.Fragment>)}
  <CanvasPlane p={[0.6, 1.05, -0.48]} s={[2.4, 0.55]} px={[360, 82]} draw={(c, W, H) => { c.fillStyle = "#f6efd9"; c.fillRect(0, 0, W, H); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(3, 3, W - 6, H - 6); c.fillStyle = "#1b1208"; c.font = "800 26px Georgia, serif"; c.textAlign = "center"; c.fillText("RAMESSES III", W / 2, 32); c.font = "italic 700 24px Georgia, serif"; c.fillText("died peacefully", W / 2, 64); }} />
  {visitors.map((l, i) => <Person key={i} p={[[-3.2, 4.0, -1.6][i], 0, [0.4, 0.2, 0.8][i]]} h={3.2} look={l} f={f + i * 7} pose={{ mood: "smile", lookX: i === 0 ? 1 : -1, flip: i > 0 }} />)}
</>);

/* =================== S13 39.2 – 45.7  "Then, in 2012, a CT scan sees through the bandages and finds a gash seven centimeters wide." =================== */
const K13: Key[] = [{ t: 39.1, pos: [-5, 3.6, 8.5], look: [0.5, 1.8, -1.5], fov: 56 }, { t: 41.8, pos: [-2.0, 3.2, 6.4], look: [1.0, 1.8, -1.5], fov: 54 }, { t: 43.3, pos: [3.4, 3.0, 2.6], look: [4.4, 2.8, -3.6], fov: 46 }, { t: 45.8, pos: [3.8, 3.0, 1.8], look: [4.4, 2.9, -3.6], fov: 42 }];
const S13 = ({ t, f }: Ctx) => {
  const slide = seg(t, 40.0, 41.6, EIO), scan = seg(t, 42.2, 43.3, Easing.linear), gashK = seg(t, 43.73, 44.0), ruler = seg(t, 44.2, 45.2);
  return (<>
    <Cam t={t} keys={K13} /><Lights warm="#eef4ff" sun={[-6, 14, 8]} at={[0, 0, -2]} spread={12} fill={1.1} power={0.9} sky="#dfe8ff" ground="#9aa0b0" />
    <Surface p={[0, 0, -2]} s={[24, 18]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#e6ebf2" b="#d2d9e4" unit={1.4} /><Surface p={[0, 4.5, -6]} s={[24, 9]} kind="plain" a="#cfe0f2" b="#cfe0f2" />
    <CanvasPlane p={[-4.6, 5.6, -5.9]} s={[2.0, 1.6]} px={[200, 160]} frame={INK} draw={(c, W, H) => { c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.fillStyle = "#c0392b"; c.fillRect(0, 0, W, 44); c.fillStyle = "#fff"; c.font = "900 30px Inter, Arial"; c.textAlign = "center"; c.fillText("CAIRO", W / 2, 32); c.fillStyle = "#1b1b2a"; c.font = "900 70px Inter, Arial"; c.fillText("2012", W / 2, 120); }} />
    <CTScanner p={[-1.2, 0, -2.0]} /><Mummy p={[lerp(4.6, 0.9, slide) - 2.4, 1.0, -2.0]} xray={t > 42.2} gash={t > 42.2 ? 1 : 0} face="calm" />
    {t > 42.2 && t < 43.4 ? <Glow p={[-1.2, 1.9, -1.4]} r={2.6} color="rgba(80,200,255,1)" o={0.5} /> : null}
    <Box p={[4.4, 1.0, -3.6]} s={[2.6, 0.12, 1.2]} color="#d9dde6" /><Box p={[4.4, 0.5, -3.6]} s={[0.2, 1.0, 0.2]} color="#9aa0b8" line={2} />
    <CanvasPlane p={[4.4, 2.9, -3.9]} s={[2.8, 1.9]} px={[420, 285]} frame="#2b3350" draw={(c, W, H) => {
      c.fillStyle = "#04101c"; c.fillRect(0, 0, W, H); c.fillStyle = "#9fdcff"; c.font = "700 20px Inter, Arial"; c.fillText("CT  /  NECK  AXIAL", 14, 26);
      c.save(); c.globalAlpha = Math.max(scan, t > 43.3 ? 1 : 0); c.strokeStyle = "#cfefff"; c.lineWidth = 5; c.beginPath(); c.ellipse(W / 2, H / 2 + 10, 120, 92, 0, 0, 7); c.stroke(); c.fillStyle = "rgba(200,240,255,.25)"; c.fill();
      c.fillStyle = "#e8f8ff"; c.beginPath(); c.ellipse(W / 2, H / 2 + 52, 34, 26, 0, 0, 7); c.fill(); c.restore();
      c.strokeStyle = "#2fd4ff"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 40 + scan * (H - 50)); c.lineTo(W, 40 + scan * (H - 50)); c.stroke();
      if (gashK > 0) { c.strokeStyle = `rgba(255,59,59,${gashK})`; c.lineWidth = 9; c.beginPath(); c.moveTo(W / 2 - 80, H / 2 - 48); c.quadraticCurveTo(W / 2, H / 2 - 74, W / 2 + 80, H / 2 - 48); c.stroke(); }
      if (ruler > 0) { c.strokeStyle = "#ffd23a"; c.lineWidth = 4; const x0 = W / 2 - 80, x1 = x0 + 160 * ruler; c.beginPath(); c.moveTo(x0, H / 2 - 100); c.lineTo(x1, H / 2 - 100); c.moveTo(x0, H / 2 - 110); c.lineTo(x0, H / 2 - 90); if (ruler > 0.98) { c.moveTo(x1, H / 2 - 110); c.lineTo(x1, H / 2 - 90); } c.stroke(); c.fillStyle = "#ffd23a"; c.font = "900 34px Inter, Arial"; c.textAlign = "center"; c.fillText(`${(7 * ruler).toFixed(0)} cm`, W / 2, H / 2 - 118); }
    }} />
    <Person p={[2.6, 0, -2.4]} h={3.3} look={sci} f={f} pose={{ mood: t > 43.73 ? "shock" : "deadpan", lookX: 1, front: "R", armR: [0.36, 0.58], armRK: seg(t, 43.8, 44.1) }} />
    <Person p={[5.9, 0, -2.6]} h={3.1} look={sci2} f={f + 5} pose={{ mood: t > 43.73 ? "shock" : "smile", lookX: -1, flip: true, front: "both", armR: [0.06, 0.42], armL: [-0.06, 0.42], armRK: 1, armLK: 1, item: { kind: "paper", w: 0.26, h: 0.16 } }} />
    <Monitor p={[-4.6, 0, -4.4]} s={2} screen="#0e2a4a" /><Chair p={[-4.4, 0, -3.2]} rotY={Math.PI} color="#3a6fd8" /><Plant p={[6.6, 0, -4.8]} s={1.1} />
  </>);
};

/* =================== S14 45.7 – 51.0  "Nearby lies a nameless young man, wrapped in goatskin, a material considered impure." =================== */
const K14: Key[] = [{ t: 45.6, pos: [-4.5, 3.2, 6.6], look: [0.4, 1.2, -1.5], fov: 54 }, { t: 48.4, pos: [-1.2, 2.8, 4.8], look: [0.8, 1.2, -1.5], fov: 50 }, { t: 51.1, pos: [1.6, 3.0, 4.0], look: [1.2, 1.2, -1.5], fov: 48 }];
const S14 = ({ t, f }: Ctx) => {
  const tag = pop(t, 46.8, 0.3), impure = seg(t, 50.2, 50.7), beam = 0.5 + 0.5 * Math.sin(t * 2.1);
  return (<>
    <Cam t={t} keys={K14} /><Lights warm="#b8c4d8" sun={[4, 12, 6]} at={[0, 0, -2]} spread={10} fill={0.4} power={0.45} sky="#2a3040" ground="#1a1a20" />
    <Surface p={[0, 0, -2]} s={[18, 14]} rot={[-Math.PI / 2, 0, 0]} kind="stone" a="#6a6a66" b="#4a4a46" unit={1.6} /><HieroWall p={[0, 4, -5]} s={[18, 8]} a="#5a5048" ink="#1a1410" />
    <Box p={[0.6, 0.5, -1.5]} s={[5.6, 1.0, 1.8]} color="#3a3a3e" /><Mummy p={[-0.6, 1.0, -1.5]} goat face="calm" />
    {impure > 0.01 ? [0, 1, 2, 3, 4].map((i) => { const u = (t * 0.4 + i * 0.2) % 1; return <Glow key={i} p={[-1.8 + i * 0.9, 1.4 + u * 1.6, -1.4]} r={0.7 + u * 0.6} color="rgba(140,255,110,1)" o={0.3 * impure * (1 - u)} />; }) : null}
    {tag > 0.01 ? <group position={[2.7, 1.25, -0.55]} scale={tag}><CanvasPlane p={[0, 0, 0]} s={[1.0, 0.6]} px={[150, 90]} frame={INK} draw={(c, W, H) => { c.fillStyle = "#f6efd9"; c.fillRect(0, 0, W, H); c.fillStyle = "#c0392b"; c.font = "900 70px Georgia"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", W / 2, H / 2 + 4); }} /><Rope a={[-0.5, 0.2, 0]} b={[-0.9, 0.0, -0.4]} r={0.015} /></group> : null}
    <Person p={[3.2, 0, -2.6]} h={3.2} look={sci2} f={f} pose={{ mood: t > 50.2 ? "worry" : "deadpan", lookX: -1, flip: true, front: "R", armR: [0.3, 0.55], armRK: 1, hunch: t > 50.2 ? 0.4 : 0, nerv: t > 50.2 ? 0.4 : 0 }} />
    <LightBeam from={[2.4, 1.9, -2.2]} to={[-0.5, 1.0, -1.5]} w={0.5} color="#fff4d6" o={0.18} t={t} dust={6} /><HotSpot p={[-0.6, 1.08, -1.5]} s={[2.0, 1.2]} o={0.4 * beam + 0.2} />
    <Jar p={[-4.2, 0, -3]} head="#2a2a2a" /><Jar p={[-3.6, 0, -3.4]} /><Box p={[4.8, 0.6, -4]} s={[1.6, 1.2, 1.0]} color="#5a4a3a" line={3} />
    <Dust t={t} n={12} area={[5, 4, 3]} color="rgba(200,220,200,.8)" />
  </>);
};

/* =================== S15 51.0 – 54.1  "His mouth is still wide open, as if he's screaming." =================== */
const K15: Key[] = [{ t: 50.9, pos: [4.6, 4.2, -1.5], look: [1.85, 1.4, -1.5], fov: 50 }, { t: 54.2, pos: [3.0, 3.1, -1.5], look: [1.85, 1.6, -1.5], fov: 44 }];
const S15 = ({ t, f }: Ctx) => {
  const flick = t > 53.3 ? (Math.sin(t * 40) > 0.3 ? 0.4 : 1) : 1;
  return (<>
    <Cam t={t} keys={K15} /><Lights warm="#a8b4c8" sun={[4, 12, 6]} at={[0, 0, -2]} spread={8} fill={0.3} power={0.35 * flick} sky="#1a2030" ground="#101014" />
    <Surface p={[0, 0, -2]} s={[18, 14]} rot={[-Math.PI / 2, 0, 0]} kind="stone" a="#5a5a56" b="#3a3a36" unit={1.6} /><HieroWall p={[0, 4, -5]} s={[18, 8]} a="#4a4038" ink="#1a1410" />
    <Box p={[0.6, 0.5, -1.5]} s={[5.6, 1.0, 1.8]} color="#2a2a2e" /><Mummy p={[-0.6, 1.0, -1.5]} goat face="scream" />
    <pointLight position={[3.2, 2.6, -0.6]} intensity={9 * flick} distance={8} decay={1.2} color="#e6f0ff" /><Glow p={[1.9, 1.6, -1.2]} r={1.6} color="rgba(220,235,255,1)" o={0.25 * flick} />
    <Dust t={t} n={10} area={[3, 3, 2]} color="rgba(200,210,220,.8)" />{void f}
  </>);
};

const CUTS = [0, 3.0, 6.0, 8.3, 11.6, 14.5, 17.5, 19.7, 24.0, 26.3, 34.4, 36.3, 39.2, 45.7, 51.0, 54.1];
const TINT: [number, string][] = [[3, "rgba(60,40,140,.10)"], [6, "rgba(30,40,120,.12)"], [11.6, "rgba(120,20,40,.10)"], [17.5, "rgba(120,60,20,.08)"], [19.7, "rgba(120,20,30,.10)"], [24, "rgba(255,200,120,.06)"], [26.3, "rgba(20,30,90,.14)"], [34.4, "rgba(255,200,120,.06)"], [36.3, "rgba(255,170,80,.10)"], [39.2, "rgba(255,255,255,.02)"], [45.7, "rgba(80,180,255,.05)"], [99, "rgba(40,60,40,.12)"]];
export const Ramesses: React.FC<{ noCaptions?: boolean }> = ({ noCaptions }) => {
  const f = useCurrentFrame(), t = f / 30, tint = (TINT.find(([e]) => t < e) ?? TINT[TINT.length - 1])[1];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("mix.wav")} />
      <Scene first start={CUTS[0]} end={CUTS[1]} bg="#140c18">{(c) => <S1 {...c} />}</Scene>
      <Scene start={CUTS[1]} end={CUTS[2]} bg="#0b1030" trans="zoom">{(c) => <S2 {...c} />}</Scene>
      <Scene start={CUTS[2]} end={CUTS[3]} bg="#140c18" trans="flash">{(c) => <S3 {...c} />}</Scene>
      <Scene start={CUTS[3]} end={CUTS[4]} bg="#140c18" trans="whip">{(c) => <S4 {...c} />}</Scene>
      <Scene start={CUTS[4]} end={CUTS[5]} bg="#1a0c10">{(c) => <S5 {...c} />}</Scene>
      <Scene start={CUTS[5]} end={CUTS[6]} bg="#1a0c10" trans="zoom">{(c) => <S6 {...c} />}</Scene>
      <Scene start={CUTS[6]} end={CUTS[7]} bg="#140c18" trans="flash">{(c) => <S7 {...c} />}</Scene>
      <Scene start={CUTS[7]} end={CUTS[8]} bg="#3a2a18" trans="whip">{(c) => <S8 {...c} />}</Scene>
      <Scene start={CUTS[8]} end={CUTS[9]} bg="#0a0c18">{(c) => <S9 {...c} />}</Scene>
      <Scene start={CUTS[9]} end={CUTS[10]} bg="#3a2a18" trans="zoom">{(c) => <S10 {...c} />}</Scene>
      <Scene start={CUTS[10]} end={CUTS[11]} bg="#2a1a10">{(c) => <S11 {...c} />}</Scene>
      <Scene start={CUTS[11]} end={CUTS[12]} bg="#2a3a5a" trans="whip">{(c) => <S12 {...c} />}</Scene>
      <Scene start={CUTS[12]} end={CUTS[13]} bg="#cfe0f2" trans="flash">{(c) => <S13 {...c} />}</Scene>
      <Scene start={CUTS[13]} end={CUTS[14]} bg="#1a1a20">{(c) => <S14 {...c} />}</Scene>
      <Scene start={CUTS[14]} end={CUTS[15]} bg="#101014" trans="zoom">{(c) => <S15 {...c} />}</Scene>
      <Grade t={t} shaft={false} tint={tint} />
      {noCaptions ? null : <Captions compact />}
    </AbsoluteFill>
  );
};
