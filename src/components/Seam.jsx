import { useRef } from "react";
import { motion, useReducedMotion, useScroll } from "framer-motion";

const PLATES = Array.from({ length: 24 }, (_, i) => i);

/* Between two parts of the page: a strip of the opening's plates that turn over,
   one after another, as it scrolls into view. The look is .seam in index.css. */
export default function Seam() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.98", "start 0.45"] });
  return (
    <motion.div ref={ref} aria-hidden className="seam" style={reduce ? undefined : { "--p": scrollYProgress }}>
      {PLATES.map((i) => (
        <i key={i} style={{ "--i": i }} />
      ))}
    </motion.div>
  );
}
