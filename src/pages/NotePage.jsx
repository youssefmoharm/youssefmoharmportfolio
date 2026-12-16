import { Fade } from "../components/Reveal";
import { noteBySlug } from "../data/notes";
import { usePrefs, pick } from "../lib/prefs";
import { Link } from "../lib/router";
import { useMeta } from "../lib/meta";
import NotFound from "./NotFound";

export default function NotePage({ slug }) {
  const { t, lang } = usePrefs();
  const n = noteBySlug(slug);
  useMeta(n ? { title: `${pick(n.title, lang)} · Youssef Moharm`, description: pick(n.excerpt, lang), path: `/notes/${slug}`, type: "article" } : null);
  if (!n) return <NotFound />;
  const date = new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(n.date));

  return (
    <article data-field="dust" className="relative min-h-[100svh] pb-24 pt-36 md:pt-44">
      <div className="mx-auto max-w-[760px] px-6">
        <Link to="/notes" className="font-display text-[14px] text-ink/60 hover:text-ink">
          <span className="mirror inline-block">←</span> {t("notes.back")}
        </Link>
        <Fade>
          <p className="mt-10 flex flex-wrap gap-x-4 font-display text-[12px] uppercase tracking-[0.2em] text-cyan rtl:tracking-normal">
            <span>{date}</span>
            <span>{t("notes.min", { n: n.minutes })}</span>
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.2rem,5vw,3.6rem)] font-bold leading-[1.08] text-ink">{pick(n.title, lang)}</h1>
          <p className="mt-6 font-display text-[19px] leading-relaxed text-ink/70">{pick(n.excerpt, lang)}</p>
        </Fade>
        <div className="mt-12 space-y-6 border-t border-ink/10 pt-10 text-[17px] leading-[1.85] text-ink/85">
          {n.body.map((b, i) =>
            b.t === "h" ? (
              <h2 key={i} className="pt-4 font-display text-[1.5rem] font-semibold text-ink">
                {pick(b, lang)}
              </h2>
            ) : b.t === "code" ? (
              <pre key={i} dir="ltr" className="glass overflow-x-auto rounded-2xl p-5 text-left font-mono text-[13.5px] leading-relaxed text-cyan">
                {b.en}
              </pre>
            ) : (
              <p key={i}>{pick(b, lang)}</p>
            )
          )}
        </div>
      </div>
    </article>
  );
}
