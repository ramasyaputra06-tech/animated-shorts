// ===== 3D stickmen: real lit geometry (PBR) built from the same outfits and pose library as the 2D canvas characters =====
// Every part is a real mesh: it receives sunlight, sky reflections, cloud shadows and casts a true shadow that follows it.
// Local space: feet centre at the origin, +y up, +z = the way the character faces. 1 canvas px = 1 / 527.8 m.
import * as THREE from "three";
import { HERO_CV, INK, SKIN, OUTFIT, crowdOutfit, arms, drawFace } from "./stickmanCanvas.js";
import { sunfx } from "../engine/sunfx.js";

const PX = HERO_CV.pxPerM, BASE = HERO_CV.base;
const cx = (x) => (x - 400) / PX, cy = (y) => (BASE - y) / PX;   // canvas px -> metres
const HEAD = { rx: 0.293, ry: 0.272, rz: 0.262, y: cy(300), neck: cy(440) };
const LIMB_R = 0.021, HAND_R = 0.034, BEND_MAX = 0.7; // BEND_MAX: deepest hip bend (rad) used to reach a held target
const TORSO_D = 0.74;                                                // torso depth / width

function phys(o) { const m = new THREE.MeshPhysicalMaterial(o); return sunfx(m); }
const MAT = {
  ink: () => phys({ color: INK, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3 }),
  skin: () => phys({ color: SKIN, roughness: 0.48, sheen: 0.3, sheenColor: new THREE.Color("#FFD9D0"), sheenRoughness: 0.6, clearcoat: 0.12, clearcoatRoughness: 0.5 }),
  cloth: (map) => phys({ map, roughness: 0.8, sheen: 0.7, sheenColor: new THREE.Color("#ffffff").multiplyScalar(0.35), sheenRoughness: 0.55 }),
  glossy: (c) => phys({ color: c, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08 }),
  felt: (c) => phys({ color: c, roughness: 0.75, sheen: 0.6, sheenColor: new THREE.Color(c).lerp(new THREE.Color("#fff"), 0.5), sheenRoughness: 0.5 }),
  metal: (c) => phys({ color: c, roughness: 0.28, metalness: 0.92 }),
  wood: (c) => phys({ color: c, roughness: 0.55, clearcoat: 0.3 }),
};
const shade = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

// ---- a tube whose centre line is updated every frame (no reallocation) ----
class LiveTube {
  constructor(mat, n = 14, rs = 8, r = LIMB_R, caps = true) {
    this.n = n; this.rs = rs; this.r = r; const g = new THREE.BufferGeometry();
    const vc = n * (rs + 1) + (caps ? 2 : 0); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(vc * 3), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(vc * 3), 3));
    const idx = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < rs; j++) { const a = i * (rs + 1) + j, b = a + rs + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    if (caps) { const c0 = n * (rs + 1), c1 = c0 + 1; for (let j = 0; j < rs; j++) { idx.push(c0, j, j + 1); const o = (n - 1) * (rs + 1); idx.push(c1, o + j + 1, o + j); } }
    g.setIndex(idx); this.geo = g; this.caps = caps; this.mesh = shade(new THREE.Mesh(g, mat)); this.mesh.frustumCulled = false;
  }
  set(pts, r0 = this.r, r1 = r0) { // pts: n points (THREE.Vector3)
    const P = this.geo.attributes.position.array, N = this.geo.attributes.normal.array, n = this.n, rs = this.rs;
    const T = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), up = new THREE.Vector3(0, 0, 1), alt = new THREE.Vector3(1, 0, 0);
    for (let i = 0; i < n; i++) { T.subVectors(pts[Math.min(i + 1, n - 1)], pts[Math.max(i - 1, 0)]).normalize(); X.crossVectors(T, Math.abs(T.dot(up)) > 0.95 ? alt : up).normalize(); Y.crossVectors(X, T);
      const r = r0 + (r1 - r0) * (i / (n - 1));
      for (let j = 0; j <= rs; j++) { const a = (j / rs) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (i * (rs + 1) + j) * 3;
        const nx = X.x * c + Y.x * s, ny = X.y * c + Y.y * s, nz = X.z * c + Y.z * s; N[k] = nx; N[k + 1] = ny; N[k + 2] = nz; P[k] = pts[i].x + nx * r; P[k + 1] = pts[i].y + ny * r; P[k + 2] = pts[i].z + nz * r; } }
    if (this.caps) { const k0 = n * (rs + 1) * 3; const a = pts[0], b = pts[n - 1]; const ta = new THREE.Vector3().subVectors(pts[0], pts[1]).normalize(), tb = new THREE.Vector3().subVectors(pts[n - 1], pts[n - 2]).normalize();
      P.set([a.x + ta.x * r0 * 0.6, a.y + ta.y * r0 * 0.6, a.z + ta.z * r0 * 0.6, b.x + tb.x * r1 * 0.6, b.y + tb.y * r1 * 0.6, b.z + tb.z * r1 * 0.6], k0); N.set([ta.x, ta.y, ta.z, tb.x, tb.y, tb.z], k0); }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true; this.geo.computeBoundingSphere();
  }
}
const quad = (a, b, c, n) => { const out = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), v = 1 - u; out.push(new THREE.Vector3(v * v * a.x + 2 * v * u * b.x + u * u * c.x, v * v * a.y + 2 * v * u * b.y + u * u * c.y, v * v * a.z + 2 * v * u * b.z + u * u * c.z)); } return out; };

