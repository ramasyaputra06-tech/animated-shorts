// The Wrong Turn: Sarajevo, a sunny June morning (the shots were fired around 10:50); the map scene is a dim general-staff room.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';
export const TOD: [number, Tod][] = [[0, 'morning'], [R.domino, 'afternoon'], [R.plate, 'morning']];
export const INTERIOR = {shots: ['domino'] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.6, 0] as [number, number, number], lampPt: [0, 2.0, 1.2] as [number, number, number], cool: [4, 2.4, -4] as [number, number, number], warm: [0, 2.4, 1.0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
/** characters sit in an open car: AO under the car seats would draw halos around them */
export const AO_SHOT: Record<string, number> = {hook: 0.4, shots: 0.4};
export const CHAR_LIGHT_SHOT: Record<string, {tint: string; face: Tod; lamp?: [number, number, number]}> = {};
/** the premium-light switches measured on video 06 (08_PREMIUM_LIGHT loop) */
export const EXP = 'cookie=0.5+fg=0.55+nofog+nohalo+ev=1.0+sun=1.45+fill=0.6+hsat=1.5+fbrim=0.12+fao=0.08+fcast=0.45+life=1.8';
