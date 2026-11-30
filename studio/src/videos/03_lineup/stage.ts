// Style test line-up: 7 characters on the sidewalk + one seated on a stool (before/after comparisons of the character style).
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {PersonP} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
export const STOOL: V3 = [1.95, 0, 0.15];
const ROW: [PersonP['who'], PersonP['act'], PersonP['expr']][] = [['goldman', 'proud', 'proud'], ['cop', 'cross', 'angry'], ['kid', 'cheer', 'grin'], ['mason', 'proud', 'smirk'], ['grandma', 'idle', 'surprised']];
export function stage(_f: number): Stage {
  const P: PersonP[] = ROW.map(([who, act, expr], i) => ({who, p: [-1.75 + i * 0.72, 0, (i % 2) * 0.2] as V3, act, expr, gaze: 'cam' as const}));
  P.push({who: 'youngman', p: STOOL, act: 'idle', expr: 'worried', sit: true, gaze: 'cam'});
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 10, nStoryCars: 0};
}
