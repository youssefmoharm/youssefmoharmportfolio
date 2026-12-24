import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Arrow } from "../Header";
import QuickContact from "../QuickContact";
import { usePrefs } from "../../lib/prefs";
import { AT, EASE } from "../../lib/heroMotion";

function useCairoTime() {
  const fmt = () =>
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Cairo" }).format(new Date());
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 30_000);
    return () => clearInterval(id);
  }, []);
  return t;
}

function useRise(play) {
  const reduce = useReducedMotion();
  return (d) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: play ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.8, ease: EASE, delay: AT.words + d },
  });
}

/* The two main actions. */
export function HeroActions({ go, play }) {
  const { t } = usePrefs();
  const rise = useRise(play);
  return (
    <motion.div {...rise(0.45)} className="mt-5 flex flex-wrap items-center gap-3">
      <a href="/#work" onClick={(e) => (e.preventDefault(), go("work"))} className="hero-btn group">
        {t("hero.cta")}
        <Arrow className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </a>
      <a href="/#contact" onClick={(e) => (e.preventDefault(), go("contact"))} className="hero-btn hero-btn-line">
        {t("hero.cta2")}
      </a>
    </motion.div>
  );
}

/* The quiet last line: availability, local time, and the four ways to reach me. */
export function HeroFooter({ play }) {
  const { t } = usePrefs();
  const time = useCairoTime();
  const rise = useRise(play);
  return (
    <motion.div {...rise(0.6)} className="mt-6 flex flex-col gap-5 border-t border-ink/10 pt-5 lg:flex-row lg:items-center lg:justify-between lg:gap-3">
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 font-display text-[13px] text-ink/80">
        <span className="flex items-center gap-3">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-ok" />
          </span>
          {t("hero.open")}
        </span>
        <span className="text-ink/55 lg:max-xl:hidden">{t("hero.local", { time })}</span>
      </p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 lg:max-xl:gap-x-3">
        <a href="/Youssef-Moharm-resume.pdf" target="_blank" rel="noopener noreferrer" className="u-line font-display text-[13px] text-ink/75 hover:text-ink">
          {t("hero.viewCv")}
        </a>
        <QuickContact compact />
      </div>
    </motion.div>
  );
}
