import { M_STEMS, STROKE, Y_ARMS } from "../lib/monogram";

/** Monogram: a gold Y standing inside an M. */
export default function Logo({ className = "h-9 w-auto" }) {
  return (
    <svg viewBox="6 8 52 49" className={className} fill="none" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={M_STEMS.join(" ")} stroke="currentColor" />
      <path d={Y_ARMS.join(" ")} stroke="rgb(var(--accent))" />
    </svg>
  );
}
