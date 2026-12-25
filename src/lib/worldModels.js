import { BoxGeometry, BufferAttribute, Color, ConeGeometry, CylinderGeometry, ExtrudeGeometry, IcosahedronGeometry, Matrix4, Shape, SphereGeometry, TorusGeometry } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { rand } from "./formations";
import { PLACES } from "./worldPlaces";

/*
 * Low-poly models for the island, built in code so there is nothing to
 * download. Each model collects coloured pieces and merges them into at most
 * two geometries: `solid` (lit) and `glow` (windows, signs and lights).
 */

const TAU = Math.PI * 2;

export const THEMES = {
  dark: { grass: "#4a4438", edge: "#d0ae6e", rock: "#595141", rockLow: "#383228", road: "#1f1c18", dash: "#a79169", trunk: "#4a402e", leaves: ["#77805f", "#626e55", "#94825b"], window: "#ffe2a0", wall: "#e8e1d4", dim: "#8e8574" },
  light: { grass: "#dcd2c0", edge: "#7a581c", rock: "#b7ab96", rockLow: "#988d78", road: "#f8f4ee", dash: "#c4b59a", trunk: "#897756", leaves: ["#7f8f6a", "#99a580", "#6f8068"], window: "#d6ad62", wall: "#ffffff", dim: "#ccc3b3" },
};

const RADIUS = 3.35;

export function placeOf(id) {
  const i = PLACES.indexOf(id);
  if (i === 0) return { x: 0, z: 0, angle: 0 };
  const angle = ((i - 1) / (PLACES.length - 1)) * TAU;
  return { x: Math.sin(angle) * RADIUS, z: Math.cos(angle) * RADIUS, angle };
}

function kit() {
  const parts = { solid: [], glow: [] };
  const add = (geo, color, [x, y, z], { glow = false, rx = 0, ry = 0, rz = 0 } = {}) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.deleteAttribute("uv");
    const m = new Matrix4().makeRotationY(ry).multiply(new Matrix4().makeRotationX(rx)).multiply(new Matrix4().makeRotationZ(rz));
    g.applyMatrix4(m.setPosition(x, y, z));
    const c = new Color(color);
    const n = g.attributes.position.count;
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(col, i * 3);
    g.setAttribute("color", new BufferAttribute(col, 3));
    parts[glow ? "glow" : "solid"].push(g);
  };
  return {
    // y is always the bottom of the piece
    box: (w, h, d, x, y, z, c, o) => add(new BoxGeometry(w, h, d), c, [x, y + h / 2, z], o),
    cyl: (r1, r2, h, x, y, z, c, seg = 24, o) => add(new CylinderGeometry(r1, r2, h, seg), c, [x, y + h / 2, z], o),
    cone: (r, h, x, y, z, c, seg = 7, o) => add(new ConeGeometry(r, h, seg), c, [x, y + h / 2, z], o),
    ball: (r, x, y, z, c, o) => add(new SphereGeometry(r, 20, 14), c, [x, y, z], o),
    dome: (r, x, y, z, c, o) => add(new SphereGeometry(r, 24, 10, 0, TAU, 0, Math.PI / 2), c, [x, y, z], o),
    ring: (r, tube, x, y, z, c, o) => add(new TorusGeometry(r, tube, 8, 40), c, [x, y, z], o),
    rock: (r, x, y, z, c) => add(new IcosahedronGeometry(r, 0), c, [x, y, z]),
    // triangular roof, w wide and d deep
    gable: (w, h, d, x, y, z, c) => {
      const tri = new Shape();
      tri.moveTo(-w / 2, 0);
      tri.lineTo(w / 2, 0);
      tri.lineTo(0, h);
      add(new ExtrudeGeometry(tri, { depth: d, bevelEnabled: false }), c, [x, y, z - d / 2]);
    },
    done: () => ({ solid: parts.solid.length ? mergeGeometries(parts.solid) : null, glow: parts.glow.length ? mergeGeometries(parts.glow) : null }),
  };
}

const lit = { glow: true };

