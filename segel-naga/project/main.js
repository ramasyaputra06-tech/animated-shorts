// ===== "Hadiah Kotak Kayu": 3D stickmen in a Chinese-drama mansion at night (three.js r187) =====
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { V, hexL, srand, rr, Geo } from "./lib/geo.js";
import * as ENV from "./world/environment.js";
import { OUTFIT, guestOutfit, faceTraits } from "./characters/stickmanCanvas.js";
import { M, mansionTextures, buildMansion, buildMansionTrees, buildMountains, mansionGroundAt } from "./world/mansion.js";
import { makeStick3D } from "./characters/stickman3d.js";
import { SUNFX, sunfx, addPatch, windDepth } from "./engine/sunfx.js";
import { INV_ACES, FS_QUAD_VS } from "./engine/shaders.js";

const STORY = await (await fetch("./story/shots.json")).json();
// optional voice loudness envelope (scripts/voice_env.py) -> real lip-sync; without it mouths follow the word timings
const VENV = await fetch("./story/voice_env.json").then((r) => (r.ok ? r.json() : null)).catch(() => null);
const CHAR_MODE = STORY.charMode || "3d";      // "3d" = lit PBR stickmen (default) | "2d" = classic canvas billboards
const QA = (window.QA = { char: [], cam: [], near: [], occl: [], ground: [], reach: [], now: 0 }); // penetration report (scripts/qa_clip.mjs reads it)
const W = STORY.width, H = STORY.height, FPS = STORY.fps;
const QS = new URLSearchParams(location.search), NOCAP = QS.has("nocap"), FORCE_SHOT = QS.get("shot");
// ---- lighting presets (MASTER_PROMPT section 5) ----
const PRESETS = {
  day: { sun: "#FFF4E0", sunI: 3.2, elev: 55, azim: 35, hemiSky: "#9CC3FF", hemiGnd: "#6E8F4A", hemiI: 0.9, exposure: 1.05, bloom: [0.35, 0.4], fog: ["#A9C3E2", 60, 400],
    sky: ["#2966C8", "#3476CE", "#96B1D7"], sat: 1.1, tint: "#FFFFFF", night: 0, sunGlow: 1, cov: 0.5, cloudLit: "#FFFFFF", cloudShade: "#AEBBD0", cloudAmt: 1, gnd: "#6F8048", env: 0.85 },
  hot: { sun: "#FFE6C0", sunI: 3.7, elev: 62, azim: 30, hemiSky: "#B4CCF0", hemiGnd: "#8A8A4A", hemiI: 0.95, exposure: 1.08, bloom: [0.45, 0.45], fog: ["#C9D2DA", 55, 380],
    sky: ["#1F5CC4", "#3C7ED0", "#C2C9C8"], sat: 1.14, tint: "#FFF6EC", night: 0, sunGlow: 1.6, cov: 0.58, cloudLit: "#FFFBF2", cloudShade: "#B9C0CC", cloudAmt: 1, gnd: "#8A8650", env: 0.85 },
  night: { sun: "#9FB4FF", sunI: 1.2, elev: 20, azim: 200, hemiSky: "#4A64B0", hemiGnd: "#2A3048", hemiI: 1.3, exposure: 1.0, bloom: [0.55, 0.5], fog: ["#1C2947", 30, 220],
    sky: ["#0C0F1D", "#1F3777", "#405A9F"], sat: 1.05, tint: "#C4CDEC", night: 1, sunGlow: 0, cov: 0.56, cloudLit: "#5A6A98", cloudShade: "#1C2440", cloudAmt: 0.55, gnd: "#1E2438", env: 0.7 },
};
const dirOf = (P) => { const el = P.elev * Math.PI / 180, az = P.azim * Math.PI / 180; return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize(); };
for (const [k, P] of Object.entries(PRESETS)) { P.dir = dirOf(P); P.key = k; }

// ---- renderer ----
const canvas = document.getElementById("c");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
await document.fonts.load("900 100px Montserrat");
ENV.setTexMaker((c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; });
const TX = ENV.makeTextures();
// normal maps derived from the painted textures (luminance = height, Sobel, wrap-around)
const NRM = new Map();
function nrm(tex, str = 2) { const key = tex.uuid + str; if (NRM.has(key)) return NRM.get(key);
  const c = tex.image, w = c.width, h = c.height, src = c.getContext("2d").getImageData(0, 0, w, h).data, L = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) L[i] = (src[i * 4] * 0.3 + src[i * 4 + 1] * 0.59 + src[i * 4 + 2] * 0.11) / 255;
  const o = document.createElement("canvas"); o.width = w; o.height = h; const og = o.getContext("2d"), im = og.createImageData(w, h), sc = str * w / 512;
  const at = (x, y) => L[((y + h) % h) * w + ((x + w) % w)];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1));
    const dy = (at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1));
    let nx = -dx * sc * 0.25, ny = dy * sc * 0.25, nz = 1; const l = Math.hypot(nx, ny, nz); const k = (y * w + x) * 4;
    im.data[k] = (nx / l * 0.5 + 0.5) * 255; im.data[k + 1] = (ny / l * 0.5 + 0.5) * 255; im.data[k + 2] = (nz / l * 0.5 + 0.5) * 255; im.data[k + 3] = 255; }
  og.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(o); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; NRM.set(key, t); return t; }

const scene = new THREE.Scene(); scene.fog = new THREE.Fog("#A9C3E2", 60, 400);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 2000);
const hemi = new THREE.HemisphereLight("#9CC3FF", "#6E8F4A", 0.9); scene.add(hemi);
const sun = new THREE.DirectionalLight("#FFF4E0", 3.2); sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.015; sun.shadow.radius = 1.2;
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 220 }); sun.shadow.camera.updateProjectionMatrix();
scene.add(sun, sun.target);

function toBG(g) {
  const bg = new THREE.BufferGeometry();
  bg.setAttribute("position", new THREE.Float32BufferAttribute(g.p, 3)); bg.setAttribute("normal", new THREE.Float32BufferAttribute(g.n, 3));
  bg.setAttribute("uv", new THREE.Float32BufferAttribute(g.u, 2)); bg.setAttribute("color", new THREE.Float32BufferAttribute(g.c, 3));
  if (g.i.length) bg.setIndex(new THREE.Uint32BufferAttribute(g.i, 1)); bg.computeBoundingSphere(); return bg;
}
function std(map, o = {}) { const M = o.phys ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  const m = new M({ map, vertexColors: true, roughness: o.rough ?? 0.85, metalness: o.metal ?? 0, side: THREE.DoubleSide, ...(o.phys || {}), ...(o.extra || {}) });
  if (o.n && map) { m.normalMap = nrm(map, o.n); m.normalScale.set(1, 1); } return sunfx(m, { wind: o.wind }); }
function add(g, mat, o = {}, parent = scene) { const m = new THREE.Mesh(toBG(g), mat); m.castShadow = o.cast ?? true; m.receiveShadow = true; parent.add(m); return m; }
function terrainMat() {
  const m = std(TX.grass, { n: 1.2, rough: 0.9 }); addPatch(m, "terrain", (sh) => {
    sh.uniforms.uDirt = { value: TX.dirt };
    sh.fragmentShader = sh.fragmentShader.replace("#include <map_pars_fragment>", "#include <map_pars_fragment>\nuniform sampler2D uDirt;")
      .replace("#include <map_fragment>", "vec3 _g=texture2D(map,vMapUv).rgb; vec3 _d=texture2D(uDirt,vMapUv*0.8).rgb; diffuseColor.rgb*=mix(_g,_d,clamp(vColor.r,0.,1.))*vColor.g;")
      .replace("#include <color_fragment>", "");
  }); return m;
}
const signMat = (tex) => std(tex, { extra: { emissive: new THREE.Color("#ffffff"), emissiveMap: tex, emissiveIntensity: 0.25 } });

