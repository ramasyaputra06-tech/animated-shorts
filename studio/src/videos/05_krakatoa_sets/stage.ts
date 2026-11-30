// Krakatoa set preview: who stands where in each set (scale + framing check).
import {TOTAL, shotAt} from '../../engine/core/clock';
import {PersonP} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
export function stage(f: number): Stage {
  const s = shotAt(f), P: PersonP[] = [], extra: string[] = [];
  switch (s.name) {
    case 'pier': P.push({who: 'cop', p: [0.2, 0, -1.6], act: 'think', expr: 'worried', gaze: [-20, 1, -160]}, {who: 'grandma', p: [-2.4, 0, 4.2], act: 'idle', expr: 'neutral', gaze: [0, 1, -20]}, {who: 'shopper2', p: [-3.3, 0, 4.8], act: 'idle', expr: 'neutral', gaze: [0, 1, -20]}); break;
    case 'deck': P.push({who: 'magee', p: [-1.6, 0, 5.8], act: 'idle', expr: 'worried', gaze: 'cam'}, {who: 'man', p: [1.4, 0, -2.2], act: 'idle', expr: 'surprised', gaze: 'cam'}, {who: 'youngman', p: [-1.2, 0, -1.4], act: 'idle', expr: 'shock', gaze: 'cam'}); break;
    case 'globe': P.push({who: 'goldman', p: [-0.6, 0, -1.4], act: 'point', expr: 'surprised', gaze: [-1.3, 1.9, -3]}); break;
    case 'america': P.push({who: 'grandma', p: [-1.0, 0, 7.4], act: 'point', expr: 'shock', pointUp: true, gaze: 'cam'}, {who: 'shopper2', p: [-0.2, 0, 7.7], act: 'idle', expr: 'worried', gaze: 'cam'}, {who: 'kid', p: [0.35, 0, 7.3], act: 'cheer', expr: 'grin', gaze: 'cam'},
      {who: 'man', p: [0.9, 0, 8.1], act: 'push', expr: 'angry', gaze: 'cam'}, {who: 'rancher', p: [1.5, 0, 7.6], act: 'idle', expr: 'surprised', gaze: 'cam'}); break;
    case 'island': P.push({who: 'youngwoman', p: [0, 0, 2.0], act: 'idle', expr: 'surprised', gaze: 'cam'}); break;
  }
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 18.5, nStoryCars: 0};
}
