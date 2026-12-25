import { useRef } from "react";
import { motion, useScroll } from "framer-motion";
import { Fade, Title } from "../components/Reveal";
import { EXPERIENCE } from "../data/portfolioData";
import { EXPERIENCE_AR } from "../data/ar";
import { usePrefs } from "../lib/prefs";

export default function Experience() {
  const { t, lang } = usePrefs();
  const list = EXPERIENCE.map((e, i) => (lang === "ar" ? { ...e, ...EXPERIENCE_AR[i] } : e));
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });

  return (
    <section id="experience" data-field="dust" className="relative py-16 md:py-20">
      <div className="shell">
        <div className="grid gap-10 md:grid-cols-[1fr_1.6fr]">
          <div className="md:sticky md:top-36 md:self-start">
            <Title top={t("exp.top")} bottom={t("exp.bottom")} />
            <Fade delay={0.1}>
              <p className="mt-6 max-w-sm font-display text-[17px] leading-relaxed text-ink/75">
                {t("exp.sub")}
              </p>
            </Fade>
          </div>

          <ol ref={ref} className="relative ps-8 md:ps-12">
            <span aria-hidden className="absolute start-[3px] top-2 bottom-2 w-px bg-ink/10" />
            <motion.span
              aria-hidden
              style={{ scaleY: scrollYProgress }}
              className="absolute start-[3px] top-2 bottom-2 w-px origin-top bg-gradient-to-b from-accent-soft via-accent-deep to-accent"
            />
            {list.map((e, i) => (
              <Fade as="li" key={i} delay={0.05 * i} className="relative pb-14 last:pb-0">
                <span aria-hidden className="absolute -start-8 top-2 h-[7px] w-[7px] rounded-full bg-accent shadow-[0_0_14px_3px_rgb(var(--accent)/0.6)] md:-start-12" />
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-display text-[12px] uppercase tracking-[0.22em] text-ink/50 rtl:tracking-normal">
                  <span className="text-accent">{t(`kind.${e.type}`)}</span>
                  <span>{e.period}</span>
                  <span>{e.location}</span>
                </div>
                <h3 className="mt-3 font-display text-[clamp(1.35rem,2.2vw,1.8rem)] font-semibold leading-tight text-ink">{e.title}</h3>
                <p className="mt-1 font-display text-[16px] text-ink/70">{e.org}</p>
                <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink/65">{e.description}</p>
                <ul className="mt-4 max-w-2xl space-y-2">
                  {e.points.map((p) => (
                    <li key={p} className="flex gap-3 text-[14px] leading-relaxed text-ink/55">
                      <span className="mt-[9px] h-px w-3 shrink-0 bg-accent/60" aria-hidden />
                      {p}
                    </li>
                  ))}
                </ul>
              </Fade>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
