/**
 * GLSL for an edge that burns like electricity. `fire(edge, p, t)` is the light
 * around the line where `edge` is zero: a white-hot line, sparks along it and a
 * gold glow. `torn(p, t)` is the moving noise, about -.5 to .5, that frays it.
 */
export const BURN = `
float hash(vec2 v){ return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 v){
  vec2 i = floor(v), k = fract(v); k = k * k * (3. - 2. * k);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), k.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), k.x), k.y);
}
float torn(vec2 p, float t){
  return noise(p * 17. + vec2(t * .5, -t * .8)) * .65 + noise(p * 41. - vec2(t * .9, t * .4)) * .35 - .5;
}
vec3 fire(float edge, vec2 p, float t){
  float spark = pow(1. - abs(noise(p * 30. + vec2(-t * 1.6, t * 1.1)) * 2. - 1.), 7.);
  return vec3(1., .93, .78) * exp(-edge * edge * 1100.) + vec3(.92, .66, .28) * exp(-abs(edge) * 15.) * (.35 + 1.1 * spark);
}
`;