// ---- torso: lathe from the 2D silhouette, front/back halves carry the painted outfit details (planar projection) ----
function torsoProfile(P) { // [half-width px, y px] from neck to hem
  const base = [[30, 428], [120, 446], [150, 470], [168, 500], [172, 540], [170, 590], [160, 640], [128, 674], [70, 688], [4, 692]];
  if (P.coat) return [[30, 428], [120, 446], [150, 470], [168, 500], [172, 540], [176, 600], [190, 680], [205, 760], [200, 782], [4, 786]];
  if (P.robe) return [[30, 428], [118, 446], [148, 470], [162, 500], [160, 545], [166, 620], [182, 720], [200, 840], [214, 955], [205, 966], [4, 968]];
  if (P.dress) return [[30, 428], [120, 446], [150, 470], [164, 500], [160, 540], [176, 610], [210, 720], [226, 800], [210, 806], [4, 808]];
  return base;
}
function outfitCanvas(P) { // 2 x (400 x 550): left = front, right = back. Same 800x1100 coordinate system as the 2D characters (scaled 0.5).
  const c = document.createElement("canvas"); c.width = 800; c.height = 550; const g = c.getContext("2d");
  for (const back of [false, true]) { g.save(); g.translate(back ? 400 : 0, 0); g.beginPath(); g.rect(0, 0, 400, 550); g.clip(); g.scale(0.5, 0.5);
    g.fillStyle = P.torso; g.fillRect(0, 0, 800, 1100); P.details(g, 0, back);
    g.fillStyle = P.pants || "rgba(0,0,0,0)"; g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function torsoHalf(P, front) {
  const prof = torsoProfile(P).map(([w, y]) => new THREE.Vector2(Math.max(0.004, w / PX), cy(y))).reverse(); // lathe wants bottom -> top? keep order low->high y
  const g = new THREE.LatheGeometry(prof, 24, front ? -Math.PI / 2 : Math.PI / 2, Math.PI);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { p.setZ(i, p.getZ(i) * TORSO_D); const x = p.getX(i), y = p.getY(i);
    const u = (x * PX + 400) / 800 * (front ? 1 : -1) + (front ? 0 : 1); uv.setXY(i, u * 0.5 + (front ? 0 : 0.5), 1 - (BASE - y * PX) / 1100); }
  g.computeVertexNormals(); return g;
}

// ---- hats ----
function buildHat(H, grp) {
  const add = (geo, mat, pos, rot, scl) => { const m = shade(new THREE.Mesh(geo, mat)); if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (scl) m.scale.set(...scl); grp.add(m); return m; };
  const top = HEAD.ry; // head-local units are metres around the head centre
  switch (H?.type) {
    case "hardhat": { const m = MAT.glossy(H.col), b = MAT.glossy(H.brim || H.col);
      add(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), m, [0, 0.05, 0], null, [0.305, 0.25, 0.29]);
      add(new THREE.CylinderGeometry(0.335, 0.335, 0.034, 40), b, [0, 0.05, 0.01]);
      add(new THREE.BoxGeometry(0.05, 0.02, 0.3), b, [0, 0.29, 0.02], [0.25, 0, 0]); // ridge
      add(new THREE.CylinderGeometry(0.2, 0.25, 0.012, 32, 1, false, -0.9, 1.8), b, [0, 0.055, 0.12], [0.05, 0, 0]); break; }
    case "bowler": { const m = MAT.felt(H.col);
      add(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), m, [0, 0.11, 0], null, [0.225, 0.32, 0.22]);
      add(new THREE.CylinderGeometry(0.226, 0.228, 0.06, 40), MAT.felt(H.band || "#6A2348"), [0, 0.14, 0]);
      const brim = add(new THREE.TorusGeometry(0.3, 0.022, 10, 48), m, [0, 0.11, 0], [Math.PI / 2, 0, 0]); brim.scale.set(1, 0.92, 1);
      add(new THREE.CylinderGeometry(0.3, 0.3, 0.014, 48), m, [0, 0.105, 0]); break; }
    case "cap": { const m = MAT.felt(H.col);
      add(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m, [0, 0.07, 0], null, [0.3, 0.2, 0.285]);
      add(new THREE.CylinderGeometry(0.2, 0.2, 0.016, 32, 1, false, -1.1, 2.2), m, [0, 0.075, 0.2], [0.12, 0, 0], [1, 1, 1.15]); break; }
    case "straw": { const m = MAT.felt(H.col);
      add(new THREE.CylinderGeometry(0.46, 0.48, 0.02, 48), m, [0, 0.12, 0]);
      add(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m, [0, 0.12, 0], null, [0.24, 0.17, 0.24]);
      add(new THREE.CylinderGeometry(0.243, 0.243, 0.045, 32), MAT.felt(H.band || "#E54B3C"), [0, 0.15, 0]); break; }
    case "hair": add(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), MAT.felt(H.col), [0, 0.02, -0.01], null, [0.305, 0.29, 0.28]); break;
    case "topknot": case "crown": { const hair = MAT.felt(H.col); // hair cap + bun on top (+ gold crown)
      add(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), hair, [0, 0.015, -0.01], null, [0.305, 0.29, 0.28]);
      add(new THREE.SphereGeometry(0.085, 20, 14), hair, [0, top + 0.06, -0.02]);
      if (H.type === "crown") { const gm = MAT.metal(H.crown || "#E7B84A"); add(new THREE.CylinderGeometry(0.075, 0.095, 0.1, 16, 1, true), gm, [0, top + 0.08, -0.02]); add(new THREE.SphereGeometry(0.022, 10, 8), MAT.glossy("#3CB4A0"), [0, top + 0.1, 0.07]);
        add(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 8), gm, [0, top + 0.08, -0.02], [0, 0, Math.PI / 2]); }
      else add(new THREE.TorusGeometry(0.08, 0.018, 8, 20), MAT.felt(H.band || "#8A9AAA"), [0, top + 0.03, -0.02], [Math.PI / 2, 0, 0]); break; }
    case "hairbun": case "granny": { const hair = MAT.felt(H.col); // swept hair + bun at the back-top + hairpin
      add(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, [0, 0.0, -0.015], null, [0.31, 0.3, 0.29]);
      add(new THREE.SphereGeometry(0.11, 20, 14), hair, [0, top - 0.0, -0.13], null, [1, 0.85, 1]);
      add(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 8), MAT.metal(H.pin || "#E7B84A"), [0, top - 0.0, -0.13], [0, 0, 1.3]);
      if (H.type === "hairbun") for (const sd of [-1, 1]) add(new THREE.SphereGeometry(0.03, 12, 8), MAT.glossy(H.pin || "#F28AB0"), [sd * 0.17, top - 0.02, -0.13]);
      else add(new THREE.SphereGeometry(0.035, 12, 8), MAT.glossy("#3CB4A0"), [0.16, top - 0.0, -0.13]); break; }
    case "helmet": { const m = phys({ color: H.col, roughness: 0.5, metalness: 0.75 }), sc = H.small ? 0.94 : 1;
      add(new THREE.SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), m, [0, 0.085, 0], null, [0.315 * sc, 0.31 * sc, 0.3 * sc]);
      add(new THREE.CylinderGeometry(0.33 * sc, 0.36 * sc, 0.05, 36, 1, true), m, [0, 0.075, 0]);
      if (H.trim) add(new THREE.TorusGeometry(0.318, 0.014, 8, 36), MAT.metal(H.trim), [0, 0.1, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.CylinderGeometry(0.012, 0.02, 0.14, 8), MAT.metal(H.trim || H.col), [0, top + 0.15, 0]);
      add(new THREE.SphereGeometry(1, 16, 12), MAT.felt(H.plume || "#C8302A"), [0, top + 0.26, -0.04], [-0.4, 0, 0], [0.05, 0.12, 0.05]); break; }
    case "official": { const m = MAT.felt(H.col), sc = H.short ? 0.8 : 1; // court official's black cap with long horizontal wings
      add(new THREE.SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), m, [0, 0.02, -0.01], null, [0.31, 0.3, 0.29]);
      add(new THREE.CylinderGeometry(0.2, 0.23, 0.16, 32), m, [0, top + 0.02, -0.06]);
      add(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), m, [0, top + 0.09, -0.1], null, [0.15, 0.12, 0.13]);
      for (const sd of [-1, 1]) { add(new THREE.BoxGeometry(0.42 * sc, 0.055, 0.012), m, [sd * (0.21 * sc + 0.17), top + 0.03, -0.17]); add(new THREE.SphereGeometry(0.03, 10, 8), m, [sd * (0.42 * sc + 0.17), top + 0.03, -0.17], null, [1, 0.95, 0.5]); }
      add(new THREE.TorusGeometry(0.235, 0.012, 8, 32), MAT.metal("#B8893A"), [0, top - 0.05, -0.06], [Math.PI / 2, 0, 0]); break; }
    case "scarf": { const m = MAT.felt(H.col); // cook's cloth head wrap: covers the hair, folded band at the brow, knot + two tails at the back
      add(new THREE.SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), m, [0, 0.0, -0.012], null, [0.312, 0.305, 0.292]);
      add(new THREE.TorusGeometry(0.296, 0.022, 10, 40), m, [0, 0.06, -0.01], [Math.PI / 2 - 0.12, 0, 0], [1, 0.97, 1]);
      add(new THREE.SphereGeometry(0.06, 14, 10), MAT.felt(H.knot || H.col), [0, 0.15, -0.29], null, [1.1, 0.8, 0.8]);
      for (const sd of [-1, 1]) add(new THREE.BoxGeometry(0.05, 0.16, 0.012), MAT.felt(H.knot || H.col), [sd * 0.04, 0.06, -0.31], [0.25, 0, sd * 0.3]); break; }
    case "mianguan": { const m = MAT.felt(H.col), gold = MAT.metal(H.gold || "#E2B84A"); // emperor's crown: hair cap, crown body, flat board with bead strings front + back
      add(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), m, [0, 0.015, -0.01], null, [0.305, 0.29, 0.28]);
      add(new THREE.CylinderGeometry(0.13, 0.15, 0.14, 24), m, [0, top + 0.04, -0.03]);
      add(new THREE.TorusGeometry(0.15, 0.012, 8, 28), gold, [0, top - 0.02, -0.03], [Math.PI / 2, 0, 0]);
      add(new THREE.BoxGeometry(0.34, 0.022, 0.5), m, [0, top + 0.12, -0.03], [0.06, 0, 0]);
      add(new THREE.BoxGeometry(0.35, 0.008, 0.51), gold, [0, top + 0.133, -0.03], [0.06, 0, 0]);
      const bead = MAT.glossy(H.bead || "#C8302A"), jade = MAT.glossy("#3CB4A0");
      for (const zs of [1, -1]) for (let i = 0; i < 7; i++) { const x = -0.15 + i * 0.05, z0 = -0.03 + zs * 0.25;
        add(new THREE.CylinderGeometry(0.003, 0.003, 0.13, 4), gold, [x, top + 0.05, z0]);
        for (let k = 0; k < 3; k++) add(new THREE.SphereGeometry(0.011, 8, 6), (i + k) % 2 ? jade : bead, [x, top + 0.1 - k * 0.04, z0]); }
      add(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 8), gold, [0, top + 0.03, -0.03], [0, 0, Math.PI / 2]); break; }
    case "hood": { const m = MAT.felt(H.col); // assassin hood: deep cowl over the head, drapes onto the shoulders
      add(new THREE.SphereGeometry(1, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), m, [0, 0.0, -0.03], null, [0.33, 0.33, 0.32]);
      add(new THREE.TorusGeometry(0.27, 0.035, 10, 36, Math.PI * 1.25), m, [0, -0.02, 0.11], [0.35, 0, -Math.PI * 0.125 - Math.PI / 2 + Math.PI * 0.0], [1, 1.05, 1]);
      add(new THREE.ConeGeometry(0.36, 0.3, 28, 1, true), m, [0, -0.3, -0.04]); break; }
    case "bow": { const m = MAT.glossy(H.col); for (const s of [-1, 1]) add(new THREE.SphereGeometry(1, 20, 12), m, [s * 0.1, top + 0.01, 0.06], [0, 0, s * 0.5], [0.095, 0.06, 0.05]);
      add(new THREE.SphereGeometry(0.035, 16, 10), m, [0, top + 0.01, 0.07]); break; }
  }
}

