# Time of day (cahaya per waktu)

Seven presets live in `src/engine/look/timeofday.ts`: `night` (malam), `dawn` (fajar / mau terbit), `morning` (pagi), `noon` (siang),
`afternoon` (sore), `sunset` (mau terbenam), `dusk` (senja). Each one sets the sun (or moon) colour, strength and direction, the sky,
fill light, haze, character tint, colour grade and shadow softness.

## Use it in a story (`src/videos/<id>/look.ts`)
```ts
export const TOD: [number, Tod][] = [[0, 'morning'], [12.4, 'sunset'], [30, 'night']];   // [start second, time]
export const SUN = {az: 60};   // optional: turn the sun for the whole story (az 0 = from the camera, 90 = from screen right, 180 = back light; el = height)
```
- Change the time on a cut. Sets with a sky use `<SkyDome tod={tod} />` (`src/engine/look/sky.tsx`); the downtown kit picks its sky by itself.
- Characters cast real sun shadows: an invisible copy of every character turns to face the sun and writes only the shadow map
  (`src/engine/chars/rig.tsx`, layer `SHADOW_ONLY`), so the shadow has the character's silhouette, follows every step and stretches with a low sun.
- The grocery lamp glows / sun shafts only appear with the old `day/golden/workshop/indoor` times, or when the stage has `extra: ['lamps']`.

Test scene: `src/videos/04_timeofday` (stills: `refs/timeofday/`).
