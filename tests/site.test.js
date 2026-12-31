import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PROJECTS, SKILLS } from "../src/data/portfolioData.js";
import { PROJECTS_AR, CATEGORY_AR } from "../src/data/ar.js";
import { CASES } from "../src/data/cases.js";
import { STRINGS } from "../src/i18n/strings.js";
import { PLACES } from "../src/lib/worldPlaces.js";
import { HERO_PROJECTS, HERO_RING, PORTRAIT } from "../src/data/heroScreens.js";
import { SCREENS, SIZES, SWING } from "../src/data/swing.js";
import { STORY, STORY_PHOTOS } from "../src/data/story.js";
import { SITE, localize, pages, parsePath } from "../src/lib/site.js";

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

test("every step on the phone has its picture, both languages and a real page", () => {
  const routes = new Set(pages("en").map((p) => p.path));
  for (const src of Object.values(STORY_PHOTOS)) assert.ok(inPublic(src.slice(1)), src);
  for (const s of STORY) {
    assert.ok(inPublic(s.screen.slice(1)), s.screen);
    if (s.to) assert.ok(routes.has(s.to), s.to);
    assert.ok(PROJECTS.find((p) => p.id === s.id)?.demo.startsWith("https://"), `${s.id} live site`);
    assert.equal(s.cards.length, 3, s.id);
    for (const words of [s.title, s.text, ...s.cards.flat().filter((w) => typeof w !== "string")]) assert.ok(words.en && words.ar, s.id);
  }
});

test("the camera move has every picture, in both sizes, and a place for the phone's screen", () => {
  for (const [size, sizes] of Object.entries(SIZES)) {
    const file = readFileSync(new URL(`../public/hero/swing-${size}.bin`, import.meta.url));
    assert.equal(sizes.length, SWING.count, size);
    let at = 0;
    for (const n of sizes) {
      assert.equal(file.toString("latin1", at + 8, at + 12), "WEBP", `${size} at ${at}`);
      at += n;
    }
    assert.equal(at, file.length, size);
  }
  assert.equal(SCREENS.length, SWING.count - SWING.from);
});

test("every hero card has its picture, both languages and a working target", () => {
  const used = new Set();
  for (const [id, image] of HERO_RING.flat()) {
    assert.ok(HERO_PROJECTS[id], id);
    assert.ok(inPublic(`hero/screens/${image}.webp`), image);
    used.add(id);
  }
  for (const [id, p] of Object.entries(HERO_PROJECTS)) {
    assert.ok(used.has(id), `${id} is not on the ring`);
    for (const lang of ["en", "ar"]) assert.ok(p.name[lang] && p.kind[lang], `${id} ${lang}`);
    assert.ok(Boolean(p.to) !== Boolean(p.href), `${id} needs one of to / href`);
    if (p.to) assert.ok(CASES.some((c) => p.to === `/work/${c.id}`), p.to);
    else assert.match(p.href, /^https:\/\//);
  }
  for (const k of ["src", "small", "front", "robot", "robotSmall", "lightLeft", "lightRight"]) assert.ok(inPublic(PORTRAIT[k]), PORTRAIT[k]);
});

test("an address that moved leads to a page that exists", () => {
  const { redirects } = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
  const paths = ["en", "ar"].flatMap((lang) => pages(lang).map((p) => localize(p.path, lang)));
  const oldHosts = redirects.filter((r) => r.has);
  for (const { has, destination } of oldHosts) {
    // Vercel's own address, so links already sent out don't depend on the free is-a.dev service.
    assert.equal(destination, "https://youssefmoharm.vercel.app/:path");
    const live = [new URL(SITE).host, new URL(destination).host];
    assert.ok(has.every((h) => h.type === "host" && !live.includes(h.value)), "a live address must not redirect");
  }
  for (const { source, destination } of redirects.filter((r) => !r.has)) {
    assert.ok(paths.includes(destination), destination);
    assert.ok(!paths.includes(source), `${source} would hide a real page`);
  }
});

test("the drawn cursor sits above every pop-up", () => {
  const read = (f) => readFileSync(join(root, "src/components", f), "utf8");
  const layers = (f) => [...read(f).matchAll(/\bz-\[(\d+)\]/g)].map((m) => Number(m[1]));
  const cursor = Math.max(...layers("Cursor.jsx"));
  const popups = readdirSync(join(root, "src/components")).filter((f) => f.endsWith(".jsx") && read(f).includes('role="dialog"'));
  assert.ok(popups.length > 0);
  for (const f of popups) assert.ok(cursor > Math.max(...layers(f)), f);
});
