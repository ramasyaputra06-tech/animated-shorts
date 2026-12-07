import { V, hexL, Geo, srand, rr } from '../lib/geo.js';
// ===== Movable props built in local coordinates (x forward, y up from rail top) =====

// A cartoon steam locomotive + one open carriage. Front buffer at x = 0, train extends towards -x.
export function buildTrain(body, trim) {
  const B = hexL(body), T = hexL(trim), dark = hexL("#2A2428"), red = hexL("#B8302E"), brass = hexL("#D9A441");
  const paint = new Geo(), metal = new Geo(), wheel = new Geo(), glass = new Geo();
  // --- locomotive ---
  metal.abox([-4.4, 0.36, -0.72], [0, 0.62, 0.72], dark);
  paint.abox([-0.02, 0.32, -0.86], [0.12, 0.62, 0.86], red);
  for (const z of [-0.6, 0.6]) metal.cyl([0.12, 0.47, z], [0.3, 0.47, z], 0.09, dark, 8, 0.11);
  paint.cyl([-0.35, 1.18, 0], [-2.95, 1.18, 0], 0.56, B, 16);
  metal.cyl([-0.1, 1.18, 0], [-0.4, 1.18, 0], 0.6, dark, 16);
  for (const x of [-0.9, -1.9, -2.8]) metal.cyl([x - 0.04, 1.18, 0], [x + 0.04, 1.18, 0], 0.58, brass, 16);
  metal.cyl([-0.62, 1.6, 0], [-0.62, 2.25, 0], 0.17, dark, 12, 0.2); metal.cyl([-0.62, 2.25, 0], [-0.62, 2.52, 0], 0.2, dark, 12, 0.3);
  metal.blob([-1.75, 1.72, 0], 0.26, brass, { sub: 3, amp: 0.0, sy: 0.9, flat: -0.2, colVar: 0, smoothN: true });
  metal.blob([-0.08, 1.88, 0], 0.15, hexL("#F3EBDD"), { sub: 3, amp: 0, colVar: 0, smoothN: true });
  paint.abox([-4.35, 0.62, -0.88], [-2.85, 2.5, 0.88], B);
  paint.abox([-4.5, 2.5, -1.0], [-2.7, 2.64, 1.0], T);
  for (const z of [-0.89, 0.89]) glass.abox([-3.95, 1.65, z - 0.02], [-3.25, 2.25, z + 0.02], hexL("#2C3A55"));
  paint.abox([-4.36, 0.9, -0.9], [-2.84, 1.05, 0.9], T);
  for (let z = -0.6; z <= 0.61; z += 0.2) metal.cyl([0.55, 0.06, z], [0.0, 0.62, z * 0.9], 0.035, red, 5);
  // drive wheels + rods
  const W = (x, r, z) => { wheel.cyl([x, r, z - 0.07], [x, r, z + 0.07], r, red, 18); wheel.cyl([x, r, z + 0.07 * Math.sign(z)], [x, r, z + 0.1 * Math.sign(z)], r * 0.32, brass, 10); };
  for (const s of [-1, 1]) { W(-0.45, 0.26, s * 0.78); for (const x of [-1.25, -2.2, -3.15]) W(x, 0.42, s * 0.78); metal.abox([-3.2, 0.36, s * 0.9 - 0.03], [-1.2, 0.46, s * 0.9 + 0.03], hexL("#9A9690")); }
  // --- carriage ---
  metal.abox([-8.8, 0.36, -0.75], [-4.75, 0.62, 0.75], dark); metal.cyl([-4.75, 0.48, 0], [-4.4, 0.48, 0], 0.06, dark, 6);
  paint.abox([-8.7, 0.62, -0.9], [-4.85, 0.74, 0.9], T);
  for (const s of [-1, 1]) paint.abox([-8.7, 0.74, s * 0.9 - (s > 0 ? 0.1 : 0)], [-4.85, 1.45, s * 0.9 + (s < 0 ? 0.1 : 0)], B);
  paint.abox([-8.7, 0.74, -0.9], [-8.6, 1.45, 0.9], B); paint.abox([-4.95, 0.74, -0.9], [-4.85, 1.45, 0.9], B);
  for (const s of [-1, 1]) paint.abox([-8.72, 1.32, s * 0.9 - 0.12], [-4.83, 1.47, s * 0.9 + 0.12], T);
  for (const s of [-1, 1]) for (const x of [-5.35, -5.95, -7.6, -8.2]) W(x, 0.3, s * 0.78);
  return { paint, metal, wheel, glass, len: 8.8, seats: [-6.0, -7.6], floorY: 0.74 };
}
// Glass jar, lid and kettle for the "stuck jar lid" analogy (local origin at the base centre)
export function buildJar() {
  const jar = new Geo(), lid = new Geo(), kettle = new Geo();
  jar.cyl([0, 0, 0], [0, 0.26, 0], 0.115, hexL("#BFE3DA"), 20); jar.cyl([0, 0.26, 0], [0, 0.29, 0], 0.115, hexL("#BFE3DA"), 20, 0.1);
  jar.cyl([0, 0.08, 0], [0, 0.17, 0], 0.118, hexL("#F3EBDD"), 20);
  jar.cyl([0, 0.115, 0], [0, 0.135, 0], 0.119, hexL("#C8342F"), 20);
  lid.cyl([0, 0, 0], [0, 0.05, 0], 0.125, hexL("#C8342F"), 24); lid.cyl([0, 0.05, 0], [0, 0.055, 0], 0.11, hexL("#E8574A"), 24);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; lid.abox([Math.cos(a) * 0.125 - 0.008, 0.005, Math.sin(a) * 0.125 - 0.008], [Math.cos(a) * 0.125 + 0.008, 0.045, Math.sin(a) * 0.125 + 0.008], hexL("#8E2A22")); }
  kettle.blob([0, 0, 0], 0.17, hexL("#D9A441"), { sub: 4, amp: 0.0, sy: 0.78, flat: -0.6, colVar: 0, smoothN: true });
  kettle.cyl([0.12, -0.02, 0], [0.3, 0.12, 0], 0.035, hexL("#D9A441"), 8, 0.022);
  const hp = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; hp.push([-0.12 * Math.cos(a), 0.12 + 0.12 * Math.sin(a), 0]); } kettle.tube(hp, 0.02, hexL("#2F2733"), 6);
  kettle.blob([0, 0.14, 0], 0.035, hexL("#2F2733"), { sub: 3, amp: 0, colVar: 0, smoothN: true });
  return { jar, lid, kettle, spout: [0.3, 0.12, 0] };
}
