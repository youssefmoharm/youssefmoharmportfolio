import { motion, useReducedMotion } from "framer-motion";
import { HERO_PROJECTS } from "../../data/heroScreens";
import { AT, EASE } from "../../lib/heroMotion";
import { usePrefs } from "../../lib/prefs";
import { Arrow } from "../Header";
import Kinetic from "./Kinetic";

/* A short strip of project names that drifts by. It is decoration: the same
   projects are links on the ring. */
function Ticker({ lang }) {
  const names = Object.values(HERO_PROJECTS).map((p) => p.name[lang]);
  return (
    <div aria-hidden className="hero-ticker" dir="ltr">
      <div>
        {[...names, ...names].map((n, i) => (
          <span key={i}>{n}</span>
        ))}
      </div>
    </div>
  );
}

/* The words of the first scene: headline at the side, name along the bottom. */
export default function HeroWords({ go, play, away }) {
  const { t, lang } = usePrefs();
  const reduce = useReducedMotion();
  const rise = (d) => ({
    initial: reduce ? false : { opacity: 0, y: 14 },
    animate: play ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.8, ease: EASE, delay: AT.words + d },
  });
  return (
    <div className="hero-words" data-away={away ? "" : undefined} inert={away || undefined}>
      <div className="hero-aside">
        <motion.div {...rise(0.1)}>
          <Ticker lang={lang} />
        </motion.div>
        <motion.p {...rise(0)} className="hero-headline">
          <span>{t("hero.head1")}</span> <span>{t("hero.head2")}</span>
        </motion.p>
        <motion.p {...rise(0.25)} className="hero-support">
          {t("hero.support")}
        </motion.p>
      </div>
      <div className="hero-foot">
        <p aria-hidden className="hero-name">
          <motion.span {...rise(0.3)} className="hero-role">
            {t("hero.role")}
          </motion.span>
          <Kinetic text={t("intro.name")} play={play} lang={lang} delay={AT.words + 0.05} />
        </p>
        <motion.div {...rise(0.55)} className="hero-pills">
          <a href="/#work" onClick={(e) => (e.preventDefault(), go("work"))} className="hero-pill group">
            {t("hero.cta")}
            <span>
              <Arrow className="h-3 w-3" />
            </span>
          </a>
          <a href="/Youssef-Moharm-resume.pdf" target="_blank" rel="noopener noreferrer" className="hero-cv u-line">
            {t("hero.viewCv")}
          </a>
        </motion.div>
      </div>
    </div>
  );
}
