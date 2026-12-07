// ===== Minimal WebGL2 engine: math, meshes, shaders, shadow map, HDR post (bloom + DOF + ACES) =====

// ---------- seeded random / noise ----------
let _seed = 1;
function srand(s) { _seed = s >>> 0 || 1; }
function rnd() { _seed ^= _seed << 13; _seed >>>= 0; _seed ^= _seed >> 17; _seed ^= _seed << 5; _seed >>>= 0; return _seed / 4294967296; }
function rr(a, b) { return a + (b - a) * rnd(); }
function hash2(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, o = 4) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * vnoise(x * f, y * f); a *= 0.5; f *= 2; } return s; }
// ---------- vec / mat ----------
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
const M = {
  persp(fovy, asp, n, f) { const t = 1 / Math.tan(fovy / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); },
  ortho(l, r, b, t, n, f) { return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]); },
  look(e, c, up) {
    const z = V.norm(V.sub(e, c)), x = V.norm(V.cross(up, z)), y = V.cross(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]);
  },
  mul(a, b) { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; },
  ident() { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); },
  trs(t, ry = 0, s = 1) { const c = Math.cos(ry) * s, n = Math.sin(ry) * s; return new Float32Array([c, 0, -n, 0, 0, s, 0, 0, n, 0, c, 0, t[0], t[1], t[2], 1]); },
  rotZAt(p, a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, p[0] - c * p[0] + s * p[1], p[1] - s * p[0] - c * p[1], 0, 1]); },
};
function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
function lin(c) { return c.map(x => Math.pow(x, 2.2)); }
function hexL(h) { return lin(hex(h)); }

// ---------- solid registry: every box/cylinder/blob built while a tag is active becomes a collider (AABB) ----------
// Characters are pushed out of solids, stand on walkable tops (platforms), and the camera is never left inside one.
const SOLIDS = []; let _solidTag = null;
function solidMode(tag) { _solidTag = tag; }
function addSolid(min, max, tag = _solidTag || "manual") { const sx = max[0] - min[0], sy = max[1] - min[1], sz = max[2] - min[2];
  if (Math.max(sx, sz) < 0.08 && sy < 0.25) return; SOLIDS.push({ min: [...min], max: [...max], tag }); }
