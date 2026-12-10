/* eslint-disable react-refresh/only-export-components */
import { useEffect, useState } from "react";

/* A very small pushState router: "/", "/work/:id", "/notes", "/notes/:slug". */

const listeners = new Set();

export function navigate(to) {
  if (to === window.location.pathname + window.location.hash) return;
  window.history.pushState(null, "", to);
  listeners.forEach((fn) => fn());
}

export function usePath() {
  const [path, setPath] = useState(() => window.location.pathname);
  useEffect(() => {
    const update = () => setPath(window.location.pathname);
    listeners.add(update);
    window.addEventListener("popstate", update);
    return () => {
      listeners.delete(update);
      window.removeEventListener("popstate", update);
    };
  }, []);
  return path;
}

export function matchRoute(path) {
  const p = path.replace(/\/+$/, "") || "/";
  let m;
  if ((m = p.match(/^\/work\/([\w-]+)$/))) return { name: "case", id: m[1] };
  if ((m = p.match(/^\/notes\/([\w-]+)$/))) return { name: "note", id: m[1] };
  if (p === "/notes") return { name: "notes" };
  if (p === "/now") return { name: "now" };
  if (p === "/uses") return { name: "uses" };
  if (p === "/") return { name: "home" };
  return { name: "missing" };
}

/** Internal link that changes the route without a page load. */
export function Link({ to, onClick, children, ...rest }) {
  return (
    <a
      href={to}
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
