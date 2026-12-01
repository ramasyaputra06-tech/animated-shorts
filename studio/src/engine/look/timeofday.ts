// v2 (reference 'How One Cart...' measured): saturation x0.88, shadows lifted, vignette x0.6 -> less shadow area, calmer colour, clearer edges.
// TIME OF DAY: one table with everything that changes between night, dawn, morning, noon, afternoon, sunset and dusk.
// A story picks the time per beat in '@story/look' TOD (e.g. [[0, 'morning'], [12.4, 'sunset']]) and can turn the sun with
// SUN = {az, el} (degrees). look.ts merges these presets into LOOK_LIGHT / LOOK_FOG / LOOK_SKY / LOOK_GRADE / ... so the renderer,
// the sky, the face light and the character shadows all follow the same sun.
//
// Sun direction: az = compass angle seen from the scene centre, 0 = from the camera side (+z), 90 = from screen right (+x),
// 180 = from behind the set (back light). el = height above the horizon (deg). Low sun -> long shadows, high sun -> short ones.
// Values were set against the reference measurements (studio/refs): lit share ~15-20 %, shadow share ~45-55 %, shadows ~66 % darker
// than lit surfaces, saturation ~35 %, warm share ~25 % (day), so the grades are calmer than the old day/golden presets.
import type {GradeParams} from './ink';
import type {ColourOpts} from './premium';

export type TimeOfDay = 'night' | 'dawn' | 'morning' | 'noon' | 'afternoon' | 'sunset' | 'dusk';
export const TIMES: TimeOfDay[] = ['night', 'dawn', 'morning', 'noon', 'afternoon', 'sunset', 'dusk'];

type M3 = [number, number, number];
export type Rig = {sun: string; sunI: number; sunOff: M3; skyFill: string; groundFill: string; hemiI: number; amb: string; ambI: number; rim: string; rimI: number; bounce: string; bounceI: number; shadowRadius: number};
export type SkyDef = {stops: [number, string][]; cap: string; skyline: [string, string]; cloud: string; cloudShade: string; glow?: [number, string]; stars?: number; disc?: {col: string; size: number; glow: string}};
type Preset = {
  /** label shown in docs / test sheets (Indonesian + English) */
  label: string;
  az: number; el: number;            // default sun (moon at night) direction, degrees
  rig: Omit<Rig, 'sunOff' | 'shadowRadius'> & {shadowRadius?: number};
  fog: {color: string; near: number; far: number};
  sky: SkyDef;
  charTint: string;                  // light colour on the painted characters (faces only take 20 % of it)
  halo: {color: string; opacity: number};
  grade: GradeParams;
  colour: ColourOpts;
};

/** sun offset (world, toward the sun) from az / el - 13 m like the original rigs (the shadow light sits LOOK_PREM.shadow.dist along it) */
export const sunFrom = (az: number, el: number, r = 13): M3 => {
  const a = az * Math.PI / 180, e = Math.max(el, 1.5) * Math.PI / 180;   // never exactly on the horizon (shadow maths)
  return [r * Math.cos(e) * Math.sin(a), r * Math.sin(e), r * Math.cos(e) * Math.cos(a)];
};

