/*
 * The camera move from the portrait to the phone: the person faces you with the
 * phone up, the camera swings round them past the project cards, and stops over
 * the shoulder with the phone in the hand. It is drawn on one canvas from still
 * photos (front, turned, over the shoulder), so the turn between two photos is a
 * quick blend hidden by motion blur, not real footage.
 *
 * Every place is a fraction of the stage or of the head's size, and the move
 * starts and ends exactly on the pictures of the page, wherever the layout puts
 * them.
 */
const HOLD = 0.6; // seconds facing the camera while the dots clear
const SWING = 1.15;
const BLUR = [10, 6]; // pictures averaged into one frame of motion blur, and on a slow device
const SHUTTER = 0.05; // how much of the move one frame spans

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;

/* A smooth curve through [time, value] points. */
function track(points) {
  const slope = points.map(([t, v], i) => {
    const a = points[i - 1];
    const b = points[i + 1];
    return a && b ? (b[1] - a[1]) / (b[0] - a[0]) : 0 * (t + v);
  });
  return (t) => {
    let i = 0;
    while (i < points.length - 2 && t > points[i + 1][0]) i++;
    const [t0, a] = points[i];
    const [t1, b] = points[i + 1];
    const d = t1 - t0;
    const s = clamp((t - t0) / d);
    const s2 = s * s;
    const s3 = s2 * s;
    return a * (2 * s3 - 3 * s2 + 1) + slope[i] * d * (s3 - 2 * s2 + s) + b * (3 * s2 - 2 * s3) + slope[i + 1] * d * (s3 - s2);
  };
}

/* Where the head sits in each photo: centre x and y, and height, as fractions. */
const HEADS = {
  front: [0.505, 0.32, 0.407],
  turned: [0.5, 0.278, 0.427],
  shoulder: [0.27, 0.335, 0.675],
};

/* A screen on its pane of glass, ready to be drawn at any angle. */
function glass(img) {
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
  return { sharp: c, soft };
}

/* One pane standing on a circle round the head, seen in perspective: it is drawn
   in strips, each a little nearer or further than the last. */
function pane(g, card, angle, height, head, radius, distance, alpha) {
  const w = 0.74;
  const h = 0.54;
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  const steps = 10;
  g.globalAlpha = alpha;
  for (let i = 0; i < steps; i++) {
    const at = (k) => {
      const s = (k / steps - 0.5) * w;
      const depth = distance - (radius * cos - s * sin);
      return depth > 0.35 ? { x: ((radius * sin + s * cos) * distance) / depth, z: distance / depth } : null;
    };
    const a = at(i);
    const b = at(i + 1);
    if (!a || !b) continue;
    const back = b.x < a.x;
    const z = (a.z + b.z) / 2;
    const x = Math.min(a.x, b.x);
    const from = back ? steps - 1 - i : i; // seen from behind, the text still reads
    g.drawImage(card, (from * card.width) / steps, 0, card.width / steps, card.height, x * head, (height - h / 2) * z * head, Math.abs(b.x - a.x) * head + 0.6, h * z * head);
  }
}

/*
 * Plays the move and calls `done` on its last frame. `pictures` holds the loaded
 * images; `portrait`, `shoulder` and `hand` are the ones on the page whose places
 * the move starts from and ends on. Returns a function that stops and clears it.
 */
