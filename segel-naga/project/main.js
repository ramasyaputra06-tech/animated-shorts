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
import { OUTFIT_SN } from "./characters/castSegelNaga.js";
import { SUNFX, sunfx, addPatch, windDepth } from "./engine/sunfx.js";
import { INV_ACES, FS_QUAD_VS } from "./engine/shaders.js";

const EP = new URLSearchParams(location.search).get("ep"), EPS = EP ? (EP === "lineup" ? "_lineup" : `_eps${EP}`) : ""; // default: the current episode (shots.json); ?ep=1 -> shots_eps1.json, ?ep=lineup -> shots_eps_lineup.json
const STORY = await (await fetch(`./story/shots${EPS}.json`)).json();
// optional voice loudness envelope (scripts/voice_env.py) -> real lip-sync; without it mouths follow the word timings
const VENV = await fetch(`./story/voice_env${EPS}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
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
await document.fonts.load("900 100px Montserrat"); await document.fonts.load('100px "Lilita One"'); await document.fonts.load("700 100px Fredoka");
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
for (const c of STORY.cast) { const P3 = c.guest != null ? guestOutfit(c.guest) : { ...(OUTFIT[c.outfit] || OUTFIT_SN[c.outfit]) }; P3.scale = c.scale ?? 1; if (c.traitSeed != null) P3.traits = faceTraits(c.traitSeed, false); makeChar(c.name, P3); }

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
function charPose(list, t) { const { cur, prev } = charState(list, t); const s = { ...cur, kt: cur.t, kfPrev: prev && prev !== cur ? prev : null }; if (s.kfPrev && (cur.cut || V.len(V.sub(cur.from || cur.at, s.kfPrev.at)) > 0.6)) s.snapTurn = true; // teleport (cut) -> no turning blend
  poseBlend(list, t, s); smoothNum(list, t, s, "tilt", 0.3); smoothNum(list, t, s, "kneel", 0.6); smoothNum(list, t, s, "sit", cur.sitDur ?? 0.7); walkState(cur, t, s); if (cur.sit) s.walk = null; if (s.snapTurn) { s.kneel = cur.kneel || 0; s.sit = cur.sit || 0; s.tilt = (cur.tilt || 0); } // after a cut: already in the new posture
  if (cur.tremble) { s.tilt += 5 * Math.sin(t * 41) + 3 * Math.sin(t * 27); s.roll = 0.025 * Math.sin(t * 35); }
  if (cur.laughBob) s.roll = 0.03 * Math.sin(t * 17); s.lie = cur.lie || 0; return s; }

// ---- speech + reactions ----
const KEYW = new Set((Array.isArray(STORY.keywords) ? STORY.keywords || [] : Object.keys(STORY.keywords || {})).map((w) => w.toLowerCase()));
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
// lying (kf.lie = 1): the body is pitched back (face up), a little short of flat so the big head, the back and the heels all rest on the floor
const LIE_PITCH = Math.PI / 2 - 0.08;
const _ey = (m) => Math.hypot(m.matrixWorld.elements[1], m.matrixWorld.elements[5], m.matrixWorld.elements[9]); // half-height of a scaled sphere mesh in world y
function lowestOf(C) { let lo = 1e9; for (const m of [C.S.head.children[0], C.S.footL, C.S.footR]) { const p = m.getWorldPosition(new THREE.Vector3()); lo = Math.min(lo, p.y - _ey(m)); } return lo; }
const angLerp = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };
// per-character prop hooks: run after the body is placed, before the rig is posed (they set st.reach and move the props)
const HOOKS = {};
function updateChar(C, st, t, camPos, others = CHARS) {
  const pos = st.hide ? st.at : st.roof ? [st.at[0], gateRoofY(st.at[0], st.at[2]) - (st.roofDy || 0), st.at[2]] : (st.sit || 0) > 0.001 || st.lie ? [...st.at] : resolveChar(C, st.at, st.at[1], others);
  C.pos = pos; C.st = st;
  if (st.hide) { C.mesh.visible = false; C.blob.visible = false; return pos; }
  C.mesh.visible = true;
  st.blink = STORY.blinks.some((b) => t >= b + C.name.length * 0.07 && t < b + C.name.length * 0.07 + 0.1); st.breathe = 0.014 * Math.sin(t * Math.PI * 2 * 0.8 + C.name.length); st.t = t;
  const camYaw = Math.atan2(camPos[0] - pos[0], camPos[2] - pos[2]);
  const yawOf = (k) => { if (!k) return camYaw; if (k.faceTo) { const ft = typeof k.faceTo === "string" ? (CH[k.faceTo].pos || [0, 0, 0]) : k.faceTo; return Math.atan2(ft[0] - pos[0], (ft.length === 3 ? ft[2] : ft[1]) - pos[2]); }
    if (k.facing != null) return k.facing * Math.PI / 180; return camYaw; };
  const walkYawOf = (k) => { if (!k || !k.from || k.keepYaw) return null; const d = k.dest || k.at; return Math.atan2(d[0] - k.from[0], d[2] - k.from[2]); };
  const kfYaw = (k, dt) => { if (!k.from || k.keepYaw) return yawOf(k); const wy = walkYawOf(k), dur = k.dur ?? 1.6; return dt < dur - 0.45 ? wy : angLerp(wy, yawOf({ ...k, from: null }), sstep((dt - dur + 0.45) / 0.6)); };
  // yaw through the keyframe chain: each keyframe turns from wherever the previous one actually was (recursive, unwrapped: no snaps, no direction flips)
  const KL = STORY.chars[C.name]; let ci = KL.length - 1; while (ci > 0 && KL[ci].t > st.kt + 1e-6) ci--;
  const yawK = (i, time, depth) => { const k = KL[i], inner = kfYaw(k, time - k.t); if (i === 0 || depth === 0) return inner; const pk = KL[i - 1];
    if (pk.hide || k.cut || V.len(V.sub(k.from || k.at, pk.at)) > 0.6) return inner;
    const ref = k.from && !k.keepYaw ? walkYawOf(k) : inner, y0 = angLerp(ref, yawK(i - 1, k.t, depth - 1), 1), dA = Math.min(Math.PI, Math.abs(inner - y0));
    return y0 + (inner - y0) * sstep((time - k.t) / (0.32 + 0.4 * dA / Math.PI)); };
  let yaw = KL[ci] && Math.abs(KL[ci].t - st.kt) < 1e-6 ? yawK(ci, st.t, 4) : kfYaw(st, st.t - st.kt);
  C.blob.visible = true; C.blob.position.set(pos[0], pos[1] + 0.012, pos[2]); C.blob.rotation.z = -yaw; C.blob.scale.set(1, 1, 1);
  if (st.lie) { const mid = lw(pos, yaw, [0, 0, -0.72 * (C.S.P.scale || 1)]); C.blob.position.set(mid[0], pos[1] + 0.012, mid[2]); C.blob.scale.set(1.0, 4.6, 1); }
  C.yaw = yaw; if (HOOKS[C.name]) HOOKS[C.name](C, st, pos, yaw, t); else holdHook(C, st);
  C.S.root.position.set(...pos); C.S.root.rotation.set(st.lie ? -LIE_PITCH * st.lie : 0, yaw, st.roll || 0, "YXZ"); C.S.update(st); C.S.root.updateMatrixWorld(true);
  if (st.lie) { const lift = pos[1] - lowestOf(C); C.S.root.position.y += lift; C.S.update(st); C.S.root.updateMatrixWorld(true); }
  return pos;
}
// hands: kf.holdL / kf.holdR = [x,y,z] world points (blend from the previous keyframe's points, so held hands never snap)
const rH = (q) => { if (!q || Array.isArray(q) || !q.on) return q; const O = CH[q.on]; return O && O.pos && O.mesh.visible ? lw(O.pos, O.yaw ?? 0, q.l) : null; }; // {on: name, l: [x,y,z]} = a point on another (already updated) character
function holdHook(C, st) { const t = st.t, u = sstep((t - st.kt) / 0.45), P = st.kfPrev; let any = false; const R = { ...(st.reach || {}) };
  const near = (q0) => { const q = rH(q0); return q && Math.hypot(q[0] - st.at[0], q[2] - st.at[2]) < 2.0 ? q : null; }; // a target left behind at another set (cut/teleport) is never reached for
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
  if (cur && cur.mode === "table") { const u = sstep((t - cur.t) / 0.6); if (u >= 1 || !BOX_FROM || !cur.from) { boxG.position.set(...BOX_REST); boxG.rotation.set(0, 0, 0); } }
  const carried = cur && cur.mode === "carry"; lidPivot.rotation.x = carried ? 0 : -lidAng(t); // a carried box is always shut
  boxG.updateMatrixWorld(true);
  const inBox = boxG.localToWorld(new THREE.Vector3(0, BX.t + 0.004, 0)).toArray(); sealG.position.set(...inBox); sealG.rotation.set(0, boxG.rotation.y, 0);
  sealG.visible = boxG.visible && !carried && t > (SEAL.open ?? 1e9) - 0.3;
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
  cupG.visible = !!st.cup || (CUP.drop != null && t >= CUP.drop && C.pos); if (CUP.drop != null) for (const s of SHARDS) s.visible = false;
  if (!cupG.visible) return holdHook(C, st); // (Eps 4: his palm holds and the arm-grabs by others use plain holds)
  const hold = lw(pos, yaw, CUPL);
  if (CUP.drop == null || t < CUP.drop) { cupG.position.set(hold[0], hold[1] - 0.02, hold[2]); cupG.rotation.set(0, 0, 0); st.reach = { R: [hold[0], hold[1] + 0.015, hold[2]], w: 1 }; return; }
  const d = t - CUP.drop, floor = groundAt(hold[0], hold[2], pos[1]) + 0.001, fall = Math.sqrt(2 * (hold[1] - floor) / 9.8);
  if (d < fall) { cupG.position.set(hold[0] + d * 0.25, hold[1] - 0.02 - 4.9 * d * d, hold[2] + d * 0.35); cupG.rotation.set(d * 5, 0, d * 3); st.reach = { R: [hold[0], hold[1] + 0.015, hold[2]], w: 1 - sstep(d / 0.25) }; return; }
  cupG.visible = false; const land = [hold[0] + fall * 0.25, floor, hold[2] + fall * 0.35]; srand(611);
  for (const s of SHARDS) { const a = rr(0, Math.PI * 2), r = rr(0.08, 0.45) * (1 - Math.exp(-(d - fall) * 9)); s.visible = true; s.position.set(land[0] + Math.cos(a) * r, floor + 0.004, land[2] + Math.sin(a) * r); s.rotation.set(0, a * 3, 0); }
};

// ===== Segel Naga Eps 2+: arrow + letter, archer's bow, teapot + tea cup, Nenek's hairpin, Lin Xue's wrist (scratch + crescent birthmark), petals in the wind =====
// Every prop is real 3D geometry with PBR materials; every prop a hand uses is placed by the story and the hand REACHES it (IK, QA 'reach').
const AR = STORY.arrow || null, TEA = STORY.tea || null, PIN = STORY.pin || null, WRIST = STORY.wrist || null, LETTER = STORY.letter || null, WIND = STORY.wind || null;
const pm = (c, o = {}) => flat(std(null, { rough: o.rough ?? 0.5, metal: o.metal ?? 0, phys: o.phys, extra: { color: new THREE.Color(c), ...(o.extra || {}) } }));
const qFromTo = (a, b) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(...a), new THREE.Vector3(...V.norm(b)));
// gate roof surface (same formula and numbers as hipRoof(R.tiles, 0, 13.5, 3.9, 3.6, 1.7, 1.5, 2.2, W, 0.6) in world/mansion.js)
function gateRoofY(x, z) { const hx = 3.6, hz = 1.7, ridge = 2.2, h = 1.5, lift = 0.6, y0 = 3.9, u = x / hx, v = (z - 13.5) / hz; if (Math.abs(u) > 1 || Math.abs(v) > 1) return null;
  const a = Math.max(0, (Math.abs(x) - ridge) / (hx - ridge)), m = Math.min(1, Math.max(a, Math.abs(v)));
  return y0 + h * Math.pow(1 - m, 1.55) + lift * Math.pow(Math.abs(u), 7) * Math.pow(Math.abs(v), 5) * 3 + lift * 0.25 * Math.pow(m, 6); }

// ---- the black arrow (local: tip at the origin, shaft along -z) + rolled letter tied on with red cord ----
const ARROW_L = 0.84;
const arrowG = new THREE.Group(); arrowG.visible = false; scene.add(arrowG);
const shaftMat = pm("#221B19", { rough: 0.36, phys: { clearcoat: 0.6, clearcoatRoughness: 0.25 } }), ironMat = pm("#4C5057", { rough: 0.3, metal: 0.9 });
const featherMat = pm("#141216", { rough: 0.65, phys: { sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color("#5A6478") }, extra: { side: THREE.DoubleSide } });
const paperTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#EFE4C8"; g.fillRect(0, 0, 256, 256); srand(9);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${120 + rr(0, 60) | 0},${100 + rr(0, 50) | 0},60,${rr(0.03, 0.09)})`; g.fillRect(rr(0, 256), rr(0, 256), rr(1, 14), rr(0.5, 1.5)); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const paperMat = flat(std(paperTex, { rough: 0.85, phys: { sheen: 0.4, sheenRoughness: 0.8 } })), cordMat = pm("#B4232A", { rough: 0.7, phys: { sheen: 0.6 } });
{ const sh = bm(new THREE.CylinderGeometry(0.0055, 0.0055, ARROW_L - 0.07, 10), shaftMat, [0, 0, -0.07 - (ARROW_L - 0.07) / 2], arrowG); sh.rotation.x = Math.PI / 2;
  const hd = bm(new THREE.ConeGeometry(0.017, 0.075, 4), ironMat, [0, 0, -0.0375], arrowG); hd.rotation.x = Math.PI / 2; hd.scale.set(1.5, 1, 0.3);
  bm(new THREE.CylinderGeometry(0.0075, 0.006, 0.02, 10), ironMat, [0, 0, -0.08], arrowG).rotation.x = Math.PI / 2; // socket
  const vane = new THREE.Shape(); vane.moveTo(0, 0); vane.lineTo(0.12, 0); vane.quadraticCurveTo(0.1, 0.03, 0.02, 0.024); vane.lineTo(0, 0.006); vane.closePath();
  for (let k = 0; k < 3; k++) { const vg = new THREE.Group(); vg.position.z = -ARROW_L + 0.14; vg.rotation.z = k * Math.PI * 2 / 3; arrowG.add(vg); const v = bm(new THREE.ShapeGeometry(vane, 6), featherMat, [0, 0.004, 0], vg); v.rotation.y = Math.PI / 2; }
  bm(new THREE.CylinderGeometry(0.0068, 0.0068, 0.018, 10), ironMat, [0, 0, -ARROW_L + 0.009], arrowG).rotation.x = Math.PI / 2; // nock
  const sc = bm(new THREE.CylinderGeometry(0.012, 0.012, 0.085, 16), paperMat, [0.0185, 0, -0.5], arrowG); sc.rotation.x = Math.PI / 2; arrowG.userData.scroll = sc;
  for (const z of [-0.475, -0.525]) { const c = bm(new THREE.TorusGeometry(0.0115, 0.0022, 6, 20), cordMat, [0.009, 0, z], arrowG); c.scale.set(1.75, 1.08, 1); arrowG.userData["cord" + z] = c; } }
// a torn scrap of Lin Xue's sleeve caught on the fletching after the graze
const scrapTex = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 96; const g = c.getContext("2d"); g.fillStyle = "#F4EEF2"; g.beginPath(); g.moveTo(0, 0); g.lineTo(128, 0);
  for (let x = 128; x >= 0; x -= 8) g.lineTo(x, 70 + ((x * 37) % 23)); g.closePath(); g.fill(); g.fillStyle = "#F28AB0"; for (const [x, y] of [[30, 30], [80, 44]]) for (let q = 0; q < 5; q++) { g.beginPath(); g.arc(x + Math.cos(q * 1.26) * 9, y + Math.sin(q * 1.26) * 9, 6, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const scrap = bm(new THREE.PlaneGeometry(0.06, 0.045, 4, 3), flat(std(scrapTex, { rough: 0.8, phys: { sheen: 0.8 }, extra: { transparent: true, alphaTest: 0.3, side: THREE.DoubleSide } })), [0, -0.026, -ARROW_L + 0.2], arrowG);
scrap.rotation.set(0.25, 0.3, 0.1); scrap.visible = false;

// wood splinters knocked off the box when the arrow strikes (fall under gravity and rest on the table top)
const SPL = []; { const sm = pm("#7A5638", { rough: 0.8 }); for (let i = 0; i < 10; i++) { const m = bm(new THREE.BoxGeometry(0.03 - i * 0.0015, 0.004, 0.008), sm, [0, -9, 0], scene); m.visible = false; SPL.push(m); } }

// ---- the archer's bow (recurve, lacquered black with gold tips) + string ----
const bowG = new THREE.Group(); bowG.visible = false; scene.add(bowG);
const bowMat = pm("#1A1416", { rough: 0.35, phys: { clearcoat: 0.8, clearcoatRoughness: 0.2 } }), stringMat = pm("#D8D0C0", { rough: 0.6 });
const BOW_R = 0.5, BOW_ARC = 1.7; // limbs: an arc of a circle in the bow's local xy plane, grip at local (0,0,0), tips at (+-sin(arc/2)*R*.., ...)
{ const arc = bm(new THREE.TorusGeometry(BOW_R, 0.011, 8, 40, BOW_ARC), bowMat, [-BOW_R, 0, 0], bowG); arc.rotation.z = -BOW_ARC / 2;
  bm(new THREE.CylinderGeometry(0.016, 0.016, 0.1, 10), pm("#6A4A2A", { rough: 0.8 }), [0, 0, 0], bowG); // grip wrap
  for (const s of [-1, 1]) bm(new THREE.SphereGeometry(0.013, 10, 8), pm("#E2B84A", { rough: 0.3, metal: 1 }), [-BOW_R + BOW_R * Math.cos(BOW_ARC / 2), s * BOW_R * Math.sin(BOW_ARC / 2), 0], bowG); }
const BOW_TIP = (s) => [-BOW_R + BOW_R * Math.cos(BOW_ARC / 2), s * BOW_R * Math.sin(BOW_ARC / 2), 0];
const strA = bm(new THREE.CylinderGeometry(0.0018, 0.0018, 1, 4), stringMat, [0, 0, 0], scene), strB = bm(new THREE.CylinderGeometry(0.0018, 0.0018, 1, 4), stringMat, [0, 0, 0], scene); strA.visible = strB.visible = false;
const rod = (m, a, b) => { const d = V.sub(b, a), L = V.len(d); m.scale.set(1, L, 1); m.position.set(...V.lerp(a, b, 0.5)); m.quaternion.copy(qFromTo([0, 1, 0], d)); m.visible = true; };
// archer frame: nock (right hand, at the cheek) and grip (left hand) in the archer's local frame; aim straight at the box
const NOCK_L = AR?.nock || [0.04, 1.12, 0.3], DRAW = AR?.drawLen ?? 0.45;
const ARCHER_KF = STORY.chars.archer ? STORY.chars.archer.find((k) => !k.hide) : null;
function archerFrame() { const k = ARCHER_KF, yaw = (k.facing ?? 0) * Math.PI / 180, y = gateRoofY(k.at[0], k.at[2]); const pos = [k.at[0], y, k.at[2]];
  const nock = lw(pos, yaw, NOCK_L), dir = V.norm(V.sub(AR.hit, nock)); return { pos, yaw, nock, dir, grip: V.add(nock, V.mul(dir, DRAW)) }; }
const AF = AR && ARCHER_KF ? archerFrame() : null;
// flight: progress p(t) through the story's time-warp keys (slow motion past Chen Yu's shoulder), a shallow arc, oriented along the path
const AR_ARC = AR?.arc ?? 0.12;
function warpP(t) { const K = AR.warp; if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const u = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * u; } return 1; }
const flightAt = (p) => { const a = V.add(AF.nock, V.mul(AF.dir, ARROW_L)), b = AR.hit; const pos = V.add(V.lerp(a, b, p), [0, AR_ARC * 4 * p * (1 - p), 0]); const tan = V.add(V.sub(b, a), [0, AR_ARC * 4 * (1 - 2 * p), 0]); return { pos, tan }; };
const STUCK_DIR = AF ? V.norm(flightAt(1).tan) : [0, 0, -1], STUCK_TIP = AR ? V.add(AR.hit, V.mul(STUCK_DIR, AR.embed ?? 0.045)) : null;
const setArrow = (tip, dir, roll = 0) => { arrowG.position.set(...tip); arrowG.quaternion.copy(qFromTo([0, 0, 1], dir)); if (roll) arrowG.rotateZ(roll); arrowG.visible = true; };
const arrowPt = (d) => arrowG.localToWorld(new THREE.Vector3(0, 0, -d)).toArray(); // a point on the shaft, d metres behind the tip
function placeArrow(t) { // flight + stuck in the box (hand-held phases are set by the hooks after this)
  arrowG.visible = false; scrap.visible = false; for (const s of SPL) s.visible = false; if (!AF) return;
  arrowG.userData.scroll.visible = !(LETTER && t >= LETTER.t0); for (const k of ["cord-0.475", "cord-0.525"]) arrowG.userData[k].visible = arrowG.userData.scroll.visible;
  if (t >= AR.tRel && t < AR.tHit) { const { pos, tan } = flightAt(warpP(t)); setArrow(pos, tan, (t - AR.tRel) * 3.0); }
  else if (t >= AR.tHit && !(AR.pull && t >= AR.pull.t0)) { const d = t - AR.tHit, q = 0.05 * Math.exp(-d * 5) * Math.sin(d * 55); // quiver around the embedded tip
    const side = V.norm([STUCK_DIR[2], 0, -STUCK_DIR[0]]), dir = V.norm(V.add(STUCK_DIR, V.mul(side, q))); setArrow(STUCK_TIP, dir); }
  if (AR.lay && t >= AR.lay.t) setArrow(AR.lay.tip, AR.lay.dir, Math.PI / 2);
  if (AR.scrap != null && t >= AR.scrap && arrowG.visible) { scrap.visible = true; scrap.rotation.x = 0.25 + 0.12 * Math.sin(t * 3.1) + 0.06 * Math.sin(t * 7.3); }
  if (t >= AR.tHit) { const d = t - AR.tHit; srand(77); const G = M.giftTable;
    for (const sp of SPL) { const v = [rr(-0.8, 0.8), rr(0.5, 1.5), rr(0.4, 1.2)], p0 = [AR.hit[0], AR.hit[1], AR.hit[2] + 0.012], spin = rr(6, 12);
      const land = (fy) => (v[1] + Math.sqrt(v[1] * v[1] + 19.6 * (p0[1] - fy))) / 9.8; let tl = land(G.top + 0.002), x = p0[0] + v[0] * tl, z = p0[2] + v[2] * tl, fy = G.top + 0.002;
      if (!(x > G.x0 && x < G.x1 && z > G.z0 && z < G.z1)) { fy = groundAt(x, z, 0.5) + 0.002; tl = land(fy); }
      const u = Math.min(d, tl); sp.position.set(p0[0] + v[0] * u, Math.max(fy, p0[1] + v[1] * u - 4.9 * u * u), p0[2] + v[2] * u); const a = d < tl ? d * spin : tl * spin;
      sp.rotation.set(d < tl ? a : 0, rr(0, 6.28) + (d < tl ? a * 0.5 : 0), d < tl ? a * 0.7 : 0); sp.visible = true; } }
}

// ---- the letter, unrolled in the general's hands: paper sheet with brush lettering and the black-arrow symbol; wooden rods at both ends ----
const LET_W = 0.3, LET_H = 0.42;
const letterTex = (() => { const c = document.createElement("canvas"); c.width = 720; c.height = 1008; const g = c.getContext("2d"); g.drawImage(paperTex.image, 0, 0, 720, 1008);
  g.fillStyle = "rgba(120,80,30,0.10)"; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(100 + i * 110, 60 + (i % 2) * 880, 90, 40, 0.3, 0, 7); g.fill(); }
  g.fillStyle = "#1A1416"; g.textAlign = "center"; g.textBaseline = "middle"; const L = (txt, y, sz) => { g.font = `900 ${sz}px Montserrat`; g.save(); g.translate(360, y); g.rotate(-0.015); g.fillText(txt, 0, 0); g.restore(); };
  L("Tiga tahun lalu", 170, 70); L("kau lolos.", 270, 78); L("Kali ini", 410, 70); L("TIDAK.", 515, 96);
  g.save(); g.translate(360, 770); g.strokeStyle = "#1A1416"; g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 150, 0, 7); g.stroke(); // the black-arrow symbol
  g.lineCap = "round"; g.lineWidth = 22; g.beginPath(); g.moveTo(-95, 95); g.lineTo(80, -80); g.stroke(); g.fillStyle = "#1A1416"; g.beginPath(); g.moveTo(112, -112); g.lineTo(30, -92); g.lineTo(92, -30); g.closePath(); g.fill();
  for (const o of [0, 30]) { g.beginPath(); g.moveTo(-95 + o, 95 - o); g.lineTo(-130 + o, 70 - o); g.lineTo(-115 + o, 115 - o); g.closePath(); g.fill(); } g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
const letterG = new THREE.Group(); letterG.visible = false; scene.add(letterG);
{ const geo = new THREE.PlaneGeometry(LET_W, LET_H, 16, 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -0.025 * Math.cos(p.getX(i) / LET_W * Math.PI)); geo.computeVertexNormals();
  bm(geo, flat(std(letterTex, { rough: 0.85, phys: { sheen: 0.4, sheenRoughness: 0.8 }, extra: { side: THREE.DoubleSide } })), [0, 0, 0], letterG);
  for (const s of [-1, 1]) { const r = bm(new THREE.CylinderGeometry(0.009, 0.009, LET_W + 0.03, 12), pm("#5A3A22", { rough: 0.5, phys: { clearcoat: 0.4 } }), [0, s * LET_H / 2, -0.024], letterG); r.rotation.z = Math.PI / 2; } }

// ---- teapot (porcelain, blue band) + tea cup + the pour + steam ----
const potTex = (() => { const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#F3F0EA"; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#2F5FA8"; g.fillRect(0, 96, 512, 10); g.fillRect(0, 150, 512, 6); g.strokeStyle = "#2F5FA8"; g.lineWidth = 5;
  for (let x = 20; x < 512; x += 64) { g.beginPath(); g.arc(x, 128, 13, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x + 13, 128); g.quadraticCurveTo(x + 32, 112, x + 44, 128); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; })();
const porcelain = flat(std(potTex, { rough: 0.12, phys: { clearcoat: 1, clearcoatRoughness: 0.05 } })), porcelainW = pm("#F3F0EA", { rough: 0.12, phys: { clearcoat: 1, clearcoatRoughness: 0.05 } });
const potG = new THREE.Group(); potG.visible = false; scene.add(potG);
const POT = { spout: [0.178, 0.128, 0], handle: [-0.132, 0.07, 0], knob: [0, 0.142, 0] };
{ const prof = [[0.001, 0], [0.05, 0], [0.068, 0.012], [0.084, 0.045], [0.085, 0.07], [0.075, 0.095], [0.055, 0.112], [0.035, 0.118], [0.001, 0.118]].map(([r, y]) => new THREE.Vector2(r, y));
  bm(new THREE.LatheGeometry(prof, 32), porcelain, [0, 0, 0], potG);
  bm(new THREE.LatheGeometry([[0.001, 0.118], [0.038, 0.118], [0.03, 0.13], [0.001, 0.132]].map(([r, y]) => new THREE.Vector2(r, y)), 24), porcelainW, [0, 0, 0], potG); // lid
  bm(new THREE.SphereGeometry(0.012, 12, 8), porcelainW, [0, 0.136, 0], potG); // knob
  const sp = new THREE.CatmullRomCurve3([new THREE.Vector3(0.07, 0.035, 0), new THREE.Vector3(0.13, 0.07, 0), new THREE.Vector3(0.16, 0.11, 0), new THREE.Vector3(0.178, 0.128, 0)]);
  bm(new THREE.TubeGeometry(sp, 16, 0.011, 10), porcelainW, [0, 0, 0], potG);
  const h = bm(new THREE.TorusGeometry(0.045, 0.009, 8, 20, Math.PI * 1.15), porcelainW, [-0.085, 0.068, 0], potG); h.rotation.z = Math.PI / 2 + Math.PI * 0.075; }
const cupG2 = new THREE.Group(); cupG2.visible = false; scene.add(cupG2);
{ bm(new THREE.CylinderGeometry(0.04, 0.028, 0.06, 20, 1, true), porcelainW, [0, 0.03, 0], cupG2); bm(new THREE.CircleGeometry(0.028, 16), porcelainW, [0, 0.002, 0], cupG2).rotation.x = -Math.PI / 2;
  bm(new THREE.TorusGeometry(0.04, 0.0035, 6, 24), pm("#2F5FA8", { rough: 0.2 }), [0, 0.058, 0], cupG2).rotation.x = Math.PI / 2; }
const teaMat = pm("#8A4A16", { rough: 0.08, phys: { clearcoat: 1, clearcoatRoughness: 0.03 } });
const teaSurf = bm(new THREE.CircleGeometry(1, 20), teaMat, [0, 0.01, 0], cupG2); teaSurf.rotation.x = -Math.PI / 2;
let streamMesh = null; const streamMat = new THREE.MeshPhysicalMaterial({ color: "#B0661E", roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.85 });
const potQ = (yaw, tilt) => new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw - Math.PI / 2, 0, "YXZ")).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -tilt));
const potPt = (l) => potG.localToWorld(new THREE.Vector3(...l)).toArray();
const teaLevel = (t) => !TEA ? 0 : TEA.filled != null && t >= TEA.filled ? 1 : TEA.pour ? sstep((t - TEA.pour[0] - 0.25) / (TEA.pour[1] - TEA.pour[0])) : 0;

