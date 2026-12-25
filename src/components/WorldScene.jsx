import { useEffect, useRef } from "react";
import {
  BoxGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  Raycaster,
  RingGeometry,
  Scene,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { buildingFor, carGeometry, islandGeometry, placeOf } from "../lib/worldModels";
import { PLACES } from "../lib/worldPlaces";

/*
 * The island. Drag (or swipe sideways) to turn it; pick a building to bring it
 * to the front. Geometry is merged per building and shadows are drawn once, so
 * a frame costs few draw calls. Nothing renders while it is off screen.
 */
const TILT = 0.5;
const nearest = (from, to) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from));

export default function WorldScene({ selected, onSelect, names, theme, still, onFail }) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const labels = useRef({});
  const api = useRef(null);
  const live = useRef({ selected, onSelect, onFail });

  useEffect(() => {
    live.current = { selected, onSelect, onFail };
  });

  useEffect(() => {
    const el = wrap.current;
    const small = window.innerWidth < 768;
    let renderer;
    try {
      renderer = new WebGLRenderer({ canvas: canvas.current, alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      live.current.onFail();
      return undefined;
    }
    const light = theme === "light";
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;

    const scene = new Scene();
    const camera = new PerspectiveCamera(28, 1, 0.1, 80);
    const root = new Group();
    scene.add(root);
    scene.add(new HemisphereLight(light ? "#ffffff" : "#fef0d5", light ? "#d7cdb9" : "#2e281e", light ? 2.1 : 1.9));
    // the sun turns with the island, which keeps the one shadow pass valid
    const sun = new DirectionalLight(light ? "#fff3dc" : "#fef5e3", light ? 2.2 : 2.3);
    sun.position.set(5, 9, 4);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 22 });
    sun.shadow.normalBias = 0.03;
    sun.shadow.intensity = light ? 0.45 : 0.7;
    root.add(sun);

    const solidMat = new MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const glowMat = new MeshBasicMaterial({ vertexColors: true });
    const put = ({ solid, glow }, into, shadow = true) => {
      if (solid) {
        const m = new Mesh(solid, solidMat);
        m.castShadow = m.receiveShadow = shadow;
        into.add(m);
      }
      if (glow) into.add(new Mesh(glow, glowMat));
    };
    put(islandGeometry(theme), root);

    const hits = [];
    const hitMat = new MeshBasicMaterial({ visible: false });
    const buildings = PLACES.map((id, i) => {
      const g = new Group();
      const { x, z, angle } = placeOf(id);
      g.position.set(x, 0, z);
      g.rotation.y = angle;
      put(buildingFor(id, theme), g);
      const top = i === 0 ? 4.1 : 2.1;
      const hit = new Mesh(new BoxGeometry(i === 0 ? 1.5 : 1.9, top, i === 0 ? 1.5 : 1.6), hitMat);
      hit.position.y = top / 2;
      hit.userData.id = id;
      g.add(hit);
      hits.push(hit);
      root.add(g);
      const box = g.children.reduce((h, m) => {
        if (m === hit) return h;
        m.geometry.computeBoundingBox();
        return Math.max(h, m.geometry.boundingBox.max.y);
      }, 0);
      return { id, g, angle, top: box, lift: 0 };
    });

    const accent = light ? "#7a581c" : "#d0ae6e";
    const marker = new Mesh(new RingGeometry(1.14, 1.24, 56), new MeshBasicMaterial({ color: accent, transparent: true, side: DoubleSide }));
    marker.rotation.x = -Math.PI / 2;
    root.add(marker);

    // radio waves leaving the VoLingo tower
    const waves = still
      ? []
      : [0, 1, 2].map((i) => {
          const m = new Mesh(new TorusGeometry(1, 0.012, 6, 56), new MeshBasicMaterial({ color: accent, transparent: true, depthWrite: false }));
          m.rotation.x = Math.PI / 2;
          m.position.y = 3.95;
          m.userData.phase = i / 3;
          root.add(m);
          return m;
        });
    const cars = ["#d0ae6e", "#c9654b", "#e8e1d4"].map((c, i) => {
      const g = new Group();
      put(carGeometry(c), g, false);
      g.userData = { a: i * 2.2, v: 0.16 + i * 0.03 };
      root.add(g);
      return g;
    });

    let w = 0;
    let h = 0;
    const size = () => {
      w = el.clientWidth;
      h = el.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // keep the whole island in view whatever the shape of the stage
      const half = Math.tan((camera.fov / 2) * (Math.PI / 180));
      const dist = Math.max(5.5 / (half * camera.aspect), 4.15 / half) + 1.5;
      camera.position.set(0, 0.55 + Math.sin(TILT) * dist, Math.cos(TILT) * dist);
      camera.lookAt(0, 0.55, 0);
      camera.updateProjectionMatrix();
    };

    const turn = { now: -0.35, to: -0.35, auto: !still };
    const drag = { id: null, x: 0, y: 0, moved: false };
    let hover = null;
    const ray = new Raycaster();
    const v2 = new Vector2();
    const v = new Vector3();
    const pickAt = (e) => {
      const r = canvas.current.getBoundingClientRect();
      ray.setFromCamera(v2.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
      return ray.intersectObjects(hits)[0]?.object.userData.id ?? null;
    };
    const down = (e) => {
      Object.assign(drag, { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false });
    };
    const move = (e) => {
      if (drag.id === e.pointerId) {
        const dx = e.clientX - drag.x;
        if (!drag.moved && Math.hypot(dx, e.clientY - drag.y) < 7) return;
        drag.moved = true;
        turn.auto = false;
        turn.to += dx * (small ? 0.009 : 0.006);
        drag.x = e.clientX;
      } else if (e.pointerType === "mouse" && e.target === canvas.current) {
        hover = pickAt(e);
        canvas.current.style.cursor = hover ? "pointer" : "";
      }
    };
    const up = (e) => {
      if (drag.id !== e.pointerId) return;
      drag.id = null;
      if (e.type !== "pointerup" || drag.moved) return;
      const id = pickAt(e);
      if (id) live.current.onSelect(id);
    };
    const leave = () => (hover = null);
    const cv = canvas.current;
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointerleave", leave);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);

    let raf = 0;
    let last = 0;
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = still ? 0 : now / 1000;
      const ease = still ? 1 : 1 - Math.exp(-dt * 5);
      if (turn.auto && drag.id === null && !hover) turn.to += dt * 0.09;
      turn.now += (turn.to - turn.now) * ease;
      root.rotation.y = turn.now;
      root.position.y = Math.sin(t * 0.8) * 0.07;

      const sel = live.current.selected;
      for (const b of buildings) {
        b.lift += ((b.id === sel || b.id === hover ? 1 : 0) - b.lift) * ease;
        b.g.scale.setScalar(1 + b.lift * 0.1);
        if (b.id === sel) marker.position.set(b.g.position.x, 0.04, b.g.position.z);
      }
      marker.material.opacity = 0.75 + 0.25 * Math.sin(t * 3);
      for (const m of waves) {
        const f = (t * 0.35 + m.userData.phase) % 1;
        m.scale.setScalar(0.15 + f * 1.5);
        m.material.opacity = (1 - f) * 0.8;
      }
      for (const c of cars) {
        const a = c.userData.a + t * c.userData.v;
        c.position.set(Math.sin(a) * 1.96, 0.02, Math.cos(a) * 1.96);
        c.rotation.y = a;
      }
      renderer.render(scene, camera);

      for (const b of buildings) {
        const lab = labels.current[b.id];
        if (!lab) continue;
        v.set(b.g.position.x, b.top * b.g.scale.y + 0.12, b.g.position.z);
        root.localToWorld(v);
        const depth = v.z;
        v.project(camera);
        const half = lab.offsetWidth / 2 + 4;
        const x = Math.min(w - half, Math.max(half, ((v.x + 1) / 2) * w));
        lab.style.transform = `translate(${x}px, ${((1 - v.y) / 2) * h}px) translate(-50%, -100%)`;
        const on = b.id === sel || b.id === hover;
        // names at the back would sit on top of the buildings in front of them
        const back = !on && depth < (small ? 0.4 : -1.2);
        lab.style.opacity = back ? (small ? 0 : 0.55) : 1;
        lab.style.zIndex = on ? 20 : Math.round(depth + 8);
      }
    };
    const ro = new ResizeObserver(size);
    ro.observe(el);
    size();
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(loop);
    });
    io.observe(el);

    api.current = {
      face(id) {
        turn.auto = false;
        const b = buildings.find((x) => x.id === id);
        if (b && id !== PLACES[0]) turn.to = nearest(turn.now, -b.angle);
      },
    };
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      sun.shadow.dispose();
      renderer.dispose();
      api.current = null;
    };
  }, [theme, still]);

  // bring a newly picked building to the front; leave the first one alone
  const first = useRef(selected);
  useEffect(() => {
    if (first.current === selected) return;
    first.current = null;
    api.current?.face(selected);
  }, [selected]);

  return (
    <div ref={wrap} dir="ltr" className="absolute inset-0 touch-pan-y select-none overflow-hidden">
      <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing" />
      {PLACES.map((id) => (
        <button
          key={id}
          ref={(n) => {
            labels.current[id] = n;
          }}
          type="button"
          aria-pressed={id === selected}
          onClick={() => onSelect(id)}
          className={`absolute left-0 top-0 whitespace-nowrap rounded-full px-2.5 py-1 font-display text-[11px] font-semibold transition-[opacity,background-color,color] duration-300 md:px-3 md:text-[13px] ${
            id === selected ? "bg-accent text-night" : "bg-night/80 text-ink hover:bg-night"
          }`}
        >
          {names[id]}
        </button>
      ))}
    </div>
  );
}
