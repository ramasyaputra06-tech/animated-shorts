// Krakatoa set preview: one framing per set.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'pier', why: 'Rodrigues pier at night, police post with the lamp', keys: [K(R.pier, ['cop', 'pos:3.4,1.6,2.4,2.2'], 'WS', -24, 7, 36)]},
  {name: 'deck', why: 'Norham Castle deck', keys: [K(R.deck, ['youngman', 'man'], 'FS', 28, 8, 38)]},
  {name: 'erupt', why: 'Krakatoa erupting', keys: [K(R.erupt, 'pos:0,2.5,0,7', 'WS', 15, 4, 40, {dof: 0})]},
  {name: 'globe', why: 'London study: barometer + globe', keys: [K(R.globe, ['goldman', 'pos:-2.6,1.1,-0.9,0.6'], 'FS', 18, 6, 38)]},
  {name: 'coast', why: 'village beach, the wave coming in', keys: [K(R.coast, 'pos:0,1.5,-6,7', 'WS', 6, 7, 44, {dof: 0})]},
  {name: 'america', why: 'downtown street, firemen with the hose cart', keys: [K(R.america, ['grandma', 'rancher'], 'FS', 10, 5, 36)]},
  {name: 'island', why: 'Anak Krakatau rising behind the reader', keys: [K(R.island, 'youngwoman', 'WS', 10, 2, 34)]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
