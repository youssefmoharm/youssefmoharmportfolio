import { useSyncExternalStore } from "react";

/*
 * The opening, in order. "loading" is the curtain, "film" the android coming out
 * of the wall of plates, "title" and "cast" the moments in it when the words and
 * the project cards come in, and "done" the page as it stays. Everything that
 * animates on load asks useIntroAt() whether its moment has come.
 *
 * People see it once. After that, and with reduced motion, the page starts at
 * "done". Adding ?intro to the address plays it again.
 */
const ORDER = ["loading", "film", "title", "cast", "done"];
const KEY = "ym-intro";
const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function introShouldPlay() {
  try {
    if (reduce()) return false;
    return new URLSearchParams(window.location.search).has("intro") || !localStorage.getItem(KEY);
  } catch {
    return false;
  }
}

let stage = typeof window === "undefined" || !introShouldPlay() ? "done" : "loading";
const listeners = new Set();

/** Move on to a later stage; the opening never goes back. */
export function introTo(next) {
  if (ORDER.indexOf(next) <= ORDER.indexOf(stage)) return;
  stage = next;
  try {
    localStorage.setItem(KEY, "1");
  } catch {
    /* private mode */
  }
  listeners.forEach((f) => f());
}

function subscribe(f) {
  listeners.add(f);
  return () => listeners.delete(f);
}

/** Whether the opening has reached `name`. */
export function useIntroAt(name) {
  return useSyncExternalStore(
    subscribe,
    () => ORDER.indexOf(stage) >= ORDER.indexOf(name),
    () => true
  );
}

/* Loads what the first screen needs and reports how much of it has arrived, as
   a real fraction. Each file counts once it is loaded and decoded, or once it
   fails: a missing picture must never hold the page. */
export function loadCritical(images, onProgress) {
  const jobs = [
    document.fonts?.ready ?? Promise.resolve(),
    ...images.map(({ src, srcSet, sizes }) => {
      const img = new Image();
      if (srcSet) Object.assign(img, { sizes, srcset: srcSet });
      img.src = src;
      return img.decode();
    }),
  ];
  let done = 0;
  jobs.forEach((j) => j.catch(() => {}).then(() => onProgress(++done / jobs.length)));
}
