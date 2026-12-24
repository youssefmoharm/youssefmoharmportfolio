/*
 * Every public page, in one place. Used by the router, the page metadata, the
 * build step that writes one HTML file per page, and the sitemap.
 * Plain JavaScript only: Node runs this file at build time.
 */
import { STRINGS } from "../i18n/strings.js";
import { CASES } from "../data/cases.js";
import { NOTES } from "../data/notes.js";

// Change this one line when a custom domain is connected.
export const SITE = "https://youssefmoharmportfolio.vercel.app";
export const LANGS = ["en", "ar"];

/** "/notes" -> "/ar/notes", "/#work" -> "/ar#work". English pages have no prefix. */
export function localize(to, lang) {
  if (lang !== "ar") return to;
  return to.startsWith("/#") ? `/ar${to.slice(1)}` : to === "/" ? "/ar" : `/ar${to}`;
}

export function parsePath(pathname) {
  const clean = pathname.replace(/\/+$/, "") || "/";
  const ar = clean === "/ar" || clean.startsWith("/ar/");
  return { lang: ar ? "ar" : "en", path: ar ? clean.slice(3) || "/" : clean };
}

/** Title and description for every page in one language. */
export function pages(lang) {
  const t = (k) => STRINGS[lang][k];
  const me = lang === "ar" ? "يوسف محرم" : "Youssef Moharm";
  return [
    { path: "/", title: `${me} · ${t("hero.role")}`, description: t("hero.body") },
    ...CASES.map((c) => ({ path: `/work/${c.id}`, title: `${c.title[lang]} · ${me}`, description: c.summary[lang], type: "article" })),
    { path: "/notes", title: `${t("notes.page.title")} · ${me}`, description: t("notes.sub") },
    ...NOTES.map((n) => ({ path: `/notes/${n.slug}`, title: `${n.title[lang]} · ${me}`, description: n.excerpt[lang], type: "article" })),
    { path: "/now", title: `${t("now.title")} · ${me}`, description: t("now.sub") },
    { path: "/uses", title: `${t("uses.title")} · ${me}`, description: t("uses.sub") },
    { path: "/lab", title: `${t("lab.title")} · ${me}`, description: t("lab.sub") },
  ];
}

export const pageMeta = (path, lang) => pages(lang).find((p) => p.path === path);
