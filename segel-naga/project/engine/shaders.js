// GLSL helpers shared by the sky and the 2D characters.
// "invACES" pre-compensates a colour so that three's ACESFilmicToneMapping (in OutputPass) returns it unchanged.
// This keeps the flat 2D characters (and the measured sky palette) exactly on-model while the 3D world is ACES-graded.
export const INV_ACES = /* glsl */`
uniform float uExp;
vec3 _invFit(vec3 y){ vec3 A=1.0-0.983729*y; vec3 B=0.0245786-0.432951*y; vec3 C=-0.000090537-0.238081*y; return (-B+sqrt(max(B*B-4.0*A*C,0.0)))/(2.0*A); }
vec3 invACES(vec3 c){
  const mat3 I=mat3(vec3(0.59719,0.07600,0.02840),vec3(0.35458,0.90834,0.13383),vec3(0.04823,0.01566,0.83777));
  const mat3 O=mat3(vec3(1.60475,-0.10208,-0.00327),vec3(-0.53108,1.10813,-0.07276),vec3(-0.07367,-0.00605,1.07602));
  c=clamp(c,0.0,0.92); vec3 x=max(inverse(O)*c,vec3(1e-5)); vec3 v=_invFit(x); return max(inverse(I)*v,0.0)*0.6/uExp; }
`;
export const FS_QUAD_VS = /* glsl */`varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
