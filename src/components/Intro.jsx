import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { introShouldPlay, loadCritical, markIntroDone } from "../lib/intro";
import { currentPath } from "../lib/router";
import { HERO_CRITICAL, robotFile } from "../data/heroScreens";
import { createCodeIntro, logoBox } from "../lib/codeIntro";
import { usePrefs } from "../lib/prefs";
import Logo from "./Logo";

const GIVE_UP = 3500; // ms after which the page opens even if something is still loading
const HOME = 900; // ms the logo takes to reach its place in the header
const SKIP = ["pointerdown", "keydown", "wheel", "touchmove"];
const NOISE = "<>/{}[]=+*01#";

/* Latin letters settle from left to right; Arabic ones join up, so they are left alone. */
function settle(text, q) {
  const n = q * (text.length + 1);
  return [...text].map((c, i) => (c === " " || i < n ? c : NOISE[(i * 7 + Math.floor(q * 40)) % NOISE.length])).join("");
}

/* First-visit curtain: code types itself across the screen, its characters fly
   together into the logo as the first screen's pictures and fonts arrive, and
   the logo then moves to its place in the header while the screen breaks up.
   Any click, key or scroll goes straight to the page. */
export default function Intro() {
  const { t, lang } = usePrefs();
  const [show, setShow] = useState(introShouldPlay);
  const [leaving, setLeaving] = useState(false);
  const [box] = useState(() => (show ? logoBox(window.innerWidth, window.innerHeight) : null));
  const canvas = useRef(null);
  const mark = useRef(null);
  const bar = useRef(null);
  const count = useRef(null);
  const word = useRef(null);
  const text = useRef({});

  useEffect(() => {
    text.current = { loading: t("intro.loading"), name: t("intro.name"), joined: lang === "ar" };
  }, [t, lang]);

  // before the first paint, so the page never shows without its curtain
  useLayoutEffect(() => {
    if (!show) return;
    const root = document.documentElement;
    const css = getComputedStyle(root);
    const tone = (name) => css.getPropertyValue(name).trim();
    const width = window.innerWidth;
    const intro = createCodeIntro(canvas.current, {
      w: width,
      h: window.innerHeight,
      dpr: Math.min(2, window.devicePixelRatio || 1),
      ink: tone("--ink"),
      accent: tone("--accent"),
      soft: tone("--accent-soft"),
      night: tone("--night"),
    });
    root.style.overflow = "hidden";
    let raf = 0;
    let start = 0;
    let last = 0;
    let real = 0;
    let alive = true;
    let left = false;
    let seat = null; // the header's own logo, hidden until this one lands on it
    let move = null;
    loadCritical(currentPath() === "/" ? [...HERO_CRITICAL, { src: robotFile() }] : [], (f) => (real = f));

    const leave = () => {
      if (left) return;
      left = true;
      setLeaving(true);
      intro.breakUp();
      root.style.overflow = "";
      markIntroDone();
      const el = mark.current;
      el.style.opacity = 1;
      seat = document.querySelector("header a svg");
      if (!seat) return;
      const a = el.getBoundingClientRect();
      const b = seat.getBoundingClientRect();
      // the bar can be dark over a light page: take on its colours on the way
      el.dataset.theme = seat.closest("[data-theme]")?.dataset.theme || "dark";
      seat.style.visibility = "hidden";
      move = el.animate(
        [{ transform: "none" }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width})` }],
        { duration: HOME, easing: "cubic-bezier(0.7, 0, 0.2, 1)", fill: "forwards" }
      );
    };

    const tick = (now) => {
      start ||= now;
      // a slow frame delays the animation instead of cutting a piece out of it
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      const phase = intro.step(dt, now - start > GIVE_UP ? 1 : real);
      if (phase === "ready") leave();
      if (!left) {
        const share = intro.share();
        const { loading, name, joined } = text.current;
        bar.current.style.transform = `scaleX(${share})`;
        count.current.textContent = String(Math.round(share * 100)).padStart(3, "0");
        word.current.textContent = share < 0.2 ? loading : joined ? name : settle(name, (share - 0.2) / 0.8);
      }
      if (phase === "gone" && (!move || move.playState === "finished")) setShow(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame((now) => alive && tick(now));

    const onResize = () => window.innerWidth !== width && leave();
    SKIP.forEach((e) => window.addEventListener(e, leave, { passive: true }));
    window.addEventListener("resize", onResize);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      SKIP.forEach((e) => window.removeEventListener(e, leave));
      window.removeEventListener("resize", onResize);
      root.style.overflow = "";
      if (seat) seat.style.visibility = "";
    };
  }, [show]);

  if (!show) return null;

  return (
    <div aria-hidden className={`fixed inset-0 z-[120] overflow-hidden ${leaving ? "pointer-events-none" : "bg-night"}`}>
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
      <div
        ref={mark}
        className="absolute origin-top-left text-ink opacity-0 will-change-transform [transition:color_500ms] [&_path]:[transition:stroke_500ms]"
        style={{ left: box.x, top: box.y, width: box.width, height: box.height }}
      >
        <Logo className="block h-full w-full" />
      </div>
      <div
        className={`absolute left-1/2 flex -translate-x-1/2 flex-col items-center transition-opacity duration-150 ${leaving ? "opacity-0" : ""}`}
        style={{ top: box.y + box.height + 44, width: box.width }}
      >
        <div dir="ltr" className="flex w-full items-center gap-4">
          <div className="h-px flex-1 bg-ink/15">
            <div ref={bar} className="h-px origin-left scale-x-0 bg-accent" />
          </div>
          <span ref={count} className="font-mono text-[13px] tabular-nums text-ink/70">
            000
          </span>
        </div>
        <p ref={word} className="mt-4 whitespace-nowrap font-mono text-[12px] uppercase tracking-[0.3em] text-ink/70 rtl:font-display rtl:text-sm rtl:tracking-normal">
          {t("intro.loading")}
        </p>
      </div>
      <p
        className={`absolute bottom-[max(2rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-night/85 px-4 py-2 font-display text-[13px] text-ink/70 transition-opacity duration-150 ${leaving ? "opacity-0" : ""}`}
      >
        {t("intro.skip")}
      </p>
    </div>
  );
}
