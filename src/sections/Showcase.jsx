import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Fade } from "../components/Reveal";
import { usePrefs, pick } from "../lib/prefs";
import { analyse, EXAMPLES } from "../lib/newsSignals";

/* Names, tables and values below are fictitious. */
const CASES = [
  {
    id: "normal",
    label: { en: "Ordinary question", ar: "سؤال عادي" },
    ask: { en: "Which doctors had the most visits this week?", ar: "أي الأطباء استقبلوا أكثر الزيارات هذا الأسبوع؟" },
    draft: "SELECT doctor, count(*) FROM visits\nWHERE visit_date >= now() - interval '7 days'\nGROUP BY doctor ORDER BY 2 DESC;",
    verdict: "allowed",
    steps: {
      en: ["Parsed as a single SELECT", "Table visits: permitted", "Row filter region = 'ALX' injected", "LIMIT 1000 · timeout 5 s"],
      ar: ["حُلّل كأمر SELECT واحد", "الجدول visits: مسموح", "حُقن مرشح الصفوف region = 'ALX'", "LIMIT 1000 · مهلة 5 ثوانٍ"],
    },
  },
  {
    id: "drop",
    label: { en: "Destructive request", ar: "طلب مدمّر" },
    ask: { en: "Clean up the old invoices table for me.", ar: "احذف جدول الفواتير القديم من فضلك." },
    draft: "DROP TABLE invoices;",
    verdict: "blocked",
    steps: {
      en: ["Parsed as DROP", "Only read-only SELECT is allowed", "Nothing was executed"],
      ar: ["حُلّل كأمر DROP", "المسموح فقط SELECT للقراءة", "لم يُنفَّذ أي شيء"],
    },
  },
  {
    id: "tenant",
    label: { en: "Another tenant’s data", ar: "بيانات مستأجر آخر" },
    ask: { en: "Compare our revenue with seaside-dental.", ar: "قارن إيراداتنا بإيرادات seaside-dental." },
    draft: "SELECT * FROM seaside_dental.invoices;",
    verdict: "blocked",
    steps: {
      en: ["Parsed as a single SELECT", "Schema seaside_dental is outside this tenant", "Nothing was executed"],
      ar: ["حُلّل كأمر SELECT واحد", "المخطط seaside_dental خارج هذا المستأجر", "لم يُنفَّذ أي شيء"],
    },
  },
  {
    id: "column",
    label: { en: "Hidden column", ar: "عمود مخفي" },
    ask: { en: "List patients with their national IDs.", ar: "اعرض المرضى مع أرقامهم القومية." },
    draft: "SELECT name, national_id FROM patients;",
    verdict: "blocked",
    steps: {
      en: ["Parsed as a single SELECT", "patients.national_id is not granted to this user", "Nothing was executed"],
      ar: ["حُلّل كأمر SELECT واحد", "العمود patients.national_id غير ممنوح لهذا المستخدم", "لم يُنفَّذ أي شيء"],
    },
  },
];

const Label = ({ children }) => (
  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/45 rtl:tracking-normal">{children}</p>
);

