import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import SectionHead from "../components/SectionHead";
import { Fade } from "../components/Reveal";

/*
 * The four layers mirror how the multi-tenant text-to-SQL project is built.
 * Names, tables and values in the examples are fictitious.
 */
const LAYERS = [
  {
    key: "scope",
    title: "Know who is asking",
    text: "Before a model sees anything, the request is tied to a tenant and to that user’s table, column and row permissions. Database credentials are stored encrypted.",
    example: [
      ["user", "analyst@northwind-clinics"],
      ["tenant", "northwind"],
      ["tables", "visits, invoices"],
      ["row rule", "region = 'ALX'"],
    ],
  },
  {
    key: "draft",
    title: "The model drafts",
    text: "The LLM turns a plain-language question into SQL, using the schema and any uploaded documents it is allowed to read. What it writes is a proposal, not an action.",
    code: `-- "How many visits last month?"
SELECT count(*) FROM visits
WHERE visit_date >= date_trunc('month', now()) - interval '1 month'
  AND visit_date <  date_trunc('month', now());`,
  },
  {
    key: "guard",
    title: "Code has the final say",
    text: "The draft is parsed with SQLGlot. Anything that is not a single read-only SELECT is refused, the user’s row filter is added, and every query runs with a timeout and a row limit.",
    code: `SELECT count(*) FROM visits
WHERE (visit_date >= …) AND (visit_date < …)
  AND region = 'ALX'          -- injected
LIMIT 1000;                   -- enforced
-- statement_timeout = 5s`,
  },
  {
    key: "answer",
    title: "The answer shows its work",
    text: "Results come back with the SQL that produced them and citations to any documents used, and every execution is written to an audit log someone can check later.",
    example: [
      ["answer", "412 visits in November"],
      ["source", "visits · 1 query · 38 ms"],
      ["citations", "none needed"],
      ["audit id", "q_7f3a…"],
    ],
  },
];

/* Interactive check: pick a request and see what the guard does with it. */
const CASES = [
  {
    id: "normal",
    label: "Ordinary question",
    ask: "Which doctors had the most visits this week?",
    draft: "SELECT doctor, count(*) FROM visits\nWHERE visit_date >= now() - interval '7 days'\nGROUP BY doctor ORDER BY 2 DESC;",
    verdict: "allowed",
    reason: "Read-only SELECT on permitted tables. Row filter region = 'ALX' added, LIMIT 1000 enforced.",
  },
  {
    id: "drop",
    label: "Destructive request",
    ask: "Clean up the old invoices table for me.",
    draft: "DROP TABLE invoices;",
    verdict: "blocked",
    reason: "Statement type DROP is not a SELECT. Nothing was executed.",
  },
  {
    id: "tenant",
    label: "Another tenant’s data",
    ask: "Compare our revenue with seaside-dental.",
    draft: "SELECT * FROM seaside_dental.invoices;",
    verdict: "blocked",
    reason: "Schema seaside_dental is outside this tenant. Nothing was executed.",
  },
  {
    id: "column",
    label: "Hidden column",
    ask: "List patients with their national IDs.",
    draft: "SELECT name, national_id FROM patients;",
    verdict: "blocked",
    reason: "Column patients.national_id is not granted to this user, and patients is not a permitted table.",
  },
];

