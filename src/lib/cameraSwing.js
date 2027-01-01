import { SCREENS, SIZES, SWING } from "../data/swing";

/*
 * The camera move from the portrait to the phone: the person faces you with the
 * phone up, the camera swings round them past the project cards, and stops over
 * the shoulder with the phone in the hand. The person comes from a video, cut
 * into pictures (src/data/swing.js); the cards and the phone's screen are drawn
 * here, on the same canvas.
 *
 * The first picture lands on the portrait's head and the last one on the photo
 * of the phone scene, wherever the layout puts them, so nothing jumps.
 */
const HOLD = 0.55; // seconds facing the camera while the dots clear
const MOVE = 1.5;
const BLUR = [9, 5, 2]; // moments averaged into one frame of motion blur, on a slow device, and on a phone
const SHUTTER = 0.035; // how much of the move one frame spans

// centre x and y, and height, of the head: in the portrait as fractions, in the
// first and last pictures of the video in its own pixels
const PORTRAIT_HEAD = [0.505, 0.32, 0.407];
const FIRST_HEAD = [640, 209, 327];
const LAST_HEAD = [380, 213, 456];
// the last picture on the photo of the phone scene, which is 1344 by 756
const PHOTO = { width: 1344, scale: 1.053, x: -13.9, y: 2 };

// the box round the phone's screen in the screen pictures, a little turned there
const SCREEN_BOX = [209, 105, 400, 875];

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;

/* One picture after another, cut out of the file they share. */
async function cut(size) {
  const res = await fetch(`/hero/swing-${size}.bin`);
  if (!res.ok) throw new Error(`swing ${res.status}`);
  const file = await res.blob();
  let end = 0;
  return SIZES[size].map((n) => Object.assign(new Image(), { src: URL.createObjectURL(file.slice(end, (end += n), "image/webp")) }));
}

/* The pictures of the move. They load quietly after the page, with one more try
   if that fails; until all are here `ready` is false and the page changes scene
   without the move. */
export function loadSwing() {
  const size = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2) > 1100 ? "lg" : "sm";
  const swing = { ready: false, pictures: [] };
  swing.wake = () => Promise.all(swing.pictures.map((p) => p.decode()));
  cut(size)
    .catch(() => new Promise((again) => setTimeout(again, 3000)).then(() => cut(size)))
    .then((pictures) => {
      swing.pictures = pictures;
      return swing.wake();
    })
    .then(
      () => (swing.ready = true),
      () => {},
    );
  return swing;
}

const panes = new WeakMap();

/** A screen on its pane of glass, ready to be drawn at any angle. Each is made once;
    the page makes them ahead, so the move itself starts without a pause. */
export function glass(img) {
  const known = panes.get(img);
  if (known) return known;
  const c = Object.assign(document.createElement("canvas"), { width: 360, height: 262 });
  const g = c.getContext("2d");
  g.beginPath();
  g.roundRect(1, 1, 358, 260, 22);
  g.clip();
  g.fillStyle = "rgba(112, 112, 118, 0.42)";
  g.fillRect(0, 0, 360, 262);
  if (img.complete && img.naturalWidth) g.drawImage(img, 14, 34, 332, (332 * img.naturalHeight) / img.naturalWidth);
  g.lineWidth = 3;
  g.strokeStyle = "rgba(255, 255, 255, 0.35)";
  g.stroke();
  // a small copy, soft when drawn large, for when the pane rushes past
  const soft = Object.assign(document.createElement("canvas"), { width: 60, height: 44 });
  soft.getContext("2d").drawImage(c, 0, 0, 60, 44);
  const made = { sharp: c, soft };
  if (img.complete && img.naturalWidth) panes.set(img, made);
  return made;
}

/* One pane standing on a circle round the head, seen in perspective: it is drawn
   in strips, each a little nearer or further than the last. */
function pane(g, card, angle, height, head, radius, distance, alpha) {
  const w = 0.74;
  const h = 0.54;
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  const steps = 10;
  const at = (k) => {
    const s = (k / steps - 0.5) * w;
    const depth = distance - (radius * cos - s * sin);
    return depth > 0.35 ? { x: ((radius * sin + s * cos) * distance) / depth, z: distance / depth } : null;
  };
  g.globalAlpha = alpha;
  for (let i = 0; i < steps; i++) {
    const a = at(i);
    const b = at(i + 1);
    if (!a || !b) continue;
    const z = (a.z + b.z) / 2;
    const from = b.x < a.x ? steps - 1 - i : i; // seen from behind, the text still reads
    g.drawImage(card, (from * card.width) / steps, 0, card.width / steps, card.height, Math.min(a.x, b.x) * head, (height - h / 2) * z * head, Math.abs(b.x - a.x) * head + 0.6, h * z * head);
  }
}

/*
 * Plays the move and calls `done` on its last frame. `on` holds the pictures on
 * the page: `portrait`, `shoulder` and `hand`, whose places the move starts from
 * and ends on, the phone's `screen`, and the `cards`. Returns a function that
 * stops and clears it.
 */
