/*
 * Plain-text knowledge about Youssef, built from the same data the site renders.
 * Used as the system context for the "Ask my portfolio" chat (server) and for
 * the offline keyword fallback (browser). No React or browser APIs here.
 */
import { PROJECTS, EXPERIENCE, SKILLS, CERTIFICATIONS } from "../data/portfolioData.js";
import { CASES } from "../data/cases.js";
import { NOTES } from "../data/notes.js";

const PROFILE = `Youssef Moharm is an AI engineer based in Alexandria, Egypt.
He is a Computer Science student at Alamein International University (AIU), expected to graduate in 2027.
He is open to AI / ML engineering roles: full-time positions and internships.
Contact: email youssefmoharm74@gmail.com, GitHub github.com/youssefmoharm, LinkedIn linkedin.com/in/youssefmoharm. A downloadable CV is on the site.
Focus: language-model systems over real databases, NLP pipelines, and classical machine learning that keeps working outside the notebook. He cares about data quality, evaluation and shipping reliable systems.
Key numbers: 500+ hours of AI/ML training at ITI; 500+ training datasets refined for Outlier AI; 150+ students reached through IEEE workshops.`;

export function passages() {
  const out = [{ title: "Profile", text: PROFILE }];
  for (const p of PROJECTS) {
    out.push({
      title: `Project: ${p.title}`,
      text: `${p.title} (${p.discipline}). ${p.description} Highlights: ${p.highlights.join("; ")}. Tech: ${p.tech.join(", ")}. ${p.impact}${
        p.demo ? ` Live site: ${p.demo}.` : ""
      }${p.github ? ` Code: ${p.github}` : ""}`,
    });
  }
  for (const c of CASES) {
    out.push({
      title: `Case study: ${c.title.en}`,
      text: `${c.summary.en} Problem: ${c.problem.en.join(" ")} How it works: ${c.steps
        .map((s) => `${s.h.en}: ${s.p.en}`)
        .join(" ")} Results: ${c.metrics.map((m) => `${m.v} ${m.l.en}`).join("; ")}. Lessons: ${c.lessons.en.join(" ")} Stack: ${c.stack.join(", ")}.`,
    });
  }
  for (const e of EXPERIENCE) {
    out.push({
      title: `Experience: ${e.title} at ${e.org}`,
      text: `${e.title}, ${e.org}, ${e.period}, ${e.location}. ${e.description} ${e.points.join(" ")}`,
    });
  }
  out.push({
    title: "Skills",
    text: SKILLS.map((g) => `${g.category}: ${g.items.map((i) => `${i.name} (${i.level})`).join(", ")}`).join(". "),
  });
  out.push({
    title: "Certificates",
    text: CERTIFICATIONS.map((c) => `${c.title} (${c.issuer})`).join("; "),
  });
  for (const n of NOTES) {
    out.push({ title: `Note: ${n.title.en}`, text: `${n.excerpt.en} ${n.body.map((b) => b.en).join(" ")}` });
  }
  return out;
}

export function knowledgeText() {
  return passages()
    .map((p) => `## ${p.title}\n${p.text}`)
    .join("\n\n");
}

const STOP = new Set(
  "a an the is are was were be of to in on for and or with what which who how does did do has have he his him about tell me you your can could would i it its this that these those any some there their from at by as".split(" ")
);

const tokens = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9؀-ۿ+#./ -]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP.has(w));

const SYNONYMS = {
  llm: ["language", "model", "sql", "text-to-sql", "rag", "llm"],
  llms: ["language", "model", "sql", "text-to-sql", "rag", "llm"],
  nlp: ["nlp", "roberta", "language", "misinformation", "chatbot"],
  internship: ["internships", "internship", "open", "roles"],
  internships: ["internships", "internship", "open", "roles"],
  job: ["roles", "open", "full-time"],
  hire: ["roles", "open", "full-time", "internships"],
  experience: ["experience", "work", "training"],
  vision: ["vision", "image", "opencv"],
  contact: ["email", "contact", "linkedin"],
};

/** Very small keyword search used when the model endpoint is not available. */
export function searchAnswer(question, max = 2) {
  const q = tokens(question).flatMap((w) => [w, ...(SYNONYMS[w] || [])]);
  if (!q.length) return [];
  return passages()
    .map((p) => {
      const hay = (p.title + " " + p.text).toLowerCase();
      const score = q.reduce((a, w) => a + (hay.includes(w) ? (p.title.toLowerCase().includes(w) ? 3 : 1) : 0), 0);
      return { ...p, score };
    })
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, max);
}
