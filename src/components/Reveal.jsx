import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

// blurring a block of text while the page scrolls is too much for a phone
const blur = (px) => (typeof window !== "undefined" && window.innerWidth < 768 ? {} : { filter: `blur(${px}px)` });

/** Fades a block up into place the first time it scrolls into view. */
export function Fade({ as = "div", children, delay = 0, y = 28, className = "", ...rest }) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={reduce ? false : { opacity: 0, y, ...blur(6) }}
      whileInView={{ opacity: 1, y: 0, ...blur(0) }}
      viewport={{ once: true, margin: "-12% 0px -12% 0px" }}
      transition={{ duration: 1.1, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** Splits a string into words that rise in one after another. */
export function Words({ text, className = "", wordClass = "", delay = 0, stagger = 0.07 }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  return (
    <motion.span
      className={className}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ staggerChildren: stagger, delayChildren: delay }}
    >
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden align-bottom pb-[0.1em] -mb-[0.1em]">
          <motion.span
            className={`inline-block ${wordClass}`}
            variants={{ hidden: { y: "110%" }, show: { y: "0%" } }}
            transition={{ duration: 1, ease: EASE }}
          >
            {w}
            {i < words.length - 1 ? "\u00a0" : ""}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

/** The two-line uppercase section title: white first line, gradient second line. */
export function Title({ top, bottom, align = "left", as = "h2", className = "" }) {
  const Tag = as;
  return (
    <Tag
      className={`font-display font-extrabold uppercase leading-[1.02] tracking-[0.01em] text-[clamp(1.8rem,4.6vw,3.9rem)] ${
        align === "center" ? "text-center" : ""
      } ${className}`}
    >
      <span className="block">
        <Words key={top} text={top} />
      </span>
      <span className="block">
        <Words key={bottom} text={bottom} wordClass="grad-text" delay={0.12} />
      </span>
    </Tag>
  );
}

/** Small dot — line — dot divider used under centred statements. */
export function Divider({ className = "" }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden>
      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
      <motion.span
        className="block h-[2px] w-20 origin-center rounded bg-gradient-to-r from-accent-deep to-accent"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: EASE, delay: 0.3 }}
      />
      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
    </div>
  );
}
