import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Fade, Title } from "../components/Reveal";
import { PROJECTS, SKILLS } from "../data/portfolioData";
import profileImg from "../assets/profile.jpg";
import { usePrefs } from "../lib/prefs";
import { CATEGORY_AR, PROJECTS_AR } from "../data/ar";
import { caseById } from "../data/cases";
import { Link } from "../lib/router";

const FACTS = [
  { n: 500, suffix: "+", label: "fact.iti" },
  { n: 500, suffix: "+", label: "fact.outlier" },
  { n: 150, suffix: "+", label: "fact.ieee" },
  { n: 2027, suffix: "", label: "fact.degree" },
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

const PILL = "inline-block rounded-full border px-3 py-1 text-[13px]";

/* A skill with a project behind it links to the case study, or to the code. */
function Skill({ skill, lang }) {
  const p = PROJECTS.find((x) => x.id === skill.project);
  if (!p) return <span className={`${PILL} border-ink/15 text-ink/70`}><bdi dir="ltr">{skill.name}</bdi></span>;
  const props = {
    title: (lang === "ar" && PROJECTS_AR[p.id]?.title) || p.title,
    className: `${PILL} border-accent-deep/40 bg-accent-deep/10 text-ink/90 transition hover:border-accent`,
  };
  return caseById(p.id) ? (
    <Link to={`/work/${p.id}`} {...props}>
      <bdi dir="ltr">{skill.name}</bdi> <span aria-hidden>↗</span>
    </Link>
  ) : (
    <a href={p.github} target="_blank" rel="noopener noreferrer" {...props}>
      <bdi dir="ltr">{skill.name}</bdi> <span aria-hidden>↗</span>
    </a>
  );
}

export default function About() {
  const { t, lang } = usePrefs();
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-6%", "6%"]);

  return (
    <section id="about" ref={ref} data-field="ring" data-field-x="-0.24" data-field-scale="0.75" className="relative py-20 md:py-24">
      <div className="shell grid items-center gap-14 md:grid-cols-[0.9fr_1.1fr] md:gap-20">
        <Fade className="relative mx-auto w-full max-w-[420px]">
          <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-accent-soft/30 via-accent-deep/10 to-accent/30 blur-3xl" aria-hidden />
          <div className="glass relative overflow-hidden rounded-[2rem] p-2">
            <div className="toned relative aspect-[4/5] overflow-hidden rounded-[1.6rem]">
              <motion.img
                src={profileImg}
                alt="Youssef Moharm"
                style={{ y: imgY, scale: 1.7, transformOrigin: "50% 28%" }}
                className="absolute inset-0 h-full w-full object-cover object-[50%_28%]"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-transparent" />
              <p className="absolute bottom-4 start-5 font-display text-[12px] uppercase tracking-[0.28em] text-white/85 rtl:tracking-normal">
                {t("city")}
              </p>
            </div>
          </div>
        </Fade>

        <div>
          <Title top={t("about.top")} bottom={t("about.bottom")} />
          <Fade delay={0.15} className="mt-8 space-y-5 font-display text-[clamp(1rem,1.3vw,1.12rem)] leading-[1.85] text-ink/85">
            <p>{t("about.p1")}</p>
            <p className="text-ink/70">{t("about.p2")}</p>
            <p className="text-ink/70">{t("about.p3")}</p>
          </Fade>
          <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-ink/10 pt-8">
            {FACTS.map((f, i) => (
              <Fade key={f.label} delay={0.1 + i * 0.07}>
                <p className="font-display text-[clamp(2rem,3.6vw,3rem)] font-bold leading-none text-ink">
                  <Count n={f.n} suffix={f.suffix} />
                </p>
                <p className="mt-2 max-w-[13rem] text-[13px] leading-snug text-ink/55">{t(f.label)}</p>
              </Fade>
            ))}
          </div>
        </div>
      </div>

      {/* toolkit */}
      <div className="shell mt-16">
        <Fade>
          <p className="eyebrow">{t("about.toolkit")}</p>
          <p className="mt-3 max-w-[40rem] text-[15px] text-ink/60">{t("about.toolsub")}</p>
        </Fade>
        <div className="mt-8 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
          {SKILLS.map((g, i) => (
            <Fade key={g.category} delay={i * 0.06}>
              <p className="border-b border-ink/10 pb-3 font-display text-[15px] font-semibold text-ink">{lang === "ar" ? CATEGORY_AR[g.category] || g.category : g.category}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {g.items.map((s) => (
                  <li key={s.name}>
                    <Skill skill={s} lang={lang} />
                  </li>
                ))}
              </ul>
            </Fade>
          ))}
        </div>
      </div>
    </section>
  );
}
