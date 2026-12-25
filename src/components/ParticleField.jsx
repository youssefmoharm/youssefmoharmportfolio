import { useEffect, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  LineSegments,
  NormalBlending,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from "three";
import { BUILDERS, brainGraph, rand } from "../lib/formations";
import { introShouldPlay } from "../lib/intro";

/*
 * One fixed WebGL canvas of glowing points behind the whole page. Each section
 * names a formation with data-field="…" (and optionally data-field-x / -y /
 * -scale). When the formation changes, every point flies from where it is to
 * its new place, with a staggered start and a swirl on the way. The pointer
 * pushes points aside and lights them up.
 */

const STILL = { net: true, wave: true, cradle: true, brain: true };
// resting pose per formation: [tilt, yaw, roll]
const POSE = { galaxy: [0.95, 0, -0.32], brain: [0.14, -0.38, 0.03] };
const ALPHA = { brain: 1, galaxy: 1, ring: 1, cradle: 1, sphere: 0.95, net: 1, helix: 0.95, wave: 0.8, dust: 0.5 };
const DARK = ["#d0ae6e", "#eedcb2", "#ac8a4c"];
const LIGHT = ["#7a581c", "#a98a4e", "#5c4a2a"];
const VIEW_H = 2 * 6 * Math.tan((35 / 2) * (Math.PI / 180)); // world units visible at z=0

// the pointer pushes things aside in view space; shared by every layer of the field
const PUSH = /* glsl */ `
  uniform vec2 uMouse;
  uniform float uAspect, uMouseOn;
  vec4 pointerPush(vec4 mv, out float push) {
    vec4 clip = projectionMatrix * mv;
    vec2 d = clip.xy / clip.w - uMouse;
    d.x *= uAspect;
    float dist = length(d);
    push = smoothstep(0.32, 0.0, dist) * uMouseOn;
    vec2 dir = d / max(dist, 0.0001);
    dir.x /= uAspect;
    mv.xy += dir * push * 0.42;
    return mv;
  }
`;

// one forward pass: a band of light sweeping through the network's layers
const WAVE = /* glsl */ `
  uniform float uWave, uWaveX;
  float waveAt(float x) { return uWave * exp(-pow(x - uWaveX, 2.0) / 0.035); }
`;

const vertex = /* glsl */ `
  attribute vec3 aTo;
  attribute float aSeed;
  attribute float aTint;
  uniform float uProg, uTime, uSize, uPixel, uAlpha, uAgit, uLight;
  uniform vec3 uC0, uC1, uC2;
  ${PUSH}
  ${WAVE}
  varying vec3 vColor;
  varying float vAlpha;

  float ease(float t) { return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }

  void main() {
    float local = clamp((uProg - aSeed * 0.35) / 0.65, 0.0, 1.0);
    vec3 p = mix(position, aTo, ease(local));

    // swirl while travelling, breathe while resting
    float swirl = sin(local * 3.14159);
    float s = aSeed * 97.0;
    p += swirl * 0.45 * vec3(sin(s + uTime * 1.1), cos(s * 1.3 + uTime * 0.9), sin(s * 0.7 - uTime));
    float breathe = 0.022 + uAgit * 0.09;
    p += breathe * vec3(
      sin(uTime * 0.7 + s + p.y * 2.3),
      cos(uTime * 0.6 + s * 1.7 + p.x * 2.1),
      sin(uTime * 0.5 + s * 0.4 + p.z * 1.9)
    );

    float push;
    vec4 mv = pointerPush(modelViewMatrix * vec4(p, 1.0), push);
    gl_Position = projectionMatrix * mv;

    float wv = waveAt(aTo.x) * local;
    float near = clamp(1.0 - (-mv.z - 4.6) / 2.8, 0.18, 1.0);
    float sz = 0.55 + fract(aSeed * 13.7) * 1.0;
    gl_PointSize = uSize * uPixel * sz * (1.0 + push * 1.4 + wv * 0.8) * (6.0 / -mv.z);

    vec3 c = aTint < 0.5 ? uC0 : (aTint < 1.5 ? uC1 : uC2);
    vColor = mix(c, vec3(1.0), (push * 0.65 + swirl * 0.25 + wv * 0.55) * (1.0 - uLight));
    vAlpha = near * uAlpha * (0.75 + push * 0.6 + wv * 0.5);
  }
`;

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float glow = pow(smoothstep(0.5, 0.0, r), 2.2);
    float core = smoothstep(0.16, 0.0, r);
    float a = glow * 0.75 + core * 0.6;
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`;

// a signal leaves every few seconds along about 40% of the connections
const SIGNAL = /* glsl */ `
  float signalPhase(float r) { return fract(uTime * (0.32 + r * 0.3) + r * 5.0); }
  float carries(float r) { return step(fract(r * 7.31), 0.4); }
`;

const lineVertex = /* glsl */ `
  attribute float aT;
  attribute float aR;
  varying float vT, vR, vX, vPush;
  ${PUSH}
  void main() {
    float push;
    vec4 mv = pointerPush(modelViewMatrix * vec4(position, 1.0), push);
    gl_Position = projectionMatrix * mv;
    vT = aT;
    vR = aR;
    vX = position.x;
    vPush = push;
  }
`;

const lineFragment = /* glsl */ `
  uniform float uTime, uOn, uLight;
  uniform vec3 uC0, uC1;
  varying float vT, vR, vX, vPush;
  ${WAVE}
  ${SIGNAL}
  void main() {
    float ph = signalPhase(vR);
    float tail = carries(vR) * smoothstep(ph - 0.22, ph, vT) * step(vT, ph);
    float wv = waveAt(vX);
    float base = mix(0.09, 0.16, uLight) + fract(vR * 3.7) * 0.05;
    float a = (base + tail * 0.75 + wv * 0.3 + vPush * 0.25) * uOn;
    vec3 c = mix(uC0, uC1, fract(vR * 2.3));
    c = mix(c, vec3(1.0), (tail * 0.55 + wv * 0.4) * (1.0 - uLight));
    gl_FragColor = vec4(c, a);
  }
`;

const signalVertex = /* glsl */ `
  attribute vec3 aB;
  attribute float aR;
  attribute float aLag;
  uniform float uTime, uSize, uPixel, uOn;
  varying float vAlpha;
  ${PUSH}
  ${SIGNAL}
  void main() {
    float t = signalPhase(aR) - aLag * 0.045;
    float live = step(0.0, t) * carries(aR);
    vec3 p = mix(position, aB, clamp(t, 0.0, 1.0));
    float push;
    vec4 mv = pointerPush(modelViewMatrix * vec4(p, 1.0), push);
    gl_Position = projectionMatrix * mv;
    float fade = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.9, t);
    gl_PointSize = uSize * uPixel * (2.3 - aLag * 0.55) * (6.0 / -mv.z) * live;
    vAlpha = uOn * fade * live * (1.0 - aLag * 0.3);
  }
