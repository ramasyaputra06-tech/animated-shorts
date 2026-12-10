import { V, srand, rr } from '../lib/geo.js';
// ===== Original 2D stickmen drawn on canvas: Tono (track builder), Baron Rapat (rival), townsfolk =====
// Canvas 800x1100, feet baseline y = 1075, 527.8 px per metre.

const INK = "#2F2733", SKIN = "#FDF8F5";
const HERO_CV = { w: 800, h: 1100, base: 1075, pxPerM: 527.8 };
function bezLine(g, pts, w, col = INK) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); }
function dot(g, x, y, r, col = INK) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function hammer(g, grip, end) {
  const d = V.norm([end[0] - grip[0], end[1] - grip[1], 0]); const top = [grip[0] - d[0] * 40, grip[1] - d[1] * 40];
  bezLine(g, [top, end], 22, INK); bezLine(g, [top, end], 12, "#D9A441");
  const px = [-d[1], d[0]]; const hw = 62, hh = 30; const c = [end[0] + d[0] * 18, end[1] + d[1] * 18];
  g.save(); g.translate(c[0], c[1]); g.rotate(Math.atan2(px[1], px[0])); g.fillStyle = "#70757F"; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.roundRect(-hw, -hh, hw * 2, hh * 2, 8); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(-hw + 8, -hh + 8, hw * 2 - 16, 9); g.restore();
  return c;
}
function torch(g, grip, tip) { // welding torch: hose + nozzle
  bezLine(g, [[grip[0] - 60, grip[1] + 160], [grip[0] - 120, grip[1] + 40], grip], 10, "#3C8FC8");
  bezLine(g, [grip, tip], 24, INK); bezLine(g, [grip, tip], 14, "#9A9690"); dot(g, tip[0], tip[1], 12, INK); return tip;
}
function eyeOpen(g, x, y, sx = 1) { g.fillStyle = INK; g.beginPath(); g.ellipse(x, y, 14 * sx, 20, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x - 4, y - 7, 3.5, 0, 7); g.fill(); }
function lidded(g, x, y, look = 0) { g.save(); g.beginPath(); g.rect(x - 30, y - 2, 60, 40); g.clip(); g.fillStyle = INK; g.beginPath(); g.ellipse(x + look, y + 2, 14, 18, 0, 0, 7); g.fill(); g.restore(); bezLine(g, [[x - 22, y - 2], [x + 22, y - 4]], 7); }
// ===== faces v4: per-character traits (eye shape, brows, lashes, nose, blush, wrinkles, skin), realistic mouths =====
// Mouth = dark-red cavity + individually shaped teeth (soft gradient, light gaps) + tongue + lip outline. A mustache sits ABOVE the mouth (never overlaps).
const TEETH = "#FBF7EE", TEETH_SH = "#DCD2C2", MOUTH_IN = "#4B1A22", MOUTH_DEEP = "#2A0C12", TONGUE = "#D9646E", LIPLINE = "#5A2630";
function teethRow(g, x0, x1, y, h, n, upper) {
  const w = (x1 - x0) / n; g.fillStyle = TEETH_SH; g.fillRect(x0, upper ? y : y - h * 0.8, x1 - x0, h * 0.8); // light "gaps" between teeth
  for (let i = 0; i < n; i++) { const x = x0 + i * w, c = Math.abs((i + 0.5) / n - 0.5) * 2, hh = h * (1 - 0.38 * c * c) * (upper && (i === Math.floor(n / 2) || i === Math.floor(n / 2) - 1) ? 1.06 : 1);
    const gr = g.createLinearGradient(0, upper ? y : y - hh, 0, upper ? y + hh : y); gr.addColorStop(0, upper ? TEETH : TEETH_SH); gr.addColorStop(1, upper ? "#EEE6D8" : TEETH);
    g.fillStyle = gr; g.beginPath(); const r = Math.min(w * 0.42, hh * 0.5);
    if (upper) g.roundRect(x + 1.1, y - 2, w - 2.2, hh + 2, [1, 1, r, r]); else g.roundRect(x + 1.1, y - hh, w - 2.2, hh + 2, [r, r, 1, 1]); g.fill(); }
}
// open mouth: w half-width, h opening, smile 0..1 (D-shape), tilt radians; shows upper teeth, lower teeth when wide open, tongue
function openMouth(g, y0, w, h, smile = 0, tilt = 0, dx = 0) {
  g.save(); g.translate(dx, y0); g.rotate(tilt);
  const p = new Path2D(); const lift = smile * 10;
  p.moveTo(-w, 0); p.quadraticCurveTo(0, -lift * 0.6 - 4, w, 0);
  if (smile > 0.3) p.bezierCurveTo(w * 0.85, h * 1.15, -w * 0.85, h * 1.15, -w, 0); else p.bezierCurveTo(w * 0.95, h * 1.3, -w * 0.95, h * 1.3, -w, 0);
  p.closePath();
  const gr = g.createRadialGradient(0, h * 0.45, 2, 0, h * 0.45, Math.max(w, h)); gr.addColorStop(0, MOUTH_DEEP); gr.addColorStop(1, MOUTH_IN);
  g.fillStyle = gr; g.fill(p); g.save(); g.clip(p);
  if (h > 10) { const th = Math.min(17, h * 0.42); teethRow(g, -w * 0.9, w * 0.9, -lift * 0.35 - 3, th, 8, true); }
  if (h > 34) { const th = Math.min(12, (h - 30) * 0.4 + 5); teethRow(g, -w * 0.62, w * 0.62, h * (smile > 0.3 ? 0.86 : 0.98), th, 6, false); }
  g.fillStyle = TONGUE; g.beginPath(); g.ellipse(0, h * (smile > 0.3 ? 0.92 : 1.02), w * 0.5, Math.max(6, h * 0.26), 0, 0, 7); g.fill();
  g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.ellipse(-w * 0.15, h * 0.85, w * 0.16, Math.max(2, h * 0.06), 0, 0, 7); g.fill();
  g.restore();
  g.strokeStyle = LIPLINE; g.lineWidth = 5; g.lineJoin = "round"; g.stroke(p);
  g.strokeStyle = mixOn(FACE_SK, 200, 110, 110, 0.45); g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.moveTo(-w * 0.45, h * (smile > 0.3 ? 0.98 : 1.12) + 7); g.quadraticCurveTo(0, h * (smile > 0.3 ? 1.02 : 1.18) + 10, w * 0.45, h * (smile > 0.3 ? 0.98 : 1.12) + 7); g.stroke(); // lower-lip sheen line
  g.restore();
}
function closedLip(g, pts, w = 7) { bezLine(g, pts, w, LIPLINE); const m = pts[Math.floor(pts.length / 2)]; g.strokeStyle = mixOn(FACE_SK, 200, 110, 110, 0.4); g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.moveTo(m[0] - 14, m[1] + 12); g.quadraticCurveTo(m[0], m[1] + 16, m[0] + 14, m[1] + 12); g.stroke(); }
const DEF_T = { eye: "oval", es: 1, gap: 44, browW: 9, browC: INK, browTilt: 0, lash: false, nose: false, blush: 0, wrinkle: false, mole: null, freck: false, mw: 1 };
function eyeShape(g, x, y, T, side, mode, look = 0) { // mode: open | wide | lid
  const s = T.es;
  if (mode === "wide") { g.fillStyle = "#fff"; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, 20 * s, 24 * s, 0, 0, 7); g.fill(); g.stroke(); dot(g, x + 2, y + 4, 6 * s); return; }
  if (mode === "lid") { g.save(); g.beginPath(); g.rect(x - 30, y - 2, 60, 40); g.clip(); g.fillStyle = INK; g.beginPath(); g.ellipse(x + look, y + 2, 14 * s, 18 * s, 0, 0, 7); g.fill(); g.restore(); bezLine(g, [[x - 22 * s, y - 2], [x + 22 * s, y - 4]], 7); return; }
  if (T.eye === "almond") { g.fillStyle = INK; g.beginPath(); g.moveTo(x - 20 * s, y + 2); g.quadraticCurveTo(x, y - 20 * s, x + 20 * s, y - 1 * side); g.quadraticCurveTo(x, y + 16 * s, x - 20 * s, y + 2); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x - 5, y - 5, 3.5, 0, 7); g.fill(); }
  else if (T.eye === "round") { g.fillStyle = "#fff"; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, 18 * s, 21 * s, 0, 0, 7); g.fill(); g.stroke(); dot(g, x + 1, y + 3, 11 * s); g.fillStyle = "#fff"; g.beginPath(); g.arc(x - 3, y - 3, 3.5, 0, 7); g.fill(); }
  else if (T.eye === "small") { dot(g, x, y + 2, 9 * s); g.fillStyle = "#fff"; g.beginPath(); g.arc(x - 3, y - 2, 2.5, 0, 7); g.fill(); }
  else { g.fillStyle = INK; g.beginPath(); g.ellipse(x, y, 14 * s, 20 * s, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x - 4, y - 7, 3.5, 0, 7); g.fill(); }
  if (T.lash) { g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = "round"; for (const k of [0, 1, 2]) { const a = -0.5 - k * 0.35; g.beginPath(); g.moveTo(x + side * (12 + k * 3) * s, y - (10 + k * 4) * s); g.lineTo(x + side * (20 + k * 5) * s, y - (16 + k * 6) * s); g.stroke(); } }
}
const _hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixOn = (skin, r, gg, b, a) => { const k = _hx(skin); return `rgb(${Math.round(k[0] + (r - k[0]) * a)},${Math.round(k[1] + (gg - k[1]) * a)},${Math.round(k[2] + (b - k[2]) * a)})`; };
let FACE_SK = SKIN;
function drawFace(g, face, blink, mustache, o = {}) {
  const T = { ...DEF_T, ...(o.traits || {}) }; const SK = T.skin || SKIN; const rgbaS = (r, gg, b, a) => mixOn(SK, r, gg, b, a); FACE_SK = SK;
  const L = -T.gap, R = T.gap, EY = 4, talk = o.mouth != null && o.mouth >= 0, brow = o.brow || 0, MY = mustache ? 10 : 0, MW = T.mw;
  const closedEyes = () => { bezLine(g, [[L - 16, EY + 4], [L, EY + 10], [L + 16, EY + 4]], 7); bezLine(g, [[R - 16, EY + 4], [R, EY + 10], [R + 16, EY + 4]], 7); };
  if (blink && !["squint_laugh", "closed_happy", "wink_evil"].includes(face)) closedEyes();
  const B = (pts, w) => { const tl = T.browTilt; bezLine(g, pts.map(([x, y]) => [x, y - brow * 16 + (x < 0 ? -1 : 1) * tl * (x - (x < 0 ? L : R)) * 0.0 + tl * (Math.abs(x) - T.gap) * 0.25]), T.browW * w / 9, T.browC); };
  const happy = ["grin_teeth", "squint_laugh", "closed_happy", "wink_evil", "calm"].includes(face);
  const talkMouth = () => { const m = Math.max(0, Math.min(1, o.mouth)); openMouth(g, (happy ? 54 : 58) + MY, (happy ? 50 : 40) * MW * (0.85 + 0.15 * (1 - m)), 6 + 46 * m, happy ? 0.7 : 0.15); };
  const mouth = (f) => { if (talk) talkMouth(); else f(); };
  const open = (x) => { if (!blink) eyeShape(g, x, EY, T, x < 0 ? -1 : 1, "open"); };
  // under-eye / cheek shading per character (subtle), wrinkles, freckles, mole, nose
  if (T.blush) { g.fillStyle = rgbaS(232, 120, 120, T.blush); g.beginPath(); g.ellipse(L - 26, 42, 22, 11, 0, 0, 7); g.ellipse(R + 26, 42, 22, 11, 0, 0, 7); g.fill(); }
  if (T.freck) { g.fillStyle = rgbaS(150, 90, 60, 0.45); for (const [x, y] of [[-70, 34], [-62, 44], [-78, 46], [70, 34], [62, 44], [78, 46]]) { g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); } }
  if (T.wrinkle) { g.strokeStyle = rgbaS(90, 60, 60, 0.35); g.lineWidth = 3; g.lineCap = "round"; for (const s of [-1, 1]) for (const k of [0, 1]) { g.beginPath(); g.moveTo(s * (T.gap + 24), EY - 4 + k * 10); g.lineTo(s * (T.gap + 36), EY - 8 + k * 14); g.stroke(); }
    for (const k of [0, 1]) { g.beginPath(); g.moveTo(-34, -66 - k * 10); g.quadraticCurveTo(0, -72 - k * 10, 34, -66 - k * 10); g.stroke(); } g.beginPath(); g.moveTo(-58, 52); g.quadraticCurveTo(-64, 70, -54, 84); g.moveTo(58, 52); g.quadraticCurveTo(64, 70, 54, 84); g.stroke(); }
  if (T.nose) { g.strokeStyle = rgbaS(120, 70, 60, 0.5); g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.moveTo(-6, 30); g.quadraticCurveTo(0, 36, 7, 30); g.stroke(); }
  if (T.mole) { dot(g, T.mole[0], T.mole[1], 4, "#4A3030"); }
  if (face === "grin_teeth") { open(L); open(R); B([[L - 18, -36], [L + 16, -40]], 9); B([[R - 16, -40], [R + 18, -36]], 9); mouth(() => openMouth(g, 52 + MY, 60 * MW, 34, 1)); }
  if (face === "squint_laugh") { bezLine(g, [[L - 20, -10], [L + 10, 4], [L - 20, 18]], 10); bezLine(g, [[R + 20, -10], [R - 10, 4], [R + 20, 18]], 10); B([[L - 22, -40], [L + 14, -30]], 9); B([[R - 14, -30], [R + 22, -40]], 9); mouth(() => openMouth(g, 50 + MY, 70 * MW, 52, 1)); }
  if (face === "smug") {
    if (!blink) { eyeShape(g, L, EY, T, -1, "lid", 4); eyeShape(g, R, EY, T, 1, "lid", 4); }
    B([[L - 22, -30], [L, -50], [L + 20, -36]], 9); B([[R - 20, -22], [R + 22, -24]], 9);
    mouth(() => { closedLip(g, [[-44 * MW, 64 + MY], [10, 72 + MY], [56 * MW, 50 + MY]], 8); bezLine(g, [[54 * MW, 42 + MY], [62 * MW, 58 + MY]], 5, LIPLINE); });
  }
  if (face === "calm") { open(L); open(R); B([[L - 20, -34], [L + 18, -38]], 9); B([[R - 18, -38], [R + 20, -34]], 9); mouth(() => closedLip(g, [[-34 * MW, 62 + MY], [0, 72 + MY], [34 * MW, 62 + MY]], 7)); }
  if (face === "side_eye_flat") {
    if (!blink) { eyeShape(g, L, EY, T, -1, "lid", -7); eyeShape(g, R, EY, T, 1, "lid", -7); }
    B([[L - 20, -28], [L + 18, -28]], 9); B([[R - 18, -30], [R + 20, -26]], 9);
    mouth(() => closedLip(g, [[-32 * MW, 70 + MY], [-2, 68 + MY], [28 * MW, 66 + MY]], 8));
  }
  if (face === "worried" || face === "shocked") {
    if (!blink) for (const x of [L, R]) { eyeShape(g, x, EY, T, x < 0 ? -1 : 1, "wide"); if (face === "shocked") dot(g, x + 2, EY + 4, 4.5, "#fff"); }
    if (face === "worried") { B([[L - 24, -32], [L + 18, -46]], 9); B([[R - 18, -46], [R + 24, -32]], 9); mouth(() => closedLip(g, [[-34 * MW, 76 + MY], [-17, 66 + MY], [0, 74 + MY], [17, 66 + MY], [34 * MW, 76 + MY]], 7));
      if (!mustache) { g.fillStyle = "#9AD6F7"; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(108, -46); g.quadraticCurveTo(124, -14, 108, -6); g.quadraticCurveTo(92, -14, 108, -46); g.fill(); g.stroke(); } }
    else { B([[L - 22, -50], [L + 16, -58]], 9); B([[R - 16, -58], [R + 22, -50]], 9); mouth(() => openMouth(g, 60 + MY, 24 * MW, 46, 0)); }
  }
  if (face === "wink_evil") { bezLine(g, [[L - 18, EY + 2], [L, EY + 12], [L + 18, EY + 2]], 8); if (!blink) eyeShape(g, R, EY, T, 1, "lid", 3); B([[L - 22, -24], [L + 18, -30]], 9); B([[R - 22, -40], [R + 22, -26]], 9); mouth(() => openMouth(g, 54 + MY, 54 * MW, 28, 1, -0.12, 10)); }
  if (face === "closed_happy") { bezLine(g, [[L - 18, EY + 8], [L, EY - 8], [L + 18, EY + 8]], 8); bezLine(g, [[R - 18, EY + 8], [R, EY - 8], [R + 18, EY + 8]], 8); B([[L - 18, -34], [L + 16, -38]], 8); B([[R - 16, -38], [R + 18, -34]], 8);
    mouth(() => closedLip(g, [[-40 * MW, 60 + MY], [0, 90 + MY], [40 * MW, 60 + MY]], 8));
    g.fillStyle = rgbaS(230, 110, 110, 0.3); g.beginPath(); g.ellipse(L - 30, 40, 22, 12, 0, 0, 7); g.ellipse(R + 30, 40, 22, 12, 0, 0, 7); g.fill(); }
  if (face === "faint_blue") { closedEyes(); B([[L - 20, -30], [L + 18, -34]], 8); B([[R - 18, -34], [R + 20, -30]], 8); // poisoned: eyes shut, bluish-purple lips, a cold shadow round the mouth
    g.fillStyle = "rgba(96,112,190,0.22)"; g.beginPath(); g.ellipse(0, 70 + MY, 46 * MW, 24, 0, 0, 7); g.fill();
    g.fillStyle = "#6A6FB4"; g.strokeStyle = "#343A78"; g.lineWidth = 5; g.lineJoin = "round"; g.beginPath(); g.moveTo(-24 * MW, 66 + MY); g.quadraticCurveTo(0, 56 + MY, 24 * MW, 66 + MY); g.quadraticCurveTo(0, 82 + MY, -24 * MW, 66 + MY); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "#2A2C5A"; g.lineWidth = 3; g.beginPath(); g.moveTo(-17 * MW, 67 + MY); g.quadraticCurveTo(0, 70 + MY, 17 * MW, 67 + MY); g.stroke(); }
  if (face === "faint") { closedEyes(); B([[L - 20, -30], [L + 18, -34]], 8); B([[R - 18, -34], [R + 20, -30]], 8); openMouth(g, 64 + MY, 22 * MW, 14, 0); } // unconscious: eyes shut, slack brows, lips slightly parted
  if (mustache) { g.fillStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(s * 28, 14, s * 64, 20, s * 80, 36); g.bezierCurveTo(s * 92, 20, s * 104, 22, s * 106, 30); g.bezierCurveTo(s * 96, 50, s * 50, 50, 0, 44); g.closePath(); g.fill(); } }
}
// varied, seeded face traits for NPCs (skin tone, eyes, brows, lashes, nose, blush, freckles, moles)
const SKINS = ["#FDF3EC", "#F7E6D8", "#F2DCC8", "#EBCFB6", "#F9ECE2", "#E6C6A8"];
function faceTraits(seed, fem = false) { srand(900 + seed * 31);
  const eye = ["oval", "almond", "round", "small"][Math.floor(rr(0, 3.999))];
  return { eye, es: rr(0.88, 1.12), gap: rr(39, 49), browW: fem ? rr(5, 7) : rr(8, 12), browTilt: rr(-6, 6), lash: fem, nose: rr(0, 1) > 0.45, blush: fem ? rr(0.18, 0.35) : rr(0, 1) > 0.7 ? 0.18 : 0,
    freck: rr(0, 1) > 0.78, mole: rr(0, 1) > 0.8 ? [rr(-70, 70), rr(30, 60)] : null, mw: rr(0.85, 1.12), skin: SKINS[Math.floor(rr(0, SKINS.length - 0.001))] };
}

