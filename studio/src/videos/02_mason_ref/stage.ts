// Character reference: the mason stands centre, smug, looking at the viewer.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {PersonP} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
export const MASON_AT: V3 = [0, 0, 0];
export function stage(_f: number): Stage {
  const P: PersonP[] = [{who: 'mason', p: MASON_AT, act: 'proud', expr: 'smirk', gaze: 'cam', turn: 0.5}];
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 10, nStoryCars: 0};
}
