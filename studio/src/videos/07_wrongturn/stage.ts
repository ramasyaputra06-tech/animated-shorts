// The Wrong Turn: who is where, doing what, per shot (lf = local frame, W(shot, word) = local frame of a word).
import {TOTAL, shotAt, W, cl, type V3} from '../../engine/core/clock';
import {pathAt} from '../../engine/core/staging';
import {PersonP, seq, gazeSeq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };

/** the archduke's car per shot: position, heading (ry, 0 = driving +x along the quay), wheel spin, steering */
export function carAt(shot: string, lf: number): {p: V3; ry: number; wheel: number; steer: number} {
  if (shot === 'hook') return {p: [22, 0, 1.0], ry: 0, wheel: 0, steer: sm((lf - 50) / 36)};
  if (shot === 'street') { const x = -30 + lf * 0.088; return {p: [x, 0, 1.0], ry: 0, wheel: x / 0.46, steer: 0}; }
  if (shot === 'bomb') { const x = -2 + lf * 0.12; return {p: [x, 0, 1.0], ry: 0, wheel: x / 0.46, steer: 0}; }
  if (shot === 'turn' || shot === 'shots' || shot === 'plate') {
    if (shot !== 'turn') return {p: [28.5, 0, -4.6], ry: Math.PI / 2, wheel: 0, steer: 0.2};
    const tr = W('turn', 'turned'), stop = W('turn', 'stopped');
    if (lf < tr) { const x = 8 + (lf / tr) * 17; return {p: [x, 0, 1.0], ry: 0, wheel: x / 0.46, steer: 0}; }
    const u = cl((lf - tr) / 26);   // a quarter circle to the right, radius 3.5, around (25, -2.5)
    if (u < 1) { const a = u * Math.PI / 2; return {p: [25 + 3.5 * Math.sin(a), 0, -2.5 + 3.5 * Math.cos(a)], ry: a, wheel: (25 + u * 5.5) / 0.46, steer: 1}; }
    const z = -2.5 - sm((lf - tr - 26) / Math.max(1, stop - tr - 26)) * 2.1;
    return {p: [28.5, 0, z], ry: Math.PI / 2, wheel: (30.5 - z) / 0.46, steer: 1 - sm((lf - tr - 26) / 20)};
  }
  return {p: [0, 0, -100], ry: 0, wheel: 0, steer: 0};
}
/** a seat in the car (local: x forward, z right) -> world */
const seat = (c: {p: V3; ry: number}, x: number, z: number): V3 => [c.p[0] + x * Math.cos(c.ry) + z * Math.sin(c.ry), 0.78, c.p[2] - x * Math.sin(c.ry) + z * Math.cos(c.ry)];
const inCar = (who: PersonP['who'], c: {p: V3; ry: number}, x: number, z: number, more: Partial<PersonP> = {}): PersonP => ({who, p: seat(c, x, z), sit: true, inCar: true, noShadow: true, ...more});

