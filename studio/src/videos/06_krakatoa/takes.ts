// Krakatoa camera v2: modelled on the reference (measure_video.py): the camera never rests, a new view every ~1.2 s via fast travel
// moves (0.4-0.6 s), whips between shots in the same place, dissolves (post, tools/dissolve.py) when place or time changes.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
const BOOK: string = 'pos:5.43,0.82,2.19,0.32', LOG = 'pos:-1.6,0.83,7.7,0.3', BARO = 'pos:-1.3,1.9,-2.98,0.45', GLOBE = 'pos:-2.6,1.15,-0.9,0.6';
const SEA = 'pos:-2,1.2,-9,3';
export const PROPS: Props = {};
// v3: travel moves ~45 % longer with longer ease-in/out (smooth, never a jolt); they start a little earlier so they still land on the word
const D = (d = 0.5) => ({move: 'dolly' as const, lead: 0.3, dur: d * 1.45});
const A = (d = 0.6) => ({move: 'arc' as const, lead: 0.3, dur: d * 1.45});
export const TAKES: Take[] = [
  {name: 'hook', why: 'chief walks on, cups his ear, the dark sea, his face on "cannons"', keys: [
    K(R.hook, 'cop', 'FS', -28, 6, 36, {push: 1.1}),
    K(T('hook', 'heard'), 'cop', 'MCU', -12, 4, 36, D(0.45)),
    K(T('hook', 'out'), 'cop', 'MS', -4, 4, 38, A(0.55)),   // the dark sea behind him (a WS went high and showed the pier underside)
    K(T('hook', 'cannons'), 'cop', 'CU', -20, 3, 34, D(0.4)),
    K(T('hook', 'nearly'), 'cop', 'MS', 22, 6, 36, A(0.7))]},
  {name: 'report', why: 'chief at the book, the page, then the locals at an empty sea', keys: [
    K(R.report, ['cop', BOOK], 'MS', 200, 10, 36, {push: 1.08}),
    K(T('report', 'James'), 'cop', 'MCU', 218, 6, 36, D(0.5)),
    K(T('report', 'like'), BOOK, 'CU', 200, 48, 32, {...D(0.6), ecu: true}),
    K(T('report', 'But'), ['grandma', 'shopper2'], 'FS', 165, 6, 36, {move: 'whip', lead: 0.15, push: 1.06}),
    K(T('report', 'warships'), ['grandma', 'shopper2'], 'MS', 158, 5, 36, A(0.6))]},
  {name: 'ship', why: 'orbit the steamer, then onto the deck', keys: [
    K(R.ship, 'pos:0,1,0,9', 'WS', 35, 16, 40, {dof: 2}),
    K(T('ship', 'ship'), 'pos:0,1,0,9', 'WS', 75, 10, 40, {...A(1.1), dof: 2}),
    K(T('ship', 'Sunda'), ['youngman', 'man'], 'FS', -32, 8, 38, {move: 'whip', lead: 0.15, arc: 0})]},   // v3: whip onto the deck (a dolly flew through the deckhouse wall for 0.5 s)
  {name: 'booms', why: 'a new face on every boom, kicks, hands over ears on "loudest"', keys: [
    K(R.booms, ['youngman', 'man'], 'FS', -32, 8, 38, {push: 1.06}),
    K(T('booms', 'boom'), 'youngman', 'MCU', -18, 4, 36, D(0.35)),
    K(T('booms', 'another'), 'man', 'MS', 6, 4, 36, {move: 'whip', lead: 0.12}),   // from the stern side: youngman is not in between
    K(T('booms', 'loudest'), 'youngman', 'MCU', -28, 4, 36, {move: 'pullpush', lead: 0.15, dur: 0.6}),
    K(T('booms', 'human'), ['youngman', 'man'], 'MS', -42, 6, 36, A(0.7))]},
  {name: 'crew', why: 'crew holding their ears, then the captain writing the log', keys: [
    K(R.crew, ['man', 'youngman'], 'MS', 30, 6, 36, {push: 1.06}),
    K(T('crew', 'eardrums'), 'man', 'MCU', 18, 4, 36, D(0.45)),
    K(T('crew', 'captain'), 'magee', 'MS', 12, 10, 36, {move: 'whip', lead: 0.2}),
    K(T('crew', 'convinced'), LOG, 'CU', 5, 50, 30, {...D(0.6), ecu: true}),
    K(T('crew', 'Judgement'), 'magee', 'MCU', 16, 6, 34, D(0.5))]},
  {name: 'erupt', why: 'the island, closer, then the explosion pull-back', keys: [
    K(R.erupt, 'pos:0,2.5,0,7', 'WS', 15, 4, 40, {dof: 0, push: 1.08}),
    K(T('erupt', 'volcano'), 'pos:0,2,0,5', 'WS', 4, 3, 40, {...D(0.6), dof: 0}),
    K(T('erupt', 'exploded'), 'pos:0,5,0,10', 'WS', 25, 6, 44, {dof: 0, move: 'pullpush', lead: 0.1, dur: 0.8})]},
  {name: 'globe', why: 'orbit the globe as the ring travels, then the scientist and the jumping needle', keys: [
    K(R.globe, GLOBE, 'MCU', 25, 8, 34, {push: 1.06}),
    K(T('globe', 'planet'), GLOBE, 'CU', 62, 10, 34, A(0.8)),
    K(T('globe', 'pond'), GLOBE, 'MCU', -12, 14, 34, A(0.7)),
    K(T('globe', 'barometers'), ['goldman', BARO], 'MS', 15, 4, 36, A(0.6)),
    K(T('globe', 'recorded'), 'goldman', 'MCU', 24, 4, 34, D(0.45)),
    K(T('globe', 'again'), BARO, 'CU', 8, 2, 30, {...D(0.5), ecu: true})]},
  {name: 'coast', why: 'the wave rolls in over the village (no people shown)', keys: [
    K(R.coast, 'pos:0,1.5,-6,7', 'WS', 8, 6, 44, {dof: 0, push: 1.06}),
    K(T('coast', 'tall'), 'pos:0,1.5,-6,7', 'WS', -14, 2, 46, {...A(0.8), dof: 0}),
    K(T('coast', 'More'), 'pos:0,1.5,-6,7', 'WS', 4, 3, 46, {...D(0.9), dof: 0}),
    K(T('coast', 'people'), 'pos:0,1.5,3,4', 'WS', 2, 4, 42, {...D(0.6), dof: 0})]},
  {name: 'america', why: 'grandma, the red sky, the crowd, the firemen running in, the hose at the sky', keys: [
    K(R.america, 'grandma', 'MS', 15, 8, 36, {push: 1.08}),
    K(T('america', 'America'), 'grandma', 'MCU', 26, 5, 34, D(0.5)),
    K(T('america', 'People'), ['grandma', 'shopper2', 'kid'], 'FS', 12, 5, 36, D(0.6)),
    K(T('america', 'fire'), ['man', 'rancher'], 'WS', 30, 4, 38, {...D(0.5), lead: 0.25, track: 4}),   // catch them mid-run   // follows the run
    K(T('america', 'To'), ['man', 'rancher'], 'FS', 25, 2, 36, {...A(0.6), push: 1.05})]},
  {name: 'paper', why: 'the reader, then the headline', keys: [
    K(R.paper, 'youngwoman', 'MS', 10, 3, 34, {push: 1.08}),
    K(T('paper', 'finished'), 'youngwoman', 'MCU', -14, 3, 34, D(0.5)),
    K(T('paper', 'its'), 'pos:0.25,0.78,2.3,0.3', 'CU', 12, 2, 30, {...D(0.6), ecu: true})]},
  {name: 'island', why: 'pull back to the new island behind her, push toward it on the last line', keys: [
    K(R.island, 'youngwoman', 'WS', 10, 2, 34),
    K(T('island', 'Krakatau'), 'pos:0,2,-15.6,5', 'WS', 22, 3, 36, {...D(0.8), dof: 2}),
    K(T('island', 'still'), 'pos:0,2,-15.6,5', 'WS', 8, 4, 36, {...D(1.0), dof: 2})]},
];
export const KICKS: Kick[] = [
  {t: T('booms', 'boom'), a: 4, z: 0.02}, {t: T('booms', 'another'), a: 6, z: 0.03}, {t: T('booms', 'loudest'), a: 9, z: 0.05},
  {t: T('erupt', 'exploded'), a: 8, z: 0.04}, {t: T('coast', 'hit'), a: 5, z: 0.02},
];
// whip pans hide the cut between shots in the same place (same set): night pier, the ship, the new island
export const WHIPS: Whip[] = [{t: R.report, s: 1}, {t: R.booms, s: -1}, {t: R.crew, s: 1}, {t: R.island, s: -1}];
/** v2: cuts that change place or time get a dissolve in post (tools/dissolve.py), in real seconds */
export const DISSOLVES: number[] = [R.ship, R.erupt, R.globe, R.coast, R.america, R.paper];
export const FLASHES: Flash[] = [{t: T('booms', 'loudest'), a: 0.35}, {t: T('erupt', 'exploded'), a: 0.5}];
