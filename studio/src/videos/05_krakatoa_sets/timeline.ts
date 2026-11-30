// Krakatoa SET PREVIEW (stills only, no voice yet): one second per set.
export const FPS = 30;
export const OLD_TOTAL = 210;
export const WORDS: [string, number, number][] = [];
export const CAPS: [number, number][] = [];
export const SHOT_START: Record<string, number> = {pier: 0, deck: 30, erupt: 60, globe: 90, coast: 120, america: 150, island: 180};
export const SHOT_REAL: Record<string, number> = {pier: 0, deck: 1, erupt: 2, globe: 3, coast: 4, america: 5, island: 6};
export const WORDS_REAL = WORDS;
export const END_REAL = 7.0;
export const VOICE_END = 7.0;
export const WARP: [number, number][] = [[0, 0], [7, 7]];
export const warp = (t: number) => t;
