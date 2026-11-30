// TIME OF DAY test: one fixed full-shot framing of the three characters.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
export const PROPS: Props = {};
export const TAKES: Take[] = [{name: 'all', why: 'time-of-day test', keys: [K(0, ['cop', 'kid'], 'WS', 12, 9, 34, {dof: 3})]}];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