// ---- static world: the Lin family mansion (courtyard, hall, gate, lanterns) ----
const MT = mansionTextures();
const flat = (m) => { m.vertexColors = false; m.needsUpdate = true; return m; }; // for plain three.js geometries (no colour attribute)
add(ENV.buildTerrain(-70, 70, -50, 40, 0.5, 0.05, true), terrainMat());
add(ENV.buildTerrain(-420, 420, -420, 320, 8, 0.25, true), terrainMat(), { cast: false });
const MB = buildMansion();
add(MB.pave, std(MT.paving, { n: 2.5, rough: 0.72 }));
add(MB.boards, std(MT.boards, { n: 1.2, rough: 0.32, phys: { clearcoat: 0.6, clearcoatRoughness: 0.12 } }));
add(MB.plaster, std(TX.plaster, { n: 1 }));
add(MB.lacq, std(MT.lacquer, { n: 0.6, rough: 0.35, phys: { clearcoat: 0.7, clearcoatRoughness: 0.18 } }));
add(MB.tiles, std(MT.tiles, { n: 2.5, rough: 0.5 }));
add(MB.beam, std(MT.beam, { n: 0.8, rough: 0.45 }));
add(MB.stone, std(TX.plaster, { n: 2, rough: 0.85 }));
add(MB.wood, std(TX.wood, { n: 1.5, rough: 0.6 }));
add(MB.gold, std(null, { rough: 0.22, metal: 1 }));
const lanternMat = std(null, { rough: 0.55, phys: { sheen: 0.5 }, extra: { emissive: new THREE.Color("#FF5A22"), emissiveIntensity: 0 } }); add(MB.lantern, lanternMat);
add(MB.cloth, std(MT.cloth, { rough: 0.75, n: 0.5 }));
add(MB.jade, std(null, { rough: 0.12, phys: { clearcoat: 1, clearcoatRoughness: 0.05 }, extra: { color: new THREE.Color("#4FB98A") } }));
add(MB.silk, std(null, { rough: 0.35, phys: { sheen: 1, sheenRoughness: 0.3, sheenColor: new THREE.Color("#ffffff") } }));
add(MB.dishes, std(null, { rough: 0.22, phys: { clearcoat: 0.8, clearcoatRoughness: 0.1 } }));
add(MB.string, std(null, { rough: 0.8 }), { cast: false });
const signPlane = (tex, cx, cy, z, w, h) => { tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), sunfx(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0.2, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.08, side: THREE.DoubleSide })));
  m.position.set(cx, cy, z); m.receiveShadow = true; scene.add(m); return m; };
signPlane(MT.medal, 0, 2.65, -13.655, 2.7, 2.7); const bannerM = signPlane(MT.banner, 0, 3.8, -4.385, 6.8, 0.5);
// gate doors, hinged at x = -1.5 / +1.5 (swing into the courtyard)
const doorMat = std(MT.door, { n: 0.6, rough: 0.4, phys: { clearcoat: 0.5, clearcoatRoughness: 0.2 } });
const doorL = add(MB.doorL, doorMat), doorR = add(MB.doorR, doorMat); doorL.position.set(-1.5, 0, M.gate.z); doorR.position.set(1.5, 0, M.gate.z);
const TR = buildMansionTrees(); add(TR.bark, std(TX.bark, { n: 3 }));
const leafM = add(TR.leaf, std(TX.paint, { n: 2.5, rough: 0.7, wind: "leaf" })); leafM.customDepthMaterial = windDepth("leaf");
const blosM = add(TR.blossom, std(TX.paint, { n: 1.5, rough: 0.6, wind: "leaf" })); blosM.customDepthMaterial = windDepth("leaf");
add(buildMountains(), std(null, { rough: 1 }), { cast: false });
// practical lights (night): hall + courtyard lantern light, warm
const PRACT = [...M.lightsHall, ...M.lightsYard].map((p, i) => { const l = new THREE.PointLight(i < 3 ? "#FFB868" : "#FF9A50", 0, 15, 1.5); l.position.set(...p); scene.add(l); return l; });
const lanternBulbs = MB.lanterns; // positions (emissive mesh is enough; a few lights above do the lighting)
const sealLight = new THREE.PointLight("#FFCF6A", 0, 12, 1.2); scene.add(sealLight);
// shadow-casting lantern key lights (night): every character casts a soft, warm shadow on the floor and on the others
const SPOTS = [[[0, 3.9, -4.95], [0.4, 0, -6.8]], [[2.7, 3.9, -4.95], [2.5, 0, -5.8]], [[-2.4, 3.9, -4.95], [-0.9, 0, -5.9]], [[1.4, 4.7, 0.4], [0, 0, 2.0]], [[2.4, 4.8, 5.4], [0, 0, 8.0]]].map(([p, q]) => {
  const l = new THREE.SpotLight("#FFC27A", 0, 16, 0.78, 0.55, 1.4); l.position.set(...p); l.target.position.set(...q); l.castShadow = true;
  l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0005; l.shadow.normalBias = 0.015; l.shadow.radius = 1.5; l.shadow.camera.near = 0.3; l.shadow.camera.far = 16; scene.add(l, l.target); return l; });
const faceFill = new THREE.PointLight("#FFE2C0", 0, 9, 1.6); scene.add(faceFill); // soft camera-side fill (no shadows) so faces under hats stay readable
const groundAt = (x, z, hint = 0) => mansionGroundAt(x, z, hint);

// sky, moon, stars
const SKY_U = { uZen: { value: new THREE.Vector3() }, uMid: { value: new THREE.Vector3() }, uHor: { value: new THREE.Vector3() }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uGlow: { value: 1 }, uExp: { value: 1 },
  uCov: { value: 0.5 }, uCLit: { value: new THREE.Vector3(1, 1, 1) }, uCShade: { value: new THREE.Vector3(0.7, 0.75, 0.8) }, uCAmt: { value: 1 }, uGnd: { value: new THREE.Vector3(0.4, 0.5, 0.3) }, uTime: { value: 0 }, uEnv: { value: 0 } };
const SKY_FS = INV_ACES + `uniform vec3 uZen,uMid,uHor,uSun,uCLit,uCShade,uGnd; uniform float uGlow,uCov,uCAmt,uTime,uEnv; varying vec3 vD;
  float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y); }
  float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<6;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+vec2(1.7,9.2); a*=.5; } return s; }
  void main(){ vec3 d=normalize(vD); float y=d.y;
    vec3 c=mix(uHor,uMid,smoothstep(-0.02,0.22,y)); c=mix(c,uZen,smoothstep(0.22,0.85,y));
    float s=max(dot(d,uSun),0.);
    c+= (uHor*0.35+vec3(0.08,0.06,0.03)*uGlow)*pow(1.-abs(y),10.)*0.6;            // bright hazy horizon band
    c+= vec3(1.,.92,.78)*pow(s,6.)*0.18*uGlow;                                   // aureole around the sun
    vec3 o=invACES(clamp(c,0.,1.)); float cov=0.;
    if(y>0.){ vec2 uv=d.xz/(y+0.1)*1.3+vec2(uTime*0.012,uTime*0.004);
      float n=fbm(uv*0.75); cov=smoothstep(uCov,uCov+0.26,n)*smoothstep(0.0,0.14,y)*uCAmt;
      float n2=fbm(uv*0.75+uSun.xz*0.09); float lit=clamp(0.62+(n-n2)*4.0,0.2,1.2);
      vec3 cc=mix(uCShade,uCLit,clamp(lit,0.,1.))*(1.+0.25*max(lit-1.,0.)) + vec3(1.,.9,.75)*pow(s,8.)*0.35*uGlow*(1.-cov*0.5);
      cc=mix(cc,uHor,smoothstep(0.25,0.0,y)*0.55);                               // aerial perspective near the horizon
      o=mix(o,invACES(clamp(cc,0.,1.)),cov); }
    o+=vec3(1.,.95,.85)*(pow(s,900.)*mix(40.,6.,uEnv)+pow(s,10.)*0.2)*uGlow*(1.-cov);
    if(y<0.){ vec3 g=invACES(uGnd); o=mix(o,g,smoothstep(0.0,-0.06,y)); }
    gl_FragColor=vec4(o,1.); }`;
const skyMat = (env) => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: env ? { ...SKY_U, uEnv: { value: 1 } } : SKY_U,
  vertexShader: "varying vec3 vD; void main(){ vD=normalize((modelMatrix*vec4(position,1.)).xyz-cameraPosition); gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }", fragmentShader: SKY_FS });
const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 64, 32), skyMat(false));
sky.renderOrder = -1; sky.frustumCulled = false; scene.add(sky);
const moon = new THREE.Mesh(new THREE.SphereGeometry(26, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.98, 0.9).multiplyScalar(3.2), fog: false })); moon.scale.setScalar(0.75); scene.add(moon);
const starG = new THREE.BufferGeometry(); { srand(55); const p = []; for (let i = 0; i < 600; i++) { const a = rr(0, Math.PI * 2), e = rr(0.12, 1.4); p.push(Math.cos(a) * Math.cos(e) * 850, Math.sin(e) * 850, Math.sin(a) * Math.cos(e) * 850); } starG.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); }
// sunlight bouncing off the ground back up onto everything (no shadows) + image-based light from the sky
const bounce = new THREE.DirectionalLight("#C8D89A", 0); scene.add(bounce, bounce.target);
const pmrem = new THREE.PMREMGenerator(renderer); const ENVMAP = {};
function setSky(P) { SKY_U.uZen.value.set(...hexL(P.sky[0])); SKY_U.uMid.value.set(...hexL(P.sky[1])); SKY_U.uHor.value.set(...hexL(P.sky[2])); SKY_U.uSun.value.copy(P.dir); SKY_U.uGlow.value = P.sunGlow;
  SKY_U.uCov.value = P.cov; SKY_U.uCLit.value.set(...hexL(P.cloudLit)); SKY_U.uCShade.value.set(...hexL(P.cloudShade)); SKY_U.uCAmt.value = P.cloudAmt; SKY_U.uGnd.value.set(...hexL(P.gnd)); }
