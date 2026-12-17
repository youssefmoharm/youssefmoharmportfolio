import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useIntroDone } from "../lib/intro";
import { Arrow } from "../components/Header";
import { usePrefs } from "../lib/prefs";
import QuickContact from "../components/QuickContact";

const EASE = [0.22, 1, 0.36, 1];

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

/* Headline that rises letter by letter (word by word in Arabic, where
   splitting letters would break the joined script). */
const STOPS = [
  [139, 92, 246],
  [91, 124, 247],
  [34, 199, 232],
];
function tone(f) {
  const x = Math.min(0.999, Math.max(0, f)) * (STOPS.length - 1);
  const a = STOPS[Math.floor(x)];
  const b = STOPS[Math.floor(x) + 1];
  const m = x - Math.floor(x);
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * m)).join(",")})`;
}

function Kinetic({ text, className = "", delay = 0, play, lang, gradient = false }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  const total = lang === "ar" ? words.length : text.replace(/ /g, "").length;
  let k = 0;
  return (
    <span className={"block " + className}>
      {words.map((w, wi) => {
        const parts = lang === "ar" ? [w] : [...w];
        return (
          <span key={wi} className="inline-block whitespace-nowrap">
            {parts.map((ch, ci) => {
              const i = k++;
              return (
                <span key={ci} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                  <motion.span
                    className="inline-block will-change-transform"
                    style={gradient ? { color: tone(total > 1 ? i / (total - 1) : 0) } : undefined}
                    initial={reduce ? false : { y: "115%", rotate: 10 }}
                    animate={play ? { y: "0%", rotate: 0 } : undefined}
                    transition={{ duration: 1.1, ease: EASE, delay: delay + i * 0.035 }}
                  >
                    {ch}
                  </motion.span>
                </span>
              );
            })}
            {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
          </span>
        );
      })}
    </span>
  );
}

/* Cycles through roles like a terminal typing them out. */
function Roles({ items, play }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [n, setN] = useState(reduce ? items[0].length : 0);
  const [del, setDel] = useState(false);
  useEffect(() => {
    if (!play || reduce) return;
    const word = items[i % items.length];
    let id;
    if (!del && n < word.length) id = setTimeout(() => setN(n + 1), 70);
    else if (!del) id = setTimeout(() => setDel(true), 1800);
    else if (n > 0) id = setTimeout(() => setN(n - 1), 40);
    else
      id = setTimeout(() => {
        setDel(false);
        setI(i + 1);
      }, 250);
    return () => clearTimeout(id);
  }, [play, reduce, items, i, n, del]);
  const word = items[i % items.length];
  return (
    <span aria-label={items.join(", ")}>
      <span aria-hidden>{word.slice(0, n)}</span>
      <span aria-hidden className="ms-1 inline-block w-[0.5ch] animate-pulse text-cyan">|</span>
    </span>
  );
}

export default function Hero({ go }) {
  const { t, lang } = usePrefs();
  const reduce = useReducedMotion();
  const time = useCairoTime();
  const play = useIntroDone();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const lift = useTransform(scrollYProgress, [0, 1], [0, -160]);
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const blur = useTransform(scrollYProgress, [0, 0.8], ["blur(0px)", "blur(10px)"]);
  const rise = (d) => ({
    initial: reduce ? false : { opacity: 0, y: 40, filter: "blur(8px)" },
    animate: play ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined,
    transition: { duration: 1.3, ease: EASE, delay: d },
  });

  return (
    <section id="home" data-field="brain" data-field-x="0.25" data-field-y="-0.05" data-field-scale="0.82" ref={ref} className="relative flex min-h-[100svh] flex-col">
      <motion.div
        style={reduce ? undefined : { y: lift, opacity: fade, filter: blur }}
        className="shell relative flex flex-1 flex-col justify-end pb-24 pt-32 md:pb-28"
      >
        <h1 className="sr-only">{t("hero.h1")}</h1>
        <motion.p {...rise(0.2)} className="eyebrow mb-6">
          {t("hero.eyebrow")}
        </motion.p>
        <p
          aria-hidden
          className="font-display text-[clamp(3rem,8vw,7.25rem)] font-semibold leading-[0.92] tracking-[-0.045em] rtl:leading-[1.15] rtl:tracking-normal"
        >
          <Kinetic text={t("hero.a")} gradient play={play} lang={lang} delay={0.1} />
          <Kinetic text={t("hero.b")} play={play} lang={lang} delay={0.3} />
        </p>
        <motion.p
          {...rise(0.7)}
          className="mt-6 font-display text-[clamp(1.4rem,2.6vw,2.4rem)] font-light leading-[1.1] tracking-[-0.01em] text-ink/70"
        >
          <Roles items={t("hero.roles").split("|")} play={play} />
        </motion.p>
        <motion.p {...rise(0.85)} className="mt-6 max-w-[33rem] text-[17px] leading-[1.75] text-ink/75">
          {t("hero.body")}
        </motion.p>
        <motion.div {...rise(1)} className="mt-9 flex flex-wrap items-center gap-4">
          <a href="/#work" onClick={(e) => (e.preventDefault(), go("work"))} className="btn-grad group">
            {t("hero.cta")}
            <Arrow className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
          <a href="/#contact" onClick={(e) => (e.preventDefault(), go("contact"))} className="btn-ghost">
            {t("hero.cta2")}
          </a>
          <a href="/Youssef-Moharm-resume.pdf" target="_blank" rel="noopener noreferrer" className="u-line font-display text-[15px] text-ink/75 hover:text-ink">
            {t("hero.viewCv")}
          </a>
        </motion.div>
        <motion.div {...rise(1.1)}>
          <QuickContact className="mt-6" />
        </motion.div>

        {/* status card, bottom right */}
        <motion.div
          {...rise(1.2)}
          className="glass glow-edge mt-14 w-fit rounded-2xl px-6 py-5 md:absolute md:bottom-32 md:end-14 md:mt-0"
        >
          <p className="flex items-center gap-3 font-display text-[15px] text-ink">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-ok" />
            </span>
            {t("hero.open")}
          </p>
          <p className="mt-2 font-display text-[12px] uppercase tracking-[0.24em] text-ink/50">
            {t("hero.local", { time })}
          </p>
        </motion.div>
      </motion.div>

      {/* scroll cue */}
      <div aria-hidden className="absolute bottom-0 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-4 md:flex">
        <span className="font-display text-[11px] tracking-[0.4em] text-ink/55">{t("scroll")}</span>
        <span className="relative block h-16 w-px overflow-hidden bg-ink/10">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[drip_2.2s_cubic-bezier(0.65,0,0.35,1)_infinite] bg-gradient-to-b from-transparent to-cyan" />
        </span>
      </div>
    </section>
  );
}
