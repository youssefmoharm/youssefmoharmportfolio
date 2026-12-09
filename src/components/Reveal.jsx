import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

/**
 * Masked line reveal: content slides up from behind an overflow-hidden edge.
 * Used for headings so type arrives the way it would in print-to-screen work,
 * rather than a generic fade.
 */
export function Line({ children, delay = 0, className = "", as = "span" }) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <span className={`block overflow-hidden pb-[0.08em] -mb-[0.08em] ${className}`}>
      <Tag
        className="block"
        initial={reduce ? false : { y: "105%" }}
        whileInView={{ y: "0%" }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 1.05, ease: EASE, delay }}
      >
        {children}
      </Tag>
    </span>
  );
}

/** Quiet fade + lift for body copy and rows. */
export function Fade({ children, delay = 0, className = "", y = 16, as = "div" }) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </Tag>
  );
}
