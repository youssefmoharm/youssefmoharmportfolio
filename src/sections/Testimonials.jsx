import { Fade, Title } from "../components/Reveal";
import { TESTIMONIALS } from "../data/testimonials";
import { pick, usePrefs } from "../lib/prefs";

export default function Testimonials() {
  const { t, lang } = usePrefs();
  if (!TESTIMONIALS.length) return null;
  return (
    <section id="kind-words" data-field="sphere" data-field-x="-0.3" data-field-scale="0.6" className="relative py-28 md:py-36">
      <div className="shell">
        <Title top={t("tst.top")} bottom={t("tst.bottom")} />
        <ul className="mt-14 grid gap-6 md:grid-cols-2">
          {TESTIMONIALS.map((x, i) => (
            <Fade as="li" key={x.name} delay={i * 0.08} className="glass glow-edge flex flex-col rounded-3xl p-8 md:p-10">
              <span aria-hidden className="font-display text-6xl leading-none text-accent/60">“</span>
              <blockquote className="mt-2 font-display text-[clamp(1.05rem,1.5vw,1.3rem)] leading-[1.7] text-ink/90">{pick(x.quote, lang)}</blockquote>
              <p className="mt-auto pt-8 font-display text-ink">
                {x.link ? (
                  <a href={x.link} target="_blank" rel="noopener noreferrer" className="u-line">
                    {x.name}
                  </a>
                ) : (
                  x.name
                )}
              </p>
              <p className="text-[14px] text-ink/55">{pick(x.role, lang)}</p>
            </Fade>
          ))}
        </ul>
      </div>
    </section>
  );
}
