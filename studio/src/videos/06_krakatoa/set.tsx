// Krakatoa: one kit set per shot (engine/kits/krakatoa) + the downtown street for America. Animated set parameters follow the voice.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {SkyDome} from '../../engine/look/sky';
import {setLife, CloudLayer, Particles, Smoke, SunGlare} from '../../engine/look/life';
import {shotAt, W, cl} from '../../engine/core/clock';
import {pathAt} from '../../engine/core/staging';
import {useMats, Set, type Mats} from '../../engine/kits/grocery/store';
import {Town} from '../../engine/kits/downtown/town';
import {useKrakMats, type KrakMats} from '../../engine/kits/krakatoa/mats';
import {RodriguesPier, ShipDeck, Krakatoa, GlobeRoom, Coast, NewIsland, Newspaper, HoseCart} from '../../engine/kits/krakatoa/sets';
import {FIRE_PATH, type Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '06_krakatoa/voice.wav', bed: null};
export const useSetData = () => ({g: useMats(), k: useKrakMats()});
type D = {g: Mats; k: KrakMats};
type P = {d: D; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
export const SetBefore: React.FC<P> = ({d, f, tod, cam}) => {
  setLife(f);
  const k = d.k, s = shotAt(f), lf = s.lf, shot = s.name;
  if (shot === 'america') {
    const [fx, fz] = pathAt(FIRE_PATH, lf), spray = sm((lf - W('america', 'To') + 4) / 12);
    return <><Set m={d.g} f={f} /><Town tod={tod} /><HoseCart m={k} p={[fx + 1.0, 0, fz - 1.2]} ry={-0.3} spray={spray} />
      {/* v2 life: warm haze motes in the red light */}<Particles kind="dust" f={f} c={[0, 2, 6]} h={[7, 2.2, 4]} n={200} /></>;
  }
  const flash = shot === 'hook' ? Math.max(0, Math.sin(lf / 3)) * (lf > W('hook', 'fire') ? 1 : 0) * 0.9 : 0;
  const erupt = shot === 'erupt' ? 0.15 + 0.85 * sm((lf - W('erupt', 'volcano')) / 46) : 1;
  const ring = shot === 'erupt' ? cl((lf - W('erupt', 'Krakatoa')) / 60) : 0;
  const gRing = shot === 'globe' ? sm(lf / 70) : 0;
  const needle = shot === 'globe' ? -0.2 + (lf > W('globe', 'barometers') ? Math.sin(lf / 2.2) * 0.8 * Math.exp(-(lf - W('globe', 'barometers')) / 90) : 0) : 0;
  const wave = shot === 'coast' ? 0.3 + 0.62 * sm(lf / (s.len * 0.85)) : 0;
  const rise = shot === 'paper' ? 0.45 : shot === 'island' ? 0.45 + 0.55 * sm(lf / (s.len * 0.8)) : 1;
  const day = !['night', 'dusk'].includes(tod) && shot !== 'globe';
  return (<>
    <SkyDome tod={tod} />
    {/* v2 life: drifting clouds, sun glare, particles and smoke per shot */}
    {shot !== 'globe' && <CloudLayer tod={tod} f={f} opacity={tod === 'night' ? 0.45 : 0.9} />}
    {day && <SunGlare tod={tod} f={f} cam={cam} strength={0.8} />}
    {(shot === 'hook' || shot === 'report') && <Particles kind="motes" f={f} c={shot === 'report' ? [5.2, 1.3, 2.4] : [0.3, 1.4, -1.5]} h={[1.8, 1.0, 1.6]} n={70} />}
    {(shot === 'ship' || shot === 'booms' || shot === 'crew') && <Smoke f={f} p={[0, 4.5, 1.5]} col={'#55504e'} n={12} life={110} r0={0.5} r1={2.4} rise={7} wind={[-0.5, 0, 4]} op={0.8} />}
    {(shot === 'booms' || shot === 'crew') && <Particles kind="ash" f={f} c={[0, 3, 2]} h={[6, 3.5, 7]} n={shot === 'crew' ? 260 : 120} />}
    {shot === 'erupt' && <Particles kind="ash" f={f} c={[0, 3, 4]} h={[10, 5, 8]} n={220} scale={2.2} />}
    {shot === 'globe' && <Particles kind="dust" f={f} c={[-1.6, 1.5, -1.2]} h={[2.6, 1.3, 2.2]} n={160} />}
    {shot === 'coast' && <Particles kind="spray" f={f} c={[0, 1.6, -70 + wave * 58 + 9]} h={[22, 2.2, 3]} n={260} scale={2} />}
    {(shot === 'paper' || shot === 'island') && <Smoke f={f} p={[0, 0.6 * (0.75 + 2.6 * rise), -15.6]} col={'#f2eeea'} n={10} life={120} r0={0.8} r1={3.2} rise={9} wind={[1.2, 0, 0]} op={0.7} />}
    {(shot === 'paper' || shot === 'island') && <Particles kind="spray" f={f} c={[0, 0.3, 0]} h={[6, 0.4, 4]} n={70} />}
    {(shot === 'hook' || shot === 'report') && <RodriguesPier m={k} night={true} flash={flash} />}
    {(shot === 'ship' || shot === 'booms' || shot === 'crew') && <ShipDeck m={k} />}
    {shot === 'erupt' && <group scale={0.32}><Krakatoa m={k} t={erupt} ring={ring} /></group>}
    {shot === 'globe' && <GlobeRoom m={k} needle={needle} ring={gRing} />}
    {shot === 'coast' && <Coast m={k} wave={wave} />}
    {(shot === 'paper' || shot === 'island') && <><group scale={0.6}><NewIsland m={k} t={rise} /></group>
      <mesh material={k.plank} position={[0, -0.06, 2.5]} receiveShadow><boxGeometry args={[3, 0.12, 3]} /></mesh>
      <Newspaper m={k} p={[0.28, 0.78, 2.3]} ry={0.2} s={0.9} /></>}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
