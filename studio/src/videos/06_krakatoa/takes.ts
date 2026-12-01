// Krakatoa camera: one continuous take per scene, moving every ~2 s (push-ins, arcs, pull-backs), kicks on the booms.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
const BOOK: string = 'pos:5.43,0.82,2.19,0.32', LOG = 'pos:-1.6,0.83,7.7,0.3', BARO = 'pos:-1.3,1.9,-2.98,0.45', GLOBE = 'pos:-2.6,1.15,-0.9,0.6';
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'hook', why: 'night pier: start on the chief, arc round as he turns to the sea', keys: [
    K(R.hook, 'cop', 'MS', -18, 5, 36, {push: 1.08}),
    K(T('hook', 'cannons'), 'cop', 'FS', -40, 8, 36, {move: 'arc', lead: 0.2, dur: 1.2, push: 1.05})]},
  {name: 'report', why: 'porch: chief at the report book, push into the page, then the locals at an empty sea', keys: [
    K(R.report, ['cop', BOOK], 'MS', 200, 10, 36, {push: 1.06}),
    K(T('report', 'like'), BOOK, 'CU', 200, 48, 32, {move: 'dolly', lead: 0.25, dur: 0.9, ecu: true}),
    K(T('report', 'But'), ['grandma', 'shopper2'], 'FS', 165, 6, 36, {move: 'whip', lead: 0.15, push: 1.06})]},
  {name: 'ship', why: 'establish the steamer at sea, then travel onto the deck', keys: [
    K(R.ship, 'pos:0,1,0,9', 'WS', 35, 16, 40, {dof: 2}),
    K(T('ship', 'Sunda'), ['youngman', 'man'], 'FS', -32, 8, 38, {move: 'dolly', lead: 0.6, dur: 1.4})]},
  {name: 'booms', why: 'three booms: kicks, then push in on the scream', keys: [
    K(R.booms, ['youngman', 'man'], 'FS', -32, 8, 38, {push: 1.04}),   // v2: from the port side, clear of the funnel
    K(T('booms', 'loudest'), 'youngman', 'MCU', -28, 4, 36, {move: 'pullpush', lead: 0.15, dur: 0.6})]},
  {name: 'crew', why: 'crew holding their ears, then the captain writing the log', keys: [
    K(R.crew, ['man', 'youngman'], 'MS', 30, 6, 36, {push: 1.05}),
    K(T('crew', 'captain'), 'magee', 'MS', 12, 10, 36, {move: 'whip', lead: 0.2}),
    K(T('crew', 'convinced'), LOG, 'CU', 5, 50, 30, {move: 'dolly', lead: 0.2, dur: 0.9, ecu: true})]},
  {name: 'erupt', why: 'the reveal: the island explodes, pull back as the ash column climbs', keys: [
    K(R.erupt, 'pos:0,2.5,0,7', 'WS', 15, 4, 40, {dof: 0, push: 1.05}),
    K(T('erupt', 'exploded'), 'pos:0,5,0,10', 'WS', 25, 6, 44, {dof: 0, move: 'pullpush', lead: 0.1, dur: 0.8})]},
  {name: 'globe', why: 'the ring around the globe, then the barometer needle jumping', keys: [
    K(R.globe, GLOBE, 'MCU', 25, 8, 34, {push: 1.06}),
    K(T('globe', 'barometers'), ['goldman', BARO], 'MS', 15, 4, 36, {move: 'arc', lead: 0.3, dur: 1.0}),
    K(T('globe', 'again'), BARO, 'CU', 8, 2, 30, {move: 'dolly', lead: 0.2, dur: 0.8, ecu: true})]},
  {name: 'coast', why: 'the wave rolls in over the village (no people shown)', keys: [
    K(R.coast, 'pos:0,1.5,-6,7', 'WS', 8, 6, 44, {dof: 0, push: 1.04}),
    K(T('coast', 'More'), 'pos:0,1.5,-6,7', 'WS', 4, 3, 46, {dof: 0, move: 'dolly', lead: 0.4, dur: 1.4})]},
  {name: 'america', why: 'red sunset street: grandma points, firemen run in, hose at the sky', keys: [
    K(R.america, 'grandma', 'MS', 15, 8, 36, {push: 1.06}),
    K(T('america', 'People'), ['grandma', 'shopper2', 'kid'], 'FS', 12, 5, 36, {move: 'dolly', lead: 0.3, dur: 1.0}),
    K(T('america', 'To'), ['man', 'rancher'], 'FS', 25, 2, 36, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.05})]},
  {name: 'paper', why: 'the reader, then the headline', keys: [
    K(R.paper, 'youngwoman', 'MS', 10, 3, 34, {push: 1.05}),
    K(T('paper', 'its'), 'pos:0.25,0.78,2.3,0.3', 'CU', 12, 2, 30, {move: 'dolly', lead: 0.3, dur: 0.9, ecu: true})]},
  {name: 'island', why: 'pull back to reveal the new island behind her, push toward it on the last line', keys: [
    K(R.island, 'youngwoman', 'WS', 10, 2, 34),
    K(T('island', 'still'), 'pos:0,2,-15.6,5', 'WS', 10, 4, 36, {move: 'dolly', lead: 0.4, dur: 1.4, dof: 2})]},
];
export const KICKS: Kick[] = [
  {t: T('booms', 'boom'), a: 4, z: 0.02}, {t: T('booms', 'another'), a: 6, z: 0.03}, {t: T('booms', 'loudest'), a: 9, z: 0.05},
  {t: T('erupt', 'exploded'), a: 8, z: 0.04}, {t: T('coast', 'hit'), a: 5, z: 0.02},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [{t: T('booms', 'loudest'), a: 0.35}, {t: T('erupt', 'exploded'), a: 0.5}];