const KY_DAY = [0.0, 0.12, 0.265, 0.512, 0.76, 0.905, 0.985];
export const TIME_PRESETS: Record<TimeOfDay, Preset> = {
  night: {
    label: 'Malam / night (moonlight)', az: -35, el: 42,
    rig: {sun: '#9db2ff', sunI: 1.6, skyFill: '#2a3870', groundFill: '#141a30', hemiI: 0.95, amb: '#3a4680', ambI: 0.26, rim: '#8aa4ff', rimI: 0.7, bounce: '#2a3060', bounceI: 0.05, shadowRadius: 4},
    fog: {color: '#1c2546', near: 12, far: 90},
    sky: {stops: [[0, '#060a1c'], [0.5, '#0e1838'], [0.8, '#1b2856'], [0.9, '#283766'], [1, '#18213f']], cap: '#060a1c',
      skyline: ['rgba(40,52,96,.85)', 'rgba(30,40,80,.9)'], cloud: 'rgba(70,84,130,.7)', cloudShade: 'rgba(20,26,60,.6)', stars: 260,
      disc: {col: '#eef2ff', size: 3.2, glow: 'rgba(160,180,255,.35)'}},
    charTint: '#8e9cd0', halo: {color: '#6f86ff', opacity: 0.1},
    grade: {ky: [0.0, 0.09, 0.195, 0.372, 0.58, 0.78, 0.92], sat: [0.748, 0.748, 0.704], tintS: [0.06, -0.005], tintM: [0.045, -0.01], tintH: [0.02, 0.0], vig: [0.288, 0.38]},
    colour: {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.25, -0.25, 0.0, -0.2], hue2: [0.0, 0.85]},
  },
  dawn: {
    label: 'Fajar, mau terbit / sunrise', az: -75, el: 5,
    rig: {sun: '#ffb490', sunI: 3.1, skyFill: '#8c8ccc', groundFill: '#76687a', hemiI: 1.05, amb: '#9a8ec0', ambI: 0.2, rim: '#ffb898', rimI: 0.9, bounce: '#c08070', bounceI: 0.15},
    fog: {color: '#c8a8c0', near: 20, far: 140},
    sky: {stops: [[0, '#2a3170'], [0.45, '#6a6aac'], [0.7, '#c890b0'], [0.84, '#ffb08a'], [0.9, '#ffd2a0'], [1, '#c09098']], cap: '#2a3170',
      skyline: ['rgba(150,120,160,.6)', 'rgba(120,100,150,.65)'], cloud: 'rgba(255,200,190,.9)', cloudShade: 'rgba(150,110,160,.5)', glow: [0.86, 'rgba(255,214,170,.8)'],
      disc: {col: '#ffe2b0', size: 6, glow: 'rgba(255,180,120,.55)'}},
    charTint: '#ffd9c8', halo: {color: '#ffc8b0', opacity: 0.18},
    grade: {ky: [0.0, 0.12, 0.265, 0.492, 0.74, 0.9, 0.98], sat: [0.81, 0.862, 0.836], tintS: [0.05, 0.012], tintM: [0.012, 0.01], tintH: [-0.012, 0.018], vig: [0.216, 0.45]},
    colour: {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.35, -0.12, 0.0, -0.1], hue2: [-0.1, 0.84]},
  },
  morning: {
    label: 'Pagi / morning', az: -50, el: 24,
    rig: {sun: '#ffe6c4', sunI: 5.2, skyFill: '#a6bdf0', groundFill: '#b8a898', hemiI: 1.3, amb: '#b8c4e8', ambI: 0.2, rim: '#e8eeff', rimI: 0.8, bounce: '#ffd8b8', bounceI: 0.24},
    fog: {color: '#c8daf0', near: 24, far: 170},
    sky: {stops: [[0, '#3f86dc'], [0.45, '#7fb4ea'], [0.75, '#c6dcf2'], [0.88, '#f2ece0'], [1, '#e6e2dc']], cap: '#3f86dc',
      skyline: ['rgba(160,186,222,.7)', 'rgba(140,166,208,.75)'], cloud: 'rgba(255,255,255,.96)', cloudShade: 'rgba(170,186,226,.5)',
      disc: {col: '#fff6e0', size: 4, glow: 'rgba(255,240,210,.45)'}},
    charTint: '#fffaf2', halo: {color: '#eef4ff', opacity: 0.14},
    grade: {ky: KY_DAY, sat: [0.836, 0.968, 0.88], tintS: [0.025, 0.004], tintM: [0.006, 0.0], tintH: [-0.01, 0.008], vig: [0.192, 0.42]},
    colour: {vib: [0.1, 0.08, 0.3, 0.5], hue: [0.4, -0.1, 0.0, -0.45], hue2: [0.0, 0.9]},
  },
  noon: {
    label: 'Siang / noon (high sun, short shadows)', az: -20, el: 68,
    rig: {sun: '#fffaf0', sunI: 6.4, skyFill: '#b0c4ea', groundFill: '#c4b4a0', hemiI: 1.15, amb: '#c4cce4', ambI: 0.2, rim: '#f0f2ff', rimI: 0.6, bounce: '#ffe6c8', bounceI: 0.32},
    fog: {color: '#cfe0f4', near: 30, far: 200},
    sky: {stops: [[0, '#2a6fd6'], [0.4, '#5a9ae6'], [0.72, '#a2c8f0'], [0.88, '#dceaf6'], [1, '#e2e8ee']], cap: '#2a6fd6',
      skyline: ['rgba(158,184,222,.75)', 'rgba(138,164,208,.8)'], cloud: 'rgba(255,255,255,.97)', cloudShade: 'rgba(160,178,222,.5)',
      disc: {col: '#ffffff', size: 3.5, glow: 'rgba(255,255,240,.4)'}},
    charTint: '#ffffff', halo: {color: '#ffffff', opacity: 0.12},
    grade: {ky: KY_DAY, sat: [0.836, 0.986, 0.88], tintS: [0.02, 0.0], tintM: [0.004, 0.0], tintH: [-0.004, 0.002], vig: [0.18, 0.42]},
    colour: {vib: [0.1, 0.08, 0.3, 0.5], hue: [0.45, -0.15, 0.0, -0.45], hue2: [0.0, 0.92]},
  },
  afternoon: {
    label: 'Sore / afternoon', az: 45, el: 32,
    rig: {sun: '#ffd8a4', sunI: 5.8, skyFill: '#a8b0dc', groundFill: '#c8a888', hemiI: 1.3, amb: '#beb6d6', ambI: 0.22, rim: '#ffe2c0', rimI: 0.8, bounce: '#ffcc98', bounceI: 0.3},
    fog: {color: '#e0d4c8', near: 24, far: 160},
    sky: {stops: [[0, '#3a76cc'], [0.45, '#78aee0'], [0.74, '#c4d6e8'], [0.88, '#f0e2cc'], [1, '#e6d6c4']], cap: '#3a76cc',
      skyline: ['rgba(170,176,210,.7)', 'rgba(150,156,196,.75)'], cloud: 'rgba(255,246,234,.96)', cloudShade: 'rgba(186,170,206,.5)',
      disc: {col: '#fff0d0', size: 4.2, glow: 'rgba(255,220,170,.45)'}},
    charTint: '#fff2e2', halo: {color: '#ffe6c8', opacity: 0.16},
    grade: {ky: KY_DAY, sat: [0.836, 0.986, 0.898], tintS: [0.022, 0.01], tintM: [-0.002, 0.006], tintH: [-0.014, 0.012], vig: [0.192, 0.43]},
    colour: {vib: [0.05, 0.08, 0.3, 0.5], hue: [0.4, -0.12, 0.0, -0.3], hue2: [0.0, 0.88]},
  },
  sunset: {
    label: 'Mau terbenam / sunset', az: 75, el: 6,
    rig: {sun: '#ff9e64', sunI: 4.2, skyFill: '#8c8ac8', groundFill: '#9a7478', hemiI: 1.15, amb: '#a890c0', ambI: 0.2, rim: '#ffb080', rimI: 1.1, bounce: '#ff9a70', bounceI: 0.3},
    fog: {color: '#e8a890', near: 20, far: 140},
    sky: {stops: [[0, '#2c3a8a'], [0.38, '#6a5aa8'], [0.6, '#c86a8a'], [0.76, '#f48a5a'], [0.88, '#ffb860'], [1, '#d88870']], cap: '#2c3a8a',
      skyline: ['rgba(186,118,140,.6)', 'rgba(150,96,130,.65)'], cloud: 'rgba(255,190,150,.95)', cloudShade: 'rgba(170,96,140,.55)', glow: [0.86, 'rgba(255,210,140,.85)'],
      disc: {col: '#ffd890', size: 6.5, glow: 'rgba(255,150,80,.6)'}},
    charTint: '#ffd2b4', halo: {color: '#ffc090', opacity: 0.22},
    grade: {ky: [0.0, 0.12, 0.265, 0.492, 0.74, 0.9, 0.98], sat: [0.836, 0.898, 0.862], tintS: [0.045, 0.014], tintM: [0.004, 0.01], tintH: [-0.022, 0.018], vig: [0.216, 0.45]},
    colour: {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.4, -0.12, 0.0, -0.15], hue2: [-0.1, 0.82]},
  },
  dusk: {
    label: 'Senja / dusk (blue hour, sun just set)', az: 80, el: 2,
    rig: {sun: '#ff9a88', sunI: 1.0, skyFill: '#5a64b0', groundFill: '#4a3a5a', hemiI: 1.35, amb: '#6a70b0', ambI: 0.3, rim: '#b0a0ff', rimI: 0.6, bounce: '#7a5a80', bounceI: 0.1, shadowRadius: 10},
    fog: {color: '#5a5a98', near: 14, far: 110},
    sky: {stops: [[0, '#141c4a'], [0.45, '#30387a'], [0.7, '#6a5a9a'], [0.84, '#c07a90'], [0.9, '#e0957e'], [1, '#7a5a7a']], cap: '#141c4a',
      skyline: ['rgba(70,64,120,.8)', 'rgba(56,50,104,.85)'], cloud: 'rgba(200,150,180,.85)', cloudShade: 'rgba(70,60,120,.6)', glow: [0.88, 'rgba(255,170,130,.6)'], stars: 60},
    charTint: '#b8b0d8', halo: {color: '#a89cff', opacity: 0.14},
    grade: {ky: [0.0, 0.1, 0.225, 0.432, 0.66, 0.84, 0.95], sat: [0.836, 0.88, 0.836], tintS: [0.05, 0.012], tintM: [0.03, 0.01], tintH: [0.0, 0.012], vig: [0.252, 0.42]},
    colour: {vib: [0.0, 0.08, 0.3, 0.5], hue: [0.3, -0.2, 0.0, -0.2], hue2: [0.0, 0.85]},
  },
};