function buildEnv() { const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(500, 64, 32), skyMat(true)));
  for (const [k, P] of Object.entries(PRESETS)) { setSky(P); ENVMAP[k] = pmrem.fromScene(es, 0.02, 0.1, 2000).texture; } }
buildEnv();
const stars = new THREE.Points(starG, new THREE.PointsMaterial({ color: new THREE.Color(3, 3, 3.2), size: 2.2, sizeAttenuation: false, fog: false })); stars.frustumCulled = false; scene.add(stars);

// ---- held props: wooden box (+hinged lid) with the Dragon Seal, Lin Hao's cup, Chen Yu's broom ----
// Every prop is placed by the story and the hands REACH it (IK) - nothing floats near a hand.
const lw = (pos, yaw, l) => [pos[0] + l[0] * Math.cos(yaw) + l[2] * Math.sin(yaw), pos[1] + l[1], pos[2] - l[0] * Math.sin(yaw) + l[2] * Math.cos(yaw)];
const oldWood = flat(std(TX.wood, { n: 2.5, rough: 0.7, extra: { color: new THREE.Color("#6E4E32") } }));
const brass = flat(std(null, { rough: 0.3, metal: 1, extra: { color: new THREE.Color("#B8893A") } }));
const velvet = flat(std(null, { rough: 0.9, extra: { color: new THREE.Color("#7A1020") } }));
const BX = { w: 0.36, h: 0.22, d: 0.28, t: 0.022 };
const boxG = new THREE.Group(); scene.add(boxG);
const bm = (geo, mat, p, par = boxG) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
bm(new THREE.BoxGeometry(BX.w, BX.t, BX.d), oldWood, [0, BX.t / 2, 0]);
for (const s of [-1, 1]) { bm(new THREE.BoxGeometry(BX.t, BX.h, BX.d), oldWood, [s * (BX.w - BX.t) / 2, BX.h / 2, 0]); bm(new THREE.BoxGeometry(BX.w, BX.h, BX.t), oldWood, [0, BX.h / 2, s * (BX.d - BX.t) / 2]); }
bm(new THREE.BoxGeometry(BX.w - 2 * BX.t, 0.004, BX.d - 2 * BX.t), velvet, [0, BX.t + 0.002, 0]);
for (const sx of [-1, 1]) for (const sz of [-1, 1]) bm(new THREE.BoxGeometry(0.03, BX.h + 0.004, 0.03), brass, [sx * (BX.w / 2 - 0.012), BX.h / 2, sz * (BX.d / 2 - 0.012)]);
const lidPivot = new THREE.Group(); lidPivot.position.set(0, BX.h, -BX.d / 2); boxG.add(lidPivot);
bm(new THREE.BoxGeometry(BX.w + 0.012, 0.03, BX.d + 0.012), oldWood, [0, 0.015, BX.d / 2], lidPivot);
bm(new THREE.BoxGeometry(0.05, 0.05, 0.012), brass, [0, -0.005, BX.d + 0.008], lidPivot);
// the Dragon Seal: gold block + coiled dragon knob (abstract)
const sealMat = flat(std(null, { rough: 0.18, metal: 1, extra: { color: new THREE.Color("#F2C04A"), emissive: new THREE.Color("#FFB030"), emissiveIntensity: 0 } }));
const sealG = new THREE.Group(); scene.add(sealG);
bm(new THREE.BoxGeometry(0.12, 0.07, 0.12), sealMat, [0, 0.035, 0], sealG);
bm(new THREE.TorusGeometry(0.038, 0.014, 10, 24), sealMat, [0, 0.1, 0], sealG).rotation.y = 0.4;
bm(new THREE.SphereGeometry(0.03, 16, 12), sealMat, [0.01, 0.13, 0.015], sealG);
bm(new THREE.ConeGeometry(0.012, 0.05, 8), sealMat, [-0.02, 0.15, 0.0], sealG).rotation.z = 0.5;
// Lin Hao's porcelain cup
const cupMat = flat(std(null, { rough: 0.12, phys: { clearcoat: 1, clearcoatRoughness: 0.04 }, extra: { color: new THREE.Color("#F4F1EA") } }));
const cupG = new THREE.Group(); scene.add(cupG); bm(new THREE.CylinderGeometry(0.04, 0.028, 0.07, 20, 1, true), cupMat, [0, 0.035, 0], cupG); bm(new THREE.CircleGeometry(0.028, 16), cupMat, [0, 0.002, 0], cupG).rotation.x = -Math.PI / 2;
bm(new THREE.TorusGeometry(0.04, 0.004, 6, 24), flat(std(null, { rough: 0.2, extra: { color: new THREE.Color("#2F5FA8") } })), [0, 0.066, 0], cupG).rotation.x = Math.PI / 2;
const SHARDS = []; for (let i = 0; i < 9; i++) { const m = bm(new THREE.BoxGeometry(0.035 - i * 0.002, 0.006, 0.022), cupMat, [0, -9, 0], scene); m.visible = false; SHARDS.push(m); }
// broom (day scene)
const broomG = new THREE.Group(); scene.add(broomG);
const broomStick = bm(new THREE.CylinderGeometry(0.016, 0.016, 1, 8), flat(std(TX.wood, { rough: 0.6, extra: { color: new THREE.Color("#C8A070") } })), [0, 0, 0], broomG);
const broomHead = bm(new THREE.ConeGeometry(0.13, 0.32, 14, 1, true), flat(std(TX.hay || null, { rough: 0.95, extra: { color: new THREE.Color("#C9A65A"), side: THREE.DoubleSide } })), [0, 0, 0], broomG);
const BOXK = STORY.box || [], SEAL = STORY.seal || {}, CUP = STORY.cup || {};
function boxMode(t) { let cur = null, prev = null; for (const k of BOXK) if (t >= k.t) { prev = cur; cur = k; } return { cur, prev }; }
const BOX_HOLD = [0, 0.95, 0.3]; // in the carrier's local frame (in front of the belly)
const SEAL_UP = [0, 1.42, 0.36], SEAL_PRESENT = [0, 0.98, 0.42]; // in the general's local frame
const BOX_REST = STORY.boxRest || [1.0, 1.08, -6.62];

// ---- characters: 3D PBR stickmen; contact blob; collision-safe placement ----
const blobCv = document.createElement("canvas"); blobCv.width = blobCv.height = 128; { const g = blobCv.getContext("2d"); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(21,19,38,1)"); gr.addColorStop(1, "rgba(21,19,38,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
const blobTex = new THREE.CanvasTexture(blobCv);
const CHARS = [], CH = {};
function makeBlob() { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.34), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: 0.32, depthWrite: false, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -1 }));
  b.rotation.x = -Math.PI / 2; scene.add(b); return b; }
function makeChar(name, P3) { const S = makeStick3D("lead", P3); scene.add(S.root); const C = { name, S, mesh: S.root, blob: makeBlob(), is3d: true, tip: null, radius: 0.3 * (P3.scale || 1) }; CHARS.push(C); CH[name] = C; return C; }
for (const c of STORY.cast) { const P3 = c.guest != null ? guestOutfit(c.guest) : { ...OUTFIT[c.outfit] }; P3.scale = c.scale ?? 1; if (c.traitSeed != null) P3.traits = faceTraits(c.traitSeed, false); makeChar(c.name, P3); }

function charState(list, t) { let cur = list[0]; let prev = null; for (const k of list) if (t >= k.t - 1e-4) { prev = cur; cur = k; } return { cur, prev }; }
const sstep = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
function poseBlend(list, t, s) { s.prevPose = s.pose; s.k = 1; const { cur, prev } = charState(list, t);
  if (s.snapTurn) return; // a cut/teleport: the new pose is already held (nobody is seen mid-tween after a cut)
  if (prev && prev !== cur && prev.pose !== cur.pose) { s.prevPose = prev.pose; s.k = sstep((t - cur.t) / 0.42); if (s.k >= 1) s.prevPose = s.pose; } }
