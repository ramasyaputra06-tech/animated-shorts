// The Wrong Turn camera: a new view every ~1.2 s with smooth travel moves (v3/v4 engine), whips inside a place,
// dissolves (tools/dissolve.py) into the map room and back to the street, a white flash on "Two shots" (no blood).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
const D = (d = 0.5) => ({move: 'dolly' as const, lead: 0.3, dur: d * 1.45});
const A = (d = 0.6) => ({move: 'arc' as const, lead: 0.3, dur: d * 1.45});
const PLATE = 'pos:28.5,0.78,-2.68,0.35';
export const TAKES: Take[] = [
  {name: 'hook', why: 'the chauffeur at the wheel, the turn coming', keys: [
    K(R.hook, 'chauffeur', 'MCU', 35, 6, 34, {push: 1.12}),
    K(T('hook', 'wrong'), 'chauffeur', 'CU', 22, 4, 32, D(0.4))]},
  {name: 'street', why: 'the open car rolls along the quay, crowds cheer, the assassins wait at the river wall', keys: [
    K(R.street, ['archduke', 'sophie'], 'WS', -78, 22, 40, {push: 1.08}),   // from behind the car: the couple side by side
    K(T('street', 'Archduke'), ['archduke', 'sophie'], 'MS', -96, 20, 36, A(0.6)),
    K(T('street', 'Sarajevo'), ['archduke', 'sophie'], 'FS', -70, 20, 38, A(0.7)),
    K(T('street', 'Along'), ['youngman', 'bomber'], 'WS', 200, 8, 38, {move: 'whip', lead: 0.15}),
    K(T('street', 'assassins'), ['bomber', 'princip'], 'MS', 192, 4, 36, D(0.5))]},
  {name: 'bomb', why: 'the first freezes, the second throws; the bomb bounces off the car and explodes behind it', keys: [
    K(R.bomb, 'youngman', 'MCU', 195, 16, 34, {push: 1.08}),
    K(T('bomb', 'second'), 'bomber', 'MS', -62, 14, 36, D(0.4)),   // from above the river: the car passes BEHIND him
    K(T('bomb', 'bounced'), ['archduke', 'sophie'], 'FS', 160, 10, 40, A(0.5)),
    K(T('bomb', 'exploded'), ['archduke', 'sophie'], 'WS', 140, 8, 42, {move: 'pullpush', lead: 0.1, dur: 0.6})]},
  {name: 'river', why: 'poison, the jump over the wall - into ankle-deep water', keys: [
    K(R.river, 'bomber', 'MS', 195, 6, 36, {push: 1.08}),
    K(T('river', 'jumped'), 'pos:9.2,-0.6,5.6,3.2', 'FS', 175, 22, 40, A(0.6)),
    K(T('river', 'ten'), 'bomber', 'FS', -90, 12, 36, D(0.6))]},   // down in the river channel, looking along the water
  {name: 'princip', why: 'Princip alone on the corner by the deli, the plot failed', keys: [
    K(R.princip, 'princip', 'FS', 18, 5, 38, {push: 1.1}),
    K(T('princip', 'Gavrilo'), 'princip', 'MCU', 30, 3, 34, D(0.6))]},
  {name: 'turn', why: 'the car comes along the quay, turns right, "Wrong way!", stops by Princip', keys: [
    K(R.turn, ['archduke', 'sophie'], 'FS', -80, 22, 38, {push: 1.06}),
    K(T('turn', 'turned'), 'pos:27,1,-1.5,5', 'WS', 25, 16, 40, A(0.6)),
    K(T('turn', 'Wrong'), 'pos:28.4,1.5,-3.4,1.5', 'MS', 210, 10, 36, {move: 'whip', lead: 0.12}),   // the front seats of the turning car (fixed aim: tracking the turning car drifted)
    K(T('turn', 'stopped'), 'princip', 'MS', 125, 10, 38, D(0.6))]},
  {name: 'shots', why: 'two shots (white flashes), the couple; his last words', keys: [
    K(R.shots, ['archduke', 'sophie'], 'MCU', -125, 10, 34, {push: 1.14}),
    K(T('shots', 'Live'), 'archduke', 'CU', -110, 6, 32, D(0.6))]},
  {name: 'domino', why: 'the map: Austria -> Serbia, then Russia, Germany, France, Britain light up', keys: [
    K(R.domino, 'pos:0.6,0.4,-0.2,3.2', 'WS', 0, 52, 38, {dof: 0, push: 1.06}),
    K(T('domino', 'Russia'), 'pos:2.4,0.4,-0.9,3.0', 'WS', 14, 44, 38, {...A(0.7), dof: 0}),
    K(T('domino', 'France'), 'pos:0,0.4,-0.6,4.2', 'WS', -8, 50, 40, {...A(0.7), dof: 0})]},
  {name: 'plate', why: 'the plate A III 118 - then 11-11-18', keys: [
    K(R.plate, 'pos:28.5,0.9,-3.6,1.4', 'MS', 18, 8, 36, {push: 1.08}),
    K(T('plate', 'A'), PLATE, 'CU', 4, 4, 30, {...D(0.6), ecu: true}),
    K(T('plate', 'exact'), 'pos:28.5,1.1,-4.6,3.0', 'FS', -14, 10, 38, D(1.0))]},
];
export const KICKS: Kick[] = [{t: T('bomb', 'exploded'), a: 8, z: 0.04}, {t: T('shots', 'Two'), a: 5, z: 0.02}];
export const WHIPS: Whip[] = [{t: R.bomb, s: 1}, {t: R.river, s: -1}, {t: R.turn, s: 1}];
/** cuts that change place or time get a dissolve in post (tools/dissolve.py) */
export const DISSOLVES: number[] = [R.princip, R.domino, R.plate];
export const FLASHES: Flash[] = [{t: T('bomb', 'exploded'), a: 0.5}, {t: T('shots', 'Two'), a: 0.7}, {t: T('shots', 'shots'), a: 0.55}];
