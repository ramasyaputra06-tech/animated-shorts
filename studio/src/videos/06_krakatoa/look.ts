// Krakatoa: time of day per scene (changes on the cuts). Rodrigues at night, the eruption morning (~10 am local), London afternoon,
// America at sunset (the red skies), the new island at dawn. The London study is an interior.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
export const TOD: [number, Tod][] = [[0, 'night'], [R.ship, 'morning'], [R.globe, 'afternoon'], [R.coast, 'morning'], [R.america, 'sunset'], [R.paper, 'dawn']];
export const INTERIOR = {shots: ['globe'] as string[], centre: [0, -1] as [number, number], pool: [-0.6, 0, -1.6] as [number, number, number],
  lamp: [1.0, 3.0, -0.6] as [number, number, number], lampPt: [1.9, 1.3, -2.0] as [number, number, number], cool: [2.4, 2.2, -2.6] as [number, number, number], warm: [1.9, 1.4, -2.0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
