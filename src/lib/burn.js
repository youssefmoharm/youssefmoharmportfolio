/**
 * GLSL for an edge that burns like electricity. `fire(edge, p, t)` is the light
 * around the line where `edge` is zero: a white-hot line, sparks along it and a
 * gold glow. `torn(p, t)` is the moving noise, about -.5 to .5, that frays it.
 * The noise is read from a small picture, `grain()`, which the caller passes in
 * under that name: working it out for every pixel is too slow for a phone.
 */
export const BURN = `
uniform sampler2D grain;
float noise(vec2 v){
  vec2 k = fract(v); k = k * k * (3. - 2. * k);
  return texture2D(grain, (floor(v) + k + .5) / 64.).r;
}
float torn(vec2 p, float t){
  return noise(p * 17. + vec2(t * .5, -t * .8)) * .65 + noise(p * 41. - vec2(t * .9, t * .4)) * .35 - .5;
}
vec3 fire(float edge, vec2 p, float t){
  float spark = pow(1. - abs(noise(p * 30. + vec2(-t * 1.6, t * 1.1)) * 2. - 1.), 7.);
  return vec3(1., .93, .78) * exp(-edge * edge * 1100.) + vec3(.92, .66, .28) * exp(-abs(edge) * 15.) * (.35 + 1.1 * spark);
}
`;

export function grain() {
  const picture = new ImageData(64, 64);
  for (let i = 0; i < picture.data.length; i++) picture.data[i] = i % 4 === 3 ? 255 : Math.random() * 256;
  return picture;
}
