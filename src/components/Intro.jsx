import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { introShouldPlay, markIntroDone } from "../lib/intro";
import { usePrefs } from "../lib/prefs";

const EASE = [0.76, 0, 0.24, 1];

/* First-visit curtain: a counter runs to 100 while the name rises, then the
   panel lifts away and the particles fly in behind it. */
export default function Intro() {
  const { t } = usePrefs();
  const [show, setShow] = useState(introShouldPlay);
  const [n, setN] = useState(0);
  const start = useRef(0);

  useEffect(() => {
    if (!show) return;
    document.documentElement.style.overflow = "hidden";
    let raf = 0;
    const tick = (now) => {
      if (!start.current) start.current = now;
      const p = Math.min(1, (now - start.current) / 1900);
      setN(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else
        setTimeout(() => {
          setShow(false);
          document.documentElement.style.overflow = "";
          markIntroDone();
        }, 250);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro"
          aria-hidden
          className="fixed inset-0 z-[120] flex flex-col justify-between overflow-hidden bg-night px-[6vw] py-[7vh]"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          transition={{ duration: 1.05, ease: EASE }}
        >
          <div className="flex items-center justify-between font-display text-[12px] uppercase tracking-[0.32em] text-ink/50">
            <span>{t("hero.eyebrow")}</span>
            <span>{t("intro.loading")}</span>
          </div>

          <div className="overflow-hidden">
            <motion.p
              initial={{ y: "110%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
              className="font-display text-[clamp(3.2rem,12vw,11rem)] font-semibold leading-[0.9] tracking-[-0.04em] text-ink"
            >
              {t("intro.name")}
            </motion.p>
          </div>

          <div className="flex items-end justify-between gap-6">
            <div className="h-px flex-1 bg-ink/10">
              <div className="h-px bg-gradient-to-r from-azure via-cyan to-violet" style={{ width: `${n}%` }} />
            </div>
            <span className="font-mono text-[clamp(3rem,8vw,6.5rem)] leading-none tabular-nums text-ink">
              {String(n).padStart(3, "0")}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
