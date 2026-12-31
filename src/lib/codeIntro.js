import { INTRO_CODE } from "../data/introCode.js";
import { M_STEMS, STROKE, Y_ARMS } from "./monogram.js";

/*
 * The loading screen's drawing. A wall of code types itself, its characters lift
 * off, whirl round and scramble into one another, and land as the logo; the
 * letters then melt into solid strokes. On the way out the screen breaks up
 * into the same grid of characters.
 *
 * It knows nothing about React or real time: call step(seconds, loaded) for each frame.
 */
// about 3 seconds from the first letter to the film that follows
const TYPE = 0.8; // seconds for the code to type itself
const LIFT = 0.5; // when the first characters leave it
const SPREAD = 0.75; // from the first departure to the last, if everything has loaded
const FLIGHT = 0.95; // one character's way to the logo
const READ = 0.12; // the logo stands in letters
const MELT = 0.4; // the letters become solid strokes
const HOLD = 0.2; // the finished logo shines
const BREAK = 0.6; // the screen comes apart

const VIEW = { x: 6, y: 8, w: 52, h: 49 }; // the viewBox of <Logo>
const NOISE = "01{}[]()<>=+*/&|!?#$%;:_abcdefxyzλΣ";
const KEYWORDS = /^(def|return|if|not|for|in|from|import|while|try|except|raise|and|or|is|None|True|False|any|all|lambda|with|continue)$/;
const TAU = Math.PI * 2;

const clamp = (v) => Math.min(1, Math.max(0, v));
const mix = (a, b, t) => a + (b - a) * t;
const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2);
const out = (t) => 1 - (1 - t) ** 3;

