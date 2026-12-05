// 2D stick-figure puppet v3: thick bean body, thin sticks, shading, physics-driven transforms, nervous acting.
export type Look = {
  skin: string; body: string; outfit?: "suit" | "leather" | "blazer" | "hoodie" | "shirt"; tie?: string; shirt?: string;
  hair?: "none" | "short" | "bob" | "swept" | "grey" | "long" | "ponytail" | "bun" | "curly" | "afro" | "spiky" | "mohawk" | "braids" | "topknot";
  eyes?: "round" | "big" | "small" | "narrow" | "lashes" | "sleepy" | "wide"; iris?: string /* coloured iris ring */; beard?: "none" | "full" | "goatee" | "mustache" | "stubble" | "chin"; beardColor?: string;
  acc?: ("earring" | "necklace" | "headband" | "feather" | "flower" | "freckles" | "facepaint" | "bone" | "scar" | "nosering" | "beads")[]; accColor?: string; hairColor?: string; glasses?: boolean; badge?: string; hat?: string; shoe?: string;
  bandage?: boolean /* head wrapped in bandages */; headdress?: "nemes" | "pschent" | "khepresh" | "veil" | "turban" | "helmet" | "brodie" | "pickel" | "cap" | "tophat" | "kepi" | "bicorne" | "straw" | "wizard" | "hood"; collar?: string /* broad Egyptian collar main colour */; headColor?: string;
};
export type Arms = "down" | "up" | "hold" | "point" | "head" | "chest" | "box" | "shrug";
export type Pose = {
  t: number; walk?: number /* phase radians */; speed?: number /* 0..1 stride amplitude */; mood?: "grin" | "smile" | "shock" | "deadpan" | "worry" | "angry" | "laugh" | "gulp" | "cunning" | "strain" | "disgust" | "tired" | "proud" | "terrified" | "frustrated" | "doubt";
  arms?: Arms; armK?: number; armR?: [number, number]; armL?: [number, number]; armRK?: number; armLK?: number; /* IK hand targets in puppet-height units: x from body centre (screen right +), y from feet up */ nerv?: number; sweat?: number; squash?: number; tilt?: number; lookX?: number; flip?: boolean; hunch?: number; air?: number; lookY?: number /* +1 = pupils up */; juice?: number /* 0..1 yellow sheen + drips on face */; blind?: number /* 0..1 sleep-mask over the eyes (can't see) */; front?: "both" | "R" | "L" /* arms drawn IN FRONT of the body (holding things, hand-in-hand) */; mood2?: Pose["mood"]; moodK?: number /* smooth blend mood -> mood2 */; face?: Partial<Face> /* fine expression override */; talk?: number /* 0..1 mouth flaps */; lean?: number /* upper-body lean (rad) */; headTilt?: number; gripR?: number; gripL?: number /* 0 open hand .. 1 fist */; soot?: number /* 0..1 burn/soot smudges + torn sleeve */; ears?: number /* 0..1 ringing-ear wave lines */; holdR?: Held; holdL?: Held /* prop gripped IN the hand: drawn between palm and fingers, so it never floats or clips */; item?: { kind: "book" | "paper" | "box" | "bag"; color?: string; label?: string; w?: number; h?: number } /* prop held in the front hands, drawn on the puppet */;
};
export type Held = { kind: "dagger" | "lantern" | "cup" | "torch" | "scroll" | "spear" | "case" | "hanko" | "paper" | "chalk" | "shield" | "bucket" | "rope" | "sword" | "rifle" | "bill" | "sign"; angle?: number /* rad, 0 = up */; color?: string; t?: number };
export const INK = "#0b0d1a";
// v4 continuous face: every expression is a point in this space, so moods blend smoothly frame by frame
export type Face = { browY: number; browTilt: number; eye: number; lid: number; pupil: number; open: number; smile: number; teeth: number; wide: number };
export const FACES: Record<string, Face> = {
  smile: { browY: 0.1, browTilt: 0, eye: 1, lid: 0.05, pupil: 1, open: 0.12, smile: 0.8, teeth: 0.3, wide: 1 },
  grin: { browY: 0.25, browTilt: 0.1, eye: 0.35, lid: 0, pupil: 1, open: 0.45, smile: 1, teeth: 1, wide: 1.15 },
  laugh: { browY: 0.45, browTilt: 0.2, eye: 0.2, lid: 0, pupil: 1, open: 1, smile: 1, teeth: 1, wide: 1.2 },
  shock: { browY: 1, browTilt: 0.35, eye: 1.55, lid: 0, pupil: 0.6, open: 1, smile: -0.15, teeth: 0, wide: 0.62 },
  worry: { browY: 0.45, browTilt: 1, eye: 1.05, lid: 0.12, pupil: 0.9, open: 0.2, smile: -0.6, teeth: 0, wide: 0.85 },
  gulp: { browY: 0.5, browTilt: 1, eye: 1.15, lid: 0.05, pupil: 0.8, open: 0.35, smile: -0.3, teeth: 0, wide: 0.5 },
  angry: { browY: -0.35, browTilt: -1, eye: 0.85, lid: 0.35, pupil: 1, open: 0.35, smile: -0.75, teeth: 1, wide: 1.05 },
  deadpan: { browY: -0.05, browTilt: 0, eye: 0.85, lid: 0.45, pupil: 1, open: 0, smile: 0, teeth: 0, wide: 0.8 },
  cunning: { browY: -0.1, browTilt: -0.7, eye: 0.9, lid: 0.42, pupil: 1, open: 0.08, smile: 0.62, teeth: 0.2, wide: 0.95 },
  strain: { browY: -0.3, browTilt: -0.9, eye: 0.6, lid: 0.5, pupil: 1, open: 0.32, smile: -0.35, teeth: 1, wide: 1.15 },
  disgust: { browY: 0.05, browTilt: 0.55, eye: 0.8, lid: 0.38, pupil: 1, open: 0.18, smile: -0.7, teeth: 0.4, wide: 0.75 },
  tired: { browY: 0.25, browTilt: 0.6, eye: 0.85, lid: 0.6, pupil: 1, open: 0.3, smile: -0.35, teeth: 0, wide: 0.7 },
  proud: { browY: 0.15, browTilt: -0.2, eye: 0.9, lid: 0.3, pupil: 1, open: 0.1, smile: 0.7, teeth: 0.5, wide: 1.05 },
  terrified: { browY: 1, browTilt: 1, eye: 1.65, lid: 0, pupil: 0.5, open: 0.85, smile: -0.7, teeth: 0.5, wide: 0.7 },
  frustrated: { browY: -0.2, browTilt: -0.6, eye: 0.85, lid: 0.3, pupil: 1, open: 0.15, smile: -0.55, teeth: 0.2, wide: 0.9 },
  doubt: { browY: 0.35, browTilt: 0.35, eye: 0.95, lid: 0.25, pupil: 1, open: 0.12, smile: -0.25, teeth: 0, wide: 0.7 },
};
export const faceOf = (p: { mood?: string; mood2?: string; moodK?: number; face?: Partial<Face> }): Face => {
  const a = FACES[p.mood ?? "smile"] ?? FACES.smile, b = FACES[p.mood2 ?? p.mood ?? "smile"] ?? a, k = Math.max(0, Math.min(1, p.moodK ?? 0)), e = k * k * (3 - 2 * k);
  const f = {} as Face; (Object.keys(a) as (keyof Face)[]).forEach((n) => { f[n] = a[n] + (b[n] - a[n]) * e; }); return { ...f, ...(p.face ?? {}) };
};
const sh = (c: CanvasRenderingContext2D, color: string, f: () => void) => { c.save(); f(); c.restore(); };
export function drawPuppet(c: CanvasRenderingContext2D, W: number, H: number, look: Look, p: Pose) {
  c.clearRect(0, 0, W, H); c.save();
  const S = W / 400, cx = W / 2, feetY = H * 0.983, nerv = p.nerv ?? 0;
  const sq = p.squash ?? 0, tilt = p.tilt ?? 0;
  if (p.flip) { c.translate(W, 0); c.scale(-1, 1); }
  // shiver: whole-body jitter
  const jx = nerv > 0.5 ? Math.sin(p.t * 2.9) * 1.6 * S * (nerv - 0.5) * 2 : 0, jy = 0;
  c.translate(cx + jx, feetY + jy); c.rotate(tilt); c.scale(1 - sq * 0.55, 1 + sq); c.translate(-cx, -feetY);
  c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = INK;
  const w = p.walk, amp = p.speed ?? 0, moving = w !== undefined && amp > 0;
  const breath = Math.sin(p.t * 0.12) * 0.012, hunch = p.hunch ?? 0;
  const bodyTopBase = H * 0.47, bodyH = H * 0.27 * (1 + breath), bodyW = W * 0.48;
  const bob = moving ? (0.5 - 0.5 * Math.cos(2 * w! + Math.PI)) * 10 * S * Math.min(1, amp) : 0;
  const bodyTop = bodyTopBase - bob + hunch * 8 * S;
  const shoe = look.shoe ?? INK;
  // legs (v4: thigh + shin with a real knee, foot rolls with the step)
  const ik2 = (ax: number, ay: number, bx: number, by: number, l1: number, l2: number, out: number) => { // returns joint position, bending toward `out` (+1 = screen right)
    let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1e-3; const k = d > (l1 + l2) * 0.995 ? d / ((l1 + l2) * 0.995) : 1; l1 *= k; l2 *= k;
    const ca = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))), A = Math.acos(ca), base = Math.atan2(dy, dx);
    const j1: [number, number] = [ax + Math.cos(base + A) * l1, ay + Math.sin(base + A) * l1], j2: [number, number] = [ax + Math.cos(base - A) * l1, ay + Math.sin(base - A) * l1];
    return (j1[0] - j2[0]) * out >= 0 ? j1 : j2;
  };
  // v5 human walk: stance (60%) foot planted & sliding back at ground speed, swing (40%) foot lifts and reaches forward,
  // heel-strike toe-up, push-off heel-up, knees bend FORWARD, hips narrow while walking
  const Lleg = (feetY - 12 * S - (bodyTopBase + H * 0.27 - 8 * S)) * 0.52;
  for (const s of [-1, 1]) {
    let fx: number, fy: number, roll = 0; const hipX = cx + s * (moving ? 12 : 24) * S, y0 = bodyTop + bodyH - 8 * S;
    if (moving) {
      const u = (((w! + (s > 0 ? Math.PI : 0)) / (Math.PI * 2)) % 1 + 1) % 1, R = 58 * S;
      if (u < 0.6) { const v = u / 0.6; fx = hipX + R - 2 * R * v; fy = feetY - 12 * S; roll = v < 0.15 ? -0.35 * (1 - v / 0.15) : v > 0.8 ? 0.45 * ((v - 0.8) / 0.2) : 0; if (v > 0.8) fy -= 10 * S * ((v - 0.8) / 0.2); }
      else { const v = (u - 0.6) / 0.4, e = v * v * (3 - 2 * v); fx = hipX - R + 2 * R * e; fy = feetY - 12 * S - Math.sin(Math.PI * Math.min(1, v * 1.15)) * 34 * S * Math.min(1, amp + 0.3) - (1 - v) * 10 * S * (v < 0.3 ? 1 : 0); roll = v < 0.5 ? 0.45 - 0.9 * v : -0.25 * ((v - 0.5) / 0.5); }
    } else { fx = hipX + s * 0 + (p.air ? s * 10 * S : 0); fy = feetY - 12 * S - (p.air ?? 0) * 30 * S; }
    const knee = ik2(hipX, y0, fx, fy, Lleg, Lleg, moving ? 1 : s);
    c.lineWidth = 10 * S; c.beginPath(); c.moveTo(hipX, y0); c.lineTo(knee[0], knee[1]); c.lineTo(fx, fy); c.stroke();
    // shoe pivots around the ball of the foot (toe forward = +x)
    c.save(); c.translate(fx, fy + 6 * S); c.rotate(roll); c.fillStyle = shoe; c.lineWidth = 5 * S; c.beginPath(); c.ellipse(10 * S, 0, 21 * S, 10 * S, 0, 0, 7); c.fill(); c.stroke(); c.restore();
  }
  // upper body lean + idle sway (everything above the hips)
  const leanA = (p.lean ?? 0) + Math.sin(p.t * 0.05) * 0.012 + (moving ? 0.06 * Math.min(1, amp) + Math.sin(2 * w!) * 0.012 : 0);
  c.save(); c.translate(cx, bodyTop + bodyH); c.rotate(leanA); c.translate(-cx, -(bodyTop + bodyH));
  // arms
  const mode = p.arms ?? "down", ak = p.armK ?? 1;
  const hr = W * 0.275;
  const hyBase = bodyTop - hr * 0.5, hxBase = cx + hunch * 14 * S;
  const hands: Record<number, [number, number]> = {};
  const isFront = (s: number) => p.front === "both" || (p.front === "R" && s > 0) || (p.front === "L" && s < 0);
  const drawArm = (s: number) => {
    const swing = moving ? Math.cos(w! + (s > 0 ? 0 : Math.PI)) * 22 * S * Math.min(1, amp + 0.2) : 0;
    const sx = cx + s * bodyW * 0.46, sy = bodyTop + bodyH * 0.22;
    let ex = sx + s * (moving ? 22 : 38) * S + swing * 1.4, ey = bodyTop + bodyH * 0.85 - Math.abs(swing) * 0.35, bend = 12 * S;
    const tremble = nerv ? Math.sin(p.t * 3.1 + s) * 5 * S * nerv : 0;
    const target = (tx: number, ty: number) => { ex = ex + (tx - ex) * ak; ey = ey + (ty - ey) * ak; };
    if (mode === "up") target(sx + s * 20 * S, sy - 118 * S);
    if (mode === "head") { target(hxBase + s * hr * 0.98, hyBase + hr * 0.05); bend = 40 * S; }
    if (mode === "chest") target(cx + s * 14 * S, bodyTop + bodyH * 0.38);
    if (mode === "hold") target(cx + s * 30 * S, bodyTop + bodyH * 0.5);
    if (mode === "box") target(cx + s * 52 * S, bodyTop + bodyH * 0.6);
    if (mode === "shrug") target(sx + s * 52 * S, sy + 24 * S);
    if (mode === "point" && s > 0) target(sx + 120 * S, sy - 14 * S);
    const ik = s > 0 ? p.armR : p.armL, ikK = s > 0 ? (p.armRK ?? 1) : (p.armLK ?? 1);
    if (ik) { const tx = cx + ik[0] * H, ty = (0.983 - ik[1]) * H; ex = ex + (tx - ex) * ikK; ey = ey + (ty - ey) * ikK; bend = 14 * S; }
    ex += tremble; ey += tremble * 0.6;
    void bend; const el = ik2(sx, sy, ex, ey, 54 * S, 53 * S, s);
    c.lineWidth = 10 * S; c.beginPath(); c.moveTo(sx, sy); c.lineTo(el[0], el[1]); c.stroke(); c.lineWidth = 9 * S; c.beginPath(); c.moveTo(el[0], el[1]); c.lineTo(ex, ey); c.stroke();
    // hand: palm + thumb, fingers open or curled (grip) along the forearm direction
    const g = Math.max(0, Math.min(1, (s > 0 ? p.gripR : p.gripL) ?? ((s > 0 ? p.holdR : p.holdL) ? 1 : ik && isFront(s) ? 0.85 : 0.25))), fa = Math.atan2(ey - el[1], ex - el[0]);
    const held = s > 0 ? p.holdR : p.holdL;
    const drawHeld = (hd: Held) => { c.save(); c.translate(ex, ey); c.rotate(hd.angle ?? 0); c.scale(1.5, 1.5); c.lineWidth = 5 * S; c.strokeStyle = INK;
      if (hd.kind === "dagger") { c.fillStyle = "#5a3a22"; c.fillRect(-6 * S, -10 * S, 12 * S, 34 * S); c.strokeRect(-6 * S, -10 * S, 12 * S, 34 * S); c.fillStyle = "#e8b830"; c.fillRect(-20 * S, -18 * S, 40 * S, 9 * S); c.strokeRect(-20 * S, -18 * S, 40 * S, 9 * S);
        c.fillStyle = "#e6ecf4"; c.beginPath(); c.moveTo(-10 * S, -18 * S); c.lineTo(0, -120 * S); c.lineTo(10 * S, -18 * S); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 3 * S; c.beginPath(); c.moveTo(-3 * S, -24 * S); c.lineTo(-1 * S, -100 * S); c.stroke(); }
      else if (hd.kind === "torch" || hd.kind === "spear") { c.fillStyle = "#7a5232"; c.fillRect(-6 * S, -110 * S, 12 * S, 170 * S); c.strokeRect(-6 * S, -110 * S, 12 * S, 170 * S);
        if (hd.kind === "spear") { c.fillStyle = "#dfe6ef"; c.beginPath(); c.moveTo(-12 * S, -110 * S); c.lineTo(0, -160 * S); c.lineTo(12 * S, -110 * S); c.closePath(); c.fill(); c.stroke(); }
        else { const ft = hd.t ?? 0; const gr = c.createRadialGradient(0, -128 * S, 2, 0, -128 * S, 34 * S); gr.addColorStop(0, "#fff6c0"); gr.addColorStop(0.5, "#ffa020"); gr.addColorStop(1, "rgba(255,60,0,0)"); c.fillStyle = gr; c.beginPath(); c.moveTo(0, (-170 - 8 * Math.sin(ft * 0.6)) * S); c.quadraticCurveTo(30 * S, -120 * S, 0, -104 * S); c.quadraticCurveTo(-30 * S, -120 * S, 0, (-170 - 8 * Math.sin(ft * 0.6)) * S); c.fill(); } }
      else if (hd.kind === "lantern") { c.beginPath(); c.moveTo(0, -4 * S); c.lineTo(0, 16 * S); c.stroke(); c.fillStyle = hd.color ?? "#ffd36a"; c.fillRect(-18 * S, 16 * S, 36 * S, 44 * S); c.strokeRect(-18 * S, 16 * S, 36 * S, 44 * S); c.fillStyle = "#2b2218"; c.fillRect(-22 * S, 12 * S, 44 * S, 8 * S); c.fillRect(-22 * S, 58 * S, 44 * S, 7 * S); }
      else if (hd.kind === "cup") { c.fillStyle = hd.color ?? "#c9a24a"; c.beginPath(); c.moveTo(-18 * S, -36 * S); c.lineTo(18 * S, -36 * S); c.lineTo(10 * S, 6 * S); c.lineTo(-10 * S, 6 * S); c.closePath(); c.fill(); c.stroke(); c.fillRect(-4 * S, 6 * S, 8 * S, 14 * S); }
      else if (hd.kind === "case") { c.beginPath(); c.moveTo(-9 * S, 4 * S); c.lineTo(-9 * S, -4 * S); c.lineTo(9 * S, -4 * S); c.lineTo(9 * S, 4 * S); c.stroke(); c.fillStyle = hd.color ?? "#6b3f22"; c.beginPath(); c.roundRect(-34 * S, 4 * S, 68 * S, 46 * S, 6 * S); c.fill(); c.stroke(); c.fillStyle = "#c9a24a"; c.fillRect(-4 * S, 10 * S, 8 * S, 8 * S); }
      else if (hd.kind === "hanko") { c.fillStyle = "#e8d3a8"; c.fillRect(-6 * S, -28 * S, 12 * S, 30 * S); c.strokeRect(-6 * S, -28 * S, 12 * S, 30 * S); c.fillStyle = "#c0262e"; c.fillRect(-7 * S, -32 * S, 14 * S, 6 * S); }
      else if (hd.kind === "paper") { c.fillStyle = "#f7f1dc"; c.fillRect(-4 * S, -46 * S, 40 * S, 52 * S); c.strokeRect(-4 * S, -46 * S, 40 * S, 52 * S); c.strokeStyle = "rgba(40,40,60,.6)"; c.lineWidth = 2 * S; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(2 * S, (-38 + k * 9) * S); c.lineTo(30 * S, (-38 + k * 9) * S); c.stroke(); } }
      else if (hd.kind === "shield") { c.fillStyle = hd.color ?? "#8a1c2a"; c.beginPath(); c.arc(0, 0, 46 * S, 0, 7); c.fill(); c.stroke(); c.strokeStyle = "#e8b830"; c.lineWidth = 6 * S; c.beginPath(); c.arc(0, 0, 38 * S, 0, 7); c.stroke(); c.beginPath(); c.moveTo(0, -28 * S); c.lineTo(0, 28 * S); c.moveTo(-28 * S, 0); c.lineTo(28 * S, 0); c.stroke(); c.fillStyle = "#e8b830"; c.beginPath(); c.arc(0, 0, 8 * S, 0, 7); c.fill(); }
      else if (hd.kind === "bucket") { c.beginPath(); c.arc(0, 8 * S, 16 * S, Math.PI, 0); c.stroke(); c.fillStyle = hd.color ?? "#8a6a42"; c.beginPath(); c.moveTo(-20 * S, 8 * S); c.lineTo(20 * S, 8 * S); c.lineTo(15 * S, 46 * S); c.lineTo(-15 * S, 46 * S); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#f2e6c4"; c.fillRect(-18 * S, 8 * S, 36 * S, 7 * S); }
      else if (hd.kind === "rope") { c.strokeStyle = "#c9a878"; c.lineWidth = 9 * S; c.beginPath(); c.moveTo(-10 * S, 0); c.lineTo(160 * S, -30 * S); c.stroke(); c.strokeStyle = "rgba(90,60,30,.6)"; c.lineWidth = 2 * S; for (let k = 0; k < 10; k++) { c.beginPath(); c.moveTo(k * 16 * S - 6 * S, -k * 3 * S - 4 * S); c.lineTo(k * 16 * S + 2 * S, -k * 3 * S + 4 * S); c.stroke(); } }
      else if (hd.kind === "sword") { c.fillStyle = "#5a3a22"; c.fillRect(-5 * S, -6 * S, 10 * S, 30 * S); c.strokeRect(-5 * S, -6 * S, 10 * S, 30 * S); c.fillStyle = "#e8b830"; c.fillRect(-18 * S, -12 * S, 36 * S, 8 * S); c.fillStyle = "#e6ecf4"; c.beginPath(); c.moveTo(-7 * S, -12 * S); c.quadraticCurveTo(-14 * S, -80 * S, 6 * S, -140 * S); c.quadraticCurveTo(8 * S, -80 * S, 7 * S, -12 * S); c.closePath(); c.fill(); c.stroke(); }
      else if (hd.kind === "rifle") { c.fillStyle = "#6a4426"; c.beginPath(); c.moveTo(-10 * S, 40 * S); c.lineTo(10 * S, 40 * S); c.lineTo(8 * S, -10 * S); c.lineTo(-6 * S, -10 * S); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#3a3d44"; c.fillRect(-4 * S, -150 * S, 8 * S, 145 * S); c.strokeRect(-4 * S, -150 * S, 8 * S, 145 * S); c.fillStyle = "#6a4426"; c.fillRect(-7 * S, -70 * S, 14 * S, 60 * S); c.strokeRect(-7 * S, -70 * S, 14 * S, 60 * S); if ((hd.t ?? 0) > 0) { c.fillStyle = `rgba(255,220,90,${hd.t})`; c.beginPath(); c.moveTo(0, -150 * S); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k - 4.5) * 0.28, r = (k % 2 ? 40 : 95) * S * (hd.t ?? 0); c.lineTo(Math.cos(a) * r, -150 * S + Math.sin(a) * r); } c.closePath(); c.fill(); } }
      else if (hd.kind === "bill") { c.fillStyle = hd.color ?? "#9cc68a"; c.fillRect(-6 * S, -40 * S, 70 * S, 36 * S); c.strokeRect(-6 * S, -40 * S, 70 * S, 36 * S); c.fillStyle = "#3d6a32"; c.font = `900 ${26 * S}px sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("$", 29 * S, -21 * S); c.strokeStyle = "rgba(60,100,50,.6)"; c.strokeRect(0, -35 * S, 58 * S, 26 * S); c.strokeStyle = INK; }
      else if (hd.kind === "sign") { c.fillStyle = "#7a5232"; c.fillRect(-5 * S, -120 * S, 10 * S, 140 * S); c.strokeRect(-5 * S, -120 * S, 10 * S, 140 * S); c.fillStyle = hd.color ?? "#f7f1dc"; c.fillRect(-70 * S, -190 * S, 140 * S, 80 * S); c.strokeRect(-70 * S, -190 * S, 140 * S, 80 * S); c.fillStyle = "#c0262e"; c.font = `900 ${50 * S}px sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("$100", 0, -150 * S); }
      else if (hd.kind === "chalk") { c.fillStyle = "#fff"; c.fillRect(-3 * S, -16 * S, 6 * S, 16 * S); c.strokeRect(-3 * S, -16 * S, 6 * S, 16 * S); }
      else { c.fillStyle = hd.color ?? "#f2e6c4"; c.fillRect(-30 * S, -14 * S, 60 * S, 28 * S); c.strokeRect(-30 * S, -14 * S, 60 * S, 28 * S); c.fillStyle = "#c9b48a"; c.beginPath(); c.arc(-30 * S, 0, 14 * S, 0, 7); c.arc(30 * S, 0, 14 * S, 0, 7); c.fill(); c.stroke(); }
      c.restore(); };
    if (held) drawHeld(held);
    c.fillStyle = INK; c.save(); c.translate(ex, ey); c.rotate(fa);
    if (g > 0.5) { c.beginPath(); c.arc(2 * S, 0, 14 * S, 0, 7); c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 2.5 * S; c.beginPath(); c.arc(4 * S, 0, 9 * S, -1.0, 1.0); c.stroke(); }
    else { c.beginPath(); c.ellipse(6 * S, 0, 17 * S, 12 * S, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(1 * S, -s * 12 * S, 8 * S, 5 * S, -s * 0.9, 0, 7); c.fill(); }
    c.restore(); c.strokeStyle = INK;
    if (held && g > 0.5) { c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 2 * S; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(ex - 9 * S, ey + k * 5 * S); c.lineTo(ex + 9 * S, ey + k * 5 * S); c.stroke(); } c.strokeStyle = INK; }
    hands[s] = [ex, ey];
  };
  for (const s of [-1, 1]) if (!isFront(s)) drawArm(s);
  // torso
  const torso = () => { c.beginPath(); c.moveTo(cx - bodyW / 2, bodyTop + 26 * S); c.quadraticCurveTo(cx - bodyW / 2 - 10 * S, bodyTop + bodyH * 0.9, cx, bodyTop + bodyH); c.quadraticCurveTo(cx + bodyW / 2 + 10 * S, bodyTop + bodyH * 0.9, cx + bodyW / 2, bodyTop + 26 * S); c.quadraticCurveTo(cx, bodyTop - 16 * S, cx - bodyW / 2, bodyTop + 26 * S); };
  c.lineWidth = 10 * S; c.fillStyle = look.body; torso(); c.fill();
  c.save(); torso(); c.clip();
  const o = look.outfit ?? "shirt"; c.lineWidth = 6 * S;
  if (o === "suit" || o === "blazer") {
    c.fillStyle = look.shirt ?? "#f4f4f4"; c.beginPath(); c.moveTo(cx - 28 * S, bodyTop - 4 * S); c.lineTo(cx + 28 * S, bodyTop - 4 * S); c.lineTo(cx, bodyTop + bodyH * 0.64); c.closePath(); c.fill(); c.stroke();
    if (look.tie && o === "suit") { const sway = Math.sin(p.t * 0.2) * 3 * S + (moving ? Math.sin(w!) * 5 * S : 0); c.fillStyle = look.tie; c.beginPath(); c.moveTo(cx, bodyTop + 8 * S); c.lineTo(cx + 14 * S, bodyTop + 34 * S); c.lineTo(cx + sway, bodyTop + bodyH * 0.74); c.lineTo(cx - 14 * S, bodyTop + 34 * S); c.closePath(); c.fill(); c.stroke(); }
    c.beginPath(); c.moveTo(cx - 40 * S, bodyTop - 6 * S); c.lineTo(cx, bodyTop + bodyH * 0.68); c.lineTo(cx + 40 * S, bodyTop - 6 * S); c.stroke();
    c.fillStyle = INK; for (const k of [0.8, 0.92]) { c.beginPath(); c.arc(cx, bodyTop + bodyH * k, 4.5 * S, 0, 7); c.fill(); }
    c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(cx - bodyW * 0.35, bodyTop + bodyH * 0.35, 18 * S, 6 * S); // pocket square
  } else if (o === "leather") {
    c.fillStyle = "#eceef5"; c.beginPath(); c.moveTo(cx - 30 * S, bodyTop - 4 * S); c.lineTo(cx + 30 * S, bodyTop - 4 * S); c.lineTo(cx, bodyTop + bodyH * 0.58); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#3a3d4a";
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * 44 * S, bodyTop - 8 * S); c.lineTo(cx + s * 7 * S, bodyTop + 22 * S); c.lineTo(cx + s * 11 * S, bodyTop + bodyH + 6); c.lineTo(cx + s * bodyW, bodyTop + bodyH); c.closePath(); c.fill(); c.stroke(); }
    c.strokeStyle = "#9aa0b8"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx - 8 * S, bodyTop + bodyH * 0.45); c.lineTo(cx - 12 * S, bodyTop + bodyH * 0.95); c.moveTo(cx + 8 * S, bodyTop + bodyH * 0.45); c.lineTo(cx + 12 * S, bodyTop + bodyH * 0.95); c.stroke();
    c.fillStyle = "rgba(255,255,255,.22)"; c.beginPath(); c.ellipse(cx - bodyW * 0.3, bodyTop + bodyH * 0.3, 10 * S, 28 * S, 0.3, 0, 7); c.fill(); // leather shine
  } else if (o === "hoodie") {
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(cx, bodyTop + 6 * S, 46 * S, 18 * S, 0, 0, 7); c.fill();
    c.strokeStyle = "#fff"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx - 12 * S, bodyTop + 16 * S); c.lineTo(cx - 12 * S, bodyTop + 70 * S); c.moveTo(cx + 12 * S, bodyTop + 16 * S); c.lineTo(cx + 12 * S, bodyTop + 70 * S); c.stroke();
  } else { c.fillStyle = "rgba(255,255,255,.3)"; c.beginPath(); c.ellipse(cx - 34 * S, bodyTop + 44 * S, 14 * S, 42 * S, 0.2, 0, 7); c.fill(); c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx - 20 * S, bodyTop + bodyH * 0.8); c.quadraticCurveTo(cx, bodyTop + bodyH * 0.68, cx + 24 * S, bodyTop + bodyH * 0.8); c.stroke(); }
  // form shading (right side darker, bottom darker)
  const g = c.createLinearGradient(cx - bodyW / 2, 0, cx + bodyW / 2, 0); g.addColorStop(0, "rgba(255,255,255,.10)"); g.addColorStop(0.55, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,20,.34)"); c.fillStyle = g; c.fillRect(cx - bodyW, bodyTop - 20, bodyW * 2, bodyH + 40);
  c.restore();
  c.lineWidth = 10 * S; torso(); c.stroke();
  if ((p.soot ?? 0) > 0) { c.save(); torso(); c.clip(); c.fillStyle = `rgba(30,20,20,${0.4 * p.soot!})`; for (const [dx, dy, r] of [[-0.25, 0.25, 30], [0.2, 0.55, 24], [-0.05, 0.8, 18], [0.3, 0.15, 16]]) { c.beginPath(); c.ellipse(cx + dx * bodyW, bodyTop + dy * bodyH, r * S * 1.5, r * S, 0.5, 0, 7); c.fill(); } c.restore(); }
  if (look.collar) { c.save(); torso(); c.clip(); const cols = [look.collar, "#1f5fbf", "#c0392b", look.collar, "#2fa37a"];
    for (let k = cols.length - 1; k >= 0; k--) { c.fillStyle = cols[k]; c.beginPath(); c.ellipse(cx, bodyTop - 6 * S, bodyW * (0.3 + k * 0.045), (30 + k * 11) * S, 0, 0, Math.PI); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 4 * S; c.beginPath(); c.ellipse(cx, bodyTop - 6 * S, bodyW * 0.48, 85 * S, 0, 0, Math.PI); c.stroke(); c.restore(); }
  if (look.badge) { const sw = Math.sin(p.t * 0.15) * 2 * S + (moving ? Math.sin(w!) * 4 * S : 0); c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 4 * S; c.fillRect(cx + 22 * S + sw, bodyTop + bodyH * 0.42, 36 * S, 46 * S); c.strokeRect(cx + 22 * S + sw, bodyTop + bodyH * 0.42, 36 * S, 46 * S); c.fillStyle = look.badge; c.fillRect(cx + 26 * S + sw, bodyTop + bodyH * 0.42 + 4 * S, 28 * S, 11 * S); c.fillStyle = "#99a"; c.fillRect(cx + 28 * S + sw, bodyTop + bodyH * 0.42 + 22 * S, 24 * S, 4 * S); c.fillRect(cx + 28 * S + sw, bodyTop + bodyH * 0.42 + 31 * S, 16 * S, 4 * S); }
  { const A0 = look.acc ?? []; if (A0.includes("necklace") || A0.includes("beads")) { const beads = A0.includes("beads"); c.strokeStyle = beads ? "#7a4a22" : "#3a2a1a"; c.lineWidth = 3 * S; c.beginPath(); c.ellipse(cx, bodyTop + 4 * S, bodyW * 0.34, 34 * S, 0, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    const cols = beads ? ["#c0392b", "#f2b632", "#2fa37a", "#3a7bd5", "#f4ecd8"] : [look.accColor ?? "#e8e0c8"]; const nb = beads ? 9 : 1;
    for (let k = 0; k < nb; k++) { const a = beads ? (0.2 + 0.6 * k / (nb - 1)) * Math.PI : Math.PI / 2, x = cx + Math.cos(a) * bodyW * 0.34, y = bodyTop + 4 * S + Math.sin(a) * 34 * S; c.fillStyle = cols[k % cols.length]; c.strokeStyle = INK; c.lineWidth = 3 * S; c.beginPath(); if (beads) c.arc(x, y, 6 * S, 0, 7); else { c.moveTo(x, y - 4 * S); c.lineTo(x + 9 * S, y + 6 * S); c.lineTo(x, y + 22 * S); c.lineTo(x - 9 * S, y + 6 * S); c.closePath(); } c.fill(); c.stroke(); } } }
  // head
  const hy = hyBase + Math.sin(p.t * 0.12) * 1.5 * S + (moving ? Math.sin((w ?? 0) * 2) * 3 * S * amp : 0), hx = hxBase;
  const hc = look.hairColor ?? "#2a1a12", hair = look.hair ?? "none";
  const htA = (p.headTilt ?? 0) + Math.sin(p.t * 0.07 + 1) * 0.025 + (nerv > 0.5 ? Math.sin(p.t * 3.3) * 0.02 * nerv : 0) + (p.lookX ?? 0) * 0.04;
  c.save(); c.translate(hx, hy + hr * 0.9); c.rotate(htA); c.translate(-hx, -(hy + hr * 0.9));
  c.lineWidth = 11 * S;
  if (hair === "bob") { c.fillStyle = hc; c.beginPath(); c.ellipse(hx, hy + hr * 0.18, hr * 1.05, hr * 1.12, 0, 0, 7); c.fill(); c.stroke(); }
  const hooded = look.headdress === "hood", swing = Math.sin(p.t * 0.21) * 0.08;
  if (!hooded) {
    c.fillStyle = hc; c.strokeStyle = INK; c.lineWidth = 8 * S;
    if (hair === "long") { c.beginPath(); c.moveTo(hx - hr * 1.02, hy); c.arc(hx, hy, hr * 1.06, Math.PI, 0); c.lineTo(hx + hr * 1.12, hy + hr * 1.05); c.quadraticCurveTo(hx + hr * 0.9, hy + hr * 1.25, hx + hr * 0.6, hy + hr * 1.0); c.lineTo(hx - hr * 0.6, hy + hr * 1.0); c.quadraticCurveTo(hx - hr * 0.9, hy + hr * 1.25, hx - hr * 1.12, hy + hr * 1.05); c.closePath(); c.fill(); c.stroke(); }
    if (hair === "afro") { c.beginPath(); for (let k = 0; k <= 20; k++) { const a = (k / 20) * Math.PI * 2, rr = hr * (1.42 + 0.07 * Math.sin(k * 3.1)); c.lineTo(hx + Math.cos(a) * rr, hy - hr * 0.2 + Math.sin(a) * rr * 0.92); } c.closePath(); c.fill(); c.stroke(); }
    if (hair === "braids") for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(hx + sd * hr * (0.98 + swing * sd * k * 0.3), hy + hr * (0.15 + k * 0.3), hr * 0.17, hr * 0.15, 0, 0, 7); c.fill(); c.stroke(); }
    if (hair === "ponytail") { c.save(); c.translate(hx + hr * 0.75, hy - hr * 0.55); c.rotate(0.5 + swing * 2); c.beginPath(); c.ellipse(hr * 0.3, hr * 0.55, hr * 0.32, hr * 0.7, -0.2, 0, 7); c.fill(); c.stroke(); c.restore(); }
    if (hair === "bun" || hair === "topknot") { c.beginPath(); c.arc(hx, hy - hr * (hair === "bun" ? 1.05 : 1.2), hr * (hair === "bun" ? 0.42 : 0.28), 0, 7); c.fill(); c.stroke(); if (hair === "topknot") { c.fillStyle = look.accColor ?? "#c0392b"; c.fillRect(hx - hr * 0.2, hy - hr * 1.0, hr * 0.4, 9 * S); c.fillStyle = hc; } }
    if (hair === "curly") { c.beginPath(); for (let k = 0; k <= 9; k++) { const a = Math.PI * (0.95 + k * 0.122); c.moveTo(hx + Math.cos(a) * hr * 1.0 + hr * 0.26, hy + Math.sin(a) * hr * 1.0); c.arc(hx + Math.cos(a) * hr * 1.0, hy + Math.sin(a) * hr * 1.0, hr * 0.26, 0, 7); } c.fill(); c.stroke(); }
  }
  c.fillStyle = look.skin; c.beginPath(); c.arc(hx, hy, hair === "bob" ? hr * 0.88 : hr, 0, 7); c.fill();
  c.save(); c.beginPath(); c.arc(hx, hy, hair === "bob" ? hr * 0.88 : hr, 0, 7); c.clip();
  const hg = c.createRadialGradient(hx - hr * 0.35, hy - hr * 0.35, hr * 0.1, hx, hy, hr * 1.1); hg.addColorStop(0, "rgba(255,255,255,.28)"); hg.addColorStop(0.6, "rgba(0,0,0,0)"); hg.addColorStop(1, "rgba(60,20,0,.25)"); c.fillStyle = hg; c.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
  if (nerv > 0.2 || p.mood === "shock" || p.mood === "worry") { c.fillStyle = `rgba(255,90,90,${0.18 + nerv * 0.2})`; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(hx + s * hr * 0.55, hy + hr * 0.3, hr * 0.2, hr * 0.12, 0, 0, 7); c.fill(); } }
  c.restore(); c.strokeStyle = INK; c.lineWidth = 11 * S; c.beginPath(); c.arc(hx, hy, hair === "bob" ? hr * 0.88 : hr, 0, 7); c.stroke();
  if (!hooded && hair === "spiky") { c.fillStyle = hc; c.lineWidth = 7 * S; c.beginPath(); c.moveTo(hx - hr * 0.98, hy - hr * 0.2); for (let k = 0; k <= 7; k++) { const a = Math.PI * (1.05 + k * 0.128), a2 = a + Math.PI * 0.064; c.lineTo(hx + Math.cos(a) * hr * 1.0, hy + Math.sin(a) * hr * 1.0); c.lineTo(hx + Math.cos(a2) * hr * 1.38, hy + Math.sin(a2) * hr * 1.38); } c.lineTo(hx + hr * 0.98, hy - hr * 0.2); c.quadraticCurveTo(hx, hy - hr * 0.5, hx - hr * 0.98, hy - hr * 0.2); c.closePath(); c.fill(); c.stroke(); }
  else if (!hooded && hair === "mohawk") { c.fillStyle = hc; c.lineWidth = 7 * S; c.beginPath(); c.moveTo(hx - hr * 0.22, hy - hr * 0.85); for (let k = 0; k < 5; k++) { const x = hx - hr * 0.22 + k * hr * 0.11; c.lineTo(x + hr * 0.05, hy - hr * (1.55 - Math.abs(k - 2) * 0.1)); c.lineTo(x + hr * 0.11, hy - hr * 0.95); } c.lineTo(hx + hr * 0.22, hy - hr * 0.85); c.closePath(); c.fill(); c.stroke(); }
  else if (hair !== "none" && hair !== "bob") {
    c.fillStyle = hair === "grey" ? "#a9aab4" : hc; c.lineWidth = 8 * S; c.beginPath(); c.arc(hx, hy, hr - 4 * S, Math.PI * 1.04, Math.PI * 1.96);
    if (hair === "long" || hair === "braids") c.quadraticCurveTo(hx + hr * 0.1, hy - hr * 0.55, hx - hr * 0.95, hy - hr * 0.1); else if (hair === "curly" || hair === "afro") c.quadraticCurveTo(hx, hy - hr * 0.45, hx - hr * 0.95, hy - hr * 0.35); else if (hair === "swept") c.quadraticCurveTo(hx + hr * 0.35, hy - hr * 0.7, hx - hr * 0.95, hy - hr * 0.18); else c.quadraticCurveTo(hx, hy - hr * 0.3, hx - hr * 0.95, hy - hr * 0.3);
    c.fill(); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.25)"; c.lineWidth = 4 * S; c.beginPath(); c.arc(hx, hy, hr * 0.78, Math.PI * 1.2, Math.PI * 1.45); c.stroke(); c.strokeStyle = INK;
  }
  if (hair === "bob") { c.fillStyle = hc; c.lineWidth = 7 * S; c.beginPath(); c.arc(hx, hy - hr * 0.1, hr * 0.85, Math.PI * 1.03, Math.PI * 1.97); c.quadraticCurveTo(hx, hy - hr * 0.4, hx - hr * 0.82, hy - hr * 0.1); c.fill(); }
  if (look.headdress) {
    const hd = look.headdress; c.lineWidth = 6 * S; c.strokeStyle = INK;
    if (hd === "nemes" || hd === "veil") {
      const gold = hd === "nemes" ? "#e8b830" : (look.headColor ?? "#f2ead8"), blue = hd === "nemes" ? "#1f3f9a" : "rgba(0,0,0,.12)";
      for (const sd of [-1, 1]) { const x0 = hx + sd * hr * 0.98; c.save(); c.beginPath(); c.moveTo(x0 - sd * hr * 0.05, hy - hr * 0.35); c.lineTo(x0 + sd * hr * 0.28, hy - hr * 0.1); c.lineTo(x0 + sd * hr * 0.22, hy + hr * 1.35); c.lineTo(x0 - sd * hr * 0.24, hy + hr * 1.35); c.closePath(); c.fillStyle = gold; c.fill(); c.clip();
        c.strokeStyle = blue; c.lineWidth = 7 * S; for (let y = hy - hr * 0.3; y < hy + hr * 1.4; y += 16 * S) { c.beginPath(); c.moveTo(x0 - hr * 0.5, y); c.lineTo(x0 + hr * 0.5, y); c.stroke(); } c.restore();
        c.beginPath(); c.moveTo(x0 - sd * hr * 0.05, hy - hr * 0.35); c.lineTo(x0 + sd * hr * 0.28, hy - hr * 0.1); c.lineTo(x0 + sd * hr * 0.22, hy + hr * 1.35); c.lineTo(x0 - sd * hr * 0.24, hy + hr * 1.35); c.closePath(); c.strokeStyle = INK; c.lineWidth = 6 * S; c.stroke(); }
      c.save(); c.beginPath(); c.arc(hx, hy, hr * 1.06, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(hx + hr * 1.04, hy - hr * 0.3); c.quadraticCurveTo(hx, hy - hr * 0.48, hx - hr * 1.04, hy - hr * 0.3); c.closePath(); c.fillStyle = gold; c.fill(); c.clip();
      c.strokeStyle = blue; c.lineWidth = 7 * S; for (let k = -6; k <= 6; k++) { c.beginPath(); c.moveTo(hx + k * 16 * S, hy - hr * 1.2); c.lineTo(hx + k * 22 * S, hy - hr * 0.3); c.stroke(); } c.restore();
      c.strokeStyle = INK; c.lineWidth = 6 * S; c.beginPath(); c.arc(hx, hy, hr * 1.06, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(hx + hr * 1.04, hy - hr * 0.3); c.quadraticCurveTo(hx, hy - hr * 0.48, hx - hr * 1.04, hy - hr * 0.3); c.closePath(); c.stroke();
      if (hd === "nemes") { c.fillStyle = "#e8b830"; c.fillRect(hx - hr * 1.0, hy - hr * 0.42, hr * 2.0, 14 * S); c.strokeRect(hx - hr * 1.0, hy - hr * 0.42, hr * 2.0, 14 * S); c.fillStyle = "#e8b830"; c.beginPath(); c.ellipse(hx, hy - hr * 0.55, 9 * S, 16 * S, 0, 0, 7); c.fill(); c.stroke(); }
    } else if (hd === "wizard") {
      const tc = look.headColor ?? "#2a3a9a"; c.fillStyle = tc;
      c.beginPath(); c.ellipse(hx, hy - hr * 0.5, hr * 1.35, hr * 0.24, 0, 0, 7); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(hx - hr * 0.85, hy - hr * 0.56); c.quadraticCurveTo(hx - hr * 0.2, hy - hr * 1.6, hx + hr * 0.55, hy - hr * 2.7); c.quadraticCurveTo(hx + hr * 0.3, hy - hr * 1.4, hx + hr * 0.85, hy - hr * 0.56); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#ffd24a"; for (const [sx, sy] of [[-0.25, -1.0], [0.25, -1.6], [0.05, -0.75]]) { const x = hx + sx * hr, y = hy + sy * hr, r = 10 * S; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
    } else if (hd === "hood") {
      const tc = look.headColor ?? "#f2efe6"; c.fillStyle = tc;
      c.beginPath(); c.moveTo(hx - hr * 1.15, hy + hr * 0.9); c.quadraticCurveTo(hx - hr * 1.3, hy - hr * 1.0, hx, hy - hr * 1.45); c.quadraticCurveTo(hx + hr * 1.3, hy - hr * 1.0, hx + hr * 1.15, hy + hr * 0.9);
      c.lineTo(hx + hr * 0.82, hy + hr * 0.9); c.quadraticCurveTo(hx + hr * 0.95, hy - hr * 0.75, hx, hy - hr * 0.95); c.quadraticCurveTo(hx - hr * 0.95, hy - hr * 0.75, hx - hr * 0.82, hy + hr * 0.9); c.closePath(); c.fill(); c.stroke();
    } else if (hd === "turban") {
      const tc = look.headColor ?? "#f6f2e8"; c.fillStyle = "#b01c2a"; c.beginPath(); c.ellipse(hx, hy - hr * 1.05, hr * 0.32, hr * 0.42, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = tc; c.beginPath(); c.ellipse(hx, hy - hr * 0.62, hr * 1.18, hr * 0.62, 0, Math.PI, 0); c.lineTo(hx + hr * 1.12, hy - hr * 0.42); c.quadraticCurveTo(hx, hy - hr * 0.22, hx - hr * 1.12, hy - hr * 0.42); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = "rgba(120,110,90,.45)"; c.lineWidth = 4 * S; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(hx + k * hr * 0.3 - hr * 0.2, hy - hr * 0.36); c.quadraticCurveTo(hx + k * hr * 0.3, hy - hr * 0.9, hx + k * hr * 0.3 + hr * 0.25, hy - hr * 1.12); c.stroke(); }
      c.strokeStyle = INK; c.fillStyle = "#e8b830"; c.beginPath(); c.ellipse(hx, hy - hr * 0.62, 12 * S, 16 * S, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#c0262e"; c.beginPath(); c.arc(hx, hy - hr * 0.62, 6 * S, 0, 7); c.fill();
      c.strokeStyle = "#f6f2e8"; c.lineWidth = 5 * S; c.beginPath(); c.moveTo(hx, hy - hr * 0.78); c.quadraticCurveTo(hx + 10 * S, hy - hr * 1.2, hx + 26 * S, hy - hr * 1.35); c.stroke(); c.strokeStyle = INK;
    } else if (hd === "helmet") {
      c.fillStyle = "#9aa3b3"; c.beginPath(); c.moveTo(hx - hr * 1.02, hy - hr * 0.2); c.quadraticCurveTo(hx - hr * 1.0, hy - hr * 1.15, hx, hy - hr * 1.4); c.quadraticCurveTo(hx + hr * 1.0, hy - hr * 1.15, hx + hr * 1.02, hy - hr * 0.2); c.quadraticCurveTo(hx, hy - hr * 0.42, hx - hr * 1.02, hy - hr * 0.2); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(hx - hr * 0.4, hy - hr * 0.85, hr * 0.12, hr * 0.3, 0.4, 0, 7); c.fill();
      c.fillStyle = "#c9a24a"; c.fillRect(hx - hr * 1.02, hy - hr * 0.38, hr * 2.04, 12 * S); c.strokeRect(hx - hr * 1.02, hy - hr * 0.38, hr * 2.04, 12 * S);
      c.fillStyle = "#9aa3b3"; c.fillRect(hx - 6 * S + (p.lookX ?? 0) * hr * 0.09, hy - hr * 0.3, 12 * S, hr * 0.55); c.strokeRect(hx - 6 * S + (p.lookX ?? 0) * hr * 0.09, hy - hr * 0.3, 12 * S, hr * 0.55);
      c.fillStyle = "#b01c2a"; c.beginPath(); c.moveTo(hx, hy - hr * 1.4); c.quadraticCurveTo(hx + 30 * S, hy - hr * 1.75, hx + 50 * S, hy - hr * 1.5); c.quadraticCurveTo(hx + 20 * S, hy - hr * 1.5, hx, hy - hr * 1.38); c.fill(); c.stroke();
    } else if (hd === "brodie") { // WW1 British "soup plate" steel helmet: shallow dome + wide flat brim + chin strap
      const col = look.headColor ?? "#6a6a48";
      c.strokeStyle = INK; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(hx - hr * 0.9, hy - hr * 0.5); c.lineTo(hx - hr * 0.55, hy + hr * 0.75); c.moveTo(hx + hr * 0.9, hy - hr * 0.5); c.lineTo(hx + hr * 0.55, hy + hr * 0.75); c.stroke();
      c.lineWidth = 6 * S; c.fillStyle = col; c.beginPath(); c.moveTo(hx - hr * 0.82, hy - hr * 0.62); c.bezierCurveTo(hx - hr * 0.8, hy - hr * 1.5, hx + hr * 0.8, hy - hr * 1.5, hx + hr * 0.82, hy - hr * 0.62); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(hx, hy - hr * 0.6, hr * 1.5, hr * 0.2, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = "rgba(255,255,255,.22)"; c.beginPath(); c.ellipse(hx - hr * 0.35, hy - hr * 1.05, hr * 0.25, hr * 0.1, -0.2, 0, 7); c.fill();
    } else if (hd === "pickel") { // 1914 German Pickelhaube
      c.fillStyle = "#1c1c22"; c.beginPath(); c.moveTo(hx - hr * 0.95, hy - hr * 0.35); c.bezierCurveTo(hx - hr * 0.95, hy - hr * 1.45, hx + hr * 0.95, hy - hr * 1.45, hx + hr * 0.95, hy - hr * 0.35); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(hx - hr * 0.95, hy - hr * 0.35); c.lineTo(hx - hr * 0.6, hy - hr * 0.18); c.lineTo(hx + hr * 0.6, hy - hr * 0.18); c.lineTo(hx + hr * 0.95, hy - hr * 0.35); c.fill(); c.stroke();
      c.fillStyle = "#e8c040"; c.beginPath(); c.moveTo(hx - hr * 0.12, hy - hr * 1.18); c.lineTo(hx, hy - hr * 1.75); c.lineTo(hx + hr * 0.12, hy - hr * 1.18); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(hx, hy - hr * 0.72, hr * 0.22, hr * 0.26, 0, 0, 7); c.fill(); c.stroke();
    } else if (hd === "cap") {
      c.fillStyle = look.headColor ?? "#8a6a42"; c.beginPath(); c.arc(hx, hy - hr * 0.2, hr * 1.02, Math.PI * 1.04, Math.PI * 1.96); c.quadraticCurveTo(hx, hy - hr * 0.5, hx - hr * 1.0, hy - hr * 0.42); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "rgba(0,0,0,.15)"; c.fillRect(hx - hr, hy - hr * 0.55, hr * 2, 10 * S);
    } else if (hd === "tophat") {
      const tc = look.headColor ?? "#1e1c22"; c.fillStyle = tc;
      c.beginPath(); c.ellipse(hx, hy - hr * 0.55, hr * 1.25, hr * 0.2, 0, 0, 7); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(hx - hr * 0.72, hy - hr * 0.58); c.lineTo(hx - hr * 0.78, hy - hr * 1.95); c.quadraticCurveTo(hx, hy - hr * 2.08, hx + hr * 0.78, hy - hr * 1.95); c.lineTo(hx + hr * 0.72, hy - hr * 0.58); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#7a2a2a"; c.fillRect(hx - hr * 0.73, hy - hr * 0.88, hr * 1.46, 16 * S); c.strokeRect(hx - hr * 0.73, hy - hr * 0.88, hr * 1.46, 16 * S);
      c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(hx - hr * 0.5, hy - hr * 1.85, 10 * S, hr * 0.9);
    } else if (hd === "kepi") {
      const kc = look.headColor ?? "#22305a"; c.fillStyle = kc;
      c.beginPath(); c.moveTo(hx - hr * 0.95, hy - hr * 0.35); c.lineTo(hx - hr * 0.78, hy - hr * 1.3); c.quadraticCurveTo(hx + hr * 0.1, hy - hr * 1.42, hx + hr * 0.82, hy - hr * 1.18); c.lineTo(hx + hr * 0.95, hy - hr * 0.35); c.quadraticCurveTo(hx, hy - hr * 0.5, hx - hr * 0.95, hy - hr * 0.35); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#14141a"; c.beginPath(); c.moveTo(hx - hr * 0.9, hy - hr * 0.36); c.quadraticCurveTo(hx - hr * 0.2, hy - hr * 0.1, hx + hr * 0.95, hy - hr * 0.3); c.lineTo(hx + hr * 0.95, hy - hr * 0.45); c.quadraticCurveTo(hx, hy - hr * 0.55, hx - hr * 0.9, hy - hr * 0.48); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#e8b830"; c.beginPath(); c.ellipse(hx, hy - hr * 0.85, 13 * S, 9 * S, 0, 0, 7); c.fill(); c.stroke();
    } else if (hd === "bicorne") {
      c.fillStyle = look.headColor ?? "#15151c"; c.beginPath(); c.moveTo(hx - hr * 1.55, hy - hr * 0.55); c.quadraticCurveTo(hx - hr * 0.6, hy - hr * 1.75, hx, hy - hr * 1.6); c.quadraticCurveTo(hx + hr * 0.6, hy - hr * 1.75, hx + hr * 1.55, hy - hr * 0.55); c.quadraticCurveTo(hx, hy - hr * 0.6, hx - hr * 1.55, hy - hr * 0.55); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = "#e8b830"; c.lineWidth = 7 * S; c.beginPath(); c.moveTo(hx - hr * 1.4, hy - hr * 0.66); c.quadraticCurveTo(hx - hr * 0.6, hy - hr * 1.6, hx, hy - hr * 1.48); c.quadraticCurveTo(hx + hr * 0.6, hy - hr * 1.6, hx + hr * 1.4, hy - hr * 0.66); c.stroke(); c.strokeStyle = INK; c.lineWidth = 6 * S;
      c.fillStyle = "#e8b830"; c.beginPath(); c.arc(hx + hr * 0.35, hy - hr * 1.05, 14 * S, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#c0262e"; c.beginPath(); c.arc(hx + hr * 0.35, hy - hr * 1.05, 6 * S, 0, 7); c.fill();
    } else if (hd === "straw") {
      c.fillStyle = look.headColor ?? "#e2c06a"; c.beginPath(); c.ellipse(hx, hy - hr * 0.5, hr * 1.55, hr * 0.26, 0, 0, 7); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(hx - hr * 0.8, hy - hr * 0.55); c.quadraticCurveTo(hx - hr * 0.85, hy - hr * 1.45, hx, hy - hr * 1.5); c.quadraticCurveTo(hx + hr * 0.85, hy - hr * 1.45, hx + hr * 0.8, hy - hr * 0.55); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#8a3a22"; c.fillRect(hx - hr * 0.8, hy - hr * 0.8, hr * 1.6, 13 * S); c.strokeStyle = "rgba(120,80,20,.4)"; c.lineWidth = 3 * S; for (let k = -4; k <= 4; k++) { c.beginPath(); c.moveTo(hx + k * hr * 0.18, hy - hr * 0.6); c.lineTo(hx + k * hr * 0.14, hy - hr * 1.4); c.stroke(); } c.strokeStyle = INK; c.lineWidth = 6 * S;
    } else if (hd === "pschent") {
      c.fillStyle = "#f4f1e6"; c.beginPath(); c.moveTo(hx - hr * 0.32, hy - hr * 0.7); c.quadraticCurveTo(hx - hr * 0.42, hy - hr * 1.9, hx, hy - hr * 2.15); c.quadraticCurveTo(hx + hr * 0.42, hy - hr * 1.9, hx + hr * 0.32, hy - hr * 0.7); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#c0392b"; c.beginPath(); c.moveTo(hx - hr * 0.98, hy - hr * 0.25); c.lineTo(hx - hr * 0.9, hy - hr * 1.05); c.lineTo(hx - hr * 0.35, hy - hr * 1.0); c.lineTo(hx - hr * 0.3, hy - hr * 0.72); c.lineTo(hx + hr * 0.3, hy - hr * 0.72); c.lineTo(hx + hr * 0.55, hy - hr * 1.5); c.lineTo(hx + hr * 0.72, hy - hr * 1.5); c.lineTo(hx + hr * 0.98, hy - hr * 0.25); c.quadraticCurveTo(hx, hy - hr * 0.45, hx - hr * 0.98, hy - hr * 0.25); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#e8b830"; c.beginPath(); c.ellipse(hx, hy - hr * 0.5, 9 * S, 15 * S, 0, 0, 7); c.fill(); c.stroke();
    } else if (hd === "khepresh") {
      c.fillStyle = "#2f5fbf"; c.beginPath(); c.moveTo(hx - hr * 1.0, hy - hr * 0.25); c.quadraticCurveTo(hx - hr * 1.25, hy - hr * 1.7, hx, hy - hr * 1.85); c.quadraticCurveTo(hx + hr * 1.25, hy - hr * 1.7, hx + hr * 1.0, hy - hr * 0.25); c.quadraticCurveTo(hx, hy - hr * 0.45, hx - hr * 1.0, hy - hr * 0.25); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#e8b830"; for (let k = 0; k < 22; k++) { const a = (k * 2.39) % 1, b = (k * 0.37) % 1; c.beginPath(); c.arc(hx + (a - 0.5) * hr * 1.6, hy - hr * (0.5 + b * 1.1), 4.5 * S, 0, 7); c.fill(); }
      c.beginPath(); c.ellipse(hx, hy - hr * 0.5, 9 * S, 15 * S, 0, 0, 7); c.fill(); c.stroke();
    }
  }
  // face (v4: continuous expression + eyelids + smooth blink + brows + nose + mouth with teeth/tongue + head-turn parallax)
  c.lineWidth = 6 * S; c.strokeStyle = INK; const m = p.mood ?? "smile", F = faceOf(p);
  const turn = (p.lookX ?? 0) * hr * 0.09, eyeY = hy + hr * 0.03, ex0 = hx - hr * 0.38 + turn, ex1 = hx + hr * 0.38 + turn;
  const bp = (p.t % 100), blinkK = bp > 94 ? Math.sin(Math.PI * (bp - 94) / 6) : 0;
  const dartY = -(p.lookY ?? 0) * 7 * S, dartX = (nerv ? Math.sin(p.t * 0.33) * 6 * S * nerv : 0) + (p.lookX ?? 0) * 7 * S;
  const ES = ({ round: [1, 1], big: [1.22, 1.25], small: [0.72, 0.72], narrow: [1.08, 0.62], lashes: [1.02, 1.08], sleepy: [1, 0.9], wide: [1.3, 0.95] } as Record<string, [number, number]>)[look.eyes ?? "round"];
  const eh = 18 * S * F.eye * ES[1], ew = 17 * S * (0.92 + 0.12 * Math.min(F.eye, 1.4)) * ES[0], lidBase = look.eyes === "sleepy" ? 0.28 : 0;
  const eye = (ex: number) => {
    if (F.eye < 0.5 && F.smile > 0.5) { c.lineWidth = 6.5 * S; c.beginPath(); c.ellipse(ex, eyeY + 8 * S, 16 * S, 10 * S + F.eye * 12 * S, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); return; }
    c.save(); c.beginPath(); c.ellipse(ex, eyeY, ew, Math.max(eh, 2 * S), 0, 0, 7); c.fillStyle = "#fff"; c.fill(); c.clip();
    const pr = 7 * S * F.pupil * (look.eyes === "small" ? 1.15 : 1); if (look.iris) { c.fillStyle = look.iris; c.beginPath(); c.arc(ex + dartX, eyeY + 1 + dartY, pr * 1.75, 0, 7); c.fill(); } c.fillStyle = INK; c.beginPath(); c.arc(ex + dartX, eyeY + 1 + dartY, pr, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(ex + dartX - pr * 0.3, eyeY - pr * 0.3 + dartY, Math.max(1.2 * S, pr * 0.28), 0, 7); c.fill();
    const lid = Math.min(1, F.lid + lidBase + blinkK); if (lid > 0.01) { c.fillStyle = look.skin; c.fillRect(ex - ew - 2, eyeY - eh - 2, ew * 2 + 4, (eh * 2 + 4) * lid); }
    c.restore(); c.lineWidth = 5.5 * S; c.strokeStyle = INK; c.beginPath(); c.ellipse(ex, eyeY, ew, Math.max(eh, 2 * S), 0, 0, 7); c.stroke();
    const lid2 = Math.min(1, F.lid + lidBase + blinkK); if (lid2 > 0.01) { const ly = eyeY - eh + (eh * 2) * lid2; c.lineWidth = 6.5 * S; c.beginPath(); c.moveTo(ex - ew, Math.min(ly, eyeY + eh * 0.2)); c.quadraticCurveTo(ex, ly + 3 * S, ex + ew, Math.min(ly, eyeY + eh * 0.2)); c.stroke(); }
    if (look.eyes === "lashes" && eh > 6 * S) { c.lineWidth = 4 * S; const sd = ex < hx + turn ? -1 : 1; for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + sd * (0.55 + k * 0.32), x0 = ex + Math.cos(a) * ew, y0 = eyeY + Math.sin(a) * eh; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + Math.cos(a) * 9 * S, y0 + Math.sin(a) * 9 * S - 2 * S); c.stroke(); } }
  };
  eye(ex0); eye(ex1);
  // brows: height + inner-end tilt (worry = inner up, angry = inner down), small twitch when nervous
  c.lineWidth = 9.5 * S; c.lineCap = "round"; for (const [ex, sd] of [[ex0, -1], [ex1, 1]] as [number, number][]) {
    const by = eyeY - Math.max(eh, 10 * S) - 13 * S - F.browY * 11 * S + (nerv ? Math.sin(p.t * 0.8 + sd) * 1.5 * S * nerv : 0);
    const xin = ex - sd * 17 * S, xout = ex + sd * 19 * S, yin = by - F.browTilt * 12 * S, yout = by + F.browTilt * 4 * S;
    c.beginPath(); c.moveTo(xout, yout); c.quadraticCurveTo(ex, Math.min(yin, yout) - 5 * S, xin, yin); c.stroke(); }
  // nose
  c.lineWidth = 4.5 * S; c.beginPath(); c.arc(hx + turn * 1.4 + 2 * S, eyeY + hr * 0.24, 7 * S, -Math.PI * 0.45, Math.PI * 0.55); c.stroke();
  const A = look.acc ?? [], bc = look.beardColor ?? (look.hair === "grey" ? "#b4b5be" : hc);
  if (A.includes("freckles")) { c.fillStyle = "rgba(150,80,40,.55)"; for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(hx + turn + sd * hr * (0.42 + (k % 3) * 0.1), eyeY + hr * (0.25 + (k >> 1) * 0.08), 2.6 * S, 0, 7); c.fill(); } }
  if (A.includes("facepaint")) { c.strokeStyle = look.accColor ?? "#2a5fbf"; c.lineWidth = 6 * S; for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) { c.beginPath(); c.moveTo(hx + turn + sd * hr * 0.35, eyeY + hr * (0.22 + k * 0.14)); c.lineTo(hx + turn + sd * hr * 0.72, eyeY + hr * (0.18 + k * 0.14)); c.stroke(); } c.strokeStyle = INK; }
  if (A.includes("scar")) { c.strokeStyle = "#a8504a"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(ex1 - 6 * S, eyeY - 34 * S); c.lineTo(ex1 + 10 * S, eyeY + 18 * S); c.stroke(); for (let k = 0; k < 3; k++) { const u = 0.25 + k * 0.25, x = ex1 - 6 * S + 16 * S * u, y = eyeY - 34 * S + 52 * S * u; c.beginPath(); c.moveTo(x - 6 * S, y); c.lineTo(x + 6 * S, y - 1 * S); c.stroke(); } c.strokeStyle = INK; }
  const bd = look.beard ?? "none";
  if (bd !== "none") { c.fillStyle = bc; c.strokeStyle = INK; c.lineWidth = 6 * S; const by0 = hy + hr * 0.5;
    if (bd === "full") { c.beginPath(); c.moveTo(hx - hr * 0.95, hy + hr * 0.3); c.quadraticCurveTo(hx - hr * 0.85, hy + hr * 1.12, hx + turn, hy + hr * 1.18); c.quadraticCurveTo(hx + hr * 0.85, hy + hr * 1.12, hx + hr * 0.95, hy + hr * 0.3); c.quadraticCurveTo(hx + hr * 0.62, hy + hr * 0.78, hx + turn, hy + hr * 0.8); c.quadraticCurveTo(hx - hr * 0.62, hy + hr * 0.78, hx - hr * 0.95, hy + hr * 0.3); c.closePath(); c.fill(); c.stroke(); }
    else if (bd === "chin") { c.beginPath(); c.moveTo(hx - hr * 0.7, hy + hr * 0.6); c.quadraticCurveTo(hx + turn, hy + hr * 1.28, hx + hr * 0.7, hy + hr * 0.6); c.quadraticCurveTo(hx + turn, hy + hr * 0.92, hx - hr * 0.7, hy + hr * 0.6); c.closePath(); c.fill(); c.stroke(); }
    else if (bd === "goatee") { const gx = hx + turn * 1.2; c.beginPath(); c.moveTo(gx - hr * 0.16, hy + hr * 0.74); c.quadraticCurveTo(gx, hy + hr * 0.7, gx + hr * 0.16, hy + hr * 0.74); c.lineTo(gx, hy + hr * 1.08); c.closePath(); c.fill(); c.stroke(); }
    else if (bd === "stubble") { c.save(); c.beginPath(); c.arc(hx, hy, hr - 6 * S, 0.12 * Math.PI, 0.88 * Math.PI); c.closePath(); c.clip(); c.fillStyle = "rgba(40,30,30,.22)"; c.fillRect(hx - hr, hy + hr * 0.25, hr * 2, hr); c.restore(); }
  }
  // mouth: width, corner curve (smile), opening (open), teeth band, tongue; talk flaps it smoothly
  const talkO = (p.talk ?? 0) * (0.5 + 0.5 * Math.sin(p.t * 1.25)) * 0.6, op = Math.max(0, Math.min(1.3, F.open + talkO));
  const my = hy + hr * 0.5, mx = hx + turn * 1.2, mw = 36 * S * F.wide, cy = my - F.smile * 13 * S, oh = op * 40 * S;
  if (oh < 4 * S) { c.lineWidth = 6 * S; c.beginPath(); c.moveTo(mx - mw, cy); c.quadraticCurveTo(mx, my + F.smile * 14 * S + (m === "worry" && nerv ? Math.sin(p.t * 1.9) * 3 * S : 0), mx + mw, cy); c.stroke(); }
  else {
    const path = () => { c.beginPath(); c.moveTo(mx - mw, cy); c.quadraticCurveTo(mx, my - F.smile * 5 * S - oh * 0.12, mx + mw, cy); c.quadraticCurveTo(mx, my + oh + F.smile * 10 * S, mx - mw, cy); c.closePath(); };
    c.save(); path(); c.fillStyle = "#3a1020"; c.fill(); c.clip();
    if (F.teeth > 0.05) { c.fillStyle = "#fff"; c.fillRect(mx - mw, my - F.smile * 5 * S - oh * 0.2, mw * 2, (8 + oh * 0.18) * S / S * F.teeth + 6 * S * F.teeth); }
    if (op > 0.45) { c.fillStyle = "#e0566a"; c.beginPath(); c.ellipse(mx, my + oh * 0.85, mw * 0.55, oh * 0.35, 0, 0, 7); c.fill(); }
    c.restore(); c.lineWidth = 6 * S; c.strokeStyle = INK; path(); c.stroke();
  }
  if (look.glasses) { c.lineWidth = 6 * S; c.fillStyle = "rgba(190,225,255,.28)"; for (const ex of [ex0, ex1]) { c.beginPath(); c.arc(ex, eyeY, 28 * S, 0, 7); c.fill(); c.stroke(); } c.beginPath(); c.moveTo(ex0 + 28 * S, eyeY); c.lineTo(ex1 - 28 * S, eyeY); c.stroke(); }
  if (bd === "mustache" || bd === "full") { c.fillStyle = bc; c.strokeStyle = INK; c.lineWidth = 5 * S; const mxx = hx + turn * 1.2, myy = hy + hr * 0.4 - F.smile * 6 * S; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(mxx, myy - 4 * S); c.quadraticCurveTo(mxx + sd * 22 * S, myy - 12 * S, mxx + sd * 40 * S, myy + 6 * S); c.quadraticCurveTo(mxx + sd * 20 * S, myy + 2 * S, mxx, myy + 4 * S); c.closePath(); c.fill(); c.stroke(); } }
  if (A.includes("nosering")) { c.strokeStyle = "#e8b830"; c.lineWidth = 3.5 * S; c.beginPath(); c.arc(hx + turn * 1.4 + 6 * S, eyeY + hr * 0.33, 6 * S, 0, Math.PI * 1.6); c.stroke(); c.strokeStyle = INK; }
  if (A.includes("earring")) { for (const sd of [-1, 1]) { c.fillStyle = look.accColor ?? "#e8b830"; c.lineWidth = 3 * S; c.beginPath(); c.arc(hx + sd * hr * 0.99, hy + hr * 0.32, 7 * S, 0, 7); c.fill(); c.stroke(); } }
  if (A.includes("headband") && !look.headdress) { c.save(); c.beginPath(); c.arc(hx, hy, hr, 0, 7); c.clip(); c.fillStyle = look.accColor ?? "#c0392b"; c.fillRect(hx - hr, hy - hr * 0.5, hr * 2, 13 * S); c.fillStyle = "rgba(255,255,255,.5)"; for (let k = -3; k <= 3; k++) { c.beginPath(); c.arc(hx + k * hr * 0.28, hy - hr * 0.5 + 6.5 * S, 3 * S, 0, 7); c.fill(); } c.restore(); c.lineWidth = 4 * S; c.strokeRect(hx - hr * 0.97, hy - hr * 0.5, hr * 1.94, 13 * S); }
  if (A.includes("feather") && !look.headdress) { c.save(); c.translate(hx + hr * 0.55, hy - hr * 0.75); c.rotate(0.35 + Math.sin(p.t * 0.17) * 0.06); c.fillStyle = look.accColor ?? "#f2efe6"; c.lineWidth = 4 * S; c.beginPath(); c.ellipse(0, -hr * 0.55, hr * 0.14, hr * 0.55, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -hr * 1.05); c.stroke(); c.fillStyle = "#3a2a1a"; c.beginPath(); c.ellipse(0, -hr * 0.95, hr * 0.1, hr * 0.14, 0, 0, 7); c.fill(); c.restore(); }
  if (A.includes("flower") && !look.headdress) { const fx = hx - hr * 0.68, fy = hy - hr * 0.68; c.fillStyle = look.accColor ?? "#ff8ab0"; c.lineWidth = 3 * S; for (let k = 0; k < 5; k++) { const a = k * 1.2566; c.beginPath(); c.arc(fx + Math.cos(a) * 9 * S, fy + Math.sin(a) * 9 * S, 7 * S, 0, 7); c.fill(); c.stroke(); } c.fillStyle = "#ffd24a"; c.beginPath(); c.arc(fx, fy, 6 * S, 0, 7); c.fill(); c.stroke(); }
  if (A.includes("bone") && !look.headdress) { c.save(); c.translate(hx - hr * 0.3, hy - hr * 0.95); c.rotate(-0.4); c.fillStyle = "#f4ecd8"; c.lineWidth = 3.5 * S; c.fillRect(-hr * 0.35, -4 * S, hr * 0.7, 8 * S); c.strokeRect(-hr * 0.35, -4 * S, hr * 0.7, 8 * S); for (const x of [-hr * 0.35, hr * 0.35]) for (const y of [-5, 5]) { c.beginPath(); c.arc(x, y * S, 6 * S, 0, 7); c.fill(); c.stroke(); } c.restore(); }
  // sweat: drops sliding down the face + flung drops
  const sw = p.sweat ?? 0;
  if (sw > 0) {
    c.fillStyle = "#9bdcff"; c.strokeStyle = "#3f8fc4"; c.lineWidth = 3 * S;
    for (let k = 0; k < 3; k++) {
      const u = ((p.t * 0.035 + k / 3) % 1), x = hx + hr * (0.7 + 0.1 * k) * (k % 2 ? -1 : 1), y = hy - hr * 0.6 + u * hr * 1.4, r = (1 - u * 0.5) * 11 * S * sw;
      c.beginPath(); c.moveTo(x, y - r * 1.6); c.quadraticCurveTo(x + r, y, x, y + r * 0.6); c.quadraticCurveTo(x - r, y, x, y - r * 1.6); c.fill(); c.stroke();
    }
    if (sw > 0.6) for (let k = 0; k < 2; k++) { const u = ((p.t * 0.06 + k * 0.5) % 1), dir = k ? -1 : 1, x = hx + dir * (hr + u * 70 * S), y = hy - hr * 0.5 - Math.sin(u * Math.PI) * 40 * S + u * u * 60 * S; c.globalAlpha = 1 - u; c.beginPath(); c.arc(x, y, 6 * S, 0, 7); c.fill(); c.globalAlpha = 1; }
  }
  if ((p.blind ?? 0) > 0.02) { const bk = p.blind!; c.save(); c.fillStyle = "#1b1b2a"; c.strokeStyle = INK; c.lineWidth = 6 * S; c.beginPath(); c.roundRect(hx - hr * 0.98 * bk, eyeY - 30 * S, hr * 1.96 * bk, 60 * S, 24 * S); c.fill(); c.stroke();
    c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(hx - hr * 0.35, eyeY - 10 * S, 18 * S, 6 * S, -0.2, 0, 7); c.fill(); c.restore(); }
  const jc = p.juice ?? 0;
  if (jc > 0) { // lemon-juice sheen + sliding drips
    c.save(); c.beginPath(); c.arc(hx, hy, hr - 3 * S, 0, 7); c.clip(); c.fillStyle = `rgba(255,236,90,${0.38 * jc})`; c.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
    c.fillStyle = `rgba(255,255,255,${0.5 * jc})`; c.beginPath(); c.ellipse(hx - hr * 0.4, hy - hr * 0.45, hr * 0.2, hr * 0.1, -0.6, 0, 7); c.fill(); c.restore();
    c.fillStyle = "#ffe84a"; c.strokeStyle = "#b89a00"; c.lineWidth = 3 * S;
    for (let k = 0; k < 4; k++) { const u = ((p.t * 0.03 + k / 4) % 1), x = hx + hr * (-0.75 + k * 0.5), y = hy - hr * 0.7 + u * hr * 1.7, r = (1 - u * 0.4) * 9 * S * jc; c.beginPath(); c.moveTo(x, y - r * 1.7); c.quadraticCurveTo(x + r, y, x, y + r * 0.6); c.quadraticCurveTo(x - r, y, x, y - r * 1.7); c.fill(); c.stroke(); }
  }
  if (look.bandage) { c.save(); c.beginPath(); c.arc(hx, hy, hr - 2 * S, 0, 7); c.clip(); c.fillStyle = "#f4f1e8"; c.strokeStyle = "rgba(120,110,90,.55)"; c.lineWidth = 3 * S;
    for (let k = 0; k < 4; k++) { const yy = hy - hr * 0.95 + k * 22 * S; c.fillRect(hx - hr, yy, hr * 2, 20 * S); c.beginPath(); c.moveTo(hx - hr, yy + 20 * S); c.lineTo(hx + hr, yy + 14 * S); c.stroke(); }
    c.fillRect(hx + hr * 0.55, hy - hr * 0.2, hr * 0.5, hr * 1.1); c.fillStyle = "rgba(200,80,60,.35)"; c.beginPath(); c.arc(hx + hr * 0.75, hy - hr * 0.6, 8 * S, 0, 7); c.fill(); c.restore();
    c.strokeStyle = INK; c.lineWidth = 6 * S; c.beginPath(); c.arc(hx, hy, hr - 2 * S, Math.PI * 1.02, Math.PI * 1.98); c.stroke(); }
  const so = p.soot ?? 0; if (so > 0) { c.save(); c.fillStyle = `rgba(40,30,30,${0.45 * so})`; for (const [dx, dy, r] of [[-0.5, 0.35, 0.16], [0.45, -0.1, 0.12], [0.1, 0.62, 0.1]]) { c.beginPath(); c.ellipse(hx + dx * hr, hy + dy * hr, r * hr * 1.4, r * hr, 0.4, 0, 7); c.fill(); } c.restore(); }
  const ea = p.ears ?? 0; if (ea > 0) { c.save(); c.strokeStyle = `rgba(255,255,255,${0.9 * ea})`; c.lineWidth = 4 * S; for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const rr = hr * (1.12 + k * 0.14 + ((p.t * 0.06) % 0.14)); c.beginPath(); c.arc(hx, hy, rr, sd > 0 ? -0.5 : Math.PI - 0.5, sd > 0 ? 0.5 : Math.PI + 0.5); c.stroke(); } c.restore(); }
  if (look.hat) { c.fillStyle = look.hat; c.lineWidth = 8 * S; c.beginPath(); c.ellipse(hx, hy - hr * 0.8, hr * 0.95, hr * 0.28, 0, Math.PI, 0); c.fill(); c.stroke(); }
  c.restore(); // head tilt
  if (p.front) {
    if (p.item) { // dry-run arm positions to place the item between the front hands
      const tmp = c.getTransform(); const pts: [number, number][] = []; c.save(); c.globalAlpha = 0; for (const s of [-1, 1]) if (isFront(s)) { drawArm(s); pts.push(hands[s]); } c.restore(); c.setTransform(tmp);
      const mx = pts.reduce((a, q) => a + q[0], 0) / pts.length, my = pts.reduce((a, q) => a + q[1], 0) / pts.length, it = p.item, iw = (it.w ?? 0.34) * W, ih = (it.h ?? 0.2) * H;
      c.save(); c.translate(mx, my - ih * 0.15); c.lineWidth = 6 * S; c.strokeStyle = INK;
      if (it.kind === "book") { c.fillStyle = it.color ?? "#7a3b22"; c.fillRect(-iw / 2, -ih / 2, iw, ih); c.strokeRect(-iw / 2, -ih / 2, iw, ih); c.fillStyle = "#f2e6c4"; c.fillRect(-iw / 2 + 8 * S, -ih / 2 + 8 * S, iw / 2 - 12 * S, ih - 16 * S); c.fillRect(4 * S, -ih / 2 + 8 * S, iw / 2 - 12 * S, ih - 16 * S); c.strokeStyle = "rgba(90,60,30,.5)"; c.lineWidth = 2 * S; for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(-iw / 2 + 14 * S, -ih / 2 + k * ih / 5.5); c.lineTo(-10 * S, -ih / 2 + k * ih / 5.5); c.moveTo(10 * S, -ih / 2 + k * ih / 5.5); c.lineTo(iw / 2 - 14 * S, -ih / 2 + k * ih / 5.5); c.stroke(); } }
      else if (it.kind === "paper") { c.fillStyle = it.color ?? "#f7f1dc"; c.fillRect(-iw / 2, -ih / 2, iw, ih); c.strokeRect(-iw / 2, -ih / 2, iw, ih); }
      else if (it.kind === "box") { c.fillStyle = it.color ?? "#b07a40"; c.fillRect(-iw / 2, -ih / 2, iw, ih); c.strokeRect(-iw / 2, -ih / 2, iw, ih); c.beginPath(); c.moveTo(-iw / 2, -ih / 2); c.lineTo(iw / 2, ih / 2); c.stroke(); }
      else { c.fillStyle = it.color ?? "#d9c07a"; c.beginPath(); c.ellipse(0, 0, iw / 2, ih / 2, 0, 0, 7); c.fill(); c.stroke(); }
      if (it.label) { c.fillStyle = "#1b1208"; c.font = `900 ${Math.round(ih * 0.3)}px Georgia, serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(it.label, 0, 0); }
      c.restore();
    }
    for (const s of [-1, 1]) if (isFront(s)) drawArm(s);
  }
  c.restore(); // lean
  c.restore();
}