export function swing(canvas, stage, pictures, done) {
  const g = canvas.getContext("2d");
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  const W = stage.clientWidth;
  const H = stage.clientHeight;
  canvas.width = W * ratio;
  canvas.height = H * ratio;
  const layer = Object.assign(document.createElement("canvas"), { width: canvas.width, height: canvas.height });
  const l = layer.getContext("2d");
  const tiny = document.createElement("canvas");
  const cards = pictures.screens.map(glass);
  const box = stage.getBoundingClientRect();
  const place = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
  };
  const head = (el, [x, y, h]) => {
    const r = place(el);
    return { x: r.x + x * r.w, y: r.y + y * r.h, s: h * r.h };
  };
  const start = head(pictures.portrait, HEADS.front);

  const draw = (t) => {
    const end = head(pictures.shoulder, HEADS.shoulder); // follows the mouse
    const hand = place(pictures.hand);
    const wide = W > H ? 1 : 0.5;
    const x = track([[0, start.x], [0.2, start.x], [0.42, mix(start.x, end.x, 0.78)], [0.66, end.x - 0.07 * W * wide], [1, end.x]])(t);
    const y = track([[0, start.y], [0.2, start.y], [0.42, mix(start.y, end.y, 0.4)], [0.66, end.y - 0.05 * H], [1, end.y]])(t);
    const s = track([[0, start.s * 1.02], [0.2, start.s * 1.22], [0.42, mix(start.s, end.s, 0.55)], [0.66, end.s * 1.04], [1, end.s]])(t);

    const person = (img, [hx, hy, hh], alpha, squash = 1) => {
      if (alpha <= 0) return;
      const h = s / hh;
      const w = ((h * img.naturalWidth) / img.naturalHeight) * squash;
      l.globalAlpha = alpha;
      l.drawImage(img, x - hx * w, y - hy * h, w, h);
    };

    const show = smooth(-0.35, 0.05, t) * (1 - smooth(0.56, 0.74, t));
    const angle = smooth(0.02, 0.8, t) * 1.9;
    const ring = (front) => {
      if (show <= 0) return;
      l.save();
      l.translate(x, y + s * 0.08);
      l.rotate(0.16 + 0.12 * smooth(0.1, 0.5, t));
      for (let i = 0; i < 12; i++) {
        const a = ((i % 6) / 6 + (i > 5 ? 1 / 12 : 0)) * Math.PI * 2 + 0.35 + angle;
        const near = Math.cos(a) > 0;
        if (near === front) pane(l, cards[i % cards.length][t > 0.1 ? "soft" : "sharp"], a, i > 5 ? 0.42 : -0.36, s, 1.3 + angle * 0.16, mix(5.2, 2.7, smooth(0.1, 0.5, t)), show * (near ? 0.95 : 0.55));
      }
      l.restore();
    };

    ring(false);
    person(pictures.shoulder, HEADS.shoulder, smooth(0.4, 0.52, t));
    person(pictures.turned, HEADS.turned, smooth(0.13, 0.22, t) * (1 - smooth(0.46, 0.56, t)), 1 - 0.1 * smooth(0.25, 0.55, t));
    person(pictures.front, HEADS.front, 1 - smooth(0.17, 0.26, t), 1 - 0.12 * smooth(0, 0.25, t));
    ring(true);

    // the phone from behind: low in front of the chest, then out to the right
    const up = smooth(-0.5, -0.1, t) * (1 - smooth(0.36, 0.44, t));
    if (up > 0) {
      const w = start.s * mix(1.15, 1.6, smooth(0, 0.4, t));
      const px = track([[-0.5, start.x - 0.75 * start.s], [0, start.x - 0.6 * start.s], [0.2, start.x + 0.75 * start.s], [0.44, W + 0.5 * w]])(t);
      const py = start.y + start.s * mix(1.02, 1.3, smooth(0.1, 0.4, t)) + (1 - smooth(-0.5, -0.1, t)) * 0.2 * start.s;
      l.save();
      l.globalAlpha = up;
      l.translate(px, py);
      l.rotate(-0.1 + 0.5 * smooth(0.1, 0.4, t));
      l.drawImage(pictures.phone, -w / 2, -w * 0.3, w, w);
      l.restore();
    }

    // the phone from the front comes in from the right; its screen starts as blocks
    const arrive = smooth(0.38, 0.5, t);
    if (arrive > 0) {
      const k = track([[0.38, 1], [0.66, 0.3], [1, 0]])(t);
      l.save();
      l.globalAlpha = arrive;
      l.translate(hand.x + hand.w / 2 + k * 0.5 * hand.w, hand.y + hand.h / 2 + k * 0.42 * hand.h);
      l.rotate(k * 0.42);
      l.scale(1 - k * 0.12, 1 - k * 0.12);
      const block = mix(26, 1, smooth(0.62, 0.95, t));
      if (block > 1.5) {
        tiny.width = Math.max(1, hand.w / block);
        tiny.height = Math.max(1, hand.h / block);
        tiny.getContext("2d").drawImage(pictures.screen, 0, 0, tiny.width, tiny.height);
        l.imageSmoothingEnabled = false;
        l.drawImage(tiny, -hand.w / 2, -hand.h / 2, hand.w, hand.h);
        l.imageSmoothingEnabled = true;
      } else l.drawImage(pictures.screen, -hand.w / 2, -hand.h / 2, hand.w, hand.h);
      l.drawImage(pictures.hand, -hand.w / 2, -hand.h / 2, hand.w, hand.h);
      l.restore();
    }
  };

  // slow to leave, quick in the middle, slow to arrive; below 0 it holds still
  const ease = (t) => (t <= 0 ? t : mix(t, smooth(0, 1, t), 0.75));
  let slow = false;
  const render = (t) => {
    const n = t <= 0 || t >= 1 ? 1 : BLUR[slow ? 1 : 0];
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, canvas.width, canvas.height);
    // averaging whole pictures along the path gives true motion blur
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = 1 / n;
    for (let i = 0; i < n; i++) {
      l.setTransform(1, 0, 0, 1, 0, 0);
      l.clearRect(0, 0, layer.width, layer.height);
      l.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(clamp(ease(t - (SHUTTER * i) / n), -1, 1));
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
    const t = Math.min(1, ((now - begun) / 1000 - HOLD) / SWING);
    render(t);
    if (t < 1) raf = requestAnimationFrame(frame);
    else done();
  };
  render(-HOLD / SWING);
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    canvas.width = canvas.height = 0;
  };
}