// ---- Nenek's hairpin: gold pin, jade bead, a tiny black-arrow emblem engraved on a gold disc ----
const pinG = new THREE.Group(); pinG.visible = false; scene.add(pinG);
const goldMat = pm("#E7B84A", { rough: 0.2, metal: 1 });
{ const s = bm(new THREE.CylinderGeometry(0.0016, 0.0034, 0.16, 10), goldMat, [0, 0, -0.08], pinG); s.rotation.x = Math.PI / 2;
  bm(new THREE.SphereGeometry(0.0085, 14, 10), pm("#3CB4A0", { rough: 0.1, phys: { clearcoat: 1, clearcoatRoughness: 0.04 } }), [0, 0, 0.012], pinG);
  const dc = bm(new THREE.CylinderGeometry(0.011, 0.011, 0.003, 20), goldMat, [0, 0.0105, 0.0], pinG);
  const emb = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#E7B84A"; g.fillRect(0, 0, 128, 128); g.translate(64, 64); g.strokeStyle = "#141016"; g.lineWidth = 9;
    g.beginPath(); g.arc(0, 0, 52, 0, 7); g.stroke(); g.lineCap = "round"; g.lineWidth = 11; g.beginPath(); g.moveTo(-32, 32); g.lineTo(26, -26); g.stroke(); g.fillStyle = "#141016"; g.beginPath(); g.moveTo(38, -38); g.lineTo(10, -32); g.lineTo(32, -10); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-32, 32); g.lineTo(-46, 22); g.lineTo(-40, 42); g.closePath(); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const top = bm(new THREE.CircleGeometry(0.0105, 24), flat(std(emb, { rough: 0.25, metal: 0.85 })), [0, 0.0122, 0.0], pinG); top.rotation.x = -Math.PI / 2; void dc; }