// ---- props ----
function buildProps() {
  const P = new THREE.Group();
  const hammer = new THREE.Group(); const handle = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 1, 12), MAT.wood("#D9A441")));
  const head = shade(new THREE.Mesh(new THREE.BoxGeometry(0.235, 0.105, 0.105), MAT.metal("#8A9099"))); hammer.add(handle, head);
  const torch = new THREE.Group(); const nozzle = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 1, 12), MAT.metal("#9A9690")));
  const hose = new LiveTube(MAT.glossy("#3C8FC8"), 12, 6, 0.012, false); torch.add(nozzle, hose.mesh);
  const wallet = new THREE.Group(); { const w = shade(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.23, 0.03), MAT.felt("#7A4A2A"))); const inn = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.17), MAT.felt("#5A3420")); inn.position.z = 0.016; wallet.add(w, inn); }
  const moth = new THREE.Group(); const wingG = new THREE.CircleGeometry(0.045, 12); const wm = phys({ color: "#CDBFA8", roughness: 0.9, side: THREE.DoubleSide });
  const wl = new THREE.Mesh(wingG, wm), wr = new THREE.Mesh(wingG, wm); wl.position.x = -0.04; wr.position.x = 0.04; moth.add(wl, wr, new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), MAT.ink()));
  P.add(hammer, torch, wallet, moth); for (const o of [hammer, torch, wallet, moth]) o.visible = false;
  return { P, hammer, handle, head, torch, nozzle, hose, wallet, moth, wl, wr };
}

