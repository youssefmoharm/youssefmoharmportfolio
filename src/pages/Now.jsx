import { Fade, Title } from "../components/Reveal";
import { NOW } from "../data/now";
import { pick, usePrefs } from "../lib/prefs";
import { useMeta } from "../lib/meta";
import { Link } from "../lib/router";

export default function Now() {
  const { t, lang } = usePrefs();
  useMeta({ title: `${t("now.title")} · Youssef Moharm`, description: t("now.sub"), path: "/now" });
  return (
    <section data-field="sphere" data-field-x="0.3" data-field-scale="0.7" className="relative min-h-[100svh] pb-24 pt-40">
      <div className="shell max-w-[60rem]">
        <Title as="h1" top={t("now.top")} bottom={t("now.bottom")} />
        <p className="mt-6 font-display text-[17px] text-ink/70">
          {t("now.sub")} <span className="text-ink/45">· {t("now.updated", { d: NOW.updated })}</span>
        </p>
        <ol className="mt-14 space-y-4">
          {NOW.items.map((x, i) => (
            <Fade as="li" key={i} delay={i * 0.06} className="glass flex gap-6 rounded-2xl p-6 md:p-8">
              <span className="font-mono text-[13px] text-cyan">0{i + 1}</span>
              <p className="font-display text-[clamp(1.05rem,1.5vw,1.3rem)] leading-[1.6] text-ink/90">{pick(x, lang)}</p>
            </Fade>
          ))}
        </ol>
        <p className="mt-12 text-[15px] text-ink/55">
          {t("now.about")}{" "}
          <Link to="/uses" className="u-line text-ink">
            {t("uses.title")}
          </Link>
        </p>
      </div>
    </section>
  );
}