// glint: a 4-ray star sprite (additive) that blinks on the pin while it lies on the stones
const glintTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 22); gr.addColorStop(0, "rgba(255,250,220,1)"); gr.addColorStop(1, "rgba(255,220,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "rgba(255,245,210,0.95)"; for (const r of [0, Math.PI / 2]) { g.save(); g.translate(64, 64); g.rotate(r); g.beginPath(); g.moveTo(-62, 0); g.lineTo(0, -3); g.lineTo(62, 0); g.lineTo(0, 3); g.closePath(); g.fill(); g.restore(); }
  const t = new THREE.CanvasTexture(c); return t; })();
const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex, color: new THREE.Color(2.2, 1.9, 1.3), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); glint.visible = false; scene.add(glint);
function pinPose(t) { // on the stones, or in Lin Xue's right hand (the hook moves it there)
  if (!PIN || t < (PIN.from ?? -1e9) || t >= (PIN.to ?? 1e9)) { pinG.visible = false; glint.visible = false; return; }
  pinG.visible = true; if (t < PIN.pick) { pinG.position.set(...PIN.rest); pinG.rotation.set(0, PIN.restYaw || 0, 0); pinG.position.y = groundAt(PIN.rest[0], PIN.rest[2]) + 0.0035; }
  let gl = 0; for (const [a, b] of PIN.glints || []) if (t >= a && t < b) gl = Math.max(gl, Math.sin(Math.PI * (t - a) / (b - a)));
  glint.visible = gl > 0.01; if (glint.visible) { const p = pinG.localToWorld(new THREE.Vector3(0, 0.012, 0)); glint.position.copy(p); glint.scale.setScalar(0.03 + 0.16 * gl); glint.material.rotation = t * 1.5; glint.material.opacity = gl; } }

// ---- Lin Xue's right wrist: crescent-moon birthmark (always there) + the fresh scratch after the graze ----
const crescentGeo = (() => { const s = new THREE.Shape(); s.absarc(0, 0, 0.0105, Math.PI * 0.5, Math.PI * 1.5, false); s.absarc(-0.0045, 0, 0.0085, Math.PI * 1.36, Math.PI * 0.64, true); return new THREE.ShapeGeometry(s, 16); })();
const crescent = new THREE.Mesh(crescentGeo, sunfx(new THREE.MeshPhysicalMaterial({ color: "#E9B9A4", roughness: 0.45, emissive: new THREE.Color("#FFD9C0"), emissiveIntensity: 0.12, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 })));
const scratch = new THREE.Mesh(new THREE.CapsuleGeometry(0.0022, 0.03, 4, 8), sunfx(new THREE.MeshPhysicalMaterial({ color: "#C8243A", roughness: 0.35, clearcoat: 0.6, emissive: new THREE.Color("#5A0010"), emissiveIntensity: 0.3 })));
crescent.visible = scratch.visible = false; scene.add(crescent, scratch);
function wristFX(C, t) { crescent.visible = scratch.visible = false; if (!WRIST || !C || !C.mesh.visible || !C.S.armPts) return; const P = C.S.armPts[1]; if (!P) return; C.S.upper.updateMatrixWorld(true);
  const n = P.length, k0 = WRIST.seg ?? 3, w = C.S.upper.localToWorld(P[n - 1 - k0].clone()), e = C.S.upper.localToWorld(P[n - 4 - k0].clone()), h = C.S.upper.localToWorld(P[n - k0].clone());
  const ax = new THREE.Vector3().subVectors(h, e).normalize(), up = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3().crossVectors(ax, up); if (side.lengthSq() < 1e-4) side.set(1, 0, 0); side.normalize();
  const outA = new THREE.Vector3().crossVectors(side, ax).normalize(), ang = WRIST.ang ?? 0.4, nrm = outA.clone().multiplyScalar(Math.cos(ang)).addScaledVector(side, Math.sin(ang)).normalize(), R = 0.021 * (C.S.P.scale || 1) + 0.0012;
  const base = w.clone(); crescent.position.copy(base).addScaledVector(nrm, R); crescent.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ax.clone().cross(nrm).normalize(), ax, nrm)); crescent.visible = true;
  if (t >= (WRIST.scratch ?? 1e9)) { const n2 = outA.clone().multiplyScalar(Math.cos(ang - 1.3)).addScaledVector(side, Math.sin(ang - 1.3)).normalize(); scratch.position.copy(w.clone().lerp(e, 0.25)).addScaledVector(n2, R - 0.0008);
    scratch.quaternion.copy(qFromTo([0, 1, 0], ax.clone().addScaledVector(n2, 0.0).toArray())); scratch.visible = true; } }

// ---- petals in the wind over the empty gate roof ----
const NPET = 140, petals = new THREE.InstancedMesh(new THREE.CircleGeometry(0.022, 6), flat(std(null, { rough: 0.6, phys: { sheen: 0.8 }, extra: { color: new THREE.Color("#F4A6C0"), side: THREE.DoubleSide } })), NPET);
petals.visible = false; petals.castShadow = true; petals.frustumCulled = false; scene.add(petals);
function updPetals(t) { petals.visible = !!WIND && t >= WIND[0] && t < WIND[1]; if (!petals.visible) return; const o = new THREE.Object3D(); srand(313);
  for (let i = 0; i < NPET; i++) { const x0 = rr(-9, 9), y0 = rr(3.6, 8.5), z0 = rr(9.5, 17), sp = rr(1.4, 2.8), ph = rr(0, 6.28); const span = 20;
    const x = ((x0 + 10 + (t - WIND[0]) * sp) % span + span) % span - 10; o.position.set(x, y0 + 0.35 * Math.sin(t * 1.7 + ph), z0 + 0.4 * Math.sin(t * 1.1 + ph * 2));
    o.rotation.set(t * 3 + ph, t * 2.1 + ph, ph); o.scale.set(1, 0.6, 1); o.updateMatrix(); petals.setMatrixAt(i, o.matrix); } petals.instanceMatrix.needsUpdate = true; }

// ---- per-frame placement of the props that no hand holds (called before the characters) ----
function placeEps2(t) { placeArrow(t); pinPose(t); updPetals(t); bowG.visible = strA.visible = strB.visible = false; potG.visible = cupG2.visible = false; letterG.visible = false; if (streamMesh) streamMesh.visible = false; }

// ---- hooks ----
// the archer: stands on the gate ridge, bow in the left hand, draws the arrow to the cheek, releases at AR.tRel
HOOKS.archer = (C, st, pos, yaw, t) => { if (!AF) return; bowG.visible = true;
  const grip = AF.grip, nockW = AF.nock, up = V.norm(V.sub([0, 1, 0], V.mul(AF.dir, AF.dir[1]))), rel = t >= AR.tRel, d = t - AR.tRel;
  const drawPull = rel ? 0 : sstep((t - (AR.draw ?? AR.tRel - 1.2)) / 0.8), nockNow = V.add(grip, V.mul(AF.dir, -(0.2 + (DRAW - 0.2) * drawPull)));
  bowG.position.set(...grip); { const bx = new THREE.Vector3(...AF.dir), by = new THREE.Vector3(...up); bowG.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(bx, by, new THREE.Vector3().crossVectors(bx, by).normalize())); }
  bowG.updateMatrixWorld(true); const tipA = bowG.localToWorld(new THREE.Vector3(...BOW_TIP(1))).toArray(), tipB = bowG.localToWorld(new THREE.Vector3(...BOW_TIP(-1))).toArray();
  const restMid = V.add(V.lerp(tipA, tipB, 0.5), V.mul(AF.dir, -0.012)), strMid = rel ? V.add(restMid, V.mul(AF.dir, -0.03 * Math.exp(-d * 14) * Math.cos(d * 70))) : nockNow; rod(strA, tipA, strMid); rod(strB, tipB, strMid);
  if (!rel) setArrow(V.add(nockNow, V.mul(AF.dir, ARROW_L)), AF.dir);
  st.reach = { L: grip, R: rel ? V.add(V.add(grip, V.mul(AF.dir, -(DRAW + 0.04))), [0, -0.03 * sstep(d / 0.3), 0]) : nockNow, wL: 1, wR: 1 }; };
