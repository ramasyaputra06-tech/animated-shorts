// The Wrong Turn: one kit set per shot (engine/kits/ww1). Animated set parameters follow the voice.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {SkyDome} from '../../engine/look/sky';
import {setLife, CloudLayer, Particles, Smoke, SunGlare} from '../../engine/look/life';
import {shotAt, W, cl} from '../../engine/core/clock';
import {useWW1Mats, type WW1Mats} from '../../engine/kits/ww1/mats';
import {SarajevoQuay, OpenCar, Bomb, EuropeMap, WarRoom} from '../../engine/kits/ww1/sets';
import {carAt, type Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '07_wrongturn/voice.wav', bed: null};
export const useSetData = () => ({k: useWW1Mats()});
type D = {k: WW1Mats};
type P = {d: D; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
type V3 = [number, number, number];

/** the bomb: bomber's hand -> bounces off the folded hood at the back of the car -> lands behind it -> explodes */
function bombAt(lf: number, carX: (l: number) => number): V3 | null {
  const t0 = W('bomb', 'threw'), t1 = W('bomb', 'bounced'), t2 = W('bomb', 'exploded');
  if (lf < t0 || lf >= t2) return null;
  const A: V3 = [9, 1.9, 3.6], Bp: V3 = [carX(t1) - 1.95, 1.3, 1.0], C: V3 = [carX(t1) - 4.2, 0.15, 1.3];
  if (lf < t1) { const u = (lf - t0) / (t1 - t0); return [A[0] + (Bp[0] - A[0]) * u, A[1] + (Bp[1] - A[1]) * u + 1.4 * Math.sin(Math.PI * u), A[2] + (Bp[2] - A[2]) * u]; }
  const u = (lf - t1) / (t2 - t1); return [Bp[0] + (C[0] - Bp[0]) * u, Bp[1] + (C[1] - Bp[1]) * u + 0.9 * Math.sin(Math.PI * Math.min(1, u * 1.2)), Bp[2] + (C[2] - Bp[2]) * u];
}

export const SetBefore: React.FC<P> = ({d, f, tod, cam}) => {
  setLife(f);
  const k = d.k, s = shotAt(f), lf = s.lf, shot = s.name;
  if (shot === 'domino') {
    const at = (w: string) => W('domino', w), pop = (w: string, dl = 0) => Math.max(0, (lf - at(w) - dl) / 9);
    const grow = (w: string, dl = 0) => cl((lf - at(w) - dl) / 18);
    return <><WarRoom m={k} /><group position={[0, 0, 0]}><EuropeMap m={k} f={f} cam={cam}
      on={{AH: sm(pop('Austria')), SRB: sm(pop('Serbia')), RU: sm(pop('Russia')), DE: sm(pop('Germany')), FR: sm(pop('France')), UK: sm(pop('Britain'))}}
      balls={{AH: pop('Austria'), SRB: pop('Serbia'), RU: pop('Russia'), DE: pop('Germany'), FR: pop('France'), UK: pop('Britain')}}
      angry={{AH: sm(pop('declared')), SRB: sm(pop('Serbia', 6)), RU: sm(pop('joined')), DE: sm(pop('Germany', 4)), FR: sm(pop('France', 4)), UK: sm(pop('Britain', 4))}}
      war={[['AH', 'SRB', grow('declared')]]}
      links={[['RU', 'SRB', grow('Russia', 4)], ['DE', 'AH', grow('Germany', 4)], ['FR', 'RU', grow('France', 4)], ['UK', 'FR', grow('Britain', 4)]]} /></group></>;
  }
  const car = carAt(shot, lf);
  const carX = (l: number) => carAt('bomb', l).p[0];
  const bomb = shot === 'bomb' ? bombAt(lf, carX) : null;
  const boom = shot === 'bomb' && lf >= W('bomb', 'exploded');
  const plateK = shot === 'plate' ? sm((lf - W('plate', 'Armistice')) / 18) : 0;
  return (<>
    <SkyDome tod={tod} />
    <CloudLayer tod={tod} f={f} opacity={0.9} />
    <SunGlare tod={tod} f={f} cam={cam} strength={0.7} />
    <SarajevoQuay m={k} />
    {shot !== 'princip' && shot !== 'river' && <OpenCar m={k} p={car.p} ry={car.ry} wheel={car.wheel} steer={car.steer} plateK={plateK} />}
    {bomb && <Bomb m={k} p={bomb} f={f} />}
    {boom && <Smoke f={lf - W('bomb', 'exploded')} p={[carX(W('bomb', 'bounced')) - 4.2, 0.3, 1.3]} col={'#6a625c'} n={10} life={60} r0={0.4} r1={2.2} rise={3} wind={[-0.5, 0, 0.3]} op={0.85} />}
    {boom && <Particles kind="ash" f={f} c={[carX(W('bomb', 'bounced')) - 4.2, 1.5, 1.3]} h={[4, 2, 3]} n={120} scale={1.6} />}
    <Particles kind="dust" f={f} c={[cam.x, 1.6, cam.z - 4]} h={[6, 2, 5]} n={140} />
  </>);
};
export const SetAfter: React.FC<P> = () => null;
