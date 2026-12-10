/* Point formations for the particle field, built once from a seeded PRNG. */

const TAU = Math.PI * 2;

export function rand(seed) {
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

export const BUILDERS = {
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


// a spiral galaxy: a bright core, two arms, and a thin halo
BUILDERS.galaxy = function (n, r) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const k = r();
    if (k < 0.16) {
      // core
      const rr = Math.pow(r(), 2.2) * 0.38;
      const a = r() * TAU;
      const z = gauss(r) * 0.12 * (1 - rr);
      out[i * 3] = Math.cos(a) * rr;
      out[i * 3 + 1] = z;
      out[i * 3 + 2] = Math.sin(a) * rr;
    } else if (k < 0.93) {
      const arm = r() < 0.5 ? 0 : Math.PI;
      const d = 0.12 + Math.pow(r(), 0.8) * 1.45;
      const a = arm + d * 3.1 + gauss(r) * (0.34 / (0.6 + d));
      const spread = 0.05 + d * 0.07;
      out[i * 3] = Math.cos(a) * d + gauss(r) * spread;
      out[i * 3 + 1] = gauss(r) * 0.05 * (1.6 - d * 0.6);
      out[i * 3 + 2] = Math.sin(a) * d + gauss(r) * spread;
    } else {
      const d = 0.3 + r() * 1.9;
      const a = r() * TAU;
      out[i * 3] = Math.cos(a) * d;
      out[i * 3 + 1] = gauss(r) * 0.25;
      out[i * 3 + 2] = Math.sin(a) * d;
    }
  }
  return out;
};

// scattered far outside the view: where the intro starts from
BUILDERS.burst = function (n, r) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const z = r() * 2 - 1;
    const t = r() * TAU;
    const d = 3 + r() * 5;
    const s = Math.sqrt(1 - z * z);
    out[i * 3] = s * Math.cos(t) * d;
    out[i * 3 + 1] = z * d;
    out[i * 3 + 2] = s * Math.sin(t) * d;
  }
  return out;
};

/*
 * A 3D neural network: five layers of nodes, each layer a small grid standing
 * across the x axis, joined to the next layer by sparse connections. The same
 * graph feeds the dust (nodes + edges), the connection lines and the signals.
 */
let graph = null;
export function brainGraph() {
  if (graph) return graph;
  const r = rand(2024);
  // [depth, height] of every layer: input, three hidden layers, output
  const shape = [
    [2, 3],
    [3, 5],
    [3, 5],
    [2, 4],
    [1, 2],
  ];
  const gap = 0.36;
  const nodes = [];
  shape.forEach(([cols, rows], li) => {
    const x = -1.55 + (li * 3.1) / (shape.length - 1);
    for (let c = 0; c < cols; c++)
      for (let k = 0; k < rows; k++) {
        const y = (k - (rows - 1) / 2) * gap * (li === shape.length - 1 ? 1.2 : 1);
        const z = (c - (cols - 1) / 2) * gap * 0.9;
        nodes.push({ p: [x + (r() - 0.5) * 0.06, y + (r() - 0.5) * 0.05, z + (r() - 0.5) * 0.05], layer: li });
      }
  });
  const edges = [];
  nodes.forEach((a, i) => {
    nodes.forEach((b, j) => {
      if (b.layer !== a.layer + 1) return;
      const last = b.layer === shape.length - 1;
      if (last || r() < 0.42) edges.push([i, j, r()]);
    });
  });
  graph = { nodes, edges, layers: shape.length };
  return graph;
}

BUILDERS.brain = function (n, r) {
  const { nodes, edges } = brainGraph();
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const k = r();
    if (k < 0.62) {
      // a tight glowing core at every node, with a soft halo
      const nd = nodes[Math.floor(r() * nodes.length)].p;
      const s = r() < 0.8 ? 0.017 : 0.05;
      out[i * 3] = nd[0] + gauss(r) * s;
      out[i * 3 + 1] = nd[1] + gauss(r) * s;
      out[i * 3 + 2] = nd[2] + gauss(r) * s;
    } else if (k < 0.8) {
      const [ia, ib] = edges[Math.floor(r() * edges.length)];
      const a = nodes[ia].p;
      const b = nodes[ib].p;
      const t = r();
      out[i * 3] = a[0] + (b[0] - a[0]) * t + gauss(r) * 0.008;
      out[i * 3 + 1] = a[1] + (b[1] - a[1]) * t + gauss(r) * 0.008;
      out[i * 3 + 2] = a[2] + (b[2] - a[2]) * t + gauss(r) * 0.008;
    } else {
      // faint data dust drifting around the model
      out[i * 3] = (r() * 2 - 1) * 2.4;
      out[i * 3 + 1] = gauss(r) * 0.9;
      out[i * 3 + 2] = gauss(r) * 0.9;
    }
  }
  return out;
};
