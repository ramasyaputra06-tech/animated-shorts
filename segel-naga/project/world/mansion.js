// ===== The Lin family mansion: courtyard, main hall (aula), gate, lanterns, banquet + gift tables =====
// Units: metres. Courtyard floor y = 0, inside walls x -10..10, z -14..13.5. Hall on a 0.3 m platform at the back (z < -4.3).
import { srand, rnd, rr, hash2, fbm, V, hex, hexL, Geo, SOLIDS, solidMode, addSolid } from "../lib/geo.js";
import { paint, tn, tfbm, mix3, clamp01 as cl, signCanvas, brushText, mkTex, H } from "./environment.js";

export const M = {
  plat: { x0: -8.6, x1: 8.6, z0: -14, z1: -4.3, top: 0.3 },
  step: { x0: -2.2, x1: 2.2, z0: -4.3, z1: -3.7, top: 0.15 },
  giftTable: { x0: -1.7, x1: 1.7, z0: -7.0, z1: -6.4, top: 1.08 },
  chair: [0, 0.3, -9.5],
  gate: { x: 1.5, z: 13.5, h: 3.4 },
  roundTables: [[-4.6, -0.2], [4.6, -0.2], [-4.6, 5.2], [4.6, 5.2]],
  well: [7.3, 0, 9.6],
  plums: [[-8.2, 10.6], [-8.0, -2.6], [8.2, -2.6]],
  lightsHall: [[0, 3.3, -8.0], [-4.6, 3.3, -5.4], [4.6, 3.3, -5.4]],
  lightsYard: [[0, 3.6, 0.8], [0, 3.6, 7.2], [0, 3.1, 12.6]],
};

// ---------- textures ----------
export function mansionTextures() {
  const S = 512, T = {};
  // big grey paving stones, offset rows, worn edges
  T.paving = mkTex(paint(S, (x, y) => { const row = Math.floor(y / 128), off = row % 2 ? 64 : 0, col = Math.floor((x + off) / 128); const px = (x + off) % 128, py = y % 128;
    const k = hash2(col * 3 + 1, row * 7 + 2), n = tfbm(x / 30, y / 30, 17), f = tn(x / 3, y / 3, 171);
    let c = mix3(hex("#7E7A74"), hex("#A39E95"), cl(k * 0.7 + n * 0.5)); const e = Math.min(px, py, 128 - px, 128 - py);
    if (e < 3) c = hex("#3E3A36"); else if (e < 7) c = c.map((v) => v * 0.82);
    return c.map((v) => cl(v * (0.9 + 0.16 * f))); }));
  // red lacquer with faint brush grain
  T.lacquer = mkTex(paint(S, (x, y) => { const g = tn(x / 4, y / 90, 128) * 0.6 + tfbm(x / 60, y / 60, 8) * 0.4; return mix3(hex("#8E1A1C"), hex("#C2302A"), cl(g * 1.2 - 0.1)); }));
  // dark grey curved roof tiles (rows of half-pipes)
  T.tiles = mkTex(paint(S, (x, y) => { const col = x % 32, row = Math.floor(y / 40), py = y % 40; const r = Math.sin((col / 32) * Math.PI);
    let v = 0.2 + 0.32 * r + 0.06 * hash2(Math.floor(x / 32), row); if (py > 34) v *= 0.55; v *= 0.9 + 0.15 * tn(x / 5, y / 5, 103); return [v * 0.92, v * 0.96, v * 1.04]; }));
  // polished dark wood floor boards for the hall
  T.boards = mkTex(paint(S, (x, y) => { const pl = Math.floor(x / 64), px = x % 64; const g = tn(y / 80 + pl * 5, x / 3, 8) * 0.6 + tn(y / 20, x / 1.4, 21) * 0.4;
    let c = mix3(hex("#4A2A1C"), hex("#7A4A30"), cl(g * 1.3 - 0.15)).map((v) => v * (0.85 + hash2(pl, 9) * 0.25)); if (px < 2) c = hex("#22140E"); return c; }));
  // painted beam: red with a gold + teal pattern band
  T.beam = mkTex(paint(S, (x, y) => { const v = y / S; let c = hex("#A32424");
    if (v > 0.2 && v < 0.8) { const u = (x % 128) / 128; c = Math.abs(u - 0.5) < 0.18 + 0.1 * Math.sin(v * 12) ? hex("#2E8A7E") : hex("#C8962E"); if (Math.abs(v - 0.5) < 0.04) c = hex("#F2D27A"); }
    if (v < 0.06 || v > 0.94) c = hex("#E2B84A"); return c.map((k) => k * (0.92 + 0.1 * tn(x / 6, y / 6, 85))); }));
  // gold medallion on red for the back wall
  T.medal = mkTex(signCanvas(1024, 1024, "#9A1F1E", (g) => { g.strokeStyle = "#E7B84A"; g.lineWidth = 26; g.strokeRect(30, 30, 964, 964);
    g.beginPath(); g.arc(512, 512, 380, 0, 7); g.fillStyle = "#C8962E"; g.fill(); g.lineWidth = 18; g.strokeStyle = "#F4D98A"; g.stroke();
    g.beginPath(); g.arc(512, 512, 300, 0, 7); g.fillStyle = "#9A1F1E"; g.fill(); g.strokeStyle = "#F4D98A"; g.lineWidth = 10; g.stroke();
    g.strokeStyle = "#F4D98A"; g.lineWidth = 22; g.lineCap = "round"; // abstract longevity knot (no text glyph)
    for (let k = 0; k < 4; k++) { g.save(); g.translate(512, 512); g.rotate(k * Math.PI / 2); g.beginPath(); g.moveTo(-60, -200); g.bezierCurveTo(-200, -200, -200, -60, -60, -60); g.lineTo(60, -60); g.bezierCurveTo(200, -60, 200, -200, 60, -200); g.closePath(); g.stroke(); g.restore(); }
    g.beginPath(); g.arc(512, 512, 54, 0, 7); g.fillStyle = "#F4D98A"; g.fill(); }));
  T.banner = mkTex(signCanvas(2048, 320, "#A81E22", (g) => { g.strokeStyle = "#E7B84A"; g.lineWidth = 16; g.strokeRect(18, 18, 2012, 284);
    brushText(g, "PANJANG UMUR, NENEK LIN", 1024, 165, "900 150px Montserrat", "#F4D98A"); }));
  T.cloth = mkTex(paint(256, (x, y) => { const e = Math.min(y, 256 - y); let c = hex("#B3222A"); if (e < 22 && e > 10) c = hex("#E2B84A"); return c.map((v) => v * (0.9 + 0.12 * tn(x / 3, y / 3, 85))); }));
  T.door = mkTex(paint(S, (x, y) => { const g = tn(x / 4, y / 90, 128) * 0.6; let c = mix3(hex("#8A1818"), hex("#B42A26"), cl(g * 1.3)); const sx = x % 64, sy = y % 64;
    if (Math.hypot(sx - 32, sy - 32) < 9) c = mix3(hex("#E7B84A"), hex("#FFF0B0"), cl(1 - Math.hypot(sx - 28, sy - 28) / 9)); return c; }));
  return T;
}