// Bibi Rong: carries the teapot (right hand on the handle); pours into Nenek's cup (TEA.pour); left hand steadies the lid while pouring
HOOKS.bibirong = (C, st, pos, yaw, t) => { holdHook(C, st); if (!TEA) return; potG.visible = true; const P = TEA.pour, pw = P ? sstep((t - P[0] + 0.6) / 0.6) * (1 - sstep((t - P[1] - 0.2) / 0.6)) : 0;
  const carryGrip = lw(pos, yaw, TEA.carry || [0.24, 0.92, 0.22]); let q = potQ(yaw, 0), gripW = carryGrip;
  if (pw > 0 && CH.nenek?.pos) { const cup = nenekCup(t), toCup = Math.atan2(cup[0] - pos[0], cup[2] - pos[2]), tilt = 0.62 * sstep((t - P[0] + 0.1) / 0.75) * (1 - sstep((t - P[1] + 0.2) / 0.75));
    const qp = potQ(toCup, tilt); potG.quaternion.copy(qp); potG.position.set(0, 0, 0); potG.updateMatrixWorld(true); const spoutOff = potPt(POT.spout), tipT = V.add(cup, [0, 0.12, 0]);
    const pourPos = V.sub(tipT, spoutOff); potG.position.set(...pourPos); potG.updateMatrixWorld(true); const pourGrip = potPt(POT.handle);
    gripW = V.lerp(carryGrip, pourGrip, pw); q = new THREE.Quaternion().slerpQuaternions(potQ(yaw, 0), qp, pw); }
  potG.quaternion.copy(q); potG.position.set(0, 0, 0); potG.updateMatrixWorld(true); const hOff = potPt(POT.handle); potG.position.set(...V.sub(gripW, hOff)); potG.updateMatrixWorld(true);
  const R = { ...(st.reach || {}) }; R.R = potPt(POT.handle); R.wR = 1; st.reach = R;
  if (P && t >= P[0] + 0.25 && t < P[1] + 0.1) { const a = potPt(POT.spout), cup = nenekCup(t), b = V.add(cup, [0, 0.01 + 0.04 * teaLevel(t), 0]), m = V.add(V.lerp(a, b, 0.5), [0.0, 0.03, 0]);
    if (streamMesh) { streamMesh.geometry.dispose(); } const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3(...m), new THREE.Vector3(...b));
    if (!streamMesh) { streamMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.004, 6), streamMat); scene.add(streamMesh); } else streamMesh.geometry = new THREE.TubeGeometry(curve, 12, 0.004, 6); streamMesh.visible = true; } };
// Nenek: holds the tea cup with both hands in her lap once seated (TEA.cupFrom); the cup trembles in TEA.tremble windows
function nenekCup(t) { const C = CH.nenek, k = TEA.cupK ? cupKAt(t).l : TEA.cupLocal || [0, 0.36, 0.34]; let p = lw(C.pos, (TEA.cupYaw ?? 0) * Math.PI / 180, k); let tr = 0; for (const [a, b] of TEA.tremble || []) if (t >= a && t < b) tr = Math.max(tr, sstep((t - a) / 0.3) * (1 - sstep((t - b + 0.3) / 0.3)));
  if (tr) p = V.add(p, [0.004 * tr * Math.sin(t * 61), 0.003 * tr * Math.sin(t * 47 + 1), 0.004 * tr * Math.sin(t * 53 + 2)]); return p; }
HOOKS.nenek = (C, st, pos, yaw, t) => { holdHook(C, st); if (!TEA || t < (TEA.cupFrom ?? 1e9)) return; const cp = nenekCup(t); cupG2.visible = true; cupG2.position.set(...cp); cupG2.rotation.set(0, yaw, 0);
  const lv = teaLevel(t); teaSurf.visible = lv > 0.02; teaSurf.position.y = 0.006 + 0.042 * lv; teaSurf.scale.setScalar(0.029 + 0.0085 * lv);
  const side = (s) => lw(cp, yaw, [s * 0.066, 0.03, 0]); st.reach = { ...(st.reach || {}), L: side(-1), R: side(1), wL: 1, wR: 1 }; };
// Lin Xue: wrist marks; the hairpin is in her right hand from PIN.pick (follows her right-hand target)
HOOKS.linxue = (C, st, pos, yaw, t) => { holdHook(C, st);
  if (PIN && t >= PIN.pick && t < (PIN.to ?? 1e9) && st.reach && st.reach.R) { const tgt = st.reach.R, up = sstep((t - PIN.pick - 0.25) / 0.6); pinG.position.set(...tgt);
    const flatQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, PIN.restYaw || 0, 0)), heldQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(PIN.heldPitch ?? -1.1, yaw + (PIN.heldYaw ?? 0.6), 0, "YXZ"));
    pinG.quaternion.slerpQuaternions(flatQ, heldQ, up); pinG.position.add(new THREE.Vector3(0, 0, 0.075).applyQuaternion(pinG.quaternion)); } }; // the hand grips mid-shaft; head + emblem stick out
// the general (Eps 2): keeps the seal raised until it is stowed (SEAL.stow, at a cut); later pulls the arrow out of the box and reads the letter
const HOOK_GENERAL_EP1 = HOOKS.general;
HOOKS.general = (C, st, pos, yaw, t) => { if (!AR) return HOOK_GENERAL_EP1(C, st, pos, yaw, t);
  if (t < (SEAL.stow ?? 1e9)) HOOK_GENERAL_EP1(C, st, pos, yaw, t); else { sealG.visible = false; sealLight.intensity = 0; holdHook(C, st); }
  const Pp = AR.pull; if (Pp && t >= Pp.t0 - 0.5 && !(AR.lay && t >= AR.lay.t)) {
    const reachW = sstep((t - Pp.t0 + 0.5) / 0.45); const hold = lw(pos, yaw, Pp.hold || [0.2, 1.28, 0.36]);
    if (t < Pp.t0) { setArrow(STUCK_TIP, STUCK_DIR); st.reach = { R: arrowPt(Pp.grip ?? 0.3), wR: reachW }; }
    else { const u = sstep((t - Pp.t0) / (Pp.t1 - Pp.t0)), back = sstep((t - Pp.t0) / 0.35) * 0.1, tip0 = V.sub(STUCK_TIP, V.mul(STUCK_DIR, back)); const gr = Pp.grip ?? 0.3;
      const heldDir = V.norm(lw([0, 0, 0], yaw, [0.15, 0.95, 0.3])), dir = V.norm(V.lerp(STUCK_DIR, heldDir, u)); const gripStuck = V.sub(tip0, V.mul(STUCK_DIR, gr)), grip = V.lerp(gripStuck, hold, u);
      setArrow(V.add(grip, V.mul(dir, gr)), dir); st.reach = { R: grip, wR: 1 }; } }
  if (LETTER && t >= LETTER.t0 && t < LETTER.t1) { const c = lw(pos, yaw, LETTER.local || [0, 1.2, 0.4]); letterG.visible = true; letterG.position.set(...c); letterG.rotation.set(LETTER.tilt ?? -0.5, yaw + (LETTER.out ? 0 : Math.PI), 0, "YXZ"); // out: the written side faces the one he shows it to
    letterG.updateMatrixWorld(true); const e = (s) => letterG.localToWorld(new THREE.Vector3(s * (LET_W / 2 + 0.005), -0.02, -0.03)).toArray(); st.reach = { L: e(1), R: e(-1), wL: 1, wR: 1 }; } };


// ===== Segel Naga Eps 3: General Wei's jian (scabbard on the left hip, drawn into the right hand), Nenek's cup (lowered, refilled, drunk, shattered in the dark), the blackout =====
const SW = STORY.sword || null, TEA3 = TEA && TEA.cupK ? TEA : null, BLK = STORY.blackout || null, SHAT = STORY.shatter || null;
const swordG = new THREE.Group(), scabG = new THREE.Group(); swordG.visible = scabG.visible = false; scene.add(swordG, scabG);
const BLADE = 0.62; // blade length (guard to tip); local frame: grip centre at the origin, blade along +z, flat of the blade in the xz plane
{ const steel = pm("#EEF2F7", { rough: 0.2, metal: 0.8 }), wrap = pm("#3A2418", { rough: 0.85 }), lac = pm("#241214", { rough: 0.3, phys: { clearcoat: 0.9, clearcoatRoughness: 0.15 } });
  bm(new THREE.CylinderGeometry(0.0145, 0.016, 0.13, 12), wrap, [0, 0, 0], swordG).rotation.x = Math.PI / 2;            // grip (cord-wrapped)
  bm(new THREE.SphereGeometry(0.019, 12, 8), goldMat, [0, 0, -0.077], swordG);                                         // pommel
  bm(new THREE.BoxGeometry(0.1, 0.024, 0.022), goldMat, [0, 0, 0.074], swordG);                                         // guard
  const bl = bm(new THREE.BoxGeometry(0.044, 0.008, BLADE - 0.07), steel, [0, 0, 0.085 + (BLADE - 0.07) / 2], swordG); void bl;
  const tip = bm(new THREE.ConeGeometry(0.031, 0.07, 4), steel, [0, 0, 0.085 + BLADE - 0.07 + 0.035], swordG); tip.rotation.x = Math.PI / 2; tip.scale.set(0.71, 1, 0.125);
  bm(new THREE.BoxGeometry(0.006, 0.0075, BLADE - 0.12), pm("#9AA3AE", { rough: 0.2, metal: 1 }), [0, 0, 0.09 + (BLADE - 0.12) / 2], swordG);   // fuller ridge
  // scabbard: origin at the mouth, body along -z; black lacquer with gold throat, bands and chape
  bm(new THREE.CylinderGeometry(0.021, 0.017, BLADE + 0.02, 14), lac, [0, 0, -(BLADE + 0.02) / 2], scabG).rotation.x = Math.PI / 2;
  for (const [z, r, h] of [[-0.02, 0.025, 0.04], [-0.2, 0.0235, 0.018], [-0.42, 0.022, 0.018], [-BLADE + 0.01, 0.02, 0.05]]) bm(new THREE.CylinderGeometry(r, r, h, 14), goldMat, [0, 0, z], scabG).rotation.x = Math.PI / 2; }
const SW_MOUTH = SW?.mouth || [-0.27, 0.92, 0.14], SW_A = V.norm(SW?.axis || [0.35, 0.6, 0.72]); // in the general's local frame; A points from the scabbard tip to its mouth
const SW_UP = { g: SW?.up?.g || [0.2, 1.14, 0.4], d: V.norm(SW?.up?.d || [0.05, 0.62, 0.8]) }, SW_LOW = { g: SW?.low?.g || [0.25, 0.98, 0.27], d: V.norm(SW?.low?.d || [0.22, -0.5, 0.84]) };
const swState = (t) => { let cur = null, prev = null; for (const k of SW.k) if (t >= k[0]) { prev = cur; cur = k; } return { cur, prev }; };
const slerpDir = (a, b, u) => { const q = qFromTo([0, 0, 1], a).slerp(qFromTo([0, 0, 1], b), u); return new THREE.Vector3(0, 0, 1).applyQuaternion(q).toArray(); };
function swordLocal(t) { // -> { g: grip centre (local), d: blade direction (local), w: right-hand weight }
  const { cur, prev } = swState(t); const sheathG = V.add(SW_MOUTH, V.mul(SW_A, 0.08)), sheath = { g: sheathG, d: V.mul(SW_A, -1), w: 0 };
  if (!cur || cur[1] === "sheath") return sheath;
  const P = { up: SW_UP, low: SW_LOW, draw: SW_UP }; const d = t - cur[0];
  if (cur[1] === "draw") { const R = SW.drawDur || [0.32, 0.45, 0.5]; // reach the hilt -> slide out along the scabbard -> swing out to the side and up into guard
    const s0 = R[0] * 0.55; // the blade starts to slide out while the hand closes on the hilt (the hilt meets the hand halfway)
    if (d < s0) return { ...sheath, w: sstep(d / R[0]) };
    if (d < R[0] + R[1]) { const u = sstep((d - s0) / (R[0] + R[1] - s0)); return { g: V.add(sheathG, V.mul(SW_A, BLADE * 1.02 * u)), d: sheath.d, w: sstep(Math.min(1, d / R[0])) }; }
    const u = sstep((d - R[0] - R[1]) / R[2]), out = V.add(sheathG, V.mul(SW_A, BLADE * 1.02)), side = V.norm([0.95, 0.25, 0.2]);
    return { g: V.lerp(out, SW_UP.g, u), d: u < 0.5 ? slerpDir(sheath.d, side, u * 2) : slerpDir(side, SW_UP.d, u * 2 - 1), w: 1 }; }
  const B = P[cur[1]], A = prev && P[prev[1]] && !cur[2] ? P[prev[1]] : B, u = sstep(d / (cur[3] ?? 0.6)); // cur[2] = snap (a cut)
  return { g: V.lerp(A.g, B.g, u), d: slerpDir(A.d, B.d, u), w: 1 }; }
const HOOK_GENERAL_EP2 = HOOKS.general;
HOOKS.general = (C, st, pos, yaw, t) => { HOOK_GENERAL_EP2(C, st, pos, yaw, t); if (!SW) return;
  const dirW = (d) => V.sub(lw(pos, yaw, d), lw(pos, yaw, [0, 0, 0])); scabG.visible = swordG.visible = true;
  scabG.position.set(...lw(pos, yaw, SW_MOUTH)); scabG.quaternion.copy(qFromTo([0, 0, 1], dirW(SW_A)));
  const L = swordLocal(t), g = lw(pos, yaw, L.g); swordG.position.set(...g); swordG.quaternion.copy(qFromTo([0, 0, 1], dirW(L.d)));
  if (L.w > 0) { const R = { ...(st.reach || {}) }; R.R = g; R.wR = L.w; st.reach = R; } };