// ---------- outfits ----------
const OUTFIT = {
  hero: { torso: "#2E9A93", shade: "rgba(20,40,50,0.18)", hat3d: { type: "hardhat", col: "#F08A24", brim: "#E57A1A" }, pants: "#2F2733", details(g, s, back) {
      g.fillStyle = "#6B4A2E"; g.fillRect(270, 596, 260, 34); if (!back) { g.fillStyle = "#E9B83A"; g.fillRect(388, 598, 26, 30); g.fillStyle = "#6B4A2E"; g.fillRect(394, 604, 14, 18);
      g.fillStyle = "#F4EFE6"; g.beginPath(); g.moveTo(352, 432 + s); g.lineTo(400, 492); g.lineTo(448, 432 + s); g.closePath(); g.fill();
      g.strokeStyle = "rgba(255,255,255,0.55)"; g.setLineDash([10, 8]); g.lineWidth = 3; g.strokeRect(318, 500, 56, 52); g.setLineDash([]);
      g.fillStyle = "#F2C230"; g.fillRect(330, 476, 12, 40); g.fillStyle = "#E56A5A"; g.fillRect(330, 470, 12, 8); } else { g.strokeStyle = "rgba(255,255,255,0.5)"; g.setLineDash([10, 8]); g.lineWidth = 3; g.beginPath(); g.moveTo(400, 440); g.lineTo(400, 596); g.stroke(); g.setLineDash([]); } },
    hat(g, back) { g.fillStyle = "#F08A24"; g.strokeStyle = INK; g.lineWidth = 7;
      const dome = new Path2D(); dome.moveTo(-132, -34); dome.bezierCurveTo(-130, -170, 130, -170, 132, -34); dome.closePath(); g.fill(dome);
      g.save(); g.clip(dome); g.fillStyle = "rgba(255,230,160,0.5)"; g.fillRect(-16, -150, 32, 120); g.fillStyle = "rgba(120,50,10,0.18)"; g.beginPath(); g.ellipse(70, -40, 90, 60, 0, 0, 7); g.fill(); g.restore();
      g.strokeStyle = INK; g.lineWidth = 7; g.stroke(dome); g.beginPath(); g.roundRect(-160, -46, 320, 26, 13); g.fillStyle = "#E57A1A"; g.fill(); g.stroke();
      g.setLineDash([9, 7]); g.strokeStyle = "rgba(255,255,255,0.6)"; g.lineWidth = 3; g.beginPath(); g.moveTo(-110, -60); g.bezierCurveTo(-100, -140, 100, -140, 110, -60); g.stroke(); g.setLineDash([]); } },
  rival: { torso: "#6A2348", shade: "rgba(30,10,30,0.22)", coat: true, mustache: true, hat3d: { type: "bowler", col: "#26402F", band: "#6A2348" }, details(g, s) {
      g.fillStyle = "#F4EFE6"; g.beginPath(); g.moveTo(362, 432 + s); g.lineTo(400, 520); g.lineTo(438, 432 + s); g.closePath(); g.fill();
      g.fillStyle = "#C8902A"; g.beginPath(); g.moveTo(388, 446 + s); g.lineTo(412, 446 + s); g.lineTo(400, 470 + s); g.closePath(); g.fill();
      for (const y of [540, 590, 640]) dot(g, 420, y, 10, "#E9B83A");
      g.strokeStyle = "#E9B83A"; g.lineWidth = 4; g.beginPath(); g.moveTo(330, 560); g.quadraticCurveTo(360, 600, 400, 575); g.stroke();
      g.fillStyle = "#F4EFE6"; g.beginPath(); g.moveTo(468, 500); g.lineTo(492, 494); g.lineTo(486, 520); g.closePath(); g.fill(); },
    hat(g) { g.fillStyle = "#26402F"; g.strokeStyle = INK; g.lineWidth = 7;
      const dome = new Path2D(); dome.moveTo(-104, -56); dome.bezierCurveTo(-104, -200, 104, -200, 104, -56); dome.closePath(); g.fill(dome); g.stroke(dome);
      g.fillStyle = "#6A2348"; g.fillRect(-104, -86, 208, 26); g.strokeRect(-104, -86, 208, 26);
      g.beginPath(); g.ellipse(0, -52, 168, 24, 0, 0, 7); g.fillStyle = "#26402F"; g.fill(); g.stroke();
      g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.ellipse(-40, -150, 22, 34, -0.4, 0, 7); g.fill(); } },
};
// ---- "Hadiah Kotak Kayu" cast: long Chinese robes (robe:true = ankle length), wrap collars, sashes ----
const wrapCollar = (g, col = "#F4EFE6", edge = "#2F2733") => { g.fillStyle = col; g.beginPath(); g.moveTo(330, 430); g.lineTo(470, 600); g.lineTo(500, 590); g.lineTo(372, 430); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(470, 430); g.lineTo(400, 520); g.lineTo(380, 505); g.lineTo(428, 430); g.closePath(); g.fill(); g.strokeStyle = edge; g.lineWidth = 3; g.globalAlpha = 0.25; g.beginPath(); g.moveTo(330, 430); g.lineTo(470, 600); g.stroke(); g.globalAlpha = 1; };
const sash = (g, col, y = 640, h = 46, knot = "#2F2733") => { g.fillStyle = col; g.fillRect(0, y, 800, h); g.fillStyle = knot; g.globalAlpha = 0.35; g.fillRect(0, y + h - 6, 800, 6); g.globalAlpha = 1; };
const noHat = () => {};
Object.assign(OUTFIT, {
  chenyu: { traits: { eye: "almond", es: 1.0, gap: 44, browW: 9, nose: true, skin: "#F6E3D3" }, torso: "#5D7E9E", shade: "rgba(20,30,50,0.2)", robe: true, hat: noHat, hat3d: { type: "topknot", col: "#2F2733", band: "#8A9AAA" },
    details(g, s, back) { if (!back) wrapCollar(g, "#DCE4EA"); sash(g, "#3E4E62");
      g.fillStyle = "rgba(255,255,255,0.13)"; g.fillRect(300, 760, 70, 60); g.fillRect(450, 860, 60, 50); g.strokeStyle = "rgba(255,255,255,0.35)"; g.setLineDash([8, 7]); g.lineWidth = 3; g.strokeRect(300, 760, 70, 60); g.strokeRect(450, 860, 60, 50); g.setLineDash([]); } },
  linxue: { traits: { eye: "round", es: 0.95, gap: 42, browW: 5.5, lash: true, blush: 0.3, mw: 0.85, skin: "#FCEFE8" }, torso: "#F4EEF2", shade: "rgba(90,40,70,0.16)", robe: true, hat: noHat, hat3d: { type: "hairbun", col: "#2F2733", pin: "#F28AB0" },
    details(g, s, back) { if (!back) wrapCollar(g, "#F28AB0", "#B0406A"); sash(g, "#E8709A", 620, 54); g.fillStyle = "#F28AB0";
      for (let k = 0; k < 7; k++) { const x = 300 + (k * 67) % 220, y = 720 + Math.floor(k / 2) * 60; for (let q = 0; q < 5; q++) { g.beginPath(); g.arc(x + Math.cos(q * 1.26) * 12, y + Math.sin(q * 1.26) * 12, 8, 0, 7); g.fill(); } } } },
  nenek: { traits: { eye: "small", es: 1.0, gap: 42, browW: 7, browC: "#9A948C", wrinkle: true, blush: 0.15, nose: true, skin: "#F3DECD" }, torso: "#A8232A", shade: "rgba(60,10,10,0.25)", robe: true, hat: noHat, hat3d: { type: "granny", col: "#DAD5CE", pin: "#E7B84A" },
    details(g, s, back) { g.fillStyle = "#E7B84A"; g.fillRect(0, 430, 800, 22); if (!back) wrapCollar(g, "#E7B84A", "#8A6A1A"); sash(g, "#6A1418", 650, 40);
      g.strokeStyle = "#E7B84A"; g.lineWidth = 6; for (const [x, y] of [[330, 760], [470, 780], [400, 880]]) { g.beginPath(); g.arc(x, y, 34, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 14, 0, 7); g.stroke(); } } },
  linhao: { traits: { eye: "almond", es: 0.9, gap: 46, browW: 12, browTilt: 5, mole: [62, 58], nose: true, skin: "#F1D9C2" }, torso: "#6B2A8E", shade: "rgba(30,10,40,0.25)", robe: true, hat: noHat, hat3d: { type: "crown", col: "#2F2733", crown: "#E7B84A" },
    details(g, s, back) { if (!back) wrapCollar(g, "#E7B84A", "#8A6A1A"); sash(g, "#E7B84A", 630, 44, "#8A6A1A"); g.fillStyle = "#3A1A4E"; g.fillRect(380, 630, 40, 44);
      g.strokeStyle = "rgba(231,184,74,0.55)"; g.lineWidth = 4; for (let y = 720; y < 1000; y += 70) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 800; x += 40) g.lineTo(x, y + (x / 40 % 2 ? 14 : 0)); g.stroke(); } } },
  general: { traits: { eye: "small", es: 1.15, gap: 46, browW: 14, browTilt: 4, nose: true, mw: 1.05, skin: "#E6C8AA" }, torso: "#9AA2AC", shade: "rgba(20,24,30,0.25)", coat: true, mustache: true, hat: noHat, hat3d: { type: "helmet", col: "#B4BBC4", plume: "#C8302A", trim: "#E2B84A" },
    details(g, s, back) { for (let y = 440; y < 800; y += 28) for (let x = (y / 28) % 2 ? 0 : 20; x < 800; x += 40) { g.fillStyle = "rgba(40,46,56,0.22)"; g.beginPath(); g.arc(x, y + 20, 18, 0, Math.PI); g.fill(); }
      g.fillStyle = "#C8302A"; g.fillRect(0, 640, 800, 40); if (!back) { g.fillStyle = "#E2B84A"; g.beginPath(); g.arc(400, 540, 46, 0, 7); g.fill(); g.fillStyle = "#B08A2A"; g.beginPath(); g.arc(400, 540, 26, 0, 7); g.fill(); }
      else { g.fillStyle = "#B8282A"; g.fillRect(250, 440, 300, 400); } } },
  soldier: { torso: "#8E2E26", shade: "rgba(30,10,10,0.25)", coat: true, hat: noHat, hat3d: { type: "helmet", col: "#8A929C", plume: "#C8302A", small: true },
    details(g, s, back) { g.fillStyle = "#7A828C"; g.fillRect(300, 470, 200, 160); g.strokeStyle = "rgba(20,20,30,0.35)"; g.lineWidth = 4; for (let y = 490; y < 630; y += 26) { g.beginPath(); g.moveTo(300, y); g.lineTo(500, y); g.stroke(); }
      g.fillStyle = "#2F2733"; g.fillRect(0, 640, 800, 34); } },
});
const GUEST_COLS = ["#3C8F7E", "#C86A2A", "#4A6AB8", "#B8862E", "#8A4A9A", "#2E7A9A", "#B84A5A", "#6A8A3A"];
function guestOutfit(i) { const col = GUEST_COLS[i % GUEST_COLS.length], fem = i % 2 === 1;
  return { traits: faceTraits(i + 3, fem), torso: col, shade: "rgba(20,20,30,0.2)", robe: true, hat: noHat, hat3d: fem ? { type: "hairbun", col: "#2F2733", pin: ["#E2B84A", "#F28AB0", "#7AC8E8"][i % 3] } : { type: "topknot", col: "#2F2733", band: ["#E2B84A", "#3E4E62", "#C8302A"][i % 3] },
    details(g, s, back) { if (!back) wrapCollar(g, fem ? "#F4EFE6" : "#E8DCC0"); sash(g, ["#E2B84A", "#2F2733", "#F4EFE6"][i % 3], 630, 44); } };
}
const CROWD_COLS = ["#E54B3C", "#F2B632", "#3C8FD6", "#46A85A", "#9A5BC8", "#F07A2A", "#E77AA8", "#4FB6C8"];
function crowdOutfit(i) {
  srand(100 + i * 13); const col = CROWD_COLS[i % CROWD_COLS.length], hatK = i % 4, dress = i % 3 === 1;
  return { torso: col, shade: "rgba(30,20,40,0.18)", dress, hat3d: [{ type: "cap", col: "#3C5A9A" }, { type: "straw", col: "#F2D27A", band: "#E54B3C" }, { type: "hair", col: "#2F2733" }, { type: "bow", col: "#E77AA8" }][hatK], details(g) { if (i % 2) { g.fillStyle = "rgba(255,255,255,0.75)"; for (let y = 470; y < 690; y += 36) g.fillRect(270, y, 260, 14); } else { g.fillStyle = "rgba(255,255,255,0.8)"; for (let k = 0; k < 9; k++) dot(g, 320 + (k % 3) * 80, 500 + Math.floor(k / 3) * 60, 12, "rgba(255,255,255,0.8)"); } },
    hat(g) { g.strokeStyle = INK; g.lineWidth = 7;
      if (hatK === 0) { g.fillStyle = "#3C5A9A"; g.beginPath(); g.moveTo(-128, -50); g.bezierCurveTo(-120, -170, 120, -170, 128, -50); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(120, -48, 80, 18, 0, 0, 7); g.fill(); g.stroke(); }
      if (hatK === 1) { g.fillStyle = "#F2D27A"; g.beginPath(); g.ellipse(0, -70, 210, 34, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, -100, 110, 60, 0, Math.PI, 0); g.fill(); g.stroke(); g.fillStyle = "#E54B3C"; g.fillRect(-110, -104, 220, 18); }
      if (hatK === 2) { g.fillStyle = "#2F2733"; g.beginPath(); g.moveTo(-120, -40); g.bezierCurveTo(-140, -200, 140, -200, 120, -40); g.bezierCurveTo(60, -110, -60, -110, -120, -40); g.fill(); }
      if (hatK === 3) { g.fillStyle = "#E77AA8"; g.beginPath(); g.ellipse(-46, -118, 44, 28, -0.5, 0, 7); g.ellipse(46, -118, 44, 28, 0.5, 0, 7); g.fill(); g.stroke(); dot(g, 0, -116, 16, "#E77AA8"); } } };
}

