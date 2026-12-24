import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Fade, Title } from "../components/Reveal";
import { Arrow } from "../components/Header";
import { PROJECTS } from "../data/portfolioData";
import { PROJECTS_AR } from "../data/ar";
import { caseById } from "../data/cases";
import { usePrefs } from "../lib/prefs";
import { Link } from "../lib/router";

const byId = (id) => PROJECTS.find((p) => p.id === id);
const loc = (p, lang) => (lang === "ar" && PROJECTS_AR[p.id] ? { ...p, ...PROJECTS_AR[p.id] } : p);

function Frame({ src, alt, url, className = "" }) {
  return (
    <div className={`glass overflow-hidden rounded-2xl shadow-[0_40px_100px_-30px_rgba(0,0,0,0.8),0_0_80px_-30px_rgba(34,199,232,0.35)] ${className}`}>
      <div className="flex items-center gap-3 border-b border-ink/10 px-4 py-2.5">
        <div className="flex gap-1.5" aria-hidden>
          <span className="h-2 w-2 rounded-full bg-ink/20" />
          <span className="h-2 w-2 rounded-full bg-ink/20" />
          <span className="h-2 w-2 rounded-full bg-ink/20" />
        </div>
        <span className="truncate rounded-full bg-ink/5 px-3 py-0.5 font-mono text-[10.5px] text-ink/45">{url}</span>
      </div>
      <img src={src} alt={alt} loading="lazy" className="block aspect-[16/10] w-full object-cover" />
    </div>
  );
}

function Links({ project, live }) {
  const { t } = usePrefs();
  return (
    <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
      {caseById(project?.id) && (
        <Link to={`/work/${project.id}`} className="btn-grad group !px-6 !py-3 !text-[14px]">
          {t("work.case")}
          <Arrow className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      )}
      {live && (
        <a href={live} target="_blank" rel="noopener noreferrer" className="btn-grad group !px-6 !py-3 !text-[14px]">
          {t("work.live")}
          <Arrow className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      )}
      {project?.github && (
        <a href={project.github} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 font-display text-[15px] text-ink">
          <span className="u-line pb-0.5">{t("work.source")}</span>
          <Arrow className="h-3.5 w-3.5" />
        </a>
      )}
    </div>
  );
}

function Row({ field, top, bottom, text, stat, tech, visual, flip = false, children }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [90, -90]);
  const rotate = useTransform(scrollYProgress, [0, 0.5, 1], reduce ? [0, 0, 0] : [flip ? 5 : -5, 0, flip ? -3 : 3]);

  return (
    <article
      ref={ref}
      data-field={field}
      data-field-x={flip ? "-0.2" : "0.2"}
      data-field-scale="0.8"
      className="grid items-center gap-14 py-20 md:min-h-[100svh] md:grid-cols-2 md:gap-10"

    >
      <div className={flip ? "md:order-2 md:ps-10" : "md:pe-6"}>
        <Title top={top} bottom={bottom} as="h3" />
        <Fade delay={0.15}>
          <p className="mt-7 max-w-[32rem] font-display text-[clamp(1rem,1.35vw,1.15rem)] leading-[1.8] text-ink/85">{text}</p>
          {tech && (
            <ul className="mt-6 flex max-w-[32rem] flex-wrap gap-2">
              {tech.map((t) => (
                <li key={t} className="rounded-full border border-ink/15 px-3 py-1 font-mono text-[11px] text-ink/60">
                  {t}
                </li>
              ))}
            </ul>
          )}
          <p className="stat-line mt-8">{stat}</p>
          {children}
        </Fade>
      </div>
      <motion.div style={{ y, rotate }} className={`relative ${flip ? "md:order-1" : ""}`}>
        {visual}
      </motion.div>
    </article>
  );
}

const MORE = ["cyrkil-voice", "refuel-reach", "fraud-detection", "medical-diagnosis", "smart-city", "image-enhancer", "image-enhancement-web", "computer-network"];

