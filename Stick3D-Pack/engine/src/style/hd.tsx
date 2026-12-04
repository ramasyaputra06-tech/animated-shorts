// HD LOOK (v15): converts the toon look to a soft-shaded, detailed "premium 3D" look like the reference
// (smooth PBR shading with specular, image-based ambient light + reflections, thin soft outlines instead of thick ink).
// Mounted automatically inside every Scene (anim.tsx). Toggle with HD_LOOK.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
export const HD_LOOK = true;
// HD_FAST: keep Lambert shading (3x faster on CPU/SwiftShader) and replace the image-based ambient with an equivalent ambient light.
export const HD_FAST = true; const FAST_AMB = 1.9;
// HD_SHINE: in fast mode swap Lambert for Phong so sunlit stone, metal, wood, leaves get specular glints (user request: "mengkilau seperti nyata").
export const HD_SHINE = true;
const CACHE = new WeakMap<THREE.Material, THREE.Material>();
let ENV: THREE.Texture | null = null;
const toStd = (m: THREE.Material): THREE.Material => {
  if (HD_FAST && !HD_SHINE) return m; const hit = CACHE.get(m); if (hit) return hit;
  if (HD_FAST) { // Phong: real sun glints / specular highlights at ~Lambert cost
    const src = m as THREE.MeshLambertMaterial; const hsl = { h: 0, s: 0, l: 0 }; src.color.getHSL(hsl); const nm = src.name || "";
    let spec = 0.22, shin = 26;
    if (src.map) { spec = 0.05; shin = 8; } // billboards / decals: no glare on faces
    else if (nm === "flora-rock") { spec = 0.75; shin = 55; }
    else if (nm === "flora-grass") { spec = 0.18; shin = 18; }
    else if (nm.startsWith("flora-")) { spec = 0.3; shin = 22; } // waxy leaves
    else if (hsl.s < 0.16) { spec = 0.6; shin = 60; } // grey: stone, metal, iron
    else if (hsl.l > 0.75) { spec = 0.4; shin = 40; } // light/painted surfaces
    const s = new THREE.MeshPhongMaterial({ color: src.color, map: src.map ?? null, vertexColors: src.vertexColors, side: src.side, transparent: src.transparent, opacity: src.opacity, alphaTest: src.alphaTest, flatShading: src.flatShading ?? false,
      emissive: src.emissive ?? new THREE.Color(0), emissiveIntensity: src.emissiveIntensity ?? 1, specular: new THREE.Color(spec, spec * 0.97, spec * 0.9), shininess: shin, shadowSide: src.shadowSide ?? undefined });
    s.name = "hd"; CACHE.set(m, s); return s;
  }
  const src = m as THREE.MeshLambertMaterial & THREE.MeshToonMaterial;
  const s = new THREE.MeshStandardMaterial({ color: src.color, map: src.map ?? null, vertexColors: src.vertexColors, side: src.side, transparent: src.transparent, opacity: src.opacity, alphaTest: src.alphaTest, flatShading: (src as THREE.MeshLambertMaterial).flatShading ?? false,
    roughness: 0.48, metalness: 0.05, emissive: (src as THREE.MeshLambertMaterial).emissive ?? new THREE.Color(0), emissiveIntensity: (src as THREE.MeshLambertMaterial).emissiveIntensity ?? 1, shadowSide: src.shadowSide ?? undefined, envMapIntensity: 0.18 });
  s.name = "hd"; CACHE.set(m, s); return s;
};
export const HDify: React.FC = () => {
  const { scene, gl } = useThree();
  useMemo(() => { if (!ENV) { const pm = new THREE.PMREMGenerator(gl); ENV = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); } }, [gl]);
  useLayoutEffect(() => {
    if (!HD_LOOK) return; scene.environment = ENV; (scene as THREE.Scene & { environmentIntensity?: number }).environmentIntensity = 0.18;
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.0; if (HD_FAST && !scene.getObjectByName("hdAmb")) { const al = new THREE.AmbientLight("#c8d4ff", FAST_AMB); al.name = "hdAmb"; scene.add(al); }
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if ((o as unknown as { isLineSegments2?: boolean }).isLineSegments2) { const lm = (o as unknown as { material: LineMaterial }).material; if (!lm.userData.hd) { lm.linewidth = Math.max(0.8, lm.linewidth * 0.32); lm.color.set("#3a2a1e"); lm.transparent = true; lm.opacity = 0.55; lm.userData.hd = 1; } return; }
      if (!mesh.isMesh || !mesh.material) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const out = mats.map((m) => {
        if ((m as THREE.MeshBasicMaterial).isMeshBasicMaterial && m.side === THREE.BackSide) { mesh.visible = false; return m; } // thick ink shells off
        if ((m as THREE.MeshLambertMaterial).isMeshLambertMaterial || (m as THREE.MeshToonMaterial).isMeshToonMaterial) return toStd(m);
        return m; });
      mesh.material = Array.isArray(mesh.material) ? out : out[0];
    });
  });
  return null;
};