const PR = { hammerIdle: [[522, 612], [552, 1006]], hammerUp: [[586, 352], [470, 88]], hammerDown: [[604, 784], [700, 1012]] };
const sstep = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const bodyOf = (q, t) => ({ lean: q === "down" ? 16 : q === "up" ? -6 : q === "laugh" ? 6 * Math.sin(t * 9) : 0, drop: q === "down" ? 14 : 0, shrug: q === "shrug" ? -10 : 0, kb: q === "down" ? 26 : 0 });

export function makeStick3D(kind, P) {
  const root = new THREE.Group(), body = new THREE.Group(), upper = new THREE.Group(), headPivot = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(upper); upper.add(headPivot); headPivot.add(head);
  const ink = MAT.ink(), skin = MAT.skin(), _sk = P.traits && P.traits.skin && skin.color.set(P.traits.skin), cloth = MAT.cloth(outfitCanvas(P));
  // torso
  const torso = new THREE.Group(); torso.add(shade(new THREE.Mesh(torsoHalf(P, true), cloth)), shade(new THREE.Mesh(torsoHalf(P, false), cloth))); upper.add(torso);
  // head + face decal (front cap with planar UVs; the face canvas is redrawn only when the expression changes)
  headPivot.position.set(0, HEAD.neck, 0); head.position.set(0, HEAD.y - HEAD.neck, 0);
  head.add(shade(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), skin))); head.children[0].scale.set(HEAD.rx, HEAD.ry, HEAD.rz);
  const fcv = document.createElement("canvas"); fcv.width = fcv.height = 512; const fg = fcv.getContext("2d"); const ftex = new THREE.CanvasTexture(fcv); ftex.colorSpace = THREE.SRGBColorSpace; ftex.anisotropy = 8;
  const fgeo = new THREE.SphereGeometry(1.004, 48, 32, Math.PI * 0.08, Math.PI * 0.84, Math.PI * 0.08, Math.PI * 0.84); // front cap (x>0 side by default) -> rotate to +z
  { const p = fgeo.attributes.position, uv = fgeo.attributes.uv; for (let i = 0; i < p.count; i++) { uv.setXY(i, 0.5 + (p.getX(i) * HEAD.rx / HEAD.rx) * (138 / 150) * 0.5, 0.5 + p.getY(i) * (128 / 150) * 0.5); } }
  const face = new THREE.Mesh(fgeo, sunfx(new THREE.MeshPhysicalMaterial({ map: ftex, transparent: true, alphaTest: 0.35, roughness: 0.4, clearcoat: 0.2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })));
  face.scale.set(HEAD.rx, HEAD.ry, HEAD.rz); face.receiveShadow = true; head.add(face);
  // SphereGeometry with phiStart 0.08π..0.92π spans +z..-x..; fix by rotating so the cap centre (phi = π/2 -> +z in three's sphere param) faces +z
  face.rotation.y = 0; fixFaceUV(fgeo);
  const hatG = new THREE.Group(); head.add(hatG); buildHat(P.hat3d, hatG);
  let mask = null; if (P.mask) { const mg = fgeo.clone(); const mc = document.createElement("canvas"); mc.width = mc.height = 512; const g = mc.getContext("2d"); g.translate(256, 256); g.scale(256 / 150, 256 / 150);
    const gap = (P.traits && P.traits.gap) || 44, band = new Path2D(); band.moveTo(-150, -44); band.bezierCurveTo(-60, -60, 60, -60, 150, -44); band.lineTo(150, 30); band.bezierCurveTo(70, 44, 30, 26, 0, 40); band.bezierCurveTo(-30, 26, -70, 44, -150, 30); band.closePath();
    g.fillStyle = "#141018"; g.fill(band); g.save(); g.clip(band); g.strokeStyle = "#C8962E"; g.lineWidth = 9; g.stroke(band); g.restore();
    g.strokeStyle = "rgba(231,184,74,0.7)"; g.lineWidth = 3; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 30, -40); g.quadraticCurveTo(sd * 110, -46, sd * 140, -20); g.stroke(); }
    g.globalCompositeOperation = "destination-out"; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * gap, 4, 27, 16, sd * 0.12, 0, 7); g.fill(); }
    g.globalCompositeOperation = "source-over"; g.strokeStyle = "#C8962E"; g.lineWidth = 4; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * gap, 4, 29, 18, sd * 0.12, 0, 7); g.stroke(); }
    const mt = new THREE.CanvasTexture(mc); mt.colorSpace = THREE.SRGBColorSpace; mt.anisotropy = 8;
    mask = shade(new THREE.Mesh(mg, sunfx(new THREE.MeshPhysicalMaterial({ map: mt, transparent: true, alphaTest: 0.4, roughness: 0.6, clearcoat: 0.15, clearcoatRoughness: 0.5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }))));
    mask.scale.set(HEAD.rx * 1.035, HEAD.ry * 1.035, HEAD.rz * 1.07); head.add(mask); }

  // limbs
  const armL = new LiveTube(ink), armR = new LiveTube(ink), legL = new LiveTube(ink, 12), legR = new LiveTube(ink, 12);
  upper.add(armL.mesh, armR.mesh); body.add(legL.mesh, legR.mesh);
  const handL = shade(new THREE.Mesh(new THREE.SphereGeometry(HAND_R, 20, 14), ink)), handR = handL.clone(); upper.add(handL, handR);
  const footG = new THREE.SphereGeometry(1, 24, 14); const footL = shade(new THREE.Mesh(footG, ink)), footR = shade(new THREE.Mesh(footG, ink)); footL.scale.set(0.058, 0.03, 0.095); footR.scale.copy(footL.scale); body.add(footL, footR);
  const PRP = buildProps(); upper.add(PRP.P);
  const prof = torsoProfile(P).map(([w, y]) => [w / PX, cy(y)]).sort((a, b) => a[1] - b[1]);
  const C = { mask, prof, kind, P, root, body, upper, headPivot, head, torso, face, fg, ftex, armL, armR, legL, legR, handL, handR, footL, footR, PRP, faceKey: "", tip: null };
  C.update = (st) => updateStick(C, st); return C;
}
function fixFaceUV(g) { // planar projection along +z after placing the cap around +z
  const p = g.attributes.position, uv = g.attributes.uv; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); // three's sphere: x = -cos(phi)sin(theta), z = sin(phi)sin(theta); our phi range is centred on +z
    uv.setXY(i, 0.5 + v.x * (138 / 150) * 0.5, 0.5 + v.y * (128 / 150) * 0.5); }
  uv.needsUpdate = true;
}