function Carousel() {
  const { t, lang, dir: textDir } = usePrefs();
  const track = useRef(null);
  const nudge = (dir) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = (card?.offsetWidth || 360) + 24;
    el.scrollBy({ left: dir * step * (textDir === "rtl" ? -1 : 1), behavior: "smooth" });
  };

  return (
    <div data-field="wave" className="py-24 md:py-32">
      <div className="shell flex flex-wrap items-end justify-between gap-6">
        <div>
          <Title top={t("work.more.top")} bottom={t("work.more.bottom")} />
          <Fade delay={0.1}>
            <p className="mt-5 font-display text-[17px] text-ink/80">{t("work.more.sub")}</p>
          </Fade>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => nudge(-1)}
            aria-label={t("work.prev")}
            className="grid h-12 w-12 place-items-center rounded-full border border-ink/15 bg-ink/5 text-ink/70 transition hover:border-ink/40 hover:text-ink"
          >
            <span className="mirror inline-block">←</span>
          </button>
          <button
            type="button"
            onClick={() => nudge(1)}
            aria-label={t("work.next")}
            className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-r from-azure to-cyan text-white shadow-[0_8px_30px_-8px_rgba(34,199,232,0.8)] transition hover:brightness-110"
          >
            <span className="mirror inline-block">→</span>
          </button>
        </div>
      </div>

      <ul
        ref={track}
        className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-6 md:px-[max(3.5rem,calc((100vw-1320px)/2+3.5rem))]"
        data-lenis-prevent-wheel=""
      >
        {MORE.map((id, i) => {
          const p = loc(byId(id), lang);
          const hasCase = !!caseById(id);
          const Main = hasCase ? Link : "a";
          const mainProps = hasCase ? { to: `/work/${id}` } : { href: p.github, target: "_blank", rel: "noopener noreferrer" };
          return (
            <Fade as="li" key={id} delay={i * 0.06} className="w-[82vw] max-w-[400px] shrink-0 snap-start">
              <div className="glass group relative flex h-full flex-col overflow-hidden rounded-3xl transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-cyan/40">
                <div className="overflow-hidden">
                  <img
                    src={p.shot || `/project-covers/${id}.svg`}
                    alt={p.demo ? t("work.screenshot", { name: p.title }) : t("work.preview", { name: p.title })}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="eyebrow !text-[10px]">{p.discipline}</p>
                  <h4 className="mt-3 font-display text-xl font-semibold leading-snug text-ink">{p.title}</h4>
                  {p.result && (
                    <p className="mt-3 flex items-start gap-2 font-display text-[14px] font-medium leading-snug text-cyan">
                      <span aria-hidden className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full bg-cyan" />
                      {p.result}
                    </p>
                  )}
                  <p className="mt-3 line-clamp-3 text-[14px] leading-relaxed text-ink/60">{p.description}</p>
                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {p.tech.slice(0, 4).map((t) => (
                      <li key={t} className="rounded-full border border-ink/10 px-2.5 py-0.5 font-mono text-[10.5px] text-ink/50">
                        {t}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 pt-6 font-display text-[14px]">
                    {(hasCase || p.github) && (
                      <Main
                        {...mainProps}
                        className="inline-flex items-center gap-2 text-ink/80 after:absolute after:inset-0 after:content-[''] group-hover:text-cyan"
                      >
                        {hasCase ? t("work.case") : t("work.github")} <Arrow className="h-3 w-3" />
                      </Main>
                    )}
                    {p.demo && (
                      <a
                        href={p.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative z-10 inline-flex items-center gap-2 rounded-full border border-cyan/40 px-3 py-1 text-[13px] text-cyan transition hover:bg-cyan/10"
                      >
                        {t("work.demo")} <Arrow className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </Fade>
          );
        })}
      </ul>
    </div>
  );
}

export default function Work() {
  const { t } = usePrefs();
  const sql = byId("text-to-sql-platform");
  const news = byId("misinformation");
  const examly = byId("examly");
  const nerve = byId("nerve");

  return (
    <section id="work" className="relative">
      <div className="shell">
        <Row
          field="net"
          top={t("work.sql.top")}
          bottom={t("work.sql.bottom")}
          text={t("work.sql.text")}
          tech={["FastAPI", "PostgreSQL", "SQLGlot", "pgvector", "SQLAlchemy", "Docker"]}
          stat={t("work.sql.stat")}
          visual={<Frame src={sql.shot} alt="The live text-to-SQL workbench answering a question with the SQL it ran" url="iti-text-to-sql-platform.vercel.app" />}
        >
          <Links project={sql} live={sql.demo} />
        </Row>

        <Row
          flip
          field="sphere"
          top={t("work.news.top")}
          bottom={t("work.news.bottom")}
          text={t("work.news.text")}
          tech={["Scikit-learn", "TF-IDF", "PyTorch", "RoBERTa", "NLP"]}
          stat={t("work.news.stat")}
          visual={<Frame src={news.shot} alt="Second Read, the live misinformation detector, flagging an article as likely fake" url="second-read-youssef-moharm.vercel.app" />}
        >
          <Links project={news} live={news.demo} />
        </Row>

        <Row
          field="helix"
          top={t("work.prod.top")}
          bottom={t("work.prod.bottom")}
          text={t("work.prod.text")}
          stat={t("work.prod.stat")}
          visual={
            <div className="relative pb-16 md:pb-24">
              <Frame src={examly.shot} alt="Examly home page" url="examly.site" className="w-[88%]" />
              <Frame src={nerve.shot} alt="NERVE store collections" url="nerveey.shop" className="absolute bottom-0 end-0 w-[62%]" />
            </div>
          }
        >
          <div className="mt-9 flex flex-wrap gap-4">
            <a href={examly.demo} target="_blank" rel="noopener noreferrer" className="btn-grad group !px-6 !py-3 !text-[14px]">
              Examly <Arrow className="h-3.5 w-3.5" />
            </a>
            <a href={nerve.demo} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-6 !py-3 !text-[14px]">
              NERVE <Arrow className="h-3.5 w-3.5" />
            </a>
          </div>
        </Row>
      </div>

      <Carousel />
    </section>
  );
}
