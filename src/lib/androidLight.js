/*
 * GLSL that lights the android's picture. The picture is flat; `shape` says which
 * way each part of it faces (red, green) and how near it is (blue), so a lamp can
 * move over the metal and the head can turn a little.
 *
 *   look    where the viewer is, -1 to 1 across and down; 0 is straight ahead
 *   lamp    where the lamp is, in the picture's own coordinates
 *   glow    0 to 1, extra light in the eyes and the gold seams
 *   soften  0 to 1, out of focus; it reads `blurred`, a tiny copy of the picture
 */
export const ANDROID = `
uniform sampler2D robot, shape, blurred;
uniform vec2 look, lamp;
uniform float glow, soften;
const vec3 GOLD = vec3(1., .80, .48);
float grey(vec2 q){ return dot(texture2D(robot, q).rgb, vec3(.3, .55, .15)); }
vec4 android(vec2 uv){
  vec4 s = texture2D(shape, uv);
  vec2 q = uv - look * vec2(.017, .011) * (s.b - .5);
  vec4 c = texture2D(robot, q);
  if (soften > .001) c = mix(c, texture2D(blurred, q), soften);
  float l = dot(c.rgb, vec3(.3, .55, .15));
  vec2 slope = vec2(grey(q + vec2(.0016, 0.)) - l, grey(q + vec2(0., .0013)) - l) * (1. - soften);
  vec3 n = vec3(s.rg * 2. - 1., 0.);
  n.xy -= vec2(slope.x, -slope.y) * 1.3;
  n = vec3(n.xy, sqrt(max(.06, 1. - dot(n.xy, n.xy))));
  vec2 to = vec2((lamp.x - uv.x) * .8, uv.y - lamp.y);
  float near = 1. / (1. + dot(to, to) * 7.);
  vec3 ray = normalize(vec3(to, .34));
  float lit = max(dot(n, ray), 0.) * near;
  float shine = pow(max(dot(n, normalize(ray + vec3(0., 0., 1.))), 0.), 30.) * near;
  float metal = smoothstep(.03, .3, l);
  float seam = smoothstep(.07, .26, c.r - c.b);
  float band = (n.x * .9 + n.y * .3 - (lamp.x - .5) * 1.2 - look.x * .2 - .2) * 6.;
  vec3 o = c.rgb * (.78 + .72 * lit);
  o += GOLD * shine * metal * .3;
  o += vec3(.86, .9, 1.) * exp(-band * band) * metal * .085;
  vec2 e1 = (q - vec2(.3585, .3365)) * vec2(.8, 1.), e2 = (q - vec2(.4735, .3335)) * vec2(.8, 1.);
  float eyes = exp(-dot(e1, e1) * 9000.) + exp(-dot(e2, e2) * 9000.);
  o += c.rgb * GOLD * seam * (near * .7 + glow * 1.5) + GOLD * eyes * glow * .4;
  return vec4(min(o, 1.) * c.a, c.a);
}
`;

/** The lamp when nobody moves it: high on the left, where the photo's light is. */
export const LAMP = [0.16, 0.2];

/** A tiny copy of a picture; stretched over the whole of it, it looks out of focus. */
export function blurredCopy(img, width = 48) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.round((width * img.naturalHeight) / img.naturalWidth);
  const g = canvas.getContext("2d");
  g.imageSmoothingQuality = "high";
  g.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}