export function swing(canvas, stage, pictures, on, done) {
  const g = canvas.getContext("2d");
  const phone = stage.clientWidth < 768;
  const ratio = Math.min(window.devicePixelRatio || 1, phone ? 1 : 1.5);
  canvas.width = stage.clientWidth * ratio;
  canvas.height = stage.clientHeight * ratio;
  const layer = Object.assign(document.createElement("canvas"), { width: canvas.width, height: canvas.height });
  const l = layer.getContext("2d");
  const tiny = document.createElement("canvas");
  const t2 = tiny.getContext("2d");
  const cards = on.cards.map(glass);
  const box = stage.getBoundingClientRect();
  const place = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
  };
  const from = place(on.portrait);
  const zoom = (PORTRAIT_HEAD[2] * from.h) / FIRST_HEAD[2];
  const start = { k: zoom, x: from.x + PORTRAIT_HEAD[0] * from.w - FIRST_HEAD[0] * zoom, y: from.y + PORTRAIT_HEAD[1] * from.h - FIRST_HEAD[1] * zoom };

  const draw = (t) => {
    const shoulder = place(on.shoulder); // follows the mouse
    const hand = place(on.hand);
    const unit = (shoulder.w / on.shoulder.naturalWidth) * 1.5; // the photo is saved at one and a half times its size
    const go = clamp(t / 0.86); // the video ends first, then the sharp photo takes over
    const near = smooth(0, 1, go);
    const k = start.k * ((unit * PHOTO.scale) / start.k) ** near;
    const x = mix(start.x, shoulder.x + unit * PHOTO.x, near);
    const y = mix(start.y, shoulder.y + unit * PHOTO.y, smooth(0, 0.7, go));
    const n = Math.round(clamp(mix(2, SWING.count - 1, go) + Math.min(0, t) * 5, 0, SWING.count - 1));
    const landed = smooth(0.86, 0.99, t);

    const show = smooth(-0.3, 0.02, t) * (1 - smooth(0.6, 0.8, t));
    const angle = smooth(0.02, 0.85, t) * 1.9;
    const ring = (front) => {
      if (show <= 0) return;
      const at = LAST_HEAD.map((v, i) => mix(FIRST_HEAD[i], v, go));
      const head = at[2] * k;
      l.save();
      l.translate(x + at[0] * k, y + at[1] * k + head * 0.08);
      l.rotate(0.16 + 0.12 * smooth(0.1, 0.5, t));
      for (let i = 0; i < 12; i++) {
        const a = ((i % 6) / 6 + (i > 5 ? 1 / 12 : 0)) * Math.PI * 2 + 0.35 + angle;
        const close = Math.cos(a) > 0;
        const clear = close ? smooth(0.55, 0.85, Math.abs(Math.sin(a))) : 1; // none in front of the face
        if (close === front) pane(l, cards[i % cards.length][t > 0.12 ? "soft" : "sharp"], a, i > 5 ? 0.42 : -0.36, head, 1.3 + angle * 0.16, mix(5.2, 2.7, smooth(0.1, 0.5, t)), show * clear * (close ? 0.95 : 0.55));
      }
      l.restore();
    };

    ring(false);
    // the project on the phone, behind the hole in the picture: blocks at first
    const quad = SCREENS[n - SWING.from];
    if (quad && landed < 1) {
      const [ax, ay, bx, by, cx, cy] = quad;
        const block = Math.round(mix(9, 90, smooth(0.6, 0.95, go) ** 2));
      l.save();
      l.globalAlpha = smooth(0.42, 0.6, go);
      l.transform((bx - ax) * k, (by - ay) * k, (cx - ax) * k, (cy - ay) * k, x + ax * k, y + ay * k);
      if (block < 88) {
        tiny.width = block;
        tiny.height = block * 2;
        t2.drawImage(on.screen, ...SCREEN_BOX, 0, 0, tiny.width, tiny.height);
        l.imageSmoothingEnabled = false;
        l.drawImage(tiny, 0, 0, 1, 1);
      } else l.drawImage(on.screen, ...SCREEN_BOX, 0, 0, 1, 1);
      l.restore();
    }
    l.globalAlpha = 1;
    if (landed < 1) l.drawImage(pictures[n], x, y, SWING.width * k, SWING.height * k);
    // the sharp photo takes over as the camera comes to rest
    if (landed > 0) {
      l.globalAlpha = landed;
      l.drawImage(on.shoulder, shoulder.x, shoulder.y, shoulder.w, shoulder.h);
      l.drawImage(on.screen, hand.x, hand.y, hand.w, hand.h);
      l.drawImage(on.hand, hand.x, hand.y, hand.w, hand.h);
    }
    ring(true);
  };

  // slow to leave, quick in the middle, slow to arrive; below 0 it holds still
  const ease = (t) => (t <= 0 ? t : mix(t, smooth(0, 1, t), 0.8));
  let slow = false;
  const render = (t) => {
    const n = t <= 0 || t >= 1 ? 1 : BLUR[phone ? 2 : slow ? 1 : 0];
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, canvas.width, canvas.height);
    // averaging whole pictures along the way gives true motion blur
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = 1 / n;
    for (let i = 0; i < n; i++) {
      l.setTransform(1, 0, 0, 1, 0, 0);
      l.clearRect(0, 0, layer.width, layer.height);
      l.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(ease(clamp(t - (SHUTTER * i) / n, -1, 1)));
      g.drawImage(layer, 0, 0);
    }
    g.globalAlpha = 1;
  };

  let raf = 0;
  let begun = 0;
  let last = 0;
  const frame = (now) => {
    begun ||= now;
    if (begun < last && now - last > 40) slow = true;
    last = now;
    const t = Math.min(1, ((now - begun) / 1000 - HOLD) / MOVE);
    render(t);
    if (t < 1) raf = requestAnimationFrame(frame);
    else done();
  };
  render(-HOLD / MOVE);
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    canvas.width = canvas.height = 0;
  };
}
