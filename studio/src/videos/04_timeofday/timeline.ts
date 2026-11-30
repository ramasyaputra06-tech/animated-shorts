// TIME OF DAY test (stills only): one second per time of day, the mason walks across the whole time.
export const FPS = 30;
export const OLD_TOTAL = 210;
export const WORDS: [string, number, number][] = [];
export const CAPS: [number, number][] = [];
export const SHOT_START: Record<string, number> = {all: 0};
export const SHOT_REAL: Record<string, number> = {all: 0};
export const WORDS_REAL = WORDS;
export const END_REAL = 7.0;
export const VOICE_END = 7.0;
export const WARP: [number, number][] = [[0, 0], [7, 7]];
export const warp = (t: number) => t;
