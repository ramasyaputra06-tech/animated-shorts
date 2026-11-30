// TEMPLATE timeline (placeholder words). For a real video this file is GENERATED:
//   python3 src/engine/tools/timeline.py script.txt words.json ../../../public/<id>/voice.wav timeline.ts
export const FPS = 30;
export const OLD_TOTAL = 30;
export const WORDS: [string, number, number][] = [];
export const CAPS: [number, number][] = [];
export const SHOT_START: Record<string, number> = {intro: 0};
export const SHOT_REAL: Record<string, number> = {intro: 0};
export const WORDS_REAL = WORDS;
export const END_REAL = 1.0;
export const VOICE_END = 1.0;
export const WARP: [number, number][] = [[0, 0], [1, 1]];
export const warp = (t: number) => t;
