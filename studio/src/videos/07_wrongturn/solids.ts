// The Wrong Turn: no collision boxes yet (camera paths checked on stills + the framing gate).
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'river1', kind: 'CROP', why: '2 frames as the camera follows the jump down into the channel; motion-blurred'},
  {key: 'street3', kind: 'CROP', why: 'Whip onto the assassins: mid-whip frames, motion-blurred'},
  {key: 'bomb0', kind: 'CROP', why: 'Whip into the bomb shot: 1 motion-blurred frame mid-whip'},
  {key: 'bomb0', kind: 'FGBLOCK', why: 'Whip into the bomb shot: the camera sweeps past a bystander for 1 motion-blurred frame'},
  {key: 'street2', kind: 'CROP', why: 'Mid-arc single frame while the camera travels around the moving car'},
  {key: 'turn0', kind: 'CROP', why: 'Mid-travel 2 frames as the camera starts following the car; motion-blurred'},
  {key: 'shots0', kind: 'OCCL', why: '2 frames as both slump towards each other on the shots: faces cross, intended'},
];
/** floor height under a point: pavements +0.12, the river bed (feet in 6 cm of water) -2.36, road / side street 0 */
export const FLOOR_AT = (x: number, z: number) => (z > 4.75 && z < 21.75) ? -2.36 : (z <= -3 && z >= -6) || (z >= 3 && z <= 4.4) || z >= 22 ? 0.12 : 0;
