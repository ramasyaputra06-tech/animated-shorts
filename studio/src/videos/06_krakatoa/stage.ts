// Krakatoa: who is where, doing what, per shot (local frame lf; W(shot, word) = local frame of a word).
import {TOTAL, shotAt, W, cl, type V3} from '../../engine/core/clock';
import {pathAt} from '../../engine/core/staging';
import {PersonP, seq, gazeSeq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
const SEA: V3 = [-20, 1, -160];
/** firemen + hose cart run in from screen right on the America street, then stop (shared with set.tsx) */
// v2: they run in on "called the fire brigade" (in v1 the run happened during grandma's close-up, unseen) and stop before "To"
// v3: a believable jog (~3 m/s, v2 peaked at 15 m/s) on a lateral line (no front/side view flicker); start on "People", stop before "To"
const RUN0 = W('america', 'People'), RUN1 = W('america', 'To') - 6;
export const FIRE_PATH: [number, number, number][] = [[RUN0, 8.2, 7.6], [RUN1, 1.4, 8.1]];
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], extra: string[] = [];
  switch (s.name) {
    case 'hook':
    { // v2: walks onto the pier, cups a hand to his ear at "heard", turns to the sea, then back to us on "cannons"
      const hd = W('hook', 'heard'), [x, z] = pathAt([[0, 1.25, -1.6], [Math.max(8, hd - 2), 0.2, -1.6]], lf);
      P.push({who: 'cop', p: [x, 0, z], ...seq(lf, [[0, 'walk', 'neutral'], [Math.max(8, hd - 2), 'idle', 'neutral'], [hd, 'listen', 'worried'], [W('hook', 'cannons'), 'think', 'surprised']]),
        ...gazeSeq(lf, [[0, 'cam'], [hd + 4, SEA], [W('hook', 'cannons'), 'cam'], [W('hook', 'away'), SEA]])});
    }
      break;
    case 'report':
    { // v4: the chief mouths the words he writes; the locals walk into frame just before "But" and settle (reference: entries ease out)
      const but = W('report', 'But'), a0 = but - 24, a1 = but + 10;
      P.push({who: 'cop', p: [5.2, 0, 2.8], noShadow: true, ...seq(lf, [[0, 'think', 'worried'], [W('report', 'like'), 'idle', 'neutral']]),
        talk: lf >= W('report', 'like') && lf <= W('report', 'guns') + 8, gaze: [5.43, 0.8, 2.19]});
      // shopper2 leads in the front lane and stops on "But"; grandma follows in the back lane, always behind him (no crossing)
      const [sx, sz] = pathAt([[a0, -0.9, 1.2], [but, 2.2, 1.2]], lf), [gx, gz] = pathAt([[a0 + 6, -2.4, 1.6], [a1 + 8, 1.2, 1.6]], lf);
      P.push({who: 'grandma', p: [gx, 0, gz], ...seq(lf, [[0, 'walk', 'neutral'], [a1 + 8, 'idle', 'neutral'], [W('report', 'No'), 'shrug', 'worried']]), gaze: SEA});
      P.push({who: 'shopper2', p: [sx, 0, sz], ...seq(lf, [[0, 'walk', 'neutral'], [but, 'idle', 'neutral'], [W('report', 'warships') + 6, 'shrug', 'smirk']]), gaze: SEA});
    }
      extra.push('lamps');
      break;
    case 'ship':
      P.push({who: 'magee', p: [-1.6, 0, 7.05], act: 'idle', expr: 'proud', gaze: [0.8, 1.5, -20]});
      P.push({who: 'man', p: [1.4, 0, -2.2], act: 'pull', expr: 'neutral', gaze: [2.9, 1.0, -1]});
      P.push({who: 'youngman', p: [-1.2, 0, -1.4], act: 'idle', expr: 'happy', gaze: 'cam'});
      break;
    case 'booms': {
      const b1 = W('booms', 'boom'), b2 = W('booms', 'another'), b3 = W('booms', 'loudest');
      // v2: flinch on boom 1, look for it on boom 2, hands over the ears on "loudest"
      const V: V3 = [-40, 6, -60];
      P.push({who: 'magee', p: [-1.6, 0, 7.05], ...seq(lf, [[0, 'idle', 'surprised'], [b2, 'lookSide', 'worried'], [b3, 'ears', 'shock']]), ...gazeSeq(lf, [[0, 'cam'], [b1 + 3, V]])});
      P.push({who: 'man', p: [1.4, 0, -2.2], ...seq(lf, [[0, 'pull', 'neutral'], [b1, 'idle', 'surprised'], [b2, 'shrug', 'worried'], [b3, 'ears', 'shock']]), ...gazeSeq(lf, [[0, [2.9, 1.0, -1]], [b1 + 2, V], [b3 + 6, 'cam']])});
      P.push({who: 'youngman', p: [-1.2, 0, -1.4], ...seq(lf, [[0, 'idle', 'happy'], [b1, 'idle', 'surprised'], [b2, 'lookSide', 'worried'], [b3, 'ears', 'rage']]), ...gazeSeq(lf, [[0, 'cam'], [b1 + 2, V], [b3 + 4, 'cam']])});
      break; }
    case 'crew':
      P.push({who: 'man', p: [1.4, 0, -2.2], ...seq(lf, [[0, 'slump', 'tired'], [W('crew', 'burst'), 'tired', 'sad']]), gaze: 'cam'});
      P.push({who: 'youngman', p: [-1.2, 0, -1.4], ...seq(lf, [[0, 'tired', 'worried'], [W('crew', 'burst'), 'slump', 'sad']]), gaze: 'cam'});
      P.push({who: 'magee', p: [-1.6, 0, 7.05], ...seq(lf, [[0, 'idle', 'worried'], [W('crew', 'captain'), 'think', 'worried']]), gaze: [-1.6, 0.83, 7.7], talk: lf >= W('crew', 'I') && lf <= W('crew', 'come') + 8});
      break;
    case 'globe':
      P.push({who: 'goldman', p: [-0.6, 0, -1.4], ...seq(lf, [[0, 'think', 'neutral'], [W('globe', 'barometers'), 'point', 'surprised'], [W('globe', 'again'), 'eureka', 'shock']]), gaze: [-1.3, 1.9, -3]});
      break;
    case 'america': {
      const red = W('america', 'red'), [fx, fz] = pathAt(FIRE_PATH, lf), run = lf >= RUN0 && lf < FIRE_PATH[1][0];
      // v2: grandma points up, the others react in turn, the firemen RUN in and spray at the sky
      const UP: V3 = [-1, 40, -20], ppl = W('america', 'People'), to = W('america', 'To');
      P.push({who: 'grandma', p: [-1.0, 0, 7.4], ...seq(lf, [[0, 'idle', 'neutral'], [red - 8, 'point', 'shock']]), pointUp: true, ...gazeSeq(lf, [[0, 'cam'], [red - 6, UP]])});
      P.push({who: 'shopper2', p: [-0.2, 0, 7.7], ...seq(lf, [[0, 'idle', 'neutral'], [red + 4, 'shrug', 'worried'], [ppl, 'wave', 'shock']]), ...gazeSeq(lf, [[0, 'cam'], [red + 2, UP], [ppl, [6, 1, 8]]])});
      P.push({who: 'kid', p: [0.35, 0, 7.3], ...seq(lf, [[0, 'idle', 'happy'], [red + 8, 'bounce', 'grin'], [to, 'idle', 'surprised']]), ...gazeSeq(lf, [[0, 'cam'], [red + 6, UP], [to, [fx, 1, fz]]])});
      if (lf >= RUN0 - 1) {   // v3: the firemen enter the scene running in from off-frame (no one waits by the camera)
      P.push({who: 'man', p: [fx, 0, fz], ...seq(lf, [[0, 'idle', 'angry'], [RUN0, 'run', 'angry'], [FIRE_PATH[1][0], 'push', 'angry'], [to, 'push', 'proud']]), pace: run ? 1.7 : undefined, ...gazeSeq(lf, [[0, 'cam'], [to - 4, UP]])});
      P.push({who: 'rancher', p: [fx + 0.6, 0, fz - 0.5], ...seq(lf, [[0, 'idle', 'surprised'], [RUN0, 'run', 'surprised'], [FIRE_PATH[1][0], 'idle', 'surprised'], [to, 'eureka', 'proud'], [W('america', 'sky'), 'shrug', 'worried']]), pace: run ? 1.7 : undefined, ...gazeSeq(lf, [[0, 'cam'], [to, UP], [W('america', 'sky'), 'cam']])});
      }
      break; }
    case 'paper':
    case 'island':
      P.push({who: 'youngwoman', p: [0, 0, 2.0], ...seq(s.name === 'paper' ? lf : 99, [[0, 'idle', 'surprised'], [s.name === 'paper' ? W('paper', 'its') : 0, 'idle', 'shock']]), gaze: s.name === 'island' ? [0, 3, -15.6] : 'cam'});
      break;
  }
  void cl;
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 18.5, nStoryCars: 0};
}
