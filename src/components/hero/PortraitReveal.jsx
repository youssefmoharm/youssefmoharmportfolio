import { useEffect, useRef } from "react";
import { BURN } from "../../lib/burn";
import { glPicture, loadPicture } from "../../lib/glPicture";

/*
 * The portrait's entrance, drawn once on a small WebGL canvas: the photo
 * appears as grey dots, which turn from the front-facing pose to the second one
 * if there are two. The robot comes through them in full colour from the lit
 * side, stands for a moment, and burns away from the face outwards until the
 * photo is left. Then it calls onDone, the plain <img> takes over and the canvas
 * is gone, so nothing keeps running. Without the robot's picture the photo comes
 * through the dots itself.
 */
const DOTS = 2300; // ms until the robot stands there in full
const HOLD = 450;
const BURNING = 950;
const WAIT = 1800; // ms to wait for the pictures before giving up

const FRAG = `precision highp float;
varying vec2 uv;
uniform sampler2D front, turned, robot;
uniform float t, slide, burn, clock;
const vec2 GRID = vec2(116., 145.);
${BURN}void main(){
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
  // colour sweeps in from the light: first a dot of warm metal, then the robot
  float k = smoothstep(.44, 1., t) * 1.75 - (c.x * .85 + (1. - c.y) * .18 + n * .16);
  float g1 = clamp(k / .22, 0., 1.) * 1.45, g2 = clamp((k - .16) / .26, 0., 1.) * 1.5;
  float dot1 = 1. - smoothstep(g1 - .12, g1 + .02, d), dot2 = 1. - smoothstep(g2 - .12, g2 + .02, d);
  float body = texture2D(robot, c).a;
  vec4 metal = texture2D(robot, uv); metal.rgb *= metal.a;
  vec4 o = vec4(vec3(.74, .78, .84) * grey, grey);
  o = mix(o, vec4(vec3(.62, .54, .42) * body, body), dot1 * step(.01, g1) * .92);
  o = mix(o, metal, dot2 * step(.01, g2));
  if (burn > 0.) {
    vec4 photo = texture2D(turned, uv); photo.rgb *= photo.a;
    vec2 p = vec2(uv.x * .8, uv.y), from = p - vec2(.39, .34);
    // slower up into the hair than down over the shoulders
    float edge = burn * 1.12 - .1 - length(from * vec2(1., from.y < 0. ? 1.7 : 1.)) + torn(p, clock) * .13 * smoothstep(0., .2, burn);
    float shape = max(photo.a, metal.a);
    o = mix(o, photo, smoothstep(-.006, .006, edge));
    o.rgb = min(o.rgb + fire(edge * 2.8, p, clock) * shape * smoothstep(0., .1, burn), 1.);
    o.a = max(o.a, max(o.r, o.g));
  }
  gl_FragColor = o;
}`;

function setup(canvas, [front, turned, robot]) {
  const stage = glPicture(canvas, FRAG, { front, turned, robot: robot ?? turned });
  if (!stage) return null;
  const { gl, at } = stage;
  // one photo for both poses has nothing to turn, so its dots stay in place
  gl.uniform1f(at("slide"), front.src === turned.src ? 0 : 0.035);
  stage.fit(2);
  const [time, burn, clock] = ["t", "burn", "clock"].map(at);
  return {
    length: robot ? DOTS + HOLD + BURNING : DOTS,
    draw(ms) {
      gl.uniform1f(time, Math.min(1, ms / DOTS));
      gl.uniform1f(burn, Math.max(0, (ms - DOTS - HOLD) / BURNING));
      gl.uniform1f(clock, ms / 1000);
      stage.draw();
    },
    free: stage.free,
  };
}

export default function PortraitReveal({ front, turned, robot, play, onDone }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!play) return undefined;
    let raf = 0;
    let stage = null;
    let alive = true;
    const late = setTimeout(() => ((alive = false), onDone()), WAIT);
    Promise.all([loadPicture(front), loadPicture(turned), loadPicture(robot).catch(() => null)])
      .then((images) => {
        clearTimeout(late);
        if (!alive) return;
        stage = setup(ref.current, images);
        if (!stage) return onDone();
        let start = 0;
        const frame = (now) => {
          start ||= now;
          const ms = Math.min(stage.length, now - start);
          stage.draw(ms);
          if (ms < stage.length) raf = requestAnimationFrame(frame);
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
  }, [play, front, turned, robot, onDone]);
  return <canvas ref={ref} aria-hidden />;
}
