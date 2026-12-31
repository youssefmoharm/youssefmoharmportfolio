import { ANDROID, LAMP, blurredCopy } from "./androidLight";
import { glFit, glProgram, glTextures } from "./glPicture";

/*
 * The opening film, one WebGL scene over the whole first screen. A dark wall of
 * metal plates comes out of the black as a warm lamp passes over it. Starting at
 * the face, the plates turn over one after another, and on their backs is the
 * android; the rest turn away into nothing. The camera meanwhile straightens and
 * moves back, the picture comes into focus, and at the end the plates lie flat
 * and close exactly where the page's own portrait stands, so it can take over.
 *
 * It knows nothing about React or real time: call draw(seconds).
 */
export const LENGTH = 4.6; // seconds
export const CUES = { title: 2.6, cast: 3.4 };

const FACE = [0.42, 0.34]; // the middle of the face, in the portrait's own coordinates

const VERT = `
attribute vec3 corner, side;
attribute vec3 plate; // x and y in plates from the face, and a random number
uniform vec2 stage, face;
uniform vec4 frame; // the portrait on the stage: left, top, width, height
uniform float size, t, flat_, turn, zoom;
varying vec2 uv, local;
varying vec3 normal, place;
varying float back, open;
vec3 spin(vec3 p, vec3 k, float a){ return p * cos(a) + cross(k, p) * sin(a) + k * dot(k, p) * (1. - cos(a)); }
void main(){
  vec2 middle = plate.xy * size;
  float far = length(middle) / stage.y;
  float f = clamp((t - .95 - far * 1.15 - plate.z * .3) / .8, 0., 1.);
  f = f * f * (3. - 2. * f);
  // it turns away from the face, about a side or a corner, so that it lands square
  float way = floor(atan(middle.y + .02, middle.x + .01) / .78539816 + .5) * .78539816;
  vec3 axis = vec3(-sin(way), cos(way), 0.);
  float close = mix(.955, 1., flat_);
  vec3 body = corner * vec3(close, close, (1. - f) * .6) * size;
  vec3 p = spin(body, axis, f * 3.14159265);
  normal = spin(side, axis, f * 3.14159265);
  // the wall is uneven, and a swell runs through it ahead of the turning
  float swell = (far - t * .85 + .25) * 4.5;
  p.z += (plate.z * .45 + exp(-swell * swell) * 1.1) * size * (1. - f) + sin(f * 3.14159265) * size * 1.5;
  p.xy += middle;
  uv = (face + p.xy - frame.xy) / frame.zw;
  local = corner.xy * 2.;
  back = side.z < -.5 ? 1. : 0.;
  open = f;
  // the camera: turned to one side at first, then straight and further away
  float a = turn * -.42, b = turn * .2;
  p = vec3(p.x * cos(a) + p.z * sin(a), p.y, p.z * cos(a) - p.x * sin(a));
  p = vec3(p.x, p.y * cos(b) - p.z * sin(b), p.y * sin(b) + p.z * cos(b));
  p *= zoom;
  place = p;
  float eye = stage.y * 1.9;
  float w = max(.05, 1. - p.z / eye);
  vec2 at = (face + p.xy / w) / stage * 2. - 1.;
  gl_Position = vec4(at.x * w, -at.y * w, -p.z / (eye * 4.) * w, w);
}`;

const FRAG = `precision highp float;
varying vec2 uv, local;
varying vec3 normal, place;
varying float back, open;
uniform vec3 torch; // the lamp over the wall, from the face, in plates' pixels
uniform float size, dark;
${ANDROID}
void main(){
  if (back > .5) {
    if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) discard;
    vec4 c = android(uv);
    if (c.a < .01) discard;
    // a plate that is still turning catches the lamp
    c.rgb += GOLD * pow(max(0., 1. - abs(open - .72) * 4.), 2.) * .22 * c.a;
    gl_FragColor = c;
    return;
  }
  vec3 to = torch - place;
  float d = length(to) / size;
  vec3 ray = to / (d * size);
  float near = 1. / (1. + d * d * .007);
  vec3 n = normalize(normal);
  float lit = max(dot(n, ray), 0.) * near;
  float shine = pow(max(dot(n, normalize(ray + vec3(0., 0., 1.))), 0.), 38.) * near;
  vec2 rim = smoothstep(vec2(.86), vec2(.97), abs(local));
  float bevel = max(rim.x, rim.y) * step(.5, abs(normal.z));
  vec3 c = vec3(.014, .014, .016) + vec3(.34, .33, .32) * lit + mix(vec3(.8, .84, .9), GOLD, .72) * (shine * .5 + bevel * lit * .3);
  float here = 1. - smoothstep(.42, .5, open);
  if (here < .01) discard; // or it would hide the picture on the next plate
  gl_FragColor = vec4(c * dark, 1.) * here;
}`;

