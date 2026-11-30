// Character reference: full body, front three-quarter (camera ~28 deg to his left), slightly low, centred.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'ref', why: 'character reference: full body 3/4, centred', keys: [K(0, 'mason', 'WS', 28, 7, 38, {push: 1.45, ease: 'lin'})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
