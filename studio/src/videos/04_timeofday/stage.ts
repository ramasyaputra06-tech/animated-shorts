// TIME OF DAY test: the mason walks left -> right through the courtyard (his shadow must follow), the cop and the kid stand still.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {PersonP} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
export const STOOL: V3 = [50, 0, 50];   // (no stool in this test: parked off set)
export function stage(f: number): Stage {
  const x = -1.6 + (f / 210) * 3.2;   // ~0.46 m/s
  const P: PersonP[] = [
    {who: 'cop', p: [-0.9, 0, -0.6], act: 'cross', expr: 'neutral', gaze: 'cam'},
    {who: 'kid', p: [1.0, 0, -0.5], act: 'idle', expr: 'happy', gaze: 'cam'},
    {who: 'mason', p: [x, 0, 0.6], act: 'walk', expr: 'smirk', lf: f, gaze: 'cam'},
  ];
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 10, nStoryCars: 0};
}
