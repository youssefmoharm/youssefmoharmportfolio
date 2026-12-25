/** Monogram: a Y whose right arm runs on into an M. */
export default function Logo({ className = "h-9 w-auto" }) {
  return (
    <svg viewBox="0 0 64 44" className={className} fill="none" aria-hidden>
      <path d="M3 4 L17 22 L17 40" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M31 4 L17 22" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" />
      <path d="M31 40 L31 4 L45 24 L59 4 L59 40" stroke="url(#lg)" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
      <defs>
        <linearGradient id="lg" x1="31" y1="4" x2="59" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="rgb(var(--accent-soft))" />
          <stop offset="1" stopColor="rgb(var(--accent-deep))" />
        </linearGradient>
      </defs>
    </svg>
  );
}
