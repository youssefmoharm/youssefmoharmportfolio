import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import SectionHead from "../components/SectionHead";
import { Fade } from "../components/Reveal";
import { PROJECTS } from "../data/portfolioData";

// Lead with the most substantial, recent work.
const ORDER = [
  "text-to-sql-platform",
  "misinformation",
  "examly",
  "nerve",
  "fraud-detection",
  "smart-city",
  "medical-diagnosis",
  "image-enhancer",
  "image-enhancement-web",
  "computer-network",
];
const ALL = ORDER.map((id) => PROJECTS.find((p) => p.id === id)).filter(Boolean);
const FEATURED = ALL.slice(0, 3);
const WORK = ALL.slice(3);

const status = (p) => (p.demo ? "Live" : "Source on GitHub");

function FeaturedCard({ project, index }) {
  const href = project.demo || project.github;
  return (
    <Fade delay={index * 0.08} as="article" className="group flex flex-col">
      <a href={href} target="_blank" rel="noopener noreferrer" className="block">
        <div className="aspect-[4/3] overflow-hidden border border-line">
          <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]">
            <Plate project={project} index={index} />
          </div>
        </div>
      </a>
      <div className="mt-4 flex items-center justify-between label">
        <span className="flex items-center gap-2">
          <span className={`h-1.5 w-1.5 rounded-full ${project.demo ? "bg-ok" : "bg-signal"}`} aria-hidden />
          {status(project)}
        </span>
        <span>{project.discipline}</span>
      </div>
      <h3 className="mt-3 text-2xl leading-[1.1] tracking-[-0.02em]">{project.title}</h3>
      <p className="mt-3 text-sm text-muted leading-relaxed">{project.impact}</p>
      <div className="mt-4 flex gap-5 text-sm">
        {project.github && (
          <a href={project.github} target="_blank" rel="noopener noreferrer" className="link-u">
            Source ↗
          </a>
        )}
        {project.demo && (
          <a href={project.demo} target="_blank" rel="noopener noreferrer" className="link-u">
            Visit site ↗
          </a>
        )}
      </div>
    </Fade>
  );
}

const pad = (n) => String(n).padStart(2, "0");