const V3 = (x, y, z = 0) => new THREE.Vector3(x, y, z);
// keep a limb point outside the torso: lift it onto the front surface (+radius) when it would be inside the body
function hwAt(prof, y) { if (y <= prof[0][1] || y >= prof[prof.length - 1][1]) return 0; for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) { const [w0, y0] = prof[i - 1], [w1, y1] = prof[i]; return w0 + (w1 - w0) * (y - y0) / (y1 - y0); } return 0; }
function outside(prof, p, r, w = 1, by = 0) { const hw = hwAt(prof, p.y - by) * 1.02; if (hw <= 0 || Math.abs(p.x) >= hw + r) return p;
  const xx = Math.min(1, Math.abs(p.x) / (hw + r)), zs = (hw + r) * TORSO_D * Math.sqrt(Math.max(0, 1 - xx * xx)) + 0.01; if (p.z < zs) p.z = p.z + (zs - p.z) * w; return p; }
function updateStick(C, st) {
  const t = st.t || 0, pose = st.pose || "idle", k = st.prevPose && st.prevPose !== pose ? Math.max(0, Math.min(1, st.k ?? 1)) : 1, pp = st.prevPose || pose;
  const B0 = bodyOf(pp, t), B1 = bodyOf(pose, t), mx = (a, b) => a + (b - a) * k;
  const lean = mx(B0.lean, B1.lean), drop = mx(B0.drop, B1.drop), s = mx(B0.shrug, B1.shrug), kb = mx(B0.kb, B1.kb), br = st.breathe || 0;
  C.root.scale.setScalar(C.P.scale || 1);
  // upper body follows the 2D offsets (lean right/forward, drop, shrug) + breathing
  C.upper.position.set(lean * 0.5 / PX, -drop * 0.5 / PX, 0); C.torso.scale.set(1, 1 + br, 1); C.torso.position.y = -cy(680) * br;
  C.upper.rotation.z = -lean * 0.0012;
  // head: tilt (roll), nod (pitch), look (yaw)
  C.headPivot.position.set(lean * 0.5 / PX, HEAD.neck - s * 0.6 / PX, 0);
  C.headPivot.rotation.set((st.nod || 0) * 0.8, st.look || 0, -(st.tilt || 0) * Math.PI / 180); // the neck takes most of a nod, the chest the rest (below)
  if (C.mask) C.mask.visible = !!st.mask; { const v = !st.noArms; C.armL.mesh.visible = C.armR.mesh.visible = C.handL.visible = C.handR.visible = v; }
  C.head.visible = true;
  // face texture (only on change)
  const fk = [st.face, !!st.blink, st.mouth == null ? -1 : Math.round(st.mouth * 12), Math.round((st.brow || 0) * 8), !!st.back].join();
  if (fk !== C.faceKey) { const g = C.fg; g.clearRect(0, 0, 512, 512); if (!st.back) { g.save(); g.translate(256, 256); g.scale(256 / 150, 256 / 150); drawFace(g, st.face, st.blink, C.P.mustache, { mouth: st.mouth, brow: st.brow, traits: C.P.traits }); g.restore(); }
    C.ftex.needsUpdate = true; C.faceKey = fk; }
  // arms (shared 2D pose library -> 3D), hands in front of the torso are pushed forward so they never sink into the body
  const sh = [[312 + lean * 0.5, 474 + s + drop * 0.5], [488 + lean * 0.5, 474 + s + drop * 0.5]];
  const A1 = arms(C.kind, pose, sh, t), A0 = arms(C.kind, pp, sh, t);
  const lp = (a, b) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const A = A1.a.map((arm, i) => arm.map((p, j) => lp(A0.a[i][j], p)));
  const torsoHalfW = 0.2, torsoDepth = 0.172 * TORSO_D / 0.74 + 0.02;
  const zFor = (p, j) => { if (j === 0) return 0; const x = cx(p[0]) - lean * 0.5 / PX, y = cy(p[1]); // continuous "in front of the torso" weight (no depth snaps)
    const w = sstep((torsoHalfW + 0.09 - Math.abs(x)) / 0.08) * sstep((y - cy(700)) / 0.06) * sstep((cy(430) - y) / 0.06);
    const zf = torsoDepth + (j === 2 ? 0.06 : 0.035), zo = j === 2 ? 0.05 : 0.04; return zo + (zf - zo) * w; };
  const toL = (p, j) => V3(cx(p[0]) - lean * 0.5 / PX, cy(p[1]) + drop * 0.5 / PX, zFor(p, j));
  // reach IK: st.reach = { L: [x,y,z] world, R: [x,y,z] world, w: 0..1 } puts a hand ON a world object (kettle handle, lever, rail...)
  // If a target is out of arm's reach the character BENDS from the hips toward it (a real person leans in to take a hand),
  // instead of the hand stopping short in the air. The bend is solved continuously (bisection), so it never pops.
  const RCH = st.reach, KN0 = Math.max(0, Math.min(1, st.kneel || 0)), W0 = st.walk || { phase: 0, amt: 0 };
  C.body.position.y = (W0.amt ? Math.abs(Math.sin(W0.phase)) * 0.025 * W0.amt : 0) - 0.3 * KN0 - 0.2 * Math.max(0, Math.min(1, st.sit || 0)); // (same drop as the legs below, so held hands land on target when seated)
  const HIPY = cy(660), uBase = C.upper.position.clone(); let bend = (st.nod || 0) * 0.2;
  if (RCH) { C.root.updateWorldMatrix(true, false); const by = C.body.position.y;
    for (const [i, nm] of [[0, "L"], [1, "R"]]) { const tw = RCH[nm]; if (!tw) continue; const w = RCH["w" + nm] ?? RCH.w ?? 1; if (w <= 0) continue;
      const tg = C.root.worldToLocal(V3(...tw)); tg.y -= by; if (Math.hypot(tg.x, tg.z) > 2.0) continue; /* a target left at another set (cut) is ignored */ const s0 = toL(A[i][0], 0), L = s0.distanceTo(toL(A[i][1], 1)) + toL(A[i][1], 1).distanceTo(toL(A[i][2], 2));
      const dist = (th) => { const c = Math.cos(th), sn = Math.sin(th), y = s0.y - HIPY, z = s0.z; return Math.hypot(s0.x + uBase.x - tg.x, HIPY + y * c - z * sn + uBase.y - tg.y, y * sn + z * c + uBase.z - tg.z); };
      let need = 0; if (dist(0) > L * 0.96) { let lo = 0, hi = st.bendMax ?? BEND_MAX; const B = hi; let bi = 0, bd = dist(0), hit = -1; // dist(bend) is not monotonic (a high target moves away again past the best bend): scan, then bisect the first crossing
        for (let s = 1; s <= 24; s++) { const m = B * s / 24, dm = dist(m); if (dm <= L * 0.96) { hit = s; break; } if (dm < bd - 1e-4) { bd = dm; bi = m; } }
        if (hit < 0) need = bi; else { lo = B * (hit - 1) / 24; hi = B * hit / 24; for (let it = 0; it < 12; it++) { const m = (lo + hi) / 2; if (dist(m) > L * 0.96) lo = m; else hi = m; } need = hi; } }
      bend = Math.max(bend, need * w); } }
  C.upper.rotation.x = bend; C.upper.position.set(uBase.x, uBase.y + HIPY * (1 - Math.cos(bend)), uBase.z - HIPY * Math.sin(bend));
  C.headPivot.rotation.x -= (bend - (st.nod || 0) * 0.2) * 0.7; // leaning in, a person keeps the head up (eyes on what they hold / the camera), so the face stays visible
  if (RCH) C.upper.updateWorldMatrix(true, false);
  for (const [i, tube, hand] of [[0, C.armL, C.handL], [1, C.armR, C.handR]]) { const a = A[i].map((p, j) => { const v = toL(p, j); if (k < 1) v.z = zFor(A0.a[i][j], j) + (zFor(A1.a[i][j], j) - zFor(A0.a[i][j], j)) * k; return v; }); // depth eases with the pose blend
    let tw = RCH && RCH[i ? "R" : "L"]; if (tw) { const lt = C.root.worldToLocal(V3(...tw)); if (Math.hypot(lt.x, lt.z) > 2.0) tw = null; }
    if (tw) { const w = RCH[i ? "wR" : "wL"] ?? RCH.w ?? 1, tg = C.upper.worldToLocal(V3(...tw)), sh0 = a[0], L = sh0.distanceTo(a[1]) + a[1].distanceTo(a[2]);
      const d = tg.clone().sub(sh0); const dl = Math.min(d.length(), L * 0.98); const hand2 = sh0.clone().addScaledVector(d.normalize(), dl);
      const bend = Math.sqrt(Math.max(0, (L / 2) ** 2 - (dl / 2) ** 2)), mid = sh0.clone().lerp(hand2, 0.5); const side = V3(i ? 1 : -1, -1.2, -0.2).normalize();
      const el = mid.addScaledVector(side.sub(d.clone().multiplyScalar(side.dot(d))).normalize(), bend);
      a[1].lerp(el, w); a[2].lerp(hand2, w); }
    const pts = quad(a[0], a[1], a[2], tube.n).map((p, j) => outside(C.prof, p, LIMB_R, sstep((j / (tube.n - 1) - 0.12) / 0.3), 0));
    tube.set(pts, LIMB_R * 1.08, LIMB_R * 0.92); (C.armPts || (C.armPts = []))[i] = pts; hand.position.copy(outside(C.prof, a[2].clone(), HAND_R)); // armPts: arm centre line (upper-local), read by props on the wrist
    const gw = tw ? (RCH[i ? "wR" : "wL"] ?? RCH.w ?? 1) : 0, sq = gw * (1 + 0.06 * Math.sin(t * 2.1 + i * 1.3)); // holding: a cupped palm (wider, flatter), with a slow gentle squeeze
    hand.scale.set(1 + 0.32 * sq, 1 - 0.34 * sq, 1 + 0.22 * sq); hand.rotation.x = -bend * gw; }
  // legs + feet (walk cycle when st.walk = {phase, amt})
  const W = st.walk || { phase: 0, amt: 0 }, KN = Math.max(0, Math.min(1, st.kneel || 0)), KD = 0.3 * KN; // kneel: body drops KD, right knee on the floor, left foot planted forward
  const L3 = (a, b) => a.clone().lerp(b, KN);
  // sitting: the body (and robe hem) drops HEM_Y so the hem rests on the seat; legs go forward over the seat edge and down to the floor (SH below the seat, local units)
  const LIE = Math.max(0, Math.min(1, st.lie || 0));
  const SIT = Math.max(0, Math.min(1, st.sit || 0)), SH = (st.sitH || 0.5) / (C.P.scale || 1), SD = 0.2 * SIT;
  for (const [sd, tube, foot] of [[-1, C.legL, C.footL], [1, C.legR, C.footR]]) {
    const ph = W.phase + (sd > 0 ? Math.PI : 0), sw = Math.sin(ph) * 0.2 * W.amt, lift = Math.max(0, Math.cos(ph)) * 0.07 * W.amt;
    let hip = V3(sd * 0.053, cy(660)), knee = V3(sd * (0.08 + kb / PX), cy(860) + lift * 0.5, sw * 0.5 + 0.03 + lift * 0.4), ank = V3(sd * 0.09, cy(1060) + lift, sw), fp = V3(sd * 0.105, 0.03 + lift, sw + 0.04);
    if (KN > 0) { const kneeK = sd > 0 ? V3(sd * 0.1, KD + 0.045, 0.02) : V3(sd * 0.1, KD + 0.47, 0.4), ankK = sd > 0 ? V3(sd * 0.1, KD + 0.05, -0.36) : V3(sd * 0.1, KD + 0.05, 0.42), fpK = sd > 0 ? V3(sd * 0.1, KD + 0.03, -0.4) : V3(sd * 0.105, KD + 0.03, 0.46);
      knee = L3(knee, kneeK); ank = L3(ank, ankK); fp = L3(fp, fpK); }
    if (SIT > 0) { const kneeS = V3(sd * 0.1, SD + 0.02, 0.36), ankS = V3(sd * 0.1, SD - SH + 0.06, 0.4), fpS = V3(sd * 0.105, SD - SH + 0.03, 0.47);
      knee = knee.clone().lerp(kneeS, SIT); ank = ank.clone().lerp(ankS, SIT); fp = fp.clone().lerp(fpS, SIT); }
    if (LIE > 0) { const lz = (v) => { v.z += (-0.08 * v.y - 0.035 - v.z) * LIE; return v; }; knee = lz(knee.clone()); ank = lz(ank.clone()); fp = lz(fp.clone()); fp.z -= 0.02 * LIE; } // lying (body pitched back by main.js): legs rest flat on the floor line
    tube.set(quad(hip, knee, ank, tube.n), LIMB_R * 1.15, LIMB_R); foot.position.copy(fp); foot.rotation.x = -Math.sin(ph) * 0.25 * W.amt + (sd > 0 ? 0.9 * KN : 0);
  }
  C.body.position.y = (W.amt ? Math.abs(Math.sin(W.phase)) * 0.025 * W.amt : 0) - KD - SD;
  // props
  const R = C.PRP; for (const o of [R.hammer, R.torch, R.wallet, R.moth]) o.visible = false; C.tip = null;
  const place = (grip, end, zg) => { // hammer from canvas grip/end
    const g = toL(grip, 2), e = toL(end, 2); g.z = e.z = zg; const d = new THREE.Vector3().subVectors(e, g).normalize(); const top = g.clone().addScaledVector(d, -40 / PX);
    const L = top.distanceTo(e); R.handle.scale.set(1, L, 1); R.handle.position.copy(top).add(e).multiplyScalar(0.5); R.handle.quaternion.setFromUnitVectors(V3(0, 1, 0), d);
    R.head.position.copy(e).addScaledVector(d, 18 / PX); R.head.quaternion.copy(R.handle.quaternion); R.hammer.visible = true; C.tip = R.head.position.clone(); };
  const zg = 0.06;
  if (PR[A1.prop] && PR[A0.prop] && k < 1) { const [g0, e0] = PR[A0.prop], [g1, e1] = PR[A1.prop]; const a0 = Math.atan2(e0[1] - g0[1], e0[0] - g0[0]), a1 = Math.atan2(e1[1] - g1[1], e1[0] - g1[0]);
    let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; const ang = a0 + da * k, L = Math.hypot(e0[0] - g0[0], e0[1] - g0[1]) * (1 - k) + Math.hypot(e1[0] - g1[0], e1[1] - g1[1]) * k;
    const gr = lp(g0, g1); place(gr, [gr[0] + Math.cos(ang) * L, gr[1] + Math.sin(ang) * L], zg); }
  else { const pr = k < 0.5 && A0.prop ? A0.prop : A1.prop;
    if (PR[pr]) place(...PR[pr], zg);
    if (pr === "torch") { const g = toL([600, 760], 2), tp = toL([690, 930], 2); const d = new THREE.Vector3().subVectors(tp, g); R.nozzle.scale.set(1, d.length(), 1); R.nozzle.position.copy(g).add(tp).multiplyScalar(0.5); R.nozzle.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize());
      R.hose.set(quad(g, toL([480, 800], 1), V3(cx(540), cy(920), -0.05), R.hose.n)); R.torch.visible = true; C.tip = tp; }
    if (pr === "wallet") { R.wallet.visible = true; R.wallet.position.copy(outside(C.prof, toL([400, 560], 2), 0.03));
      const m = st.moth ?? -1; if (m >= 0 && m <= 1) { R.moth.visible = true; R.moth.position.copy(toL([420 + m * 160 + Math.sin(m * 20) * 20, 520 - m * 380], 2)); const f = Math.sin(t * 60) * 0.9; R.wl.rotation.y = f; R.wr.rotation.y = -f; } } }
}
export { HEAD as HEAD3D, crowdOutfit, OUTFIT };