// Nenek's cup on a keyframed path in her own frame (TEA.cupK: { t, l:[x,y,z], tilt, dur }); both hands on it until TEA.oneHand, then the right hand only
function cupKAt(t) { const K = TEA3.cupK; let i = 0; while (i + 1 < K.length && t >= K[i + 1].t) i++; const c = K[i], p = i > 0 ? K[i - 1] : c, u = i ? sstep((t - c.t) / (c.dur ?? 0.6)) : 1;
  return { l: V.lerp(p.l, c.l, u), tilt: (p.tilt ?? 0) + ((c.tilt ?? 0) - (p.tilt ?? 0)) * u }; }
const HOOK_NENEK_EP2 = HOOKS.nenek;
HOOKS.nenek = (C, st, pos, yaw, t) => { if (!TEA3) return HOOK_NENEK_EP2(C, st, pos, yaw, t);
  holdHook(C, st); const SH = TEA3.shatter ?? 1e9, FALL = 0.4; if (st.lie || t >= SH + FALL) return;
  const tc = Math.min(t, SH - 1e-3), k = cupKAt(tc), cp = nenekCup(tc); cupG2.visible = true; cupG2.position.set(...cp); cupG2.rotation.set(-k.tilt, yaw, 0, "YXZ"); cupG2.updateMatrixWorld(true);
  const lv = teaLevel(t) * (1 - sstep((t - (TEA3.drunk ?? 1e9)) / 0.5)); teaSurf.visible = lv > 0.02 && k.tilt < 0.2; teaSurf.position.y = 0.006 + 0.042 * lv; teaSurf.scale.setScalar(0.029 + 0.0085 * lv);
  const side = (s) => cupG2.localToWorld(new THREE.Vector3(s * 0.066, 0.03, 0)).toArray(), R = { ...(st.reach || {}) }; R.R = side(1); R.wR = 1;
  const one = TEA3.oneHand ?? 1e9; if (t < one) { R.L = side(-1); R.wL = 1; } else if (st.holdL) { R.L = V.lerp(side(-1), st.holdL, sstep((t - one) / 0.5)); R.wL = 1; } // the left hand goes from the cup straight to what it grabs (never via the rest pose)
  if (t >= SH) { const f = 1 - sstep((t - SH) / FALL); R.wR = f; if (t < one) R.wL = f; cupG2.visible = false; teaSurf.visible = false; } // the cup slips: the hands sink back over FALL s
  st.reach = R; };

// the blackout: hall + yard lamps flicker out, near-black moonlit hall, then they flicker back on
function lampK(t) { if (!BLK) return 1; const fl = (a) => 0.55 + 0.45 * Math.sin(t * 83) * Math.sin(t * 37 + 1.3);
  if (t < BLK.off) return 1; if (t < BLK.dark) { const u = (t - BLK.off) / (BLK.dark - BLK.off); return (1 - sstep(u)) * (u < 0.85 ? fl() : 0.3); }
  if (t < BLK.on) return 0; return Math.min(1, sstep((t - BLK.on) / 0.35) * (t < BLK.on + 0.3 ? fl() : 1)); }
// porcelain shards + a little spilt tea on the floor where the cup fell (STORY.shatter = { t, at:[x,y,z] })
const puddle = bm(new THREE.CircleGeometry(1, 28), teaMat, [0, -9, 0], scene); puddle.rotation.x = -Math.PI / 2; puddle.visible = false; puddle.receiveShadow = true; puddle.castShadow = false;
function placeEps3(t) { swordG.visible = scabG.visible = false; puddle.visible = false;
  if (SHAT) { const on = t >= SHAT.t; for (const s of SHARDS) s.visible = false; if (on) { srand(733); const [x, y, z] = SHAT.at; const fy = groundAt(x, z, y + 0.3);
      for (const [i, sh] of SHARDS.entries()) { const a = rr(0, Math.PI * 2), r = i < 2 ? rr(0.02, 0.06) : rr(0.08, 0.38); sh.visible = true; sh.position.set(x + Math.cos(a) * r, fy + 0.0035, z + Math.sin(a) * r); sh.rotation.set(0, a * 3, 0); }
      const u = sstep((t - SHAT.t) / 1.2); puddle.visible = true; puddle.position.set(x + 0.03, fy + 0.0012, z - 0.02); puddle.scale.set(0.07 + 0.09 * u, 0.05 + 0.07 * u, 1); } } }

// ===== Eps 4: a lacquered tea table (Bibi's teapot rests on it), props held in a hand (powder heap, palace pill, porcelain shard) =====
const E4 = STORY.eps4 || null;
const ttG = new THREE.Group(); ttG.visible = false; scene.add(ttG); const TT_LEGS = [];
if (E4 && E4.teaTable) { const { at, yaw = 0 } = E4.teaTable, TW = 0.74, TD = 0.5, TH = 0.62, lac = pm("#7E1C17", { rough: 0.32, phys: { clearcoat: 0.8, clearcoatRoughness: 0.18 } }), wood = pm("#3B2014", { rough: 0.6 });
  bm(new THREE.BoxGeometry(TW, 0.035, TD), lac, [0, TH - 0.0175, 0], ttG); bm(new THREE.BoxGeometry(TW - 0.08, 0.07, TD - 0.08), lac, [0, TH - 0.07, 0], ttG);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = [sx * (TW / 2 - 0.06), (TH - 0.035) / 2, sz * (TD / 2 - 0.06)]; bm(new THREE.BoxGeometry(0.05, TH - 0.035, 0.05), lac, p, ttG); TT_LEGS.push([p[0], 0, p[2]]);
    bm(new THREE.BoxGeometry(0.062, 0.03, 0.062), goldMat, [p[0], 0.015, p[2]], ttG); }
  for (const s of [-1, 1]) { bm(new THREE.BoxGeometry(TW + 0.004, 0.008, 0.01), goldMat, [0, TH - 0.012, s * (TD / 2)], ttG); bm(new THREE.BoxGeometry(0.01, 0.008, TD + 0.004), goldMat, [s * (TW / 2), TH - 0.012, 0], ttG); }
  bm(new THREE.BoxGeometry(0.46, 0.014, 0.3), wood, [0.08, TH + 0.007, 0], ttG); // tea tray
  for (const [x, z] of [[0.22, -0.08], [0.2, 0.08]]) { const c = cupG2.clone(true); c.visible = true; c.position.set(x, TH + 0.014, z); ttG.add(c); }
  ttG.position.set(...at); ttG.rotation.y = yaw * Math.PI / 180; ttG.visible = true; ttG.updateMatrixWorld(true);
  const r = Math.max(TW, TD) / 2; addSolidE4([at[0] - (yaw ? TD / 2 : TW / 2), at[1], at[2] - (yaw ? TW / 2 : TD / 2)], [at[0] + (yaw ? TD / 2 : TW / 2), at[1] + TH, at[2] + (yaw ? TW / 2 : TD / 2)]); void r;
  E4.potRest = E4.potRest || { at: ttG.localToWorld(new THREE.Vector3(-0.12, TH + 0.014, 0)).toArray(), yaw: yaw + 200 }; }
function addSolidE4(min, max) { ENV.SOLIDS.push({ min, max, tag: "teatable" }); }
const HOOK_BR3 = HOOKS.bibirong;
HOOKS.bibirong = (C, st, pos, yaw, t) => { if (!E4 || !E4.potRest) return HOOK_BR3(C, st, pos, yaw, t); holdHook(C, st);
  potG.visible = true; potG.quaternion.copy(potQ(E4.potRest.yaw * Math.PI / 180, 0)); potG.position.set(...E4.potRest.at); potG.updateMatrixWorld(true); };
// held props: base meshes (cloned per use)
const powderMat = pm("#F5F3EE", { rough: 0.95 });
function mkProp(kind) { const g = new THREE.Group();
  if (kind === "powder") { const m = bm(new THREE.SphereGeometry(0.026, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), powderMat, [0, 0, 0], g); m.scale.set(1, 0.42, 0.85);
    srand(91); for (let i = 0; i < 16; i++) { const a = rr(0, 6.28), r = rr(0.015, 0.036); bm(new THREE.SphereGeometry(rr(0.0022, 0.0042), 6, 4), powderMat, [Math.cos(a) * r, 0.001, Math.sin(a) * r * 0.85], g); } }
  if (kind === "pill") { bm(new THREE.SphereGeometry(0.015, 24, 16), pm("#8A1E19", { rough: 0.22, phys: { clearcoat: 1, clearcoatRoughness: 0.08 } }), [0, 0, 0], g);
    srand(57); for (let i = 0; i < 9; i++) { const a = rr(0, 6.28), b = rr(-1.2, 1.2), r = 0.0148; bm(new THREE.SphereGeometry(0.0016, 6, 4), goldMat, [Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r], g); } }
  if (kind === "shard") { const w = pm("#F3F0EA", { rough: 0.12, phys: { clearcoat: 1, clearcoatRoughness: 0.05 } }); w.side = THREE.DoubleSide;
    const c = bm(new THREE.CylinderGeometry(0.04, 0.034, 0.042, 10, 1, true, 0, 1.15), w, [0, 0, 0], g); c.position.set(0, 0, -0.037);
    const rim = bm(new THREE.TorusGeometry(0.04, 0.0035, 6, 10, 1.15), pm("#2F5FA8", { rough: 0.2 }), [0, 0.021, -0.037], g); rim.rotation.x = Math.PI / 2; rim.rotation.z = -Math.PI / 2 + 0.0; rim.rotation.set(Math.PI / 2, 0, Math.PI / 2 - 1.15 + Math.PI); }
  g.visible = false; scene.add(g); return g; }
const HELD = (E4?.held || []).map((e) => ({ ...e, g: mkProp(e.p) }));
const _hv = new THREE.Vector3();
function placeEps4(t) { for (const e of HELD) { const C = CH[e.who]; e.g.visible = false; if (!C || !C.mesh.visible) continue;
    if (e.rest && t >= (e.restFrom ?? -1e9) && t < e.t0) { e.g.visible = true; e.g.position.set(...e.rest); e.g.rotation.set(0, (e.restYaw ?? 0) * Math.PI / 180, 0); continue; }
    if (t < e.t0 || t >= e.t1) continue; (e.side === "L" ? C.S.handL : C.S.handR).getWorldPosition(_hv); const yaw = C.yaw || 0, o = e.off || [0, 0.03, 0];
    const p = lw(_hv.toArray(), yaw, o); e.g.position.set(...p); e.g.rotation.set(e.rx || 0, yaw + (e.ry || 0) * Math.PI / 180, e.rz || 0, "YXZ"); e.g.visible = true; } }

// ===== Eps 5: the Dragon Seal lifted, weighed in Gao's palm, tapped on the table and split (gilded brass inside), the general's badge, spears, the rope, Bibi's pour =====
const E5 = STORY.eps5 || null;
const brassMat = pm("#8E6E2A", { rough: 0.48, metal: 0.8 }), sealDull = pm("#E9B848", { rough: 0.24, metal: 1 });
// a seal half: gold shell with peeled patches + a dull brass core face; group origin = its bottom OUTER edge (it tips over that edge)
function mkHalf(s) { const g = new THREE.Group(), q = (x) => -s * x;
  bm(new THREE.BoxGeometry(0.058, 0.07, 0.12), sealDull, [q(0.031), 0.035, 0], g);
  bm(new THREE.BoxGeometry(0.004, 0.066, 0.114), brassMat, [q(0.0595), 0.035, 0], g); // the cracked face: brass all through
  for (const [w, h, d, x, y, z] of [[0.022, 0.02, 0.003, 0.026, 0.042, 0.0605], [0.028, 0.003, 0.034, 0.036, 0.0705, -0.02], [0.016, 0.026, 0.003, 0.04, 0.03, -0.0605]]) bm(new THREE.BoxGeometry(w, h, d), brassMat, [q(x), y, z], g); // gold peeled off
  if (s < 0) { bm(new THREE.TorusGeometry(0.038, 0.014, 10, 24), sealDull, [0.06, 0.1, 0], g).rotation.y = 0.4; bm(new THREE.SphereGeometry(0.03, 16, 12), sealDull, [0.07, 0.13, 0.015], g);
    bm(new THREE.ConeGeometry(0.012, 0.05, 8), sealDull, [0.04, 0.15, 0.0], g).rotation.z = 0.5; }
  g.visible = false; scene.add(g); return g; }
const HALVES = E5 ? [mkHalf(-1), mkHalf(1)] : [];
const FLAKES = []; if (E5) for (let i = 0; i < 9; i++) { const m = bm(new THREE.BoxGeometry(0.011, 0.0012, 0.008), goldMat, [0, -9, 0], scene); m.visible = false; FLAKES.push(m); }
// the general's badge: gold disc (tiger emblem), red cord
const badgeG = new THREE.Group(); badgeG.visible = false; scene.add(badgeG);
{ const d = bm(new THREE.CylinderGeometry(0.034, 0.034, 0.006, 28), goldMat, [0, 0, 0], badgeG); d.rotation.x = Math.PI / 2;
  const em = bm(new THREE.CylinderGeometry(0.022, 0.022, 0.003, 6), pm("#B8312A", { rough: 0.35, phys: { clearcoat: 0.8 } }), [0, 0, 0.0035], badgeG); em.rotation.x = Math.PI / 2;
  const cord = bm(new THREE.CylinderGeometry(0.003, 0.003, 0.05, 6), pm("#B8312A", { rough: 0.7 }), [0, -0.055, 0], badgeG); void cord; }
