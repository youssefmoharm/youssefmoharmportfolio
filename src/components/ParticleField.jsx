import { useEffect, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  NormalBlending,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from "three";
import { BUILDERS, rand } from "../lib/formations";
import { introShouldPlay } from "../lib/intro";

/*
 * One fixed WebGL canvas of glowing points behind the whole page. Each section
 * names a formation with data-field="…" (and optionally data-field-x / -y /
 * -scale). When the formation changes, every point flies from where it is to
 * its new place, with a staggered start and a swirl on the way. The pointer
 * pushes points aside and lights them up.
 */

const STILL = { net: true, wave: true, cradle: true };
const ALPHA = { galaxy: 1, ring: 1, cradle: 1, sphere: 0.95, net: 1, helix: 0.95, wave: 0.8, dust: 0.5 };
const DARK = ["#4a8cff", "#22d3ee", "#9b7bff"];
const LIGHT = ["#1d4ed8", "#0e7490", "#6d28d9"];
const VIEW_H = 2 * 6 * Math.tan((35 / 2) * (Math.PI / 180)); // world units visible at z=0

const vertex = /* glsl */ `
  attribute vec3 aTo;
  attribute float aSeed;
  attribute float aTint;
  uniform float uProg, uTime, uSize, uPixel, uAlpha, uAspect, uMouseOn, uAgit, uLight;
  uniform vec2 uMouse;
  uniform vec3 uC0, uC1, uC2;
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

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * mv;
    vec2 ndc = clip.xy / clip.w;
    vec2 d = ndc - uMouse;
    d.x *= uAspect;
    float dist = length(d);
    float push = smoothstep(0.32, 0.0, dist) * uMouseOn;
    vec2 dir = d / max(dist, 0.0001);
    dir.x /= uAspect;
    mv.xy += dir * push * 0.42;

    gl_Position = projectionMatrix * mv;

    float near = clamp(1.0 - (-mv.z - 4.6) / 2.8, 0.18, 1.0);
    float sz = 0.55 + fract(aSeed * 13.7) * 1.0;
    gl_PointSize = uSize * uPixel * sz * (1.0 + push * 1.4) * (6.0 / -mv.z);

    vec3 c = aTint < 0.5 ? uC0 : (aTint < 1.5 ? uC1 : uC2);
    vColor = mix(c, vec3(1.0), (push * 0.65 + swirl * 0.25) * (1.0 - uLight));
    vAlpha = near * uAlpha * (0.75 + push * 0.6);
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
    const N = small ? 9000 : 24000;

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
    const scene = new Scene();
    scene.add(points);
    const camera = new PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.set(0, 0, 6);

    let w = 0;
    let h = 0;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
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

    const state = { shape: "galaxy", x: 0, y: 0, scale: 1, alpha: 1 };
    const view = { x: 0, y: 0, scale: 1, alpha: 0 };
    const pick = () => {
      const els = document.querySelectorAll("[data-field]");
      const mid = h * 0.5;
      for (const el of els) {
        const b = el.getBoundingClientRect();
        if (b.top <= mid && b.bottom >= mid) {
          state.shape = el.dataset.field;
          state.x = parseFloat(el.dataset.fieldX || "0") * (document.documentElement.dir === "rtl" ? -1 : 1);
          state.y = parseFloat(el.dataset.fieldY || "0");
          state.scale = parseFloat(el.dataset.fieldScale || "1");
          state.alpha = ALPHA[state.shape] ?? 1;
          if (small) {
            state.x = 0;
            state.alpha *= 0.75;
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
      rot += (Math.round(rot / Math.PI) * Math.PI - rot) * 0.025 * f * (1 - spin);

      const light = document.documentElement.dataset.theme === "light";
      if (light !== wasLight) {
        wasLight = light;
        palette(light);
        mat.blending = light ? NormalBlending : AdditiveBlending;
        mat.needsUpdate = true;
        uniforms.uLight.value = light ? 1 : 0;
      }

      const unit = (VIEW_H / h) * Math.min(w, h) * 0.33 * (small ? 1.05 : 1);
      points.scale.setScalar(unit * view.scale);
      points.position.set((view.x * w * VIEW_H) / h, (-view.y * h * VIEW_H) / h, 0);
      const tilt = state.shape === "galaxy" ? 0.95 : -0.25;
      points.rotation.set(
        tilt + mouse.y * 0.4 + Math.sin(time * 0.3) * 0.05,
        rot + Math.sin(time * 0.35) * 0.3 * (1 - spin) + mouse.x * 0.6,
        state.shape === "galaxy" ? -0.32 : 0
      );

      uniforms.uProg.value = prog;
      uniforms.uTime.value = time;
      uniforms.uAlpha.value = view.alpha * (light ? 0.95 : 0.85);
      uniforms.uMouseOn.value = mouse.on;
      uniforms.uAgit.value = agit;

      renderer.render(scene, camera);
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
      renderer.dispose();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" />;
}
