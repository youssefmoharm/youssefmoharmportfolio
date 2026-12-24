/* eslint-disable react-refresh/only-export-components */
import { useSyncExternalStore } from "react";
import { localize, parsePath } from "./site";

/* A very small pushState router. Arabic pages live under /ar; every path the
   rest of the app sees has that prefix removed. */

const listeners = new Set();
const subscribe = (fn) => {
  listeners.add(fn);
  window.addEventListener("popstate", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("popstate", fn);
  };
};

export const currentLang = () => parsePath(window.location.pathname).lang;
export const currentPath = () => parsePath(window.location.pathname).path;
export const useLang = () => useSyncExternalStore(subscribe, currentLang);
export const usePath = () => useSyncExternalStore(subscribe, currentPath);

export function navigate(to, lang = currentLang()) {
  const url = localize(to, lang);
  if (url === window.location.pathname + window.location.hash) return;
  window.history.pushState(null, "", url);
  listeners.forEach((fn) => fn());
}

export function matchRoute(p) {
  let m;
  if ((m = p.match(/^\/work\/([\w-]+)$/))) return { name: "case", id: m[1] };
  if ((m = p.match(/^\/notes\/([\w-]+)$/))) return { name: "note", id: m[1] };
  if (p === "/") return { name: "home" };
  if (["/notes", "/now", "/uses", "/lab"].includes(p)) return { name: p.slice(1) };
  return { name: "missing" };
}

/** Internal link that changes the route without a page load. */
export function Link({ to, onClick, children, ...rest }) {
  const lang = useLang();
  return (
    <a
      href={localize(to, lang)}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        e.preventDefault();
        onClick?.(e);
        navigate(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