// spears: ash shaft, iron head, red tassel
function mkSpear() { const g = new THREE.Group(); const L = 2.15;
  bm(new THREE.CylinderGeometry(0.014, 0.016, L, 10), pm("#7A5232", { rough: 0.6 }), [0, L / 2, 0], g);
  bm(new THREE.ConeGeometry(0.026, 0.2, 4), pm("#C9CED6", { rough: 0.25, metal: 1 }), [0, L + 0.1, 0], g);
  bm(new THREE.CylinderGeometry(0.02, 0.02, 0.04, 10), pm("#3A3A40", { rough: 0.4, metal: 0.9 }), [0, L - 0.01, 0], g);
  const ts = bm(new THREE.ConeGeometry(0.045, 0.1, 10), pm("#C0262A", { rough: 0.85 }), [0, L - 0.09, 0], g); ts.rotation.x = Math.PI;
  g.visible = false; scene.add(g); return g; }
const SPEARS = (E5?.spears || []).map((s) => ({ ...s, g: mkSpear() }));
// the rope round Chen Yu's wrists
const ropeG = new THREE.Group(); ropeG.visible = false; scene.add(ropeG);
{ const rm = pm("#B79A62", { rough: 0.95 }); for (let i = 0; i < 4; i++) bm(new THREE.TorusGeometry(0.05, 0.0075, 8, 22), rm, [0, 0, (i - 1.5) * 0.017], ropeG);
  const tail = bm(new THREE.CylinderGeometry(0.0065, 0.0065, 0.16, 6), rm, [0.02, -0.085, 0.0], ropeG); tail.rotation.z = 0.25; }
// seal path: E5.sealK = [{ t, p:[x,y,z], yaw (deg), h: { who, L:[off]|null, R:[off]|null } }] (offsets in the seal's frame)
const rotY = (o, yaw) => [o[0] * Math.cos(yaw) + o[2] * Math.sin(yaw), o[1], -o[0] * Math.sin(yaw) + o[2] * Math.cos(yaw)];
function sealAt(t) { const K = E5.sealK; if (!K || t < K[0].t) return null; let i = 0; while (i < K.length - 1 && t >= K[i + 1].t) i++;
  const A = K[i], B = K[i + 1]; if (!B) return { p: A.p, yaw: A.yaw * Math.PI / 180, A, B: null, u: 1 };
  const u = sstep((t - A.t) / (B.t - A.t)); return { p: V.lerp(A.p, B.p, u), yaw: angLerp(A.yaw * Math.PI / 180, B.yaw * Math.PI / 180, u), A, B, u }; }
function sealReach(C, st, t) { const K = E5.sealK; if (!K || t >= (E5.crack ?? 1e9) + 0.6) return; let s = sealAt(t), R = { ...(st.reach || {}) }, any = false;
  if (!s) { const K0 = K[0]; if (K0.h?.who !== C.name || t < K0.t - 0.45) return; const w = sstep((t - K0.t + 0.45) / 0.45);
    for (const sd of ["L", "R"]) if (K0.h[sd]) { R[sd] = V.add(K0.p, rotY(K0.h[sd], K0.yaw * Math.PI / 180)); R["w" + sd] = w; any = true; } if (any) st.reach = R; return; }
  const { A, B, u, p, yaw } = s;
  for (const sd of ["L", "R"]) { const a = A.h?.who === C.name ? A.h[sd] : null, b = B && B.h?.who === C.name ? B.h[sd] : null; let off = null, w = 0;
    if (a && b) { off = V.lerp(a, b, u); w = 1; } else if (a) { off = a; w = B ? 1 - sstep((u - 0.5) / 0.5) : 1; } else if (b) { off = b; w = sstep(u / 0.5); }
    if (off && w > 0) { R[sd] = V.add(p, rotY(off, yaw)); R["w" + sd] = w; any = true; } }
  if (t >= (E5.crack ?? 1e9)) for (const sd of ["L", "R"]) if (R["w" + sd] != null && A.h?.who === C.name) R["w" + sd] *= 1 - sstep((t - E5.crack - 0.1) / 0.45); // let go after the crack
  if (any) st.reach = R; }
const TAPY = () => E5.tableY ?? 1.08;
function placeEps5Pre(t) { if (!E5) return; for (const h of HALVES) h.visible = false; for (const f of FLAKES) f.visible = false;
  const s = sealAt(t);
  if (s && t < (E5.crack ?? 1e9)) { sealG.visible = true; sealG.position.set(...s.p); sealG.rotation.set(0, s.yaw, 0); sealLight.position.set(s.p[0], s.p[1] + 0.3, s.p[2] + 0.2); }
  if (t >= (E5.crack ?? 1e9)) { sealG.visible = false; sealLight.intensity = 0; sealMat.emissiveIntensity = 0; const K = E5.sealK.at(-1), yaw = K.yaw * Math.PI / 180, u = sstep((t - E5.crack) / 0.28);
    for (const [i, h] of HALVES.entries()) { const sg = i ? 1 : -1, tilt = (i ? 0.5 : 0.3) * u, slide = sg * (0.004 + 0.018 * u); h.visible = true;
      h.position.set(...V.add(K.p, rotY([sg * 0.06 + slide, 0, 0], yaw))); h.rotation.set(0, yaw, -sg * tilt, "YXZ"); }
    srand(5151); for (const f of FLAKES) { const a = rr(0, 6.28), r = rr(0.05, 0.13) * u + 0.01; f.visible = true; f.position.set(K.p[0] + Math.cos(a) * r, TAPY() + 0.0008 + 0.03 * Math.sin(Math.PI * u) * (u < 1 ? 1 : 0), K.p[2] + Math.sin(a) * r * 0.7); f.rotation.set(0, a * 2, 0); } }
  else if (t > (E5.glowOff ?? 1e9)) { const k = 1 - sstep((t - E5.glowOff) / 0.8); sealMat.emissiveIntensity *= k; sealLight.intensity *= k; } }
const _v5 = new THREE.Vector3(), _q5 = new THREE.Quaternion();
let BADGE_L = null; // anchor on the general's chest (upper-body local), measured from his torso mesh once
function placeEps5Post(t) { if (!E5) return; badgeG.visible = false; ropeG.visible = false;
  const B = E5.badge; if (B && CH[B.who]?.mesh.visible) { const C = CH[B.who]; C.S.upper.updateMatrixWorld(true);
    if (!BADGE_L) BADGE_L = new THREE.Vector3(...(B.anchor || [0.075, 0.3, 0.16]));
    if (t < B.pick) { badgeG.position.copy(C.S.upper.localToWorld(BADGE_L.clone())); C.S.upper.getWorldQuaternion(_q5); badgeG.quaternion.copy(_q5); }
    else { C.S.handR.getWorldPosition(_v5); const yaw = C.yaw || 0; badgeG.position.set(...lw(_v5.toArray(), yaw, B.inHand || [0, 0.02, 0.035])); badgeG.rotation.set(-0.35, yaw, 0, "YXZ"); }
    badgeG.visible = t < (B.gone ?? 1e9); }
  for (const S of SPEARS) { const C = CH[S.who]; S.g.visible = false; if (!C || !C.mesh.visible) continue; C.S.handR.getWorldPosition(_v5); const hand = _v5.toArray(), yaw = C.yaw || 0;
    let w = 0; for (const [a, b] of S.cross || []) w = Math.max(w, sstep((t - a) / 0.5) * (1 - sstep((t - b) / 0.5)));
    const up = V.norm(rotY([0, 1, 0.08], yaw)), cr = S.tip ? V.norm(V.sub(S.tip, hand)) : up, d = V.norm(V.lerp(up, cr, w)); const butt = V.sub(hand, V.mul(d, S.below ?? 0.85));
    S.g.position.set(...butt); S.g.quaternion.copy(qFromTo([0, 1, 0], d)); S.g.visible = true; }
  const R = E5.rope; if (R && t >= R.t0 && t < (R.t1 ?? 1e9) && CH[R.who]?.mesh.visible) { const C = CH[R.who]; const a = C.S.handL.getWorldPosition(new THREE.Vector3()), b = C.S.handR.getWorldPosition(new THREE.Vector3());
    const u = sstep((t - R.t0) / 0.35); ropeG.visible = true; ropeG.position.copy(a).lerp(b, 0.5); ropeG.quaternion.copy(qFromTo([0, 0, 1], V.norm(V.sub(b.toArray(), a.toArray())))); ropeG.scale.set(1, 1, Math.max(0.05, u)); } }
