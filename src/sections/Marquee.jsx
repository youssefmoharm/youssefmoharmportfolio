import { useRef } from "react";
import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity, useReducedMotion } from "framer-motion";
import { usePrefs } from "../lib/prefs";

/* Two rows of oversized words that drift in opposite directions; scrolling
   speeds them up and leans them into the motion. */
function Row({ words, dir = 1, outline = false }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });
  const boost = useTransform(vel, [-2500, 0, 2500], [-6, 0, 6], { clamp: false });
  const skew = useTransform(vel, [-2500, 0, 2500], [8, 0, -8]);
  const track = useRef(null);
  const sign = useRef(dir);

  useAnimationFrame((_, delta) => {
    if (reduce || !track.current) return;
    const half = track.current.scrollWidth / 2;
    const b = boost.get();
    if (b < -0.2) sign.current = -dir;
    else if (b > 0.2) sign.current = dir;
    let v = x.get() - sign.current * (0.045 * delta) * (1 + Math.abs(b));
    if (v <= -half) v += half;
    if (v > 0) v -= half;
    x.set(v);
  });

  const items = [...words, ...words];
  return (
    <motion.div style={{ skewX: reduce ? 0 : skew }} className="overflow-hidden">
      <motion.div ref={track} style={{ x }} className="flex w-max items-center whitespace-nowrap" dir="ltr">
        {items.map((w, i) => (
          <span key={i} className="flex items-center">
            <span
              className={
                "px-[0.25em] font-display text-[clamp(3.4rem,10vw,9.5rem)] font-semibold leading-[1.05] tracking-[-0.035em] " +
                (outline ? (i % 2 ? "text-stroke" : "grad-text") : i % 2 ? "grad-text" : "text-ink")
              }
            >
              {w}
            </span>
            <span className="mx-[0.3em] inline-block h-[0.6em] w-[0.6em] rotate-45 rounded-[0.12em] bg-gradient-to-br from-azure to-cyan text-[clamp(1rem,2.4vw,2.2rem)]" />
          </span>
        ))}
      </motion.div>
    </motion.div>
  );
}

export default function Marquee() {
  const { t } = usePrefs();
  const a = t("marquee.a").split("|");
  const b = t("marquee.b").split("|");
  return (
    <section aria-hidden data-field="dust" className="relative select-none overflow-hidden py-16 md:py-24">
      <Row words={a} dir={1} />
      <Row words={b} dir={-1} outline />
    </section>
  );
}
