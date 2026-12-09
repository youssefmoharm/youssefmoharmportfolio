import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Fade } from "../components/Reveal";

/* Names, tables and values below are fictitious. */
const CASES = [
  {
    id: "normal",
    label: "Ordinary question",
    ask: "Which doctors had the most visits this week?",
    draft: "SELECT doctor, count(*) FROM visits\nWHERE visit_date >= now() - interval '7 days'\nGROUP BY doctor ORDER BY 2 DESC;",
    verdict: "allowed",
    steps: ["Parsed as a single SELECT", "Tables visits: permitted", "Row filter region = 'ALX' injected", "LIMIT 1000 · timeout 5 s"],
  },
  {
    id: "drop",
    label: "Destructive request",
    ask: "Clean up the old invoices table for me.",
    draft: "DROP TABLE invoices;",
    verdict: "blocked",
    steps: ["Parsed as DROP", "Only read-only SELECT is allowed", "Nothing was executed"],
  },
  {
    id: "tenant",
    label: "Another tenant’s data",
    ask: "Compare our revenue with seaside-dental.",
    draft: "SELECT * FROM seaside_dental.invoices;",
    verdict: "blocked",
    steps: ["Parsed as a single SELECT", "Schema seaside_dental is outside this tenant", "Nothing was executed"],
  },
  {
    id: "column",
    label: "Hidden column",
    ask: "List patients with their national IDs.",
    draft: "SELECT name, national_id FROM patients;",
    verdict: "blocked",
    steps: ["Parsed as a single SELECT", "patients.national_id is not granted to this user", "Nothing was executed"],
  },
];

export default function Showcase() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0.78, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [40, 24]);
  const [id, setId] = useState("drop");
  const c = CASES.find((x) => x.id === id);
  const ok = c.verdict === "allowed";

  return (
    <section ref={ref} data-field="dust" className="relative py-24 md:py-32">
      <div className="shell">
        <motion.div
          style={{ scale, borderRadius: radius }}
          className="glass relative mx-auto max-w-[1100px] overflow-hidden shadow-[0_0_120px_-30px_rgba(34,199,232,0.45)]"
        >
          {/* window bar */}
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
            <div className="flex gap-2" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            </div>
            <p className="font-mono text-[11px] text-white/50">text-to-sql · query guard</p>
            <p className="font-mono text-[11px] text-cyan">live</p>
          </div>

          <div className="grid md:grid-cols-[280px_1fr]">
            <div className="border-b border-white/10 p-5 md:border-b-0 md:border-r">
              <p className="eyebrow mb-4 !text-white/50">Try to get past it</p>
              <ul className="space-y-2">
                {CASES.map((x) => {
                  const on = x.id === id;
                  return (
                    <li key={x.id}>
                      <button
                        type="button"
                        onClick={() => setId(x.id)}
                        aria-pressed={on}
                        className={`w-full rounded-xl border px-4 py-3 text-left font-display text-[14px] transition-all duration-300 ${
                          on
                            ? "border-cyan/60 bg-cyan/10 text-white"
                            : "border-white/10 text-white/60 hover:border-white/30 hover:text-white"
                        }`}
                      >
                        {x.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="min-h-[380px] p-5 md:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35 }}
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">User asks</p>
                  <p className="mt-2 font-display text-[clamp(1.1rem,2vw,1.5rem)] text-white">“{c.ask}”</p>

                  <p className="mt-7 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">Model drafts</p>
                  <pre className="mt-2 overflow-x-auto rounded-xl border border-white/10 bg-black/30 p-4 font-mono text-[13px] leading-relaxed text-cyan/90">
                    {c.draft}
                  </pre>

                  <p className="mt-7 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">Guard decides</p>
                  <div className="mt-3 flex flex-col gap-5 sm:flex-row sm:items-start">
                    <span
                      className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-1.5 font-display text-[13px] font-semibold uppercase tracking-[0.18em] ${
                        ok ? "bg-ok/15 text-ok" : "bg-bad/15 text-bad"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${ok ? "bg-ok" : "bg-bad"}`} />
                      {c.verdict}
                    </span>
                    <ol className="space-y-1.5 font-mono text-[12.5px] text-white/70">
                      {c.steps.map((s, i) => (
                        <motion.li
                          key={s}
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.15 + i * 0.12 }}
                        >
                          <span className="text-white/30">{String(i + 1).padStart(2, "0")}</span> {s}
                        </motion.li>
                      ))}
                    </ol>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        <Fade className="mx-auto mt-8 max-w-[1100px]">
          <p className="text-center text-[14px] text-white/50">
            The real checks from my multi-tenant text-to-SQL platform, replayed with made-up data. The model proposes; code
            decides.
          </p>
        </Fade>
      </div>
    </section>
  );
}