// ---------- geometry helpers ----------
// hip roof with a ridge along x, concave slopes and upturned corners. Returns a double-sided sheet + fascia.
function hipRoof(g, cx, cz, y0, hx, hz, h, ridge, col, lift = 0.7) {
  const N = 36; const idx0 = g.p.length / 3;
  const f = (u, v) => { const x = u * hx, z = v * hz; const a = Math.max(0, (Math.abs(x) - ridge) / (hx - ridge)), b = Math.abs(v); const m = Math.min(1, Math.max(a, b));
    return y0 + h * Math.pow(1 - m, 1.55) + lift * Math.pow(Math.abs(u), 7) * Math.pow(Math.abs(v), 5) * 3 + lift * 0.25 * Math.pow(m, 6); };
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, v = j / N * 2 - 1, y = f(u, v), e = 0.01;
    const nx = -(f(u + e, v) - f(u - e, v)) / (2 * e * hx), nz = -(f(u, v + e) - f(u, v - e)) / (2 * e * hz); const n = V.norm([nx, 1, nz]);
    g.v([cx + u * hx, y, cz + v * hz], n, [u * hx / 2.2, (Math.abs(v) > Math.abs(u) * hx / hz ? v * hz : u * hx) / 2.2 + v * hz / 2.2], col); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = idx0 + j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; g.tri(a, c, b); g.tri(b, c, d); }
  return f;
}
function lanternGeo(g, gold, p, r = 0.32) { // red paper lantern: ribbed blob + gold caps + tassel
  g.blob(p, r, hexL("#D42A22"), { sub: 3, amp: 0, sy: 0.82, colVar: 0, smoothN: true });
  g.cyl([p[0], p[1] + r * 0.72, p[2]], [p[0], p[1] + r * 0.92, p[2]], r * 0.42, [1, 1, 1], 12); gold.cyl([p[0], p[1] + r * 0.7, p[2]], [p[0], p[1] + r * 0.9, p[2]], r * 0.44, hexL("#E2B84A"), 12);
  gold.cyl([p[0], p[1] - r * 0.92, p[2]], [p[0], p[1] - r * 0.72, p[2]], r * 0.42, hexL("#E2B84A"), 12);
  gold.cyl([p[0], p[1] - r * 0.92, p[2]], [p[0], p[1] - r * 1.6, p[2]], r * 0.1, hexL("#C8302A"), 6, r * 0.16);
}