const PRINCIP_AT: V3 = [31.2, 0, -7.6];
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], extra: string[] = [];
  const car = carAt(s.name, lf);
  const crowd = (x0: number, x1: number, z: number, n: number) => { const W2: PersonP['who'][] = ['grandma', 'shopper', 'woman', 'kid', 'goldman', 'preacher', 'youngwoman', 'magee'];
    for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / n; P.push({who: W2[i % W2.length], p: [x, 0.12, z + (i % 2) * 0.5], bg: true, act: i % 3 === 0 ? 'wave' : 'idle', expr: 'happy', gaze: car.p, seed: i * 3.7}); } };
  switch (s.name) {
    case 'hook':
      P.push(inCar('chauffeur', car, 0.25, 0.4, {...seq(lf, [[0, 'idle', 'neutral'], [50, 'idle', 'worried']]), gaze: [30, 1, -6]}));
      P.push(inCar('general', car, 0.25, -0.4, {act: 'idle', expr: 'neutral', gaze: [40, 1.5, 1]}));
      P.push(inCar('archduke', car, -1.15, -0.35, {act: 'idle', expr: 'proud', gaze: 'cam'}));
      P.push(inCar('sophie', car, -1.15, 0.35, {act: 'idle', expr: 'happy', gaze: 'cam'}));
      break;
    case 'street': case 'bomb': {
      const thr = s.name === 'bomb' ? W('bomb', 'threw') : 999, exp = s.name === 'bomb' ? W('bomb', 'exploded') : 999;
      P.push(inCar('chauffeur', car, 0.25, 0.4, {act: 'idle', expr: 'neutral', gaze: [car.p[0] + 20, 1, 1]}));
      P.push(inCar('general', car, 0.25, -0.4, {...seq(lf, [[0, 'idle', 'neutral'], [exp, 'idle', 'shock']]), gaze: [car.p[0] + 20, 1.5, 1]}));
      P.push(inCar('archduke', car, -1.15, -0.35, {...seq(lf, [[0, 'wave', 'proud'], [exp, 'idle', 'shock']]), ...gazeSeq(lf, [[0, [car.p[0], 1, -6]], [exp, [car.p[0] - 6, 1, 1]]])}));
      P.push(inCar('sophie', car, -1.15, 0.35, {...seq(lf, [[0, 'wave', 'happy'], [exp, 'idle', 'shock']]), ...gazeSeq(lf, [[0, [car.p[0], 1, 6]], [exp, [car.p[0] - 6, 1, 1]]])}));
      crowd(-40, 14, -4.6, 14); crowd(-40, -6, 3.7, 6);
      // the assassins along the river parapet (the first one freezes, the second throws)
      P.push({who: 'youngman', p: [4, 0.12, 3.7], ...seq(lf, [[0, 'idle', 'worried'], [s.name === 'bomb' ? W('bomb', 'froze') : 999, 'slump', 'worried']]), gaze: car.p});
      P.push({who: 'bomber', p: [9, 0.12, 3.7], ...seq(lf, [[0, 'idle', 'worried'], [thr - 8, 'eureka', 'angry'], [thr + 14, 'idle', 'shock']]), gaze: car.p});
      P.push({who: 'princip', p: [15, 0.12, 3.7], act: 'idle', expr: 'worried', gaze: car.p});
      P.push({who: 'rancher', p: [-8, 0.12, 3.75], act: 'idle', expr: 'neutral', gaze: car.p});
      break; }
    case 'river': {
      const ju = W('river', 'jumped'), land = ju + 22;
      const y = lf < ju ? 0.12 : lf < land ? 0.12 + 1.1 * Math.sin(Math.PI * cl((lf - ju) / 14)) * (lf - ju < 14 ? 1 : 0) - (lf - ju > 8 ? 2.48 * sm((lf - ju - 8) / 14) : 0) : -2.36;
      const z = lf < ju ? 3.7 : 3.7 + 3.4 * sm((lf - ju) / 22);
      P.push({who: 'bomber', p: [9, y, z], air: lf >= ju && lf < land, ...seq(lf, [[0, 'think', 'worried'], [ju, 'cheer', 'shock'], [land, 'idle', 'surprised'], [W('river', 'old'), 'shrug', 'worried']]), gaze: lf < land ? 'cam' : [9, 3, 3]});
      P.push({who: 'cop', p: [8.2, 0.12, 3.75], ...seq(lf, [[0, 'idle', 'neutral'], [land + 10, 'point', 'angry']]), gaze: [9, -2, 7]});
      break; }
    case 'princip':
      P.push({who: 'princip', p: PRINCIP_AT, ...seq(lf, [[0, 'slump', 'sad'], [W('princip', 'waiting'), 'idle', 'sad']]), gaze: [31.6, 0, 0]});
      P.push({who: 'grandma', p: [36 - lf * 0.03, 0.12, -4.9], act: 'walk', expr: 'neutral', bg: true});
      break;
    case 'turn': {
      const wr = W('turn', 'Wrong'), st = W('turn', 'stopped');
      P.push(inCar('chauffeur', car, 0.25, 0.4, {...seq(lf, [[0, 'idle', 'neutral'], [wr, 'idle', 'surprised']]), gaze: 'cam'}));
      P.push(inCar('general', car, 0.25, -0.4, {...seq(lf, [[0, 'idle', 'neutral'], [wr - 4, 'point', 'angry']]), talk: lf >= wr && lf <= wr + 14, gaze: 'cam'}));
      P.push(inCar('archduke', car, -1.15, -0.35, {...seq(lf, [[0, 'idle', 'neutral'], [st, 'idle', 'worried']]), gaze: st < lf ? PRINCIP_AT : 'cam'}));
      P.push(inCar('sophie', car, -1.15, 0.35, {act: 'idle', expr: 'neutral', gaze: 'cam'}));
      P.push({who: 'princip', p: PRINCIP_AT, ...seq(lf, [[0, 'slump', 'sad'], [st - 6, 'idle', 'shock']]), ...gazeSeq(lf, [[0, [31.6, 0, 0]], [st - 10, car.p]])});
      break; }
    case 'shots':
      P.push(inCar('archduke', car, -1.15, -0.35, {...seq(lf, [[0, 'idle', 'shock'], [10, 'slump', 'sad']]), talk: lf >= W('shots', 'Sophie') && lf <= W('shots', 'children') + 10, gaze: seat(car, -1.15, 0.35)}));
      P.push(inCar('sophie', car, -1.15, 0.35, {...seq(lf, [[0, 'idle', 'shock'], [8, 'slump', 'sad']]), gaze: seat(car, -1.15, -0.35)}));
      P.push(inCar('chauffeur', car, 0.25, 0.4, {act: 'idle', expr: 'shock', gaze: 'cam'}));
      break;
    case 'plate':
      break;
  }
  void cl;
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 10.8, nStoryCars: 0};
}
