/*
 * Where the mouse passes over a project card, the screenshot breaks into small
 * squares that close again a moment later. The squares are drawn on a small
 * canvas that CSS scales up without smoothing, so a frame costs almost nothing.
 * Nothing runs once the last square has gone.
 */
const COLS = 46;
const CELL = 4; // canvas pixels per square, one of them the gap to the next
const GLASS = "#242426"; // the card's colour under the mouse (hero.css)
const LIFE = 1100; // ms a square stays at most
const REACH = 4.6; // squares around the pointer

const trails = new WeakMap();

function open(card) {
  const img = card.querySelector("img");
  const canvas = card.querySelector("canvas");
  if (!img?.complete || !img.naturalWidth || !canvas) return null;
  const rows = Math.round((COLS * img.clientHeight) / img.clientWidth);
  const small = document.createElement("canvas");
  small.width = COLS;
  small.height = rows;
  canvas.width = COLS * CELL;
  canvas.height = rows * CELL;
  // the same crop as object-fit: cover, object-position: top
  const cut = Math.min(img.naturalWidth, (img.naturalHeight * COLS) / rows);
  const s = small.getContext("2d");
  s.imageSmoothingQuality = "high";
  s.drawImage(img, (img.naturalWidth - cut) / 2, 0, cut, (cut * rows) / COLS, 0, 0, COLS, rows);
  // the pointer is measured on the card, the screenshot on the enlarged layout inside it
  const top = (canvas.parentElement.offsetTop * card.clientWidth) / canvas.clientWidth;
  // thin text fades when it is averaged into squares, so bring it back up
  const px = s.getImageData(0, 0, COLS, rows).data;
  const colour = (k) => `rgba(${px[k * 4]}, ${px[k * 4 + 1]}, ${px[k * 4 + 2]}, ${Math.min(1, (px[k * 4 + 3] / 255) * 1.9)})`;
  return { ctx: canvas.getContext("2d"), colour, rows, cells: new Map(), raf: 0, top, w: card.clientWidth };
}

export function pixelate(card, x, y) {
  let t = trails.get(card);
  if (!t) {
    t = open(card);
    if (!t) return;
    trails.set(card, t);
  }
  const now = performance.now();
  const cx = (x / t.w) * COLS;
  const cy = ((y - t.top) / t.w) * COLS;
  for (let j = Math.floor(cy - REACH); j <= cy + REACH; j++)
    for (let i = Math.floor(cx - REACH); i <= cx + REACH; i++) {
      if (i < 0 || j < 0 || i >= COLS || j >= t.rows) continue;
      if (Math.hypot(i + 0.5 - cx, j + 0.5 - cy) > REACH * (0.55 + Math.random() * 0.45)) continue;
      t.cells.set(j * COLS + i, now + LIFE * (0.35 + Math.random() * 0.65));
    }
  if (t.raf) return;
  const frame = (at) => {
    t.ctx.clearRect(0, 0, COLS * CELL, t.rows * CELL);
    for (const [k, end] of t.cells) {
      if (end < at) {
        t.cells.delete(k);
        continue;
      }
      const left = (k % COLS) * CELL;
      const top = Math.floor(k / COLS) * CELL;
      t.ctx.fillStyle = GLASS;
      t.ctx.fillRect(left, top, CELL, CELL);
      t.ctx.fillStyle = t.colour(k);
      t.ctx.fillRect(left, top, CELL - 1, CELL - 1);
    }
    t.raf = t.cells.size ? requestAnimationFrame(frame) : 0;
  };
  t.raf = requestAnimationFrame(frame);
}
