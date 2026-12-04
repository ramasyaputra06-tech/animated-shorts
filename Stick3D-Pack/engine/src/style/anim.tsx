// Shared scene wrapper + motion helpers (from wheeler v5). Reuse in every new video.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { HDify, HD_LOOK } from "./hd";
import { Look, Pose, drawPuppet } from "./puppet";
import { Billboard } from "./toon";
import { seg, lerp, clamp, V3 } from "./kit";

export const FPS = 30, LEAD = 6, TAIL = 8, WALK = 5.9; // v5: walk phase per world unit (no foot sliding with the 58px stride)
export type Ctx = { t: number; f: number };
export type Trans = "ghost" | "zoom" | "flash" | "whip";
export const EIO = Easing.inOut(Easing.cubic);

export const Scene: React.FC<{ start: number; end: number; first?: boolean; trans?: Trans; bg: string; children: (c: Ctx) => React.ReactNode }> = ({ start, end, first, trans = "ghost", bg, children }) => {
  const fps = useVideoConfig().fps, k = fps / FPS; // fps-independent: LEAD/TAIL and the animation clock stay in 30-fps units
  const from = Math.round(start * fps) - (first ? 0 : Math.round(LEAD * k)), dur = Math.round(end * fps) - from + Math.round(TAIL * k);
  return <Sequence from={from} durationInFrames={dur} layout="none"><Inner from={from} first={first} trans={trans} bg={bg} children={children} /></Sequence>;
};
const Inner: React.FC<{ from: number; first?: boolean; trans: Trans; bg: string; children: (c: Ctx) => React.ReactNode }> = ({ from, first, trans, bg, children }) => {
  const fr = useCurrentFrame(), { fps, width: W, height: H } = useVideoConfig(), t = (fr + from) / fps, f = (fr * FPS) / fps; // f = local frame in 30-fps units (puppet/prop clocks)
  const k = first ? 1 : clamp(f / (LEAD + 2)), ke = Easing.out(Easing.cubic)(k);
  const sc = !first && trans === "zoom" ? lerp(1.35, 1, ke) : 1;
  const tx = !first && trans === "whip" ? (1 - ke) * W : 0, blur = !first && trans === "whip" ? (1 - ke) * 14 : 0;
  return (
    <AbsoluteFill style={{ opacity: first || trans === "flash" || trans === "whip" ? 1 : k, transform: `translateX(${tx}px) scale(${sc})`, background: bg, filter: `${HD_LOOK ? "saturate(1.2) contrast(1.05) brightness(1.0)" : "saturate(1.32) contrast(1.07) brightness(1.02)"}${blur > 0.2 ? ` blur(${blur.toFixed(1)}px)` : ""}` }}>
      <ThreeCanvas shadows width={W} height={H} camera={{ fov: 60, position: [0, 2, 8], near: 0.1, far: 400 }} gl={{ antialias: false }}>
        <color attach="background" args={[bg]} />{children({ t, f })}<HDify />
      </ThreeCanvas>
      {!first && trans === "flash" ? <AbsoluteFill style={{ background: "#fff", opacity: 1 - clamp(f / 7) }} /> : null}
    </AbsoluteFill>
  );
};