function Plate({ project, index }) {
  if (project.cover) {
    return <img src={project.cover} alt="" className="h-full w-full object-cover" loading="lazy" />;
  }
  return (
    <div className="flex h-full w-full flex-col justify-between bg-paper-3 p-5 text-ink">
      <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
        <span>{pad(index + 1)}</span>
        <span>{project.discipline}</span>
      </div>
      <p className="font-serif italic text-[2.1rem] leading-[0.95]">{project.title}</p>
      <div className="flex flex-wrap gap-x-3 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
        {project.tech.slice(0, 4).map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    </div>
  );
}

export default function Work() {
  const [hovered, setHovered] = useState(null);
  const [open, setOpen] = useState(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 30, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 30, mass: 0.6 });

  const onMove = (e) => {
    x.set(e.clientX + 28);
    y.set(e.clientY - 110);
  };

  const hoveredIndex = WORK.findIndex((p) => p.id === hovered);
  const showPreview = hovered && hovered !== open;

  return (
    <section id="work" className="shell pt-24 md:pt-36">
      <SectionHead
        index="02"
        label="Selected work"
        title={
          <>
            Selected work,{" "}
            <span className="font-serif italic font-normal whitespace-nowrap">2023 – now</span>
          </>
        }
        aside={`${ALL.length} projects across ML, NLP, systems and product. Three to start with, the rest below.`}
      />

      <div className="grid gap-x-5 gap-y-14 md:grid-cols-3 pb-20 md:pb-28">
        {FEATURED.map((p, i) => (
          <FeaturedCard key={p.id} project={p} index={i} />
        ))}
      </div>

      <p className="label pb-6">More projects</p>

      {/* Column labels */}
      <div className="hidden md:grid grid-cols-12 gap-5 label pb-3">
        <span className="col-span-1">No.</span>
        <span className="col-span-5">Project</span>
        <span className="col-span-3">Discipline</span>
        <span className="col-span-3 text-right">Stack</span>
      </div>

      <ul className="rule" onMouseMove={onMove} onMouseLeave={() => setHovered(null)}>
        {WORK.map((p, i) => {
          const isOpen = open === p.id;
          return (
            <li key={p.id} className="border-b border-line">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : p.id)}
                onMouseEnter={() => setHovered(p.id)}
                aria-expanded={isOpen}
                aria-controls={`work-${p.id}`}
                className="group grid w-full grid-cols-12 items-baseline gap-x-5 gap-y-1 py-5 md:py-6 text-left"
              >
                <span className="col-span-2 md:col-span-1 font-mono text-xs text-muted">{pad(i + 4)}</span>
                <span className="col-span-10 md:col-span-5 text-[clamp(1.4rem,2.6vw,2.4rem)] leading-[1.05] tracking-[-0.03em] transition-transform duration-500 ease-out md:group-hover:translate-x-3">
                  {p.title}
                  {p.demo && (
                    <span className="ml-3 align-middle inline-block rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                      Live
                    </span>
                  )}
                </span>
                <span className="col-span-10 col-start-3 md:col-start-auto md:col-span-3 text-sm text-muted">
                  {p.discipline}
                </span>
                <span className="hidden md:flex col-span-3 justify-end items-baseline gap-4 font-mono text-[11px] text-muted">
                  <span className="truncate">{p.tech.slice(0, 3).join(" / ")}</span>
                  <span
                    className={`inline-block text-ink text-base transition-transform duration-500 ease-out ${
                      isOpen ? "rotate-45" : ""
                    }`}
                    aria-hidden
                  >
                    +
                  </span>
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`work-${p.id}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="grid grid-cols-12 gap-x-5 gap-y-8 pb-10 pt-2">
                      <div className="col-span-12 md:col-span-4 md:col-start-2">
                        <div className="aspect-[5/3] overflow-hidden border border-line">
                          <Plate project={p} index={i + 3} />
                        </div>
                      </div>
                      <div className="col-span-12 md:col-span-4">
                        <p className="text-lg leading-snug tracking-[-0.01em]">{p.description}</p>
                        <ul className="mt-6 space-y-2 text-sm text-muted">
                          {p.highlights.map((h) => (
                            <li key={h} className="flex gap-3">
                              <span className="text-signal" aria-hidden>—</span>
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="col-span-12 md:col-span-3 flex flex-col gap-6">
                        <div>
                          <p className="label mb-2">Outcome</p>
                          <p className="text-sm leading-relaxed">{p.impact}</p>
                        </div>
                        <div>
                          <p className="label mb-2">Stack</p>
                          <p className="font-mono text-xs leading-relaxed text-muted">{p.tech.join(", ")}</p>
                        </div>
                        <div className="flex gap-5 text-sm">
                          {p.github && (
                            <a href={p.github} target="_blank" rel="noopener noreferrer" className="link-u">
                              Source ↗
                            </a>
                          )}
                          {p.demo && (
                            <a href={p.demo} target="_blank" rel="noopener noreferrer" className="link-u">
                              Visit site ↗
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>

      {/* Cursor-following preview, desktop pointers only */}
      <motion.div
        aria-hidden
        style={{ x: sx, y: sy }}
        className="pointer-events-none fixed left-0 top-0 z-40 hidden [@media(hover:hover)]:md:block"
      >
        <AnimatePresence>
          {showPreview && (
            <motion.div
              key={hovered}
              initial={{ opacity: 0, scale: 0.92, rotate: -2 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="h-[200px] w-[320px] overflow-hidden shadow-[0_30px_60px_-20px_rgba(0,0,0,0.35)]"
            >
              <Plate project={WORK[hoveredIndex]} index={hoveredIndex + 3} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <Fade className="pt-6 flex justify-end">
        <a
          href="https://github.com/youssefmoharm"
          target="_blank"
          rel="noopener noreferrer"
          className="link-u text-sm"
        >
          More on GitHub ↗
        </a>
      </Fade>
    </section>
  );
}