function smoothNum(list, t, s, key, dur, def = 0) { const { cur, prev } = charState(list, t); const a = prev && prev !== cur ? prev[key] ?? def : cur[key] ?? def, b = cur[key] ?? def; s[key] = a + (b - a) * sstep((t - cur.t) / dur); }
const STRIDE = 1.3;
const trap = (u, a) => { a = Math.min(0.45, a); const v = 1 / (1 - a); if (u < a) return v * u * u / (2 * a); if (u > 1 - a) return 1 - v * (1 - u) * (1 - u) / (2 * a); return v * (u - a / 2); }; // accel -> cruise -> decel
function walkState(cur, t, s) { if (!cur.from) return; const dur = cur.dur ?? 1.6, u = Math.max(0, Math.min(1, (t - cur.t) / dur)); const e = trap(u, Math.min(0.45, 0.55 / dur));
  s.dest = cur.at; s.at = V.lerp(cur.from, cur.at, e); const dist = V.len(V.sub(cur.at, cur.from)) * e;
  if (u < 1) { const L = V.len(V.sub(cur.at, cur.from)), stride = Math.max(1.2, Math.min(1.75, 1.05 + 0.25 * L / dur)); s.walk = { phase: (dist / stride) * Math.PI * 2, amt: Math.min(1, u * dur / 0.35, (1 - u) * dur / 0.35) }; s.walkYaw = Math.atan2(cur.at[0] - cur.from[0], cur.at[2] - cur.from[2]); } }
function charPose(list, t) { const { cur, prev } = charState(list, t); const s = { ...cur, kt: cur.t, kfPrev: prev && prev !== cur ? prev : null }; if (s.kfPrev && V.len(V.sub(cur.from || cur.at, s.kfPrev.at)) > 0.6) s.snapTurn = true; // teleport (cut) -> no turning blend
  poseBlend(list, t, s); smoothNum(list, t, s, "tilt", 0.3); smoothNum(list, t, s, "kneel", 0.6); walkState(cur, t, s);
  if (cur.tremble) { s.tilt += 5 * Math.sin(t * 41) + 3 * Math.sin(t * 27); s.roll = 0.025 * Math.sin(t * 35); }
  if (cur.laughBob) s.roll = 0.03 * Math.sin(t * 17); return s; }

// ---- speech + reactions ----
const KEYW = new Set((STORY.keywords || []).map((w) => w.toLowerCase()));
const isKey = (w) => KEYW.has(String(w).toLowerCase().replace(/[^\p{L}\p{N}-]/gu, ""));
function mouthAt(t) {
  if (VENV) { const i = t * VENV.rate, a = Math.floor(i), f = i - a; const v = (VENV.v[a] ?? 0) * (1 - f) + (VENV.v[a + 1] ?? 0) * f; return Math.max(0, Math.min(1, (v - 0.06) * 1.6)); }
  let m = 0; for (let i = 0; i < STORY.words.length; i++) { const [s0, w] = STORY.words[i]; if (!w) continue; const e = STORY.words[i + 1]?.[0] ?? s0 + 0.4; if (t >= s0 && t < Math.min(e, s0 + 0.9)) { const syl = Math.max(1, (String(w).match(/[aiueoAIUEO]+/g) || []).length), d = (Math.min(e, s0 + 0.9) - s0) / syl; m = 0.25 + 0.75 * Math.abs(Math.sin(((t - s0) / d) * Math.PI)); } }
  return m;
}
// Head motion (natural, smooth, deterministic in t). Real people do NOT nod on every word:
//  - a speaker nods on emphasis (key words) and at the start of a phrase; between them the head drifts slowly;
//  - a listener (shot focus, not talking) only drifts; it never bobs to the narrator's words;
//  - kf.nods = n gives an explicit "yes" gesture (n nods) starting at that keyframe.
// Every nod is a C1-smooth bump (no corners at start/end): quick dip (~0.2 s), slower return with a small rebound.
const ss01 = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
function nodBump(d, dur = 0.62) { if (d <= 0 || d >= dur) return 0; const u = d / dur, w = Math.pow(u, 0.7);
  return Math.sin(Math.PI * w) ** 2 - 0.16 * Math.sin(Math.PI * ss01((u - 0.55) / 0.45)) ** 2; }
function reactAt(t) { let nod = 0, brow = 0, prevEnd = -9;
  for (let i = 0; i < STORY.words.length; i++) { const [s0, w] = STORY.words[i]; if (!w) continue; const d = t - s0;
    const phraseStart = s0 - prevEnd > 0.35; prevEnd = STORY.words[i + 1]?.[0] ?? s0 + 0.4;
    if (d < 0 || d > 0.7) continue; const key = isKey(w);
    if (key || phraseStart) nod = Math.max(nod, nodBump(d) * (key ? 0.075 : 0.04));
    if (key) brow = Math.max(brow, Math.sin(Math.min(1, d / 0.45) * Math.PI)); }
  return { nod, brow }; }
function headDrift(t, seed, amt) { const a = seed * 1.7; // slow, layered, never periodic-looking
  return { pitch: amt * (0.016 * Math.sin(t * 2.3 + a) + 0.009 * Math.sin(t * 5.1 + a * 2.3)), yaw: amt * (0.028 * Math.sin(t * 1.4 + a * 0.7) + 0.012 * Math.sin(t * 3.7 + a)) }; }
function yesNods(d, n) { let v = 0; for (let k = 0; k < n; k++) v = Math.max(v, nodBump(d - k * 0.5, 0.62)); return v * 0.11 * (1 - 0.25 * Math.min(1, d / (n * 0.5))); }
const talkW = (st, t) => { const c = st.talk ? 1 : 0, p = st.kfPrev ? (st.kfPrev.talk ? 1 : 0) : c; return p + (c - p) * ss01((t - st.kt) / 0.35); };

// ---- collision: characters never stand inside solids or each other; feet sit on the real ground ----
function resolveChar(C, pos, hintY, others) {
  let [x, , z] = pos; const r = C.radius, feet = Math.max(0, groundAt(x, z, hintY)); let worst = 0, what = "";
  for (let it = 0; it < 3; it++) {
    for (const S of ENV.SOLIDS) { if (S.max[1] <= feet + 0.35 || S.min[1] >= feet + 1.7) continue;
      const dx0 = x + r - S.min[0], dx1 = S.max[0] - (x - r), dz0 = z + r - S.min[2], dz1 = S.max[2] - (z - r); if (dx0 <= 0 || dx1 <= 0 || dz0 <= 0 || dz1 <= 0) continue;
      const m = Math.min(dx0, dx1, dz0, dz1); if (it === 0 && m > worst) { worst = m; what = S.tag; }
      if (m === dx0) x -= dx0; else if (m === dx1) x += dx1; else if (m === dz0) z -= dz0; else z += dz1; }
    for (const o of others) { if (!o.pos || o === C) continue; const dx = x - o.pos[0], dz = z - o.pos[2], d = Math.hypot(dx, dz), need = r + o.radius - 0.08; if (d >= need || d < 1e-4) continue;
      if (it === 0 && need - d > worst) { worst = need - d; what = o.name; } x += (dx / d) * (need - d); z += (dz / d) * (need - d); } }
  if (worst > 0.03) QA.char.push([+QA.now.toFixed(3), C.name, what, +worst.toFixed(3)]);
  { let ys = 0; for (const [ox, oz] of [[0, 0], [0.13, 0], [-0.13, 0], [0, 0.13], [0, -0.13], [0.07, 0.07], [-0.07, 0.07], [0.07, -0.07], [-0.07, -0.07]]) ys += groundAt(x + ox, z + oz, feet + 0.2); // eased step-up (no 15 cm pops)
    return [x, ys / 9, z]; }
}
const angLerp = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };
// per-character prop hooks: run after the body is placed, before the rig is posed (they set st.reach and move the props)
const HOOKS = {};
function updateChar(C, st, t, camPos, others = CHARS) {
  const pos = st.hide ? st.at : resolveChar(C, st.at, st.at[1], others);
  C.pos = pos;
  if (st.hide) { C.mesh.visible = false; C.blob.visible = false; return pos; }
  C.mesh.visible = true;
  st.blink = STORY.blinks.some((b) => t >= b + C.name.length * 0.07 && t < b + C.name.length * 0.07 + 0.1); st.breathe = 0.014 * Math.sin(t * Math.PI * 2 * 0.8 + C.name.length); st.t = t;
  const camYaw = Math.atan2(camPos[0] - pos[0], camPos[2] - pos[2]);
  const yawOf = (k) => { if (!k) return camYaw; if (k.faceTo) { const ft = typeof k.faceTo === "string" ? (CH[k.faceTo].pos || [0, 0, 0]) : k.faceTo; return Math.atan2(ft[0] - pos[0], (ft.length === 3 ? ft[2] : ft[1]) - pos[2]); }
    if (k.facing != null) return k.facing * Math.PI / 180; return camYaw; };
  const walkYawOf = (k) => { if (!k || !k.from) return null; const d = k.dest || k.at; return Math.atan2(d[0] - k.from[0], d[2] - k.from[2]); };
  const kfYaw = (k, dt) => { if (!k.from) return yawOf(k); const wy = walkYawOf(k), dur = k.dur ?? 1.6; return dt < dur - 0.45 ? wy : angLerp(wy, yawOf({ ...k, from: null }), sstep((dt - dur + 0.45) / 0.6)); };
  // yaw through the keyframe chain: each keyframe turns from wherever the previous one actually was (recursive, unwrapped: no snaps, no direction flips)
  const KL = STORY.chars[C.name]; let ci = KL.length - 1; while (ci > 0 && KL[ci].t > st.kt + 1e-6) ci--;
  const yawK = (i, time, depth) => { const k = KL[i], inner = kfYaw(k, time - k.t); if (i === 0 || depth === 0) return inner; const pk = KL[i - 1];
    if (pk.hide || V.len(V.sub(k.from || k.at, pk.at)) > 0.6) return inner;
    const ref = k.from ? walkYawOf(k) : inner, y0 = angLerp(ref, yawK(i - 1, k.t, depth - 1), 1), dA = Math.min(Math.PI, Math.abs(inner - y0));
    return y0 + (inner - y0) * sstep((time - k.t) / (0.32 + 0.4 * dA / Math.PI)); };
  let yaw = KL[ci] && Math.abs(KL[ci].t - st.kt) < 1e-6 ? yawK(ci, st.t, 4) : kfYaw(st, st.t - st.kt);
  C.blob.visible = true; C.blob.position.set(pos[0], pos[1] + 0.012, pos[2]); C.blob.rotation.z = -yaw;
  C.yaw = yaw; if (HOOKS[C.name]) HOOKS[C.name](C, st, pos, yaw, t); else holdHook(C, st);
  C.S.root.position.set(...pos); C.S.root.rotation.set(0, yaw, st.roll || 0); C.S.update(st); C.S.root.updateMatrixWorld(true);
  return pos;
}
// hands: kf.holdL / kf.holdR = [x,y,z] world points (blend from the previous keyframe's points, so held hands never snap)
function holdHook(C, st) { const t = st.t, u = sstep((t - st.kt) / 0.45), P = st.kfPrev; let any = false; const R = { ...(st.reach || {}) };
  const near = (q) => q && Math.hypot(q[0] - st.at[0], q[2] - st.at[2]) < 2.0 ? q : null; // a target left behind at another set (cut/teleport) is never reached for
  for (const sd of ["L", "R"]) { const c = near(st["hold" + sd] || (st.hold && (st.holdSide || "R") === sd ? st.hold : null)), p = near(P && (P["hold" + sd] || (P.hold && (P.holdSide || "R") === sd ? P.hold : null)));
    if (st.snapTurn) { if (c) { R[sd] = c; R["w" + sd] = 1; any = true; } continue; } // a cut/teleport: hands are already where they belong (never fly in, never trail the old set)
    if (c && p && V.len(V.sub(c, p)) > 1.0) { R[sd] = c; R["w" + sd] = 1; any = true; } // a big jump of the target: snap, never fly across the set
    else if (c && p) { R[sd] = V.lerp(p, c, u); R["w" + sd] = 1; any = true; } else if (c) { R[sd] = c; R["w" + sd] = u; any = true; } else if (p) { R[sd] = p; R["w" + sd] = 1 - u; any = true; } }
  if (any) st.reach = R; }
