import { Line } from "./Reveal";

/**
 * Section opener: running index on the left, title set large, optional
 * aside on the right. Mirrors an editorial table-of-contents rhythm.
 */
export default function SectionHead({ index, label, title, aside }) {
  return (
    <header className="grid grid-cols-12 gap-x-5 gap-y-6 pb-10 md:pb-16">
      <div className="col-span-12 md:col-span-3 flex items-baseline gap-3 label">
        <span className="text-ink">({index})</span>
        <span>{label}</span>
      </div>
      <h2 className="col-span-12 md:col-span-6 lg:col-span-7 text-[clamp(2.4rem,5.2vw,5rem)] leading-[0.95] tracking-tightest font-medium">
        {title}
      </h2>
      {aside && (
        <div className="col-span-12 md:col-span-3 lg:col-span-2 md:text-right text-sm text-muted leading-relaxed md:self-end">
          {aside}
        </div>
      )}
    </header>
  );
}

export { Line };