`;

const signalFragment = /* glsl */ `
  uniform vec3 uC1;
  uniform float uLight;
  varying float vAlpha;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float glow = pow(smoothstep(0.5, 0.0, r), 2.0);
    float core = smoothstep(0.14, 0.0, r);
    vec3 c = mix(uC1, vec3(1.0), core * (1.0 - uLight));
    gl_FragColor = vec4(c, (glow * 0.7 + core) * vAlpha);
  }
`;

// connection lines and travelling signals for the "brain" formation
function buildBrain(shared) {
  const { nodes, edges } = brainGraph();
  const pos = new Float32Array(edges.length * 6);
  const t = new Float32Array(edges.length * 2);
  const rr = new Float32Array(edges.length * 2);
  const carriers = [];
  edges.forEach(([ia, ib, r], e) => {
    pos.set(nodes[ia].p, e * 6);
    pos.set(nodes[ib].p, e * 6 + 3);
    t[e * 2 + 1] = 1;
    rr[e * 2] = rr[e * 2 + 1] = r;
    if ((r * 7.31) % 1 < 0.4) carriers.push([ia, ib, r]);
  });
  const lineGeo = new BufferGeometry();
  lineGeo.setAttribute("position", new BufferAttribute(pos, 3));
  lineGeo.setAttribute("aT", new BufferAttribute(t, 1));
  lineGeo.setAttribute("aR", new BufferAttribute(rr, 1));
  const lineMat = new ShaderMaterial({
    vertexShader: lineVertex,
    fragmentShader: lineFragment,
    uniforms: shared,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: AdditiveBlending,
  });
  const lines = new LineSegments(lineGeo, lineMat);

  const TRAIL = 4;
  const M = carriers.length * TRAIL;
  const a = new Float32Array(M * 3);
  const b = new Float32Array(M * 3);
  const sr = new Float32Array(M);
  const lag = new Float32Array(M);
  carriers.forEach(([ia, ib, r], c) => {
    for (let k = 0; k < TRAIL; k++) {
      const i = c * TRAIL + k;
      a.set(nodes[ia].p, i * 3);
      b.set(nodes[ib].p, i * 3);
      sr[i] = r;
      lag[i] = k;
    }
  });
  const sigGeo = new BufferGeometry();
  sigGeo.setAttribute("position", new BufferAttribute(a, 3));
  sigGeo.setAttribute("aB", new BufferAttribute(b, 3));
  sigGeo.setAttribute("aR", new BufferAttribute(sr, 1));
  sigGeo.setAttribute("aLag", new BufferAttribute(lag, 1));
  const sigMat = new ShaderMaterial({
    vertexShader: signalVertex,
    fragmentShader: signalFragment,
    uniforms: shared,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: AdditiveBlending,
  });
  const signals = new Points(sigGeo, sigMat);
  for (const o of [lines, signals]) o.frustumCulled = false;
  return { lines, signals, mats: [lineMat, sigMat], geos: [lineGeo, sigGeo] };
}

function ease(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

let firstMount = true;

export default function ParticleField() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const intro = firstMount && introShouldPlay();
    firstMount = false;
    let renderer;
    try {
      renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
    } catch {
      return undefined; // no WebGL: the page still works without the field
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 768;
    const N = small ? 6000 : 24000;

    const shapes = {};
    Object.entries(BUILDERS).forEach(([k, fn], i) => (shapes[k] = fn(N, rand(97 + i * 13))));

    const seed = new Float32Array(N);
    const tint = new Float32Array(N);
    const r = rand(7);
    for (let i = 0; i < N; i++) {
      seed[i] = r();
      tint[i] = r() < 0.55 ? 0 : r() < 0.6 ? 1 : 2;
    }

    const from = new Float32Array(intro ? shapes.burst : shapes.dust);
    const to = new Float32Array(from);
    const geo = new BufferGeometry();
    const fromAttr = new BufferAttribute(from, 3);
    const toAttr = new BufferAttribute(to, 3);
    geo.setAttribute("position", fromAttr);
    geo.setAttribute("aTo", toAttr);
    geo.setAttribute("aSeed", new BufferAttribute(seed, 1));
    geo.setAttribute("aTint", new BufferAttribute(tint, 1));

    const uniforms = {
      uProg: { value: 1 },
      uTime: { value: 0 },
      uSize: { value: small ? 5.0 : 4.6 },
      uPixel: { value: 1 },
      uAlpha: { value: 1 },
      uAspect: { value: 1 },
      uMouse: { value: new Vector2(9, 9) },
      uMouseOn: { value: 0 },
      uAgit: { value: 0 },
      uLight: { value: 0 },
      uC0: { value: new Color(DARK[0]) },
      uC1: { value: new Color(DARK[1]) },
      uC2: { value: new Color(DARK[2]) },
      uWave: { value: 0 },
      uWaveX: { value: -3 },
      uOn: { value: 0 },
    };
    const mat = new ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: AdditiveBlending,
    });
    const points = new Points(geo, mat);
    points.frustumCulled = false;
    const brain = buildBrain(uniforms);
    const group = new Group();
    group.add(brain.lines, points, brain.signals);
    const scene = new Scene();
    scene.add(group);
    const camera = new PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.set(0, 0, 6);

    let w = 0;
    let h = 0;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = small ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      uniforms.uPixel.value = dpr;
      uniforms.uAspect.value = w / h;
    };
    resize();

    // morph bookkeeping: freeze where every point is now, then aim at the new shape
    let prog = 1;
    let duration = 1.7;
    let current = null;
    const morphTo = (name, secs) => {
      const target = shapes[name] || shapes.dust;
      if (prog < 1) {
        for (let i = 0; i < N; i++) {
          const e = ease(Math.min(1, Math.max(0, (prog - seed[i] * 0.35) / 0.65)));
          const j = i * 3;
          from[j] += (to[j] - from[j]) * e;
          from[j + 1] += (to[j + 1] - from[j + 1]) * e;
          from[j + 2] += (to[j + 2] - from[j + 2]) * e;
        }
      } else {
        from.set(to);
      }
      to.set(target);
      fromAttr.needsUpdate = true;
      toAttr.needsUpdate = true;
      prog = 0;
      duration = secs;
    };

    const state = { shape: "brain", x: 0, y: 0, scale: 1, alpha: 1, covered: false };
    const view = { x: 0, y: 0, scale: 1, alpha: 0, tilt: 0.14, yaw: -0.38, roll: 0 };
    let brainOn = 0;
    const pick = () => {
      const els = document.querySelectorAll("[data-field]");
      const mid = h * 0.5;
      for (const el of els) {
        const b = el.getBoundingClientRect();
        if (b.top <= mid && b.bottom >= mid) {
          state.shape = el.dataset.field;
          // an opaque section that fills the screen hides the canvas, so nothing needs drawing
          state.covered = "fieldCover" in el.dataset && b.top <= 0 && b.bottom >= h;
          state.x = parseFloat(el.dataset.fieldX || "0") * (document.documentElement.dir === "rtl" ? -1 : 1);
          state.y = parseFloat(el.dataset.fieldY || "0");
          state.scale = parseFloat(el.dataset.fieldScale || "1");
          state.alpha = ALPHA[state.shape] ?? 1;
          if (!small && state.shape !== "brain") state.alpha *= 0.5;
          if (small) {
            state.x = 0;
            state.alpha *= 0.18; // text covers the full width on phones, so keep the field faint
            if (state.shape === "brain") {
              state.y = -0.27;
              state.scale *= 0.8;
            }
          }
          return;
        }
      }
    };
    pick();
    if (reduce) {
      to.set(shapes[state.shape] || shapes.dust);
      from.set(to);
      Object.assign(view, state);
    } else if (!intro) {
      morphTo(state.shape, 1.6);
    }
    current = state.shape;
    let waiting = intro && !reduce;
    const onIntro = () => {
      waiting = false;
      current = state.shape;
      morphTo(state.shape, 2.6);
    };
    if (waiting) window.addEventListener("ym:intro-done", onIntro, { once: true });

    const mouse = { x: 0, y: 0, tx: 0, ty: 0, on: 0, ton: 0 };
    const onMove = (e) => {
      mouse.tx = e.clientX / w - 0.5;
      mouse.ty = e.clientY / h - 0.5;
      uniforms.uMouse.value.set((e.clientX / w) * 2 - 1, -((e.clientY / h) * 2 - 1));
      mouse.ton = e.pointerType === "touch" ? 0 : 1;
    };
    const onLeave = () => (mouse.ton = 0);

    let lastY = window.scrollY;
    let agit = 0;
    let rot = 0;
    let spin = 1;
    let raf = 0;
    let t0 = performance.now();
    const palette = (light) => {
      const p = light ? LIGHT : DARK;
      uniforms.uC0.value.set(p[0]);
      uniforms.uC1.value.set(p[1]);
      uniforms.uC2.value.set(p[2]);
    };
    let wasLight = null;

    const frame = (now) => {
      const dt = Math.min((now - t0) / 1000, 0.05);
      t0 = now;
      const f = dt * 60;

      if (!waiting && state.shape !== current) {
        current = state.shape;
        morphTo(current, 1.6);
      }
      if (prog < 1) prog = Math.min(1, prog + dt / duration);

      const k = 0.045 * f;
      view.x += (state.x - view.x) * k;
      view.y += (state.y - view.y) * k;
      view.scale += (state.scale - view.scale) * k;
      view.alpha += (state.alpha - view.alpha) * 0.03 * f;
      mouse.x += (mouse.tx - mouse.x) * 0.05 * f;
      mouse.y += (mouse.ty - mouse.y) * 0.05 * f;
      mouse.on += (mouse.ton - mouse.on) * 0.08 * f;

      const sy = window.scrollY;
      agit += (Math.min(Math.abs(sy - lastY) / 60, 1) - agit) * 0.08 * f;
      lastY = sy;

      const time = now * 0.001;
      const still = STILL[state.shape] ? 1 : 0;
      spin += (1 - still - spin) * 0.03 * f;
      rot += (state.shape === "galaxy" ? 0.0016 : 0.0021) * f * spin;
      // settle facing front; the network settles on a full turn so it always reads left to right
      const snap = state.shape === "brain" ? Math.PI * 2 : Math.PI;
      rot += (Math.round(rot / snap) * snap - rot) * 0.025 * f * (1 - spin);

      const light = document.documentElement.dataset.theme === "light";
      if (light !== wasLight) {
        wasLight = light;
        palette(light);
        for (const m of [mat, ...brain.mats]) {
          m.blending = light ? NormalBlending : AdditiveBlending;
          m.needsUpdate = true;
        }
        uniforms.uLight.value = light ? 1 : 0;
      }

      const unit = (VIEW_H / h) * Math.min(w, h) * 0.33 * (small ? 1.05 : 1);
      // in Arabic the network is mirrored, so signals flow right to left with the reading
      const rtl = document.documentElement.dir === "rtl";
      group.scale.set(unit * view.scale * (rtl ? -1 : 1), unit * view.scale, unit * view.scale);
      group.position.set((view.x * w * VIEW_H) / h, (-view.y * h * VIEW_H) / h, 0);
      const [tilt, yaw, roll] = POSE[state.shape] || [-0.25, 0, 0];
      const kp = reduce ? 1 : 0.04 * f;
      view.tilt += (tilt - view.tilt) * kp;
      view.yaw += (yaw - view.yaw) * kp;
      view.roll += (roll - view.roll) * kp;
      group.rotation.set(
        view.tilt + mouse.y * 0.4 + Math.sin(time * 0.3) * 0.05,
        (view.yaw + rot + Math.sin(time * 0.35) * 0.3 * (1 - spin)) * (rtl ? -1 : 1) + mouse.x * 0.6,
        view.roll * (rtl ? -1 : 1)
      );

      // the network's own life: connections and signals fade in once the dust has landed
      const isBrain = current === "brain" && !waiting;
      const target = isBrain && prog > 0.72 ? 1 : 0;
      brainOn = reduce ? target : brainOn + (target - brainOn) * (target ? 0.03 : 0.12) * f;
      brain.lines.visible = brain.signals.visible = brainOn > 0.003;
      uniforms.uOn.value = brainOn;
      uniforms.uWave.value = (isBrain ? 1 : 0) * Math.min(1, prog * 1.2) * (reduce ? 0 : 1);
      uniforms.uWaveX.value = -2.3 + ((time / 4.2) % 1) * 5.6;

      uniforms.uProg.value = prog;
      uniforms.uTime.value = time;
      uniforms.uAlpha.value = view.alpha * (light ? 0.95 : 0.85);
      uniforms.uMouseOn.value = mouse.on;
      uniforms.uAgit.value = agit;

      if (!state.covered) renderer.render(scene, camera);
      if (!reduce) raf = requestAnimationFrame(frame);
    };

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        pick();
        ticking = false;
        if (reduce) {
          to.set(shapes[state.shape] || shapes.dust);
          from.set(to);
          fromAttr.needsUpdate = toAttr.needsUpdate = true;
          current = state.shape;
          Object.assign(view, state);
          frame(performance.now());
        }
      });
    };

    raf = requestAnimationFrame(frame);

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) {
        t0 = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const onResize = () => {
      resize();
      if (reduce) frame(performance.now());
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("ym:intro-done", onIntro);
      geo.dispose();
      mat.dispose();
      brain.geos.forEach((g) => g.dispose());
      brain.mats.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" />;
}
