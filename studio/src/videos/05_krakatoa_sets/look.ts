// Krakatoa set preview: the time of day of each scene in the final script.
import type {Tod} from '../../engine/look/look';
export const TOD: [number, Tod][] = [[0, 'night'], [1, 'morning'], [2, 'morning'], [3, 'afternoon'], [4, 'morning'], [5, 'sunset'], [6, 'dawn']];
export const INTERIOR = {shots: ['globe'] as string[], centre: [0, -1] as [number, number], pool: [-0.6, 0, -1.6] as [number, number, number],
  lamp: [1.0, 3.0, -0.6] as [number, number, number], lampPt: [1.9, 1.3, -2.0] as [number, number, number], cool: [2.4, 2.2, -2.6] as [number, number, number], warm: [1.9, 1.4, -2.0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
