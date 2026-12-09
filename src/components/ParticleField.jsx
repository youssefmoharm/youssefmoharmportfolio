import { useEffect, useRef } from "react";

/*
 * One fixed canvas of particles behind the whole page. Each section names a
 * formation with data-field="…" (and optionally data-field-x / data-field-y /
 * data-field-scale); as you scroll, the particles drift from one formation into
 * the next.
 */

const TAU = Math.PI * 2;

function rand(seed) {
  // small deterministic PRNG so the formations look the same on every load
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function gauss(r) {
  return (r() + r() + r() - 1.5) / 1.5;
}

const BUILDERS = {
  // a loose torus, thicker on one side, like a ring of smoke
  ring(n, r) {
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = r() * TAU;
      const thick = 0.16 + 0.14 * (0.5 + 0.5 * Math.sin(u * 1 + 1.2));
      const v = r() * TAU;
      const rr = thick * Math.sqrt(r());
      const R = 1 + gauss(r) * 0.03;
      out[i * 3] = (R + rr * Math.cos(v)) * Math.cos(u);
      out[i * 3 + 1] = (R + rr * Math.cos(v)) * Math.sin(u) * 1.08;
      out[i * 3 + 2] = rr * Math.sin(v);
    }
    return out;
  },
  // lower half of the ring, opened towards the viewer: a cradle under a headline
  cradle(n, r) {
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = Math.PI * (0.05 + 0.9 * r());
      const v = r() * TAU;
      const rr = 0.2 * Math.sqrt(r());
      out[i * 3] = (1 + rr * Math.cos(v)) * Math.cos(u) * 1.05;
      out[i * 3 + 1] = (1 + rr * Math.cos(v)) * Math.sin(u) * 0.95 + 0.15;
      out[i * 3 + 2] = rr * Math.sin(v) + Math.sin(u) * 0.4;
    }
    return out;
  },
  sphere(n, r) {
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const z = r() * 2 - 1;
      const t = r() * TAU;
      const shell = 0.82 + 0.18 * Math.pow(r(), 3);
      const s = Math.sqrt(1 - z * z) * shell;
      out[i * 3] = s * Math.cos(t) * 0.9;
      out[i * 3 + 1] = z * 0.9 * shell;
      out[i * 3 + 2] = s * Math.sin(t) * 0.9;
    }
    return out;
  },
  // layers of nodes joined by faint edges: a neural network made of dust
  net(n, r) {
    const layers = [4, 6, 6, 3];
    const nodes = [];
    layers.forEach((count, li) => {
      const x = -1.35 + (li * 2.7) / (layers.length - 1);
      for (let k = 0; k < count; k++) {
        const y = (k - (count - 1) / 2) * 0.42;
        nodes.push([x, y, (r() - 0.5) * 0.3, li]);
      }
    });
    const edges = [];
    for (const a of nodes)
      for (const b of nodes) if (b[3] === a[3] + 1) edges.push([a, b]);
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      if (r() < 0.55) {
        const nd = nodes[Math.floor(r() * nodes.length)];
        out[i * 3] = nd[0] + gauss(r) * 0.06;
        out[i * 3 + 1] = nd[1] + gauss(r) * 0.06;
        out[i * 3 + 2] = nd[2] + gauss(r) * 0.06;
      } else {
        const [a, b] = edges[Math.floor(r() * edges.length)];
        const t = r();
        out[i * 3] = a[0] + (b[0] - a[0]) * t;
        out[i * 3 + 1] = a[1] + (b[1] - a[1]) * t;
        out[i * 3 + 2] = a[2] + (b[2] - a[2]) * t;
      }
    }
    return out;
  },
  helix(n, r) {
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const t = r();
      const strand = r() < 0.5 ? 0 : Math.PI;
      const a = t * TAU * 2.2 + strand;
      const rung = r() < 0.18;
      const k = rung ? r() * 2 - 1 : 1;
      out[i * 3] = Math.cos(a) * 0.55 * k + gauss(r) * 0.03;
      out[i * 3 + 1] = (t - 0.5) * 2.6;
      out[i * 3 + 2] = Math.sin(a) * 0.55 * k + gauss(r) * 0.03;
    }
    return out;
  },
  wave(n, r) {
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const x = r() * 2 - 1;
      const z = r() * 2 - 1;
      out[i * 3] = x * 1.9;
      out[i * 3 + 1] = Math.sin(x * 3.2) * 0.16 + Math.cos(z * 2.6) * 0.12 + 0.55;
      out[i * 3 + 2] = z * 1.1;
    }
    return out;
  },
  dust(n, r) {
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      out[i * 3] = (r() * 2 - 1) * 3.2;
      out[i * 3 + 1] = (r() * 2 - 1) * 1.9;
      out[i * 3 + 2] = (r() * 2 - 1) * 1.2;
    }
    return out;
  },
};

