import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Arrow } from "../components/Header";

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

export default function Hero({ scrollTo }) {
  const reduce = useReducedMotion();
  const time = useCairoTime();
  const rise = (d) => ({
    initial: reduce ? false : { opacity: 0, y: 40, filter: "blur(8px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 1.3, ease: EASE, delay: d },
  });

  return (
    <section id="home" data-field="ring" data-field-x="0.04" data-field-y="0.02" data-field-scale="0.9" className="relative flex min-h-[100svh] flex-col">
      <div className="shell relative flex flex-1 flex-col justify-end pb-28 pt-36 md:pb-32">
        <h1 className="sr-only">Youssef Moharm, AI engineer</h1>
        <motion.p {...rise(0.2)} className="eyebrow mb-6">
          Youssef Moharm · AI Engineer
        </motion.p>
        <motion.p
          {...rise(0.35)}
          aria-hidden
          className="font-display text-[clamp(3rem,8.4vw,7.4rem)] font-semibold leading-[0.98] tracking-[-0.025em]"
        >
          <span className="grad-text">Models</span> &amp; guardrails
        </motion.p>
        <motion.p
          {...rise(0.5)}
          className="mt-3 font-display text-[clamp(1.55rem,3.3vw,2.9rem)] font-light leading-[1.1] tracking-[-0.01em] text-white/70"
        >
          AI that is checked before it ships.
        </motion.p>
        <motion.p {...rise(0.65)} className="mt-8 max-w-[33rem] text-[17px] leading-[1.75] text-white/75">
          I build language-model systems over real databases, NLP pipelines and classical machine learning that keeps
          working once it leaves the notebook.
        </motion.p>
        <motion.div {...rise(0.8)} className="mt-10 flex flex-wrap items-center gap-4">
          <a href="#contact" onClick={(e) => (e.preventDefault(), scrollTo("#contact"))} className="btn-grad group">
            Let’s talk
            <Arrow className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
          <a href="/Youssef-Moharm-resume.pdf" target="_blank" rel="noopener noreferrer" className="btn-ghost">
            Résumé
          </a>
        </motion.div>

        {/* status card, bottom right */}
        <motion.div
          {...rise(1)}
          className="glass glow-edge mt-14 w-fit rounded-2xl px-6 py-5 md:absolute md:bottom-32 md:right-14 md:mt-0"
        >
          <p className="flex items-center gap-3 font-display text-[15px] text-white">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-ok" />
            </span>
            Open to AI / ML roles
          </p>
          <p className="mt-2 font-display text-[12px] uppercase tracking-[0.24em] text-white/50">
            Alexandria · {time} local
          </p>
        </motion.div>
      </div>

      {/* scroll cue */}
      <div aria-hidden className="absolute bottom-0 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-4 md:flex">
        <span className="font-display text-[11px] tracking-[0.4em] text-white/55">SCROLL</span>
        <span className="relative block h-16 w-px overflow-hidden bg-white/10">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[drip_2.2s_cubic-bezier(0.65,0,0.35,1)_infinite] bg-gradient-to-b from-transparent to-cyan" />
        </span>
      </div>
    </section>
  );
}
