/*
 * Plain-text knowledge about Youssef, built from the same data the site renders.
 * Used as the system context for the "Ask my portfolio" chat. No React or
 * browser APIs here.
 */
import { PROJECTS, EXPERIENCE, SKILLS, CERTIFICATIONS } from "../data/portfolioData.js";
import { CASES } from "../data/cases.js";
import { NOTES } from "../data/notes.js";

const PROFILE = `Youssef Moharm is an AI engineer based in Alexandria, Egypt.
He is a Computer Science student at Alamein International University (AIU), expected to graduate in 2027.
He is open to AI / ML engineering roles: full-time positions and internships.
Contact: email youssefmoharm74@gmail.com, GitHub github.com/youssefmoharm, LinkedIn linkedin.com/in/youssefmoharm. A downloadable CV is on the site.
Focus: speech and language systems where code checks the model before anything reaches a user. He cares about data quality, evaluation and shipping reliable systems.
Key numbers: 500+ hours in ITI's AI/ML bootcamp; 120 hours in ITI's Applied AI Development Level 2 program; 150+ students reached through IEEE workshops.`;

export function passages() {
  const out = [{ title: "Profile", text: PROFILE }];
  for (const p of PROJECTS) {
    out.push({
      title: `Project: ${p.title}`,
      text: `${p.title} (${p.discipline}). ${p.description}${p.credit ? ` Credit: ${p.credit}.` : ""} Highlights: ${p.highlights.join("; ")}. Tech: ${p.tech.join(", ")}. ${p.impact}${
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
    text: SKILLS.map((g) => `${g.category}: ${g.items.map((i) => `${i.name}`).join(", ")}`).join(". "),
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
