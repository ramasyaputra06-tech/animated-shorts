// Krakatoa: who is where, doing what, per shot (local frame lf; W(shot, word) = local frame of a word).
import {TOTAL, shotAt, W, cl, type V3} from '../../engine/core/clock';
import {pathAt} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
const SEA: V3 = [-20, 1, -160];
/** firemen + hose cart run in from screen right on the America street, then stop (shared with set.tsx) */
export const FIRE_PATH: [number, number, number][] = [[0, 7.5, 8.2], [70, 1.4, 8.1]];
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], extra: string[] = [];
  switch (s.name) {
    case 'hook':
      P.push({who: 'cop', p: [0.2, 0, -1.6], ...seq(lf, [[0, 'idle', 'neutral'], [W('hook', 'heard'), 'lookSide', 'worried'], [W('hook', 'cannons'), 'think', 'surprised']]), gaze: lf < W('hook', 'cannons') ? 'cam' : SEA});
      break;
    case 'report':
      P.push({who: 'cop', p: [5.2, 0, 2.8], ...seq(lf, [[0, 'think', 'worried'], [W('report', 'like'), 'idle', 'neutral']]), gaze: [5.43, 0.8, 2.19]});
      P.push({who: 'grandma', p: [1.2, 0, 1.6], ...seq(lf, [[0, 'idle', 'neutral'], [W('report', 'No'), 'shrug', 'worried']]), gaze: SEA});
      P.push({who: 'shopper2', p: [2.2, 0, 1.2], ...seq(lf, [[0, 'idle', 'neutral'], [W('report', 'warships') + 6, 'shrug', 'smirk']]), gaze: SEA});
      extra.push('lamps');
      break;
    case 'ship':
      P.push({who: 'magee', p: [0.8, 0, 7.25], act: 'idle', expr: 'proud', gaze: [0.8, 1.5, -20]});
      P.push({who: 'man', p: [1.4, 0, -2.2], act: 'pull', expr: 'neutral', gaze: [2.9, 1.0, -1]});
      P.push({who: 'youngman', p: [-1.2, 0, -1.4], act: 'idle', expr: 'happy', gaze: 'cam'});
      break;
    case 'booms': {
      const b1 = W('booms', 'boom'), b2 = W('booms', 'another'), b3 = W('booms', 'loudest');
      P.push({who: 'magee', p: [0.8, 0, 7.25], ...seq(lf, [[0, 'idle', 'surprised'], [b3, 'cheer', 'shock']]), gaze: [-40, 6, -60]});
      P.push({who: 'man', p: [1.4, 0, -2.2], ...seq(lf, [[0, 'pull', 'neutral'], [b1, 'idle', 'surprised'], [b2, 'shrug', 'worried'], [b3, 'cheer', 'shock']]), gaze: [-40, 6, -60]});
      P.push({who: 'youngman', p: [-1.2, 0, -1.4], ...seq(lf, [[0, 'idle', 'happy'], [b1, 'idle', 'surprised'], [b2, 'lookSide', 'worried'], [b3, 'cheer', 'rage']]), gaze: [-40, 6, -60]});
      break; }
    case 'crew':
      P.push({who: 'man', p: [1.4, 0, -2.2], ...seq(lf, [[0, 'slump', 'tired'], [W('crew', 'burst'), 'tired', 'sad']]), gaze: 'cam'});
      P.push({who: 'youngman', p: [-1.2, 0, -1.4], ...seq(lf, [[0, 'tired', 'worried'], [W('crew', 'burst'), 'slump', 'sad']]), gaze: 'cam'});
      P.push({who: 'magee', p: [-1.6, 0, 7.05], ...seq(lf, [[0, 'idle', 'worried'], [W('crew', 'captain'), 'think', 'worried']]), gaze: [-1.6, 0.83, 7.7]});
      break;
    case 'globe':
      P.push({who: 'goldman', p: [-0.6, 0, -1.4], ...seq(lf, [[0, 'think', 'neutral'], [W('globe', 'barometers'), 'point', 'surprised'], [W('globe', 'again'), 'eureka', 'shock']]), gaze: [-1.3, 1.9, -3]});
      break;
    case 'america': {
      const red = W('america', 'red'), [fx, fz] = pathAt(FIRE_PATH, lf), run = lf < FIRE_PATH[1][0];
      P.push({who: 'grandma', p: [-1.0, 0, 7.4], ...seq(lf, [[0, 'idle', 'neutral'], [red - 8, 'point', 'shock']]), pointUp: true, gaze: lf < red ? 'cam' : [-1, 40, -20]});
      P.push({who: 'shopper2', p: [-0.2, 0, 7.7], ...seq(lf, [[0, 'idle', 'neutral'], [red, 'shrug', 'worried'], [W('america', 'People'), 'wave', 'shock']]), gaze: 'cam'});
      P.push({who: 'kid', p: [0.35, 0, 7.3], ...seq(lf, [[0, 'idle', 'happy'], [red, 'cheer', 'grin'], [W('america', 'To'), 'idle', 'surprised']]), gaze: 'cam'});
      P.push({who: 'man', p: [fx, 0, fz], ...seq(lf, [[0, 'walk', 'angry'], [FIRE_PATH[1][0], 'push', 'angry'], [W('america', 'To'), 'push', 'proud']]), pace: run ? 1.6 : undefined, gaze: 'cam'});
      P.push({who: 'rancher', p: [fx + 0.6, 0, fz - 0.5], ...seq(lf, [[0, 'walk', 'surprised'], [FIRE_PATH[1][0], 'idle', 'surprised'], [W('america', 'sky'), 'shrug', 'worried']]), pace: run ? 1.6 : undefined, gaze: 'cam'});
      break; }
    case 'paper':
    case 'island':
      P.push({who: 'youngwoman', p: [0, 0, 2.0], ...seq(s.name === 'paper' ? lf : 99, [[0, 'idle', 'surprised'], [s.name === 'paper' ? W('paper', 'its') : 0, 'idle', 'shock']]), gaze: s.name === 'island' ? [0, 3, -15.6] : 'cam'});
      break;
  }
  void cl;
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 18.5, nStoryCars: 0};
}
