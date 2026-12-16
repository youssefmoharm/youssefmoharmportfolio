/* Tiny synthesized UI sounds (no audio files). Off until the visitor turns
   them on; the choice is remembered. */

const KEY = "ym-sound";
let ctx = null;
let on = false;
try {
  on = localStorage.getItem(KEY) === "1";
} catch {
  /* storage blocked */
}
const subs = new Set();

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function blip({ freq = 880, to = freq, dur = 0.06, type = "sine", gain = 0.04, delay = 0 }) {
  if (!on) return;
  const a = audio();
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

let lastHover = 0;
export const sound = {
  hover() {
    const now = performance.now();
    if (now - lastHover < 70) return;
    lastHover = now;
    blip({ freq: 1400, to: 1800, dur: 0.035, gain: 0.012, type: "sine" });
  },
  click() {
    blip({ freq: 620, to: 300, dur: 0.08, gain: 0.05, type: "triangle" });
  },
  key() {
    blip({ freq: 1800 + Math.random() * 400, to: 900, dur: 0.025, gain: 0.015, type: "square" });
  },
  open() {
    blip({ freq: 300, to: 900, dur: 0.22, gain: 0.03, type: "sine" });
  },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => blip({ freq: f, to: f, dur: 0.16, gain: 0.04, type: "triangle", delay: i * 0.09 }));
  },
  fail() {
    blip({ freq: 300, to: 70, dur: 0.4, gain: 0.05, type: "sawtooth" });
  },
};

export function soundOn() {
  return on;
}

export function setSound(v) {
  on = v;
  try {
    localStorage.setItem(KEY, v ? "1" : "0");
  } catch {
    /* storage blocked */
  }
  if (v) {
    audio();
    blip({ freq: 520, to: 1040, dur: 0.14, gain: 0.04 });
  }
  subs.forEach((f) => f());
}

export function subscribeSound(f) {
  subs.add(f);
  return () => subs.delete(f);
}
