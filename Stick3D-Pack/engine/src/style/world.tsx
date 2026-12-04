// OPEN-WORLD kit (v9): toon clouds, rolling hills with tree lines, distant coast, gulls, moon, string lights. Use with <fog> for depth haze.
import React from "react";
import { Box, Cyl, Ball, CanvasPlane, INK } from "./toon";
import { V3 } from "./kit";
import { Glow } from "./props";

const rnd = (seed: number) => { let k = seed * 9301 + 49297; return () => { k = (k * 9301 + 49297) % 233280; return k / 233280; }; };
// puffy toon cloud: cluster of lit spheres (sun-side bright, belly shaded by the light rig)
export const Cloud: React.FC<{ p: V3; s?: number; seed?: number; color?: string }> = ({ p, s = 1, seed = 1, color = "#ffffff" }) => {
  // cumulus: big soft dome on top, smaller puffs around, FLAT bottom (base plate), thin outline
  const r = rnd(seed); const n = 6 + Math.floor(r() * 3);
  const puffs = Array.from({ length: n }, (_, i) => { const u = i / (n - 1) - 0.5; const top = 1 - Math.abs(u) * 1.6; return [u * 6.2 + (r() - 0.5) * 0.6, 0.35 + top * 0.9 + r() * 0.3, (r() - 0.5) * 1.0, 0.9 + top * 0.9 + r() * 0.35] as number[]; });
  return <group position={p} scale={s}>{puffs.map(([x, y, z, rr], i) => <Ball key={i} p={[x, y, z]} r={rr} color={color} ink={0.035} s={[1, 0.85, 0.75]} />)}
    <Ball p={[0, 0.15, 0]} r={1} color={color} ink={0.035} s={[3.6, 0.45, 0.9]} /></group>;
};
export const Clouds: React.FC<{ n?: number; seed?: number; area?: [number, number, number, number]; y?: [number, number]; t?: number; drift?: number; color?: string; scale?: number }> = ({ n = 9, seed = 3, area = [-120, 120, -200, -90], y = [26, 48], t = 0, drift = 0.6, color, scale = 1 }) => {
  const r = rnd(seed); return <>{Array.from({ length: n }, (_, i) => { const x = area[0] + r() * (area[1] - area[0]), z = area[2] + r() * (area[3] - area[2]), yy = y[0] + r() * (y[1] - y[0]), sc = (1.5 + r() * 1.4) * scale;
    return <Cloud key={i} p={[x + t * drift, yy, z]} s={sc} seed={seed * 10 + i} color={color} />; })}</>;
};
// low rolling hills on a far coast with dotted tree lines + a lighthouse
export const Coast: React.FC<{ z?: number; seed?: number; green?: [string, string, string]; lighthouse?: boolean; light?: number }> = ({ z = -150, seed = 5, green = ["#5aa84a", "#4a9a3e", "#6fbf55"], lighthouse = true, light = 0 }) => {
  const r = rnd(seed);
  const hills = Array.from({ length: 9 }, (_, i) => ({ x: -140 + i * 34 + (r() - 0.5) * 12, w: 34 + r() * 26, h: 7 + r() * 9, c: green[i % 3] }));
  return (<>{hills.map((h, i) => <React.Fragment key={i}><Ball p={[h.x, -2, z + (i % 2) * 8]} r={1} color={h.c} ink={0.0} s={[h.w, h.h, 14]} />
      {Array.from({ length: 6 }, (_, j) => { const tx = h.x + (r() - 0.5) * h.w * 1.2, th = 2.2 + r() * 1.6; return <group key={j} position={[tx, h.h * 0.55 - 2 + r() * 2, z + (i % 2) * 8 + 9]}><Cyl p={[0, th / 2, 0]} rt={0} rb={1.2} h={th * 1.6} color={j % 2 ? "#2f7a3a" : "#3d8a45"} line={1} /></group>; })}</React.Fragment>)}
    <Box p={[0, -1.6, z + 20]} s={[400, 1.2, 10]} color="#e8d9a8" line={0} />
    {lighthouse ? <group position={[38, 3, z + 14]}><Cyl p={[0, 6, 0]} rt={1.3} rb={2} h={12} color="#f4f4f4" /><Cyl p={[0, 4, 0]} rt={1.75} rb={1.85} h={1.6} color="#d93a3a" line={2} /><Cyl p={[0, 8.5, 0]} rt={1.5} rb={1.6} h={1.6} color="#d93a3a" line={2} /><Box p={[0, 12.8, 0]} s={[2, 1.6, 2]} color="#ffe9a8" line={2} /><Cyl p={[0, 14, 0]} rt={0} rb={1.5} h={1.4} color="#2b3350" line={2} />{light > 0 ? <Glow p={[0, 12.8, 2]} r={10} color="rgba(255,230,160,1)" o={light} /> : null}</group> : null}
  </>);
};
// gulls: flapping V silhouettes (camera-facing)
export const Gulls: React.FC<{ t: number; n?: number; center: V3; spread?: number; seed?: number }> = ({ t, n = 6, center, spread = 12, seed = 2 }) => {
  const r = rnd(seed); return <>{Array.from({ length: n }, (_, i) => { const ph = r() * 6, rad = 3 + r() * spread, sp = 0.2 + r() * 0.25, a = t * sp + ph, p: V3 = [center[0] + Math.cos(a) * rad, center[1] + Math.sin(t * 0.7 + i) * 1.2 + r() * 3, center[2] + Math.sin(a) * rad * 0.5], flap = Math.sin(t * 9 + i * 2);
    return <CanvasPlane key={i} p={p} s={[1.6, 0.8]} px={[96, 48]} face draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(6, H / 2 - flap * 14); c.quadraticCurveTo(W * 0.3, H / 2 - 12 - flap * 6, W / 2, H / 2 + 4); c.quadraticCurveTo(W * 0.7, H / 2 - 12 - flap * 6, W - 6, H / 2 - flap * 14); c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = 2.5; c.stroke(); }} />; })}</>;
};
export const Moon: React.FC<{ p: V3; r?: number }> = ({ p, r = 4 }) => (<><Glow p={p} r={r * 6} color="rgba(170,200,255,1)" o={0.35} /><Glow p={p} r={r * 2.2} color="rgba(220,235,255,1)" o={0.7} />
  <CanvasPlane p={p} s={[r * 2, r * 2]} px={[128, 128]} face draw={(c, W, H) => { c.clearRect(0, 0, W, H); const g = c.createRadialGradient(W * 0.42, H * 0.4, 4, W / 2, H / 2, W / 2); g.addColorStop(0, "#fffdf0"); g.addColorStop(1, "#e6e2c8"); c.fillStyle = g; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 2, 0, 7); c.fill(); c.fillStyle = "rgba(160,160,140,.35)"; for (const [x, y, rr] of [[44, 50, 12], [80, 76, 9], [70, 40, 6], [50, 88, 7]]) { c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill(); } }} /></>);
// string of glowing bulbs between two points with sag
export const StringLights: React.FC<{ a: V3; b: V3; n?: number; sag?: number; t?: number; colors?: string[] }> = ({ a, b, n = 14, sag = 0.8, t = 0, colors = ["#ffd36a", "#ff6b6b", "#6bd0ff", "#7dff8a", "#ffffff"] }) => (
  <>{Array.from({ length: n + 1 }, (_, i) => { const u = i / n, p: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * sag, a[2] + (b[2] - a[2]) * u], col = colors[i % colors.length], tw = 0.75 + 0.25 * Math.sin(t * 3 + i);
    return <React.Fragment key={i}><Ball p={p} r={0.09} color={col} ink={0.02} /><Glow p={p} r={0.7} color={col} o={0.55 * tw} /></React.Fragment>; })}</>
);
