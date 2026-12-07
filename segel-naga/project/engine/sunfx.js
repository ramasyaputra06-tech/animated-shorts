// ===== Sun FX for every lit material: moving cloud shadows (light that "walks" over the world) + wind sway =====
// Usage: sunfx(material, { cloud: true, wind: "grass" | "leaf" | null }); then each frame SUNFX.uTime.value = t.
// Patches are chained, so a material can carry its own onBeforeCompile (rails, terrain) as well: use addPatch().
import * as THREE from "three";

export const SUNFX = {
  uTime: { value: 0 },
  uCloudAmt: { value: 0.42 },     // 0 = no cloud shadows, 0.6 = strong
  uCloudScale: { value: 0.021 },  // 1 / cloud size in metres
  uWind: { value: new THREE.Vector2(1.0, 0.45) }, // drift direction (m/s at scale 1)
  uWindAmp: { value: 1.0 },       // grass / leaf sway strength
};
const NOISE = `
float _sfh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float _sfn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(_sfh(i),_sfh(i+vec2(1.,0.)),f.x),mix(_sfh(i+vec2(0.,1.)),_sfh(i+vec2(1.,1.)),f.x),f.y); }`;
const CLOUD = `uniform float uTime, uCloudAmt, uCloudScale; uniform vec2 uWind; varying vec3 vSFW;${NOISE}
float cloudShade(vec3 w){ vec2 p=w.xz*uCloudScale+uWind*uTime*uCloudScale*2.5; float n=_sfn(p)*0.62+_sfn(p*2.31+vec2(7.1,3.3))*0.38;
  return 1.0-uCloudAmt*smoothstep(0.48,0.72,n); }`;
const WIND = `uniform float uTime, uWindAmp; uniform vec2 uWind;${NOISE}`;

export function addPatch(m, name, fn) {
  const P = (m.userData.patches ||= []); if (P.some((p) => p.name === name)) return m; P.push({ name, fn });
  m.onBeforeCompile = (sh, r) => { for (const p of P) p.fn(sh, r); };
  m.customProgramCacheKey = () => P.map((p) => p.name).join("|");
  return m;
}
function cloudPatch(sh) {
  Object.assign(sh.uniforms, SUNFX);
  sh.vertexShader = "varying vec3 vSFW;\n" + sh.vertexShader.replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvSFW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
  sh.fragmentShader = CLOUD + "\n" + sh.fragmentShader.replace("#include <lights_fragment_begin>", THREE.ShaderChunk.lights_fragment_begin.replace(
    "getDirectionalLightInfo( directionalLight, directLight );", "getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= cloudShade(vSFW);"));
}
// grass: bend by height (blades are built in world space with the root at y = 0)
const GRASS_VS = `vec3 transformed = vec3( position );
  { float h = clamp(position.y / 0.4, 0.0, 1.6); vec2 wp = position.xz;
    float g = sin(uTime*1.7 + wp.x*0.35 + wp.y*0.22) * 0.6 + _sfn(wp*0.15 + uWind*uTime*0.25) * 0.8;
    float f = sin(uTime*5.3 + wp.x*4.1 + wp.y*3.7) * 0.18;
    transformed.xz += normalize(uWind) * (g + f) * 0.075 * uWindAmp * h * h; }`;
// leaves: slow canopy sway that grows with height + fast flutter
const LEAF_VS = `vec3 transformed = vec3( position );
  { vec3 wp = position; float hy = smoothstep(0.6, 4.0, wp.y);
    float s = sin(uTime*1.25 + wp.x*0.21 + wp.z*0.17) * 0.07 + _sfn(wp.xz*0.08 + uWind*uTime*0.2) * 0.05;
    vec3 fl = vec3(sin(uTime*6.7 + wp.x*3.1 + wp.y*5.3), sin(uTime*5.9 + wp.z*4.3) * 0.6, cos(uTime*7.3 + wp.y*4.7 + wp.z*2.9)) * 0.012;
    transformed += (vec3(uWind.x, 0.0, uWind.y) * s * hy + fl) * uWindAmp; }`;
function windPatch(kind) { return (sh) => { Object.assign(sh.uniforms, SUNFX);
  sh.vertexShader = WIND + "\n" + sh.vertexShader.replace("#include <begin_vertex>", kind === "grass" ? GRASS_VS : LEAF_VS); }; }

export function sunfx(m, o = {}) {
  if (o.wind) addPatch(m, "wind-" + o.wind, windPatch(o.wind));
  if (o.cloud !== false && (m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshLambertMaterial)) addPatch(m, "cloud", cloudPatch);
  return m;
}
// depth material that sways like the visible leaves, so the swaying canopy casts a swaying shadow
export function windDepth(kind) { return addPatch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), "wind-" + kind, windPatch(kind)); }