// ---- prop logic ----
const lidAng = (t) => SEAL.open == null ? 0 : sstep((t - SEAL.open) / 0.7) * 1.95;
const sealGlow = (t) => SEAL.glow == null ? 0 : sstep((t - SEAL.glow) / 0.5);
function placeBoxRest(t) { // box on the gift table (or hidden); the seal sits inside until the general lifts it
  const { cur } = boxMode(t); boxG.visible = !!cur && cur.mode !== "hide";
  if (cur && cur.mode === "table") { const u = sstep((t - cur.t) / 0.6); if (u >= 1 || !BOX_FROM) { boxG.position.set(...BOX_REST); boxG.rotation.set(0, 0, 0); } }
  lidPivot.rotation.x = -lidAng(t);
  boxG.updateMatrixWorld(true);
  const inBox = boxG.localToWorld(new THREE.Vector3(0, BX.t + 0.004, 0)).toArray(); sealG.position.set(...inBox); sealG.rotation.set(0, boxG.rotation.y, 0);
  sealG.visible = boxG.visible && t > (SEAL.open ?? 1e9) - 0.3;
  const g = sealGlow(t); sealMat.emissiveIntensity = g * (0.9 + 0.2 * Math.sin(t * 7)); sealLight.intensity = g * (STORY.sealLightI ?? 30) * (1 - 0.35 * sstep((t - (SEAL.glow ?? 0) - 2.5) / 2));
  sealLight.position.set(inBox[0], inBox[1] + 0.35, inBox[2] + 0.15);
}
let BOX_FROM = null;
HOOKS.chenyu = (C, st, pos, yaw, t) => {
  holdHook(C, st);
  const { cur } = boxMode(t);
  if (cur && cur.mode === "carry" && cur.by === "chenyu") { const bp = lw(pos, yaw, BOX_HOLD); boxG.visible = true; boxG.position.set(bp[0], bp[1] - BX.h / 2, bp[2]); boxG.rotation.set(0, yaw + Math.PI, 0); BOX_FROM = { p: [...boxG.position.toArray()], yaw }; }
  if (cur && cur.mode === "table" && cur.from === "chenyu") { // set it down: from the hands to the table over 0.6 s (hands stay on it), then let go
    const fp = lw(pos, yaw, BOX_HOLD), from = [fp[0], fp[1] - BX.h / 2, fp[2]], u = sstep((t - cur.t) / 0.6);
    boxG.position.set(...V.lerp(from, BOX_REST, u)); boxG.rotation.set(0, angLerp(yaw + Math.PI, 0, u), 0); } // carried with its front (lid side) toward the carrier, so it never spins when set down
  if (cur && (cur.mode === "carry" && cur.by === "chenyu" || cur.mode === "table" && cur.from === "chenyu" && t < cur.t + 0.85)) {
    boxG.updateMatrixWorld(true); const w = cur.mode === "carry" ? 1 : 1 - sstep((t - cur.t - 0.6) / 0.25);
    st.reach = { L: boxG.localToWorld(new THREE.Vector3(BX.w / 2 + 0.035, BX.h * 0.55, 0.02)).toArray(), R: boxG.localToWorld(new THREE.Vector3(-BX.w / 2 - 0.035, BX.h * 0.55, 0.02)).toArray(), w }; // box faces the carrier: its +x side is at his left hand
    if (st.pose !== "carry") st.pose = "carry"; }
  // broom: held with both hands, the head sweeps across the floor
  broomG.visible = st.pose === "sweep";
  if (broomG.visible) { const sw = Math.sin(t * 3.4); const top = lw(pos, yaw, [-0.12, 1.12, 0.22]), bot = lw(pos, yaw, [0.32 + 0.22 * sw, 0.16, 0.62]);
    const d = V.sub(bot, top), L = V.len(d), dn = V.mul(d, 1 / L); broomStick.scale.set(1, L, 1); broomStick.position.set(...V.lerp(top, bot, 0.5));
    broomStick.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dn));
    broomHead.position.set(bot[0] + dn[0] * 0.1, groundAt(bot[0], bot[2]) + 0.16, bot[2] + dn[2] * 0.1); broomHead.quaternion.copy(broomStick.quaternion);
    st.reach = { L: V.lerp(top, bot, 0.08), R: V.lerp(top, bot, 0.42), w: 1 }; }
};
HOOKS.linxue = (C, st) => holdHook(C, st);
HOOKS.nenek = (C, st) => holdHook(C, st);
HOOKS.general = (C, st, pos, yaw, t) => {
  if (SEAL.open == null) return;
  // open the lid (right hand on its front edge), then lift the seal with both hands, then present it while kneeling
  boxG.updateMatrixWorld(true);
  const lidFront = lidPivot.localToWorld(new THREE.Vector3(0, 0.03, BX.d + 0.01)).toArray();
  const wLid = sstep((t - SEAL.open + 0.45) / 0.4) * (1 - sstep((t - SEAL.open - 0.3) / 0.25)); // lift the lid past upright, let it fall open by itself (the hand never chases it behind the box)
  if (wLid > 0) st.reach = { R: lidFront, w: wLid };
  if (t >= SEAL.lift - 0.45) { const inBox = sealG.position.toArray(); // set by placeBoxRest this frame
    const up = lw(pos, yaw, SEAL_UP), pr = lw(pos, yaw, SEAL_PRESENT); const kd = 0.3 * (st.kneel || 0);
    const u = sstep((t - SEAL.lift) / 0.7), v = sstep((t - (SEAL.present ?? 1e9)) / 0.8);
    let sp = V.lerp(inBox, up, u); sp = V.lerp(sp, [pr[0], pr[1] - kd * 0.0, pr[2]], v); if (u > 0) { sealG.position.set(sp[0], sp[1] - 0.04, sp[2]); sealG.rotation.set(0, yaw, 0); }
    const g = sstep((t - SEAL.lift + 0.45) / 0.4), side = (s) => lw([sp[0], sp[1] - 0.005, sp[2]], yaw, [s * 0.085, 0, 0]);
    st.reach = { L: side(-1), R: side(1), w: g }; sealLight.position.set(sp[0], sp[1] + 0.3, sp[2] + 0.2); }
};
const CUPL = [0.26, 1.02, 0.2];
HOOKS.linhao = (C, st, pos, yaw, t) => {
  cupG.visible = !!st.cup || (CUP.drop != null && t >= CUP.drop && C.pos); for (const s of SHARDS) s.visible = false;
  if (!cupG.visible) return;
  const hold = lw(pos, yaw, CUPL);
  if (CUP.drop == null || t < CUP.drop) { cupG.position.set(hold[0], hold[1] - 0.02, hold[2]); cupG.rotation.set(0, 0, 0); st.reach = { R: [hold[0], hold[1] + 0.015, hold[2]], w: 1 }; return; }
  const d = t - CUP.drop, floor = groundAt(hold[0], hold[2], pos[1]) + 0.001, fall = Math.sqrt(2 * (hold[1] - floor) / 9.8);
  if (d < fall) { cupG.position.set(hold[0] + d * 0.25, hold[1] - 0.02 - 4.9 * d * d, hold[2] + d * 0.35); cupG.rotation.set(d * 5, 0, d * 3); st.reach = { R: [hold[0], hold[1] + 0.015, hold[2]], w: 1 - sstep(d / 0.25) }; return; }
  cupG.visible = false; const land = [hold[0] + fall * 0.25, floor, hold[2] + fall * 0.35]; srand(611);
  for (const s of SHARDS) { const a = rr(0, Math.PI * 2), r = rr(0.08, 0.45) * (1 - Math.exp(-(d - fall) * 9)); s.visible = true; s.position.set(land[0] + Math.cos(a) * r, floor + 0.004, land[2] + Math.sin(a) * r); s.rotation.set(0, a * 3, 0); }
};

