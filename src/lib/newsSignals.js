/*
 * The eight hand-crafted features from the misinformation project, computed
 * in the browser. Each feature's weight is its measured correlation with the
 * "fake" label on WELFake (from the project README). This is the style half
 * of the model only: no RoBERTa, no fact checking.
 */

const LEXICON = new Set(
  `shocking shock shocked unbelievable incredible insane outrage outraged outrageous furious slams slammed blasts blasted
  destroys destroyed destroy obliterates crushes devastating horrifying terrifying bombshell explosive scandal exposed
  expose exposes secret secretly hidden hiding cover-up coverup leaked leak banned censored silenced truth lies lying liar
  hoax fraud rigged conspiracy elite elites globalist deep-state traitor treason evil disgusting disgrace shameful
  miracle cure instantly amazing epic massive huge breaking urgent alert warning exclusive revealed reveals revealing
  finally caught busted meltdown panic chaos disaster catastrophe crisis collapse doomed dangerous deadly toxic poison
  wake sheeple mainstream msm propaganda fake agenda plot plotting scheme criminal corrupt corruption tyranny tyrant
  dictator invasion invaded attack attacked war shameless humiliated humiliating epic-fail genius idiot stupid moron
  crazy bizarre weird jaw-dropping mind-blowing heartbreaking tragic viral sensational stunning stunned horrific`
    .split(/\s+/)
    .filter(Boolean)
);

const FEATURES = [
  { key: "question", corr: 0.192 },
  { key: "sensational", corr: 0.132 },
  { key: "exclaim", corr: 0.109 },
  { key: "ttr", corr: 0.062 },
  { key: "caps", corr: 0.053 },
  { key: "sentence", corr: 0.044 },
  { key: "length", corr: -0.137 },
  { key: "wordlen", corr: -0.19 },
];

const clamp = (x) => Math.max(0, Math.min(1, x));

export function analyse(raw) {
  const text = (raw || "").trim();
  if (text.length < 8) return null;
  const words = text.match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  if (!words.length) return null;
  const chars = text.length;
  const sentences = Math.max(1, (text.match(/[.!?]+(\s|$)/g) || []).length);
  const lower = words.map((w) => w.toLowerCase().replace(/[’']/g, ""));
  const unique = new Set(lower).size;
  const capsWords = words.filter((w) => w.length > 1 && w === w.toUpperCase()).length;
  const sensational = lower.filter((w) => LEXICON.has(w)).length;
  const q = (text.match(/\?/g) || []).length;
  const ex = (text.match(/!/g) || []).length;
  const avgWord = words.reduce((a, w) => a + w.length, 0) / words.length;
  const avgSent = words.length / sentences;

  const raw8 = {
    question: q / chars,
    sensational: sensational / words.length,
    exclaim: ex / chars,
    ttr: unique / words.length,
    caps: capsWords / words.length,
    sentence: avgSent,
    length: chars,
    wordlen: avgWord,
  };
  const level = {
    question: clamp(raw8.question / 0.008),
    sensational: clamp(raw8.sensational / 0.08),
    exclaim: clamp(raw8.exclaim / 0.01),
    ttr: clamp((raw8.ttr - 0.4) / 0.6),
    caps: clamp(raw8.caps / 0.25),
    sentence: clamp((raw8.sentence - 5) / 30),
    length: clamp((Math.log(raw8.length) - Math.log(20)) / (Math.log(5000) - Math.log(20))),
    wordlen: clamp((raw8.wordlen - 3.5) / 3),
  };
  const display = {
    question: String(q),
    sensational: String(sensational),
    exclaim: String(ex),
    ttr: raw8.ttr.toFixed(2),
    caps: `${Math.round(raw8.caps * 100)}%`,
    sentence: raw8.sentence.toFixed(1),
    length: String(chars),
    wordlen: raw8.wordlen.toFixed(2),
  };

  let z = 0;
  const features = FEATURES.map((f) => {
    z += f.corr * (level[f.key] - 0.5) * 2;
    return { key: f.key, level: level[f.key], push: f.corr * (level[f.key] - 0.5), display: display[f.key] };
  });
  const score = 1 / (1 + Math.exp(-z * 6));
  return { score, features };
}

/* Invented examples, not real headlines. */
export const EXAMPLES = [
  {
    id: "bait",
    label: "Clickbait",
    text: "SHOCKING!!! You won't BELIEVE what they are hiding from you. The secret cover-up is finally EXPOSED!",
  },
  {
    id: "wire",
    label: "Wire style",
    text: "The regional transport authority said on Tuesday that ridership on the coastal tram line rose by eleven percent in the third quarter, citing extended evening service and lower fares introduced in July.",
  },
  {
    id: "question",
    label: "Leading question",
    text: "Is the government lying about the water supply? Why won't anyone answer? What else are they not telling us?",
  },
];
