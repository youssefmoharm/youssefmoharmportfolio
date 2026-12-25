import { Fade, Title } from "../components/Reveal";
import { Arrow } from "../components/Header";
import { NOTES } from "../data/notes";
import { usePrefs, pick } from "../lib/prefs";
import { Link } from "../lib/router";

export function NoteCard({ n, i = 0, as: Heading = "h3" }) {
  const { t, lang } = usePrefs();
  const date = new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(n.date));
  return (
    <Fade as="li" delay={i * 0.08}>
      <Link to={`/notes/${n.slug}`} className="glass group flex h-full flex-col rounded-3xl p-7 transition duration-500 hover:-translate-y-1 hover:border-accent/40 md:p-9">
        <p className="flex flex-wrap gap-x-4 font-display text-[12px] uppercase tracking-[0.2em] text-ink/45 rtl:tracking-normal">
          <span>{date}</span>
          <span>{t("notes.min", { n: n.minutes })}</span>
        </p>
        <Heading className="mt-5 font-display text-[clamp(1.4rem,2.2vw,1.9rem)] font-semibold leading-tight text-ink group-hover:text-accent">{pick(n.title, lang)}</Heading>
        <p className="mt-4 text-[15px] leading-relaxed text-ink/65">{pick(n.excerpt, lang)}</p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {n.tags.map((x) => (
            <li key={x} className="rounded-full border border-ink/15 px-3 py-1 font-mono text-[11px] text-ink/55">
              {x}
            </li>
          ))}
        </ul>
        <span className="mt-auto inline-flex items-center gap-2 pt-8 font-display text-[14px] text-ink/80 group-hover:text-accent">
          {t("notes.read")} <Arrow className="h-3 w-3" />
        </span>
      </Link>
    </Fade>
  );
}

export default function Notes() {
  const { t } = usePrefs();
  return (
    <section id="notes" data-field="helix" data-field-x="0.32" data-field-scale="0.6" className="relative py-16 md:py-20">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Title top={t("notes.top")} bottom={t("notes.bottom")} />
            <Fade delay={0.1}>
              <p className="mt-6 font-display text-[17px] text-ink/75">{t("notes.sub")}</p>
            </Fade>
          </div>
          <Link to="/notes" className="btn-ghost group">
            {t("notes.all")} <Arrow className="h-3.5 w-3.5" />
          </Link>
        </div>
        <ul className="mt-12 grid gap-6 md:grid-cols-2">
          {NOTES.slice(0, 2).map((n, i) => (
            <NoteCard key={n.slug} n={n} i={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