// ---- FX: golden motes from the seal, porcelain glints when the cup shatters ----
const NSP = 600, spPos = new Float32Array(NSP * 3), spCol = new Float32Array(NSP * 3), spSize = new Float32Array(NSP);
const spGeo = new THREE.BufferGeometry(); spGeo.setAttribute("position", new THREE.BufferAttribute(spPos, 3)); spGeo.setAttribute("color", new THREE.BufferAttribute(spCol, 3)); spGeo.setAttribute("size", new THREE.BufferAttribute(spSize, 1));
const sparks = new THREE.Points(spGeo, new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, uniforms: { uH: { value: 1 } },
  vertexShader: "attribute float size; attribute vec3 color; varying vec3 vC; uniform float uH; void main(){ vC=color; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=max(2.,size*uH/-mv.z); }",
  fragmentShader: "varying vec3 vC; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=dot(p,p); if(r>1.) discard; gl_FragColor=vec4(vC*(1.-r),1.); }" }));
sparks.frustumCulled = false; scene.add(sparks);
let nsp = 0;
function emit(seed, p0, t, life, n, speed, col, up = [0.35, 1], toward = [0, 0, 0], size = [0.025, 0.05], grav = 4.9, floor = 0.2) {
  srand(seed); for (let i = 0; i < n && nsp < NSP; i++) { const a = rr(0, Math.PI * 2), u = rr(up[0], up[1]), sp = rr(speed[0], speed[1]), l = rr(life * 0.5, life), h = Math.sqrt(1 - u * u);
    const v = V.add([Math.cos(a) * h * sp, u * sp, Math.sin(a) * h * sp], toward); const e = Math.max(0, 1 - t / l);
    spPos.set(t < l && t >= 0 ? [p0[0] + v[0] * t, Math.max(p0[1] + v[1] * t - grav * t * t, floor), p0[2] + v[2] * t] : [0, -99, 0], nsp * 3); spSize[nsp] = rr(size[0], size[1]); spCol.set(col.map((c) => c * e), nsp * 3); nsp++; }
}
function updFX(t, camPos) {
  nsp = 0;
  // golden motes drifting up out of the open box / around the raised seal
  if (SEAL.glow != null && t > SEAL.glow) { const c = sealG.position.toArray(); const f = Math.min(1, (t - SEAL.glow) / 0.6) * Math.max(0.25, 1 - (t - SEAL.glow - 6) / 6);
    for (let k = 0; k < 14; k++) { const tk = SEAL.glow + k * 0.35; const per = 4.9; const d = ((t - tk) % per + per) % per; if (t < tk) continue; emit(700 + k * 13, V.add(c, [0, 0.08, 0]), d, 2.4, 9, [0.15, 0.6], [5 * f, 3.6 * f, 1.2 * f], [0.5, 1], [0, 0.25, 0], [0.012, 0.03], -0.02, -9); } }
  if (CUP.drop != null && CH.linhao?.pos) { const d = t - CUP.drop - (CUP.fall ?? 0.42); if (d > 0 && d < 0.8) { const p = CH.linhao.pos; const land = lw(p, CH.linhao.yaw || 0, [CUPL[0], 0, CUPL[2]]);
    emit(4040, [land[0] + 0.1, p[1] + 0.05, land[2] + 0.15], d, 0.6, 50, [1, 2.6], [3.2, 3.2, 3.4], [0.3, 0.9], [0, 0, 0], [0.012, 0.026], 4.9, p[1] + 0.01); } }
  for (; nsp < NSP; nsp++) { spPos[nsp * 3 + 1] = -99; spCol.fill(0, nsp * 3, nsp * 3 + 3); }
  spGeo.attributes.position.needsUpdate = spGeo.attributes.color.needsUpdate = spGeo.attributes.size.needsUpdate = true;
}

// ---- post: Render -> Bokeh (alpha-aware depth) -> Bloom -> Output(ACES+sRGB) -> Grade -> Captions ----
class CutoutBokehPass extends BokehPass {
  render(r, w, rd, dt, m) { for (const C of CHARS) if (!C.is3d) C.mesh.material = C.depth; const hid = [sparks, sky, moon, stars, ...CHARS.map((c) => c.blob)].filter((o) => o.visible); hid.forEach((o) => (o.visible = false));
    super.render(r, w, rd, dt, m); for (const C of CHARS) if (!C.is3d) C.mesh.material = C.mat; hid.forEach((o) => (o.visible = true)); }
}
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }));
composer.renderToScreen = false;
composer.addPass(new RenderPass(scene, camera));
const bokeh = new CutoutBokehPass(scene, camera, { focus: 5, aperture: 0.0008, maxblur: 0.006 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.35, 0.4, 4.0); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uSat: { value: 1.1 }, uVig: { value: 0.18 }, uNight: { value: 0 } }, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "uniform sampler2D tDiffuse; uniform float uSat,uVig,uNight; varying vec2 vUv; void main(){ vec2 px=vec2(1./1080.,1./1920.); vec3 c=texture2D(tDiffuse,vUv).rgb; vec3 bl=(texture2D(tDiffuse,vUv+vec2(px.x,0.)).rgb+texture2D(tDiffuse,vUv-vec2(px.x,0.)).rgb+texture2D(tDiffuse,vUv+vec2(0.,px.y)).rgb+texture2D(tDiffuse,vUv-vec2(0.,px.y)).rgb)*.25; c=max(c+(c-bl)*.45,0.); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,uSat); vec2 q=vUv-.5; c*=1.-(uVig+uNight*0.2)*dot(q,q)*2.2; c=mix(c*vec3(0.98,0.99,1.03),c*vec3(1.03,1.0,0.96),smoothstep(.3,.9,l)); gl_FragColor=vec4(clamp(c,0.,1.),1.); }" });
composer.addPass(grade);
const capCv = document.createElement("canvas"); capCv.width = W; capCv.height = H; const capG = capCv.getContext("2d"); const capTex = new THREE.CanvasTexture(capCv);
const capPass = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tCap: { value: null } }, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "uniform sampler2D tDiffuse,tCap; varying vec2 vUv; void main(){ vec4 c=texture2D(tDiffuse,vUv); vec4 k=texture2D(tCap,vUv); gl_FragColor=vec4(mix(c.rgb,k.rgb,k.a),1.); }" });
capPass.uniforms.tCap.value = capTex; composer.addPass(capPass);
const rtA = new THREE.WebGLRenderTarget(W, H), rtB = new THREE.WebGLRenderTarget(W, H);
const copyQ = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: FS_QUAD_VS, fragmentShader: "uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor=texture2D(t,vUv); }" }));
const mixQ = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { a: { value: rtA.texture }, b: { value: rtB.texture }, k: { value: 0 } }, vertexShader: FS_QUAD_VS, fragmentShader: "uniform sampler2D a,b; uniform float k; varying vec2 vUv; void main(){ gl_FragColor=vec4(mix(texture2D(a,vUv).rgb,texture2D(b,vUv).rgb,k),1.); }" }));

