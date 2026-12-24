import { useEffect } from "react";
import { usePrefs } from "./prefs";
import { usePath } from "./router";
import { SITE, localize, pageMeta } from "./site";
import { STRINGS } from "../i18n/strings";

const set = (selector, attr, value) => document.head.querySelector(selector)?.setAttribute(attr, value);

/** Keeps the tab title and head tags right after in-page navigation. The first load already has them in its HTML. */
export function useMeta() {
  const { lang } = usePrefs();
  const path = usePath();
  useEffect(() => {
    const m = pageMeta(path, lang);
    if (!m) {
      document.title = `404 · ${STRINGS[lang]["case.missing"]}`;
      return;
    }
    const url = SITE + localize(path, lang);
    document.title = m.title;
    set('link[rel="canonical"]', "href", url);
    set('link[hreflang="en"]', "href", SITE + path);
    set('link[hreflang="ar"]', "href", SITE + localize(path, "ar"));
    set('link[hreflang="x-default"]', "href", SITE + path);
    set('meta[name="description"]', "content", m.description);
    for (const p of ["og", "twitter"]) {
      const attr = p === "og" ? "property" : "name";
      set(`meta[${attr}="${p}:title"]`, "content", m.title);
      set(`meta[${attr}="${p}:description"]`, "content", m.description);
    }
    set('meta[property="og:url"]', "content", url);
  }, [path, lang]);
}