if (E5) { for (const n of ["chenyu", "gao"]) { const orig = HOOKS[n] || ((C, st) => holdHook(C, st)); HOOKS[n] = (C, st, pos, yaw, t) => { orig(C, st, pos, yaw, t); sealReach(C, st, t); }; }
  HOOKS.general = (C, st) => holdHook(C, st);
  // Bibi Rong: the teapot rests on the tea table; from E5.carryFrom it is in her right hand; pours into the cup on the table in E5.pour
  HOOKS.bibirong = (C, st, pos, yaw, t) => { holdHook(C, st); potG.visible = true; const P = E5.pour, cup = E5.cupAt;
    cupG2.visible = true; cupG2.position.set(...cup); cupG2.rotation.set(0, 0, 0); const lv = P ? sstep((t - P[0] - 0.25) / (P[1] - P[0])) : 0; teaSurf.visible = lv > 0.02; teaSurf.position.y = 0.006 + 0.042 * lv; teaSurf.scale.setScalar(0.029 + 0.0085 * lv);
    if (t < (E5.carryFrom ?? 1e9) && E4?.potRest) { potG.quaternion.copy(potQ(E4.potRest.yaw * Math.PI / 180, 0)); potG.position.set(...E4.potRest.at); potG.updateMatrixWorld(true); return; }
    const pw = P ? sstep((t - P[0] + 0.6) / 0.6) * (1 - sstep((t - P[1] - 0.2) / 0.6)) : 0; const carryGrip = lw(pos, yaw, E5.carry || [0.24, 0.92, 0.22]); let q = potQ(yaw, 0), gripW = carryGrip;
    if (pw > 0) { const toCup = Math.atan2(cup[0] - pos[0], cup[2] - pos[2]), tilt = 0.62 * sstep((t - P[0] + 0.1) / 0.75) * (1 - sstep((t - P[1] + 0.2) / 0.75));
      const qp = potQ(toCup, tilt); potG.quaternion.copy(qp); potG.position.set(0, 0, 0); potG.updateMatrixWorld(true); const spoutOff = potPt(POT.spout), tipT = V.add(cup, [0, 0.12, 0]);
      potG.position.set(...V.sub(tipT, spoutOff)); potG.updateMatrixWorld(true); gripW = V.lerp(carryGrip, potPt(POT.handle), pw); q = new THREE.Quaternion().slerpQuaternions(potQ(yaw, 0), qp, pw); }
    potG.quaternion.copy(q); potG.position.set(0, 0, 0); potG.updateMatrixWorld(true); const hOff = potPt(POT.handle); potG.position.set(...V.sub(gripW, hOff)); potG.updateMatrixWorld(true);
    const R = { ...(st.reach || {}) }; R.R = potPt(POT.handle); R.wR = sstep((t - E5.carryFrom) / 0.01); st.reach = R;
    if (P && t >= P[0] + 0.25 && t < P[1] + 0.1) { const a = potPt(POT.spout), b = V.add(cup, [0, 0.01 + 0.04 * lv, 0]), m = V.add(V.lerp(a, b, 0.5), [0.0, 0.03, 0]);
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3(...m), new THREE.Vector3(...b));
      if (!streamMesh) { streamMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.004, 6), streamMat); scene.add(streamMesh); } else { streamMesh.geometry.dispose(); streamMesh.geometry = new THREE.TubeGeometry(curve, 12, 0.004, 6); } streamMesh.visible = true; } }; }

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
  if (SEAL.glow != null && t > SEAL.glow && sealG.visible) { const c = sealG.position.toArray(); const f = Math.min(1, (t - SEAL.glow) / 0.6) * Math.max(0.25, 1 - (t - SEAL.glow - 6) / 6);
    for (let k = 0; k < 14; k++) { const tk = SEAL.glow + k * 0.35; const per = 4.9; const d = ((t - tk) % per + per) % per; if (t < tk) continue; emit(700 + k * 13, V.add(c, [0, 0.08, 0]), d, 2.4, 9, [0.15, 0.6], [5 * f, 3.6 * f, 1.2 * f], [0.5, 1], [0, 0.25, 0], [0.012, 0.03], -0.02, -9); } }
  if (CUP.drop != null && CH.linhao?.pos) { const d = t - CUP.drop - (CUP.fall ?? 0.42); if (d > 0 && d < 0.8) { const p = CH.linhao.pos; const land = lw(p, CH.linhao.yaw || 0, [CUPL[0], 0, CUPL[2]]);
    emit(4040, [land[0] + 0.1, p[1] + 0.05, land[2] + 0.15], d, 0.6, 50, [1, 2.6], [3.2, 3.2, 3.4], [0.3, 0.9], [0, 0, 0], [0.012, 0.026], 4.9, p[1] + 0.01); } }
  if (SHAT) { const d = t - SHAT.t; if (d > 0 && d < 0.7) { const [x, y, z] = SHAT.at; emit(5150, [x, y + 0.05, z], d, 0.6, 46, [0.8, 2.2], [3.4, 3.4, 3.6], [0.3, 0.9], [0, 0, 0], [0.012, 0.026], 4.9, y + 0.01); } }
  if (SW && SW.glint != null) { const d = t - SW.glint; if (d > 0 && d < 0.5 && swordG.visible) { const p = swordG.localToWorld(new THREE.Vector3(0, 0.004, BLADE * 0.8)).toArray(); emit(5260, p, d, 0.45, 10, [0.05, 0.3], [5, 4.6, 3.8], [0.2, 1], [0, 0, 0], [0.02, 0.05], 0, -9); } }
  if (E4 && E4.spill) { const d = t - E4.spill.t; if (d > 0 && d < 1.0) emit(6060, E4.spill.at, d, 0.9, 36, [0.05, 0.35], [1.4, 1.4, 1.45], [-0.3, 0.3], [0, 0, 0], [0.006, 0.013], 4.9, 0.31); }
  if (E5 && E5.crack != null) { const d = t - E5.crack, K = E5.sealK.at(-1); if (d > 0 && d < 0.9) emit(7070, V.add(K.p, [0, 0.05, 0]), d, 0.8, 40, [0.4, 1.3], [5, 3.8, 1.4], [0.4, 1], [0, 0, 0], [0.01, 0.026], 4.9, (E5.tableY ?? 1.08) + 0.005); }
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
const sanit = new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c=texture2D(tDiffuse,vUv); bool bad=any(isnan(c))||any(isinf(c)); gl_FragColor = bad ? vec4(0.,0.,0.,1.) : clamp(c, 0.0, 48.0); }" });
composer.addPass(sanit);
const bokeh = new CutoutBokehPass(scene, camera, { focus: 5, aperture: 0.0008, maxblur: 0.006 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.35, 0.4, 4.0); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uSat: { value: 1.1 }, uVig: { value: 0.18 }, uNight: { value: 0 }, uSepia: { value: 0 }, uCool: { value: 0 } }, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "uniform sampler2D tDiffuse; uniform float uSat,uVig,uNight,uSepia,uCool; varying vec2 vUv; void main(){ vec2 px=vec2(1./1080.,1./1920.); vec3 c=texture2D(tDiffuse,vUv).rgb; vec3 bl=(texture2D(tDiffuse,vUv+vec2(px.x,0.)).rgb+texture2D(tDiffuse,vUv-vec2(px.x,0.)).rgb+texture2D(tDiffuse,vUv+vec2(0.,px.y)).rgb+texture2D(tDiffuse,vUv-vec2(0.,px.y)).rgb)*.25; c=max(c+(c-bl)*.45,0.); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,uSat); vec2 q=vUv-.5; c*=1.-(uVig+uNight*0.2)*dot(q,q)*2.2; c=mix(c*vec3(0.98,0.99,1.03),c*vec3(1.03,1.0,0.96),smoothstep(.3,.9,l)); vec3 sp=vec3(dot(c,vec3(.393,.769,.189)),dot(c,vec3(.349,.686,.168)),dot(c,vec3(.272,.534,.131))); c=mix(c,sp*0.92,uSepia*0.85); c*=1.-uSepia*0.35*dot(q,q)*2.2; c=mix(c,c*vec3(0.82,0.93,1.16),uCool); gl_FragColor=vec4(clamp(c,0.,1.),1.); }" });
composer.addPass(grade);
const capCv = document.createElement("canvas"); capCv.width = W; capCv.height = H; const capG = capCv.getContext("2d"); const capTex = new THREE.CanvasTexture(capCv);
const capPass = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tCap: { value: null } }, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "uniform sampler2D tDiffuse,tCap; varying vec2 vUv; void main(){ vec4 c=texture2D(tDiffuse,vUv); vec4 k=texture2D(tCap,vUv); gl_FragColor=vec4(mix(c.rgb,k.rgb,k.a),1.); }" });
capPass.uniforms.tCap.value = capTex; composer.addPass(capPass);
const rtA = new THREE.WebGLRenderTarget(W, H), rtB = new THREE.WebGLRenderTarget(W, H);
const copyQ = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: FS_QUAD_VS, fragmentShader: "uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor=texture2D(t,vUv); }" }));
const mixQ = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { a: { value: rtA.texture }, b: { value: rtB.texture }, k: { value: 0 } }, vertexShader: FS_QUAD_VS, fragmentShader: "uniform sampler2D a,b; uniform float k; varying vec2 vUv; void main(){ gl_FragColor=vec4(mix(texture2D(a,vUv).rgb,texture2D(b,vUv).rgb,k),1.); }" }));

