import { Fade, Title } from "../components/Reveal";
import { USES } from "../data/now";
import { pick, usePrefs } from "../lib/prefs";
import { useMeta } from "../lib/meta";
import { Link } from "../lib/router";

export default function Uses() {
  const { t, lang } = usePrefs();
  useMeta({ title: `${t("uses.title")} · Youssef Moharm`, description: t("uses.sub"), path: "/uses" });
  return (
    <section data-field="net" data-field-x="0.32" data-field-scale="0.6" className="relative min-h-[100svh] pb-24 pt-40">
      <div className="shell">
        <Title as="h1" top={t("uses.top")} bottom={t("uses.bottom")} />
        <p className="mt-6 font-display text-[17px] text-ink/70">{t("uses.sub")}</p>
        <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {USES.map((g, i) => (
            <Fade key={g.group.en} delay={i * 0.06} className="glass rounded-3xl p-7 md:p-8">
              <h2 className="font-display text-[13px] uppercase tracking-[0.24em] text-cyan rtl:tracking-normal">{pick(g.group, lang)}</h2>
              <ul className="mt-5 flex flex-wrap gap-2" dir="ltr">
                {g.items.map((x) => (
                  <li key={x} className="rounded-full border border-ink/15 px-4 py-2 font-display text-[14px] text-ink/85">
                    {x}
                  </li>
                ))}
              </ul>
            </Fade>
          ))}
        </div>
        <p className="mt-12 text-[15px] text-ink/55">
          <Link to="/now" className="u-line text-ink">
            {t("now.title")}
          </Link>
        </p>
      </div>
    </section>
  );
}
