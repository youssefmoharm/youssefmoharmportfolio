import { Fade, Title } from "../components/Reveal";
import { Arrow } from "../components/Header";
import { CASES, caseById } from "../data/cases";
import { PROJECTS } from "../data/portfolioData";
import { usePrefs, pick } from "../lib/prefs";
import ProjectDemo, { hasDemo } from "../sections/ProjectDemo";
import { Link } from "../lib/router";
import NotFound from "./NotFound";

function Heading({ n, children }) {
  return (
    <div className="flex items-baseline gap-4">
      <span className="font-mono text-[12px] text-accent">0{n}</span>
      <h2 className="font-display text-[clamp(1.5rem,2.6vw,2.1rem)] font-bold uppercase tracking-[0.01em] text-ink">{children}</h2>
    </div>
  );
}

export default function CaseStudy({ id }) {
  const { t, lang } = usePrefs();
  const c = caseById(id);
  if (!c) return <NotFound />;
  const idx = CASES.indexOf(c);
  const next = CASES[(idx + 1) % CASES.length];
  const demo = PROJECTS.find((p) => p.id === c.id)?.demo;
  const title = pick(c.title, lang).split(" ");
  const shift = hasDemo(c.id) ? 1 : 0; // the demo section takes number 3
  const half = Math.ceil(title.length / 2);

  return (
    <article className="relative">
      <header data-field="net" data-field-x="0.25" data-field-scale="0.7" className="shell pb-16 pt-36 md:pt-44">
        <Link to="/#work" className="font-display text-[14px] text-ink/60 hover:text-ink">
          <span className="mirror inline-block">←</span> {t("case.back")}
        </Link>
        <p className="eyebrow mt-10">{pick(c.role, lang)}</p>
        <Title as="h1" top={title.slice(0, half).join(" ")} bottom={title.slice(half).join(" ")} className="mt-4 max-w-4xl" />
        <Fade delay={0.15}>
          <p className="mt-8 max-w-3xl font-display text-[clamp(1.05rem,1.6vw,1.3rem)] leading-[1.75] text-ink/85">{pick(c.summary, lang)}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            {demo && (
              <a href={demo} target="_blank" rel="noopener noreferrer" className="btn-grad group">
                {t("work.demo")} <Arrow className="h-4 w-4" />
              </a>
            )}
            <a href={c.github} target="_blank" rel="noopener noreferrer" className={demo ? "btn-ghost group" : "btn-grad group"}>
              {t("work.source")} <Arrow className="h-4 w-4" />
            </a>
          </div>
        </Fade>
      </header>

      <div data-field="dust" className="shell">
        <Fade className="glass overflow-hidden rounded-3xl p-2">
          <img src={c.cover} alt={t(c.cover.includes("/project-shots/") ? "work.screenshot" : "work.diagram", { name: pick(c.title, lang) })} className="block w-full rounded-[1.25rem]" />
        </Fade>

        <section className="mt-24 grid gap-10 md:grid-cols-[280px_1fr]">
          <Heading n={1}>{t("case.problem")}</Heading>
          <Fade className="space-y-5 text-[17px] leading-[1.85] text-ink/80">
            {pick(c.problem, lang).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </Fade>
        </section>

        <section className="mt-24 grid gap-10 md:grid-cols-[280px_1fr]">
          <Heading n={2}>{t("case.approach")}</Heading>
          <ol className="relative space-y-10 border-s border-ink/10 ps-8">
            {c.steps.map((s, i) => (
              <Fade as="li" key={i} delay={i * 0.05} className="relative">
                <span aria-hidden className="absolute -start-[37px] top-1.5 h-[9px] w-[9px] rounded-full bg-accent shadow-[0_0_14px_3px_rgb(var(--accent)/0.55)]" />
                <h3 className="font-display text-[1.2rem] font-semibold text-ink">{pick(s.h, lang)}</h3>
                <p className="mt-2 text-[16px] leading-[1.8] text-ink/70">{pick(s.p, lang)}</p>
              </Fade>
            ))}
          </ol>
        </section>

        {hasDemo(c.id) && (
          <section className="mt-24">
            <Heading n={3}>{t("case.try")}</Heading>
            <div className="mt-10">
              <ProjectDemo id={c.id} />
            </div>
          </section>
        )}

        <section className="mt-24 grid gap-10 md:grid-cols-[280px_1fr]">
          <Heading n={3 + shift}>{t("case.metrics")}</Heading>
          <dl className="grid gap-4 sm:grid-cols-2">
            {c.metrics.map((m, i) => (
              <Fade key={i} delay={i * 0.06} className="glass glow-edge rounded-2xl p-6">
                <dd dir="ltr" className="text-start font-display text-[clamp(1.8rem,3.2vw,2.6rem)] font-bold leading-none grad-text rtl:text-end">
                  {m.v}
                </dd>
                <dt className="mt-3 text-[14px] leading-snug text-ink/60">{pick(m.l, lang)}</dt>
              </Fade>
            ))}
          </dl>
        </section>

        <section className="mt-24 grid gap-10 md:grid-cols-[280px_1fr]">
          <Heading n={4 + shift}>{t("case.lessons")}</Heading>
          <ul className="space-y-5">
            {pick(c.lessons, lang).map((l, i) => (
              <Fade as="li" key={l} delay={i * 0.06} className="flex gap-4 text-[17px] leading-[1.75] text-ink/80">
                <span className="mt-[13px] h-px w-5 shrink-0 bg-accent" aria-hidden />
                {l}
              </Fade>
            ))}
          </ul>
        </section>

        <section className="mt-24 grid gap-10 md:grid-cols-[280px_1fr]">
          <Heading n={5 + shift}>{t("case.stack")}</Heading>
          <ul className="flex flex-wrap gap-2">
            {c.stack.map((s) => (
              <li key={s} className="rounded-full border border-ink/15 px-4 py-1.5 font-mono text-[12.5px] text-ink/70">
                {s}
              </li>
            ))}
          </ul>
        </section>

        <Link
          to={`/work/${next.id}`}
          className="glass group mt-28 flex flex-wrap items-center justify-between gap-6 rounded-3xl p-8 transition hover:border-accent/40 md:p-12"
        >
          <span>
            <span className="eyebrow">{t("case.next")}</span>
            <span className="mt-3 block font-display text-[clamp(1.5rem,3vw,2.4rem)] font-bold text-ink group-hover:text-accent">{pick(next.title, lang)}</span>
          </span>
          <span className="grid h-14 w-14 place-items-center rounded-full bg-gradient-to-r from-accent-deep to-accent text-on-accent">
            <Arrow className="h-5 w-5" />
          </span>
        </Link>
      </div>
    </article>
  );
}
