import { useRef } from "react";
import { motion, useScroll } from "framer-motion";
import { Fade, Title } from "../components/Reveal";
import { EXPERIENCE } from "../data/portfolioData";

const KIND = { work: "Work", training: "Training", community: "Community", education: "Education" };

export default function Experience() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });

  return (
    <section id="experience" data-field="dust" className="relative py-28 md:py-40">
      <div className="shell">
        <div className="grid gap-10 md:grid-cols-[1fr_1.6fr]">
          <div className="md:sticky md:top-36 md:self-start">
            <Title top="Where I’ve" bottom="been" />
            <Fade delay={0.1}>
              <p className="mt-6 max-w-sm font-display text-[17px] leading-relaxed text-white/75">
                Work, training and community roles that shaped how I build.
              </p>
            </Fade>
          </div>

          <ol ref={ref} className="relative pl-8 md:pl-12">
            <span aria-hidden className="absolute left-[3px] top-2 bottom-2 w-px bg-white/10" />
            <motion.span
              aria-hidden
              style={{ scaleY: scrollYProgress }}
              className="absolute left-[3px] top-2 bottom-2 w-px origin-top bg-gradient-to-b from-violet via-azure to-cyan"
            />
            {EXPERIENCE.map((e, i) => (
              <Fade as="li" key={e.title} delay={0.05 * i} className="relative pb-14 last:pb-0">
                <span aria-hidden className="absolute -left-8 top-2 h-[7px] w-[7px] rounded-full bg-cyan shadow-[0_0_14px_3px_rgba(34,199,232,0.6)] md:-left-12" />
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-display text-[12px] uppercase tracking-[0.22em] text-white/50">
                  <span className="text-cyan">{KIND[e.type]}</span>
                  <span>{e.period}</span>
                  <span>{e.location}</span>
                </div>
                <h3 className="mt-3 font-display text-[clamp(1.35rem,2.2vw,1.8rem)] font-semibold leading-tight text-white">{e.title}</h3>
                <p className="mt-1 font-display text-[16px] text-white/70">{e.org}</p>
                <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-white/65">{e.description}</p>
                <ul className="mt-4 max-w-2xl space-y-2">
                  {e.points.map((p) => (
                    <li key={p} className="flex gap-3 text-[14px] leading-relaxed text-white/55">
                      <span className="mt-[9px] h-px w-3 shrink-0 bg-cyan/60" aria-hidden />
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
