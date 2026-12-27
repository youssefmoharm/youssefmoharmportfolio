import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { introShouldPlay, loadCritical, markIntroDone } from "../lib/intro";
import { currentPath } from "../lib/router";
import { HERO_CRITICAL, robotFile } from "../data/heroScreens";
import { M_STEMS, STROKE, Y_ARMS } from "../lib/monogram";
import { usePrefs } from "../lib/prefs";

const EASE = [0.76, 0, 0.24, 1];
const DRAW = 450; // shortest time, in ms, for the monogram to draw itself
const GIVE_UP = 3500; // ms after which the page opens even if something is still loading
const LIT = 200; // ms it glows once complete

// the monogram's strokes, in the order they are drawn, with where each starts and ends
const STROKES = [
  { d: M_STEMS[0], from: 0, to: 0.4, ink: "rgb(var(--ink))" },
  { d: M_STEMS[1], from: 0.15, to: 0.55, ink: "rgb(var(--ink))" },
  { d: Y_ARMS[0], from: 0.35, to: 1, ink: "url(#ym-intro-g)" },
  { d: Y_ARMS[1], from: 0.35, to: 0.8, ink: "url(#ym-intro-g)" },
];
const clamp = (v) => Math.min(1, Math.max(0, v));

/* First-visit curtain: the YM monogram draws itself as the first screen's
   pictures and fonts arrive (the number is the share that has really loaded),
   lights up with a glow and a sweep of light, then the panel lifts away. */
export default function Intro() {
  const { t } = usePrefs();
  const [show, setShow] = useState(introShouldPlay);
  const [p, setP] = useState(0);
  const [lit, setLit] = useState(false);
  const [loaded, setLoaded] = useState(0);
  const real = useRef(0);

  useEffect(() => {
    if (!show) return;
    document.documentElement.style.overflow = "hidden";
    let raf = 0;
    let timer = 0;
    let start = 0;
    let last = 0;
    let shown = 0;
    let alive = true;
    loadCritical(currentPath() === "/" ? [...HERO_CRITICAL, { src: robotFile() }] : [], (f) => {
      if (!alive) return;
      real.current = f;
      setLoaded(f);
    });
    const tick = (now) => {
      start ||= now;
      // the drawing follows what has loaded, no faster than DRAW allows
      const goal = now - start > GIVE_UP ? 1 : real.current;
      shown = Math.min(goal, shown + (last ? now - last : 0) / DRAW);
      last = now;
      setP(shown);
      if (shown < 1) raf = requestAnimationFrame(tick);
      else {
        setLit(true);
        timer = setTimeout(() => {
          setShow(false);
          document.documentElement.style.overflow = "";
          markIntroDone();
        }, LIT);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [show]);

  const n = Math.round(loaded * 100);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro"
          aria-hidden
          className="fixed inset-0 z-[120] grid place-items-center overflow-hidden bg-night"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          {/* soft light behind the mark that grows as it loads and blooms when lit */}
          <motion.div
            className="pointer-events-none absolute left-1/2 top-1/2 -ml-[35vmin] -mt-[35vmin] h-[70vmin] w-[70vmin] rounded-full"
            style={{
              background: "radial-gradient(circle, rgb(var(--accent-deep)/0.38) 0%, rgb(var(--accent)/0.14) 38%, transparent 68%)",
            }}
            animate={{ opacity: lit ? 1 : 0.15 + p * 0.45, scale: lit ? 1.25 : 0.7 + p * 0.3 }}
            transition={{ duration: lit ? 0.6 : 0.2, ease: "easeOut" }}
          />

          <div className="relative flex flex-col items-center">
            <motion.svg
              viewBox="-4 4 72 57"
              className="w-[clamp(9rem,26vmin,15rem)] overflow-visible"
              fill="none"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: lit ? 1.06 : 1 }}
              transition={{ duration: lit ? 0.45 : 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <defs>
                <linearGradient id="ym-intro-g" x1="11" y1="13" x2="53" y2="52" gradientUnits="userSpaceOnUse">
                  <stop stopColor="rgb(var(--accent-soft))" />
                  <stop offset="0.55" stopColor="rgb(var(--accent))" />
                  <stop offset="1" stopColor="rgb(var(--accent-deep))" />
                </linearGradient>
                <linearGradient id="ym-intro-shine" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#fff" stopOpacity="0" />
                  <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
                  <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
                <filter id="ym-intro-blur" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="3.2" />
                </filter>
                <mask id="ym-intro-mask">
                  {STROKES.map((s) => (
                    <path key={s.d} d={s.d} stroke="#fff" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" />
                  ))}
                </mask>
              </defs>

              {/* the faint track the strokes fill in */}
              <g className="text-ink" opacity="0.1">
                {STROKES.map((s) => (
                  <path key={`track-${s.d}`} d={s.d} stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" />
                ))}
              </g>

              {/* glow under the strokes: brightens as it loads, flares when lit */}
              <motion.g
                filter="url(#ym-intro-blur)"
                animate={{ opacity: lit ? [0.9, 1, 0.75] : 0.25 + p * 0.45 }}
                transition={{ duration: lit ? 0.7 : 0.2 }}
              >
                {STROKES.map((s) => (
                  <path
                    key={`glow-${s.d}`}
                    d={s.d}
                    pathLength="1"
                    stroke={s.ink}
                    strokeWidth={STROKE + 2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="1 1"
                    strokeDashoffset={1 - clamp((p - s.from) / (s.to - s.from))}
                  />
                ))}
              </motion.g>

              {/* the strokes themselves */}
              {STROKES.map((s) => {
                const q = clamp((p - s.from) / (s.to - s.from));
                return (
                  <path
                    key={`ink-${s.d}`}
                    d={s.d}
                    pathLength="1"
                    stroke={s.ink}
                    strokeWidth={STROKE}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="1 1"
                    strokeDashoffset={1 - q}
                    opacity={q > 0 ? 1 : 0}
                  />
                );
              })}

              {/* a sweep of light across the finished mark */}
              <g mask="url(#ym-intro-mask)">
                <motion.rect
                  y="4"
                  width="22"
                  height="57"
                  fill="url(#ym-intro-shine)"
                  initial={{ x: -30 }}
                  animate={{ x: lit ? 72 : -30 }}
                  transition={{ duration: lit ? 0.65 : 0, ease: [0.4, 0, 0.2, 1] }}
                />
              </g>
            </motion.svg>

            <div className="mt-10 flex w-[clamp(9rem,26vmin,15rem)] items-center gap-4">
              <div className="h-px flex-1 overflow-hidden bg-ink/10">
                <div className="h-px bg-gradient-to-r from-accent-soft via-accent-deep to-accent transition-[width] duration-200" style={{ width: `${n}%` }} />
              </div>
              <span className="font-mono text-[13px] tabular-nums text-ink/60">{String(n).padStart(3, "0")}</span>
            </div>
            <motion.p
              className="mt-4 font-display text-[11px] uppercase tracking-[0.42em] text-ink/45 rtl:tracking-normal"
              animate={{ opacity: lit ? 1 : 0.7 }}
            >
              {lit ? t("intro.name") : t("intro.loading")}
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