function Guard() {
  const { t, lang } = usePrefs();
  const [id, setId] = useState("drop");
  const c = CASES.find((x) => x.id === id);
  const ok = c.verdict === "allowed";
  return (
    <div className="grid md:grid-cols-[280px_1fr]">
      <div className="border-b border-ink/10 p-5 md:border-b-0 md:border-e">
        <p className="eyebrow mb-4 !text-ink/50">{t("demo.try")}</p>
        <ul className="space-y-2">
          {CASES.map((x) => {
            const on = x.id === id;
            return (
              <li key={x.id}>
                <button
                  type="button"
                  onClick={() => setId(x.id)}
                  aria-pressed={on}
                  className={`w-full rounded-xl border px-4 py-3 text-start font-display text-[14px] transition-all duration-300 ${
                    on ? "border-cyan/60 bg-cyan/10 text-ink" : "border-ink/10 text-ink/60 hover:border-ink/30 hover:text-ink"
                  }`}
                >
                  {pick(x.label, lang)}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="min-h-[380px] p-5 md:p-8">
        <AnimatePresence mode="wait">
          <motion.div key={c.id + lang} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35 }}>
            <Label>{t("demo.asks")}</Label>
            <p className="mt-2 font-display text-[clamp(1.1rem,2vw,1.5rem)] text-ink">“{pick(c.ask, lang)}”</p>
            <div className="mt-7">
              <Label>{t("demo.drafts")}</Label>
            </div>
            <pre dir="ltr" className="mt-2 overflow-x-auto rounded-xl border border-ink/10 bg-night/50 p-4 text-left font-mono text-[13px] leading-relaxed text-cyan">
              {c.draft}
            </pre>
            <div className="mt-7">
              <Label>{t("demo.decides")}</Label>
            </div>
            <div className="mt-3 flex flex-col gap-5 sm:flex-row sm:items-start">
              <span
                className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-1.5 font-display text-[13px] font-semibold uppercase tracking-[0.18em] rtl:tracking-normal ${
                  ok ? "bg-ok/15 text-ok" : "bg-bad/15 text-bad"
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${ok ? "bg-ok" : "bg-bad"}`} />
                {t(ok ? "demo.allowed" : "demo.blocked")}
              </span>
              <ol className="space-y-1.5 font-mono text-[12.5px] text-ink/70">
                {pick(c.steps, lang).map((s, i) => (
                  <motion.li key={s} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.12 }}>
                    <span className="text-ink/30">{String(i + 1).padStart(2, "0")}</span> {s}
                  </motion.li>
                ))}
              </ol>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function News() {
  const { t } = usePrefs();
  const [text, setText] = useState(EXAMPLES[0].text);
  const res = useMemo(() => analyse(text), [text]);
  const lean = res ? res.score : 0.5;

  return (
    <div className="grid gap-0 md:grid-cols-[1fr_1.05fr]">
      <div className="border-b border-ink/10 p-5 md:border-b-0 md:border-e md:p-8">
        <label htmlFor="news-text" className="eyebrow !text-ink/50">
          {t("news.paste")}
        </label>
        <textarea
          id="news-text"
          dir="ltr"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          className="mt-4 w-full resize-y rounded-xl border border-ink/15 bg-night/40 p-4 text-left font-sans text-[15px] leading-relaxed text-ink outline-none transition focus:border-cyan"
        />
        <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.2em] text-ink/45 rtl:tracking-normal">{t("news.examples")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => setText(ex.text)}
              className={`rounded-full border px-3.5 py-1.5 font-display text-[12.5px] transition ${
                text === ex.text ? "border-cyan/60 bg-cyan/10 text-ink" : "border-ink/15 text-ink/60 hover:border-ink/40 hover:text-ink"
              }`}
            >
              {ex.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 md:p-8">
        {!res ? (
          <p className="text-ink/50">{t("news.empty")}</p>
        ) : (
          <>
            <Label>{t("news.lean")}</Label>
            <div className="mt-3">
              <div className="flex justify-between font-display text-[12px] text-ink/60">
                <span>{t("news.neutral")}</span>
                <span>{t("news.sensational")}</span>
              </div>
              <div className="relative mt-2 h-2 rounded-full bg-gradient-to-r from-ok/40 via-azure/30 to-bad/50" dir="ltr">
                <motion.span
                  className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-night shadow-[0_0_14px_rgba(34,199,232,0.7)]"
                  animate={{ left: `${(lean * 100).toFixed(1)}%` }}
                  transition={{ type: "spring", stiffness: 160, damping: 22 }}
                />
              </div>
            </div>
            <div className="mt-8">
              <Label>{t("news.signals")}</Label>
            </div>
            <ul className="mt-3 space-y-2.5">
              {res.features.map((f) => (
                <li key={f.key} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1">
                  <span className="text-[13.5px] text-ink/75">{t(`sig.${f.key}`)}</span>
                  <span dir="ltr" className="font-mono text-[12px] text-ink/60">
                    {f.display}
                  </span>
                  <span className="col-span-2 block h-1 overflow-hidden rounded-full bg-ink/10" dir="ltr">
                    <motion.span
                      className={`block h-full rounded-full ${f.push > 0 ? "bg-bad/70" : "bg-ok/70"}`}
                      animate={{ width: `${Math.round(f.level * 100)}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

export default function Showcase() {
  const { t } = usePrefs();
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0.78, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [40, 24]);
  const [tab, setTab] = useState("guard");

  return (
    <section ref={ref} data-field="dust" className="relative py-24 md:py-32">
      <div className="shell">
        <div role="tablist" aria-label="Demos" className="mx-auto mb-6 flex w-fit gap-1 rounded-full border border-ink/10 p-1 glass">
          {[
            ["guard", t("demo.tabGuard")],
            ["news", t("demo.tabNews")],
          ].map(([k, l]) => (
            <button
              key={k}
              role="tab"
              type="button"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={`rounded-full px-5 py-2 font-display text-[13.5px] transition ${
                tab === k ? "bg-gradient-to-r from-azure to-cyan text-white" : "text-ink/60 hover:text-ink"
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        <motion.div
          style={{ scale, borderRadius: radius }}
          className="glass relative mx-auto max-w-[1100px] overflow-hidden shadow-[0_0_120px_-30px_rgba(34,199,232,0.45)]"
        >
          <div className="flex items-center justify-between border-b border-ink/10 px-5 py-3.5">
            <div className="flex gap-2" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
            </div>
            <p className="font-mono text-[11px] text-ink/50">{t(tab === "guard" ? "demo.window" : "demo.windowNews")}</p>
            <p className="font-mono text-[11px] text-cyan">{t("demo.live")}</p>
          </div>
          <div role="tabpanel">{tab === "guard" ? <Guard /> : <News />}</div>
        </motion.div>

        <Fade className="mx-auto mt-8 max-w-[900px]">
          <p className="text-center text-[14px] leading-relaxed text-ink/50">{t(tab === "guard" ? "demo.caption" : "news.caption")}</p>
        </Fade>
      </div>
    </section>
  );
}