const _reg = (pts, pad = 0) => { if (!_solidTag) return; const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (const p of pts) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], p[k] - pad); mx[k] = Math.max(mx[k], p[k] + pad); } addSolid(mn, mx); };
// ---------- geometry builder ----------
class Geo {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  v(p, n, u, c) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.u.push(u[0], u[1]); this.c.push(c[0], c[1], c[2]); return this.p.length / 3 - 1; }
  tri(a, b, c) { this.i.push(a, b, c); }
  // oriented box: center, axes (unit), half sizes, colour, uv scale
  box(ctr, ax, h, col, us = 1) {
    if (_solidTag) { const cs = []; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) cs.push(V.add(ctr, V.add(V.mul(ax[0], a * h[0]), V.add(V.mul(ax[1], b * h[1]), V.mul(ax[2], c * h[2]))))); _reg(cs); }
    const faces = [[0, 1, 2], [1, 0, 2], [2, 0, 1]];
    for (const [ni, ui, vi] of faces) for (const sg of [1, -1]) {
      const N = V.mul(ax[ni], sg), U = ax[ui], W = ax[vi];
      const c0 = V.add(ctr, V.mul(N, h[ni]));
      const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => V.add(c0, V.add(V.mul(U, a * h[ui]), V.mul(W, b * h[vi]))));
      const uvs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [(a + 1) * h[ui] * us, (b + 1) * h[vi] * us]);
      const id = q.map((p, k) => this.v(p, N, uvs[k], col));
      const cr = V.dot(V.cross(V.sub(q[1], q[0]), V.sub(q[2], q[0])), N);
      if (cr > 0) { this.tri(id[0], id[1], id[2]); this.tri(id[0], id[2], id[3]); } else { this.tri(id[0], id[2], id[1]); this.tri(id[0], id[3], id[2]); }
    }
  }
  abox(min, max, col, us = 1) { const c = V.mul(V.add(min, max), 0.5), h = V.mul(V.sub(max, min), 0.5); this.box(c, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], h, col, us); }
  cyl(a, b, r, col, seg = 8, r2 = null, us = 1) {
    if (_solidTag) _reg([a, b], Math.max(r, r2 ?? r));
    r2 = r2 == null ? r : r2; const d = V.norm(V.sub(b, a)); const L = V.len(V.sub(b, a));
    const t = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; const x = V.norm(V.cross(d, t)), y = V.cross(d, x);
    const base = this.p.length / 3;
    for (let i = 0; i <= seg; i++) {
      const an = i / seg * Math.PI * 2, n = V.add(V.mul(x, Math.cos(an)), V.mul(y, Math.sin(an)));
      this.v(V.add(a, V.mul(n, r)), n, [i / seg * us * 2, 0], col); this.v(V.add(b, V.mul(n, r2)), n, [i / seg * us * 2, L * us], col);
    }
    for (let i = 0; i < seg; i++) { const k = base + i * 2; this.tri(k, k + 2, k + 1); this.tri(k + 1, k + 2, k + 3); }
    const cap = this.v(b, d, [0.5, 0.5], col); for (let i = 0; i < seg; i++) { this.tri(cap, base + i * 2 + 1, base + i * 2 + 3); }
  }
  // lumpy sphere (icosphere + noise), optional flattened bottom
  blob(ctr, r, col, opt = {}) {
    const { sub = 2, amp = 0.18, sy = 1, flat = -2, seed = 1, colVar = 0.08, smoothN = false } = opt;
    if (_solidTag) _reg([V.add(ctr, [-r * 0.85, Math.max(flat, -1) * r * sy, -r * 0.85]), V.add(ctr, [r * 0.85, r * sy * 0.9, r * 0.85])]);
    const t = (1 + Math.sqrt(5)) / 2;
    let vs = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(V.norm);
    let fs = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    for (let s = 0; s < sub; s++) {
      const mid = {}; const nf = [];
      const m = (a, b) => { const k = a < b ? a + "_" + b : b + "_" + a; if (mid[k] == null) { vs.push(V.norm(V.lerp(vs[a], vs[b], 0.5))); mid[k] = vs.length - 1; } return mid[k]; };
      for (const [a, b, c] of fs) { const ab = m(a, b), bc = m(b, c), ca = m(c, a); nf.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
      fs = nf;
    }
    const P = vs.map(v => { const n = vnoise(v[0] * 2.3 + seed * 7.1, v[1] * 2.3 + v[2] * 1.7 + seed); let k = 1 + (n - 0.5) * 2 * amp; let p = [v[0] * k, v[1] * k * sy, v[2] * k]; if (p[1] < flat) p[1] = flat + (p[1] - flat) * 0.15; return V.add(ctr, V.mul(p, r)); });
    for (const [a, b, c] of fs) {
      const n = V.norm(V.cross(V.sub(P[b], P[a]), V.sub(P[c], P[a])));
      const shade = 1 + (rnd() - 0.5) * colVar * 2; const cc = V.mul(col, shade);
      const sn = k => smoothN ? V.norm([vs[k][0], vs[k][1] / sy, vs[k][2]]) : n;
      const ia = this.v(P[a], sn(a), [P[a][0] * 0.3, P[a][1] * 0.3], cc), ib = this.v(P[b], sn(b), [P[b][0] * 0.3, P[b][2] * 0.3], cc), ic = this.v(P[c], sn(c), [P[c][2] * 0.3, P[c][1] * 0.3], cc);
      this.tri(ia, ib, ic);
    }
  }
  tube(pts, r, col, seg = 8, frameUp = null, sAttr = false) {
    // pts: array of points; uv.x = normalized arc length if sAttr
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + V.len(V.sub(pts[i], pts[i - 1])));
    const tot = L[L.length - 1]; const base = this.p.length / 3;
    for (let i = 0; i < pts.length; i++) {
      const T = V.norm(V.sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)]));
      const up = frameUp ? frameUp(i) : [0, 0, 1];
      const x = V.norm(V.cross(T, up)), y = V.cross(x, T);
      for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2; const n = V.add(V.mul(x, Math.cos(a)), V.mul(y, Math.sin(a))); this.v(V.add(pts[i], V.mul(n, r)), n, [sAttr ? L[i] / tot : L[i] * 0.5, j / seg], col); }
    }
    for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < seg; j++) { const a = base + i * (seg + 1) + j, b = a + seg + 1; this.tri(a, b, a + 1); this.tri(a + 1, b, b + 1); }
  }
}


export { srand, rnd, rr, hash2, vnoise, fbm, V, M, hex, lin, hexL, Geo, SOLIDS, solidMode, addSolid };
