// Style test set: the open Egyptian courtyard from 02_mason_ref + a stool for the seated test.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useSetData as useWorkshop, SetBefore as Workshop} from '../02_mason_ref/set';
import {STOOL, type Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = useWorkshop;
type P = {d: ReturnType<typeof useWorkshop>; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = (p) => <Workshop {...(p as any)} />;
export const SetAfter: React.FC<P> = ({d}) => (<group>
  <group position={STOOL}>
  <mesh material={d.wood} position={[0, 0.44, 0]} castShadow receiveShadow><cylinderGeometry args={[0.2, 0.2, 0.06, 20]} /></mesh>
  <mesh material={d.wood} position={[0, 0.21, 0]} castShadow><cylinderGeometry args={[0.03, 0.06, 0.42, 10]} /></mesh>
</group></group>);
