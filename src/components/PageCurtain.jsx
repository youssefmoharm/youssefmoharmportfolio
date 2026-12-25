import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";

/* A gradient sheet that sweeps off the screen each time the route changes. */
export default function PageCurtain({ path }) {
  const reduce = useReducedMotion();
  const [first] = useState(path);
  if (reduce || path === first) return null;
  return (
    <AnimatePresence mode="wait">
      <motion.div key={path} aria-hidden className="pointer-events-none fixed inset-0 z-[90]">
        <motion.div
          className="absolute inset-0 origin-top bg-gradient-to-b from-accent-deep via-accent to-accent-soft"
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1], delay: 0.22 }}
        />
        <motion.div
          className="absolute inset-0 origin-top bg-night"
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1], delay: 0.05 }}
        />
      </motion.div>
    </AnimatePresence>
  );
}
