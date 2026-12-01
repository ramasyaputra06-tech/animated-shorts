// Krakatoa: time of day per scene (changes on the cuts). Rodrigues at night, the eruption morning (~10 am local), London afternoon,
// America at sunset (the red skies), the new island at dawn. The London study is an interior.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
export const TOD: [number, Tod][] = [[0, 'night'], [R.ship, 'morning'], [R.globe, 'afternoon'], [R.coast, 'morning'], [R.america, 'sunset'], [R.paper, 'dawn']];
export const INTERIOR = {shots: ['globe'] as string[], centre: [0, -1] as [number, number], pool: [-0.6, 0, -1.6] as [number, number, number],
  lamp: [1.0, 3.0, -0.6] as [number, number, number], lampPt: [1.9, 1.3, -2.0] as [number, number, number], cool: [2.4, 2.2, -2.6] as [number, number, number], warm: [1.9, 1.4, -2.0] as [number, number, number]};
export const MOOD = (_f: number) => 0;

/** v3: the chief stands right in front of the police-post wall in the report shot: screen-space AO drew a dark halo around him */
export const AO_SHOT: Record<string, number> = {report: 0.2};
/** v3: in the report shot the chief sits by the oil lamp: warm lamp light on the characters instead of the blue moonlight (face read grey) */
export const CHAR_LIGHT_SHOT: Record<string, {tint: string; face: Tod; lamp?: [number, number, number]}> = {report: {tint: '#ffd6b0', face: 'workshop' as Tod, lamp: [5.86, 0.98, 2.19] as [number, number, number]}};   // lamp = the police post's oil lamp (world);
/** v3 premium-light loop (08_PREMIUM_LIGHT, measured on 20 day frames, tools/look_round.sh): sun shade over the frame - cloud shadows 0.5 +
 *  ground shade 0.45 (cast-shadow area 5.5 % -> 22 %, bottom third 50 %, middle 15 %), no glow cards behind characters, haze pushed back 1.6x,
 *  exposure +15 % (veil 22.7 -> 20.0) */
export const EXP = 'cookie=0.5+fg=0.45+nohalo+fogk=1.6+ev=1.15';
