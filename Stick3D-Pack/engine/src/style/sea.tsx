// Sea / ship kit (mary-celeste). Ocean, sky, ship exterior, deck rail, wheel, mast+sail, barrels, crates, lantern, lifeboat, fog.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, Cyl, Ball, CanvasPlane, INK } from "./toon";
import { V3 } from "./kit";
import { Glow } from "./props";
import { Extrude } from "./extra";

const ramp = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();

export const Sky: React.FC<{ top: string; bottom: string; z?: number; y?: number; k?: number; sun?: { x: number; y: number; r: number; color: string } }> = ({ top, bottom, z = -120, y = 30, k = 1, sun }) => {
  const tex = useMemo(() => { const cv = document.createElement("canvas"); cv.width = 64; cv.height = 256; const c = cv.getContext("2d")!; const g = c.createLinearGradient(0, 0, 0, 256); const mid = new THREE.Color(top).lerp(new THREE.Color(bottom), 0.45).getStyle(); g.addColorStop(0, top); g.addColorStop(0.18, top); g.addColorStop(0.46, mid); g.addColorStop(0.64, bottom); g.addColorStop(1, bottom); c.fillStyle = g; c.fillRect(0, 0, 64, 256);
    if (sun) { c.fillStyle = sun.color; c.beginPath(); c.ellipse(64 * sun.x, 256 * sun.y, sun.r, sun.r * 4, 0, 0, 7); c.fill(); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }, [top, bottom]);
  // sky ignores fog (fog used to wash it to beige) and tone mapping
  return <mesh position={[0, y, z]}><planeGeometry args={[420 * k, 160 * k]} /><meshBasicMaterial map={tex} fog={false} toneMapped={false} /></mesh>;
};
// animated ocean: tiled wave texture scrolling (no geometry cost)
export const Ocean: React.FC<{ t: number; a?: string; b?: string; foam?: string; y?: number; speed?: number }> = ({ t, a = "#1f5f8f", b = "#2a75a8", foam = "rgba(255,255,255,.55)", y = 0, speed = 1 }) => {
  const tex = useMemo(() => {
    const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d")!; g.fillStyle = a; g.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) { const yy = r * 32 + 10; g.strokeStyle = b; g.lineWidth = 9; g.beginPath(); for (let x = -10; x <= 266; x += 8) { const v = yy + Math.sin((x + r * 40) / 256 * Math.PI * 4) * 6; x < 0 ? g.moveTo(x, v) : g.lineTo(x, v); } g.stroke();
      g.strokeStyle = foam; g.lineWidth = 3; g.beginPath(); const x0 = (r * 83) % 256; g.moveTo(x0, yy - 4); g.quadraticCurveTo(x0 + 18, yy - 12, x0 + 36, yy - 4); g.stroke(); }
    const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(60, 60); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
  }, [a, b, foam]);
  tex.offset.set(t * 0.011 * speed, t * 0.03 * speed);
  return <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[600, 600]} /><meshBasicMaterial map={tex} /></mesh>;
};
export const Fog: React.FC<{ t: number; n?: number; area: [number, number, number]; o?: number; z0?: number; color?: string; r?: number }> = ({ t, n = 12, area, o = 0.35, z0 = 0, color = "rgba(235,240,245,1)", r = 5 }) => (
  <>{Array.from({ length: n }, (_, i) => <Glow key={i} p={[Math.sin(i * 12.9) * area[0] + Math.sin(t * 0.3 + i) * 1.2, 1.2 + ((i * 0.37) % 1) * area[1], z0 + Math.cos(i * 7.7) * area[2]]} r={r * (0.7 + ((i * 0.53) % 1) * 0.6)} color={color} o={o} />)}</>
);
export const Barrel: React.FC<{ p: V3; s?: number; color?: string; rot?: V3; label?: string }> = ({ p, s = 1, color = "#9a5a2a", rot, label }) => (
  <group position={p} scale={s} rotation={rot}>
    <Cyl p={[0, 0.55, 0]} rt={0.4} rb={0.4} h={1.1} color={color} line={2} /><Cyl p={[0, 0.55, 0]} rt={0.44} h={0.5} color={color} line={2} />
    <Cyl p={[0, 0.2, 0]} rt={0.42} h={0.07} color="#3b2a1e" line={1} /><Cyl p={[0, 0.9, 0]} rt={0.42} h={0.07} color="#3b2a1e" line={1} />
    {label ? <CanvasPlane p={[0, 0.55, 0.45]} s={[0.6, 0.28]} px={[120, 56]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#1b1208"; c.font = "900 30px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, W / 2, H / 2 + 2); }} /> : null}
  </group>
);
export const Crate: React.FC<{ p: V3; s?: [number, number, number]; color?: string; label?: string; rotY?: number }> = ({ p, s = [1.1, 0.9, 0.9], color = "#b07a40", label, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}><Box p={[0, s[1] / 2, 0]} s={s} color={color} line={3} /><Box p={[0, s[1] / 2, s[2] / 2 + 0.01]} s={[s[0] * 0.9, 0.06, 0.02]} color="#6b4a2b" line={1} rot={[0, 0, 0.6]} />
    {label ? <CanvasPlane p={[0, s[1] / 2, s[2] / 2 + 0.03]} s={[s[0] * 0.8, s[1] * 0.4]} px={[200, 80]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = "#1b1208"; c.font = "900 44px Inter, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, W / 2, H / 2 + 3); }} /> : null}</group>
);
export const Lantern: React.FC<{ p: V3; on?: number; s?: number }> = ({ p, on = 1, s = 1 }) => (
  <group position={p} scale={s}><Box p={[0, 0, 0]} s={[0.32, 0.42, 0.32]} color="#ffd36a" line={2} /><Box p={[0, 0.26, 0]} s={[0.38, 0.08, 0.38]} color="#2b2218" line={2} /><Box p={[0, -0.24, 0]} s={[0.38, 0.06, 0.38]} color="#2b2218" line={2} /><Cyl p={[0, 0.38, 0]} rt={0.1} h={0.12} color="#2b2218" line={1} />
    {on > 0 ? <><Glow p={[0, 0, 0.2]} r={2.2} color="rgba(255,200,110,1)" o={0.7 * on} /><pointLight position={[0, 0, 0.3]} intensity={12 * on} distance={12} decay={1.1} color="#ffb860" /></> : null}</group>
);
// deck rail along x (z fixed)
export const Rail: React.FC<{ x0: number; x1: number; z: number; y?: number; h?: number; color?: string }> = ({ x0, x1, z, y = 0, h = 1.0, color = "#6b4a2b" }) => {
  const n = Math.max(2, Math.round((x1 - x0) / 1.3));
  return (<>{Array.from({ length: n + 1 }, (_, i) => <Box key={i} p={[x0 + ((x1 - x0) * i) / n, y + h / 2, z]} s={[0.14, h, 0.14]} color={color} line={2} />)}<Box p={[(x0 + x1) / 2, y + h, z]} s={[x1 - x0 + 0.2, 0.16, 0.24]} color={color} line={2} /><Box p={[(x0 + x1) / 2, y + h * 0.45, z]} s={[x1 - x0, 0.08, 0.1]} color={color} line={1} /></>);
};
export const ShipWheel: React.FC<{ p: V3; spin: number; rotY?: number; s?: number }> = ({ p, spin, rotY = 0, s = 1 }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}>
    <Box p={[0, -0.8, -0.2]} s={[0.3, 1.6, 0.3]} color="#5a3a22" line={2} />
    <group rotation={[0, 0, spin]}>
      <mesh><torusGeometry args={[0.8, 0.07, 8, 28]} /><meshToonMaterial color="#9a5a2a" gradientMap={ramp} /></mesh><mesh><torusGeometry args={[0.8, 0.11, 8, 28]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
      {Array.from({ length: 8 }, (_, i) => <Box key={i} p={[0, 0, 0]} s={[2.1, 0.07, 0.07]} rot={[0, 0, (i * Math.PI) / 8]} color="#9a5a2a" line={1} />)}<Cyl p={[0, 0, 0]} rt={0.16} h={0.2} color="#c9a24a" rot={[Math.PI / 2, 0, 0]} line={2} />
    </group>
  </group>
);
export const Sail: React.FC<{ p: V3; s: [number, number]; t: number; torn?: boolean; color?: string; rotY?: number }> = ({ p, s, t, torn, color = "#efe6cf", rotY = 0 }) => (
  <CanvasPlane double p={p} rot={[0, rotY, 0]} s={s} px={[Math.round(s[0] * 40), Math.round(s[1] * 40)]} draw={(c, W, H) => {
    c.clearRect(0, 0, W, H); const b = Math.sin(t * 1.3) * W * 0.03; c.fillStyle = color; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(4, 4); c.lineTo(W - 4, 4);
    if (torn) { c.lineTo(W - 8 + b, H * 0.55); c.lineTo(W * 0.8, H * 0.62); c.lineTo(W * 0.72 + b, H * 0.9); c.lineTo(W * 0.4, H * 0.7); c.lineTo(W * 0.25 + b, H - 6); c.lineTo(8, H * 0.6); } else { c.quadraticCurveTo(W - 4 + b * 2, H / 2, W - 10, H - 6); c.lineTo(10, H - 6); c.quadraticCurveTo(4 + b * 2, H / 2, 4, 4); }
    c.closePath(); c.fill(); c.stroke(); c.strokeStyle = "rgba(0,0,0,.15)"; c.lineWidth = 2; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(W * i / 5, 8); c.lineTo(W * i / 5 + b, H * 0.55); c.stroke(); }
  }} />
);
// brigantine exterior, bow at +x, waterline y=0, deck at y=2.5. Name board on the stern (-x).
export const Ship: React.FC<{ p: V3; t: number; rotY?: number; s?: number; name?: string; boats?: number; torn?: boolean; roll?: number; caustics?: boolean }> = ({ p, t, rotY = 0, s = 1, name = "MARY CELESTE", boats = 0, torn = true, roll = 1, caustics = true }) => (
  <group position={p} rotation={[Math.sin(t * 0.8) * 0.03 * roll, rotY, Math.sin(t * 0.6 + 1) * 0.02 * roll]} scale={s}>
    <Extrude pts={[[-8.4, 2.7], [8.8, 2.7], [10.6, 3.3], [9.4, 0.6], [7.6, -1.6], [-7.2, -1.6], [-8.6, 0.4]]} depth={4.2} color="#3b2a1e" line={4} />
    <Box p={[0.6, 2.3, 2.12]} s={[18, 0.35, 0.04]} color="#e8dcc0" line={2} /><Box p={[0.6, 2.3, -2.12]} s={[18, 0.35, 0.04]} color="#e8dcc0" line={2} />
    <Box p={[0.6, 2.72, 0]} s={[18.6, 0.1, 4.0]} color="#b08a5a" line={2} /><Box p={[-5.6, 3.5, 0]} s={[3.0, 1.5, 2.8]} color="#7a5232" line={3} /><Box p={[-5.6, 4.3, 0]} s={[3.3, 0.18, 3.1]} color="#5a3a22" line={2} />
    {[-2.0, 3.6].map((x, i) => <React.Fragment key={x}><Cyl p={[x, 9.0, 0]} rt={0.14} rb={0.2} h={12.6} color="#6b4a2b" line={2} />
      {[6.0, 9.2, 12.0].map((y, j) => <Box key={y} p={[x, y, 0]} s={[0.12, 0.12, 4.6 - j * 1.1]} rot={[0, 0.7, 0]} color="#5a3a22" line={2} />)}
      <Sail p={[x + 0.12, 7.6, 0]} s={[4.2, 3.0]} t={t + i} torn={torn} rotY={Math.PI / 2 + 0.7} /><Sail p={[x + 0.12, 10.6, 0]} s={[3.2, 2.4]} t={t + i + 2} torn={torn && i === 1} rotY={Math.PI / 2 + 0.7} /></React.Fragment>)}
    <Cyl p={[11.4, 3.9, 0]} rt={0.06} rb={0.14} h={4.0} color="#6b4a2b" rot={[0, 0, -1.2]} line={2} />
    <CanvasPlane p={[-8.62, 1.7, 0]} rot={[0, -Math.PI / 2, 0]} s={[3.6, 0.8]} px={[540, 120]} frame="#c9a24a" draw={(c, W, H) => { c.fillStyle = "#14233d"; c.fillRect(0, 0, W, H); c.fillStyle = "#ffd36a"; c.font = "900 70px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(name, W / 2, H / 2 + 4); }} />
    {Array.from({ length: boats }, (_, i) => <Lifeboat key={i} p={[-6.5, 3.6, 2.6]} s={0.7} />)}
    {caustics ? <><Caustics p={[0.4, 0.75, 2.14]} s={[17, 1.6]} t={t + 2} o={0.55} /><Caustics p={[0.4, 0.75, -2.14]} s={[17, 1.6]} t={t + 5} rot={[0, Math.PI, 0]} o={0.55} /><Caustics p={[-8.66, 0.7, 0]} s={[4.0, 1.4]} t={t + 7} rot={[0, -Math.PI / 2, 0]} o={0.55} /></> : null}
  </group>
);
export const Lifeboat: React.FC<{ p: V3; s?: number; rotY?: number; color?: string }> = ({ p, s = 1, rotY = 0, color = "#ece3cf" }) => (
  <group position={p} scale={s} rotation={[0, rotY, 0]}>
    <Extrude pts={[[-2.0, 0.8], [2.0, 0.8], [2.4, 1.0], [1.6, 0.0], [-1.6, 0.0], [-2.4, 1.0]]} depth={1.5} color={color} line={3} />
    <Box p={[0, 0.82, 0]} s={[4.0, 0.08, 1.3]} color="#7a5232" line={1} />{[-0.9, 0.4].map((x) => <Box key={x} p={[x, 0.7, 0]} s={[0.3, 0.08, 1.4]} color="#5a3a22" line={1} />)}
  </group>
);
export const Rope: React.FC<{ a: V3; b: V3; r?: number; color?: string }> = ({ a, b, r = 0.03, color = "#c9a878" }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), e = new THREE.Euler().setFromQuaternion(q);
  return <Cyl p={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rt={r} h={L} color={color} line={1} rot={[e.x, e.y, e.z]} />;
};
export const Coil: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}><Cyl p={[0, 0.08, 0]} rt={0.5} h={0.16} color="#c9a878" line={2} /><Cyl p={[0, 0.22, 0]} rt={0.38} h={0.14} color="#b89868" line={2} /></group>);

// visible sun: disc + soft halo far away, plus a glittering sun path on the water toward the camera
export const SunDisc: React.FC<{ p: V3; r?: number; color?: string; halo?: string }> = ({ p, r = 3, color = "#fff6d8", halo = "rgba(255,214,140,1)" }) => (
  <><Glow p={p} r={r * 9} color={halo} o={0.35} /><Glow p={p} r={r * 3.5} color={halo} o={0.6} /><Glow p={p} r={r * 1.4} color="rgba(255,252,235,1)" o={1} /><Ball p={p} r={r * 0.5} color={color} ink={0} /></>
);
export const SunGlint: React.FC<{ t: number; x?: number; z0?: number; z1?: number; w?: number; color?: string; y?: number }> = ({ t, x = 0, z0 = -90, z1 = 6, w = 10, color = "255,236,180", y = 0.03 }) => (
  <CanvasPlane p={[x, y, (z0 + z1) / 2]} rot={[-Math.PI / 2, 0, 0]} s={[w, z1 - z0]} px={[128, 512]} additive draw={(c, W, H) => {
    c.clearRect(0, 0, W, H); for (let i = 0; i < 140; i++) { const yy = ((i * 97) % H), sp = 0.25 + (yy / H) * 0.75, xx = W / 2 + Math.sin(i * 12.9) * W * 0.45 * sp, tw = 0.5 + 0.5 * Math.sin(t * 4 + i * 1.7);
      c.fillStyle = `rgba(${color},${0.75 * tw * (1 - Math.abs(xx - W / 2) / (W / 2))})`; c.fillRect(xx - 3 * sp, yy, 7 * sp + 1, 2 + sp * 2); } }} />
);

/* ---------- REAL WATER v1: mirror reflections + sun glitter (three Water shader) + caustics ---------- */
import { Water } from "three/examples/jsm/objects/Water.js";
let WNORM: THREE.CanvasTexture | null = null;
// procedural tileable wave normal map (no image download)
const waterNormals = () => {
  if (WNORM) return WNORM; const N = 256, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d")!; const img = g.createImageData(N, N);
  const h = (x: number, y: number) => { const u = (x / N) * Math.PI * 2, v = (y / N) * Math.PI * 2; return Math.sin(u * 3 + Math.sin(v * 2) * 1.3) * 0.5 + Math.sin(v * 5 + u * 2) * 0.35 + Math.sin(u * 7 - v * 4) * 0.22 + Math.sin(u * 11 + v * 9 + Math.sin(u * 3)) * 0.12 + Math.sin(v * 17 - u * 13) * 0.07; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = h(x + 1, y) - h(x - 1, y), dy = h(x, y + 1) - h(x, y - 1); let nx = -dx * 2.2, ny = -dy * 2.2, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l; const i = (y * N + x) * 4; img.data[i] = (nx * 0.5 + 0.5) * 255; img.data[i + 1] = (ny * 0.5 + 0.5) * 255; img.data[i + 2] = (nz * 0.5 + 0.5) * 255; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0); WNORM = new THREE.CanvasTexture(c); WNORM.wrapS = WNORM.wrapT = THREE.RepeatWrapping; return WNORM;
};
// sun: direction the sunlight comes FROM (same vector you give <Lights sun>). Reflects everything above it (ships, sky, sun disc).
export const RealOcean: React.FC<{ t: number; sun: V3; color?: string; sunColor?: string; y?: number; distortion?: number; size?: number; alpha?: number; mirror?: number; body?: number }> = ({ t, sun, color = "#0a2e48", sunColor = "#fff2d0", y = 0, distortion = 3.4, size = 2.4, alpha = 1, mirror = 0.9, body = 0.45 }) => {
  const water = useMemo(() => { const w = new Water(new THREE.PlaneGeometry(800, 800), { textureWidth: 512, textureHeight: 512, waterNormals: waterNormals(), sunDirection: new THREE.Vector3(...sun).normalize(), sunColor: new THREE.Color(sunColor).getHex(), waterColor: new THREE.Color(color).getHex(), distortionScale: distortion, fog: false, alpha }); w.rotation.x = -Math.PI / 2;
    const m = w.material as THREE.ShaderMaterial; // less mirror, deeper water body, sun glitter always added on top
    m.fragmentShader = m.fragmentShader.replace("float rf0 = 0.3;", "float rf0 = 0.05;").replace("vec3 scatter = max( 0.0, dot( surfaceNormal, eyeDirection ) ) * waterColor;", `vec3 scatter = (${body.toFixed(2)} + 0.55 * max( 0.0, dot( surfaceNormal, eyeDirection ) )) * waterColor;`)
      .replace("reflectionSample * 0.9", `reflectionSample * ${mirror.toFixed(2)}`)
      .replace("vec3 outgoingLight = albedo;", "vec3 outgoingLight = albedo + specularLight * sunColor * 0.9;"); m.needsUpdate = true; return w; }, [sun.join(), color, sunColor, distortion, alpha, mirror, body]);
  water.position.y = y; (water.material as THREE.ShaderMaterial).uniforms.time.value = t * 0.6; (water.material as THREE.ShaderMaterial).uniforms.size.value = size;
  const foam = useMemo(() => { const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d")!; g.clearRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) { const yy = r * 32 + 10, x0 = (r * 83) % 256; g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, yy); g.quadraticCurveTo(x0 + 18, yy - 9, x0 + 38, yy); g.stroke(); g.beginPath(); g.moveTo((x0 + 140) % 256, yy + 14); g.quadraticCurveTo((x0 + 150) % 256, yy + 8, (x0 + 162) % 256, yy + 14); g.stroke(); }
    const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(70, 70); tx.anisotropy = 8; return tx; }, []);
  foam.offset.set(t * 0.008, t * 0.022);
  return <><primitive object={water} /><mesh position={[0, y + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[800, 800]} /><meshBasicMaterial map={foam} transparent opacity={0.28} depthWrite={false} /></mesh></>;
};
// dancing caustic light reflected from the water onto a surface (hull side, pier, rocks). Place it just in front of the surface.
export const Caustics: React.FC<{ p: V3; s: [number, number]; t: number; rot?: V3; o?: number; color?: string; fadeUp?: boolean }> = ({ p, s, t, rot, o = 0.55, color = "255,244,200", fadeUp = true }) => (
  <CanvasPlane p={p} s={s} rot={rot} px={[192, Math.max(32, Math.round(192 * s[1] / s[0]))]} additive draw={(c, W, H) => {
    const img = c.createImageData(W, H), [R, G, B] = color.split(",").map(Number);
    for (let y = 0; y < H; y++) { const fy = fadeUp ? Math.pow(1 - y / H, 0.0) * (y / H) : 1; for (let x = 0; x < W; x++) {
      const u = x / W * 9, v = y / H * 9 * (H / W) * 1.6; const a = Math.sin(u + Math.sin(v * 1.3 + t * 1.7) * 1.4 + t * 0.9), b = Math.sin(v * 1.1 + Math.sin(u * 1.5 - t * 1.3) * 1.5 - t * 1.1), cc = Math.sin((u + v) * 0.8 + Math.sin(u - t) + t * 0.7);
      const k = Math.pow(Math.max(0, 1 - Math.abs(a + b + cc) * 0.9), 5) * fy; const i = (y * W + x) * 4; img.data[i] = R; img.data[i + 1] = G; img.data[i + 2] = B; img.data[i + 3] = Math.min(255, k * 255 * o * 2); } }
    c.putImageData(img, 0, 0); }} />
);
