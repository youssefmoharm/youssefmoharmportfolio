import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Fade, Title } from "../components/Reveal";
import { Arrow } from "../components/Header";
import { CERTIFICATIONS } from "../data/portfolioData";
import { CATEGORY_AR } from "../data/ar";
import { usePrefs } from "../lib/prefs";

export default function Certificates() {
  const { t, lang } = usePrefs();
  const catName = (c) => (c === "All" ? t("cert.all") : lang === "ar" ? CATEGORY_AR[c] || c : c);
  const cats = useMemo(() => ["All", ...new Set(CERTIFICATIONS.map((c) => c.category))], []);
  const [cat, setCat] = useState("All");
  const [all, setAll] = useState(false);
  const list = CERTIFICATIONS.filter((c) => cat === "All" || c.category === cat);
  const shown = all ? list : list.slice(0, 6);

  return (
    <section id="certificates" data-field="sphere" data-field-x="0.4" data-field-y="-0.25" data-field-scale="0.45" className="relative py-16 md:py-20">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <Title top={t("cert.top")} bottom={t("cert.bottom")} />
            <Fade delay={0.1}>
              <p className="mt-6 font-display text-[17px] text-ink/75">
                {t("cert.sub", { n: CERTIFICATIONS.length })}
              </p>
            </Fade>
          </div>
          <Fade delay={0.15} className="flex flex-wrap gap-2" role="group" aria-label={t("cert.filter")}>
            {cats.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCat(c);
                  setAll(false);
                }}
                aria-pressed={cat === c}
                className={`rounded-full border px-4 py-2 font-display text-[13px] transition-all duration-300 ${
                  cat === c ? "border-transparent bg-gradient-to-r from-accent-deep to-accent text-on-accent" : "border-ink/20 text-ink/70 hover:border-ink/50 hover:text-ink"
                }`}
              >
                {catName(c)}
              </button>
            ))}
          </Fade>
        </div>

        <motion.ul layout className="mt-12 grid gap-x-10 border-t border-ink/10 md:grid-cols-2">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((c) => (
              <motion.li
                layout
                key={c.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="border-b border-ink/10"
              >
                <a href={encodeURI(c.file)} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-6 py-5">
                  <span>
                    <span className="block font-display text-[16px] text-ink transition-colors group-hover:text-accent">{c.title}</span>
                    <span className="mt-1 block text-[13px] text-ink/50">
                      {c.issuer} · {c.date}
                    </span>
                  </span>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ink/15 text-ink/60 transition-all duration-300 group-hover:border-accent group-hover:bg-accent/10 group-hover:text-accent">
                    <Arrow className="h-3.5 w-3.5" />
                  </span>
                </a>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        {list.length > 6 && (
          <div className="mt-10 text-center">
            <button type="button" onClick={() => setAll((v) => !v)} className="btn-ghost">
              {all ? t("cert.fewer") : t("cert.showAll", { n: list.length })}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