/* Rows of windows on the front (+z) and both sides of a box-shaped building. */
function windows(k, t, w, d, y0, rows, cols, r) {
  for (let i = 0; i < rows; i++) {
    const y = y0 + i * 0.27;
    for (let j = 0; j < cols; j++) {
      const f = (j + 0.5) / cols - 0.5;
      if (r() > 0.18) k.box((w / cols) * 0.5, 0.14, 0.02, f * w * 0.9, y, d / 2, t.window, lit);
      if (r() > 0.18) k.box(0.02, 0.14, (d / cols) * 0.5, w / 2, y, f * d * 0.9, t.window, lit);
      if (r() > 0.18) k.box(0.02, 0.14, (d / cols) * 0.5, -w / 2, y, f * d * 0.9, t.window, lit);
    }
  }
}

/* One recognisable building per project. The front faces +z. */
const BUILDINGS = {
  // radio tower: live voice
  "cyrkil-voice"(k, t, r) {
    k.cyl(0.95, 1.05, 0.18, 0, 0, 0, t.dim, 8);
    k.box(1.1, 0.62, 1.1, 0, 0.18, 0, "#8b7e67");
    windows(k, t, 1.1, 1.1, 0.34, 2, 4, r);
    k.cyl(0.13, 0.42, 2.5, 0, 0.8, 0, t.wall, 6);
    for (const [y, s] of [[1.25, 0.43], [1.85, 0.33], [2.45, 0.25]]) k.cyl(s, s, 0.07, 0, y, 0, "#d0ae6e", 24, lit);
    k.cyl(0.5, 0.3, 0.26, 0, 2.75, 0, "#b4a17d", 24);
    k.cyl(0.51, 0.51, 0.07, 0, 2.86, 0, t.window, 24, lit);
    k.cyl(0.03, 0.05, 0.95, 0, 3.0, 0, t.wall, 6);
    k.ball(0.09, 0, 4.0, 0, "#de9e8c", lit);
  },
  // stacked database drums behind a guarded gate
  "text-to-sql-platform"(k, t) {
    k.box(1.7, 0.12, 1.5, 0, 0, 0, t.dim);
    for (let i = 0; i < 3; i++) {
      k.cyl(0.6, 0.6, 0.48, 0, 0.12 + i * 0.56, -0.1, i === 1 ? "#cbbca1" : "#bfb093", 28);
      k.cyl(0.605, 0.605, 0.08, 0, 0.6 + i * 0.56, -0.1, "#d0ae6e", 28, lit);
      for (let j = 0; j < 3; j++) k.ball(0.04, -0.16 + j * 0.16, 0.36 + i * 0.56, 0.5 - Math.abs(j - 1) * 0.03, t.window, lit);
    }
    for (const x of [-0.6, 0.6]) k.box(0.16, 0.6, 0.16, x, 0.12, 0.62, t.wall);
    k.box(1.36, 0.12, 0.18, 0, 0.72, 0.62, "#bfb093");
    k.box(1.04, 0.05, 0.05, 0, 0.36, 0.62, "#de9e8c", lit);
  },
  // a shop with a striped awning
  nerve(k, t) {
    k.box(1.6, 0.95, 1.1, 0, 0, 0, "#dbb671");
    k.box(1.7, 0.1, 1.2, 0, 0.95, 0, t.wall);
    for (let i = 0; i < 8; i++) k.box(0.2, 0.05, 0.46, -0.7 + i * 0.2, 0.66, 0.72, i % 2 ? "#ffffff" : "#c28676", { rx: 0.45 });
    k.box(0.5, 0.42, 0.03, -0.46, 0.14, 0.55, t.window, lit);
    k.box(0.5, 0.42, 0.03, 0.46, 0.14, 0.55, t.window, lit);
    k.box(0.28, 0.5, 0.04, 0, 0, 0.55, "#4b4842");
    k.box(1.0, 0.34, 0.08, 0, 1.08, 0.42, "#3e3b35");
    for (let i = 0; i < 5; i++) k.box(0.1, 0.16, 0.03, -0.32 + i * 0.16, 1.17, 0.47, "#e9c0b5", lit);
  },
  // newsroom with a big screen of headlines
  misinformation(k, t, r) {
    k.box(1.25, 1.95, 0.95, 0, 0, -0.1, "#b8ab93");
    windows(k, t, 1.26, 0.96, 0.2, 2, 4, r);
    k.box(1.4, 1.05, 0.1, 0, 0.8, 0.42, "#302d27");
    k.box(1.16, 0.14, 0.03, 0, 1.6, 0.48, "#ffffff", lit);
    k.box(0.5, 0.42, 0.03, -0.33, 1.06, 0.48, "#d0ae6e", lit);
    for (let i = 0; i < 4; i++) k.box(i === 1 ? 0.36 : 0.54, 0.06, 0.03, i === 1 ? 0.22 : 0.31, 1.42 - i * 0.12, 0.48, i === 2 ? "#de9e8c" : "#e0d8c8", lit);
    k.box(0.7, 0.16, 0.5, 0, 1.95, -0.1, t.dim);
    k.cyl(0.02, 0.02, 0.5, 0.3, 2.1, -0.1, t.wall, 5);
  },
  // clinic with a glowing plus sign
  "medical-diagnosis"(k, t, r) {
    k.box(1.7, 0.85, 1.0, 0, 0, 0, t.wall);
    windows(k, t, 1.7, 1.0, 0.18, 2, 6, r);
    k.box(0.8, 1.6, 0.9, 0, 0, -0.02, "#f4f0ea");
    k.box(0.36, 0.46, 0.06, 0, 0, 0.5, "#71865e", lit);
    k.box(0.46, 0.15, 0.05, 0, 1.12, 0.45, "#88a66e", lit);
    k.box(0.15, 0.46, 0.05, 0, 0.965, 0.45, "#88a66e", lit);
    k.cyl(0.32, 0.32, 0.05, 0, 1.6, 0, "#71865e", 20);
    k.box(1.74, 0.07, 1.04, 0, 0.85, 0, "#71865e");
  },
  // school with a clock and a graduation cap
  examly(k, t, r) {
    k.box(1.7, 0.8, 0.95, 0, 0, 0, "#81966e");
    windows(k, t, 1.7, 0.95, 0.2, 2, 6, r);
    k.box(0.56, 1.45, 0.6, 0, 0, 0.24, "#97ab85");
    k.cyl(0.19, 0.19, 0.04, 0, 1.13, 0.55, "#ffffff", 24, { glow: true, rx: Math.PI / 2 });
    k.box(0.02, 0.12, 0.02, 0, 1.15, 0.58, "#302d27");
    k.box(0.09, 0.02, 0.02, 0.04, 1.14, 0.58, "#302d27");
    k.box(0.24, 0.42, 0.04, 0, 0, 0.55, "#3d4734");
    k.cyl(0.3, 0.33, 0.2, 0, 1.45, 0.24, "#4f4a42", 20);
    k.box(0.86, 0.06, 0.86, 0, 1.65, 0.24, "#4f4a42", { ry: Math.PI / 4 });
    k.box(0.03, 0.34, 0.03, 0.42, 1.36, 0.4, "#e9c063", lit);
  },
  // bank with columns
  "fraud-detection"(k, t) {
    k.box(1.75, 0.12, 1.25, 0, 0, 0, t.dim);
    k.box(1.6, 0.1, 1.1, 0, 0.12, 0, t.wall);
    k.box(1.3, 0.85, 0.7, 0, 0.22, -0.12, "#cc9687");
    for (let i = 0; i < 5; i++) k.cyl(0.07, 0.08, 0.85, -0.6 + i * 0.3, 0.22, 0.4, t.wall, 12);
    k.box(1.6, 0.13, 1.1, 0, 1.07, 0, t.wall);
    k.gable(1.7, 0.46, 1.16, 0, 1.2, 0, "#d9ada1");
    k.cyl(0.11, 0.11, 0.03, 0, 1.36, 0.585, "#e9c063", 20, { glow: true, rx: Math.PI / 2 });
    k.box(0.28, 0.52, 0.03, 0, 0.22, 0.25, t.window, lit);
  },
  // observatory with a lens: medical image enhancer
  "image-enhancer"(k, t, r) {
    k.box(1.6, 0.6, 1.1, 0, 0, 0, "#bfb093");
    windows(k, t, 1.6, 1.1, 0.2, 1, 6, r);
    k.cyl(0.62, 0.68, 0.22, 0, 0.6, 0, t.wall, 28);
    k.dome(0.6, 0, 0.82, 0, "#d5cab5");
    k.cyl(0.27, 0.3, 0.55, 0, 0.87, 0.42, "#3e3b35", 24, { rx: 1.2 });
    k.cyl(0.22, 0.22, 0.03, 0, 1.24, 0.68, "#d0ae6e", 24, { glow: true, rx: 1.2 });
  },
};