// ---------- builders ----------
export function buildMansion() { solidMode("mansion"); try { return _buildMansion(); } finally { solidMode(null); } }
function _buildMansion() {
  const R = { pave: new Geo(), boards: new Geo(), plaster: new Geo(), lacq: new Geo(), tiles: new Geo(), beam: new Geo(), stone: new Geo(), wood: new Geo(), gold: new Geo(), lantern: new Geo(), cloth: new Geo(), jade: new Geo(), silk: new Geo(), dishes: new Geo(), medal: new Geo(), banner: new Geo(), doorL: new Geo(), doorR: new Geo(), string: new Geo() };
  const W = hexL("#FFFFFF"), P = M.plat;
  // courtyard paving (not a solid: it is the floor)
  solidMode(null); { const g = R.pave; const x0 = -10, x1 = 10, z0 = -14, z1 = 13.5; const a = g.v([x0, 0, z0], [0, 1, 0], [x0 / 2.6, z0 / 2.6], W), b = g.v([x1, 0, z0], [0, 1, 0], [x1 / 2.6, z0 / 2.6], W), c = g.v([x0, 0, z1], [0, 1, 0], [x0 / 2.6, z1 / 2.6], W), d = g.v([x1, 0, z1], [0, 1, 0], [x1 / 2.6, z1 / 2.6], W); g.tri(a, c, b); g.tri(b, c, d);
    // path outside the gate
    const e = g.v([-1.6, 0.01, 13.5], [0, 1, 0], [-0.6, 5.2], W), f = g.v([1.6, 0.01, 13.5], [0, 1, 0], [0.6, 5.2], W), h = g.v([-1.6, 0.01, 40], [0, 1, 0], [-0.6, 15.4], W), i = g.v([1.6, 0.01, 40], [0, 1, 0], [0.6, 15.4], W); g.tri(e, h, f); g.tri(f, h, i); }
  solidMode("hall");
  // platform + step (walkable)
  R.stone.abox([P.x0, 0, P.z0], [P.x1, P.top, P.z1], hexL("#8C877E")); R.stone.abox([M.step.x0, 0, M.step.z0], [M.step.x1, M.step.top, M.step.z1], hexL("#9A958C"));
  solidMode(null); { const g = R.boards; const y = P.top + 0.004; const a = g.v([P.x0 + 0.2, y, P.z0], [0, 1, 0], [0, 0], W), b = g.v([P.x1 - 0.2, y, P.z0], [0, 1, 0], [17 / 2.2, 0], W), c = g.v([P.x0 + 0.2, y, P.z1 - 0.15], [0, 1, 0], [0, 9.6 / 2.2], W), d = g.v([P.x1 - 0.2, y, P.z1 - 0.15], [0, 1, 0], [17 / 2.2, 9.6 / 2.2], W); g.tri(a, c, b); g.tri(b, c, d); }
  solidMode("hall");
  // columns, walls, beam
  for (const x of [-7.6, -4.6, -1.7, 1.7, 4.6, 7.6]) { R.lacq.cyl([x, P.top, -4.75], [x, 4.15, -4.75], 0.21, W, 18); R.stone.cyl([x, P.top, -4.75], [x, P.top + 0.22, -4.75], 0.32, hexL("#A8A296"), 12); }
  for (const x of [-7.6, 7.6]) for (const z of [-9.5, -13.6]) R.lacq.cyl([x, P.top, z], [x, 4.15, z], 0.21, W, 14);
  R.lacq.abox([-8.6, P.top, -14.0], [8.6, 4.2, -13.7], W); // back wall
  R.lacq.abox([-8.6, P.top, -13.7], [-8.3, 4.2, -5.2], W); R.lacq.abox([8.3, P.top, -13.7], [8.6, 4.2, -5.2], W);
  R.beam.abox([-8.9, 4.1, -5.05], [8.9, 4.65, -4.45], W); R.beam.abox([-8.9, 4.1, -14.0], [8.9, 4.65, -13.6], W);
  for (const x of [-8.75, 8.75]) R.beam.abox([x - 0.15, 4.1, -14.0], [x + 0.15, 4.65, -4.45], W);
  solidMode(null);
  R.medal.abox([-1.7, 1.3, -13.69], [1.7, 4.0, -13.66], W);
  R.banner.abox([-3.4, 3.55, -4.42], [3.4, 4.05, -4.39], W);
  // roof (outside the solid registry: nobody reaches it)
  hipRoof(R.tiles, 0, -9.25, 4.65, 10.4, 6.2, 3.1, 6.2, W, 0.85);
  R.lacq.abox([-0.25, 7.6, -9.4], [0.25, 7.95, -9.1], W);
  solidMode("hall");
  // grandmother's carved chair (red + gold)
  { const [cx, cy, cz] = M.chair; R.lacq.abox([cx - 0.62, cy, cz - 0.35], [cx + 0.62, cy + 0.5, cz + 0.4], W); R.lacq.abox([cx - 0.62, cy + 0.5, cz - 0.42], [cx + 0.62, cy + 1.7, cz - 0.3], W);
    R.gold.abox([cx - 0.7, cy + 1.62, cz - 0.45], [cx + 0.7, cy + 1.8, cz - 0.28], hexL("#E2B84A")); for (const s of [-1, 1]) R.lacq.abox([cx + s * 0.62 - 0.08, cy + 0.5, cz - 0.35], [cx + s * 0.62 + 0.08, cy + 0.95, cz + 0.4], W); }
  // gift table with red cloth
  { const G = M.giftTable; R.cloth.abox([G.x0, P.top, G.z0], [G.x1, G.top, G.z1], W); }
  // side tables in the hall for relatives' cups
  for (const s of [-1, 1]) R.cloth.abox([s * 5.2 - 0.9, P.top, -9.0], [s * 5.2 + 0.9, P.top + 0.74, -8.4], W);
  // courtyard banquet tables + stools + dishes
  solidMode("tables");
  for (const [x, z] of M.roundTables) { R.cloth.cyl([x, 0, z], [x, 0.76, z], 0.78, W, 32); R.cloth.cyl([x, 0.76, z], [x, 0.78, z], 0.8, W, 32);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.3; R.wood.cyl([x + Math.cos(a) * 1.15, 0, z + Math.sin(a) * 1.15], [x + Math.cos(a) * 1.15, 0.44, z + Math.sin(a) * 1.15], 0.17, hexL("#6A3A24"), 12); } }
  solidMode(null);
  srand(41); for (const [x, z] of M.roundTables) { R.dishes.cyl([x, 0.78, z], [x, 0.83, z], 0.26, hexL("#F2EEE6"), 20); R.dishes.blob([x, 0.86, z], 0.15, hexL("#C2702A"), { sub: 2, amp: 0.2, sy: 0.5 });
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; R.dishes.cyl([x + Math.cos(a) * 0.55, 0.78, z + Math.sin(a) * 0.55], [x + Math.cos(a) * 0.55, 0.8, z + Math.sin(a) * 0.55], 0.12, hexL("#F2EEE6"), 14);
      R.dishes.blob([x + Math.cos(a) * 0.55, 0.81, z + Math.sin(a) * 0.55], 0.07, hexL(["#E8A040", "#6AA84F", "#D84A3A"][k % 3]), { sub: 1, amp: 0.2, sy: 0.6 }); } }
  // gifts on the gift table: jade statue, gold bars, silk rolls
  { const y = M.giftTable.top; R.jade.cyl([-1.35, y, -6.7], [-1.35, y + 0.1, -6.7], 0.13, W, 18); R.jade.blob([-1.35, y + 0.26, -6.7], 0.15, W, { sub: 3, amp: 0.05, sy: 1.25, smoothN: true }); R.jade.blob([-1.35, y + 0.47, -6.7], 0.085, W, { sub: 3, amp: 0, smoothN: true });
    for (let k = 0; k < 6; k++) { const row = k < 3 ? 0 : 1, i = row ? k - 3 : k; if (row && i > 1) continue; const x = -0.75 + i * 0.17 + row * 0.085; R.gold.box([x, y + 0.035 + row * 0.07, -6.7], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [0.075, 0.035, 0.13], hexL("#F0C24A")); }
    for (let k = 0; k < 3; k++) R.silk.cyl([0.0 + k * 0.001, y + 0.07 + 0.0, -6.88 + k * 0.17], [0.42, y + 0.07, -6.88 + k * 0.17], 0.07, hexL(["#D8466A", "#3C8FD6", "#E2B84A"][k]), 18); }
  // walls with grey tile caps
  solidMode("wall");
  const wall = (x0, z0, x1, z1) => { R.plaster.abox([Math.min(x0, x1) - 0.18, 0, Math.min(z0, z1) - 0.18], [Math.max(x0, x1) + 0.18, 3.0, Math.max(z0, z1) + 0.18], W); };
  wall(-10, -14, -10, 13.5); wall(10, -14, 10, 13.5); wall(-10, 13.5, -2.6, 13.5); wall(2.6, 13.5, 10, 13.5);
  solidMode(null);
  for (const [x0, z0, x1, z1] of [[-10, -14, -10, 13.5], [10, -14, 10, 13.5], [-10, 13.5, -2.6, 13.5], [2.6, 13.5, 10, 13.5]]) { const cxw = (x0 + x1) / 2, czw = (z0 + z1) / 2, hx = Math.max(0.45, Math.abs(x1 - x0) / 2 + 0.2), hz = Math.max(0.45, Math.abs(z1 - z0) / 2 + 0.2);
    hipRoof(R.tiles, cxw, czw, 3.0, hx, hz, 0.35, Math.max(hx, hz) - 0.45, W, 0.05); }
  // gatehouse
  solidMode("gate");
  for (const s of [-1, 1]) { R.lacq.abox([s * 1.5 - (s > 0 ? 0 : 1.1), 0, 13.25], [s * 1.5 + (s > 0 ? 1.1 : 0), 3.6, 13.75], W); R.stone.abox([s * 1.75 - 0.35, 0, 14.1], [s * 1.75 + 0.35, 0.45, 14.8], hexL("#9A958C")); }
  R.stone.blob([-1.75, 0.85, 14.45], 0.36, hexL("#A8A296"), { sub: 2, amp: 0.15, sy: 1.1 }); R.stone.blob([1.75, 0.85, 14.45], 0.36, hexL("#A8A296"), { sub: 2, amp: 0.15, sy: 1.1 }); // stone guardians
  solidMode(null);
  R.beam.abox([-2.8, 3.4, 13.15], [2.8, 3.9, 13.85], W); hipRoof(R.tiles, 0, 13.5, 3.9, 3.6, 1.7, 1.5, 2.2, W, 0.6);
  // doors (separate meshes, hinged at x = +-1.5): leaf spans 1.5 m
  R.doorL.abox([0, 0.02, -0.06], [1.5, 3.38, 0.06], W); R.doorR.abox([-1.5, 0.02, -0.06], [0, 3.38, 0.06], W);
  for (const [g, s] of [[R.doorL, 1], [R.doorR, -1]]) { g.cyl([s * 1.2, 1.7, 0.07], [s * 1.2, 1.7, 0.12], 0.09, hexL("#E2B84A"), 14); }
  // well (day scene)
  solidMode("well"); { const [x, y, z] = M.well; R.stone.cyl([x, 0, z], [x, 0.78, z], 0.62, hexL("#8C877E"), 20); for (const s of [-1, 1]) R.wood.cyl([x + s * 0.7, 0, z], [x + s * 0.7, 2.1, z], 0.07, hexL("#6A4A30"), 8); }
  solidMode(null); { const [x, y, z] = M.well; R.wood.cyl([x - 0.8, 2.0, z], [x + 0.8, 2.0, z], 0.06, hexL("#6A4A30"), 8); R.wood.cyl([x, 0.95, z], [x, 1.25, z], 0.16, hexL("#7A5638"), 12, 0.19); R.string.cyl([x, 1.25, z], [x, 2.0, z], 0.01, hexL("#3A2A20"), 4); }
  // lanterns: strings across the courtyard + big ones under the hall eave + gate
  const LAN = [];
  for (const z of [-1.5, 3.0, 7.5]) { const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20, x = -9.8 + u * 19.6; pts.push([x, 4.4 - Math.sin(u * Math.PI) * 0.7, z]); } R.string.tube(pts, 0.012, hexL("#2A1E1A"), 5);
    for (let k = 1; k < 6; k++) { const u = k / 6, x = -9.8 + u * 19.6, y = 4.4 - Math.sin(u * Math.PI) * 0.7 - 0.42; lanternGeo(R.lantern, R.gold, [x, y, z], 0.24); LAN.push([x, y, z]); } }
  for (const x of [-6.1, -3.15, 3.15, 6.1]) { R.string.cyl([x, 4.1, -5.2], [x, 3.8, -5.2], 0.012, hexL("#2A1E1A"), 4); lanternGeo(R.lantern, R.gold, [x, 3.45, -5.2], 0.34); LAN.push([x, 3.45, -5.2]); }
  for (const x of [-4.2, 4.2]) { R.string.cyl([x, 4.6, -9.5], [x, 3.95, -9.5], 0.012, hexL("#2A1E1A"), 4); lanternGeo(R.lantern, R.gold, [x, 3.6, -9.5], 0.34); LAN.push([x, 3.6, -9.5]); }
  for (const x of [-2.0, 2.0]) { lanternGeo(R.lantern, R.gold, [x, 3.05, 12.95], 0.3); LAN.push([x, 3.05, 12.95]); }
  return { ...R, lanterns: LAN };
}