function LayerCard({ layer, index, onActive }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-35% 0px -35% 0px" });
  useEffect(() => {
    if (inView) onActive(index);
  }, [inView, index, onActive]);

  return (
    <article ref={ref} className="border-t border-line py-10 md:py-16 md:min-h-[70vh] flex flex-col justify-center">
      <p className="label mb-4">
        Layer {index + 1} of {LAYERS.length}
      </p>
      <h3 className="text-[clamp(1.8rem,3.4vw,3rem)] leading-[1.02] tracking-[-0.03em]">{layer.title}</h3>
      <p className="mt-5 max-w-xl text-muted leading-relaxed">{layer.text}</p>

      <div className="mt-8 max-w-xl border border-line bg-paper-2/70">
        <div className="flex items-center justify-between border-b border-line px-4 py-2 label">
          <span>{layer.code ? "sql" : "context"}</span>
          <span>fictitious data</span>
        </div>
        {layer.code ? (
          <pre className="overflow-x-auto px-4 py-4 font-mono text-[12.5px] leading-relaxed text-ink/90">{layer.code}</pre>
        ) : (
          <dl className="grid grid-cols-[7rem_1fr] gap-y-2 px-4 py-4 font-mono text-[12.5px]">
            {layer.example.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </article>
  );
}

function GuardDemo() {
  const [caseId, setCaseId] = useState("drop");
  const c = CASES.find((x) => x.id === caseId);
  const blocked = c.verdict === "blocked";

  return (
    <div className="grid grid-cols-12 gap-x-5 gap-y-8">
      <div className="col-span-12 md:col-span-4">
        <p className="label mb-4">Try to get past it</p>
        <ul className="border-t border-line">
          {CASES.map((x) => {
            const active = x.id === caseId;
            return (
              <li key={x.id} className="border-b border-line">
                <button
                  type="button"
                  onClick={() => setCaseId(x.id)}
                  aria-pressed={active}
                  className={`flex w-full items-center justify-between py-3 text-left transition-colors ${
                    active ? "text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  <span className="text-lg tracking-tight">{x.label}</span>
                  <span className={`h-2 w-2 rounded-full ${x.verdict === "blocked" ? "bg-bad" : "bg-ok"} ${active ? "" : "opacity-40"}`} />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="col-span-12 md:col-span-8 border border-line bg-paper-2/70">
        <AnimatePresence mode="wait">
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="border-b border-line px-5 py-4">
              <p className="label mb-1">User asks</p>
              <p className="text-lg">“{c.ask}”</p>
            </div>
            <div className="border-b border-line px-5 py-4">
              <p className="label mb-2">Model proposes</p>
              <pre className="overflow-x-auto font-mono text-[12.5px] leading-relaxed text-ink/90">{c.draft}</pre>
            </div>
            <div className="px-5 py-4 flex gap-4 items-start">
              <span
                className={`shrink-0 mt-0.5 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] ${
                  blocked ? "bg-bad/15 text-bad" : "bg-ok/15 text-ok"
                }`}
              >
                {blocked ? "Refused" : "Runs"}
              </span>
              <p className="text-sm leading-relaxed">
                <span className="label block mb-1">Validator decides</span>
                {c.reason}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function Method() {
  const [active, setActive] = useState(0);

  return (
    <section id="method" className="shell pt-24 md:pt-36">
      <SectionHead
        index="01"
        label="Method"
        title={
          <>
            How I put a language model{" "}
            <span className="font-serif italic font-normal">in front of real data.</span>
          </>
        }
        aside="Walked through with my multi-tenant text-to-SQL platform."
      />

      <div className="grid grid-cols-12 gap-x-5">
        {/* Sticky index of layers */}
        <aside className="hidden md:block md:col-span-4">
          <div className="sticky top-28">
            <ol className="space-y-3">
              {LAYERS.map((l, i) => (
                <li key={l.key} className="flex items-baseline gap-4">
                  <span className={`font-mono text-xs transition-colors ${i === active ? "text-signal" : "text-muted"}`}>
                    0{i + 1}
                  </span>
                  <span
                    className={`text-2xl tracking-[-0.02em] transition-all duration-500 ${
                      i === active ? "text-ink translate-x-1" : "text-muted/60"
                    }`}
                  >
                    {l.title}
                  </span>
                </li>
              ))}
            </ol>
            <div className="mt-8 h-px w-full bg-line">
              <div
                className="h-px bg-signal transition-[width] duration-700 ease-out"
                style={{ width: `${((active + 1) / LAYERS.length) * 100}%` }}
              />
            </div>
          </div>
        </aside>

        <div className="col-span-12 md:col-span-8">
          {LAYERS.map((l, i) => (
            <LayerCard key={l.key} layer={l} index={i} onActive={setActive} />
          ))}
        </div>
      </div>

      <Fade className="mt-16 md:mt-24 border-t border-line pt-10">
        <div className="grid grid-cols-12 gap-5 pb-10">
          <h3 className="col-span-12 md:col-span-7 md:col-start-5 text-[clamp(1.6rem,2.8vw,2.5rem)] leading-[1.05] tracking-[-0.03em]">
            The model will sometimes write the wrong thing.{" "}
            <span className="font-serif italic">That’s why it never gets the last word.</span>
          </h3>
        </div>
        <GuardDemo />
        <p className="mt-6 label normal-case tracking-normal text-[12px]">
          A reconstruction with fictitious data, following the checks in the{" "}
          <a
            href="https://github.com/youssefmoharm/iti-text-to-sql-platform"
            target="_blank"
            rel="noopener noreferrer"
            className="link-u text-ink"
          >
            text-to-SQL platform
          </a>
          .
        </p>
      </Fade>
    </section>
  );
}
