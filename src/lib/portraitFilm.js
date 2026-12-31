import { LAMP, PHOTO_LIGHT, blurredCopy } from "./faceLight";
import { glPicture } from "./glPicture";

/*
 * The opening film. The photo comes out of the dark: first only what a warm lamp
 * touches, close and out of focus, then the whole of it as the lamp crosses the face
 * and the camera moves back. It ends exactly where the page's own portrait stands,
 * looking just like it, so that one can take over.
 *
 * It knows nothing about React or real time: call draw(seconds).
 */
export const LENGTH = 3.2; // seconds
export const CUES = { title: 1.4, cast: 2.1 };

const FRAG = `precision highp float;
varying vec2 uv;
uniform vec2 stage;
uniform vec4 frame; // the portrait on the stage: left, top, width, height
uniform float zoom, shown, day;
${PHOTO_LIGHT}
const vec2 FACE = vec2(.42, .34);
void main(){
  vec2 p = FACE + ((uv * stage - frame.xy) / frame.zw - FACE) / zoom;
  if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1.) discard;
  vec4 c = photo(p);
  vec3 n = facing(texture2D(shape, p).rg * 2. - 1.);
  // light that reaches a little round the corner, so that no hard shadow cuts the face
  vec2 to = toLamp(lamp, p);
  float soft = max(0., .45 + .55 * dot(n, normalize(vec3(to, .5)))) * nearLamp(to * 1.3);
  vec3 night = c.rgb * mix(vec3(1.), GOLD, .55) * soft * 1.15;
  gl_FragColor = vec4(mix(night, c.rgb, day), c.a) * shown;
}`;

const part = (t, a, b) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const mix = (a, b, k) => a + (b - a) * k;

/** `portrait` is the element the photo ends up in. Null where WebGL is missing. */
export function portraitFilm(canvas, portrait, { person, shape }) {
  const stage = glPicture(canvas, FRAG, { person, shape, blurred: blurredCopy(person) });
  if (!stage) return null;
  const { gl } = stage;
  const at = Object.fromEntries(["stage", "frame", "zoom", "shown", "day", "look", "lamp", "soften"].map((k) => [k, stage.at(k)]));
  const box = canvas.getBoundingClientRect();
  const r = portrait.getBoundingClientRect();
  gl.uniform2f(at.stage, box.width, box.height);
  gl.uniform4f(at.frame, r.left - box.left, r.top - box.top, r.width, r.height);
  return {
    fit: stage.fit,
    draw(t) {
      const cross = part(t, 0, 1.7);
      const rest = part(t, 1.5, 2.7);
      gl.uniform2f(at.lamp, mix(mix(-0.25, 0.42, cross), LAMP[0], rest), mix(mix(0.34, 0.2, cross), LAMP[1], rest));
      gl.uniform2f(at.look, mix(-1, 0, part(t, 0, 2.7)), 0);
      gl.uniform1f(at.zoom, 1 + 0.16 * (1 - part(t, -0.6, 2.7)));
      gl.uniform1f(at.shown, part(t, 0, 0.5));
      gl.uniform1f(at.day, part(t, 0.7, 2.1));
      gl.uniform1f(at.soften, 1 - part(t, 0.1, 1.1));
      stage.draw();
    },
    free: stage.free,
  };
}