// plum trees (blossoms sway in the wind) + pines/bamboo outside the walls
export function buildMansionTrees() {
  const bark = new Geo(), leaf = new Geo(), blossom = new Geo(); srand(19);
  for (const [x, z] of M.plums) { addSolid([x - 0.22, 0, z - 0.22], [x + 0.22, 2.2, z + 0.22], "tree");
    const top = [x + rr(-0.3, 0.3), 1.9, z + rr(-0.3, 0.3)]; bark.cyl([x, 0, z], top, 0.16, [1, 1, 1], 8, 0.1);
    for (let b = 0; b < 4; b++) { const e = [top[0] + rr(-1.4, 1.4), top[1] + rr(0.4, 1.4), top[2] + rr(-1.4, 1.4)]; bark.cyl(top, e, 0.07, [1, 1, 1], 6, 0.035); for (let k = 0; k < 5; k++) blossom.blob(V.add(e, [rr(-0.5, 0.5), rr(-0.3, 0.4), rr(-0.5, 0.5)]), rr(0.3, 0.5), hexL(["#F4A6C0", "#F7C6D6", "#E886A8"][k % 3]), { sub: 2, amp: 0.25, seed: rnd() * 40, colVar: 0.06 }); } }
  const greens = ["#2F5A2E", "#3E6A34", "#4A7A3A"].map(hexL);
  for (let i = 0; i < 70; i++) { let x, z; do { x = rr(-60, 60); z = rr(-50, 50); } while (x > -12.5 && x < 12.5 && z > -16 && z < 16 || (Math.abs(x) < 3 && z > 13)); const y = H(x, z) - 0.1, s = rr(0.9, 1.6);
    bark.cyl([x, y, z], [x, y + 1.2 * s, z], 0.17 * s, [1, 1, 1], 6, 0.12 * s); for (let k = 0; k < 4; k++) leaf.cyl([x, y + (1 + k * 1.1) * s, z], [x, y + (2.9 + k * 1.1) * s, z], (1.6 - k * 0.32) * s, greens[k % 3], 14, 0.02); }
  return { bark, leaf, blossom };
}
// distant misty mountains (a classic backdrop)
export function buildMountains() { const g = new Geo(); srand(77);
  for (let i = 0; i < 14; i++) { const a = rr(-1.2, 1.2) + (i % 2 ? Math.PI : 0), d = rr(170, 260); g.blob([Math.sin(a) * d, -10, -Math.cos(a) * d], rr(40, 75), hexL(["#5E7A86", "#6E8A92", "#4E6A78"][i % 3]), { sub: 3, amp: 0.3, sy: rr(1.0, 1.6), seed: i * 3.1, colVar: 0.04 }); }
  return g; }

// walkable ground: courtyard floor (0) inside the walls, terrain outside, plus walkable solid tops (platform, step)
export function mansionGroundAt(x, z, hint = 0, step = 0.45) {
  let y = (x > -10.2 && x < 10.2 && z > -14.2 && z < 13.7) || (Math.abs(x) < 1.7 && z >= 13.5 && z < 40) ? 0 : Math.max(0, H(x, z));
  for (const s of SOLIDS) if (x >= s.min[0] && x <= s.max[0] && z >= s.min[2] && z <= s.max[2] && s.max[1] <= hint + step && s.max[1] > y) y = s.max[1];
  return y;
}
