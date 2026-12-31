import { useSyncExternalStore } from "react";

/* The intro curtain plays once per browser session; everything that animates
   on load waits for it via useIntroDone(). */

const KEY = "ym-intro";
const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function introShouldPlay() {
  try {
    return !reduce() && !sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
}

let done = typeof window === "undefined" ? true : !introShouldPlay();

export function markIntroDone() {
  done = true;
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {
    /* private mode */
  }
  window.dispatchEvent(new Event("ym:intro-done"));
}

function subscribe(cb) {
  window.addEventListener("ym:intro-done", cb);
  return () => window.removeEventListener("ym:intro-done", cb);
}

export function useIntroDone() {
  return useSyncExternalStore(subscribe, () => done, () => true);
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
