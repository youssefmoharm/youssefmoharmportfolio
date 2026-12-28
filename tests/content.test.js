import { createHash } from "node:crypto";
import { REEL_SHA256 } from "../src/lib/reelFiles.js";
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PROJECTS, CERTIFICATIONS } from "../src/data/portfolioData.js";
import { PROJECTS_AR } from "../src/data/ar.js";
import { CASES } from "../src/data/cases.js";
import { knowledgeText } from "../src/lib/knowledge.js";

const inPublic = (path) => existsSync(fileURLToPath(new URL(`../public${path}`, import.meta.url)));

test("project ids are unique", () => {
  const ids = PROJECTS.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("every project image exists in public/", () => {
  for (const p of PROJECTS) {
    for (const path of [p.shot, p.cover].filter(Boolean)) assert.ok(inPublic(path), `${p.id}: ${path}`);
  }
});

test("every certificate file exists in public/", () => {
  assert.ok(CERTIFICATIONS.length > 0);
  for (const c of CERTIFICATIONS) assert.ok(inPublic(c.file), c.file);
});

test("the CV linked from the site exists", () => {
  assert.ok(inPublic("/Youssef-Moharm-resume.pdf"));
});

test("project links are https URLs or null", () => {
  for (const p of PROJECTS) {
    for (const url of [p.github, p.demo]) assert.ok(url === null || new URL(url).protocol === "https:", `${p.id}: ${url}`);
  }
});

test("Arabic copy and case studies refer to real projects", () => {
  const ids = new Set(PROJECTS.map((p) => p.id));
  for (const id of [...Object.keys(PROJECTS_AR), ...CASES.map((c) => c.id)]) assert.ok(ids.has(id), id);
});

test("the chat knowledge has no empty values in it", () => {
  assert.doesNotMatch(knowledgeText(), /\b(undefined|null|NaN)\b/);
});

test("the showreel files are the ones the outside copy was pinned to", () => {
  for (const [size, sum] of Object.entries(REEL_SHA256)) {
    const file = readFileSync(new URL(`../public/reel/reel-${size}.mp4`, import.meta.url));
    assert.equal(createHash("sha256").update(file).digest("hex"), sum, `reel-${size}.mp4 changed: see src/lib/reelFiles.js`);
  }
});

test("the showreel captions match in both languages and fit the video", () => {
  const times = (lang) => {
    const vtt = readFileSync(new URL(`../public/reel/captions-${lang}.vtt`, import.meta.url), "utf8");
    return [...vtt.matchAll(/00:00:([\d.]+) --> 00:00:([\d.]+)\n\S/g)].map((m) => [Number(m[1]), Number(m[2])]);
  };
  const en = times("en");
  assert.ok(en.length > 0);
  assert.deepEqual(times("ar"), en);
  en.forEach(([start, end], i) => assert.ok(start < end && end <= (en[i + 1]?.[0] ?? 60.2), `cue ${i + 1}`));
});