export type Way = [number, number, number][]; // [t, x, z]
// piecewise-linear walk path; walk phase = distance travelled (no foot sliding)
export function wp(t: number, w: Way) {
  const first = w[0], last = w[w.length - 1];
  if (t <= first[0]) return { x: first[1], z: first[2], d: 0, mv: 0, vel: 0, flip: w.length > 1 && w[1][1] < w[0][1] - 0.01 };
  let d = 0, fl = false;
  for (let i = 0; i < w.length - 1; i++) {
    const [t0, x0, z0] = w[i], [t1, x1, z1] = w[i + 1], L = Math.hypot(x1 - x0, z1 - z0);
    if (Math.abs(x1 - x0) > 0.01) fl = x1 < x0;
    if (t < t1) { const k = (t - t0) / (t1 - t0); return { x: lerp(x0, x1, k), z: lerp(z0, z1, k), d: d + L * k, mv: L > 0.001 ? 1 : 0, vel: L / (t1 - t0), flip: fl }; }
    d += L;
  }
  return { x: last[1], z: last[2], d, mv: 0, vel: 0, flip: fl };
}
export const gait = (r: ReturnType<typeof wp>) => ({ walk: r.d * WALK, speed: r.mv ? clamp(r.vel / 3.2, 0.5, 1.25) : 0, flip: r.flip });
let OFF: HTMLCanvasElement | null = null;
// paint a puppet into any 2D canvas (photos, TV screens, thought bubbles)
export const puppetTo = (c: CanvasRenderingContext2D, look: Look, pose: Pose, x: number, y: number, w: number, h: number, alpha = 1) => {
  if (!OFF) { OFF = document.createElement("canvas"); OFF.width = 256; OFF.height = 384; }
  drawPuppet(OFF.getContext("2d")!, 256, 384, look, pose); c.save(); c.globalAlpha = alpha; c.drawImage(OFF, x, y, w, h); c.restore();
};
export const pop = (t: number, a: number, d = 0.28) => seg(t, a, a + d, Easing.out(Easing.back(2.8)));
export const kf = (t: number, ks: number[][]) => { // [t, ...values] eased keyframes
  if (t <= ks[0][0]) return ks[0].slice(1); for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) { const k = seg(t, ks[i][0], ks[i + 1][0], EIO); return ks[i].slice(1).map((v, j) => lerp(v, ks[i + 1][j + 1], k)); } return ks[ks.length - 1].slice(1);
};
// puppet that can fade out (ghost / vanish) — yaw-only billboard, shadow fades with it
export const FadePerson: React.FC<{ p: V3; h?: number; look: Look; pose: Omit<Pose, "t"> & { t?: number }; f: number; alpha: number; tint?: string }> = ({ p, h = 2.5, look, pose, f, alpha, tint }) => alpha <= 0.01 ? null : (
  <><FadeShadow p={[p[0], 0, p[2]]} r={h * 0.32} o={0.45 * alpha} />
    <Billboard p={p} h={h} draw={(c, W, H) => { drawPuppet(c, W, H, look, { ...pose, t: pose.t ?? f }); if (tint) { c.globalCompositeOperation = "source-atop"; c.fillStyle = tint; c.fillRect(0, 0, W, H); } c.globalCompositeOperation = "destination-in"; c.fillStyle = `rgba(0,0,0,${alpha})`; c.fillRect(0, 0, W, H); c.globalCompositeOperation = "source-over"; }} /></>
);

let SHTEX: THREE.CanvasTexture | null = null;
// contact shadow with variable opacity (one shared texture, no per-frame allocation)
export const FadeShadow: React.FC<{ p: V3; r: number; o: number }> = ({ p, r, o }) => {
  const tex = useMemo(() => { if (SHTEX) return SHTEX; const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!; const rg = g.createRadialGradient(64, 64, 4, 64, 64, 62); rg.addColorStop(0, "rgba(0,0,0,1)"); rg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); SHTEX = new THREE.CanvasTexture(c); return SHTEX; }, []);
  return <mesh position={[p[0], p[1] + 0.02, p[2]]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[r * 2, r * 1.2]} /><meshBasicMaterial map={tex} transparent opacity={o} depthWrite={false} /></mesh>;
};

// smooth acting: moods over time, blended over `blend` seconds (never snaps). keys: [[t, mood], ...]
export const moodAt = (t: number, keys: [number, string][], blend = 0.3): { mood: any; mood2: any; moodK: number } => {
  let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  const cur = keys[i], prev = keys[Math.max(0, i - 1)], k = i === 0 ? 1 : Math.min(1, (t - cur[0]) / blend);
  return { mood: prev[1], mood2: cur[1], moodK: k };
};
// eased value track: [[t, v], ...] smoothstep between keys
export const track = (t: number, keys: [number, number][]) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) if (t < keys[i + 1][0]) { const u = (t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]), e = u * u * (3 - 2 * u); return keys[i][1] + (keys[i + 1][1] - keys[i][1]) * e; } return keys[keys.length - 1][1]; };
export const track2 = (t: number, keys: [number, number, number][]): [number, number] => [track(t, keys.map((k) => [k[0], k[1]])), track(t, keys.map((k) => [k[0], k[2]]))];
