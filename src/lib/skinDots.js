/*
 * The sweep of skin-coloured dots that carries the opening from one scene to
 * the next. Dots grow over a shape (the portrait, the shoulder, the hand) until
 * they cover it, the picture underneath changes, and the dots shrink away.
 *
 * The shape is read from the pictures themselves: each is drawn tiny, one pixel
 * per dot, and its transparency says where dots go. The canvas only runs
 * during a sweep.
 */
const LIGHT = "#cfa088";
const DARK = "#a86f55";
const GROW = 0.26; // seconds for one dot to reach full size
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

const TINY = 160; // px wide: enough to read one pixel per dot
const tinies = new WeakMap();

/** A tiny copy of a picture, made once. Reading the full one mid-scroll is slow on
    a phone, so the page makes these ahead, while nothing is happening. */
export function tiny(img) {
  const known = tinies.get(img);
  if (known?.src === img.currentSrc) return known.copy;
  const height = Math.max(1, Math.round((TINY * img.naturalHeight) / img.naturalWidth));
  const copy = Object.assign(document.createElement("canvas"), { width: TINY, height });
  copy.getContext("2d", { willReadFrequently: true }).drawImage(img, 0, 0, TINY, height);
  tinies.set(img, { src: img.currentSrc, copy });
  return copy;
}

/* The dots a set of pictures covers, each with its place in the sweep (0 to 1). */
function shape(stage, pictures, cell, order, leave) {
  const box = stage.getBoundingClientRect();
  const cols = Math.ceil(box.width / cell);
  const rows = Math.ceil(box.height / cell);
  const small = Object.assign(document.createElement("canvas"), { width: cols, height: rows });
  const ctx = small.getContext("2d", { willReadFrequently: true });
  const dots = [];
  pictures.forEach(({ imgs, covers }) => {
    ctx.clearRect(0, 0, cols, rows);
    imgs.forEach((img) => {
      if (!img?.complete || !img.naturalWidth) return;
      const r = img.getBoundingClientRect();
      ctx.drawImage(tiny(img), (r.left - box.left) / cell, (r.top - box.top) / cell, r.width / cell, r.height / cell);
    });
    const px = ctx.getImageData(0, 0, cols, rows).data;
    for (let i = 0; i < cols * rows; i++)
      if (px[i * 4 + 3] > 80) {
        const x = i % cols;
        const y = Math.floor(i / cols);
        dots.push({ x, y, covers, at: order(x / cols, y / rows), out: leave?.(x / cols, y / rows) });
      }
  });
  return dots;
}

const SWEEPS = {
  // the person: up from the shoulders and out from the middle of the face, then
  // clearing from the middle, so the outline goes last
  enter: {
    order: (x, y) => Math.min((1 - y) * 1.25, 0.2 + Math.hypot((x - 0.5) * 2.2, y - 0.36) * 1.5, 0.85),
    leave: (x, y) => clamp(Math.hypot((x - 0.5) * 2.2, (y - 0.4) * 0.9) * 1.15),
    spread: 0.5,
  },
  // up from the lower right over the portrait
  portrait: { order: (x, y) => clamp((1 - y) * 0.8 + (1 - x) * 0.25), spread: 0.55 },
  // across from the shoulder to the hand
  story: { order: (x, y) => clamp(x * 0.8 + y * 0.2), spread: 0.8 },
};

/*
 * Runs a sweep and calls `swap` at the moment everything marked `covers` is
 * hidden. Dots over the other pictures just pass by. Returns a function that
 * stops it.
 */
export function sweep(canvas, stage, kind, pictures, swap) {
  const { order, leave, spread } = SWEEPS[kind];
  const cell = Math.max(6, Math.min(11, stage.clientWidth / 170));
  const dots = shape(stage, pictures, cell, order, leave);
  const covering = dots.filter((d) => d.covers);
  const ctx = canvas.getContext("2d");
  if (!covering.length || !ctx) {
    swap();
    return () => {};
  }
  const ratio = Math.min(window.devicePixelRatio || 1, stage.clientWidth < 768 ? 1 : 1.5);
  canvas.width = stage.clientWidth * ratio;
  canvas.height = stage.clientHeight * ratio;
  const covered = Math.max(...covering.map((d) => d.at)) * spread + GROW;
  const first = Math.min(...covering.map((d) => d.at)) * spread;
  let raf = 0;
  let start = 0;
  let swapped = false;
  const stop = () => {
    cancelAnimationFrame(raf);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  const frame = (now) => {
    start ||= now;
    const t = (now - start) / 1000;
    if (!swapped && t >= covered) {
      swapped = true;
      swap();
    }
    ctx.setTransform(ratio * cell, 0, 0, ratio * cell, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const pale = new Path2D();
    const deep = new Path2D();
    let left = false;
    for (const d of dots) {
      const on = d.at * spread;
      const off = d.covers ? covered + 0.06 + (d.out === undefined ? on - first : d.out * spread) * 0.8 : on + GROW + 0.1;
      const s = clamp((t - on) / GROW) * (1 - clamp((t - off) / GROW));
      if (t < off + GROW) left = true;
      if (s < 0.06) continue;
      const path = s > 0.55 ? pale : deep;
      if (s > 0.94) path.rect(d.x, d.y, 1.03, 1.03);
      else {
        path.moveTo(d.x + 0.5 + s * 0.68, d.y + 0.5);
        path.arc(d.x + 0.5, d.y + 0.5, s * 0.68, 0, 6.2832);
      }
    }
    ctx.fillStyle = DARK;
    ctx.fill(deep);
    ctx.fillStyle = LIGHT;
    ctx.fill(pale);
    if (left) raf = requestAnimationFrame(frame);
    else stop();
  };
  raf = requestAnimationFrame(frame);
  return stop;
}
