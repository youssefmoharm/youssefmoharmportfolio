import { lazy } from "react";

/*
 * Vercel's traffic protection sometimes refuses single files of a visit, and
 * weak connections drop them. A second try usually gets them.
 */
const WAITS = [1500, 5000];

/** Like React.lazy, with two more tries. Render it inside a <Guard>. */
export function part(load) {
  const attempt = (n) =>
    load().catch((error) => {
      if (n >= WAITS.length) throw error;
      return new Promise((again) => setTimeout(again, WAITS[n])).then(() => attempt(n + 1));
    });
  return lazy(() => attempt(0));
}

/** Asks again for every picture that did not load, and marks it as missing until
    it does. Returns a function that stops it. */
export function retryImages() {
  const tries = new WeakMap();
  const again = (img) => {
    img.dataset.missing = "";
    const n = tries.get(img) ?? 0;
    if (n >= WAITS.length) return;
    tries.set(img, n + 1);
    const src = img.src;
    setTimeout(() => img.isConnected && img.src === src && (img.src = src), WAITS[n]);
  };
  const onError = (e) => e.target instanceof HTMLImageElement && again(e.target);
  const onLoad = (e) => e.target instanceof HTMLImageElement && delete e.target.dataset.missing;
  document.addEventListener("error", onError, true);
  document.addEventListener("load", onLoad, true);
  // the ones that failed before this ran
  for (const img of document.images) if (img.complete && img.currentSrc && !img.naturalWidth) again(img);
  return () => {
    document.removeEventListener("error", onError, true);
    document.removeEventListener("load", onLoad, true);
  };
}
