import { useEffect } from "react";

export const SITE = "https://youssefmoharm.dev";

function set(selector, attr, value) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(selector.startsWith("link") ? "link" : "meta");
    const m = selector.match(/\[(\w+(?::\w+)?)="([^"]+)"\]/);
    if (m) el.setAttribute(m[1], m[2]);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

/** Keeps the document title, description, canonical URL and social tags in step with the page. */
export function useMeta(meta) {
  useEffect(() => {
    if (!meta) return;
    const { title, description, path = "/", type = "website", image = "/og-image.png" } = meta;
    document.title = title;
    set('meta[name="description"]', "content", description);
    set('link[rel="canonical"]', "href", SITE + path);
    set('meta[property="og:title"]', "content", title);
    set('meta[property="og:description"]', "content", description);
    set('meta[property="og:url"]', "content", SITE + path);
    set('meta[property="og:type"]', "content", type);
    set('meta[property="og:image"]', "content", SITE + image);
    set('meta[name="twitter:title"]', "content", title);
    set('meta[name="twitter:description"]', "content", description);
    set('meta[name="twitter:image"]', "content", SITE + image);
  }, [meta?.title, meta?.description, meta?.path]); // eslint-disable-line react-hooks/exhaustive-deps
}
