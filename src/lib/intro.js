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
