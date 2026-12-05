// Cut-out character RIG + frame-driven animation library (deterministic: everything is a pure function of the frame).
// Hierarchy:  root(yaw to camera, flip, squash) > hips(ground-solved) > legs(thigh>shin>foot)
//                                               > torso(lean/tilt) > body, arms(upper>fore>hand>prop), neck>head>face/hat
// Limbs use an ink layer + fill layer per segment (all inks below all fills) so joints read as one continuous stroke.
import React from 'react';
import * as THREE from 'three';
import {WORDS_REAL} from '@story/timeline';
import {XV} from '../look/look';   // v5 LIFE: per-story liveliness   // v2 BEATS: characters react to the narration
import {faceMaterial, type FaceDims} from './faceLight';   // FACE-AGENT
import {CART_K, SHAPES, SK, LOOKS, FACE, Who, View, Expr, Vis, HandK, EXPR, PartTex, InkFill, limbTex, handTex, footTex, bodyTex, headTex, hatTex, eyesTex, eyeFor, browsTex, mouthTex, accTex, basketTex, sweatTex, setInkFlip} from './charparts';   // LINE-AGENT: setInkFlip

type V3 = [number, number, number];
export type ActName = 'idle' | 'walk' | 'talk' | 'push' | 'point' | 'cross' | 'flex' | 'shrug' | 'slump' | 'bounce' | 'cheer' | 'tired' | 'tiredWalk'
  | 'wink' | 'lookSide' | 'think' | 'present' | 'proud' | 'eureka' | 'pull' | 'wave' | 'ears' | 'listen' | 'run';
export type PersonP = {
  who: Who; p: V3; act?: ActName; expr?: Expr;
  from?: {act: ActName; expr?: Expr}; k?: number;     // cross-fade from a previous action (k: 0 = from, 1 = act)
  lf?: number;                                         // frames since `act` started (pop-in gestures)
  talk?: boolean; view?: View | 'auto'; dir?: 1 | -1; look?: number; turn?: number; pace?: number; seed?: number;
  basket?: boolean; sweat?: boolean; pointUp?: boolean;
  /** seated on a chair (front: thighs foreshortened; side: thighs forward), hip at ~0.5 m */
  sit?: boolean;
  /** background extra (culled far from camera) / sitting inside a car (checker: exempt from person-car overlap) */
  bg?: boolean; inCar?: boolean;
  /** v3: no sun shadow from this character (e.g. standing right in front of a wall at night: the shadow read as a dark halo) */
  noShadow?: boolean;
  /** v4: in the air (a jump): the floor gate skips it */
  air?: boolean;
  /** cart held with both hands: world cart centre p, yaw ry (handle at local x=-0.3), scale sc, id = index in carts[], k = grip weight 0..1 */
  hold?: {p: V3; ry: number; sc?: number; id?: number; k?: number};
  /** FACES: gaze target - a world point (scene partner's position / prop) or 'cam' (addressing the viewer). Drives pupils, a 3/4 face
   *  turn (features slide 10-20 % HW toward it) and a head roll. Explicit `look` / `turn` still win. */
  gaze?: V3 | 'cam';
  /** v2 MOTION: previous gaze target and blend 0..1 (gazeSeq) - the head turns over ~0.4 s instead of snapping */
  gazeFrom?: V3 | 'cam'; gk?: number;
  /** v3 MOTION: ground speed (m/s) from the staging, set by Character: walk/run strides ease in and out with it */
  spd?: number;
  /** v3: camera position used for the gaze only (Video.tsx: averaged over ~0.3 s) */
  gazeCam?: V3;
};
/** pick the action for a local frame from a list of [startFrame, act, expr]; cross-fades over `fade` frames */
export function seq(lf: number, list: [number, ActName, Expr?][], fade = 11): Pick<PersonP, 'act' | 'expr' | 'from' | 'k' | 'lf'> {
  let i = 0; while (i + 1 < list.length && list[i + 1][0] <= lf) i++;
  const [a, act, expr] = list[i], prev = i > 0 ? list[i - 1] : null;
  return {act, expr, lf: lf - a, from: prev ? {act: prev[1], expr: prev[2]} : undefined, k: prev ? cl((lf - a) / fade) : 1};
}
/** v2 MOTION: gaze targets over time, [startFrame, target][] -> smooth head/eye turn over `fade` frames */
export function gazeSeq(lf: number, list: [number, V3 | 'cam'][], fade = 12): Pick<PersonP, 'gaze' | 'gazeFrom' | 'gk'> {
  let i = 0; while (i + 1 < list.length && list[i + 1][0] <= lf) i++;
  return {gaze: list[i][1], gazeFrom: i > 0 ? list[i - 1][1] : undefined, gk: i > 0 ? cl((lf - list[i][0]) / fade) : 1};
}

// ---------- v2 BEATS: stressed words of the voice-over -> head nods / brow lifts / small hand beats (reference: faces react 2-3x per second)
type Beat = {f: number; e: number; k: number; stop: boolean; sd: number};
let BEATS_: Beat[] | null = null;   // lazy: built on first use (hash() is defined further down)
/** v4 KEY POSES (reference: hold -> change pose on the key word -> hold): ONE accent per sentence, on its strongest word
 *  (longest word, ties -> later), alternating sides; pause blinks stay on every sentence / clause end */
