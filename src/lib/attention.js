/* A toy, fully in-browser self-attention: hashed token embeddings, sinusoidal
   positions and seeded random projections, plus hand-set biases that mimic
   patterns real heads are known to learn. It shows the mechanism; it is not
   a trained model. */

const D = 16;
const DK = 8;

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function prng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296 - 0.5;
  };
}

/** Word-piece-ish split: words and punctuation; long words break into pieces. */
export function tokenize(text) {
  const raw = text.toLowerCase().match(/[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu) || [];
  const out = [];
  for (const w of raw) {
    if (w.length <= 7) out.push(w);
    else {
      let i = 0;
      while (i < w.length) {
        const n = i === 0 ? 5 : 4;
        out.push((i === 0 ? "" : "##") + w.slice(i, i + n));
        i += n;
      }
    }
    if (out.length >= 14) break;
  }
  return out.slice(0, 14);
}

function embed(tok, pos) {
  const r = prng(hash(tok.replace(/^##/, "")));
  const v = new Array(D);
  for (let d = 0; d < D; d++) {
    const angle = pos / Math.pow(100, (2 * Math.floor(d / 2)) / D);
    v[d] = r() * 1.6 + 0.35 * (d % 2 ? Math.cos(angle) : Math.sin(angle));
  }
  return v;
}

function matrix(seed) {
  const r = prng(seed);
  return Array.from({ length: D }, () => Array.from({ length: DK }, () => r() * 1.2));
}

function proj(v, M) {
  const o = new Array(DK).fill(0);
  for (let i = 0; i < D; i++) for (let j = 0; j < DK; j++) o[j] += v[i] * M[i][j];
  return o;
}

const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);

export const HEADS = [
  { id: "prev", en: "Previous token", ar: "الرمز السابق" },
  { id: "same", en: "Look-alike", ar: "المتشابه" },
  { id: "sink", en: "Sentence start", ar: "بداية الجملة" },
  { id: "content", en: "Content", ar: "المحتوى" },
];

/** Returns attention[head][query][key], each row summing to 1. */
export function attend(tokens) {
  const X = tokens.map((t, i) => embed(t, i));
  return HEADS.map((h, hi) => {
    const Wq = matrix(101 + hi * 7);
    const Wk = matrix(203 + hi * 11);
    const Q = X.map((x) => proj(x, Wq));
    const K = X.map((x) => proj(x, Wk));
    return Q.map((q, i) => {
      const s = K.map((k, j) => {
        let v = dot(q, k) / Math.sqrt(DK);
        if (h.id === "prev") v = v * 0.3 + (j === i - 1 ? 4 : j === i ? 1 : 0);
        if (h.id === "same") v = v * 0.3 + (tokens[j].replace(/^##/, "") === tokens[i].replace(/^##/, "") && j !== i ? 4 : 0) + (j === i ? 1.5 : 0) + dot(X[i], X[j]) * 0.12;
        if (h.id === "sink") v = v * 0.4 + (j === 0 ? 3 : 0);
        return v;
      });
      const m = Math.max(...s);
      const e = s.map((x) => Math.exp(x - m));
      const z = e.reduce((a, b) => a + b, 0);
      return e.map((x) => x / z);
    });
  });
}