// ---------- poses: arms [shoulder ctrl hand] in canvas px ----------
function arms(kind, pose, sh, t) {
  const [L, R] = sh; const w = Math.sin(t * 14) * 30;
  switch (pose) {
    case "up": return { a: [[L, [430, 520], [600, 380]], [R, [560, 440], [586, 352]]], prop: "hammerUp" };
    case "down": return { a: [[L, [430, 690], [612, 796]], [R, [560, 640], [596, 760]]], prop: "hammerDown" };
    case "shrug": return { a: [[L, [214, 520], [224, 420]], [R, [540, 540], [522, 612]]], prop: "hammerIdle" };
    case "idle": return { a: [[L, [246, 560], [300, 612]], [R, [540, 540], [522, 612]]], prop: kind === "hero" ? "hammerIdle" : null };
    case "rest": return { a: [[L, [270, 570], [300, 650]], [R, [530, 570], [500, 650]]] };
    case "wallet": return { a: [[L, [300, 560], [345, 545]], [R, [500, 560], [455, 545]]], prop: "wallet" };
    case "worried": return { a: [[L, [300, 560], [380, 520]], [R, [500, 560], [420, 520]]] };
    case "wave": return { a: [[L, [240, 400], [210 + w * 0.3, 250]], [R, [560, 400], [590 + w, 240]]] };
    case "cheer": return { a: [[L, [250, 380], [250, 240]], [R, [550, 380], [550, 240]]] };
    case "sit": return { a: [[L, [270, 600], [330, 690]], [R, [530, 600], [470, 690]]] };
    case "pour": return { a: [[L, [250, 560], [300, 640]], [R, [580, 360], [640, 236]]] };
    case "hip": return { a: [[L, [220, 560], [300, 600]], [R, [560, 560], [520, 680]]] };
    case "laugh": return { a: [[L, [290, 600], [350, 610]], [R, [510, 600], [450, 610]]] };
    case "weld": return { a: [[L, [250, 560], [290, 650]], [R, [560, 600], [600, 760]]], prop: "torch" };
    case "point": return { a: [[L, [262, 570], [292, 652]], [R, [600, 440], [720, 400]]] };
    case "carry": return { a: [[L, [300, 590], [356, 616]], [R, [500, 590], [444, 616]]] };
    case "salute": return { a: [[L, [304, 540], [384, 512]], [R, [496, 540], [416, 512]]] };
    case "sweep": return { a: [[L, [330, 590], [470, 640]], [R, [520, 600], [540, 730]]], prop: "broom" };
    case "cup": return { a: [[L, [262, 570], [292, 652]], [R, [560, 560], [540, 520]]] };
    case "proud": return { a: [[L, [262, 560], [330, 640]], [R, [538, 560], [470, 640]]] };
    case "flail": return { a: [[L, [220, 380], [190 + w * 0.5, 200]], [R, [580, 380], [610 - w * 0.5, 190]]] };
    default: return { a: [[L, [246, 560], [300, 612]], [R, [554, 560], [500, 612]]] };
  }
}

