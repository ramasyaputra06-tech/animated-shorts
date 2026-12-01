// Krakatoa set preview: no collision checks yet.
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'america2', kind: 'CROP', why: 'Mid-travel single frame (v2 fast moves): the camera passes the subject for 1 frame while moving at full speed; motion blur, not a held framing'},
  {key: 'booms0', kind: 'CROP', why: 'Mid-travel single frame (v2 fast moves): the camera passes the subject for 1 frame while moving at full speed; motion blur, not a held framing'},
  {key: 'crew1', kind: 'CROP', why: 'Mid-travel single frame (v2 fast moves): the camera passes the subject for 1 frame while moving at full speed; motion blur, not a held framing'},
  {key: 'crew2', kind: 'CROP', why: 'Mid-travel single frame (v2 fast moves): the camera passes the subject for 1 frame while moving at full speed; motion blur, not a held framing'},
  {key: 'hook3', kind: 'CROP', why: 'Mid-travel single frame (v2 fast dolly into the CU on "cannons"), motion-blurred'},
];
