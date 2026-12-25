import { useEffect, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  Line,
  TubeGeometry,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  PerspectiveCamera,
  Points,
  QuadraticBezierCurve3,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from "three";

/* Tokens sit on a shallow arc; every query→key pair is a bridge whose
   brightness is the attention weight. Sparks run along the bridges from the
   selected token. Drag to turn the scene. */

const A = new Color("#8f7038");
const B = new Color("#ecd6a4");
const PULSES = 14;

const pulseVert = /* glsl */ `
  attribute float aAlpha;
  varying float vA;
  uniform float uPixel;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uPixel * (10.0 + aAlpha * 18.0) * (7.0 / -mv.z);
    vA = aAlpha;
  }
`;
const pulseFrag = /* glsl */ `
  varying float vA;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float a = pow(smoothstep(0.5, 0.0, r), 2.0) * vA;
    gl_FragColor = vec4(mix(vec3(0.55, 0.85, 1.0), vec3(1.0), 0.4), a);
  }
`;

export default function AttentionScene({ tokens, att, sel, onSelect, light }) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const labels = useRef([]);
  const api = useRef(null);

  // one renderer for the component's life
  useEffect(() => {
    let renderer;
    try {
      renderer = new WebGLRenderer({ canvas: canvas.current, alpha: true, antialias: true });
    } catch {
      return undefined;
    }
    const scene = new Scene();
    const camera = new PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 3.4, 8.5);
    camera.lookAt(0, 0.85, 0);
    const root = new Group();
    scene.add(root);

    const size = () => {
      const w = wrap.current.clientWidth;
      const h = wrap.current.clientHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 12 : 9;
      camera.updateProjectionMatrix();
    };
    size();

    const drag = { on: false, x: 0, rot: 0, target: 0 };
    const down = (e) => {
      drag.on = true;
      drag.x = e.clientX;
    };
    const move = (e) => {
      if (!drag.on) return;
      drag.target += (e.clientX - drag.x) * 0.006;
      drag.x = e.clientX;
    };
    const up = () => (drag.on = false);
    canvas.current.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("resize", size);

    const state = { nodes: [], bridges: [], curves: [], tubes: [], pulses: null, weights: [], sel: 0, positions: [] };
    const v = new Vector3();
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(wrap.current);

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const t = now * 0.001;
      if (!drag.on) drag.target += 0.0012;
      drag.rot += (drag.target - drag.rot) * 0.08;
      root.rotation.y = Math.sin(drag.rot) * 0.55;
      root.rotation.x = -0.08 + Math.sin(t * 0.4) * 0.03;

      // sparks along the selected token's bridges
      if (state.pulses) {
        const pos = state.pulses.geometry.attributes.position;
        const al = state.pulses.geometry.attributes.aAlpha;
        const n = state.positions.length;
        for (let j = 0; j < n; j++) {
          const c = state.curves[state.sel * n + j];
          const w = state.weights[j] || 0;
          for (let k = 0; k < PULSES; k++) {
            const idx = j * PULSES + k;
            if (!c || w < 0.03) {
              al.setX(idx, 0);
              continue;
            }
            const f = (t * (0.35 + w * 0.5) + k / PULSES) % 1;
            c.getPoint(f, v);
            pos.setXYZ(idx, v.x, v.y, v.z);
            al.setX(idx, Math.min(1, w * 2.2) * Math.sin(f * Math.PI));
          }
        }
        pos.needsUpdate = true;
        al.needsUpdate = true;
      }

      renderer.render(scene, camera);
      // HTML labels follow their nodes
      const w = wrap.current.clientWidth;
      const h = wrap.current.clientHeight;
      state.nodes.forEach((m, i) => {
        const el = labels.current[i];
        if (!el) return;
        m.getWorldPosition(v);
        v.project(camera);
        el.style.transform = `translate(-50%, 0) translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h + 16}px)`;
      });
    };
    raf = requestAnimationFrame(loop);

    api.current = { scene, root, state, renderer };
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("resize", size);
      root.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
      api.current = null;
    };
  }, []);

  // rebuild the graph when the sentence or head changes
  useEffect(() => {
    const a = api.current;
    if (!a) return;
    const { root, state, renderer } = a;
    root.children.slice().forEach((o) => {
      root.remove(o);
      o.geometry?.dispose();
      o.material?.dispose();
    });
    const n = tokens.length;
    const span = Math.min(7.2, 0.95 * n);
    state.positions = tokens.map((_, i) => {
      const f = n > 1 ? i / (n - 1) : 0.5;
      const x = (f - 0.5) * span;
      return new Vector3(x, 0, -Math.cos((f - 0.5) * Math.PI) * 1.2 + 0.6);
    });
    state.nodes = state.positions.map((p, i) => {
      const c = A.clone().lerp(B, n > 1 ? i / (n - 1) : 0);
      const m = new Mesh(new SphereGeometry(0.12, 24, 16), new MeshBasicMaterial({ color: c }));
      m.position.copy(p);
      root.add(m);
      return m;
    });
    state.curves = [];
    state.bridges = [];
    state.tubes = [];
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const p = state.positions[i];
        const q = state.positions[j];
        const lift = 0.4 + Math.abs(i - j) * 0.42;
        const mid = p.clone().add(q).multiplyScalar(0.5).add(new Vector3(0, lift, i === j ? 0.4 : 0));
        const curve = new QuadraticBezierCurve3(p.clone().add(new Vector3(0, 0.12, 0)), mid, q.clone().add(new Vector3(0, 0.12, 0)));
        state.curves.push(curve);
        const g = new BufferGeometry().setFromPoints(curve.getPoints(40));
        const col = A.clone().lerp(B, n > 1 ? j / (n - 1) : 0);
        const line = new Line(g, new LineBasicMaterial({ color: col, transparent: true, opacity: 0, blending: light ? NormalBlending : AdditiveBlending, depthWrite: false }));
        line.userData = { i, j };
        root.add(line);
        state.bridges.push(line);
      }
    const pg = new BufferGeometry();
    pg.setAttribute("position", new BufferAttribute(new Float32Array(n * PULSES * 3), 3));
    pg.setAttribute("aAlpha", new BufferAttribute(new Float32Array(n * PULSES), 1));
    state.pulses = new Points(
      pg,
      new ShaderMaterial({
        vertexShader: pulseVert,
        fragmentShader: pulseFrag,
        uniforms: { uPixel: { value: renderer.getPixelRatio() } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      })
    );
    state.pulses.frustumCulled = false;
    root.add(state.pulses);
  }, [tokens, light]);

  // weights: bright for the selected query, faint for the rest
  useEffect(() => {
    const a = api.current;
    if (!a || !att.length) return;
    const { state } = a;
    state.sel = Math.min(sel, tokens.length - 1);
    state.weights = att[state.sel] || [];
    state.bridges.forEach((l) => {
      const { i, j } = l.userData;
      const w = att[i]?.[j] ?? 0;
      l.material.opacity = i === state.sel ? Math.min(1, 0.08 + w * 1.6) : Math.min(0.12, w * 0.18);
    });
    state.nodes.forEach((m, j) => m.scale.setScalar(0.9 + (state.weights[j] || 0) * 1.6 + (j === state.sel ? 0.5 : 0)));
    // thick glowing tubes for the selected token's bridges
    const n = tokens.length;
    state.tubes.forEach((m) => {
      a.root.remove(m);
      m.geometry.dispose();
      m.material.dispose();
    });
    state.tubes = [];
    for (let j = 0; j < n; j++) {
      const w = state.weights[j] || 0;
      if (w < 0.02) continue;
      const curve = state.curves[state.sel * n + j];
      const col = A.clone().lerp(B, n > 1 ? j / (n - 1) : 0);
      const m = new Mesh(
        new TubeGeometry(curve, 48, 0.012 + w * 0.07, 8, false),
        new MeshBasicMaterial({ color: col, transparent: true, opacity: 0.35 + w * 0.65, blending: light ? NormalBlending : AdditiveBlending, depthWrite: false })
      );
      a.root.add(m);
      state.tubes.push(m);
    }
  }, [att, sel, tokens, light]);

  return (
    <div ref={wrap} className="relative h-full w-full touch-pan-y select-none">
      <canvas ref={canvas} className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing" />
      {tokens.map((tok, i) => (
        <button
          key={i + tok}
          ref={(el) => {
            labels.current[i] = el;
          }}
          type="button"
          onClick={() => onSelect(i)}
          className={`absolute left-0 top-0 whitespace-nowrap rounded-md px-2 py-0.5 font-mono text-[12px] transition-colors md:text-[13px] ${
            i === sel ? "bg-accent text-night" : "bg-night/60 text-ink/80 hover:text-ink"
          }`}
          dir="ltr"
        >
          {tok}
        </button>
      ))}
    </div>
  );
}
