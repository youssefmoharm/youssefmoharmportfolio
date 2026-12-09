import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Fade, Title } from "../components/Reveal";
import { SKILLS } from "../data/portfolioData";
import profileImg from "../assets/profile.jpg";

const FACTS = [
  { n: 500, suffix: "+", label: "Hours of AI / ML training at ITI" },
  { n: 500, suffix: "+", label: "Training datasets refined for Outlier AI" },
  { n: 150, suffix: "+", label: "Students reached through IEEE workshops" },
  { n: 2027, suffix: "", label: "B.Sc. Computer Science, AIU" },
];

function Count({ n, suffix }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? n : n > 1000 ? n - 6 : 0);
  useEffect(() => {
    if (!seen || reduce) return;
    const c = animate(n > 1000 ? n - 6 : 0, n, { duration: 1.6, ease: [0.22, 1, 0.36, 1], onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [seen, n, reduce]);
  return (
    <span ref={ref}>
      {v}
      {suffix}
    </span>
  );
}

export default function About() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-6%", "6%"]);

  return (
    <section id="about" ref={ref} data-field="ring" data-field-x="-0.24" data-field-scale="0.75" className="relative py-28 md:py-40">
      <div className="shell grid items-center gap-14 md:grid-cols-[0.9fr_1.1fr] md:gap-20">
        <Fade className="relative mx-auto w-full max-w-[420px]">
          <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-violet/30 via-azure/10 to-cyan/30 blur-3xl" aria-hidden />
          <div className="glass relative overflow-hidden rounded-[2rem] p-2">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.6rem]">
              <motion.img
                src={profileImg}
                alt="Youssef Moharm"
                style={{ y: imgY, scale: 1.7, transformOrigin: "50% 28%" }}
                className="absolute inset-0 h-full w-full object-cover object-[50%_28%]"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-transparent" />
              <p className="absolute bottom-4 left-5 font-display text-[12px] uppercase tracking-[0.28em] text-white/80">
                Alexandria, Egypt
              </p>
            </div>
          </div>
        </Fade>

        <div>
          <Title top="Engineer" bottom="first" />
          <Fade delay={0.15} className="mt-8 space-y-5 font-display text-[clamp(1rem,1.3vw,1.12rem)] leading-[1.85] text-white/85">
            <p>
              I’m Youssef, a Computer Science student at Alamein International University, graduating in 2027. I treat every
              course as a reason to build something that works end to end, not just to hand in an assignment.
            </p>
            <p className="text-white/65">
              Alongside university I completed ITI’s six-month AI and machine learning programme, refined training data for
              Outlier AI across vision, NLP and reasoning, and help run AI workshops at IEEE. I’m getting genuinely good at the
              unglamorous parts of ML engineering: data quality, evaluation and shipping something reliable.
            </p>
          </Fade>
          <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-white/10 pt-8">
            {FACTS.map((f, i) => (
              <Fade key={f.label} delay={0.1 + i * 0.07}>
                <p className="font-display text-[clamp(2rem,3.6vw,3rem)] font-bold leading-none text-white">
                  <Count n={f.n} suffix={f.suffix} />
                </p>
                <p className="mt-2 max-w-[13rem] text-[13px] leading-snug text-white/55">{f.label}</p>
              </Fade>
            ))}
          </div>
        </div>
      </div>

      {/* toolkit */}
      <div className="shell mt-28 md:mt-36">
        <Fade>
          <p className="eyebrow">Toolkit</p>
        </Fade>
        <div className="mt-8 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
          {SKILLS.map((g, i) => (
            <Fade key={g.category} delay={i * 0.06}>
              <p className="border-b border-white/10 pb-3 font-display text-[15px] font-semibold text-white">{g.category}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {g.items.map((s) => (
                  <li
                    key={s.name}
                    className={`rounded-full border px-3 py-1 text-[12.5px] ${
                      s.level === "Expert" ? "border-cyan/40 bg-cyan/10 text-white" : "border-white/15 text-white/60"
                    }`}
                  >
                    {s.name}
                  </li>
                ))}
              </ul>
            </Fade>
          ))}
        </div>
        <p className="mt-8 flex items-center gap-2 text-[12px] text-white/45">
          <span className="inline-block h-2.5 w-5 rounded-full border border-cyan/40 bg-cyan/10" aria-hidden /> Daily drivers
        </p>
      </div>
    </section>
  );
}