// st: {pose, face, blink, tilt, breathe, back, t, moth}
function drawPerson(g, kind, P, st) {
  const W = HERO_CV.w, Hh = HERO_CV.h; g.clearRect(0, 0, W, Hh);
  const pose = st.pose, br = st.breathe || 0, back = !!st.back, t = st.t || 0;
  // pose tweening: blend body + arms + props from the previous pose (st.prevPose) with weight st.k (0..1)
  const k = st.prevPose && st.prevPose !== pose ? Math.max(0, Math.min(1, st.k ?? 1)) : 1, pp = st.prevPose || pose;
  const body = (q) => ({ lean: q === "down" ? 16 : q === "up" ? -6 : q === "laugh" ? 6 * Math.sin(t * 9) : 0, drop: q === "down" ? 14 : 0, shrug: q === "shrug" ? -10 : 0, kb: q === "down" ? 26 : 0 });
  const B0 = body(pp), B1 = body(pose), mixN = (a, b) => a + (b - a) * k;
  const lean = mixN(B0.lean, B1.lean), drop = mixN(B0.drop, B1.drop), shrugUp = mixN(B0.shrug, B1.shrug);
  g.save(); if (P.scale) { g.translate(400, 1075); g.scale(P.scale, P.scale); g.translate(-400, -1075); }
  const kb = mixN(B0.kb, B1.kb);
  bezLine(g, [[372, 660], [358 - kb, 860], [352, 1060]], 15); bezLine(g, [[428, 660], [446 + kb, 860], [452, 1060]], 15);
  g.fillStyle = INK; g.beginPath(); g.ellipse(338, 1064, 30, 13, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(466, 1064, 30, 13, 0, 0, 7); g.fill();
  g.save(); g.translate(400 + lean * 0.5, 680 + drop * 0.5); g.scale(1, 1 + br); g.translate(-400, -680);
  const s = shrugUp; const tp = new Path2D(); const bot = P.coat ? 780 : P.dress ? 800 : 684, wb = P.coat ? 132 : P.dress ? 150 : 112;
  tp.moveTo(400, 428 + s); tp.bezierCurveTo(470, 426 + s, 512, 458 + s, 512, 540);
  if (P.coat || P.dress) { tp.lineTo(400 + wb, bot); tp.lineTo(400 - wb, bot); tp.lineTo(288, 540); } else { tp.bezierCurveTo(514, 630, 480, 684, 400, 684); tp.bezierCurveTo(320, 684, 286, 630, 288, 540); }
  tp.bezierCurveTo(288, 458 + s, 330, 426 + s, 400, 428 + s); tp.closePath();
  g.fillStyle = P.torso; g.fill(tp); g.save(); g.clip(tp);
  g.fillStyle = P.shade; g.beginPath(); g.ellipse(470, 640, 120, 170, -0.4, 0, 7); g.fill();
  if (P.coat) { g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 4; g.beginPath(); g.moveTo(400, 520); g.lineTo(400, bot); g.stroke(); }
  P.details(g, s, back); g.restore(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(tp); g.restore();
  // arms + props
  const sh = [[312 + lean * 0.5, 474 + s + drop * 0.5], [488 + lean * 0.5, 474 + s + drop * 0.5]];
  const A1 = arms(kind, pose, sh, t), A0 = arms(kind, pp, sh, t); let tip = null;
  const lp = (a, b) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const A = { prop: A1.prop, a: A1.a.map((arm, i) => arm.map((pt, j) => lp(A0.a[i][j], pt))) };
  const PR = { hammerIdle: [[522, 612], [552, 1006]], hammerUp: [[586, 352], [470, 88]], hammerDown: [[604, 784], [700, 1012]] };
  if (PR[A1.prop] && PR[A0.prop] && k < 1) { // swing the hammer through the arc (angle + grip interpolation)
    const [g0, e0] = PR[A0.prop], [g1, e1] = PR[A1.prop]; const a0 = Math.atan2(e0[1] - g0[1], e0[0] - g0[0]), a1 = Math.atan2(e1[1] - g1[1], e1[0] - g1[0]);
    let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; const ang = a0 + da * k, L = Math.hypot(e0[0] - g0[0], e0[1] - g0[1]) * (1 - k) + Math.hypot(e1[0] - g1[0], e1[1] - g1[1]) * k;
    const gr = lp(g0, g1); tip = hammer(g, gr, [gr[0] + Math.cos(ang) * L, gr[1] + Math.sin(ang) * L]);
  } else { const pr = k < 0.5 && A0.prop ? A0.prop : A1.prop; if (PR[pr]) tip = hammer(g, ...PR[pr]); if (pr === "torch") tip = torch(g, [600, 760], [690, 930]); A.prop = pr; }
  for (const a of A.a) bezLine(g, a, 14);
  for (const a of A.a) dot(g, a[2][0], a[2][1], 15);
  if (A.prop === "wallet") { // open, empty wallet towards the viewer (+ a moth escaping)
    g.fillStyle = "#7A4A2A"; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(300, 500, 200, 120, 12); g.fill(); g.stroke();
    g.fillStyle = "#5A3420"; g.beginPath(); g.roundRect(318, 516, 164, 88, 8); g.fill(); g.strokeStyle = "rgba(255,255,255,0.4)"; g.setLineDash([8, 6]); g.lineWidth = 3; g.strokeRect(326, 524, 148, 72); g.setLineDash([]);
    for (const a of A.a) dot(g, a[2][0], a[2][1], 15);
    const m = st.moth ?? -1; if (m >= 0 && m <= 1) { const mx = 420 + m * 160 + Math.sin(m * 20) * 20, my = 520 - m * 380; const f = Math.sin(t * 60) * 0.6;
      g.fillStyle = "#CDBFA8"; g.strokeStyle = INK; g.lineWidth = 4; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(mx + sd * 22, my, 24, 14 * (0.6 + Math.abs(f)), sd * 0.4, 0, 7); g.fill(); g.stroke(); } dot(g, mx, my, 8); }
  }
  // head
  g.save(); g.translate(400 + lean, 440 + drop + s * 0.6); g.rotate((st.tilt || 0) * Math.PI / 180); g.translate(0, -140); g.scale(1.12, 1.12);
  g.fillStyle = SKIN; g.beginPath(); g.ellipse(0, 0, 138, 128, 0, 0, 7); g.fill();
  g.save(); g.clip(); g.fillStyle = "rgba(120,100,110,0.10)"; g.beginPath(); g.ellipse(60, 70, 120, 90, -0.5, 0, 7); g.fill(); g.restore();
  g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(0, 0, 138, 128, 0, 0, 7); g.stroke();
  if (!back) drawFace(g, st.face, st.blink, P.mustache, { mouth: st.mouth, brow: st.brow }); else { bezLine(g, [[-30, 110], [0, 122], [30, 110]], 5, "rgba(47,39,51,0.35)"); }
  P.hat(g, back);
  g.restore(); g.restore();
  return tip;
}
const drawHero = (g, st) => drawPerson(g, "hero", OUTFIT.hero, st);
const drawRival = (g, st) => drawPerson(g, "rival", OUTFIT.rival, st);
function drawCrowd(g, i, st) { const P = crowdOutfit(i); P.scale = i % 5 === 3 ? 0.62 : 0.9 + (i % 3) * 0.05; return drawPerson(g, "crowd", P, st); }

export { faceTraits, guestOutfit, drawHero, drawRival, drawCrowd, HERO_CV, INK, SKIN, OUTFIT, crowdOutfit, arms, drawFace, bezLine, dot };