// ---- lighting preset per shot ----
function applyLight(P, center) {
  renderer.toneMappingExposure = P.exposure; sky.material.uniforms.uExp.value = P.exposure;
  sun.color.set(P.sun); sun.intensity = P.sunI; hemi.color.set(P.hemiSky); hemi.groundColor.set(P.hemiGnd);
  scene.fog.color.set(P.fog[0]); scene.fog.near = P.fog[1]; scene.fog.far = P.fog[2];
  setSky(P); scene.environment = ENVMAP[P.key]; scene.environmentIntensity = P.env; hemi.intensity = P.hemiI * 0.4;
  bounce.color.set(P.gnd).lerp(new THREE.Color(P.sun), 0.35); bounce.intensity = P.sunI * (P.night ? 0.05 : 0.16);
  bounce.target.position.set(...center); bounce.position.set(...V.add(center, [-P.dir.x * 40, -30, -P.dir.z * 40]));
  bloom.strength = P.bloom[0]; bloom.radius = P.bloom[1]; grade.uniforms.uSat.value = P.sat; grade.uniforms.uNight.value = P.night;
  { const f = P.dir.clone().negate(), r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), u = new THREE.Vector3().crossVectors(r, f), c = new THREE.Vector3(...center);
    const tx = (sun.shadow.camera.right - sun.shadow.camera.left) / sun.shadow.mapSize.x, a = Math.round(c.dot(r) / tx) * tx, b = Math.round(c.dot(u) / tx) * tx, d = c.dot(f);
    const cs = r.multiplyScalar(a).add(u.multiplyScalar(b)).add(f.multiplyScalar(d)); sun.target.position.copy(cs); sun.position.copy(cs).addScaledVector(P.dir, 90); }
  const n = P.night; moon.visible = stars.visible = n > 0;
  moon.position.set(...V.add(camera.position.toArray(), V.mul([P.dir.x, P.dir.y * 0.8, P.dir.z], 700)));
  PRACT.forEach((l, i) => (l.intensity = n * (i < 3 ? (STORY.hallI ?? 12) : (STORY.yardI ?? 8))));
  faceFill.intensity = n ? (STORY.fillI ?? 5) : 1.2; faceFill.position.copy(camera.position).add(new THREE.Vector3(0, 0.45, 0));
  for (const l of SPOTS) { l.intensity = n * (STORY.spotI ?? 38); l.castShadow = n > 0; }
  lanternMat.emissiveIntensity = n ? 1.3 : 0.05; bannerM.material.emissiveIntensity = n ? 0.25 : 0.08;
}

// ---- camera direction ----
const cl = (x) => Math.max(0, Math.min(1, x));
const EASE = { easeInOutCubic: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), easeOutCubic: (u) => 1 - Math.pow(1 - u, 3), easeOutExpo: (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u)) };
function cr(pts, u) { const n = pts.length - 1, f = Math.min(u * n, n - 1e-6), i = Math.floor(f), t = f - i; const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, n)];
  return [0, 1, 2].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t)); }
function camRaw(sh, t) {
  const s0 = sh.depart ?? sh.start, end = sh.arrive ?? sh.end; const u = EASE[sh.ease](cl((t - s0) / (end - s0)));
  let pos = cr(sh.path, u), look = cr(sh.look, u);
  const hd = [0.012 * Math.sin(t * 1.9 + 0.4) + 0.006 * Math.sin(t * 3.3), 0.009 * Math.sin(t * 2.3 + 1.1), 0.008 * Math.sin(t * 1.6 + 2.2)];
  pos = V.add(pos, hd); look = V.add(look, V.mul(hd, 0.5));
  const shake = (ti, amp, dur) => { const d = t - ti; if (d >= 0 && d < dur) { const k = 1 - d / dur; look = V.add(look, [Math.sin(d * 140) * amp * k, Math.cos(d * 120) * amp * 0.8 * k, 0]); } };
  for (const [ti, amp, dur] of STORY.shakes || []) shake(ti, amp, dur);
  return { pos, look };
}
// Obstacle avoidance is smoothed in TIME: the correction at t is the strongest (time-weighted) correction needed within +-0.27 s,
// so the camera starts rising / side-stepping before it reaches an obstacle and settles after it - no sudden hops at any speed.
// Fully deterministic (pure function of t), so parallel render workers agree frame by frame.
let _qaLog = true;
function camAt(sh, t) {
  const raw = camRaw(sh, t); let best = [0, 0, 0], bw = 0; _qaLog = false;
  for (let k = -8; k <= 8; k++) { const r = k === 0 ? raw : camRaw(sh, t + k / 30), f = V.sub(camClear(camRepel(r.pos, r.look), r.look), r.pos), m = Math.hypot(...f);
    if (m < 1e-4) continue; const w = Math.exp(-((k / 5) ** 2)); bw = Math.max(bw, w * m);
    for (let c = 0; c < 3; c++) if (Math.abs(w * f[c]) > Math.abs(best[c])) best[c] = w * f[c]; } // per-axis envelope: continuous in t
  _qaLog = true; if (bw > 0.05) QA.near.push([+QA.now.toFixed(3), "avoid", +bw.toFixed(2)]);
  camClear(raw.pos, raw.look, true); // occlusion report only
  return { pos: camSafe(V.add(raw.pos, best), raw.look), look: raw.look };
}
function camInside(p) { const e = 0.14; for (const S of ENV.SOLIDS) if (p[0] > S.min[0] - e && p[0] < S.max[0] + e && p[1] > S.min[1] - e && p[1] < S.max[1] + e && p[2] > S.min[2] - e && p[2] < S.max[2] + e) return S.tag;
  for (const C of CHARS) if (C.mesh.visible && C.pos && Math.hypot(p[0] - C.pos[0], p[2] - C.pos[2]) < 0.38 * (C.radius / 0.3) && p[1] > C.pos[1] - 0.1 && p[1] < C.pos[1] + 1.9) return C.name;
  if (p[1] < groundAt(p[0], p[2], p[1]) + 0.06) return "ground"; return null; }
// soft repulsion: the camera glides over low obstacles (benches, crates, tables) and sidesteps posts/walls instead of passing through them.
// The correction is a continuous function of the camera position, so a moving camera stays smooth.
function camRepel(pos, look) { let [x, y, z] = pos; let lift = 0, push = [0, 0], what = ""; const M = 0.8;
  for (const S of ENV.SOLIDS) { const qx = Math.max(S.min[0], Math.min(x, S.max[0])), qz = Math.max(S.min[2], Math.min(z, S.max[2])); const d = Math.hypot(x - qx, z - qz);
    if (d > M || y > S.max[1] + 0.35 || y < S.min[1] - 0.3) continue; const w = sstep((M - d) / M);
    if (S.max[1] - y < 0.9 && Math.min(S.max[0] - S.min[0], S.max[2] - S.min[2]) > 0.4) { const need = (S.max[1] + 0.22 - y) * w; if (need > lift) { lift = need; what = S.tag; } }
    else { const nx = d > 1e-4 ? (x - qx) / d : 0, nz = d > 1e-4 ? (z - qz) / d : 1; push[0] += nx * (M - d) * w; push[1] += nz * (M - d) * w; what = S.tag; } }
    return [x + push[0], y + lift, z + push[1]]; }
// occluder clearance: a low object (bench back, crate, table) sitting between a nearby camera and its subject would fill the frame
// with a blurry plank. Lift the camera just enough that the sight line clears the object's top (smoothly faded in by distance).
function rayBox(o, d, S) { let t0 = 0, t1 = 1; for (let k = 0; k < 3; k++) { if (Math.abs(d[k]) < 1e-9) { if (o[k] < S.min[k] || o[k] > S.max[k]) return -1; continue; }
  let a = (S.min[k] - o[k]) / d[k], b = (S.max[k] - o[k]) / d[k]; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return -1; } return t0; }
function camClear(pos, look, reportOnly = false) { let y = pos[1], what = "";
  for (const [tgt, R] of [[look, 3.2], [V.add(look, [0, -0.75, 0]), 1.5]]) { const d = V.sub(tgt, pos), D = Math.hypot(d[0], d[2]); if (D < 0.3) continue; // centre + lower frame
  for (const S of ENV.SOLIDS) { const t = rayBox(pos, d, S); if (t < 0 || t > 0.85) continue; const s = t * D; if (s > R) continue;
    const top = S.max[1] + 0.08; if (top - pos[1] > 1.3) { if (reportOnly) QA.occl.push([+QA.now.toFixed(3), S.tag, +s.toFixed(2)]); continue; } // tall occluder: report only
    const f = Math.min(0.9, s / D), need = Math.min(pos[1] + 1.1, (top - tgt[1] * f) / (1 - f)), w = sstep((R - s) / (R * 0.4)); const ny = pos[1] + Math.max(0, need - pos[1]) * w; if (ny > y) { y = ny; what = S.tag; } } }
  return reportOnly ? pos : [pos[0], y, pos[2]]; }
