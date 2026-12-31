import { useEffect, useRef } from "react";
import { BURN, grain } from "../../lib/burn";
import { ROBOT_LIGHT } from "../../lib/faceLight";
import { glPicture, loadPicture, steadyRatio } from "../../lib/glPicture";

/*
 * The android behind the photo. The mouse, or a finger, burns a hole in the
 * portrait with the other face inside it, lit from where the pointer is. The hole trails behind the pointer and then
 * closes, its edge torn and glowing. It is a sum of soft round blobs, one under
 * the pointer and the rest dropped along its way, cut at one level so that near
 * ones melt together. It is drawn over the portrait, which is never touched, and only
 * while a hole is open.
 */
const BLOBS = 16;
const SIZE = 0.19; // the blob under the pointer, as a part of the photo's height
const LIFE = 620; // ms until a dropped blob has closed
const TAP = 700; // ms the hole stays after a finger lifts
const HELD = 220; // ms a still finger waits before the hole opens
const WIDE = 1432 / 1790;
const GAP = 0.028; // how far the pointer goes between two drops

const FRAG = `precision highp float;
varying vec2 uv;
uniform sampler2D outer;
uniform vec3 blobs[${BLOBS}];
uniform float t, wide;
${BURN}${ROBOT_LIGHT}void main(){
  vec2 p = vec2(uv.x * wide, uv.y);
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
  vec4 r = android(uv);
  float body = max(r.a, texture2D(outer, uv).a);
  vec3 inside = vec3(.035, .034, .036) * (1. - r.a) + r.rgb;
  // over the portrait the glow adds light, so it only covers as much as it shines
  gl_FragColor = vec4(min(inside * open + burn, 1.), max(open, min(burn.r, 1.) * .8)) * body;
}`;

const ease = (x) => x * x * (3 - 2 * x);

export default function HoverReveal({ inside, outside, relief, off }) {
  const ref = useRef(null);
  const gone = useRef(off);
  useEffect(() => {
    gone.current = off;
  }, [off]);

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
    let at = null; // the pointer on the screen, until the next frame looks at it
    let finger = null; // a touch that may still turn out to be a scroll
    let held = 0;
    const to = { x: 0, y: 0 };
    const head = { x: 0, y: 0, r: 0 };
    const drops = []; // { x, y, r, born }
    const data = new Float32Array(BLOBS * 3);
    const ratio = steadyRatio(1.5);
    let spots, time, lamp;

    const frame = (now) => {
      raf = 0;
      const gap = last ? now - last : 16;
      const dt = Math.min(50, gap);
      last = now;
      if (at) {
        const b = canvas.getBoundingClientRect();
        const x = (at.x - b.left) / b.width;
        const y = (at.y - b.top) / b.height;
        over = x > 0 && x < 1 && y > 0.08 && y < 1;
        if (over) Object.assign(to, { x: x * WIDE, y });
        at = null;
      }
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
      const box = [1, 1, 0, 0];
      [{ ...head, born: now }, ...drops].forEach((d, i) => {
        const r = d.r * (1 - ease((now - d.born) / LIFE));
        data.set([d.x, d.y, r], i * 3);
        box[0] = Math.min(box[0], (d.x - r) / WIDE);
        box[1] = Math.min(box[1], d.y - r);
        box[2] = Math.max(box[2], (d.x + r) / WIDE);
        box[3] = Math.max(box[3], d.y + r);
      });
      stage.fit(ratio(gap));
      stage.gl.uniform3fv(spots, data);
      stage.gl.uniform2f(lamp, head.x / WIDE - 0.12, head.y - 0.12);
      stage.gl.uniform1f(time, (now / 1000) % 1000);
      stage.draw(box);
      if (over || drops.length || head.r > 0.002) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const wake = () => {
      if (stage && !raf) raf = requestAnimationFrame(frame);
    };

    const point = (e) => {
      if (gone.current) return;
      clearTimeout(lifted);
      at = { x: e.clientX, y: e.clientY };
      wake();
    };
    const leave = () => {
      clearTimeout(held);
      finger = null;
      at = null;
      over = false;
    };
    // a finger opens the hole by moving sideways, staying still or tapping, and
    // never by scrolling the page
    const down = (e) => {
      if (e.pointerType === "mouse") return point(e);
      clearTimeout(held);
      finger = { x: e.clientX, y: e.clientY };
      held = setTimeout(() => ((finger = null), point(e)), HELD);
    };
    const move = (e) => {
      if (finger) {
        const dx = Math.abs(e.clientX - finger.x);
        const dy = Math.abs(e.clientY - finger.y);
        if (dy > 8 && dy >= dx) clearTimeout(held);
        if (dx < 8 || dy >= dx) return;
        clearTimeout(held);
        finger = null;
      }
      point(e);
    };
    const lift = (e) => {
      if (e.pointerType === "mouse") return;
      const tap = finger && Math.hypot(e.clientX - finger.x, e.clientY - finger.y) < 8;
      clearTimeout(held);
      finger = null;
      if (tap) point(e);
      lifted = setTimeout(leave, TAP); // a tap is over at once, so its hole stays a little longer
    };
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerdown", down, { passive: true });
    hero.addEventListener("pointerleave", leave);
    hero.addEventListener("pointerup", lift);
    hero.addEventListener("pointercancel", leave);

    Promise.all([loadPicture(inside), loadPicture(outside), loadPicture(relief)])
      .then(([robot, outer, shape]) => {
        if (!alive) return;
        stage = glPicture(canvas, FRAG, { robot, outer, shape, grain: grain() });
        if (!stage) return;
        spots = stage.at("blobs");
        time = stage.at("t");
        lamp = stage.at("lamp");
        stage.gl.uniform1f(stage.at("wide"), WIDE);
        stage.gl.uniform1f(stage.at("glow"), 0.3);
        stage.draw(); // empty, but it gets the slow first use out of the way
      })
      .catch(() => {}); // without its picture the portrait simply stays as it is

    return () => {
      alive = false;
      clearTimeout(lifted);
      clearTimeout(held);
      cancelAnimationFrame(raf);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerdown", down);
      hero.removeEventListener("pointerleave", leave);
      hero.removeEventListener("pointerup", lift);
      hero.removeEventListener("pointercancel", leave);
      stage?.free();
    };
  }, [inside, outside, relief]);

  return <canvas ref={ref} aria-hidden />;
}