// ---- lighting preset per shot ----
function applyLight(P, center, t = 0) {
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
  const k = lampK(t); if (k < 1) { PRACT.forEach((l) => (l.intensity *= k)); for (const l of SPOTS) { l.intensity *= k; l.castShadow = l.castShadow && k > 0.05; }
    faceFill.intensity *= 0.1 + 0.9 * k; lanternMat.emissiveIntensity *= 0.03 + 0.97 * k; bannerM.material.emissiveIntensity *= 0.2 + 0.8 * k;
    scene.environmentIntensity *= 0.3 + 0.7 * k; hemi.intensity *= 0.35 + 0.65 * k; sun.intensity *= 0.55 + 0.45 * k; bloom.strength *= 0.5 + 0.5 * k; }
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
  _clrShot = sh; const raw = camRaw(sh, t); let best = [0, 0, 0], bw = 0; _qaLog = false;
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
let _clrShot = null; // shot.noClear: table-top close-ups keep their height (only the centre ray is checked)
function camClear(pos, look, reportOnly = false) { let y = pos[1], what = "";
  for (const [tgt, R] of (_clrShot && _clrShot.noClear ? [[look, 3.2]] : [[look, 3.2], [V.add(look, [0, -0.75, 0]), 1.5]])) { const d = V.sub(tgt, pos), D = Math.hypot(d[0], d[2]); if (D < 0.3) continue; // centre + lower frame
  for (const S of ENV.SOLIDS) { const t = rayBox(pos, d, S); if (t < 0 || t > 0.85) continue; const s = t * D; if (s > R) continue;
    const top = S.max[1] + 0.08; if (top - pos[1] > 1.3) { if (reportOnly) QA.occl.push([+QA.now.toFixed(3), S.tag, +s.toFixed(2)]); continue; } // tall occluder: report only
    const f = Math.min(0.9, s / D), need = Math.min(pos[1] + 1.1, (top - tgt[1] * f) / (1 - f)), w = sstep((R - s) / (R * 0.4)); const ny = pos[1] + Math.max(0, need - pos[1]) * w; if (ny > y) { y = ny; what = S.tag; } } }
  return reportOnly ? pos : [pos[0], y, pos[2]]; }
function camSafe(pos, look) { let tag = camInside(pos); if (!tag) return pos; QA.cam.push([+QA.now.toFixed(3), tag]);
  const d = V.norm(V.sub(look, pos)); let p = pos; for (let i = 0; i < 80 && camInside(p); i++) p = V.add(p, V.mul(d, 0.05)); // slide towards the subject until clear
  if (camInside(p)) p = V.add(pos, [0, 0.6, 0]); return p; }
// ---- captions ----
// STORY.capStyle "phrase" (gaya B): phrases of up to 4 words on max 2 lines, revealed word by word (each word pops in); keywords: big rounded caps
// (Lilita One) in a colour that carries meaning, other words small white Fredoka; thick dark outline + soft shadow. STORY.cap = { scale, cx, cy } (fractions of W/H).
// STORY.capStyle "word" (Eps 1): the older one-word-at-a-time caption.
const CAPC = { emosi: "#FFD23C", bahaya: "#C04BFF", harapan: "#4BE3A0", ancaman: "#FF4B4B", info: "#7CC8FF" };
const KEYC = new Map(Array.isArray(STORY.keywords) ? (STORY.keywords || []).map((w) => [w.toLowerCase(), CAPC.emosi]) : Object.entries(STORY.keywords || {}).map(([w, c]) => [w.toLowerCase(), CAPC[c] || c]));
const keyColor = (w) => KEYC.get(String(w).toLowerCase().replace(/[^\p{L}\p{N}-]/gu, "")) || null;
const PHRASES = (() => { const out = []; let cur = [];
  const flush = () => { if (cur.length) out.push(cur); cur = []; };
  for (const [t0, x] of STORY.words || []) { if (x == null) { flush(); continue; }
    for (const [k, part] of String(x).split(/\s+/).filter(Boolean).entries()) { cur.push({ t: t0 + k * 0.08, w: part });
      if (/[.!?…,;:"”]$/.test(part) || cur.length >= 4 || cur.reduce((n, o) => n + o.w.length + 1, 0) > 24) flush(); } }
  flush(); return out; })();
const PAUSES = (STORY.words || []).filter(([, x]) => x == null).map(([s0]) => s0);
function drawPhrase(t) {
  capG.clearRect(0, 0, W, H); let pi = -1; for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i][0].t) pi = i;
  const ph = PHRASES[pi]; if (!ph) { capTex.needsUpdate = true; return; }
  const last = ph[ph.length - 1].t; if (PAUSES.some((p) => p > last && p <= t)) { capTex.needsUpdate = true; return; } // a pause after the phrase clears it
  const CP = STORY.cap || {}, s = W / 1080 * (CP.scale ?? 1), KEY = 133 * s, SMALL = 60 * s, GAP = 16 * s, MAXW = W * 0.82, CX = W * (CP.cx ?? 0.465);
  const items = ph.map((o) => { const c = keyColor(o.w), txt = c ? o.w.toUpperCase() : o.w, font = c ? `${KEY}px "Lilita One"` : `600 ${SMALL}px Fredoka`;
    capG.font = font; return { ...o, txt, c, font, size: c ? KEY : SMALL, wd: capG.measureText(txt).width }; });
  const lines = [[]]; let lw = 0; for (const it of items) { if (lines.at(-1).length && lw + GAP + it.wd > MAXW) { lines.push([]); lw = 0; } lines.at(-1).push(it); lw += (lw ? GAP : 0) + it.wd; }
  const lh = lines.map((L) => Math.max(...L.map((it) => it.size)) * 0.95), total = lh.reduce((a, b) => a + b, 0);
  let y = (CP.cy ?? 0.655) * H - total / 2; capG.textBaseline = "alphabetic"; capG.textAlign = "left"; capG.lineJoin = "round";
  lines.forEach((L, li) => { y += lh[li]; const wsum = L.reduce((a, it) => a + it.wd, 0) + GAP * (L.length - 1); let x = CX - wsum / 2;
    for (const it of L) { if (t >= it.t) { const u = Math.min(1, (t - it.t) / 0.14), pop = 1 + 0.25 * (1 - u) * (1 - u);
        capG.save(); capG.globalAlpha = Math.min(1, (t - it.t) / 0.06); capG.translate(x + it.wd / 2, y - it.size * 0.35); capG.scale(pop, pop); capG.translate(-it.wd / 2, it.size * 0.35);
        capG.font = it.font; capG.shadowColor = "rgba(0,0,0,0.6)"; capG.shadowBlur = 12 * s; capG.shadowOffsetX = 5 * s; capG.shadowOffsetY = 8 * s;
        capG.lineWidth = (it.c ? 18 : 12) * s; capG.strokeStyle = "#14101E"; capG.strokeText(it.txt, 0, 0);
        capG.shadowColor = "transparent"; capG.fillStyle = it.c || "#FFFFFF"; capG.fillText(it.txt, 0, 0); capG.restore(); }
      x += it.wd + GAP; } });
  capTex.needsUpdate = true; }
function drawCaption(t) { return (STORY.capStyle || "word") === "phrase" ? drawPhrase(t) : drawWord(t); }
// one word at a time; every word pops in (scale 1.18 -> 1 in 0.12 s), story keywords are yellow and a bit bigger
function drawWord(t) {
  let w = null, ws = 0; for (const [s0, x] of STORY.words) if (t >= s0) { w = x; ws = s0; }
  const cs = W / 720; capG.clearRect(0, 0, W, H);
  if (w) { const key = isKey(w), u = Math.min(1, (t - ws) / 0.12), pop = 1 + 0.18 * (1 - u) * (1 - u); let fs = Math.round((key ? 68 : 60) * cs); capG.font = `800 ${fs}px Montserrat`;
    while (capG.measureText(w).width > W * 0.86 && fs > 36 * cs) { fs -= 2; capG.font = `800 ${fs}px Montserrat`; }
    capG.save(); capG.translate(W / 2, 0.712 * H); capG.scale(pop, pop); capG.textAlign = "center"; capG.textBaseline = "alphabetic"; capG.lineJoin = "round";
    capG.shadowColor = "rgba(0,0,0,0.6)"; capG.shadowBlur = 6 * cs; capG.shadowOffsetY = 3 * cs; capG.lineWidth = 10 * cs; capG.strokeStyle = "#000"; capG.strokeText(w, 0, 0);
    capG.shadowColor = "transparent"; capG.fillStyle = key ? "#FFD23F" : "#fff"; capG.fillText(w, 0, 0); capG.restore(); }
  capTex.needsUpdate = true;
}
// ---- on-screen graphics (STORY.overlays): recap label, episode badge, name lower-third, end card with a ringing bell ----
const winAmt = (w, t, f) => !w ? 0 : sstep((t - w[0]) / f) * (1 - sstep((t - w[1] + f) / f));
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function outlined(g, txt, x, y, font, fill, lw, s) { g.font = font; g.lineJoin = "round"; g.shadowColor = "rgba(0,0,0,0.55)"; g.shadowBlur = 12 * s; g.shadowOffsetY = 6 * s; g.lineWidth = lw * s; g.strokeStyle = "#14101E"; g.strokeText(txt, x, y); g.shadowColor = "transparent"; g.fillStyle = fill; g.fillText(txt, x, y); }
function bell(g, x, y, r, ang, s) { g.save(); g.translate(x, y); g.rotate(ang); g.lineJoin = "round"; g.lineWidth = 9 * s; g.strokeStyle = "#14101E";
  const body = () => { g.beginPath(); g.moveTo(-r * 0.62, r * 0.55); g.bezierCurveTo(-r * 0.62, -r * 0.2, -r * 0.5, -r * 0.78, 0, -r * 0.8); g.bezierCurveTo(r * 0.5, -r * 0.78, r * 0.62, -r * 0.2, r * 0.62, r * 0.55); g.lineTo(r * 0.82, r * 0.72); g.lineTo(-r * 0.82, r * 0.72); g.closePath(); };
  body(); g.stroke(); const gr = g.createLinearGradient(-r, -r, r, r); gr.addColorStop(0, "#FFE58A"); gr.addColorStop(0.55, "#FFC21C"); gr.addColorStop(1, "#D48A00"); g.fillStyle = gr; body(); g.fill();
  g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.ellipse(-r * 0.3, -r * 0.25, r * 0.1, r * 0.34, 0.25, 0, 7); g.fill();
  g.beginPath(); g.arc(0, -r * 0.88, r * 0.13, 0, 7); g.fillStyle = "#FFC21C"; g.fill(); g.stroke();
  g.save(); g.rotate(-ang * 1.6); g.beginPath(); g.arc(0, r * 0.86, r * 0.17, 0, 7); g.fillStyle = "#D48A00"; g.fill(); g.stroke(); g.restore(); g.restore(); }
function drawOverlays(t) { const s = W / 1080;
  for (const o of STORY.overlays || []) { const a = winAmt([o.t0, o.t1], t, 0.25); if (a <= 0.001) continue; capG.save(); capG.globalAlpha = a; capG.textBaseline = "alphabetic";
    if (o.type === "recap") { capG.textAlign = "center"; const y = 0.165 * H - (1 - a) * 30 * s; outlined(capG, o.text, W / 2, y, `${92 * s}px "Lilita One"`, "#F4E2B8", 16, s);
      capG.fillStyle = "#F4E2B8"; capG.fillRect(W / 2 - 230 * s, y + 26 * s, 460 * s * sstep((t - o.t0) / 0.6), 7 * s); }
    if (o.type === "badge") { const x = 54 * s, y = 0.045 * H, w = 250 * s, h = 92 * s; capG.translate(-(1 - a) * 300 * s, 0); rrect(capG, x, y, w, h, 22 * s); capG.fillStyle = "#C8302A"; capG.fill(); capG.lineWidth = 8 * s; capG.strokeStyle = "#14101E"; capG.stroke();
      capG.textAlign = "center"; outlined(capG, o.text, x + w / 2, y + h * 0.74, `${70 * s}px "Lilita One"`, "#FFFFFF", 10, s); }
    if (o.type === "name") { const x = 54 * s, y = (o.y ?? 0.79) * H, slide = (1 - a) * 400 * s; capG.translate(-slide, 0); capG.textAlign = "left";
      capG.font = `${86 * s}px "Lilita One"`; const w = Math.max(capG.measureText(o.name).width, 300 * s) + 70 * s; rrect(capG, x, y, w, 150 * s, 24 * s); capG.fillStyle = "rgba(20,16,30,0.82)"; capG.fill();
      capG.fillStyle = o.col || "#7CC8FF"; capG.fillRect(x, y, 14 * s, 150 * s); outlined(capG, o.name, x + 40 * s, y + 82 * s, `${86 * s}px "Lilita One"`, o.col || "#7CC8FF", 0.01, s);
      outlined(capG, o.role, x + 42 * s, y + 128 * s, `600 ${44 * s}px Fredoka`, "#FFFFFF", 0.01, s); }
    if (o.type === "end") { const g = capG, cy = (o.y ?? 0.2) * H, pop = 1 + 0.2 * (1 - sstep((t - o.t0) / 0.35)); const gr = g.createLinearGradient(0, cy - 260 * s, 0, cy + 260 * s); gr.addColorStop(0, "rgba(10,8,20,0)"); gr.addColorStop(0.3, "rgba(10,8,20,0.72)"); gr.addColorStop(0.7, "rgba(10,8,20,0.72)"); gr.addColorStop(1, "rgba(10,8,20,0)");
      g.fillStyle = gr; g.fillRect(0, cy - 260 * s, W, 520 * s); g.save(); g.translate(W / 2, cy); g.scale(pop, pop); g.textAlign = "center";
      outlined(g, o.text, 0, -10 * s, `${150 * s}px "Lilita One"`, "#FFD23C", 20, s); outlined(g, o.sub, 0, 120 * s, `${100 * s}px "Lilita One"`, "#FFFFFF", 16, s); g.restore();
      const d = t - o.t0, ring = Math.sin(d * 16) * 0.42 * Math.exp(-((d % 1.2) * 2.2)); bell(g, W / 2, cy - 225 * s, 80 * s, ring, s); }
    capG.restore(); }
  capTex.needsUpdate = true; }
function updateWorld(t) {
  const g = STORY.gateOpen ?? 1e9, a = sstep((t - g) / 1.4) * Math.PI * 0.5;
  doorL.rotation.y = a; doorR.rotation.y = -a; doorL.updateMatrixWorld(); doorR.updateMatrixWorld();
  placeBoxRest(t);
}
// ---- QA: everything that should TOUCH the ground or a held object is measured every frame (scripts/qa_clip.mjs) ----
// GROUNDED: { name, on: () => bool, pts: () => [THREE.Vector3 world contact points] } (hooves, wheels, feet of props/animals).
// A contact set must have its LOWEST point on the ground: > 3 cm above = "float", > 3 cm below = "sink".
const GROUNDED = [], _qv = new THREE.Vector3();
function qaGround() { for (const g of GROUNDED) { if (!g.on()) continue; let gap = 1e9; for (const p of g.pts()) gap = Math.min(gap, p.y - (g.gnd ? g.gnd(p.x, p.z) : groundAt(p.x, p.z, p.y)));
  if (gap > 0.03) QA.ground.push([+QA.now.toFixed(3), g.name + ":float", +gap.toFixed(3)]); else if (gap < -0.03) QA.ground.push([+QA.now.toFixed(3), g.name + ":sink", +(-gap).toFixed(3)]); } }
// a held hand (kf.holdL/holdR) must arrive ON its target: > 4.5 cm away at full weight = "reach" (move the character closer)
function qaReach(C, st) { const R = st.reach; if (!R || !C.S) return; for (const [sd, h] of [["L", C.S.handL], ["R", C.S.handR]]) { const tg = R[sd], w = R["w" + sd] ?? R.w ?? 1; if (!tg || w < 0.9) continue; if (Math.hypot(tg[0] - C.mesh.position.x, tg[2] - C.mesh.position.z) > 2.0) continue;
  h.getWorldPosition(_qv); const d = Math.hypot(_qv.x - tg[0], _qv.y - tg[1], _qv.z - tg[2]); if (d > 0.045) QA.reach.push([+QA.now.toFixed(3), C.name + ":" + sd, +d.toFixed(3)]); } }
const footPts = (C) => () => [C.S.footL, C.S.footR].map((f) => f.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, -0.03, 0)));
if (CH.archer) GROUNDED.push({ name: "archer-feet", on: () => CH.archer.mesh.visible, pts: footPts(CH.archer), gnd: gateRoofY });
if (CH.nenek) GROUNDED.push({ name: "nenek-feet-seated", on: () => CH.nenek.mesh.visible && (STORY.chars.nenek.some((k) => k.sit) && CH.nenek.S.root.position.y > 0.6), pts: footPts(CH.nenek) });
GROUNDED.push({ name: "hairpin", on: () => pinG.visible && PIN && QA.now < PIN.pick, pts: () => [pinG.localToWorld(new THREE.Vector3(0, -0.0035, -0.16)), pinG.localToWorld(new THREE.Vector3(0, -0.0035, 0))] });
GROUNDED.push({ name: "lying-body", on: () => CHARS.some((C) => C.mesh.visible && C.S.root.rotation.x < -0.5), pts: () => { const C = CHARS.find((C) => C.mesh.visible && C.S.root.rotation.x < -0.5); const y = lowestOf(C), p = C.S.root.position; return [new THREE.Vector3(p.x, y, p.z)]; } });
GROUNDED.push({ name: "shards", on: () => SHAT && QA.now >= SHAT.t, pts: () => SHARDS.map((s) => s.position.clone().add(new THREE.Vector3(0, -0.003, 0))) });
if (E4 && E4.teaTable) GROUNDED.push({ name: "tea-table", on: () => ttG.visible, pts: () => TT_LEGS.map((p) => ttG.localToWorld(new THREE.Vector3(...p))) });
for (const e of HELD) if (e.rest) GROUNDED.push({ name: e.p + "-on-floor", on: () => e.g.visible && QA.now < e.t0, pts: () => [e.g.localToWorld(new THREE.Vector3(0, -0.021, -0.037))] });
if (E5) GROUNDED.push({ name: "seal-halves", on: () => HALVES[0].visible && QA.now > E5.crack + 0.3, gnd: () => E5.tableY ?? 1.08, pts: () => HALVES.map((h) => h.position.clone()) });
// GROUNDED.push({ name: "cart", on: () => cart.visible, pts: () => [...wheel contact points] }); // add animals / vehicles / standing props here
function renderShot(sh, t, out, dry = false) {
  const P = PRESETS[sh.lighting || "night"];
  QA.now = t; const { pos, look } = camAt(sh, t);
  camera.position.set(...pos); camera.fov = sh.fov; camera.updateProjectionMatrix(); camera.lookAt(...look); sky.position.copy(camera.position); SKY_U.uTime.value = t; stars.position.copy(camera.position);
  placeBoxRest(t); placeEps2(t); placeEps3(t); placeEps5Pre(t);
  const R = reactAt(t), Mo = mouthAt(t);
  const STS = new Map(); for (const C of CHARS) { const list = STORY.chars[C.name]; const st = list && list.length ? charPose(list, t) : { hide: true };
    STS.set(C, st); C.pos = st.hide ? null : [...st.at]; if (st.hide) C.mesh.visible = C.blob.visible = false; } // pre-pass: everyone's target spot (for faceTo + collisions)
  for (const C of CHARS) { const st = STS.get(C); if (st.hide) continue; if (st.talk) st.mouth = Mo; { const tw = talkW(st, t), foc = sh.focus === C.name ? 1 : 0, dr = headDrift(t, CHARS.indexOf(C), Math.max(tw, foc * 0.6));
      st.nod = R.nod * tw + dr.pitch + (st.nods ? yesNods(t - st.kt, st.nods) : 0); st.look = (st.look || 0) + dr.yaw; if (tw > 0 || foc) st.brow = R.brow * Math.max(tw, foc); }
    updateChar(C, st, t, pos); if (dry) qaReach(C, st); }
  wristFX(CH.linxue, t); placeEps4(t); placeEps5Post(t);
  if (dry) qaGround();
  const center = V.lerp(look, pos, 0.25);
  applyLight(P, center, t);
  updFX(t, pos); sparks.material.uniforms.uH.value = H / 2 / Math.tan(sh.fov * Math.PI / 360);
  const fc = typeof sh.focus === "string" && CH[sh.focus]?.pos ? V.add(CH[sh.focus].pos, [0, 1.3, 0]) : null;
  bokeh.uniforms.focus.value = fc ? V.len(V.sub(pos, fc)) : (typeof sh.focus === "number" ? sh.focus : V.len(V.sub(pos, look)));
  if (dry) return;
  grade.uniforms.uSepia.value = winAmt(STORY.recap, t, 0.2); grade.uniforms.uCool.value = Math.max(0, ...(STORY.cool || []).map(([a, b, k]) => winAmt([a, b], t, 0.4) * (k ?? 0.6)));
  if (NOCAP) { capG.clearRect(0, 0, W, H); capTex.needsUpdate = true; } else { drawCaption(t); drawOverlays(t); }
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
window.camAt = camAt; window.CAM = camera; window.CHARS = CHARS; window.DBG = { badgeG, ropeG, HALVES, swordG, scabG, crescent, scratch, pinG, arrowG, letterG, potG, cupG2, bowG }; window.THREE_V = THREE.Vector3; window.THREE_Q = THREE.Quaternion; window.SOLIDS_DBG = ENV.SOLIDS; window.STORY = STORY; window.CH = CH;
window.TOTAL_FRAMES = Math.round(STORY.duration * FPS);
