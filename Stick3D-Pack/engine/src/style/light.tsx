// LIGHT FX v1 (sun realism): volumetric beam through a gap, perforated panel that lets sun dots through, rim glints, ground hot-spot, grass tufts.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, CanvasPlane } from "./toon";
import { V3 } from "./kit";
import { Glow } from "./props";

const gradTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = 4; c.height = 256; const g = c.getContext("2d")!; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.15, "rgba(255,255,255,1)"); gr.addColorStop(0.75, "rgba(255,255,255,.8)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); t = new THREE.CanvasTexture(c); return t; }; })();
// light shaft from `from` to `to` (world), rectangular cross-section w x d, soft layered edges, drifting dust inside
export const LightBeam: React.FC<{ from: V3; to: V3; w: number; d?: number; color?: string; o?: number; t?: number; dust?: number }> = ({ from, to, w, d = w, color = "#ffe6b0", o = 0.16, t = 0, dust = 18 }) => {
  const dir = new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]), L = dir.length();
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize()), [from.join(), to.join()]);
  const mid: V3 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
  const tex = gradTex();
  return (<>
    <group position={mid} quaternion={q}>
      {[1, 0.75, 0.5].map((k, i) => <mesh key={i} rotation={[0, Math.PI / 4, 0]}><cylinderGeometry args={[w * 0.72 * k * 1.15, w * 0.72 * k, L, 4, 1, true]} /><meshBasicMaterial map={tex} color={color} transparent opacity={o * (i + 1) * 0.6} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh>)}
    </group>
    {Array.from({ length: dust }, (_, i) => { const u = ((i * 0.618 + t * 0.03) % 1), sx = Math.sin(i * 12.9 + t * 0.4) * 0.4, sz = Math.cos(i * 7.3 + t * 0.3) * 0.4;
      return <Glow key={i} p={[lerp3(from, to, u, 0) + sx * w, lerp3(from, to, u, 1) + Math.sin(t + i) * 0.1, lerp3(from, to, u, 2) + sz * d]} r={0.07} color="rgba(255,245,210,1)" o={0.9} />; })}
  </>);
};
const lerp3 = (a: V3, b: V3, u: number, j: number) => a[j] + (b[j] - a[j]) * u;
// bright sunlit patch on the ground (bloom hot-spot) — put where the beam lands
export const HotSpot: React.FC<{ p: V3; s: [number, number]; o?: number; color?: string; rotY?: number }> = ({ p, s, o = 0.55, color = "255,226,160", rotY = 0 }) => (
  <CanvasPlane p={[p[0], p[1] + 0.03, p[2]]} rot={[-Math.PI / 2, 0, rotY]} s={s} px={[128, 128]} additive draw={(c, W, H) => { c.clearRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H / 2, 2, W / 2, H / 2, W / 2); g.addColorStop(0, `rgba(${color},${o})`); g.addColorStop(1, `rgba(${color},0)`); c.fillStyle = g; c.fillRect(0, 0, W, H); }} />
);
// panel with real holes: sun passes through and paints light dots on the ground (shadow map + alpha)
export const PerfPanel: React.FC<{ p: V3; s: [number, number]; rot?: V3; color?: string; cols?: number; rows?: number; hole?: number }> = ({ p, s, rot = [0, 0, 0], color = "#c9a26a", cols = 12, rows = 9, hole = 0.32 }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 384; c.height = Math.round(384 * s[1] / s[0]); const g = c.getContext("2d")!; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = "rgba(0,0,0,.14)"; g.lineWidth = 3; for (let x = 10; x < c.width; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 8, c.height); g.stroke(); }
    const cw = c.width / cols, ch = c.height / rows; g.fillStyle = "rgba(40,24,10,1)";
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { g.beginPath(); g.arc((i + 0.5) * cw, (j + 0.5) * ch, Math.min(cw, ch) * hole * 0.62, 0, 7); g.fill(); }
    g.globalCompositeOperation = "destination-out"; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { g.beginPath(); g.arc((i + 0.5) * cw, (j + 0.5) * ch, Math.min(cw, ch) * hole * 0.5, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }, [color, cols, rows, hole]);
  const depth = useMemo(() => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 }), [tex]);
  return <mesh position={p} rotation={rot} castShadow receiveShadow customDepthMaterial={depth}><planeGeometry args={s} /><meshLambertMaterial map={tex} alphaTest={0.5} side={THREE.DoubleSide} /></mesh>;
};
// sparkle/glint on a sunlit edge (lens-style star)
export const Glint: React.FC<{ p: V3; r?: number; o?: number }> = ({ p, r = 0.6, o = 1 }) => (
  <CanvasPlane p={p} s={[r * 2, r * 2]} px={[128, 128]} face additive draw={(c, W, H) => { c.clearRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H / 2, 1, W / 2, H / 2, W / 2); g.addColorStop(0, `rgba(255,250,225,${o})`); g.addColorStop(0.25, `rgba(255,230,160,${0.5 * o})`); g.addColorStop(1, "rgba(255,200,120,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = `rgba(255,250,230,${0.8 * o})`; c.lineWidth = 2; c.beginPath(); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.moveTo(W / 2, H * 0.2); c.lineTo(W / 2, H * 0.8); c.stroke(); }} />
);
// bright rim line along a sunlit edge (from a to b)
export const RimEdge: React.FC<{ a: V3; b: V3; o?: number }> = ({ a, b, o = 0.8 }) => (<>{Array.from({ length: 6 }, (_, i) => { const u = i / 5; return <Glow key={i} p={[a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]} r={0.35} color="rgba(255,236,190,1)" o={o * (0.6 + 0.4 * Math.sin(u * 3.14))} />; })}</>);
// grass tufts (crossed cards) scattered in an area, lit-looking gradient blades
export const Grass: React.FC<{ area: [number, number, number, number]; n?: number; seed?: number; h?: number; skip?: [number, number, number, number] }> = ({ area, n = 60, seed = 3, h = 0.7, skip }) => {
  const tex = useMemo(() => { const c = document.createElement("canvas"); c.width = 128; c.height = 128; const g = c.getContext("2d")!; let k = seed * 31; const r = () => { k = (k * 9301 + 49297) % 233280; return k / 233280; };
    for (let i = 0; i < 26; i++) { const x = 10 + r() * 108, l = 50 + r() * 75, gr = g.createLinearGradient(0, 128, 0, 128 - l); gr.addColorStop(0, "#1f5a1a"); gr.addColorStop(1, r() > 0.5 ? "#a8e05a" : "#6fbf3a"); g.strokeStyle = gr; g.lineWidth = 3 + r() * 2; g.beginPath(); g.moveTo(x, 128); g.quadraticCurveTo(x + (r() - 0.5) * 20, 128 - l * 0.6, x + (r() - 0.5) * 36, 128 - l); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }, [seed]);
  let k = seed * 17; const r = () => { k = (k * 9301 + 49297) % 233280; return k / 233280; };
  return (<>{Array.from({ length: n }, (_, i) => { const x = area[0] + r() * (area[1] - area[0]), z = area[2] + r() * (area[3] - area[2]), s = h * (0.7 + r() * 0.6), ry = r() * 3;
    if (skip && x > skip[0] && x < skip[1] && z > skip[2] && z < skip[3]) return null;
    return <group key={i} position={[x, s / 2, z]} rotation={[0, ry, 0]}>{[0, Math.PI / 2].map((a) => <mesh key={a} rotation={[0, a, 0]} receiveShadow><planeGeometry args={[s * 1.3, s]} /><meshLambertMaterial map={tex} alphaTest={0.4} side={THREE.DoubleSide} /></mesh>)}</group>; })}</>);
};
void Box;
