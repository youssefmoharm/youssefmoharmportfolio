import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { sound } from "../lib/sound";
import { usePrefs } from "../lib/prefs";

/* Easter egg (Konami code, or `train` in the terminal): get a weight to the
   bottom of a bumpy loss curve with plain gradient descent. Pick a learning
   rate, toggle momentum, take steps. Too small stalls in a local minimum,
   too big blows up. */

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
const LRS = [0.05, 0.1, 0.2, 0.4, 0.8, 1.6, 3.2];
const MAX_STEPS = 25;
const W0 = -3.3;
const loss = (w) => 0.12 * (w - 1.4) ** 2 + 0.3 * Math.sin(2.4 * w) + 0.32;
const grad = (w) => 0.24 * (w - 1.4) + 0.72 * Math.cos(2.4 * w);
const BEST = (() => {
  let b = Infinity;
  for (let w = -5; w <= 5; w += 0.001) b = Math.min(b, loss(w));
  return b;
})();

const fresh = () => ({ w: W0, v: 0, steps: 0, trail: [W0], status: "play" });

export default function TrainGame() {
  const { t } = usePrefs();
  const [open, setOpen] = useState(false);
  const [lr, setLr] = useState(2);
  const [mom, setMom] = useState(false);
  const [s, setS] = useState(fresh);
  const canvas = useRef(null);

  useEffect(() => {
    let i = 0;
    const onKey = (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      i = k === KONAMI[i] ? i + 1 : k === KONAMI[0] ? 1 : 0;
      if (i === KONAMI.length) {
        i = 0;
        setOpen(true);
      }
    };
    const onTrain = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("ym:train", onTrain);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("ym:train", onTrain);
    };
  }, []);

  const step = useCallback(() => {
    setS((p) => {
      if (p.status !== "play") return p;
      const v = (mom ? 0.85 * p.v : 0) - LRS[lr] * grad(p.w);
      const w = p.w + v;
      const steps = p.steps + 1;
      let status = "play";
      if (!Number.isFinite(w) || Math.abs(w) > 7) status = "boom";
      else if (loss(w) - BEST < 0.015) status = "win";
      else if (steps >= MAX_STEPS) status = "out";
      if (status === "win") sound.win();
      else if (status === "boom" || status === "out") sound.fail();
      else sound.click();
      return { w, v, steps, trail: [...p.trail, w], status };
    });
  }, [lr, mom]);

  const reset = useCallback(() => setS(fresh()), []);

  useEffect(() => {
    if (!open) return;
    sound.open();
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
      else if (e.key === " " || e.key === "Enter") (e.preventDefault(), step());
      else if (e.key === "ArrowRight" || e.key === "ArrowUp") (e.preventDefault(), setLr((x) => Math.min(LRS.length - 1, x + 1)));
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") (e.preventDefault(), setLr((x) => Math.max(0, x - 1)));
      else if (e.key.toLowerCase() === "m") setMom((m) => !m);
      else if (e.key.toLowerCase() === "r") reset();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step, reset]);

  useEffect(() => {
    const c = canvas.current;
    if (!open || !c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = c.clientWidth;
    const H = c.clientHeight;
    c.width = W * dpr;
    c.height = H * dpr;
    const g = c.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const X = (w) => ((w + 5) / 10) * W;
    const Y = (l) => H - 18 - (l / 3.6) * (H - 40);
    const grd = g.createLinearGradient(0, 0, W, 0);
    grd.addColorStop(0, "#80632f");
    grd.addColorStop(0.5, "#ba9552");
    grd.addColorStop(1, "#ecd6a4");
    g.lineWidth = 2.5;
    g.strokeStyle = grd;
    g.beginPath();
    for (let px = 0; px <= W; px += 2) {
      const w = (px / W) * 10 - 5;
      px ? g.lineTo(px, Y(loss(w))) : g.moveTo(px, Y(loss(w)));
    }
    g.stroke();
    // trail
    g.strokeStyle = "rgba(255,255,255,0.35)";
    g.setLineDash([4, 5]);
    g.lineWidth = 1.2;
    g.beginPath();
    s.trail.forEach((w, i) => {
      const cw = Math.max(-5, Math.min(5, w));
      i ? g.lineTo(X(cw), Y(loss(cw))) : g.moveTo(X(cw), Y(loss(cw)));
    });
    g.stroke();
    g.setLineDash([]);
    s.trail.forEach((w, i) => {
      if (Math.abs(w) > 5) return;
      g.fillStyle = `rgba(236,214,164,${0.15 + (0.6 * i) / s.trail.length})`;
      g.beginPath();
      g.arc(X(w), Y(loss(w)), 3, 0, Math.PI * 2);
      g.fill();
    });
    if (Math.abs(s.w) <= 5) {
      g.shadowColor = "#ecd6a4";
      g.shadowBlur = 20;
      g.fillStyle = s.status === "win" ? "#9cc7a0" : "#ffffff";
      g.beginPath();
      g.arc(X(s.w), Y(loss(s.w)), 8, 0, Math.PI * 2);
      g.fill();
      g.shadowBlur = 0;
    }
  }, [open, s]);

  const msg = {
    play: t("game.play"),
    win: t("game.win", { n: s.steps }),
    boom: t("game.boom"),
    out: t("game.out"),
  }[s.status];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          data-dark-popup
          aria-label={t("game.title")}
          className="fixed inset-0 z-[118] flex items-center justify-center bg-black/70 p-3 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.92, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[860px] rounded-3xl border border-white/10 bg-[#111010] p-6 text-white shadow-[0_40px_120px_-20px_rgb(var(--accent-deep)/0.45)] md:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent rtl:tracking-normal">{t("game.kicker")}</p>
                <h2 className="mt-2 font-display text-2xl font-semibold md:text-3xl">{t("game.title")}</h2>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="rounded-full border border-white/15 px-3 py-1 font-mono text-xs text-white/60 hover:text-white">
                esc
              </button>
            </div>
            <canvas ref={canvas} className="mt-6 h-[260px] w-full rounded-2xl bg-white/[0.03] md:h-[320px]" dir="ltr" />
            <div className="mt-5 grid grid-cols-2 gap-3 font-mono text-[13px] md:grid-cols-4" dir="ltr">
              <p className="rounded-xl bg-white/5 px-4 py-3">
                loss <span className="float-right text-accent">{Number.isFinite(s.w) && Math.abs(s.w) < 7 ? loss(s.w).toFixed(4) : "NaN"}</span>
              </p>
              <p className="rounded-xl bg-white/5 px-4 py-3">
                step <span className="float-right text-accent">{s.steps}/{MAX_STEPS}</span>
              </p>
              <p className="rounded-xl bg-white/5 px-4 py-3">
                lr <span className="float-right text-accent">{LRS[lr]}</span>
              </p>
              <p className="rounded-xl bg-white/5 px-4 py-3">
                momentum <span className="float-right text-accent">{mom ? "0.85" : "off"}</span>
              </p>
            </div>
            <p className={`mt-5 min-h-[3em] font-display text-[15px] ${s.status === "win" ? "text-ok" : s.status === "play" ? "text-white/70" : "text-bad"}`}>{msg}</p>
            <div className="mt-3 flex flex-wrap gap-2 font-display text-[14px]">
              <button type="button" onClick={() => setLr((x) => Math.max(0, x - 1))} className="rounded-full border border-white/15 px-4 py-2 hover:border-white/40">
                lr −
              </button>
              <button type="button" onClick={() => setLr((x) => Math.min(LRS.length - 1, x + 1))} className="rounded-full border border-white/15 px-4 py-2 hover:border-white/40">
                lr +
              </button>
              <button type="button" onClick={() => setMom((m) => !m)} className="rounded-full border border-white/15 px-4 py-2 hover:border-white/40">
                {t("game.momentum")}
              </button>
              <button type="button" onClick={step} className="btn-grad !px-6 !py-2">
                {t("game.step")}
              </button>
              <button type="button" onClick={reset} className="rounded-full border border-white/15 px-4 py-2 hover:border-white/40">
                {t("game.reset")}
              </button>
            </div>
            <p className="mt-4 font-mono text-[11px] text-white/40" dir="ltr">
              ← → learning rate · space step · M momentum · R reset
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
