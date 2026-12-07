import { srand, rnd, rr, hash2, vnoise, fbm, V, hex, lin, hexL, Geo, SOLIDS, solidMode, addSolid } from '../lib/geo.js';
let texFromCanvas = c => c;
export function setTexMaker(f){ texFromCanvas = f; }
// ===== Painted textures + procedural 3D railway world (no outlines) =====

function tn(x, y, P) { // tileable value noise, period P
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const m = v => ((v % P) + P) % P;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(m(xi), m(yi)), b = hash2(m(xi + 1), m(yi)), c = hash2(m(xi), m(yi + 1)), d = hash2(m(xi + 1), m(yi + 1));
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function tfbm(x, y, P, o = 4) { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * tn(x, y, P); x *= 2; y *= 2; P *= 2; a *= 0.5; } return s; }
let SS = 2; export function setTexScale(k) { SS = k; }
function paint(S0, fn) {
  const k0 = S0 >= 256 ? SS : 1, S = S0 * k0;
  const cv = document.createElement("canvas"); cv.width = cv.height = S; const g = cv.getContext("2d"); const im = g.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const c = fn(x / k0, y / k0); const k = (y * S + x) * 4; im.data[k] = c[0] * 255; im.data[k + 1] = c[1] * 255; im.data[k + 2] = c[2] * 255; im.data[k + 3] = 255; }
  g.putImageData(im, 0, 0); return cv;
}
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const cl = x => Math.max(0, Math.min(1, x));
function signCanvas(w, h, bg, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  srand(w + h); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(90,60,40,${rr(0.02, 0.07)})`; g.fillRect(rr(0, w), rr(0, h), rr(20, 120), rr(2, 6)); } draw(g); return c; }
function brushText(g, txt, x, y, font, col) { g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(txt, x, y); g.globalAlpha = 0.25; g.fillText(txt, x + 2, y + 3); g.globalAlpha = 1; }
function makeTextures() {
  const S = 512, T = {};
  T.grass = texFromCanvas(paint(S, (x, y) => {
    const c1 = tfbm(x / 64, y / 64, 8), f = tn(x / 5, y / 5, 103), st = tn(x / 3, y / 18, 171);
    let c = mix3(hex("#3F7A2E"), hex("#78AE48"), cl(c1 * 1.5 - 0.2)); c = mix3(c, hex("#2F5E24"), cl((0.35 - st) * 2) * 0.5);
    return c.map(v => cl(v * (0.86 + 0.28 * f)));
  }));
  T.dirt = texFromCanvas(paint(S, (x, y) => {
    const n = tfbm(x / 48, y / 48, 11), f = tn(x / 4, y / 4, 128); let c = mix3(hex("#9A5E36"), hex("#C8874F"), cl(n * 1.6 - 0.3));
    if (f > 0.82) c = mix3(c, hex("#E2B080"), 0.5); return c.map(v => cl(v * (0.9 + 0.15 * tn(x / 9, y / 9, 57))));
  }));
  T.wood = texFromCanvas(paint(S, (x, y) => {
    const pl = Math.floor(y / 128), py = y % 128; const tint = 0.85 + hash2(pl, 3) * 0.25;
    const grain = tn(x / 70 + pl * 3.1, y / 2.5, 8 * 1) * 0.6 + tn(x / 25, y / 1.2, 21) * 0.4;
    let c = mix3(hex("#A97D4F"), hex("#E0C08C"), cl(grain * 1.3 - 0.15)).map(v => v * tint);
    if (py < 4 || py > 124) c = hex("#4A3020"); else if (py < 8) c = c.map(v => v * 0.8);
    const knot = tn(x / 30 + pl * 7, py / 30, 18); if (knot > 0.8) c = c.map(v => v * 0.78);
    return c;
  }));
  T.sleeper = texFromCanvas(paint(S, (x, y) => { const g = tn(x / 90, y / 2, 6) * 0.6 + tn(x / 20, y / 1.5, 26) * 0.4; let c = mix3(hex("#4B3426"), hex("#7A5A40"), cl(g * 1.4 - 0.2)); if (tn(x / 12, y / 12, 43) > 0.83) c = c.map(v => v * 0.7); return c; }));
  T.steel = texFromCanvas(paint(S, (x, y) => {
    const b = tn(x / 40, y / 1.5, 13), r = tfbm(x / 40, y / 40, 13);
    let c = mix3(hex("#3A363A"), hex("#5A5458"), b); if (r > 0.6) c = mix3(c, hex("#7A4A30"), cl((r - 0.6) * 4) * 0.7); return c;
  }));
  // ballast: individual rounded stones (tileable jittered Voronoi), lit from the upper left, dark gaps
  const GP = 54, gcs = S / GP, gcols = ["#8E8A86", "#B5AFA5", "#76706A", "#9C8270", "#A8A39C", "#6A6662"].map(hex);
  T.gravel = texFromCanvas(paint(S, (x, y) => { const wx = (tn(x / 9, y / 9, 57) - 0.5) * 0.9, wy = (tn(x / 9 + 11, y / 9, 57) - 0.5) * 0.9; const gx = x / gcs + wx, gy = y / gcs + wy, ix = Math.floor(gx), iy = Math.floor(gy); let f1 = 9, f2 = 9, id = 0, ddx = 0, ddy = 0;
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) { const cx = ix + ox, cy = iy + oy, mx = ((cx % GP) + GP) % GP, my = ((cy % GP) + GP) % GP;
      const fx = cx + 0.12 + 0.76 * hash2(mx, my), fy = cy + 0.12 + 0.76 * hash2(my + 31, mx + 17); const dx = gx - fx, dy = (gy - fy) * 1.15, d = Math.hypot(dx, dy);
      if (d < f1) { f2 = f1; f1 = d; id = hash2(mx * 7 + 1, my * 3 + 5); ddx = dx; ddy = dy; } else if (d < f2) f2 = d; }
    const edge = f2 - f1, inside = cl((edge - 0.02) / 0.1); const base = mix3(gcols[Math.floor(id * 6) % 6], gcols[Math.floor(id * 37) % 6], 0.35);
    const shade = cl(0.86 - 1.05 * (ddx * 0.55 + ddy * 0.7) - 0.25 * f1 * f1) * (0.9 + 0.2 * tn(x / 1.6, y / 1.6, 320));
    const c = base.map(v => v * (0.95 + 0.35 * id) * (0.45 + 0.6 * shade * (0.55 + 0.45 * inside)) + 0.015); return c.map(v => cl(v * (0.92 + 0.12 * tn(x / 40, y / 40, 13)))); }));
  T.plaster = texFromCanvas(paint(S, (x, y) => { const n = tfbm(x / 40, y / 40, 13), f = tn(x / 3, y / 3, 171); const v = 0.84 + 0.12 * n + 0.06 * f; return [v, v, v]; }));
  T.roof = texFromCanvas(paint(S, (x, y) => { const row = Math.floor(y / 32), off = row % 2 ? 24 : 0, col = Math.floor((x + off) / 48); const py = y % 32;
    let v = 0.78 + 0.22 * hash2(col, row); if (py > 26) v *= 0.6; if (((x + off) % 48) < 3) v *= 0.7; v *= 0.9 + 0.15 * tn(x / 6, y / 6, 85); return [v, v, v]; }));
  T.brick = texFromCanvas(paint(S, (x, y) => { const row = Math.floor(y / 24), off = row % 2 ? 32 : 0; const py = y % 24, px = (x + off) % 64;
    if (py < 3 || px < 3) return hex("#D8CFC0"); const k = hash2(Math.floor((x + off) / 64), row); return mix3(hex("#A34A33"), hex("#C8694A"), k).map(v => v * (0.9 + 0.15 * tn(x / 5, y / 5, 103))); }));
  T.paint = texFromCanvas(paint(S, (x, y) => { const n = tfbm(x / 50, y / 50, 10), s = tn(x / 4, y / 22, 128); const v = 0.86 + 0.1 * n + 0.06 * s; return [v, v, v]; }));
  T.bark = texFromCanvas(paint(S, (x, y) => { const s = tn(x / 9, y / 70, 57), n = tn(x / 3, y / 3, 171); const c = mix3(hex("#4E3524"), hex("#7A5A3E"), s); return c.map(v => v * (0.85 + 0.2 * n)); }));
  T.hay = texFromCanvas(paint(S, (x, y) => { const s = tn(x / 2, y / 30, 256), n = tn(x / 30, y / 30, 17); return mix3(hex("#C99A3A"), hex("#F2D27A"), cl(s * 1.3 - 0.1 + n * 0.2)); }));
  T.white = texFromCanvas(paint(4, () => [1, 1, 1]));
  // ---- diegetic signs (painted inside the world) ----
  T.banner = texFromCanvas(signCanvas(2016, 256, "#B8302E", g => { g.strokeStyle = "#F2C230"; g.lineWidth = 12; g.strokeRect(16, 16, 1984, 224);
    brushText(g, "PERESMIAN", 1008, 112, "900 150px Montserrat", "#FFF4DE"); brushText(g, "JALUR KERETA KOTA", 1008, 205, "800 46px Montserrat", "#F2C230"); }));
  T.station = texFromCanvas(signCanvas(1366, 192, "#2C4A7A", g => { g.strokeStyle = "#F3EBDD"; g.lineWidth = 10; g.strokeRect(12, 12, 1342, 168); brushText(g, "STASIUN KOTA", 683, 100, "900 112px Montserrat", "#F3EBDD"); }));
  T.rivalSign = texFromCanvas(signCanvas(1024, 384, "#F3EBDD", g => { g.strokeStyle = "#6A2348"; g.lineWidth = 16; g.strokeRect(16, 16, 992, 352);
    brushText(g, "REL SEMPURNA", 512, 140, "900 120px Montserrat", "#6A2348"); brushText(g, "TANPA CELAH!", 512, 280, "900 96px Montserrat", "#C8902A"); }));
  T.heroSign = texFromCanvas(signCanvas(1024, 384, "#E9DCC0", g => { g.strokeStyle = "#2E9A93"; g.lineWidth = 16; g.strokeRect(16, 16, 992, 352);
    brushText(g, "JALUR TONO", 512, 150, "900 132px Montserrat", "#2E7F7A"); brushText(g, "(masih dikerjakan)", 512, 285, "800 64px Montserrat", "#8A5A3A"); }));
  T.thermo = texFromCanvas(signCanvas(256, 768, "#F3EBDD", g => { g.strokeStyle = "#2F2733"; g.lineWidth = 10; g.strokeRect(8, 8, 240, 752);
    g.fillStyle = "#fff"; g.beginPath(); g.roundRect(98, 70, 60, 560, 30); g.fill(); g.lineWidth = 8; g.stroke(); g.beginPath(); g.arc(128, 660, 58, 0, 7); g.fillStyle = "#D23A2A"; g.fill(); g.stroke();
    g.fillStyle = "#2F2733"; g.font = "800 34px Montserrat"; g.textAlign = "right"; g.textBaseline = "middle";
    for (let k = 0; k <= 5; k++) { const y = 610 - k * 100; g.fillRect(160, y - 3, 30, 6); g.textAlign = "left"; g.fillText(String(k * 10), 194, y); }
    g.textAlign = "center"; g.font = "900 40px Montserrat"; g.fillText("°C", 128, 38); }));
  T.stripe = texFromCanvas(paint(128, (x, y) => (Math.floor(x / 32) % 2 ? hex("#F3EEE6") : hex("#C8342F"))));
  return T;
}

// ---------- railway layout ----------
const RAIL = { gauge: 1.435, top: 0.52, X0: -96, X1: 96, seg: 6, heroZ: 0, rivalZ: -6, kinkX: 34, kinkW: 5.5 };
// lateral sun-kink shape of the rival line (shared by the vertex shader and the rival train)
function kinkShape(x) { const u = (x - RAIL.kinkX) / RAIL.kinkW; return Math.sin(u * Math.PI) * Math.exp(-u * u * 0.55) + 0.35 * Math.exp(-u * u * 2.5); }

// ---------- terrain ----------
function smooth(a, b, x) { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }
// Ground shapes (roads, yards, riverbeds): every terrain mesh, groundAt(), trees and props read the SAME shaped H,
// so nothing that drives on a road can sink into a hill that the road was laid across.
const GROUND_SHAPES = []; function addGroundShape(f) { GROUND_SHAPES.push(f); }
function H(x, z) { let y = H0(x, z); for (const f of GROUND_SHAPES) y = f(x, z, y); return y; }
// a flat road strip from (x0,z0) to (x1,z1) at height y, half width w, blended into the hills over `blend` metres
function roadShape(x0, z0, x1, z1, y = 0, w = 1.8, blend = 5) { const dx = x1 - x0, dz = z1 - z0, L2 = dx * dx + dz * dz;
  return (x, z, h) => { const u = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / L2)); const d = Math.hypot(x - (x0 + dx * u), z - (z0 + dz * u));
    const k = smooth(w, w + blend, d); return y + (h - y) * k; }; }
function H0(x, z) {
  const d = z > -3 ? (z + 3) : (-3 - z) * 0.8;
  return smooth(26, 120, d) * (16 + 24 * fbm(x * 0.008 + 3, z * 0.008 + 1)) + smooth(14, 40, d) * 1.6 * (fbm(x * 0.05, z * 0.05) - 0.35);
}
function dirtMask(x, z) {
  const n = fbm(x * 0.35 + 9, z * 0.35, 3) - 0.5;
  const bed = Math.max(1 - Math.abs(z - RAIL.heroZ) / 2.6, 1 - Math.abs(z - RAIL.rivalZ) / 2.6);
  const yard = (x > -14 && x < 14 && z < -6 && z > -11) ? 0.9 : 0;
  const hay = 1 - Math.hypot(x - 44, z + 13) / 5;
  const path = (z > -24 && z < -10) ? 1 - Math.abs(x - 12 - Math.sin(z * 0.3) * 1.5) / 1.3 : 0;
  return cl(Math.max(bed * 1.8 + n * 1.2, yard + n, hay * 1.6 + n, path * 1.5 + n));
}
function buildTerrain(x0, x1, z0, z1, step, drop, skipInner, maskFn = null, inner = [-70, 70, -50, 34]) {
  const g = new Geo(); const nx = Math.round((x1 - x0) / step), nz = Math.round((z1 - z0) / step);
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = x0 + i * step, z = z0 + j * step; const inn = skipInner && x > inner[0] && x < inner[1] && z > inner[2] && z < inner[3];
    const y = H(x, z) - (inn ? drop : 0);
    const e = 0.5, nrm = V.norm([H(x - e, z) - H(x + e, z), 2 * e, H(x, z - e) - H(x, z + e)]);
    const dm = maskFn ? maskFn(x, z) : skipInner ? 0 : dirtMask(x, z); const br = 0.88 + 0.22 * fbm(x * 0.08 + 4, z * 0.08, 3);
    g.v([x, y, z], nrm, [x / 5, z / 5], [dm, br, 0]);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; g.tri(a, c, b); g.tri(b, c, d); }
  return g;
}

// ---------- track ----------
function prismX(g, x0, x1, z, wB, wT, h, col) { // ballast bed: trapezoid along x
  const P = [[-wB, 0], [-wT, h], [wT, h], [wB, 0]];
  for (let k = 0; k < 3; k++) { const a0 = P[k], a1 = P[k + 1];
    const q = [[x0, a0[1], z + a0[0]], [x1, a0[1], z + a0[0]], [x1, a1[1], z + a1[0]], [x0, a1[1], z + a1[0]]];
    let n = V.norm(V.cross(V.sub(q[1], q[0]), V.sub(q[3], q[0]))); const ref = [0, (a0[1] + a1[1]) / 2 + 0.05, (a0[0] + a1[0]) / 2]; const flip = V.dot(n, ref) < 0; if (flip) n = V.mul(n, -1);
    const id = q.map(p => g.v(p, n, [p[0] * 0.6, (p[2] + p[1]) * 0.6], col)); if (flip) { g.tri(id[0], id[2], id[1]); g.tri(id[0], id[3], id[2]); } else { g.tri(id[0], id[1], id[2]); g.tri(id[0], id[2], id[3]); } }
}
// a rail profile (foot + web + head) between x0..x1 at lateral z
function railPiece(g, x0, x1, z, col) {
  const b = RAIL.top; g.abox([x0, b - 0.15, z - 0.07], [x1, b - 0.13, z + 0.07], col, 2); g.abox([x0, b - 0.13, z - 0.017], [x1, b - 0.05, z + 0.017], col, 2); g.abox([x0, b - 0.05, z - 0.036], [x1, b, z + 0.036], col, 2);
}
function buildTrack(zc, jointed) {
  const bal = new Geo(), sl = new Geo(), rail = new Geo(), plate = new Geo(), weld = new Geo();
  prismX(bal, RAIL.X0 - 20, RAIL.X1 + 20, zc, 1.9, 1.35, 0.24, [1, 1, 1]);
  srand(jointed ? 3 : 4);
  for (let x = RAIL.X0; x <= RAIL.X1; x += 0.68) { const j = rr(-0.03, 0.03); sl.box([x + j, 0.31, zc + rr(-0.04, 0.04)], [[1, 0, 0], [0, 1, 0], V.norm([rr(-0.02, 0.02), 0, 1])], [0.11, 0.07, 1.25], V.mul([1, 1, 1], rr(0.82, 1.05)), 1.2); }
  const half = RAIL.gauge / 2, rc = hexL("#8E8790");
  for (const s of [-1, 1]) {
    const z = zc + s * half;
    if (jointed) for (let x = RAIL.X0; x < RAIL.X1; x += RAIL.seg) { railPiece(rail, x + 0.01, x + RAIL.seg - 0.01, z, rc);
      for (const sd of [-1, 1]) plate.abox([x - 0.32, RAIL.top - 0.125, z + sd * 0.019], [x + 0.32, RAIL.top - 0.06, z + sd * 0.034], hexL("#4C4448"));
      for (const dx of [-0.22, -0.09, 0.09, 0.22]) plate.cyl([x + dx, RAIL.top - 0.092, z - 0.05], [x + dx, RAIL.top - 0.092, z + 0.05], 0.012, hexL("#2A2428"), 6); }
    else { for (let x = RAIL.X0; x < RAIL.X1; x += 0.5) railPiece(rail, x, x + 0.5, z, rc);
      for (let x = RAIL.X0; x < RAIL.X1; x += RAIL.seg) if (!(x === 12 && s === -1)) weld.abox([x - 0.06, RAIL.top - 0.155, z - 0.075], [x + 0.06, RAIL.top + 0.006, z + 0.075], hexL("#D9D6DA")); }
  }
  return { bal, sl, rail, plate, weld };
}

// ---------- station, platform, signs ----------
function prismRoof(g, x0, x1, z0, z1, y0, h, col, alongX = true) { // gable roof
  const ov = 0.35; x0 -= ov; x1 += ov; z0 -= ov; z1 += ov;
  if (alongX) { const zm = (z0 + z1) / 2; const A = [x0, y0, z0], B = [x1, y0, z0], C = [x1, y0 + h, zm], D = [x0, y0 + h, zm], E = [x0, y0, z1], F = [x1, y0, z1];
    const q = (a, b, c, d) => { const n = V.norm(V.cross(V.sub(b, a), V.sub(d, a))); const i = [a, b, c, d].map(p => g.v(p, n, [p[0] * 0.5, (p[1] + Math.abs(p[2] - zm)) * 0.5], col)); g.tri(i[0], i[1], i[2]); g.tri(i[0], i[2], i[3]); };
    q(A, B, C, D); q(F, E, D, C); const t = (a, b, c) => { const n = V.norm(V.cross(V.sub(b, a), V.sub(c, a))); const i = [a, b, c].map(p => g.v(p, n, [p[2] * 0.5, p[1] * 0.5], col)); g.tri(i[0], i[1], i[2]); }; t(A, D, E); t(B, F, C);
  } else { const xm = (x0 + x1) / 2; const A = [x0, y0, z0], B = [x0, y0, z1], C = [xm, y0 + h, z1], D = [xm, y0 + h, z0], E = [x1, y0, z0], F = [x1, y0, z1];
    const q = (a, b, c, d) => { const n = V.norm(V.cross(V.sub(b, a), V.sub(d, a))); const i = [a, b, c, d].map(p => g.v(p, n, [p[2] * 0.5, (p[1] + Math.abs(p[0] - xm)) * 0.5], col)); g.tri(i[0], i[1], i[2]); g.tri(i[0], i[2], i[3]); };
    q(A, B, C, D); q(F, E, D, C); const t = (a, b, c) => { const n = V.norm(V.cross(V.sub(b, a), V.sub(c, a))); const i = [a, b, c].map(p => g.v(p, n, [p[0] * 0.5, p[1] * 0.5], col)); g.tri(i[0], i[1], i[2]); }; t(A, E, D); t(B, C, F); }
}
function buildStation() {
  solidMode("station"); try { return _buildStation(); } finally { solidMode(null); }
}
function _buildStation() {
  const pl = new Geo(), wd = new Geo(), pt = new Geo(), rf = new Geo(), br = new Geo(), signs = { banner: new Geo(), station: new Geo(), rival: new Geo(), hero: new Geo(), thermo: new Geo() };
  // platform between the lines
  pl.abox([-16, 0, -4.55], [16, 0.78, -1.45], hexL("#CFC6B6"));
  pt.abox([-16, 0.78, -1.75], [16, 0.8, -1.45], hexL("#E9C33A")); pt.abox([-16, 0.78, -4.55], [16, 0.8, -4.25], hexL("#E9C33A"));
  pt.abox([-10, 0.8, -3.35], [10, 0.815, -2.65], hexL("#B32534")); // red carpet
  // station building (behind the rival line)
  br.abox([-9, 0, -17.5], [9, 0.9, -10.6], [1, 1, 1], 0.8);
  pl.abox([-9, 0.9, -17.5], [9, 4.4, -10.6], hexL("#F1E3C4"));
  rf.abox([-9.3, 4.4, -17.8], [9.3, 4.7, -10.3], hexL("#7A3A2C")); prismRoof(rf, -9.3, 9.3, -17.8, -10.3, 4.7, 2.6, hexL("#B4533A"));
  for (const x of [-6.5, -3.5, 3.5]) { pt.abox([x - 0.8, 1.5, -10.62], [x + 0.8, 3.3, -10.5], hexL("#2C4A7A")); pt.abox([x - 0.65, 1.65, -10.52], [x + 0.65, 3.15, -10.48], hexL("#9CC8E6")); pt.abox([x - 0.04, 1.65, -10.5], [x + 0.04, 3.15, -10.46], hexL("#2C4A7A")); }
  pt.abox([-0.9, 0.9, -10.62], [0.9, 3.5, -10.5], hexL("#6B3A22")); pt.abox([-0.8, 0.9, -10.52], [0.8, 3.4, -10.46], hexL("#8A4E2E"));
  signs.station.box([0, 3.95, -10.45], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [3.2, 0.45, 0.04], [1, 1, 1], 1);
  // thermometer board on the facade
  signs.thermo.box([6.6, 2.55, -10.45], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [0.55, 1.65, 0.04], [1, 1, 1], 1);
  // platform canopy posts + banner arch
  for (const x of [-5, 5]) { wd.abox([x - 0.12, 0.8, -3.12], [x + 0.12, 5.2, -2.88], hexL("#8A5A3A")); }
  signs.banner.box([0, 4.4, -3.0], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [4.88, 0.62, 0.05], [1, 1, 1], 1);
  // bunting along the platform
  const fc = ["#D9363E", "#F2C230", "#2F7FD0", "#F4F1EA", "#3EA35B"];
  for (const z of [-1.55, -4.45]) for (let i = 0; i < 56; i++) { const x = -15.5 + i * 0.56, y = 3.4 - Math.sin(((i % 14) / 14) * Math.PI) * 0.5; const c = hexL(fc[i % 5]); const a = pt.v([x - 0.22, y, z], [0, 0, 1], [0, 0], c), b = pt.v([x + 0.22, y, z], [0, 0, 1], [1, 0], c), d = pt.v([x, y - 0.42, z], [0, 0, 1], [0.5, 1], c); pt.tri(a, d, b); pt.tri(a, b, d); }
  for (const x of [-15.5, -8, 8, 15.5]) for (const z of [-1.55, -4.45]) wd.cyl([x, 0.8, z], [x, 3.5, z], 0.06, hexL("#E8E2D6"), 6);
  // benches + flower pots + lamp posts on the platform
  for (const x of [-12, 11]) { wd.abox([x - 0.9, 1.2, -4.2], [x + 0.9, 1.28, -3.75], hexL("#B8804A")); wd.abox([x - 0.9, 1.28, -4.25], [x + 0.9, 1.75, -4.18], hexL("#B8804A")); for (const dx of [-0.8, 0.8]) pt.abox([x + dx - 0.05, 0.8, -4.2], [x + dx + 0.05, 1.2, -3.8], hexL("#2F3B35")); }
  for (const x of [-14, -7.5, 7.5, 14]) { pt.cyl([x, 0.8, -4.0], [x, 1.25, -4.0], 0.28, hexL("#B4533A"), 10, 0.22); pt.blob([x, 1.45, -4.0], 0.36, hexL("#4F8A34"), { sub: 2, amp: 0.2, smoothN: true }); pt.blob([x + 0.12, 1.65, -3.9], 0.13, hexL("#E54B6C"), { sub: 1, amp: 0.1 }); }
  // signs on posts: rival "REL SEMPURNA", hero "JALUR TONO"
  signs.rival.box([9.5, 2.05, -8.9], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [1.6, 0.6, 0.04], [1, 1, 1], 1);
  for (const x of [8.05, 10.95]) wd.abox([x - 0.07, 0, -8.98], [x + 0.07, 2.7, -8.84], hexL("#6A2348"));
  signs.hero.box([21.8, 1.65, -2.6], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [1.15, 0.43, 0.04], [1, 1, 1], 1);
  for (const x of [20.75, 22.85]) wd.abox([x - 0.06, 0, -2.66], [x + 0.06, 2.1, -2.54], hexL("#8A5A3A"));
  // hero work corner: shed, crates, spike keg, toolbox
  
  wd.abox([19.4, 0, -2.4], [20.2, 0.6, -1.9], hexL("#D8B27A")); wd.abox([19.5, 0.6, -2.35], [20.05, 0.95, -1.95], hexL("#C9A06A"));
  pt.cyl([15.6, 0, -2.2], [15.6, 0.55, -2.2], 0.25, hexL("#7A5638"), 12, 0.27); pt.abox([18.9, 0, -2.9], [19.5, 0.3, -2.55], hexL("#C23B2F"));
  // rival yard: gleaming welding cart + gas bottles
  pt.abox([13.6, 0, -8.9], [14.8, 0.7, -8.2], hexL("#6A2348")); pt.cyl([14.25, 0.7, -8.55], [14.25, 1.5, -8.55], 0.16, hexL("#3C8FC8"), 10); pt.cyl([13.9, 0.7, -8.55], [13.9, 1.4, -8.55], 0.14, hexL("#D9563A"), 10);
  // lamp posts along the lines (warm bulbs at night)
  const lamps = [[-14.5, -3.1], [0, -4.0], [14.5, -3.1], [18.2, -3.4], [27, -3.0], [-22, 2.0]];
  for (const [x, z] of lamps) { pt.cyl([x, 0, z], [x, 4.6, z], 0.07, hexL("#2F3B35"), 8); pt.cyl([x, 4.6, z], [x + 0.5, 4.85, z], 0.045, hexL("#2F3B35"), 6); }
  return { pl, wd, pt, rf, br, signs, lamps: lamps.map(([x, z]) => [x + 0.52, 4.68, z]) };
}

// ---------- town ----------
function buildTown() { solidMode("town"); try { return _buildTown(); } finally { solidMode(null); } }
function _buildTown() {
  const wall = new Geo(), roof = new Geo(), trim = new Geo(); srand(41);
  const cols = ["#F1D9A8", "#E9B9A0", "#BFD7C9", "#F3EBDD", "#E6C36A", "#C9D4E8"], rcol = ["#B4533A", "#7A3A2C", "#3F5F7A", "#5E7F4A", "#A8432E"];
  const spots = [];
  for (let x = -70; x <= 70; x += rr(6.5, 8.5)) { if (Math.abs(x) < 12) continue; spots.push([x, rr(-26, -20)]); }
  for (let x = -64; x <= 64; x += rr(7, 9.5)) spots.push([x, rr(-38, -32)]);
  for (let x = -60; x <= 60; x += rr(9, 13)) { if (x > -34 && x < -18) continue; spots.push([x, rr(14, 20)]); }
  for (const [x, z] of spots) {
    if (Math.hypot(x - 44, z + 13) < 9) continue;
    const w = rr(2.4, 3.4), d = rr(2.2, 3.0), h = rr(2.6, 4.6), y0 = H(x, z) - 0.2; const c = hexL(cols[Math.floor(rnd() * cols.length)]);
    wall.abox([x - w, y0, z - d], [x + w, y0 + h, z + d], c, 0.7);
    const rc = hexL(rcol[Math.floor(rnd() * rcol.length)]); prismRoof(roof, x - w, x + w, z - d, z + d, y0 + h, rr(1.4, 2.2), rc, rnd() < 0.6);
    const fz = z < 0 ? z + d + 0.02 : z - d - 0.02, s = z < 0 ? 1 : -1;
    for (const dx of [-w * 0.5, w * 0.5]) { trim.abox([x + dx - 0.45, y0 + h * 0.45, fz - 0.03], [x + dx + 0.45, y0 + h * 0.45 + 0.9, fz + 0.03], hexL("#2C3A55")); trim.abox([x + dx - 0.36, y0 + h * 0.45 + 0.09, fz - 0.05 * s], [x + dx + 0.36, y0 + h * 0.45 + 0.81, fz + 0.05 * s], hexL("#A8D0EA")); }
    trim.abox([x - 0.45, y0, fz - 0.03], [x + 0.45, y0 + 1.9, fz + 0.03], hexL("#6B3A22"));
  }
  // water tower
  const tx = -24, tz = -17; for (const [dx, dz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) trim.cyl([tx + dx * 1.2, 0, tz + dz * 1.2], [tx + dx * 0.8, 7, tz + dz * 0.8], 0.12, hexL("#5A4030"), 6);
  wall.cyl([tx, 7, tz], [tx, 10.2, tz], 2.2, hexL("#C9A06A"), 16); roof.cyl([tx, 10.2, tz], [tx, 11.6, tz], 2.45, hexL("#7A3A2C"), 16, 0.1);
  return { wall, roof, trim };
}
// ---------- haystack (where the "perfect" train lands) ----------
function buildHay() { solidMode("hay"); try { return _buildHay(); } finally { solidMode(null); } }
function _buildHay() {
  const g = new Geo(); srand(9); g.blob([44, 1.1, -13], 2.6, [1, 1, 1], { sub: 4, amp: 0.12, sy: 0.75, flat: -0.6, seed: 3, colVar: 0.0, smoothN: true });
  g.blob([47.2, 0.8, -11.6], 1.6, [1, 1, 1], { sub: 4, amp: 0.12, sy: 0.7, flat: -0.6, seed: 5, colVar: 0.0, smoothN: true });
  for (const [x, z] of [[40, -10.5], [41.3, -9.6], [48.5, -15], [39.5, -15.2]]) g.box([x, 0.45, z], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [0.75, 0.45, 0.5], [1, 1, 1], 1);
  return g;
}
// ---------- kitchen table for the jar analogy ----------
function buildTable() { solidMode("table"); try { return _buildTable(); } finally { solidMode(null); } }
function _buildTable() {
  const wd = new Geo(); const x = -26, z = 4.6;
  wd.abox([x - 1.0, 0.86, z - 0.6], [x + 1.0, 0.94, z + 0.6], [1, 1, 1]);
  for (const [dx, dz] of [[-0.9, -0.5], [0.9, -0.5], [-0.9, 0.5], [0.9, 0.5]]) wd.abox([x + dx - 0.05, 0, z + dz - 0.05], [x + dx + 0.05, 0.86, z + dz + 0.05], hexL("#8A5A3A"));
  wd.abox([x - 1.02, 0.94, z - 0.62], [x + 1.02, 0.945, z + 0.62], hexL("#E9DCC0"));
  return wd;
}

// ---------- nature ----------
function clearZone(x, z) { if (z > -20 && z < 11 && x > -80 && x < 80) return true; if (x > -14 && x < 14 && z > -19 && z < -9) return true; if (Math.hypot(x - 44, z + 13) < 8) return true; return false; }
function buildTrees() {
  const bark = new Geo(), leaf = new Geo(); srand(11);
  const greens = ["#4F7A2E", "#5E8C38", "#6E9C48", "#46702C", "#7FA850"].map(hexL);
  const spots = [];
  for (let i = 0; i < 150; i++) { let x, z; for (let k = 0; k < 30; k++) { x = rr(-160, 160); z = rr(-160, 70); if (!clearZone(x, z)) break; } spots.push([x, z]); }
  for (let i = 0; i < 24; i++) spots.push([rr(-60, 60) + (i % 2 ? 0 : 0), rr(-48, -42)]);
  for (let i = 0; i < 10; i++) spots.push([rr(30, 60), rr(-24, -18)]);
  for (const [x, z] of spots) {
    const y = H(x, z) - 0.1, s = rr(0.8, 1.45);
    if (rnd() < 0.68) {
      const top = [x + rr(-0.3, 0.3), y + 2.4 * s, z + rr(-0.3, 0.3)]; addSolid([x - 0.2 * s, y, z - 0.2 * s], [x + 0.2 * s, y + 2.4 * s, z + 0.2 * s], "tree"); bark.cyl([x, y, z], top, 0.2 * s, [1, 1, 1], 7, 0.13 * s, 0.5);
      for (let b = 0; b < 2; b++) bark.cyl(top, [top[0] + rr(-1.2, 1.2) * s, top[1] + rr(0.6, 1.2) * s, top[2] + rr(-1, 1) * s], 0.09 * s, [1, 1, 1], 6, 0.05 * s);
      const n = 3 + Math.floor(rnd() * 3);
      for (let k = 0; k < n + 2; k++) leaf.blob([top[0] + rr(-1.35, 1.35) * s, top[1] + rr(0.3, 1.9) * s, top[2] + rr(-1.15, 1.15) * s], rr(0.85, 1.45) * s, greens[Math.floor(rnd() * 5)], { sub: 2, amp: 0.16, seed: rnd() * 50, colVar: 0.05, smoothN: true });
    } else {
      addSolid([x - 0.16 * s, y, z - 0.16 * s], [x + 0.16 * s, y + 3 * s, z + 0.16 * s], "tree"); bark.cyl([x, y, z], [x, y + 1.0 * s, z], 0.16 * s, [1, 1, 1], 6, 0.12 * s);
      const g = hexL("#3D6A38");
      for (let k = 0; k < 4; k++) leaf.cyl([x, y + (0.8 + k * 1.0) * s, z], [x, y + (2.7 + k * 1.0) * s, z], (1.5 - k * 0.3) * s, V.mul(g, 0.88 + k * 0.06), 16, 0.02);
    }
  }
  // bushes along the line
  srand(17); for (let i = 0; i < 40; i++) { const x = rr(-60, 70), z = rnd() < 0.5 ? rr(3.2, 9) : rr(-10, -8.2); if (x > -16 && x < 26 && z < 0) continue; if (x > -28 && x < -23 && z > 3) continue; leaf.blob([x, 0.35, z], rr(0.5, 0.9), greens[Math.floor(rnd() * 5)], { sub: 2, amp: 0.2, sy: 0.7, seed: rnd() * 40, colVar: 0.05, smoothN: true }); }
  return { bark, leaf };
}
function buildGrass() {
  const g = new Geo(); srand(5);
  const cols = ["#4F8A34", "#679C40", "#5C9238", "#7FA850", "#8DA84A", "#3F7A2E"].map(hexL);
  for (let i = 0; i < 52000; i++) {
    const x = rr(-34, 52), z = rr(-16, 11);
    if (dirtMask(x, z) > 0.45) continue; if (x > -16.2 && x < 16.2 && z > -4.7 && z < -1.3) continue; if (x > -9.2 && x < 9.2 && z < -10.4) continue;
    if (x > 22.4 && x < 25.6 && z > 2.7 && z < 5.1) continue;
    const h = rr(0.12, 0.36) * (rnd() < 0.08 ? 1.5 : 1), a = rr(0, Math.PI), w = rr(0.018, 0.03), la = rr(0, Math.PI * 2), lk = rr(0.03, 0.12);
    const dx = Math.cos(a) * w, dz = Math.sin(a) * w; const c = V.mul(cols[Math.floor(rnd() * cols.length)], rr(0.62, 0.95));
    const mx = x + Math.cos(la) * lk * 0.35, mz = z + Math.sin(la) * lk * 0.35, tx = x + Math.cos(la) * lk, tz = z + Math.sin(la) * lk;
    const n = [0, 1, 0];
    const p0 = g.v([x - dx, 0, z - dz], n, [0, 0], V.mul(c, 0.78)), p1 = g.v([x + dx, 0, z + dz], n, [0, 0], V.mul(c, 0.78));
    const p2 = g.v([mx - dx * 0.6, h * 0.55, mz - dz * 0.6], n, [0, 0], V.mul(c, 0.92)), p3 = g.v([mx + dx * 0.6, h * 0.55, mz + dz * 0.6], n, [0, 0], V.mul(c, 0.92));
    const p4 = g.v([tx, h, tz], n, [0, 0], V.mul(c, 1.08));
    g.tri(p0, p1, p2); g.tri(p1, p3, p2); g.tri(p2, p3, p4);
  }
  return g;
}
function buildClouds() {
  const g = new Geo(); srand(21);
  const spots = [[-60, 70, -210], [40, 78, -230], [120, 64, -180], [-140, 82, -160], [0, 92, -280], [80, 58, -140], [-30, 60, -150], [170, 85, -250], [-100, 70, -240], [60, 100, -300], [220, 70, -60], [240, 80, 40], [-220, 75, -40]];
  for (const [x, y, z] of spots) { const s = rr(0.8, 1.4); for (let k = 0; k < 6; k++) g.blob([x + rr(-14, 14) * s, y + rr(-2, 3), z + rr(-6, 6)], rr(6, 11) * s, hexL("#F6F3EE"), { sub: 3, amp: 0.1, sy: 0.6, flat: -0.25, seed: rnd() * 40, colVar: 0.0, smoothN: true }); }
  return g;
}

// ballast beds are part of the walkable ground (trapezoid: 0.24 m high, top half-width 1.35, foot half-width 1.9)
function trackH(x, z) { let y = 0; for (const zc of [RAIL.heroZ, RAIL.rivalZ]) { const d = Math.abs(z - zc); if (d < 1.35) y = Math.max(y, 0.24); else if (d < 1.9) y = Math.max(y, 0.24 * (1.9 - d) / 0.55); } return y; }
function groundAt(x, z, hint = 0, step = 0.45) { let y = Math.max(H(x, z), trackH(x, z));
  for (const s of SOLIDS) if (x >= s.min[0] && x <= s.max[0] && z >= s.min[2] && z <= s.max[2] && s.max[1] <= hint + step && s.max[1] > y) y = s.max[1];
  return y; }
export { SOLIDS, groundAt, trackH, addGroundShape, roadShape };
export { makeTextures, H, dirtMask, RAIL, kinkShape, buildTerrain, buildTrack, buildStation, buildTown, buildHay, buildTable, buildTrees, buildGrass, buildClouds, cl, smooth };
// helpers shared with other world modules (mansion.js)
export { paint, tn, tfbm, mix3, cl as clamp01, signCanvas, brushText };
export const mkTex = (c) => texFromCanvas(c);
