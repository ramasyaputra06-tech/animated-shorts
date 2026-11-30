// Krakatoa: one kit set per shot (engine/kits/krakatoa) + the downtown street for America. Animated set parameters follow the voice.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {SkyDome} from '../../engine/look/sky';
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
export const SetBefore: React.FC<P> = ({d, f, tod}) => {
  const k = d.k, s = shotAt(f), lf = s.lf, shot = s.name;
  if (shot === 'america') {
    const [fx, fz] = pathAt(FIRE_PATH, lf), spray = sm((lf - W('america', 'To') + 4) / 12);
    return <><Set m={d.g} f={f} /><Town tod={tod} /><HoseCart m={k} p={[fx + 1.0, 0, fz - 1.2]} ry={-0.3} spray={spray} /></>;
  }
  const flash = shot === 'hook' ? Math.max(0, Math.sin(lf / 3)) * (lf > W('hook', 'fire') ? 1 : 0) * 0.9 : 0;
  const erupt = shot === 'erupt' ? 0.15 + 0.85 * sm((lf - W('erupt', 'volcano')) / 46) : 1;
  const ring = shot === 'erupt' ? cl((lf - W('erupt', 'Krakatoa')) / 60) : 0;
  const gRing = shot === 'globe' ? sm(lf / 70) : 0;
  const needle = shot === 'globe' ? -0.2 + (lf > W('globe', 'barometers') ? Math.sin(lf / 2.2) * 0.8 * Math.exp(-(lf - W('globe', 'barometers')) / 90) : 0) : 0;
  const wave = shot === 'coast' ? 0.3 + 0.62 * sm(lf / (s.len * 0.85)) : 0;
  const rise = shot === 'paper' ? 0.45 : shot === 'island' ? 0.45 + 0.55 * sm(lf / (s.len * 0.8)) : 1;
  return (<>
    <SkyDome tod={tod} />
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
