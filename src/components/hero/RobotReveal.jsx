import { useEffect, useRef } from "react";
import { BURN } from "../../lib/burn";
import { glPicture, loadPicture } from "../../lib/glPicture";

/*
 * The robot behind the photo. The mouse, or a finger, burns a hole in the
 * portrait with the robot inside it. The hole trails behind the pointer and then
 * closes, its edge torn and glowing. It is a sum of soft round blobs, one under
 * the pointer and the rest dropped along its way, cut at one level so that near
 * ones melt together. It is drawn over the photo, which is never touched, and only
 * while a hole is open.
 */
const BLOBS = 16;
const SIZE = 0.19; // the blob under the pointer, as a part of the photo's height
const LIFE = 620; // ms until a dropped blob has closed
const TAP = 700; // ms the hole stays after a finger lifts
const GAP = 0.028; // how far the pointer goes between two drops

const FRAG = `precision highp float;
varying vec2 uv;
uniform sampler2D robot, photo;
uniform vec3 blobs[${BLOBS}];
uniform float t, shape;
${BURN}void main(){
  vec2 p = vec2(uv.x * shape, uv.y);
  float f = 0., old = 0.;
  for (int i = 0; i < ${BLOBS}; i++) {
    float r = blobs[i].z;
    if (r > .001) {
      vec2 d = (p - blobs[i].xy) / r; float k = max(0., 1. - dot(d, d)); k *= k;
      f += k; if (i > 0) old += k;
    }
  }
  if (f <= .02) discard;
  // smooth under the pointer, torn where the hole is closing behind it
  f += torn(p, t) * mix(.07, .55, clamp(old / f, 0., 1.)) * smoothstep(.02, .2, f);
  float edge = f - .29;
  float open = smoothstep(-.015, .015, edge);
  vec3 burn = fire(edge, p, t) * smoothstep(.02, .12, f);
  vec4 r = texture2D(robot, uv);
  float body = max(r.a, texture2D(photo, uv).a);
  vec3 inside = mix(vec3(.035, .034, .036), r.rgb, r.a);
  // over the photo the glow adds light, so it only covers as much as it shines
  gl_FragColor = vec4(min(inside * open + burn, 1.), max(open, min(burn.r, 1.) * .8)) * body;
}`;

const ease = (x) => x * x * (3 - 2 * x);

export default function RobotReveal({ robot, photo, away }) {
  const ref = useRef(null);
  const gone = useRef(away);
  useEffect(() => {
    gone.current = away;
  }, [away]);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas.closest(".hero");
    if (!hero) return undefined;
    let stage = null;
    let alive = true;
    let raf = 0;
    let last = 0;
    let over = false;
    let lifted = 0;
    const shape = 1432 / 1790;
    const to = { x: 0, y: 0 };
    const head = { x: 0, y: 0, r: 0 };
    const drops = []; // { x, y, r, born }
    const data = new Float32Array(BLOBS * 3);
    let spots, time;

    const frame = (now) => {
      raf = 0;
      const dt = Math.min(50, now - (last || now - 16));
      last = now;
      if (gone.current) over = false;
      const pull = 1 - Math.exp(-dt / 48);
      if (head.r < 0.004) Object.assign(head, to);
      head.x += (to.x - head.x) * pull;
      head.y += (to.y - head.y) * pull;
      head.r += ((over ? SIZE : 0) - head.r) * (1 - Math.exp(-dt / (gone.current ? 60 : 150)));

      const prev = drops.at(-1);
      if (over && (!prev || Math.hypot(head.x - prev.x, head.y - prev.y) > GAP)) {
        if (drops.length === BLOBS - 1) drops.shift();
        drops.push({ x: head.x, y: head.y, r: head.r * 0.92, born: now });
      }
      while (drops.length && (gone.current || now - drops[0].born > LIFE)) drops.shift();

      data.fill(0);
      data.set([head.x, head.y, head.r]);
      drops.forEach((d, i) => data.set([d.x, d.y, d.r * (1 - ease((now - d.born) / LIFE))], (i + 1) * 3));
      stage.fit(1.5);
      stage.gl.uniform3fv(spots, data);
      stage.gl.uniform1f(time, (now / 1000) % 1000);
      stage.draw();
      if (over || drops.length || head.r > 0.002) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const wake = () => {
      if (stage && !raf) raf = requestAnimationFrame(frame);
    };

    const point = (e) => {
      if (gone.current) return;
      const b = canvas.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width;
      const y = (e.clientY - b.top) / b.height;
      clearTimeout(lifted);
      over = x > 0 && x < 1 && y > 0.08 && y < 1;
      if (!over) return;
      to.x = x * shape;
      to.y = y;
      wake();
    };
    const leave = () => (over = false);
    // a tap is over at once, so its hole stays a little longer
    const lift = (e) => {
      if (e.pointerType !== "mouse") lifted = setTimeout(leave, TAP);
    };
    hero.addEventListener("pointermove", point, { passive: true });
    hero.addEventListener("pointerdown", point, { passive: true });
    hero.addEventListener("pointerleave", leave);
    hero.addEventListener("pointerup", lift);
    hero.addEventListener("pointercancel", leave);

    Promise.all([loadPicture(robot), loadPicture(photo)])
      .then(([a, b]) => {
        if (!alive) return;
        stage = glPicture(canvas, FRAG, { robot: a, photo: b });
        if (!stage) return;
        spots = stage.at("blobs");
        time = stage.at("t");
        stage.gl.uniform1f(stage.at("shape"), shape);
        if (over) wake();
      })
      .catch(() => {}); // without its picture the photo simply stays as it is

    return () => {
      alive = false;
      clearTimeout(lifted);
      cancelAnimationFrame(raf);
      hero.removeEventListener("pointermove", point);
      hero.removeEventListener("pointerdown", point);
      hero.removeEventListener("pointerleave", leave);
      hero.removeEventListener("pointerup", lift);
      hero.removeEventListener("pointercancel", leave);
      stage?.free();
    };
  }, [robot, photo]);

  return <canvas ref={ref} aria-hidden />;
}