function camSafe(pos, look) { let tag = camInside(pos); if (!tag) return pos; QA.cam.push([+QA.now.toFixed(3), tag]);
  const d = V.norm(V.sub(look, pos)); let p = pos; for (let i = 0; i < 80 && camInside(p); i++) p = V.add(p, V.mul(d, 0.05)); // slide towards the subject until clear
  if (camInside(p)) p = V.add(pos, [0, 0.6, 0]); return p; }
// one word at a time; every word pops in (scale 1.18 -> 1 in 0.12 s), story keywords are yellow and a bit bigger
function drawCaption(t) {
  let w = null, ws = 0; for (const [s0, x] of STORY.words) if (t >= s0) { w = x; ws = s0; }
  const cs = W / 720; capG.clearRect(0, 0, W, H);
  if (w) { const key = isKey(w), u = Math.min(1, (t - ws) / 0.12), pop = 1 + 0.18 * (1 - u) * (1 - u); let fs = Math.round((key ? 68 : 60) * cs); capG.font = `800 ${fs}px Montserrat`;
    while (capG.measureText(w).width > W * 0.86 && fs > 36 * cs) { fs -= 2; capG.font = `800 ${fs}px Montserrat`; }
    capG.save(); capG.translate(W / 2, 0.712 * H); capG.scale(pop, pop); capG.textAlign = "center"; capG.textBaseline = "alphabetic"; capG.lineJoin = "round";
    capG.shadowColor = "rgba(0,0,0,0.6)"; capG.shadowBlur = 6 * cs; capG.shadowOffsetY = 3 * cs; capG.lineWidth = 10 * cs; capG.strokeStyle = "#000"; capG.strokeText(w, 0, 0);
    capG.shadowColor = "transparent"; capG.fillStyle = key ? "#FFD23F" : "#fff"; capG.fillText(w, 0, 0); capG.restore(); }
  capTex.needsUpdate = true;
}function updateWorld(t) {
  const g = STORY.gateOpen ?? 1e9, a = sstep((t - g) / 1.4) * Math.PI * 0.5;
  doorL.rotation.y = a; doorR.rotation.y = -a; doorL.updateMatrixWorld(); doorR.updateMatrixWorld();
  placeBoxRest(t);
}
// ---- QA: everything that should TOUCH the ground or a held object is measured every frame (scripts/qa_clip.mjs) ----
// GROUNDED: { name, on: () => bool, pts: () => [THREE.Vector3 world contact points] } (hooves, wheels, feet of props/animals).
// A contact set must have its LOWEST point on the ground: > 3 cm above = "float", > 3 cm below = "sink".
const GROUNDED = [], _qv = new THREE.Vector3();
function qaGround() { for (const g of GROUNDED) { if (!g.on()) continue; let gap = 1e9; for (const p of g.pts()) gap = Math.min(gap, p.y - groundAt(p.x, p.z, p.y));
  if (gap > 0.03) QA.ground.push([+QA.now.toFixed(3), g.name + ":float", +gap.toFixed(3)]); else if (gap < -0.03) QA.ground.push([+QA.now.toFixed(3), g.name + ":sink", +(-gap).toFixed(3)]); } }
// a held hand (kf.holdL/holdR) must arrive ON its target: > 4.5 cm away at full weight = "reach" (move the character closer)
function qaReach(C, st) { const R = st.reach; if (!R || !C.S) return; for (const [sd, h] of [["L", C.S.handL], ["R", C.S.handR]]) { const tg = R[sd], w = R["w" + sd] ?? R.w ?? 1; if (!tg || w < 0.9) continue; if (Math.hypot(tg[0] - C.mesh.position.x, tg[2] - C.mesh.position.z) > 2.0) continue;
  h.getWorldPosition(_qv); const d = Math.hypot(_qv.x - tg[0], _qv.y - tg[1], _qv.z - tg[2]); if (d > 0.045) QA.reach.push([+QA.now.toFixed(3), C.name + ":" + sd, +d.toFixed(3)]); } }
// GROUNDED.push({ name: "cart", on: () => cart.visible, pts: () => [...wheel contact points] }); // add animals / vehicles / standing props here
function renderShot(sh, t, out, dry = false) {
  const P = PRESETS[sh.lighting || "night"];
  QA.now = t; const { pos, look } = camAt(sh, t);
  camera.position.set(...pos); camera.fov = sh.fov; camera.updateProjectionMatrix(); camera.lookAt(...look); sky.position.copy(camera.position); SKY_U.uTime.value = t; stars.position.copy(camera.position);
  placeBoxRest(t);
  const R = reactAt(t), Mo = mouthAt(t);
  const STS = new Map(); for (const C of CHARS) { const list = STORY.chars[C.name]; const st = list && list.length ? charPose(list, t) : { hide: true };
    STS.set(C, st); C.pos = st.hide ? null : [...st.at]; if (st.hide) C.mesh.visible = C.blob.visible = false; } // pre-pass: everyone's target spot (for faceTo + collisions)
  for (const C of CHARS) { const st = STS.get(C); if (st.hide) continue; if (st.talk) st.mouth = Mo; { const tw = talkW(st, t), foc = sh.focus === C.name ? 1 : 0, dr = headDrift(t, CHARS.indexOf(C), Math.max(tw, foc * 0.6));
      st.nod = R.nod * tw + dr.pitch + (st.nods ? yesNods(t - st.kt, st.nods) : 0); st.look = (st.look || 0) + dr.yaw; if (tw > 0 || foc) st.brow = R.brow * Math.max(tw, foc); }
    updateChar(C, st, t, pos); if (dry) qaReach(C, st); }
  if (dry) qaGround();
  const center = V.lerp(look, pos, 0.25);
  applyLight(P, center);
  updFX(t, pos); sparks.material.uniforms.uH.value = H / 2 / Math.tan(sh.fov * Math.PI / 360);
  const fc = typeof sh.focus === "string" && CH[sh.focus]?.pos ? V.add(CH[sh.focus].pos, [0, 1.3, 0]) : null;
  bokeh.uniforms.focus.value = fc ? V.len(V.sub(pos, fc)) : (typeof sh.focus === "number" ? sh.focus : V.len(V.sub(pos, look)));
  if (dry) return;
  if (NOCAP) { capG.clearRect(0, 0, W, H); capTex.needsUpdate = true; } else drawCaption(t);
  composer.render();
  copyQ.material.uniforms.t.value = composer.readBuffer.texture; renderer.setRenderTarget(out); copyQ.render(renderer);
}
window.renderFrame = (n) => {
  const t = n / FPS; updateWorld(t); SUNFX.uTime.value = t;
  const act = STORY.shots.filter((s) => t >= s.start && t < s.end); if (!act.length) act.push(STORY.shots.at(-1)); if (FORCE_SHOT) { act.length = 0; act.push(STORY.shots.find((x) => x.id === FORCE_SHOT)); }
  renderShot(act[0], t, rtA); let k = 0;
  if (act.length > 1) { renderShot(act[1], t, rtB); k = (t - act[1].start) / (act[0].end - act[1].start); }
  mixQ.material.uniforms.b.value = act.length > 1 ? rtB.texture : rtA.texture; mixQ.material.uniforms.k.value = k;
  renderer.setRenderTarget(null); mixQ.render(renderer); return t;
};
window.qaFrame = (n) => { const t = n / FPS; updateWorld(t); for (const sh of STORY.shots.filter((s) => t >= s.start && t < s.end)) renderShot(sh, t, null, true); };
window.scanFrame = (n) => { const t = n / FPS; updateWorld(t); const act = STORY.shots.filter((s) => t >= s.start && t < s.end); const sh = act[0] || STORY.shots.at(-1); renderShot(sh, t, null, true);
  const o = { shot: sh.id }; const v = new THREE.Vector3(); for (const C of CHARS) { if (!C.mesh.visible) continue; C.S.handR.getWorldPosition(v); const hr = v.toArray(); C.S.handL.getWorldPosition(v);
    o[C.name] = [...C.pos.map((x) => +x.toFixed(3)), +(C.yaw || 0).toFixed(3), ...hr.map((x) => +x.toFixed(3)), ...v.toArray().map((x) => +x.toFixed(3))]; } return o; };
window.READY = true;
window.camAt = camAt; window.STORY = STORY; window.CH = CH;
window.TOTAL_FRAMES = Math.round(STORY.duration * FPS);
