import { useEffect, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import FloatingProjectScene from "../components/hero/FloatingProjectScene";
import HeroLighting from "../components/hero/HeroLighting";
import HeroParticles from "../components/hero/HeroParticles";
import { HeroActions, HeroFooter } from "../components/hero/HeroNavigation";
import Kinetic from "../components/hero/Kinetic";
import { AT, EASE, SPRING } from "../lib/heroMotion";
import { useIntroDone } from "../lib/intro";
import { usePrefs } from "../lib/prefs";
import "./hero.css";

/*
 * The opening scene: the person in the middle, their projects floating around
 * them in one 3D space. It is always dark, in both themes. The screens are
 * listed in src/data/heroScreens.js; the photo lives in public/hero.
 */
export default function CinematicHero({ go }) {
  const { t, lang } = usePrefs();
  const reduce = useReducedMotion();
  const play = useIntroDone();
  const ref = useRef(null);

  // mouse and scroll run on motion values, so neither re-renders anything
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const mx = useSpring(px, SPRING);
  const my = useSpring(py, SPRING);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const still = useMotionValue(0);
  const scroll = reduce ? still : scrollYProgress;
  const lift = useTransform(scroll, [0, 1], [0, -90]);
  const fade = useTransform(scroll, [0, 0.55], [1, 0]);
  const dim = useTransform(scroll, [0.35, 1], [0, 0.85]);

  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-away", !e.isIntersecting));
    io.observe(el);
    if (reduce || !matchMedia("(pointer: fine)").matches) return () => io.disconnect();
    const move = (e) => {
      px.set(e.clientX / window.innerWidth - 0.5);
      py.set(e.clientY / window.innerHeight - 0.5);
    };
    const leave = () => (px.set(0), py.set(0));
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    return () => {
      io.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [px, py, reduce]);

  const rise = (d) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: play ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.8, ease: EASE, delay: AT.words + d },
  });

  return (
    <>
      <section id="home" ref={ref} data-theme="dark" data-field="dust" data-field-cover className="hero">
        <HeroLighting />
        <HeroParticles mx={mx} my={my} />

        <motion.div className="hero-copy shell" style={{ y: lift, opacity: fade }}>
          <h1 className="sr-only">{t("hero.h1")}</h1>
          <div className="lg:flex lg:items-end lg:justify-between lg:gap-12">
            <div>
              <motion.p {...rise(0)} className="hero-titles">
                {t("hero.titles")
                  .split(" | ")
                  .map((x) => (
                    <span key={x}>{x}</span>
                  ))}
              </motion.p>
              <p aria-hidden className="hero-name">
                <Kinetic text={t("intro.name")} play={play} lang={lang} delay={AT.words + 0.05} />
              </p>
            </div>
            <div className="mt-5 max-w-[30rem] lg:mt-0 lg:w-[23rem] xl:w-[29rem] lg:shrink-0">
              <motion.p {...rise(0.25)} className="hero-headline">
                <span className="block lg:inline">{t("hero.head1")}</span>{" "}
                <span className="block text-ink/60 lg:inline">{t("hero.head2")}</span>
              </motion.p>
              <motion.p {...rise(0.35)} className="mt-3 text-[14.5px] leading-[1.65] text-ink/75">
                {t("hero.support")}
              </motion.p>
              <HeroActions go={go} play={play} />
            </div>
          </div>
          <HeroFooter play={play} />
        </motion.div>

        <FloatingProjectScene play={play} mx={mx} my={my} scroll={scroll} />
        <HeroLighting front />
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-[3] bg-night" style={{ opacity: dim }} />
      </section>
      {/* from the dark scene into the page, whichever theme it has */}
      <div aria-hidden className="h-40 bg-gradient-to-b from-[#080D18] to-transparent" />
    </>
  );
}