// the same scatter on every visit
function random(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Where the logo stands on a screen of this size, in CSS pixels. */
export function logoBox(w, h) {
  const width = Math.round(Math.min(340, Math.max(190, Math.min(w, h) * 0.42)));
  const height = (width * VIEW.h) / VIEW.w;
  return { x: (w - width) / 2, y: h * 0.45 - height / 2, width, height };
}

/** One entry per character of a line: { ch, tone }, tone 0 plain, 1 keyword, 2 comment or text. */
export function colour(line) {
  const cells = [];
  for (const m of line.matchAll(/#.*$|"[^"]*"|\w+|\s+|[^\w\s]/g)) {
    const s = m[0];
    const tone = s[0] === "#" || s[0] === '"' ? 2 : KEYWORDS.test(s) ? 1 : 0;
    for (const ch of s) cells.push({ ch, tone });
  }
  return cells;
}

function sheet(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

/** `ink`, `accent`, `soft` and `night` are "r g b" strings, as in index.css. */
export function createCodeIntro(canvas, { w, h, dpr, ink, accent, soft, night }) {
  const rand = random(7);
  const ctx = canvas.getContext("2d");
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const rgb = (c, a = 1) => `rgb(${c} / ${a})`;
  const small = w < 640;
  const size = small ? 11 : 14;
  const family = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  const box = logoBox(w, h);
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const unit = box.width / VIEW.w;

  /* the wall of code */
  const wall = sheet(w * dpr, h * dpr);
  const wctx = wall.getContext("2d");
  wctx.scale(dpr, dpr);
  wctx.font = `${size}px ${family}`;
  wctx.textBaseline = "middle";
  wctx.textAlign = "center";
  const cw = wctx.measureText("0").width;
  const rh = Math.round(size * 1.55);
  const lines = INTRO_CODE.split("\n").map(colour);
  const rows = Math.ceil(h / rh);
  const cols = Math.ceil(w / cw);
  const panes = Math.max(1, Math.round(w / 560));
  const paneCols = Math.floor(cols / panes);
  const cells = [];
  const carets = [];
  for (let p = 0; p < panes; p++)
    for (let r = 0; r < rows; r++) {
      const line = lines[(r + p * 37) % lines.length];
      const left = p * paneCols + 1;
      const y = (r + 0.5) * rh;
      const start = rand() * TYPE * 0.35;
      const n = Math.min(line.length, paneCols - 3);
      const pace = (TYPE - start) / Math.max(24, n);
      carets.push({ left, y, start, pace, n });
      for (let i = 0; i < n; i++)
        if (line[i].ch.trim()) cells.push({ ...line[i], x: (left + i + 0.5) * cw, y, t: start + i * pace });
    }
  cells.sort((a, b) => a.t - b.t);
  const wallInk = [rgb(ink, 0.34), rgb(accent, 0.7), rgb(ink, 0.18)];
  let typed = 0;

  /* every character that can fly, drawn once in both colours */
  const glyphs = [...new Set([...cells.map((c) => c.ch), ...NOISE])];
  const index = new Map(glyphs.map((g, i) => [g, i]));
  const noise = [...NOISE].map((g) => index.get(g));
  const cell = Math.ceil(size * 2 * dpr);
  const atlas = sheet(cell * glyphs.length, cell * 2);
  const actx = atlas.getContext("2d");
  actx.font = `500 ${size * 1.6 * dpr}px ${family}`;
  actx.textBaseline = "middle";
  actx.textAlign = "center";
  [ink, accent].forEach((c, row) => {
    actx.fillStyle = rgb(c);
    glyphs.forEach((g, i) => actx.fillText(g, (i + 0.5) * cell, (row + 0.5) * cell));
  });
  // font: the size to draw it at, in CSS pixels
  const glyph = (c, i, row, x, y, font) => {
    const s = (font / (size * 1.6)) * (cell / dpr);
    c.drawImage(atlas, i * cell, row * cell, cell, cell, x - s / 2, y - s / 2, s, s);
  };

  /* the finished logo, and the same with a glow round it */
  const pad = 40;
  const lw = box.width + pad * 2;
  const lh = box.height + pad * 2;
  const solid = sheet(lw * dpr, lh * dpr);
  const sctx = solid.getContext("2d");
  sctx.setTransform(dpr * unit, 0, 0, dpr * unit, (pad - VIEW.x * unit) * dpr, (pad - VIEW.y * unit) * dpr);
  sctx.lineWidth = STROKE;
  sctx.lineCap = sctx.lineJoin = "round";
  const stems = M_STEMS.map((d) => new Path2D(d));
  const arms = Y_ARMS.map((d) => new Path2D(d));
  sctx.strokeStyle = rgb(ink);
  stems.forEach((p) => sctx.stroke(p));
  sctx.strokeStyle = rgb(accent);
  arms.forEach((p) => sctx.stroke(p));
  const glow = sheet(lw * dpr, lh * dpr);
  const gctx = glow.getContext("2d");
  gctx.shadowColor = rgb(accent, 0.8);
  gctx.shadowBlur = 34 * dpr;
  gctx.drawImage(solid, 0, 0);
  const melt = sheet(lw * dpr, lh * dpr);
  const mctx = melt.getContext("2d");

  /* the places in the logo that a character lands on */
  const probe = sheet(1, 1).getContext("2d");
  probe.lineWidth = STROKE - 1.2;
  probe.lineCap = probe.lineJoin = "round";
  const font = small ? 7.5 : 10;
  const sx = font * 0.68;
  const sy = font * 0.95;
  const flyers = [];
  for (let y = box.y + sy / 2; y < box.y + box.height; y += sy)
    for (let x = box.x + sx / 2; x < box.x + box.width; x += sx) {
      const ux = VIEW.x + (x - box.x) / unit;
      const uy = VIEW.y + (y - box.y) / unit;
      const gold = arms.some((p) => probe.isPointInStroke(p, ux, uy));
      if (gold || stems.some((p) => probe.isPointInStroke(p, ux, uy))) flyers.push({ x, y, row: gold ? 1 : 0 });
    }
  const pool = cells.map((_, i) => i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  flyers.forEach((f, i) => {
    f.from = cells[pool[i % pool.length]];
    f.ch = index.get(f.from.ch);
    // the logo fills from its feet up
    f.turn = 0.62 * clamp((box.y + box.height - f.y) / box.height) + 0.38 * rand();
    f.r0 = Math.hypot(f.from.x - cx, f.from.y - cy);
    f.a0 = Math.atan2(f.from.y - cy, f.from.x - cx);
    f.r1 = Math.hypot(f.x - cx, f.y - cy);
    const a1 = Math.atan2(f.y - cy, f.x - cx);
    f.da = ((((a1 - f.a0) % TAU) + TAU) % TAU) + (rand() < 0.25 ? TAU : 0); // all turn the same way
    f.near = 0.3 + rand() ** 3 * 3; // how close it passes to the eye
    f.seed = Math.floor(rand() * 997);
    f.far = f.r1 / (box.width * 0.62);
    f.left = -1;
  });
  flyers.sort((a, b) => a.near - b.near);

  const spot = (f, u) => {
    const e = inOut(u);
    const r = mix(f.r0, f.r1, e);
    const a = f.a0 + f.da * out(u) * (0.35 + 0.65 * u) ** 0.5;
    // the last stretch heads straight for its place
    const k = clamp((u - 0.7) / 0.3);
    return [mix(cx + Math.cos(a) * r, f.x, k * k), mix(cy + Math.sin(a) * r, f.y, k * k)];
  };

  const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.42);
  halo.addColorStop(0, rgb(accent, 0.2));
  halo.addColorStop(0.4, rgb(accent, 0.07));
  halo.addColorStop(1, rgb(accent, 0));
  const shade = ctx.createRadialGradient(cx, cy, box.width * 0.3, cx, cy, Math.max(w, h) * 0.6);
  shade.addColorStop(0, rgb(night, 1));
  shade.addColorStop(0.45, rgb(night, 0.8));
  shade.addColorStop(1, rgb(night, 0.35));

  let time = 0;
  let gone = 0; // share of the characters that have left the wall
  let landed = -1; // when the last one landed
  let phase = "build";

  function draw(letters = true) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = rgb(night);
    ctx.fillRect(0, 0, w, h);

    for (; typed < cells.length && cells[typed].t <= time; typed++) {
      const c = cells[typed];
      if (c.left) continue;
      wctx.fillStyle = wallInk[c.tone];
      wctx.fillText(c.ch, c.x, c.y);
    }
    ctx.drawImage(wall, 0, 0, w, h);
    ctx.fillStyle = rgb(accent, 0.9);
    for (const c of carets) {
      const n = (time - c.start) / c.pace;
      if (c.n && n > 0 && n < c.n) ctx.fillRect((c.left + Math.floor(n) + 1) * cw, c.y - size * 0.55, cw * 0.8, size * 1.1);
    }
    ctx.globalAlpha = clamp((time - LIFT * 0.6) / 1);
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);

    const m = landed < 0 ? 0 : time - landed - READ;
    const lit = clamp((m - MELT * 0.6) / 0.25);
    ctx.globalAlpha = clamp(gone * 0.8 + lit * 0.6);
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
    if (!letters) return;

    /* letters */
    const beat = Math.floor(time / 0.055);
    if (m < MELT)
      for (const f of flyers) {
        if (f.left < 0) continue;
        const u = clamp((time - f.left) / FLIGHT);
        if (u < 1) {
          const bump = Math.sin(Math.PI * u);
          const s = mix(size, font * 1.25, inOut(u)) * (1 + bump * f.near);
          const ch = u < 0.1 ? f.ch : noise[(beat * 7 + f.seed) % noise.length];
          for (let g = 2; g > 0; g--) {
            const v = u - g * 0.02;
            if (v <= 0) continue;
            const [gx, gy] = spot(f, v);
            ctx.globalAlpha = 0.26 / g;
            glyph(ctx, ch, f.row, gx, gy, s);
          }
          const [x, y] = spot(f, u);
          ctx.globalAlpha = mix(0.45, 1, u);
          glyph(ctx, ch, f.row, x, y, s);
        } else {
          const settle = time - f.left - FLIGHT;
          const ch = settle < 0.16 || (beat + f.seed) % 23 === 0 ? noise[(beat * 5 + f.seed) % noise.length] : f.ch;
          ctx.globalAlpha = 1;
          glyph(ctx, ch, f.row, f.x, f.y, font * (1.25 + 0.5 * (1 - clamp(settle / 0.2))));
        }
      }

    /* the letters swell into one another, from the middle outwards */
    if (m > 0) {
      mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mctx.globalCompositeOperation = "source-over";
      mctx.clearRect(0, 0, lw, lh);
      if (m < MELT) {
        mctx.fillStyle = "#000";
        mctx.beginPath();
        for (const f of flyers) {
          const q = clamp((m - f.far * MELT * 0.5) / (MELT * 0.5));
          if (!q) continue;
          const x = f.x - box.x + pad;
          const y = f.y - box.y + pad;
          mctx.moveTo(x, y);
          mctx.arc(x, y, font * 1.15 * out(q), 0, TAU);
        }
        mctx.fill();
        mctx.globalCompositeOperation = "source-in";
      }
      mctx.drawImage(solid, 0, 0, lw, lh);
      mctx.globalCompositeOperation = "source-atop";
      const at = mix(-0.3, 1.3, clamp((m - MELT * 0.55) / (MELT * 0.45 + HOLD))) * lw;
      const shine = mctx.createLinearGradient(at - 46, 0, at + 46, 30);
      shine.addColorStop(0, rgb(soft, 0));
      shine.addColorStop(0.5, "rgb(255 255 255 / 0.95)");
      shine.addColorStop(1, rgb(soft, 0));
      mctx.fillStyle = shine;
      mctx.fillRect(0, 0, lw, lh);
      ctx.globalAlpha = lit * (1 - 0.4 * clamp((m - MELT) / HOLD));
      ctx.drawImage(glow, box.x - pad, box.y - pad, lw, lh);
      ctx.globalAlpha = 1;
      ctx.drawImage(melt, box.x - pad, box.y - pad, lw, lh);
    }
    ctx.globalAlpha = 1;
  }

  /* the way out: tiles of the screen flash a character and vanish, from the logo outwards */
  const tiles = [];
  let left = 0;
  function breakUp() {
    // the logo itself is an element of the page from here on
    draw(false);
    phase = "break";
    time = 0;
    const s = small ? 22 : 30;
    const reach = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
    for (let y = 0; y < h; y += s)
      for (let x = 0; x < w; x += s) {
        const d = Math.hypot(x + s / 2 - cx, y + s / 2 - cy) / reach;
        tiles.push({ x, y, s, at: BREAK * (0.12 + 0.66 * d + 0.22 * rand()), ch: noise[Math.floor(rand() * noise.length)], row: rand() < 0.6 ? 1 : 0, on: false });
      }
    tiles.sort((a, b) => a.at - b.at);
  }
  function crumble() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (let i = left; i < tiles.length && tiles[i].at - 0.12 <= time; i++) {
      const k = tiles[i];
      if (k.on) continue;
      k.on = true;
      glyph(ctx, k.ch, k.row, k.x + k.s / 2, k.y + k.s / 2, k.s * 0.62);
    }
    // whole device pixels, so no hairlines are left between tiles
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (; left < tiles.length && tiles[left].at <= time; left++) {
      const k = tiles[left];
      const x = Math.floor(k.x * dpr);
      const y = Math.floor(k.y * dpr);
      ctx.clearRect(x, y, Math.ceil((k.x + k.s) * dpr) - x, Math.ceil((k.y + k.s) * dpr) - y);
    }
    if (left >= tiles.length) phase = "gone";
  }

  return {
    box,
    /** Moves on by `dt` seconds with `loaded` (0 to 1) of the page here; returns
        "build", "ready" once the logo is finished, "break", then "gone". */
    step(dt, loaded) {
      time += dt;
      if (phase === "break") crumble();
      else if (phase !== "gone") {
        if (time > LIFT) gone = Math.min(loaded, gone + dt / SPREAD);
        let flying = false;
        for (const f of flyers) {
          if (f.left < 0 && gone >= f.turn) {
            f.left = time;
            const c = f.from;
            if (!c.left) wctx.clearRect(c.x - cw / 2, c.y - rh / 2, cw, rh);
            c.left = true;
          }
          if (f.left < 0 || time - f.left < FLIGHT) flying = true;
        }
        if (!flying && landed < 0) landed = time;
        draw();
        if (landed >= 0 && time - landed >= READ + MELT + HOLD) phase = "ready";
      }
      return phase;
    },
    /** How much of the logo is under way, 0 to 1. */
    share: () => gone,
    breakUp,
  };
}
