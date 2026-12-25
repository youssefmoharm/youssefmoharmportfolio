import { Suspense, useDeferredValue, useMemo, useState } from "react";
import { Fade, Title } from "../components/Reveal";
import Guard from "../components/Guard";
import { part } from "../lib/retry";
import { attend, HEADS, tokenize } from "../lib/attention";
import { pick, usePrefs } from "../lib/prefs";

const AttentionScene = part(() => import("../components/AttentionScene"));

const SAMPLES = ["The model checks every SQL query before it runs.", "Fake news spreads faster than real news.", "Attention is all you need, they said."];

export default function Attention() {
  const { t, lang, theme } = usePrefs();
  const [text, setText] = useState(SAMPLES[0]);
  const [head, setHead] = useState(3);
  const [sel, setSel] = useState(2);
  const deferred = useDeferredValue(text);
  const tokens = useMemo(() => {
    const tk = tokenize(deferred);
    return tk.length ? tk : ["…"];
  }, [deferred]);
  const att = useMemo(() => attend(tokens), [tokens]);
  const s = Math.min(sel, tokens.length - 1);
  const row = att[head][s];
  const top = row
    .map((w, j) => [w, j])
    .sort((a, b) => b[0] - a[0])
    .slice(0, 3);

  return (
    <section id="attention" data-field="dust" className="relative py-16 md:py-20">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-end">
          <Title top={t("att.top")} bottom={t("att.bottom")} />
          <Fade>
            <p className="max-w-[36rem] text-[16px] leading-[1.75] text-ink/70">{t("att.body")}</p>
          </Fade>
        </div>

        <Fade className="glass glow-edge mt-12 overflow-hidden rounded-[28px]">
          <div className="flex flex-col gap-4 border-b border-ink/10 p-5 md:flex-row md:items-center md:p-6">
            <label htmlFor="att-in" className="sr-only">
              {t("att.label")}
            </label>
            <input
              id="att-in"
              dir="ltr"
              value={text}
              maxLength={90}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("att.placeholder")}
              className="field flex-1 !rounded-full !py-3 font-mono text-[14px]"
            />
            <div className="flex flex-wrap gap-2">
              {SAMPLES.map((x, i) => (
                <button key={x} type="button" onClick={() => (setText(x), setSel(2))} className="rounded-full border border-ink/15 px-3 py-1.5 font-mono text-[12px] text-ink/65 hover:border-accent/50 hover:text-ink">
                  {t("att.sample", { n: i + 1 })}
                </button>
              ))}
            </div>
          </div>

          <div className="grid lg:grid-cols-[1.6fr_1fr]">
            <div className="relative h-[380px] md:h-[460px]">
              <Guard>
                <Suspense fallback={null}>
                  <AttentionScene tokens={tokens} att={att[head]} sel={s} onSelect={setSel} light={theme === "light"} />
                </Suspense>
              </Guard>
              <p className="pointer-events-none absolute start-5 top-4 font-mono text-[11px] uppercase tracking-[0.2em] text-ink/45 rtl:tracking-normal">{t("att.hint")}</p>
            </div>

            <div className="border-t border-ink/10 p-5 md:p-6 lg:border-s lg:border-t-0">
              <p className="font-display text-[12px] uppercase tracking-[0.22em] text-ink/50 rtl:tracking-normal">{t("att.heads")}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {HEADS.map((h, i) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setHead(i)}
                    className={`rounded-xl border px-3 py-2 text-start font-display text-[13px] transition ${
                      head === i ? "border-accent/60 bg-accent/10 text-ink" : "border-ink/10 text-ink/60 hover:text-ink"
                    }`}
                  >
                    <span className="font-mono text-[11px] text-accent">h{i}</span> {pick(h, lang)}
                  </button>
                ))}
              </div>

              <p className="mt-6 font-display text-[12px] uppercase tracking-[0.22em] text-ink/50 rtl:tracking-normal">{t("att.matrix")}</p>
              <div className="mt-3 overflow-x-auto" dir="ltr">
                <div className="grid w-max gap-[2px]" style={{ gridTemplateColumns: `repeat(${tokens.length}, 18px)` }}>
                  {att[head].map((r, i) =>
                    r.map((w, j) => (
                      <button
                        key={`${i}-${j}`}
                        type="button"
                        title={`${tokens[i]} → ${tokens[j]}: ${(w * 100).toFixed(0)}%`}
                        onClick={() => setSel(i)}
                        className={`h-[18px] w-[18px] rounded-[3px] ${i === s ? "ring-1 ring-accent/70" : ""}`}
                        style={{ background: `rgb(var(--accent) / ${Math.min(1, 0.06 + w * 1.4)})` }}
                      />
                    ))
                  )}
                </div>
              </div>

              <p className="mt-6 font-display text-[14px] text-ink/80">
                {t("att.looks", { tok: "" })}
                <span className="rounded bg-accent/15 px-1.5 font-mono text-accent" dir="ltr">
                  {tokens[s]}
                </span>
              </p>
              <ul className="mt-3 space-y-2" dir="ltr">
                {top.map(([w, j]) => (
                  <li key={j} className="flex items-center gap-3 font-mono text-[13px]">
                    <span className="w-20 truncate text-ink/80">{tokens[j]}</span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded bg-ink/10">
                      <span className="block h-full rounded bg-gradient-to-r from-accent-soft to-accent" style={{ width: `${w * 100}%` }} />
                    </span>
                    <span className="w-10 text-end text-ink/60">{(w * 100).toFixed(0)}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="border-t border-ink/10 px-5 py-4 text-[13px] leading-relaxed text-ink/50 md:px-6">{t("att.note")}</p>
        </Fade>
      </div>
    </section>
  );
}
