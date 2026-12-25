import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Arrow } from "../components/Header";
import { Fade, Title } from "../components/Reveal";
import Guard from "../components/Guard";
import { part } from "../lib/retry";
import { PROJECTS } from "../data/portfolioData";
import { PROJECTS_AR } from "../data/ar";
import { caseById } from "../data/cases";
import { usePrefs } from "../lib/prefs";
import { Link } from "../lib/router";
import { PLACES } from "../lib/worldPlaces";

const WorldScene = part(() => import("../components/WorldScene"));

/** A small island where every building is a project. */
export default function World() {
  const { t, lang, theme } = usePrefs();
  const still = useReducedMotion();
  const stage = useRef(null);
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState(false);
  const [id, setId] = useState(PLACES[0]);
  const names = useMemo(() => Object.fromEntries(PLACES.map((x) => [x, t(`world.${x}`)])), [t]);

  // load the 3D scene only when the visitor is getting close
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: "600px 0px" });
    io.observe(stage.current);
    return () => io.disconnect();
  }, []);

  const base = PROJECTS.find((p) => p.id === id);
  const p = lang === "ar" ? { ...base, ...PROJECTS_AR[id] } : base;
  const at = PLACES.indexOf(id);
  const go = (d) => setId(PLACES[(at + d + PLACES.length) % PLACES.length]);
  const hasCase = !!caseById(id);
  const step = "grid h-11 w-11 place-items-center rounded-full border border-ink/20 text-ink/80 transition hover:border-ink/50 hover:text-ink";

  return (
    <section id="world" data-field="dust" className="relative py-16 md:py-20">
      <div className="shell">
        <Title top={t("world.top")} bottom={t("world.bottom")} />
        <Fade delay={0.1}>
          <p className="mt-5 max-w-[36rem] font-display text-[17px] leading-relaxed text-ink/80">{t("world.sub")}</p>
        </Fade>

        <div className="relative mt-6 lg:grid lg:grid-cols-[1fr_340px] lg:items-center lg:gap-6">
          <div ref={stage} className={`relative -mx-6 md:mx-0 ${failed ? "py-10" : "h-[min(86vw,440px)] md:h-[min(76vh,660px)]"}`}>
            {near && !failed && (
              <Guard onFail={() => setFailed(true)}>
                <Suspense fallback={null}>
                  <WorldScene selected={id} onSelect={setId} names={names} theme={theme} still={!!still} onFail={() => setFailed(true)} />
                </Suspense>
              </Guard>
            )}
            {failed && (
              <ul className="flex flex-wrap content-center justify-center gap-3 px-6">
                {PLACES.map((x) => (
                  <li key={x}>
                    <button type="button" aria-pressed={x === id} onClick={() => setId(x)} className={`rounded-full border px-4 py-2 font-display text-[14px] text-ink ${x === id ? "border-accent bg-accent/10" : "border-ink/20"}`}>
                      {names[x]}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="glass glow-edge rounded-3xl p-5 md:p-6">
            <img src={p.shot} alt={t("work.screenshot", { name: p.title })} loading="lazy" className="toned mb-5 hidden aspect-[16/9] w-full rounded-xl object-cover object-top lg:block" />
            <div aria-live="polite" className="lg:min-h-[168px]">
              <p className="eyebrow !text-[10px]">{p.discipline}</p>
              <h3 className="mt-3 font-display text-[1.2rem] font-semibold leading-snug text-ink">{p.title}</h3>
              <p className="mt-2 font-display text-[14px] font-medium leading-snug text-accent">{p.result}</p>
              {p.credit && <p className="mt-2 text-[13px] text-ink/70">{p.credit}</p>}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              {hasCase && (
                <Link to={`/work/${id}`} className="btn-grad !px-5 !py-2.5 !text-[14px]">
                  {t("world.open")} <Arrow className="h-3.5 w-3.5" />
                </Link>
              )}
              <a href={p.demo} target="_blank" rel="noopener noreferrer" className={hasCase ? "group inline-flex items-center gap-2 font-display text-[14px] text-ink" : "btn-grad !px-5 !py-2.5 !text-[14px]"}>
                {t("work.demo")} <Arrow className="h-3.5 w-3.5" />
              </a>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4">
              <button type="button" onClick={() => go(-1)} aria-label={t("world.prev")} className={step}>
                <span className="mirror inline-block">←</span>
              </button>
              <p dir="ltr" className="font-mono text-[12px] text-ink/60">
                {at + 1} / {PLACES.length}
              </p>
              <button type="button" onClick={() => go(1)} aria-label={t("world.next")} className={step}>
                <span className="mirror inline-block">→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
