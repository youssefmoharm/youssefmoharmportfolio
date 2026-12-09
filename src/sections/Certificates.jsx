import { useMemo, useState } from "react";
import SectionHead from "../components/SectionHead";
import { Fade } from "../components/Reveal";
import { CERTIFICATIONS } from "../data/portfolioData";

const CATEGORIES = ["All", ...new Set(CERTIFICATIONS.map((c) => c.category))];
const INITIAL = 8;

export default function Certificates() {
  const [cat, setCat] = useState("All");
  const [expanded, setExpanded] = useState(false);

  const list = useMemo(
    () => (cat === "All" ? CERTIFICATIONS : CERTIFICATIONS.filter((c) => c.category === cat)),
    [cat]
  );
  const visible = expanded ? list : list.slice(0, INITIAL);

  return (
    <section id="certificates" className="shell pt-28 md:pt-44 pb-28 md:pb-44">
      <SectionHead
        index="05"
        label="Certificates"
        title={
          <>
            Coursework, <span className="font-serif italic font-normal">on record.</span>
          </>
        }
        aside="From ITI, IBM, Microsoft and Coursera. Each one opens the original PDF."
      />

      <div className="flex flex-wrap gap-x-6 gap-y-2 pb-6" role="tablist" aria-label="Filter certificates">
        {CATEGORIES.map((c) => {
          const count = c === "All" ? CERTIFICATIONS.length : CERTIFICATIONS.filter((x) => x.category === c).length;
          const active = c === cat;
          return (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setCat(c);
                setExpanded(false);
              }}
              className={`text-sm transition-colors ${active ? "text-ink" : "text-muted hover:text-ink"}`}
            >
              {c}
              <sup className="ml-0.5 font-mono text-[10px]">{count}</sup>
              {active && <span className="block h-px bg-ink mt-0.5" />}
            </button>
          );
        })}
      </div>

      <ul className="rule">
        {visible.map((c) => (
          <li key={c.id} className="border-b border-line">
            <a
              href={encodeURI(c.file)}
              target="_blank"
              rel="noopener noreferrer"
              className="group grid grid-cols-12 items-baseline gap-x-5 gap-y-1 py-4"
            >
              <span className="col-span-12 md:col-span-6 text-lg tracking-[-0.01em] transition-transform duration-500 ease-out md:group-hover:translate-x-2">
                {c.title}
              </span>
              <span className="col-span-7 md:col-span-3 text-sm text-muted">{c.issuer}</span>
              <span className="hidden md:block md:col-span-2 label">{c.category}</span>
              <span className="col-span-5 md:col-span-1 text-right label group-hover:text-signal transition-colors">
                PDF ↗
              </span>
            </a>
          </li>
        ))}
      </ul>

      {list.length > INITIAL && (
        <Fade className="pt-6">
          <button type="button" onClick={() => setExpanded((v) => !v)} className="link-u text-sm">
            {expanded ? "Show fewer" : `Show all ${list.length}`}
          </button>
        </Fade>
      )}
    </section>
  );
}
