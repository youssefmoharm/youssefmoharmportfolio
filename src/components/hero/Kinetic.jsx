import { motion, useReducedMotion } from "framer-motion";
import { EASE } from "../../lib/heroMotion";

/* A line that rises letter by letter (word by word in Arabic, where splitting
   letters would break the joined script). */
export default function Kinetic({ text, className = "", delay = 0, play, lang }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  let k = 0;
  return (
    <span className={"block " + className}>
      {words.map((w, wi) => (
        <span key={wi} className="inline-block whitespace-nowrap">
          {(lang === "ar" ? [w] : [...w]).map((ch, ci) => (
            <span key={ci} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
              <motion.span
                className="inline-block"
                initial={reduce ? false : { y: "115%", rotate: 8 }}
                animate={play ? { y: "0%", rotate: 0 } : undefined}
                transition={{ duration: 0.9, ease: EASE, delay: delay + k++ * 0.028 }}
              >
                {ch}
              </motion.span>
            </span>
          ))}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </span>
  );
}
