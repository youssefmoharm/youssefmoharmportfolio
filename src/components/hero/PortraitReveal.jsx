import { useEffect, useRef } from "react";
import { glPicture, loadPicture } from "../../lib/glPicture";

/*
 * The portrait's entrance, drawn once on a small WebGL canvas: the photo
 * appears as grey dots, which turn from the front-facing pose to the second one
 * if there are two, and the photo then comes through them in full colour from
 * the lit side. When it ends it calls onDone, the plain <img> takes over and the
 * canvas is gone, so nothing keeps running.
 */
const LENGTH = 2600; // ms
const WAIT = 1800; // ms to wait for the two pictures before giving up

const FRAG = `precision mediump float;
varying vec2 uv;
uniform sampler2D front, turned;
uniform float t, slide;
const vec2 GRID = vec2(116., 145.);
float hash(vec2 v){ return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 id = floor(uv * GRID), c = (id + .5) / GRID, q = (fract(uv * GRID) - .5) * 2.;
  float n = hash(id), d = length(q);
  // grey dots, sized by how light the photo is; each one switches pose in its own moment
  float turn = smoothstep(.24, .5, t);
  float swap = smoothstep(-.12, .12, turn * 1.3 - .15 - (c.x * .75 + n * .25));
  // the head turns, the shoulders stay
  float head = slide * (1. - smoothstep(.38, .52, c.y));
  vec4 a = texture2D(front, c + vec2(head * turn, 0.));
  vec4 b = texture2D(turned, c - vec2(head * (1. - turn), 0.));
  vec4 s = mix(a, b, swap);
  float lum = dot(s.rgb, vec3(.3, .55, .15)) * s.a;
  float r = min(.98, sqrt(lum) * 1.12) * smoothstep(0., .2, t - n * .06);
  float grey = (1. - smoothstep(r - .22, r + .06, d)) * step(.02, r) * (.35 + .65 * lum);
  // colour sweeps in from the light: first a dot of skin tone, then the photo
  float k = smoothstep(.44, 1., t) * 1.75 - (c.x * .85 + (1. - c.y) * .18 + n * .16);
  float g1 = clamp(k / .22, 0., 1.) * 1.45, g2 = clamp((k - .16) / .26, 0., 1.) * 1.5;
  float dot1 = 1. - smoothstep(g1 - .12, g1 + .02, d), dot2 = 1. - smoothstep(g2 - .12, g2 + .02, d);
  float body = texture2D(turned, c).a;
  vec4 photo = texture2D(turned, uv); photo.rgb *= photo.a;
  vec4 o = vec4(vec3(.74, .78, .84) * grey, grey);
  o = mix(o, vec4(vec3(.85, .68, .54) * body, body), dot1 * step(.01, g1) * .92);
  o = mix(o, photo, dot2 * step(.01, g2));
  gl_FragColor = o;
}`;

function setup(canvas, [front, turned]) {
  const stage = glPicture(canvas, FRAG, { front, turned });
  if (!stage) return null;
  const { gl, at } = stage;
  // one photo for both poses has nothing to turn, so its dots stay in place
  gl.uniform1f(at("slide"), front.src === turned.src ? 0 : 0.035);
  stage.fit(2);
  const time = at("t");
  return {
    draw(t) {
      gl.uniform1f(time, t);
      stage.draw();
    },
    free: stage.free,
  };
}

export default function PortraitReveal({ front, turned, play, onDone }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!play) return undefined;
    let raf = 0;
    let stage = null;
    let alive = true;
    const late = setTimeout(() => ((alive = false), onDone()), WAIT);
    Promise.all([loadPicture(front), loadPicture(turned)])
      .then((images) => {
        clearTimeout(late);
        if (!alive) return;
        stage = setup(ref.current, images);
        if (!stage) return onDone();
        let start = 0;
        const frame = (now) => {
          start ||= now;
          const t = Math.min(1, (now - start) / LENGTH);
          stage.draw(t);
          if (t < 1) raf = requestAnimationFrame(frame);
          else onDone();
        };
        raf = requestAnimationFrame(frame);
      })
      .catch(() => {
        clearTimeout(late);
        if (alive) onDone();
      });
    return () => {
      alive = false;
      clearTimeout(late);
      cancelAnimationFrame(raf);
      stage?.free();
    };
  }, [play, front, turned, onDone]);
  return <canvas ref={ref} aria-hidden />;
}