/* a box as 12 triangles: corner (-.5 to .5) and the way its side faces */
const BOX = [];
for (let axis = 0; axis < 3; axis++)
  for (const s of [-1, 1])
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      const v = [0, 0, 0];
      const n = [0, 0, 0];
      v[axis] = s / 2;
      v[(axis + 1) % 3] = a / 2;
      v[(axis + 2) % 3] = b / 2;
      n[axis] = s;
      BOX.push([...v, ...n]);
    }

const part = (t, a, b) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const mix = (a, b, k) => a + (b - a) * k;

/** `portrait` is the element the android ends up in. Null where WebGL is missing. */
export function plateWall(canvas, portrait, { robot, shape }) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: true });
  const prog = gl && glProgram(gl, VERT, FRAG);
  if (!prog) return null;
  glTextures(gl, prog, { robot, shape, blurred: blurredCopy(robot) });
  const at = {};
  for (const k of ["stage", "face", "frame", "size", "t", "flat_", "turn", "zoom", "torch", "dark", "look", "lamp", "glow", "soften"]) at[k] = gl.getUniformLocation(prog, k);

  const W = canvas.clientWidth;
  const H = canvas.clientHeight;
  const box = canvas.getBoundingClientRect();
  const r = portrait.getBoundingClientRect();
  const frame = [r.left - box.left, r.top - box.top, r.width, r.height];
  const face = [frame[0] + FACE[0] * frame[2], frame[1] + FACE[1] * frame[3]];
  const size = Math.max(30, H / 22);

  // enough plates to reach past every edge while the wall stands at an angle
  const reach = (from, to) => [Math.floor((from * 1.7) / size), Math.ceil((to * 1.7) / size)];
  const [x0, x1] = reach(-face[0], W - face[0]);
  const [y0, y1] = reach(-face[1], H - face[1]);
  const count = (x1 - x0 + 1) * (y1 - y0 + 1) * BOX.length;
  const data = new Float32Array(count * 9);
  let o = 0;
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const random = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
      for (const v of BOX) {
        data.set(v, o);
        data.set([x, y, random], o + 6);
        o += 9;
      }
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  ["corner", "side", "plate"].forEach((name, i) => {
    const a = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 36, i * 12);
  });
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.uniform2f(at.stage, W, H);
  gl.uniform2f(at.face, ...face);
  gl.uniform4f(at.frame, ...frame);
  gl.uniform1f(at.size, size);
  gl.uniform2f(at.look, 0, 0);

  return {
    fit: (most) => glFit(gl, most),
    draw(t) {
      gl.uniform1f(at.t, t);
      gl.uniform1f(at.dark, part(t, 0, 0.6));
      gl.uniform1f(at.flat_, part(t, 2.6, 3.5));
      gl.uniform1f(at.turn, 1 - part(t, 0.1, 2.9));
      gl.uniform1f(at.zoom, 1 + 0.22 * (1 - part(t, 0, 1)) + 0.16 * (1 - part(t, 0.4, 4.4)));
      gl.uniform1f(at.soften, 1 - part(t, 1.7, 2.8));
      // over the wall from left to right, then once across the face, then to its rest
      gl.uniform3f(at.torch, mix(-0.75, 0.6, part(t, -0.3, 2)) * Math.max(W, H * 0.8), -0.28 * H, size * 5);
      const pass = part(t, 1.9, 3.4);
      const rest = part(t, 3.3, 4.5);
      gl.uniform2f(at.lamp, mix(mix(-0.2, 0.95, pass), LAMP[0], rest), mix(mix(0.42, 0.24, pass), LAMP[1], rest));
      gl.uniform1f(at.glow, part(t, 2.3, 3) * (1 - part(t, 3.2, 4.5)));
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, count);
    },
    free: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
