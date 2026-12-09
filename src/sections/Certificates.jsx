import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Fade, Title } from "../components/Reveal";
import { Arrow } from "../components/Header";
import { CERTIFICATIONS } from "../data/portfolioData";

export default function Certificates() {
  const cats = useMemo(() => ["All", ...new Set(CERTIFICATIONS.map((c) => c.category))], []);
  const [cat, setCat] = useState("All");
  const [all, setAll] = useState(false);
  const list = CERTIFICATIONS.filter((c) => cat === "All" || c.category === cat);
  const shown = all ? list : list.slice(0, 8);

  return (
    <section id="certificates" data-field="sphere" data-field-x="0.4" data-field-y="-0.25" data-field-scale="0.45" className="relative py-28 md:py-40">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <Title top="Certificates" bottom="& courses" />
            <Fade delay={0.1}>
              <p className="mt-6 font-display text-[17px] text-white/75">
                {CERTIFICATIONS.length} certificates from ITI, IBM, Microsoft and Coursera.
              </p>
            </Fade>
          </div>
          <Fade delay={0.15} className="flex flex-wrap gap-2" role="group" aria-label="Filter certificates">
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
                  cat === c ? "border-transparent bg-gradient-to-r from-azure to-cyan text-white" : "border-white/20 text-white/70 hover:border-white/50 hover:text-white"
                }`}
              >
                {c}
              </button>
            ))}
          </Fade>
        </div>

        <motion.ul layout className="mt-12 grid gap-x-10 border-t border-white/10 md:grid-cols-2">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((c) => (
              <motion.li
                layout
                key={c.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="border-b border-white/10"
              >
                <a href={encodeURI(c.file)} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-6 py-5">
                  <span>
                    <span className="block font-display text-[16px] text-white transition-colors group-hover:text-cyan">{c.title}</span>
                    <span className="mt-1 block text-[13px] text-white/50">
                      {c.issuer} · {c.category}
                    </span>
                  </span>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 text-white/60 transition-all duration-300 group-hover:border-cyan group-hover:bg-cyan/10 group-hover:text-cyan">
                    <Arrow className="h-3.5 w-3.5" />
                  </span>
                </a>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        {list.length > 8 && (
          <div className="mt-10 text-center">
            <button type="button" onClick={() => setAll((v) => !v)} className="btn-ghost">
              {all ? "Show fewer" : `Show all ${list.length}`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