const STILL = { net: true, wave: true, cradle: true };
const ALPHA = { ring: 1, cradle: 1, sphere: 0.95, net: 1, helix: 0.95, wave: 0.8, dust: 0.45 };
const COLORS = [
  [70, 150, 255],
  [34, 199, 232],
  [139, 110, 246],
];
const COLORS_LIGHT = [
  [37, 99, 235],
  [8, 145, 178],
  [109, 40, 217],
];

export default function ParticleField() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 768;
    const N = small ? 1100 : 2200;

    const shapes = {};
    Object.entries(BUILDERS).forEach(([k, fn], i) => (shapes[k] = fn(N, rand(97 + i * 13))));

    const pos = new Float32Array(shapes.dust);
    const speed = new Float32Array(N);
    const tint = new Uint8Array(N);
    const r = rand(7);
    for (let i = 0; i < N; i++) {
      speed[i] = 0.018 + r() * 0.03;
      tint[i] = r() < 0.55 ? 0 : r() < 0.6 ? 1 : 2;
    }

    const state = { shape: "ring", x: 0.1, y: 0, scale: 1, alpha: 1 };
    const view = { x: 0.1, y: 0, scale: 1, alpha: 1 };
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

    let w = 0;
    let h = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
    };
    resize();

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
            state.alpha *= 0.7;
          }
          return;
        }
      }
    };
    pick();

    const onMove = (e) => {
      mouse.tx = e.clientX / w - 0.5;
      mouse.ty = e.clientY / h - 0.5;
    };

    let rot = 0;
    let spin = 1;
    let raf = 0;
    let t0 = performance.now();
    const frame = (now) => {
      const dt = Math.min((now - t0) / 16.67, 3);
      t0 = now;
      const target = shapes[state.shape] || shapes.dust;
      for (let i = 0; i < N * 3; i++) {
        pos[i] += (target[i] - pos[i]) * speed[(i / 3) | 0] * dt;
      }
      const k = 0.04 * dt;
      view.x += (state.x - view.x) * k;
      view.y += (state.y - view.y) * k;
      view.scale += (state.scale - view.scale) * k;
      view.alpha += (state.alpha - view.alpha) * k;
      mouse.x += (mouse.tx - mouse.x) * 0.05 * dt;
      mouse.y += (mouse.ty - mouse.y) * 0.05 * dt;

      const time = now * 0.001;
      const still = STILL[state.shape] ? 1 : 0;
      spin += ((1 - still) - spin) * 0.03 * dt;
      rot += 0.0021 * dt * spin;
      rot += (Math.round(rot / Math.PI) * Math.PI - rot) * 0.025 * dt * (1 - spin);
      const ay = rot + Math.sin(time * 0.35) * 0.3 * (1 - spin) + mouse.x * 0.6;
      const ax = -0.25 + mouse.y * 0.4 + Math.sin(time * 0.3) * 0.05;
      const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      const S = Math.min(w, h) * 0.33 * view.scale * (small ? 1.05 : 1);
      const ox = w * (0.5 + view.x);
      const oy = h * (0.5 + view.y);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const light = document.documentElement.dataset.theme === "light";
      const palette = light ? COLORS_LIGHT : COLORS;
      ctx.globalCompositeOperation = light ? "source-over" : "lighter";
      for (let i = 0; i < N; i++) {
        const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
        const x1 = x * cy - z * sy;
        const z1 = x * sy + z * cy;
        const y1 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;
        const p = 3.4 / (3.4 + z2);
        const px = ox + x1 * S * p;
        const py = oy + y1 * S * p;
        if (px < -4 || py < -4 || px > w + 4 || py > h + 4) continue;
        const depth = Math.max(0.15, Math.min(1, 0.75 - z2 * 0.45));
        const c = palette[tint[i]];
        ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${(depth * (light ? 0.55 : 0.85) * view.alpha).toFixed(3)})`;
        const s = (0.7 + depth * 1.1) * p;
        ctx.fillRect(px, py, s, s);
      }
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
          pos.set(shapes[state.shape]);
          Object.assign(view, state);
          frame(performance.now());
        }
      });
    };

    if (reduce) {
      pos.set(shapes[state.shape]);
      Object.assign(view, state);
      frame(performance.now());
    } else {
      raf = requestAnimationFrame(frame);
    }

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) {
        t0 = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0" />;
}