export function buildingFor(id, theme) {
  const k = kit();
  BUILDINGS[id](k, THEMES[theme], rand(PLACES.indexOf(id) + 11));
  return k.done();
}

/** Ground, rocks, roads and trees. */
export function islandGeometry(theme) {
  const t = THEMES[theme];
  const k = kit();
  const r = rand(5);
  k.cyl(5.05, 4.9, 0.3, 0, -0.3, 0, t.grass, 64);
  k.cyl(5.07, 5.07, 0.05, 0, -0.17, 0, t.edge, 64, lit);
  k.cyl(4.85, 4.1, 0.55, 0, -0.85, 0, t.rock, 18);
  k.cyl(4.1, 2.6, 0.7, 0, -1.55, 0, t.rockLow, 13);
  k.cone(2.6, 1.3, 0, -2.85, 0, t.rockLow, 9, { rx: Math.PI });
  for (let i = 0; i < 16; i++) {
    const a = r() * TAU;
    k.rock(0.3 + r() * 0.4, Math.sin(a) * (4.1 - r() * 0.7), -0.85 - r() * 0.5, Math.cos(a) * (4.1 - r() * 0.7), t.rock);
  }
  // ring road, a short street to every building, and lane lights
  k.cyl(2.1, 2.1, 0.02, 0, 0, 0, t.road, 56);
  k.cyl(1.55, 1.55, 0.03, 0, 0, 0, t.grass, 56);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * TAU;
    k.box(0.16, 0.01, 0.035, Math.sin(a) * 1.825, 0.02, Math.cos(a) * 1.825, t.dash, { glow: true, ry: a });
  }
  for (const id of PLACES.slice(1)) {
    const { angle } = placeOf(id);
    k.box(0.42, 0.02, 0.8, Math.sin(angle) * 2.3, 0, Math.cos(angle) * 2.3, t.road, { ry: angle });
    k.cyl(1.12, 1.12, 0.025, Math.sin(angle) * RADIUS, 0, Math.cos(angle) * RADIUS, t.road, 32);
  }
  // trees sit between buildings and along the shore
  for (let i = 0, tries = 0; i < 46 && tries < 900; tries++) {
    const a = r() * TAU;
    const d = 2.3 + r() * 2.5;
    const x = Math.sin(a) * d;
    const z = Math.cos(a) * d;
    if (PLACES.some((id) => Math.hypot(x - placeOf(id).x, z - placeOf(id).z) < 1.22)) continue;
    const s = 0.65 + r() * 0.6;
    const c = t.leaves[Math.floor(r() * 3) % 3];
    k.cyl(0.035 * s, 0.05 * s, 0.2 * s, x, 0, z, t.trunk, 5);
    k.cone(0.2 * s, 0.4 * s, x, 0.15 * s, z, c);
    k.cone(0.15 * s, 0.34 * s, x, 0.36 * s, z, c);
    i++;
  }
  return k.done();
}

export function carGeometry(color) {
  const k = kit();
  k.box(0.34, 0.1, 0.17, 0, 0.04, 0, color);
  k.box(0.18, 0.08, 0.15, -0.02, 0.14, 0, "#f7f4f0");
  k.box(0.02, 0.05, 0.13, 0.175, 0.07, 0, "#f7edc8", lit);
  k.box(0.02, 0.04, 0.13, -0.175, 0.07, 0, "#da937f", lit);
  return k.done();
}
