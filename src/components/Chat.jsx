import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefs } from "../lib/prefs";

const EASE = [0.22, 1, 0.36, 1];

async function offlineAnswer(q, lang) {
  const { searchAnswer } = await import("../lib/knowledge.js");
  const hits = searchAnswer(q, 2);
  if (!hits.length)
    return lang === "ar"
      ? "لم أجد ذلك في محتوى الموقع. يمكنك مراسلة يوسف على youssefmoharm74@gmail.com."
      : "I couldn’t find that on the site. You can email Youssef at youssefmoharm74@gmail.com.";
  const trim = (s) => (s.length > 420 ? s.slice(0, 420).replace(/\s+\S*$/, "") + "…" : s);
  return hits.map((h) => `${h.title}\n${trim(h.text)}`).join("\n\n");
}

export default function Chat() {
  const { t, lang } = usePrefs();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState([]);
  const list = useRef(null);
  const field = useRef(null);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy]);

  useEffect(() => {
    if (open) setTimeout(() => field.current?.focus(), 250);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const ask = async (q) => {
    const question = q.trim();
    if (!question || busy) return;
    setInput("");
    const next = [...msgs, { role: "user", content: question }];
    setMsgs(next);
    setBusy(true);
    let reply;
    try {
      const r = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.filter((m) => !m.error).map(({ role, content }) => ({ role, content })) }),
      });
      if (r.ok) {
        const data = await r.json();
        reply = data.answer ? { role: "assistant", content: data.answer, via: "model" } : { role: "assistant", content: t("chat.error"), error: true };
      } else if (r.status === 429) {
        reply = { role: "assistant", content: t("chat.error"), error: true };
      } else {
        reply = { role: "assistant", content: await offlineAnswer(question, lang), via: "offline" };
      }
    } catch {
      reply = { role: "assistant", content: await offlineAnswer(question, lang), via: "offline" };
    }
    setMsgs((m) => [...m, reply]);
    setBusy(false);
  };

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="portfolio-chat"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.6, duration: 0.8, ease: EASE }}
        className="fixed bottom-5 end-5 z-[55] inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-violet via-azure to-cyan px-5 py-3.5 font-display text-[14px] text-white shadow-[0_14px_40px_-10px_rgba(59,130,246,0.8)] transition hover:brightness-110 md:bottom-8 md:end-8"
      >
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
          <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3Z" strokeLinejoin="round" />
          <path d="M19 15l.8 1.9 1.9.8-1.9.8L19 20.4l-.8-1.9-1.9-.8 1.9-.8L19 15Z" strokeLinejoin="round" />
        </svg>
        <span className="hidden sm:inline">{open ? t("chat.close") : t("chat.open")}</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="portfolio-chat"
            role="dialog"
            aria-label={t("chat.title")}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="glass fixed bottom-24 end-3 z-[56] flex h-[min(600px,calc(100svh-8rem))] w-[calc(100vw-1.5rem)] max-w-[420px] origin-bottom-right flex-col overflow-hidden rounded-3xl shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] md:bottom-28 md:end-8"
            data-lenis-prevent=""
          >
            <div className="flex items-start justify-between gap-4 border-b border-ink/10 px-5 py-4">
              <div>
                <p className="font-display text-[16px] font-semibold text-ink">{t("chat.title")}</p>
                <p className="mt-0.5 text-[12px] text-ink/50">{t("chat.sub")}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label={t("chat.close")} className="grid h-8 w-8 place-items-center rounded-full text-ink/60 hover:bg-ink/10 hover:text-ink">
                ✕
              </button>
            </div>

            <div ref={list} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
              <p className="max-w-[88%] rounded-2xl rounded-ss-md bg-ink/[0.06] px-4 py-3 text-[14px] leading-relaxed text-ink/85">{t("chat.hello")}</p>
              {msgs.length === 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {["chat.q1", "chat.q2", "chat.q3"].map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => ask(t(k))}
                      className="rounded-full border border-cyan/40 px-3.5 py-1.5 text-start text-[12.5px] text-ink/80 transition hover:bg-cyan/10 hover:text-ink"
                    >
                      {t(k)}
                    </button>
                  ))}
                </div>
              )}
              {msgs.map((m, i) =>
                m.role === "user" ? (
                  <p key={i} className="ms-auto w-fit max-w-[85%] rounded-2xl rounded-se-md bg-gradient-to-r from-azure to-cyan px-4 py-2.5 text-[14px] leading-relaxed text-white">
                    {m.content}
                  </p>
                ) : (
                  <div key={i} className="max-w-[90%]">
                    <p className={`whitespace-pre-line rounded-2xl rounded-ss-md px-4 py-3 text-[14px] leading-relaxed ${m.error ? "bg-bad/10 text-ink/80" : "bg-ink/[0.06] text-ink/85"}`}>
                      {m.content}
                    </p>
                    {m.via && <p className="mt-1 ps-2 text-[10.5px] uppercase tracking-[0.14em] text-ink/35 rtl:tracking-normal">{t(m.via === "model" ? "chat.model" : "chat.offline")}</p>}
                  </div>
                )
              )}
              {busy && (
                <p className="flex w-fit items-center gap-1.5 rounded-2xl bg-ink/[0.06] px-4 py-3" aria-label={t("chat.thinking")}>
                  {[0, 1, 2].map((d) => (
                    <motion.span
                      key={d}
                      className="h-1.5 w-1.5 rounded-full bg-cyan"
                      animate={{ opacity: [0.25, 1, 0.25] }}
                      transition={{ duration: 1.1, repeat: Infinity, delay: d * 0.18 }}
                    />
                  ))}
                </p>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
              className="flex items-end gap-2 border-t border-ink/10 p-3"
            >
              <label className="flex-1">
                <span className="sr-only">{t("chat.placeholder")}</span>
                <textarea
                  ref={field}
                  rows={1}
                  maxLength={600}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      ask(input);
                    }
                  }}
                  placeholder={t("chat.placeholder")}
                  className="max-h-32 w-full resize-none rounded-2xl border border-ink/15 bg-night/40 px-4 py-3 text-[14px] text-ink outline-none placeholder:text-ink/45 focus:border-cyan"
                />
              </label>
              <button
                type="submit"
                disabled={busy || !input.trim()}
                aria-label={t("chat.send")}
                className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-gradient-to-r from-azure to-cyan text-white transition disabled:opacity-40"
              >
                <svg viewBox="0 0 16 16" className="mirror h-4 w-4" fill="none" aria-hidden>
                  <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