const getBeats = (): Beat[] => BEATS_ ?? (BEATS_ = (() => {
  const W = WORDS_REAL as [string, number, number][], out: Beat[] = []; let start = 0, n = 0;
  for (let i = 0; i < W.length; i++) {
    const [w, a, b] = W[i], stop = /[.,:!?"]$/.test(w);
    if (stop) out.push({f: a * 30, e: b * 30, k: 0, stop: true, sd: 1});   // blink only
    if (/[.!?]"?$/.test(w) || i === W.length - 1) {
      let best = start; for (let j = start; j <= i; j++) if (W[j][0].replace(/[^A-Za-z0-9]/g, '').length >= W[best][0].replace(/[^A-Za-z0-9]/g, '').length) best = j;
      out.push({f: W[best][1] * 30, e: W[best][2] * 30, k: 0.85 + 0.15 * hash(best * 2.1), stop: false, sd: n++ % 2 ? 1 : -1});
      start = i + 1;
    }
  }
  return out.sort((x, y) => x.f - y.f); })());
function beatAt(f: number): {pulse: number; side: number; blink: boolean} {
  let pulse = 0, side = 0, blink = false;
  for (const b of getBeats()) { const d = f - b.f;
    if (b.stop && Math.abs(f - b.e - 2) < 1.5) blink = true;
    if (b.k <= 0 || d < -4 || d > 32) continue;
    const sh = d < 0 ? sm((d + 4) / 4) : d < 18 ? 1 : 1 - sm((d - 18) / 14);   // snap in 4 frames, HOLD 0.6 s, release 0.45 s
    pulse += b.k * sh; side += b.k * sh * b.sd; }
  return {pulse: Math.min(1, pulse), side: Math.max(-1, Math.min(1, side)), blink};
}

// ---------- math ----------
const TAU = Math.PI * 2;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const backOut = (t: number) => { t = cl(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** v3 MOTION: smooth value noise (Catmull-Rom through random knots, 1 knot per unit): -1..1, never repeats, no stops at the knots */
const nz = (t: number, s: number) => { const i = Math.floor(t), u = t - i, k = (j: number) => hash((i + j) * 1.37 + s * 17.13) * 2 - 1;
  const p0 = k(-1), p1 = k(0), p2 = k(1), p3 = k(2);
  return 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u); };
const nz2 = (t: number, s: number) => 0.72 * nz(t, s) + 0.28 * nz(t * 2.17 + 5.3, s + 3.7);
const pos = (x: number) => Math.max(0, x);
/** 2-bone IK in the limb's "+x side" frame. Returns [upper rotation, elbow rotation]; bend +1 = elbow on the CCW side */
function ik(tx: number, ty: number, sx: number, sy: number, L1: number, L2: number, bend: 1 | -1): [number, number] {
  const dx = tx - sx, dy = ty - sy, d = cl(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1e-3, L1 + L2 - 1e-3);
  const base = Math.atan2(dx, -dy);
  const A = Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const B = Math.acos(cl((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  return [base + bend * A, -bend * (Math.PI - B)];
}

// ---------- pose ----------
type Arm = [number, number, number];          // shoulder, elbow, wrist. front/back: + = outward/upward (mirrored per side); side: + = forward
type Leg = [number, number, number, number];  // hip, knee, ankle, lift (front-view foreshortening 0..1)
export type Pose = {
  x: number; y: number; sq: number; lean: number; tilt: number; tsy: number; sh: number;
  hd: number; hy: number; turn: number; look: number; lookY: number; brow: number; hat: number;
  aL: Arm; aR: Arm; lL: Leg; lR: Leg; stL: number; stR: number; hL: HandK; hR: HandK;
  expr: Expr; vis: Vis; blink: boolean; sweat: number; swing: number;
};
const NUM: (keyof Pose)[] = ['x', 'y', 'sq', 'lean', 'tilt', 'tsy', 'sh', 'hd', 'hy', 'turn', 'look', 'lookY', 'brow', 'hat', 'stL', 'stR', 'sweat', 'swing'];
const base = (): Pose => ({x: 0, y: 0, sq: 1, lean: 0, tilt: 0, tsy: 1, sh: 0, hd: 0, hy: 0, turn: 0, look: 0, lookY: 0, brow: 0, hat: 0,
  aL: [0.08, 0.06, 0], aR: [0.08, 0.06, 0], lL: [0.03, 0, 0, 0], lR: [0.03, 0, 0, 0], stL: 1, stR: 1, hL: 'fist', hR: 'fist', expr: 'neutral', vis: 'M', blink: false, sweat: 0, swing: 0});
function blend(a: Pose, b: Pose, k: number): Pose {
  const o = {...(k < 0.5 ? a : b)} as Pose;
  for (const n of NUM) (o as any)[n] = lerp(a[n] as number, b[n] as number, k);
  const la = <T extends number[]>(x: T, y: T) => x.map((v, i) => lerp(v, y[i], k)) as T;
  o.aL = la(a.aL, b.aL); o.aR = la(a.aR, b.aR); o.lL = la(a.lL, b.lL); o.lR = la(a.lR, b.lR);
  return o;
}

type Ctx = {f: number; t: number; lf: number; s: number; view: View; pace: number; dir: number; pointUp: boolean; scale: number; amp?: number};
const blinkAt = (f: number, s: number) => {
  // v5: blinks at irregular gaps (1.6-4.6 s, a new gap every blink), sometimes a double blink - a fixed period read as a machine
  let t0 = Math.floor(hash(s + 9) * 90) - 140, i = 0;
  while (t0 + 160 < f && i < 4000) { t0 += 48 + Math.floor(hash(i * 1.37 + s * 3.1) * 90); i++; }
  for (let k = 0; k < 4; k++) { const ph = f - t0; if (ph >= 0 && ph < 3) return true; if (hash((i + k) * 1.7 + s) > 0.72 && ph >= 6 && ph < 8) return true; t0 += 48 + Math.floor(hash((i + k) * 1.37 + s * 3.1) * 90); }
  return false;
};
// hands-to-target helpers (front view, torso frame relative to hips)
const armIK = (tx: number, ty: number, bend: 1 | -1, side: View = 'front'): Arm => {
  const sx = side === 'side' ? 0.02 : SK.SX; const [a, b] = ik(tx, ty, sx, SK.SY, SK.UA, SK.FA, bend); return [a, b, 0];
};
const HIP_HAND: Arm = armIK(0.2, 0.03, 1);

function legSide(ph: number, amp: number, knee = 0.9): Leg {
  const th = amp * Math.sin(ph), sw = pos(Math.cos(ph));
  return [th, -(0.05 + knee * sw * sw), -0.45 * pos(-Math.sin(ph)) * pos(Math.cos(ph) + 0.2), 0];
}
const legFront = (ph: number, lift = 0.3): Leg => [0.035, 0, 0, lift * Math.pow(pos(Math.cos(ph)), 2)];

function idle(c: Ctx): Pose {
  // v3 MOTION: nothing loops - breath has an irregular period, weight shift / head drift / arms follow smooth noise (each character its own)
  // v5 LIFE (story switch 'life', 1 = v4): v4 held poses at ~40 % of v3 and read as stiff ("kaku"); life scales the body drift back up and
  // adds what a person standing still really does: arms that bend and gesture now and then, a knee that gives, eyes that dart, hands that fidget
  const p = base(), t = c.t, s = c.s, K = XV('life', 1), G = K > 1 ? Math.min(1, (K - 1) / 0.8) : 0;
  const bph = (TAU * t) / 3.4 + s + 1.3 * nz(t * 0.16, s + 1), br = Math.sin(bph);
  const ws = nz2(t * 0.21, s + 2), nod = nz2(t * 0.33, s + 3), bob = nz(t * 0.55, s + 4), sw = nz(t * 0.27, s + 5);
  p.tsy = 1 + 0.013 * K * br; p.sh = 0.005 * K * br; p.hy = (0.004 * br + 0.0015 * bob) * K;
  p.x = 0.011 * K * ws; p.tilt = (-0.018 * ws + 0.005 * sw) * K; p.hd = (0.03 * nod + 0.015 * ws) * K; p.y = 0.002 * K * pos(br);
  const la = Math.sin(bph - 0.7), nl = nz(t * 0.38, s + 6), nr = nz(t * 0.35, s + 7);
  p.aL = [0.1 + (0.015 * la + 0.02 * nl) * K, 0.1 + (0.02 * la + 0.025 * nl) * K, 0.015 * nl * K]; p.aR = [0.1 + (0.015 * la + 0.02 * nr) * K, 0.1 + (0.02 * la + 0.025 * nr) * K, 0.015 * nr * K];
  if (G > 0) {
    // gestures: each arm now and then lifts the forearm (hand to waist / chest height), holds, lets go; slow smooth noise, never in sync
    const gL = sm((nz(t * 0.17, s + 11) - 0.25) / 0.3) * G, gR = sm((nz(t * 0.15, s + 13) - 0.2) / 0.3) * G;
    p.aL = [p.aL[0] + 0.28 * gL + 0.05 * nl * G, p.aL[1] + 1.05 * gL, p.aL[2]]; p.aR = [p.aR[0] + 0.32 * gR + 0.05 * nr * G, p.aR[1] + 1.15 * gR, p.aR[2]];
    if (gL > 0.5) p.hL = 'open'; if (gR > 0.5) p.hR = 'open';
  }
  const kn = 0.025 * K + 0.05 * G;
  p.lL = [0.035, 0, 0, kn * pos(ws)]; p.lR = [0.035, 0, 0, kn * pos(-ws)];
  if (c.view === 'side') { p.lL = [0.06, -0.06, 0, 0]; p.lR = [-0.05 + 0.02 * ws, -0.04, 0, 0]; p.aL = [-0.08, 0.15, 0]; p.aR = [0.06 + 0.02 * la, 0.18 + 0.6 * G * pos(nr), 0]; }
  // glances at irregular moments (the grid is warped by noise), eased; the head follows the eyes a little. v5: more often + micro darts
  const per = G > 0 ? 46 : 70, q0 = (c.f + s * 40) / per, q = q0 + 0.33 * nz(q0 * 0.5, s + 8), g = Math.floor(q), gl = (i: number) => (hash(i + s) - 0.5) * 0.8 * (hash(i * 3 + s) > (G > 0 ? 0.3 : 0.5) ? 1 : 0);
  const ease = G > 0 ? 6 : 14, dart = G > 0 ? 0.12 * (hash(Math.floor((c.f + s * 17) / 19) + s * 7) - 0.5) : 0;
  p.look = lerp(gl(g - 1), gl(g), sm(((q - g) * per) / ease)) + dart; p.turn = 0.3 * p.look; p.lookY = G > 0 ? 0.006 * nz(t * 0.4, s + 15) : 0;
  p.blink = blinkAt(c.f, s);
  return p;
}
function walk(c: Ctx, amp = 1, pace = c.pace): Pose {
  const p = idle(c), ph = TAU * pace * c.t + c.s * 2;
  p.look = 0;
  if (c.view === 'side') {
    p.lR = legSide(ph, 0.44 * amp); p.lL = legSide(ph + Math.PI, 0.44 * amp);
    p.aR = [-0.55 * amp * Math.sin(ph - 0.3), 0.18 + 0.45 * pos(-Math.sin(ph - 0.7)), 0];
    p.aL = [0.55 * amp * Math.sin(ph - 0.3), 0.18 + 0.45 * pos(Math.sin(ph - 0.7)), 0];
    p.lean = 0.06 * amp; p.hd = -0.035 * Math.sin(2 * ph - 0.9);
  } else {
    p.lR = legFront(ph, 0.3 * amp); p.lL = legFront(ph + Math.PI, 0.3 * amp);
    p.x = 0.018 * Math.sin(ph); p.tilt = -0.035 * Math.sin(ph);
    p.aR = [0.12 + 0.07 * Math.sin(ph - 0.3), 0.22 + 0.18 * Math.sin(ph + 0.2), 0]; p.aL = [0.12 - 0.07 * Math.sin(ph - 0.3), 0.22 - 0.18 * Math.sin(ph + 0.2), 0];
    p.hd = 0.045 * Math.sin(ph - 0.6);
  }
  p.y = 0.014 * amp * pos(Math.cos(2 * ph));           // spring at the passing position
  p.hat = 0.012 * Math.sin(2 * ph - 1.5);             // hat lags the head bob (follow-through)
  p.hy = -0.006 * Math.cos(2 * ph - 0.8);
  p.tsy = 1 + 0.018 * Math.cos(2 * ph + 0.4);
  return p;
}
const ACTS: Record<ActName, (c: Ctx) => Pose> = {
  idle,
  walk: (c) => walk(c, c.amp ?? 1),
  pull: (c) => { const p = walk(c); if (c.view !== 'side') { p.aR = [0.42, -0.08, 0]; p.hR = 'fist'; } else p.aL = [-0.7, 0.1, 0]; return p; },
  talk: (c) => {
    const p = idle(c), B = 24, q = c.f + c.s * 7, bi = Math.floor(q / B), bt = (q % B) / B;
    const G: [number, number][] = [[0.35, 1.3], [0.65, 1.75], [0.25, 0.8], [0.5, 1.05], [0.8, 2.0], [0.4, 1.55]];
    const g0 = G[Math.floor(hash(bi - 1 + c.s) * G.length)], g1 = G[Math.floor(hash(bi + c.s) * G.length)], e = sm(bt * 1.7);   // v3: gestures glide (backOut snapped)
    p.aR = [lerp(g0[0], g1[0], e), lerp(g0[1], g1[1], e), 0.25]; p.hR = 'open';
    const h2 = Math.sin(q * 0.11); p.aL = h2 > 0.3 ? HIP_HAND : [0.2 + 0.15 * pos(Math.sin(q * 0.17)), 0.6 + 0.6 * pos(Math.sin(q * 0.17)), 0]; p.hL = h2 > 0.3 ? 'fist' : 'open';
    p.lean = 0; p.tilt += 0.02 * Math.sin(q * 0.09);
    return p;
  },
  push: (c) => {
    const p = walk(c, 0.9), hy = (1.05 / c.scale) - (SK.T + SK.S + SK.FH);   // FACES: handle height relative to the (shorter) hip
    if (c.view === 'side') { p.aR = armIK(0.36, hy, -1, 'side'); p.aL = armIK(0.34, hy + 0.01, -1, 'side'); p.lean = 0.13; }
    else if (c.view === 'front') { p.aR = armIK(0.13, 0.27, 1); p.aL = armIK(0.13, 0.27, 1); p.tilt *= 0.5; }
    else { p.aR = armIK(0.16, 0.3, 1); p.aL = armIK(0.16, 0.3, 1); }
    p.hd *= 0.6; p.hR = p.hL = 'fist'; return p;
  },
  point: (c) => {
    const p = idle(c), e = backOut(c.lf / 9), jab = 0.035 * nz(c.t * 0.9, c.s + 11);   // v3: no metronome jabs
    p.aR = c.pointUp ? [2.75 * e + jab, 0.05, 0] : [1.52 * e + jab, 0.04 + 0.1 * (1 - e), 0]; p.hR = 'point';
    p.aL = HIP_HAND; p.turn = 0.25 * e; p.look = 0.8 * e; p.tilt -= 0.03 * e; p.brow = 0.008;
    return p;
  },
  cross: (c) => {
    const p = idle(c), e = sm(c.lf / 8);
    p.aR = blendArm(p.aR, armIK(-0.11, 0.24, 1), e); p.aL = blendArm(p.aL, armIK(-0.08, 0.21, 1), e);
    p.hd = 0.07 + 0.02 * Math.sin(c.t * 2); p.tilt = 0.025;
    p.lR = [0.06, 0, 0, 0.07 * Math.pow(pos(Math.sin(c.f * 0.55)), 2)];   // impatient foot tap
    return p;
  },
  flex: (c) => {
    const p = idle(c), e = backOut(c.lf / 8), pumpL = Math.pow(pos(Math.sin(c.f * 0.2)), 2), pumpR = Math.pow(pos(Math.sin(c.f * 0.2 + Math.PI)), 2);
    p.aL = blendArm(p.aL, [1.4 + 0.08 * pumpL, 1.9 - 0.25 * pumpL, 0], e); p.aR = blendArm(p.aR, [1.4 + 0.08 * pumpR, 1.9 - 0.25 * pumpR, 0], e);
    p.tilt = 0.04 * (pumpL - pumpR); p.tsy = 1.03 + 0.015 * (pumpL + pumpR); p.hd = -0.05 * (pumpL - pumpR);
    p.lL = [0.12, 0, 0, 0]; p.lR = [0.12, 0, 0, 0]; p.y = 0.008 * (pumpL + pumpR);
    return p;
  },
  shrug: (c) => {
    const p = idle(c), k = sm(c.lf / 8) * (1 - 0.55 * sm((c.lf - 24) / 16)) * (1 + 0.15 * nz(c.t * 0.7, c.s + 12));   // v3: one shrug that settles, not a 40-frame loop
    p.sh = 0.045 * k; p.hy = -0.03 * k; p.hd = 0.13 * k; p.brow = 0.02 * k;
    p.aL = [0.35 + 0.3 * k, 0.4 + 1.0 * k, 0.3]; p.aR = [0.35 + 0.3 * k, 0.4 + 1.0 * k, 0.3]; p.hL = p.hR = 'open';
    return p;
  },
  slump: (c) => {
    const p = idle(c), sigh = Math.pow(pos(Math.sin((TAU * c.t) / 2.8 + c.s)), 4);
    p.tsy = 0.96 + 0.025 * sigh; p.sh = -0.025 + 0.02 * sigh; p.hy = -0.03; p.lookY = -0.025; p.hd = 0.05;
    p.aL = [0.02, 0.03, 0]; p.aR = [0.02, 0.03, 0]; p.stL = p.stR = 1.05;
    p.lL = [0.04, 0, 0, 0.05]; p.lR = [0.04, 0, 0, 0.05]; p.tilt = 0.02 * Math.sin(c.t);
    return p;
  },
  bounce: (c) => {
    const p = idle(c), P = 17, u = ((c.f + c.s * 5) % P) / P, air = u < 0.72 ? Math.sin((Math.PI * u) / 0.72) : 0, land = u >= 0.72 ? Math.sin((Math.PI * (u - 0.72)) / 0.28) : 0;
    p.y = 0.13 * air * (0.7 + 0.6 * hash(Math.floor((c.f + c.s * 5) / P) + c.s));   // v3: every hop a different height p.sq = 1 + 0.07 * air - 0.12 * land;
    const arm = 2.35 + 0.25 * Math.sin(TAU * u - 0.8);           // arms lag the body (overlap)
    p.aL = [arm, 0.25 + 0.2 * land, 0]; p.aR = [arm, 0.25 + 0.2 * land, 0]; p.hL = p.hR = 'open';
    p.lL = [0.06, 0, 0, 0.18 * air]; p.lR = [0.06, 0, 0, 0.18 * air]; p.hat = 0.025 * land; p.brow = 0.012;
    return p;
  },
  cheer: (c) => {
    const p = idle(c), w = nz(c.t * 1.3, c.s + 13), e = backOut(c.lf / 8);   // v3: arms wave irregularly
    p.aL = blendArm(p.aL, [2.5 + 0.12 * w, 0.3, 0], e); p.aR = blendArm(p.aR, [2.5 - 0.12 * w, 0.3, 0], e); p.hL = p.hR = 'open';
    p.y = 0.02 * pos(Math.sin(c.f * 0.4)); p.hd = 0.05 * w; return p;
  },
  tired: (c) => {
    const p = idle(c), pant = Math.sin((TAU * c.t) / 1.05 + c.s);
    p.tsy = 0.98 + 0.026 * pant; p.sh = 0.012 * pant - 0.02; p.hy = -0.02 + 0.008 * pant;
    p.aR = [0.0, 0.0, 0]; p.stR = 1.16; p.aL = [0.05, 0.04, 0]; p.stL = 1.04;
    p.tilt = -0.1 + 0.01 * Math.sin(c.t * 1.7); p.hd = 0.13; p.lookY = -0.012; p.x = -0.02 + 0.008 * Math.sin((TAU * c.t) / 1.6);
    p.lL = [0.06, 0, 0, 0.06]; p.lR = [0.02, 0, 0, 0.02]; p.sweat = 1; p.swing = 0.04 * Math.sin((TAU * c.t) / 1.6 + 1);
    if (c.view === 'side') { p.lean = 0.12; p.tilt = 0; p.hd = -0.1; p.aR = [-0.04, 0, 0]; p.lL = [0.05, -0.12, 0, 0]; p.lR = [-0.05, -0.12, 0, 0]; }
    return p;
  },
  tiredWalk: (c) => {
    const pace = c.pace * 0.62, p = walk(c, 0.72, pace), ph = TAU * pace * c.t + c.s * 2;
    p.tsy = 0.98 + 0.02 * Math.cos(2 * ph); p.sweat = 1; p.stR = 1.16; p.lookY = -0.015;
    if (c.view === 'side') { p.lean = 0.17; p.hd = -0.12 - 0.03 * Math.sin(2 * ph); p.aR = [-0.12 + 0.05 * Math.sin(ph), 0.02, 0]; p.aL = [0.3 * Math.sin(ph - 0.3), 0.15, 0]; }
    else { p.tilt = -0.09 + 0.03 * Math.sin(ph); p.hd = 0.12; p.aR = [0.0, 0.0, 0]; }
    p.swing = 0.12 * Math.sin(ph - 0.8);                 // basket swings behind the step
    p.y *= 0.4; return p;
  },
  wink: (c) => {
    const p = idle(c), e = backOut(c.lf / 7);
    p.aR = blendArm(p.aR, [0.8, 1.55, 0], e); p.hR = e > 0.4 ? 'thumb' : 'fist'; p.aL = HIP_HAND;
    p.hd = 0.11 * sm(c.lf / 6) + 0.02 * Math.sin(c.t * 2); p.turn = 0.12; p.look = 0.25; p.tilt = 0.03;
    p.y = 0.03 * Math.sin(Math.PI * cl(c.lf / 7)) * (c.lf < 7 ? 1 : 0);
    return p;
  },
  lookSide: (c) => { const p = idle(c), d = c.dir; p.turn = 0.4 * d; p.look = 0.9 * d; p.hd = -0.05 * d + 0.02 * Math.sin(c.t * 1.3); return p; },
  think: (c) => {
    const p = idle(c), e = sm(c.lf / 8);
    p.aR = blendArm(p.aR, armIK(0.04, SK.NECK + SK.HC - SK.RY * 0.92, 1), e); p.aL = blendArm(p.aL, armIK(-0.13, 0.17, 1), e);
    p.hd = 0.09 + 0.025 * Math.sin(c.f * 0.15); p.look = 0.7; p.lookY = 0.012; p.turn = 0.12;
    return p;
  },
  present: (c) => {
    const p = idle(c), e = backOut(c.lf / 9), w = Math.sin(c.f * 0.18 + c.s);
    p.aL = blendArm(p.aL, [1.05 + 0.08 * w, 0.5, 0.2], e); p.aR = blendArm(p.aR, [1.05 - 0.08 * w, 0.5, 0.2], e); p.hL = p.hR = 'open';
    p.tsy = 1.02; p.hd = 0.06 * w; p.y = 0.04 * Math.sin(Math.PI * cl(c.lf / 9)) * (c.lf < 9 ? 1 : 0);
    return p;
  },
  proud: (c) => {
    const p = idle(c), b = pos(Math.sin((TAU * c.t) / 1.3 + c.s));
    p.aL = HIP_HAND; p.aR = HIP_HAND; p.tsy = 1.03 + 0.01 * b; p.y = 0.012 * b; p.hd = 0.06; p.lL = [0.09, 0, 0, 0]; p.lR = [0.09, 0, 0, 0];
    return p;
  },
  eureka: (c) => {
    const p = idle(c), e = backOut(c.lf / 7);
    p.aR = blendArm(p.aR, [2.95, 0.05, 0], e); p.hR = 'point'; p.aL = HIP_HAND;
    p.y = 0.09 * Math.sin(Math.PI * cl(c.lf / 9)) * (c.lf < 9 ? 1 : 0); p.sq = 1 + 0.06 * Math.sin(Math.PI * cl(c.lf / 9));
    p.lookY = 0.015; p.look = 0.4; p.brow = 0.015; p.hat = 0.03 * Math.sin(Math.PI * cl((c.lf - 4) / 8));
    return p;
  },
  ears: (c) => {   // v2: both hands clamped over the ears, wincing, head shaking (the booms)
    const p = idle(c), e = backOut(c.lf / 9), hy = SK.NECK + SK.HC - 0.02, sh = nz(c.t * 1.4, c.s + 14);   // v3: a slow wince, not a 4 Hz shake
    p.aL = blendArm(p.aL, armIK(SK.RX * 1.1, hy, -1), e); p.aR = blendArm(p.aR, armIK(SK.RX * 1.1, hy, -1), e);   // hands just outside the head outline, elbows out p.hL = p.hR = 'open';
    p.sq = 1 - 0.05 * e; p.tsy = 1 - 0.035 * e; p.hd = 0.07 * sh * e; p.x = 0.012 * sh * e; p.brow = 0.02 * e;
    p.lL = [0.07, 0, 0, 0.08 * e]; p.lR = [0.07, 0, 0, 0.08 * e]; p.y = -0.01 * e;
    return p;
  },
  listen: (c) => {   // v2: one hand cupped to the ear, head tilted toward the sound
    const p = idle(c), e = backOut(c.lf / 8);
    p.aR = blendArm(p.aR, armIK(SK.RX * 1.2, SK.NECK + SK.HC, -1), e); p.hR = 'open';
    p.hd = (-0.16 + 0.02 * Math.sin(c.t * 2.3)) * e + p.hd * (1 - e); p.tilt -= 0.03 * e; p.lean = 0.03 * e; p.brow = 0.015 * e;
    return p;
  },
  run: (c) => { const p = walk(c, 1.35 * (c.amp ?? 1), c.pace * 1.25); p.lean += 0.08; p.y *= 1.6; p.aL = [p.aL[0] * 1.4, p.aL[1] + 0.5, 0]; p.aR = [p.aR[0] * 1.4, p.aR[1] + 0.5, 0]; p.hL = p.hR = 'fist'; return p; },
  wave: (c) => { const p = idle(c), e = backOut(c.lf / 8); p.aR = blendArm(p.aR, [2.3, 0.35 + 0.4 * Math.sin(c.f * 0.4 + 0.8 * nz(c.t * 0.5, c.s)), 0], e); p.hR = 'open'; p.hd = 0.05; return p; },
};
function blendArm(a: Arm, b: Arm, k: number): Arm { return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }


/** both hands on the cart handle bar (world), solved per view by 2-bone IK; weight c.hold.k blends from the action's own arms */
function applyGrip(p: Pose, c: PersonP, view: View, dir: number, cam: THREE.Vector3, S: number) {
  const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]), h = c.hold!, sc = (h.sc ?? 1) * CART_K, k = h.k ?? 1; if (k <= 0) return;
  const side = view === 'side', sq = Math.sqrt(p.sq), sx = dir * S / sq, sy = S * p.sq;
  const drop = (l: Leg) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
  const hipY = Math.max(drop(p.lL), drop(p.lR)) + p.y, tr = -p.lean + p.tilt;
  const right = [Math.cos(yaw), -Math.sin(yaw)], r = h.ry;
  const hx = h.p[0] - 0.3 * sc * Math.cos(r), hz = h.p[2] + 0.3 * sc * Math.sin(r), bz = [Math.sin(r), Math.cos(r)];
  const local = (t: number): [number, number] => {
    let wx = hx + bz[0] * t * sc, wz = hz + bz[1] * t * sc, wy = 1.0 * sc;
    // billboard parallax: slide the handle point along the camera ray onto the character's (vertical) plane -> hand and bar coincide on screen
    const nx = Math.sin(yaw), nz = Math.cos(yaw), den = (wx - cam.x) * nx + (wz - cam.z) * nz;
    if (Math.abs(den) > 1e-4) { const k2 = Math.min(3, Math.max(0.3, ((c.p[0] - cam.x) * nx + (c.p[2] - cam.z) * nz) / den)); wx = cam.x + (wx - cam.x) * k2; wz = cam.z + (wz - cam.z) * k2; wy = cam.y + (wy - cam.y) * k2; }
    wx -= c.p[0]; wz -= c.p[2];
    const x = (wx * right[0] + wz * right[1]) / sx - p.x, y = (wy + 0.03) / sy - hipY;
    return [x * Math.cos(-tr) - y * Math.sin(-tr), x * Math.sin(-tr) + y * Math.cos(-tr)];
  };
  let a = local(-0.12), b = local(0.12);
  if (a[0] > b[0]) [a, b] = [b, a];                       // a = left-most (screen), b = right-most
  if (side) { a = b = local(0); }
  const solve = (t: [number, number], s: number, shx: number, st: number): Arm => {
    const [u, e] = ik(s * t[0], t[1], s * shx, SK.SY * p.tsy + p.sh, SK.UA * st, SK.FA * st, side ? -1 : 1); return [u, e, 0];
  };
  const hL = solve(a, side ? 1 : -1, side ? -0.025 : -SK.SX, p.stL), hR = solve(b, 1, side ? 0.02 : SK.SX, p.stR);
  p.aL = blendArm(p.aL, hL, k); p.aR = blendArm(p.aR, hR, k); p.hL = p.hR = 'fist';
}

/** ENGINE v1.1 CARRY: a carried basket never goes into the floor. If the hanging hand would put the basket bottom (hand - 0.34,
 *  same point as camera.charPts basket) below 2 cm, the carrying arm bends (2-bone IK) to lift the hand just enough. */
function applyCarry(p: Pose, c: PersonP, view: View, S: number) {
  const side = view === 'side', sy = S * p.sq, tr = -p.lean + p.tilt;
  const drop = (l: Leg) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
  const hipY = Math.max(drop(p.lL), drop(p.lR)) + p.y;
  const rot = (x: number, y: number, a: number): [number, number] => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const shx = side ? 0.02 : SK.SX, shY = SK.SY * p.tsy + p.sh, a = p.aR, st = p.stR;
  // FK of the right hand (hip-relative, same as camera.charPts)
  const sh = rot(shx, shY, tr); let ang = tr + a[0];
  const el = rot(0, -SK.UA * st, ang); ang += a[1];
  const wr = rot(0, -SK.FA * st, ang); ang += a[2];
  const hd = rot(0, -0.035, ang);
  const hx = sh[0] + el[0] + wr[0] + hd[0], hy = hipY + sh[1] + el[1] + wr[1] + hd[1];
  const need = 0.34 + (0.02 - c.p[1]) / sy;
  if (hy >= need) return;
  // target wrist point in the torso frame, relative to the hips
  const ty = need + 0.035 - hipY, t = rot(hx, ty, -tr);
  const [u, e] = ik(t[0], t[1], shx, shY, SK.UA * st, SK.FA * st, side ? -1 : 1);
  p.aR = [u, e, 0];
}

function viseme(f: number, s: number): Vis {
  const k = Math.floor((f + s * 5) / 3), h = hash(k * 7.13 + s);
  if (Math.floor((f + s * 11) / 3) % 6 === 5) return 'M';
  return h < 0.12 ? 'M' : h < 0.55 ? 'A' : h < 0.8 ? 'E' : 'O';
}
/** v3 MOTION: the pose actually drawn = the raw pose averaged over a few frames, with overlapping action:
 *  body centred on the frame, head ~1.5 frames behind, arms ~2.5 frames behind, hat / hair a further drag. No channel can snap in one frame. */
const NUMB: (keyof Pose)[] = ['x', 'y', 'sq', 'lean', 'tilt', 'tsy', 'sh', 'stL', 'stR', 'sweat', 'swing'];
const NUMH: (keyof Pose)[] = ['hd', 'hy', 'turn', 'look', 'lookY', 'brow'];
const KB: [number, number][] = [[-2, 1], [-1, 2], [0, 3], [1, 2], [2, 1]];
const KH: [number, number][] = [[-4, 1], [-3, 2], [-2, 3], [-1, 3], [0, 2], [1, 1]];
const KA: [number, number][] = [[-5, 1], [-4, 2], [-3, 3], [-2, 3], [-1, 2], [0, 1]];
export function computePose(c: PersonP, f: number, view: View, dir: number, cam?: THREE.Vector3): Pose {
  const raw = new Map<number, Pose>();
  const at = (q: number) => { let r = raw.get(q); if (!r) {
    const lf = c.lf === undefined ? undefined : c.lf + q;
    r = computePoseRaw({...c, lf, k: c.from && lf !== undefined ? cl(lf / 11) : c.k, gk: c.gazeFrom !== undefined && (c.gk ?? 1) < 1 ? cl((c.gk ?? 1) + q / 12) : c.gk}, f + q, view, dir, cam);
    raw.set(q, r); } return r; };
  const o = {...at(0)} as Pose;
  const avg = (K: [number, number][], keys: (keyof Pose)[]) => { let ws = 0; const acc: Record<string, number> = {};
    for (const [q, w] of K) { const r = at(q); ws += w; for (const k of keys) acc[k as string] = (acc[k as string] ?? 0) + (r[k] as number) * w; }
    for (const k of keys) (o as any)[k] = acc[k as string] / ws; };
  avg(KB, NUMB); avg(KH, NUMH);
  const arm = (K: [number, number][], g: (p: Pose) => number[]) => { let ws = 0; const acc = [0, 0, 0, 0];
    for (const [q, w] of K) { const v = g(at(q)); ws += w; v.forEach((x, i) => (acc[i] += x * w)); } return acc.slice(0, g(o).length).map((x) => x / ws); };
  o.aL = arm(KA, (p) => p.aL) as Arm; o.aR = arm(KA, (p) => p.aR) as Arm; o.lL = arm(KB, (p) => p.lL) as Leg; o.lR = arm(KB, (p) => p.lR) as Leg;
  o.hat = at(0).hat + 0.35 * (at(-3).hd - at(0).hd);   // hat drags behind head turns
  return o;
}
function computePoseRaw(c: PersonP, f: number, view: View, dir: number, cam?: THREE.Vector3): Pose {
  // the seed picks each character's own noise / beat timing. It must stay the same while the character travels: a seed made from
  // the current position (v1-v4) changed every frame for passengers and walkers, so all their noise was re-rolled 30x a second (= shaking)
  const L = LOOKS[c.who], s = c.seed ?? (c.inCar || (c.spd ?? 0) > 0.01 ? c.who.length * 1.37 + [...c.who].reduce((a2, ch) => a2 + ch.charCodeAt(0) * 0.731, 0) : c.who.length * 1.37 + c.p[0] * 3.1 + c.p[2] * 1.7);
  const ctx: Ctx = {f, t: f / 30, lf: c.lf ?? f, s, view, pace: c.pace ?? 1.45, dir, pointUp: !!c.pointUp, scale: L.scale ?? 1, amp: c.spd === undefined ? 1 : 0.25 + 0.75 * sm(c.spd / 0.9)};   // v3: strides grow / shrink with the real speed
  let p = ACTS[c.act ?? 'idle'](ctx); p.expr = c.expr ?? 'neutral';
  // v3 MOTION: act changes anticipate (a small dip back), travel eased, overshoot a little and settle (11-frame fade + ~0.4 s settle)
  const tA = c.from ? (c.lf ?? 999) / 11 : 99;
  if (c.from && tA < 2.2) {
    const q = ACTS[c.from.act]({...ctx, lf: 999}); q.expr = c.from.expr ?? p.expr;
    const kk = tA <= 0 ? 0 : tA < 0.22 ? -0.08 * Math.sin((Math.PI * tA) / 0.22) : tA < 1 ? sm((tA - 0.22) / 0.78) : 1 + 0.06 * Math.sin((Math.PI * (tA - 1)) / 0.6) * Math.exp(-(tA - 1) * 2.2);
    p = blend(q, p, kk);
    if (q.expr !== p.expr && tA > 0.35 && tA < 0.75) p.blink = true;   // v2: blink hides the face swap
  }
  // v2 BEATS: every character in frame reacts to the stressed words (nod or lift, brows, a small hand beat); calmer while walking
  { const {pulse, side, blink} = beatAt(f + Math.round(hash(s * 2.7) * 4)), sd = hash(s * 5.3) > 0.5 ? 1 : -1, act = c.act ?? 'idle';
    const kk = act === 'walk' || act === 'run' || act === 'push' ? 0.35 : 1;
    p.hd += 0.1 * side * sd * kk; p.hy += 0.012 * pulse * kk; p.brow += 0.022 * pulse * kk; p.y += 0.004 * pulse * kk; p.tsy += 0.016 * pulse * kk;   // v4: a clear held key pose
    if (act === 'idle' || act === 'lookSide' || act === 'talk') { p.aR = [p.aR[0] + 0.35 * pulse, p.aR[1] + 0.55 * pulse, p.aR[2]]; p.hR = pulse > 0.5 ? 'open' : p.hR; }
    if (blink) p.blink = true; }
  if (c.talk) { p.vis = viseme(f, s); p.hd += 0.03 * Math.sin(f * 0.37 + s); p.hy += 0.005 * Math.abs(Math.sin(f * 0.5 + s)); p.brow += 0.012 * Math.pow(pos(Math.sin(f * 0.21 + s)), 3); }
  if (c.hold && cam) applyGrip(p, c, view, dir, cam, L.scale ?? 1);
  if (c.basket && !c.hold) applyCarry(p, c, view, L.scale ?? 1);
  if (c.sit) { if (view === 'side') { p.lL = [-1.45, 1.4, 0, 0]; p.lR = [-1.4, 1.35, 0, 0]; } else { p.lL = [0.16, 0, 0, 0.82]; p.lR = [0.16, 0, 0, 0.82]; }
    // FACES: hips stay on the chair seat (0.5 m) with the short legs dangling, independent of leg length
    const dr = (l: Leg) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH; p.y += SEAT_HIP - Math.max(dr(p.lL), dr(p.lR)); }
  // FACES: gaze -> pupils + 3/4 turn + head roll (RC: 7/10 faces look off-lens toward the partner/object, heads tilt 5-15 deg)
  if (view !== 'side') {
    const gOf = (gz: V3 | 'cam' | undefined): number | null => {
      if (gz === 'cam') return 0;
      const gcm = c.gazeCam ? new THREE.Vector3(...c.gazeCam) : cam;
      if (gz && gcm) { const yaw = Math.atan2(gcm.x - c.p[0], gcm.z - c.p[2]), ex = gz[0] - c.p[0], ez = gz[2] - c.p[2];
        // v3: lateral part of the UNIT direction to the target (v1 used metres and saturated: a far target flipped -1 -> +1 in one frame
        // when the camera crossed the line of sight); near targets still read fully off-lens
        const dx = ex * Math.cos(yaw) - ez * Math.sin(yaw), dn = dx / Math.max(0.6, Math.hypot(ex, ez));
        return cl(dn * 1.5, -1, 1) * dir * (view === 'back' ? -1 : 1); }
      return null; };
    let g = gOf(c.gaze);
    if (g !== null && c.gazeFrom !== undefined && (c.gk ?? 1) < 1) { const g0 = gOf(c.gazeFrom); if (g0 !== null) g = lerp(g0, g, sm(c.gk ?? 1)); }   // v2: eased turn
    const a = 1;   // v3: gaze always applies (v1 dropped it to 0 on the first frame of every act change -> the head jerked)
    if (g !== null) { p.look = lerp(p.look, g, a); p.turn = lerp(p.turn, 0.55 * g, a); p.hd += -0.13 * g + (c.gaze === 'cam' ? 0.05 * (hash(s) - 0.5) : 0); }
    else { const d0 = hash(s * 1.9) > 0.5 ? 1 : -1; p.turn += 0.22 * d0; p.look += 0.35 * d0; p.hd += -0.05 * d0; }   // never dead-front symmetric
  }
  if (c.look !== undefined) p.look = c.look;
  if (c.turn !== undefined) p.turn = c.turn;
  if (c.sweat) p.sweat = 1;
  return p;
}

const SEAT_HIP = 0.5;   // chair seat (street.tsx: top at 0.47) + cushion of the body sack

// ---------- rendering ----------
const NOINK = 3;
/** TIME OF DAY: characters cast a real sun shadow. Every character renders a second, invisible copy of its parts turned to face the sun
 *  (a cardboard stand-in): it only writes the shadow map, so the shadow has the character's silhouette, follows every step and gesture,
 *  and stretches with a low sun / shrinks at noon. setCharSun() gets the world direction toward the sun each frame (render/Video.tsx). */
const ShadowCtx = React.createContext(false);
/** render layer seen ONLY by the sun's shadow camera (render/Video.tsx enables it there): the shadow cards never show in the picture */
export const SHADOW_ONLY = 4;
const SUN_W = new THREE.Vector3(0.57, 0.59, 0.56);
export function setCharSun(v: THREE.Vector3) { SUN_W.copy(v).normalize(); }
const shadowMats = new Map<string, THREE.MeshBasicMaterial>();
function shadowMat(p: PartTex) {
  let m = shadowMats.get(p.key);
  if (!m) { m = new THREE.MeshBasicMaterial({map: p.tex, alphaTest: 0.5, side: THREE.DoubleSide, colorWrite: false, depthWrite: false}); shadowMats.set(p.key, m); }
  return m;
}
const unit = new THREE.PlaneGeometry(1, 1);
const blobGeo = new THREE.CircleGeometry(1, 28);
const blobMat = new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.26, depthWrite: false});
const mats = new Map<string, THREE.MeshBasicMaterial>();
const TINT = new THREE.Color('#ffffff');
const FAR = 0.74;
/** FACES: heads + face layers take only FACE_LIT of the scene tint (RC faces stay white in every light) */
const FACE_LIT = 0.2, WHITE = new THREE.Color('#ffffff');
const isFace = (k: string) => /^(head|eyes|brows|mouth|acc)/.test(k);
const tintOf = (m: THREE.MeshBasicMaterial, k: string) => { const far = k.endsWith('#far'); if (isFace(k)) m.color.copy(WHITE).lerp(TINT, FACE_LIT).multiplyScalar(far ? 0.93 : 1); else m.color.copy(TINT).multiplyScalar(far ? FAR : 1); };
/** global light tint of all characters (mood: warm store -> blue night) */
export function setCharTint(c: THREE.Color) { TINT.copy(c); mats.forEach((m, k) => tintOf(m, k)); }
/** FACE-AGENT: head + hat cards get the per-frame face light (faceLight.ts): head-centred texture frame, head radii, hat brim */
const BRIM: Record<string, {y: number; R: number}> = {fedora: {y: 0.58, R: 1.42}, boater: {y: 0.58, R: 1.34}, cap: {y: 0.36, R: 1.28}, cloche: {y: 0.32, R: 1.15}};
function faceDims(p: PartTex): FaceDims | null {
  const m = /^(head|hat):([a-z0-9]+):(front|side|back)(\|inkM)?$/.exec(p.key); if (!m) return null;   // v17: mirrored rigs (|inkM) get the face light too
  const who = m[2] as Who, L = LOOKS[who], k = L.headK ?? 1, S = SHAPES[who];
  const brim = m[1] === 'head' && L.hat && m[3] !== 'back' ? BRIM[L.hat] : undefined;
  return {w: p.w, h: p.h, ax: p.ax, ay: p.ay, rx: SK.RX * k * S.w, ry: SK.RY * k * S.h, kind: m[1] as 'head' | 'hat', brim};
}
function mat(p: PartTex, far = false) {
  const k = p.key + (far ? '#far' : ''); let m = mats.get(k);
  if (!m) {
    const fd = faceDims(p);   // FACE-AGENT
    m = fd ? faceMaterial(p.tex, fd, !isFace(k)) as unknown as THREE.MeshBasicMaterial
      : new THREE.MeshBasicMaterial({map: p.tex, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, toneMapped: !isFace(k)});   // FACES: toneMapped off -> no tone-map grey on white faces
    tintOf(m, k); mats.set(k, m);
  }
  return m;
}
const Part: React.FC<{p: PartTex; x?: number; y?: number; z?: number; sx?: number; sy?: number; far?: boolean}> = ({p, x = 0, y = 0, z = 0, sx = 1, sy = 1, far}) => {
  const shadow = React.useContext(ShadowCtx);
  return shadow
    ? <mesh geometry={unit} material={shadowMat(p)} position={[(p.w / 2 - p.ax) * sx + x, (p.ay - p.h / 2) * sy + y, z]} scale={[p.w * sx, p.h * sy, 1]} layers={SHADOW_ONLY} castShadow />
    : <mesh geometry={unit} material={mat(p, far)} position={[(p.w / 2 - p.ax) * sx + x, (p.ay - p.h / 2) * sy + y, z]} scale={[p.w * sx, p.h * sy, 1]} layers={NOINK} />;
};
const IF: React.FC<{t: InkFill; sy?: number; far?: boolean; z?: number}> = ({t, sy = 1, far, z = 0}) => <><Part p={t.ink} sy={sy} far={far} z={z} /><Part p={t.fill} sy={sy} far={far} z={z + 0.0015} /></>;

const ZT: Record<View, {lL: number; lR: number; body: number; aL: number; aR: number; head: number}> = {
  front: {lL: 0, lR: 0.0004, body: 0.012, aL: 0.02, aR: 0.026, head: 0.036},
  side: {lL: -0.009, lR: 0.004, body: 0.012, aL: -0.004, aR: 0.026, head: 0.036},
  back: {lL: 0, lR: 0.0004, body: 0.012, aL: 0.003, aR: 0.006, head: 0.036},
};

export const Character: React.FC<{c: PersonP; f: number; cam: THREE.Vector3; vel?: THREE.Vector3 | null}> = ({c, f, cam, vel}) => {
  const L = LOOKS[c.who], S = L.scale ?? 1, hk = L.headK ?? 1, big = !!L.bigArms;
  const yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]);
  // ---- view from motion relative to the camera: across = side view (facing the way it moves), toward = front, away = back
  let view: View = c.view && c.view !== 'auto' ? c.view : 'front', dir = c.dir ?? 1;
  // passengers ride, they do not walk: the car's speed must not pick their view nor drive a stride
  if (c.inCar) vel = null;
  const sp = vel ? Math.hypot(vel.x, vel.z) : 0;
  if (vel && sp > 0.0015) {
    const vx = (vel.x * Math.cos(yaw) - vel.z * Math.sin(yaw)) / sp, vz = (vel.x * Math.sin(yaw) + vel.z * Math.cos(yaw)) / sp;
    if (!c.view || c.view === 'auto') view = Math.abs(vx) > 0.6 ? 'side' : vz >= 0 ? 'front' : 'back';
    if (c.dir === undefined) dir = vx >= 0 ? 1 : -1;
  }
  if (view !== 'side' && c.dir === undefined) dir = 1;
  const p = computePose({...c, spd: sp * 30}, f, view, dir, cam);   // v3: real ground speed drives the stride
  const side = view === 'side', back = view === 'back', sg = side ? 1 : -1, Z = ZT[view];
  setInkFlip(dir);   // LINE-AGENT: mirrored rigs (dir < 0) get textures whose heavy ink side stays at the screen lower-right
  // ---- textures (cached)
  const thigh = limbTex('leg', SK.T), shin = limbTex('shin', SK.S),   /* SHAPE: tapered lower segments */ foot = footTex(side ? 'side' : 'front', L.shoe ?? '#2a1d1a', L.outfit === 'dress');
  const ua = limbTex(big ? 'bigU' : 'arm', SK.UA, FACE), fa = limbTex(big ? 'bigF' : 'fore', SK.FA, FACE);
  const ex = EXPR[p.expr], eyeK = p.blink && ex.e !== 'closed' && ex.e !== 'happy' ? (ex.e === 'wink' ? 'wink' : 'blink') : ex.e;
  // ---- ground solve: the lower foot stays on the floor
  const drop = (l: Leg) => SK.T * (1 - l[3]) * Math.cos(l[0]) + SK.S * Math.cos(l[0] + l[1]) + SK.FH;
  const hipY = Math.max(drop(p.lL), drop(p.lR)) + p.y;
  const torsoRot = -p.lean + p.tilt;
  const leg = (l: Leg, s: number, x: number, z: number, far: boolean) => (
    <group position={[x, 0, z]} rotation={[0, 0, s * l[0]]}>
      <IF t={thigh} sy={1 - l[3]} far={far} />
      <group position={[0, -SK.T * (1 - l[3]), 0]} rotation={[0, 0, s * l[1]]}>
        <IF t={shin} far={far} />
        <group position={[0, -SK.S, 0]} rotation={[0, 0, -s * (l[0] + l[1]) + s * l[2]]}><IF t={foot} far={far} z={0.0002} /></group>
      </group>
    </group>);
  const arm = (a: Arm, s: number, x: number, z: number, far: boolean, st: number, hand: HandK, basket: boolean) => {
    const ht = handTex(hand, big, FACE), comp = -(torsoRot + s * (a[0] + a[1] + a[2]));
    return (
      <group position={[x, SK.SY * p.tsy + p.sh, z]} rotation={[0, 0, s * a[0]]}>
        <IF t={ua} sy={st} far={far} />
        <group position={[0, -SK.UA * st, 0]} rotation={[0, 0, s * a[1]]}>
          <IF t={fa} sy={st} far={far} />
          <group position={[0, -SK.FA * st, 0]} rotation={[0, 0, s * a[2]]}>
            <IF t={ht} far={far} z={0.0004} />
            {basket && <group rotation={[0, 0, comp + p.swing]}><Part p={basketTex()} z={-0.0012} far={far} /></group>}
          </group>
        </group>
      </group>);
  };
  const shx = side ? [-0.025, 0.02] : [-SK.SX, SK.SX], hipx = side ? [-0.012, 0.012] : [-SK.HX, SK.HX];
  const turn = side ? 1.15 : p.turn, rx = SK.RX * hk, ry = SK.RY * hk;
  const hat = hatTex(c.who, view);
  const drip = (f * 0.004) % 0.09;
  const skel = (<>
      <group scale={[dir * S / Math.sqrt(p.sq), S * p.sq, S]}>
        <group position={[0, hipY, 0]}>
          {leg(p.lL, sg, hipx[0], Z.lL, side)}
          {leg(p.lR, 1, hipx[1], Z.lR, false)}
          <group position={[p.x, 0, 0]} rotation={[0, 0, torsoRot]}>
            <Part p={bodyTex(c.who, view)} z={Z.body} sy={p.tsy} />
            {arm(p.aL, sg, shx[0], Z.aL, side, p.stL, p.hL, false)}
            {arm(p.aR, 1, shx[1], Z.aR, false, p.stR, p.hR, !!c.basket)}
            <group position={[0, SK.NECK * p.tsy + p.sh * 0.6 + p.hy, Z.head]} rotation={[0, 0, p.hd]}>
              <group position={[0, SK.HC * hk, 0]}>
                <Part p={headTex(c.who, view)} />
                {/* FACES: 3/4 turn - features slide up to ~0.16 m*turn toward the look side and compress; eyes sit low and close under the brows */}
                {!back && <group position={[(side ? 0.12 : 0.16) * turn * hk, p.lookY * hk, 0.002]} scale={[hk * (1 - 0.22 * Math.min(1, Math.abs(turn))), hk, 1]}>
                  <Part p={eyesTex(eyeFor(c.who, eyeK), p.look * 2.2)} x={p.look * 0.024} y={-0.004} z={0.001} />
                  <Part p={browsTex(ex.b)} x={p.look * 0.014} y={0.084 + p.brow} z={0.0015} />
                  <Part p={mouthTex(ex.m, p.vis)} x={p.look * 0.016 + (side ? 0.012 : 0)} y={-0.112} z={0.001} />
                  <Part p={accTex(c.who)} z={0.002} />
                </group>}
                {hat && <Part p={hat} y={p.hat} x={side ? 0.01 : 0} z={0.006} />}
                {p.sweat > 0.5 && !back && <Part p={sweatTex()} x={rx * 0.92} y={ry * 0.45 - drip} z={0.008} />}
              </group>
            </group>
          </group>
        </group>
      </group>
  </>);
  const sunYaw = Math.atan2(SUN_W.x, SUN_W.z);   // the shadow card faces the sun (horizontal direction)
  const el = (   // LINE-AGENT: built while setInkFlip(dir) is active, then reset
    <group position={c.p}>
      <group rotation={[0, yaw, 0]}>
      <mesh geometry={blobGeo} material={blobMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} scale={[0.27 * S, 0.15 * S, 1]} />
        {skel}
      </group>
      {!c.inCar && !c.noShadow && <ShadowCtx.Provider value={true}><group rotation={[0, sunYaw, 0]}>{skel}</group></ShadowCtx.Provider>}
    </group>
  );
  setInkFlip(1);   // LINE-AGENT
  return el;
};
