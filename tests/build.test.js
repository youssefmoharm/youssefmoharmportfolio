/* Checks the finished site, so run `npm run build` first. */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { SITE, localize, pages } from "../src/lib/site.js";

const dist = new URL("../dist/", import.meta.url).pathname;
const skip = !existsSync(`${dist}404.html`) && "run npm run build first";

test("each page ships its own preview tags", { skip }, () => {
  for (const lang of ["en", "ar"])
    for (const p of pages(lang)) {
      const url = localize(p.path, lang);
      const html = readFileSync(dist + (url === "/" ? "index.html" : `${url.slice(1)}.html`), "utf8");
      assert.ok(html.includes(`<link rel="canonical" href="${SITE + url}"`), url);
      assert.ok(html.includes(`<html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}">`), url);
      assert.equal(html.match(/<title>/g).length, 1);
      assert.equal(html.match(/property="og:title"/g).length, 1);
    }
});

test("the 404 page stays out of search and the dead domain is gone", { skip }, () => {
  assert.match(readFileSync(`${dist}404.html`, "utf8"), /noindex/);
  for (const f of ["index.html", "sitemap.xml", "robots.txt"]) assert.ok(!readFileSync(dist + f, "utf8").includes("youssefmoharm.dev"), f);
});
