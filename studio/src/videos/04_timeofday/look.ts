// TIME OF DAY test: every second a different time; SUN (optional) would turn the sun for the whole story, e.g. {az: 60}.
import type {Tod} from '../../engine/look/look';
export const TOD: [number, Tod][] = [[0, 'night'], [1, 'dawn'], [2, 'morning'], [3, 'noon'], [4, 'afternoon'], [5, 'sunset'], [6, 'dusk']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
