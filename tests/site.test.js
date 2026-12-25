import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PROJECTS, SKILLS } from "../src/data/portfolioData.js";
import { PROJECTS_AR, CATEGORY_AR } from "../src/data/ar.js";
import { CASES } from "../src/data/cases.js";
import { STRINGS } from "../src/i18n/strings.js";
import { PLACES } from "../src/lib/worldPlaces.js";
import { HERO_SCREENS } from "../src/data/heroScreens.js";
import { localize, pages, parsePath } from "../src/lib/site.js";

const root = new URL("..", import.meta.url).pathname;
const inPublic = (p) => existsSync(join(root, "public", decodeURIComponent(p)));
const ids = new Set(PROJECTS.map((p) => p.id));

test("every case study cover exists", () => {
  for (const c of CASES) assert.ok(inPublic(c.cover), c.cover);
});

test("skills and case studies point at real projects", () => {
  for (const s of SKILLS.flatMap((g) => g.items)) if (s.project) assert.ok(ids.has(s.project), `${s.name}: ${s.project}`);
  for (const c of CASES) assert.ok(ids.has(c.id), c.id);
});

test("English and Arabic cover the same content", () => {
  assert.deepEqual(Object.keys(STRINGS.en).sort(), Object.keys(STRINGS.ar).sort());
  assert.deepEqual(Object.keys(PROJECTS_AR).sort(), [...ids].sort());
  for (const g of SKILLS) assert.ok(CATEGORY_AR[g.category], g.category);
  for (const p of PROJECTS) assert.equal(Boolean(p.credit), Boolean(PROJECTS_AR[p.id].credit), p.id);
});

test("every string used in the code exists", () => {
  const files = readdirSync(join(root, "src"), { recursive: true }).filter((f) => f.endsWith(".jsx"));
  for (const f of files)
    for (const [, key] of readFileSync(join(root, "src", f), "utf8").matchAll(/\bt\("([^"]+)"/g))
      assert.ok(key in STRINGS.en, `${f}: ${key}`);
});

test("every page has its own title and description in both languages", () => {
  for (const lang of ["en", "ar"]) {
    const list = pages(lang);
    assert.equal(new Set(list.map((p) => p.title)).size, list.length);
    for (const p of list) assert.ok(p.title && p.description, p.path);
  }
});

test("language prefixes round-trip", () => {
  assert.equal(localize("/", "ar"), "/ar");
  assert.equal(localize("/#work", "ar"), "/ar#work");
  assert.equal(localize("/notes", "en"), "/notes");
  assert.deepEqual(parsePath("/ar/work/x"), { lang: "ar", path: "/work/x" });
  assert.deepEqual(parsePath("/ar/"), { lang: "ar", path: "/" });
  assert.deepEqual(parsePath("/article"), { lang: "en", path: "/article" });
});

test("every project has a building on the island, with a name", () => {
  assert.deepEqual([...PLACES].sort(), [...ids].sort());
  for (const id of PLACES) assert.ok(STRINGS.en[`world.${id}`], id);
});

test("every hero screen has its picture, both languages and a working target", () => {
  for (const s of HERO_SCREENS) {
    assert.ok(inPublic(`hero/screens/${s.image}`), s.image);
    for (const lang of ["en", "ar"]) assert.ok(s.name[lang] && s.kind[lang], `${s.id} ${lang}`);
    assert.ok(Boolean(s.to) !== Boolean(s.href), `${s.id} needs one of to / href`);
    if (s.to) assert.ok(CASES.some((c) => s.to === `/work/${c.id}`), s.to);
    else assert.match(s.href, /^https:\/\//);
    assert.ok(s.desk && (!s.phone || s.tab), `${s.id} places`);
  }
  for (const f of ["portrait", "portrait-sm", "portrait-front", "light-left", "light-right"]) assert.ok(inPublic(`hero/${f}.webp`), f);
});
