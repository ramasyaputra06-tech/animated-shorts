// Krakatoa set preview: one kit set per shot (engine/kits/krakatoa) + the downtown street for the America beat.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {SkyDome} from '../../engine/look/sky';
import {shotAt} from '../../engine/core/clock';
import {useMats, Set, type Mats} from '../../engine/kits/grocery/store';
import {Town} from '../../engine/kits/downtown/town';
import {useKrakMats, type KrakMats} from '../../engine/kits/krakatoa/mats';
import {RodriguesPier, ShipDeck, Krakatoa, GlobeRoom, Coast, NewIsland, Newspaper, HoseCart} from '../../engine/kits/krakatoa/sets';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => ({g: useMats(), k: useKrakMats()});
type D = {g: Mats; k: KrakMats};
type P = {d: D; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({d, f, tod}) => {
  const k = d.k, shot = shotAt(f).name;
  if (shot === 'america') return <><Set m={d.g} f={f} /><Town tod={tod} /><HoseCart m={k} p={[2.3, 0, 6.8]} ry={-0.3} spray={0.8} /></>;
  return (<>
    <SkyDome tod={tod} />
    {shot === 'pier' && <RodriguesPier m={k} night={tod === 'night'} flash={0.6} />}
    {shot === 'deck' && <ShipDeck m={k} />}
    {shot === 'erupt' && <group scale={0.32}><Krakatoa m={k} t={1} ring={0.25} /></group>}
    {shot === 'globe' && <GlobeRoom m={k} needle={-0.7} ring={1} />}
    {shot === 'coast' && <Coast m={k} wave={0.78} />}
    {shot === 'island' && <><group scale={0.6}><NewIsland m={k} t={1} /></group><mesh material={k.plank} position={[0, -0.06, 2.5]} receiveShadow><boxGeometry args={[3, 0.12, 3]} /></mesh>
      <Newspaper m={k} p={[0.28, 0.78, 2.3]} ry={0.2} s={0.9} /></>}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
