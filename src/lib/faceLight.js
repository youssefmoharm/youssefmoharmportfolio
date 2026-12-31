/** The lamp when nobody moves it: high on the left, where the photo's light is. */
export const LAMP = [0.16, 0.2];

/*
 * GLSL that lights the two faces. Both pictures are flat; `shape` says which way
 * each part of them faces (red, green) and how near it is (blue), so a lamp can move
 * over them. It fits both, because they stand in the same place.
 *
 *   lamp    where the lamp is, in the picture's own coordinates
 */
const LIGHT = `
uniform sampler2D shape;
uniform vec2 lamp;
const vec3 GOLD = vec3(1., .80, .48);
float nearLamp(vec2 to){ return 1. / (1. + dot(to, to) * 7.); }
vec2 toLamp(vec2 from, vec2 uv){ return vec2((from.x - uv.x) * .8, uv.y - from.y); }
vec3 facing(vec2 n){ return vec3(n, sqrt(max(.06, 1. - dot(n, n)))); }
`;

/*
 * photo(uv): the person. With the lamp at rest it is the photo as it was taken.
 *
 *   look    where the viewer is, -1 to 1 across and down; 0 is straight ahead
 *   soften  0 to 1, out of focus; it reads `blurred`, a tiny copy of the picture
 */
export const PHOTO_LIGHT = `${LIGHT}
uniform sampler2D person, blurred;
uniform vec2 look;
uniform float soften;
float lit(vec3 n, vec2 to){ return max(dot(n, normalize(vec3(to, .34))), 0.) * nearLamp(to); }
vec4 photo(vec2 uv){
  vec4 s = texture2D(shape, uv);
  vec2 q = uv - look * vec2(.017, .011) * (s.b - .5);
  vec4 c = texture2D(person, q);
  if (soften > .001) c = mix(c, texture2D(blurred, q), soften);
  vec3 n = facing(s.rg * 2. - 1.);
  float more = lit(n, toLamp(lamp, uv)) - lit(n, toLamp(vec2(${LAMP.join(", ")}), uv));
  vec3 o = c.rgb * (1. + more * mix(vec3(1.), GOLD * 1.15, step(0., more)) * .62);
  return vec4(min(o, 1.) * c.a, c.a);
}
`;

/*
 * android(uv): the robot, whose metal shines where the lamp is.
 *
 *   glow    0 to 1, extra light in the eyes and the gold seams
 */
export const ROBOT_LIGHT = `${LIGHT}
uniform sampler2D robot;
uniform float glow;
float grey(vec2 q){ return dot(texture2D(robot, q).rgb, vec3(.3, .55, .15)); }
vec4 android(vec2 uv){
  vec4 c = texture2D(robot, uv);
  float l = dot(c.rgb, vec3(.3, .55, .15));
  vec2 slope = vec2(grey(uv + vec2(.0016, 0.)) - l, grey(uv + vec2(0., .0013)) - l);
  vec3 n = facing(texture2D(shape, uv).rg * 2. - 1. - vec2(slope.x, -slope.y) * 1.3);
  vec2 to = toLamp(lamp, uv);
  float near = nearLamp(to);
  vec3 ray = normalize(vec3(to, .34));
  float shine = pow(max(dot(n, normalize(ray + vec3(0., 0., 1.))), 0.), 30.) * near;
  vec3 o = c.rgb * (.78 + .72 * max(dot(n, ray), 0.) * near);
  o += GOLD * shine * smoothstep(.03, .3, l) * .3;
  vec2 e1 = (uv - vec2(.3585, .3365)) * vec2(.8, 1.), e2 = (uv - vec2(.4735, .3335)) * vec2(.8, 1.);
  float eyes = exp(-dot(e1, e1) * 9000.) + exp(-dot(e2, e2) * 9000.);
  o += c.rgb * GOLD * smoothstep(.07, .26, c.r - c.b) * (near * .7 + glow * 1.5) + GOLD * eyes * glow * .4;
  return vec4(min(o, 1.) * c.a, c.a);
}
`;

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
