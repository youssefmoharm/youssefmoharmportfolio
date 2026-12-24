/*
 * Runs after `vite build`. Writes one HTML file per page and language, so link
 * previews and search engines get the right title without running JavaScript.
 * Also writes 404.html (served with a real 404 status) and sitemap.xml.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { LANGS, SITE, localize, pages } from "../src/lib/site.js";

const dist = new URL("../dist/", import.meta.url).pathname;
const template = readFileSync(join(dist, "index.html"), "utf8");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// the homepage's portrait is the first thing to paint, so the browser fetches it early
const preload = `
    <link rel="preload" as="image" type="image/webp" href="/hero/portrait.webp" imagesrcset="/hero/portrait-sm.webp 640w, /hero/portrait.webp 1120w" imagesizes="(max-width: 1023px) 62svh, 88svh" fetchpriority="high" />`;

const head = (page, lang) => {
  const url = SITE + localize(page.path, lang);
  const title = esc(page.title);
  const description = esc(page.description);
  return `<title>${title}</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${url}" />
    <link rel="alternate" hreflang="en" href="${SITE + page.path}" />
    <link rel="alternate" hreflang="ar" href="${SITE + localize(page.path, "ar")}" />
    <link rel="alternate" hreflang="x-default" href="${SITE + page.path}" />
    <meta property="og:type" content="${page.type || "website"}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${SITE}/og-image.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${SITE}/og-image.png" />${page.path === "/" ? preload : ""}`;
};

const HEAD = /<!-- page-head -->[\s\S]*?<!-- \/page-head -->/;
if (!HEAD.test(template)) throw new Error("index.html lost its page-head markers");

const render = (tags, lang) =>
  template
    .replace(HEAD, () => tags)
    .replace('<html lang="en">', lang === "ar" ? '<html lang="ar" dir="rtl">' : '<html lang="en" dir="ltr">');

const write = (file, html) => {
  const out = join(dist, file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
};

const urls = [];
for (const lang of LANGS)
  for (const page of pages(lang)) {
    const url = localize(page.path, lang);
    write(url === "/" ? "index.html" : `${url.slice(1)}.html`, render(head(page, lang), lang));
    urls.push(SITE + url);
  }

write("404.html", render('<title>Page not found · Youssef Moharm</title>\n    <meta name="robots" content="noindex" />', "en"));
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`
);
console.log(`prerendered ${urls.length} pages`);
