import SectionHead from "../components/SectionHead";
import { Fade } from "../components/Reveal";
import { SKILLS } from "../data/portfolioData";

const PRINCIPLES = [
  {
    title: "Systems over models",
    text: "Every model is part of a system. Before tuning anything I want to understand the data, the constraints, and what “good” actually means for the problem.",
  },
  {
    title: "Code meant to be reread",
    text: "Clear structure, sensible naming, and evaluation that catches problems early — written for me in three months, or a teammate tomorrow.",
  },
  {
    title: "Measured, then shipped",
    text: "I want to apply ML to real, measurable problems, on a team that cares about evaluation rigour and deployment as much as the newest architecture.",
  },
];

const FACTS = [
  { value: "500+", label: "Hours of AI/ML training at ITI" },
  { value: "500+", label: "Training datasets refined for Outlier AI" },
  { value: "150+", label: "Students reached through IEEE workshops" },
  { value: "’27", label: "B.Sc. Computer Science, AIU" },
];

export default function About() {
  return (
    <section id="about" className="shell pt-28 md:pt-44">
      <SectionHead
        index="03"
        label="Background"
        title={
          <>
            Engineer first,{" "}
            <span className="font-serif italic font-normal">ML by focus.</span>
          </>
        }
      />

      <div className="grid grid-cols-12 gap-x-5 gap-y-10">
        <Fade className="col-span-12 md:col-span-6 md:col-start-4">
          <p className="text-[clamp(1.3rem,2vw,1.75rem)] leading-[1.25] tracking-[-0.015em]">
            I’m a Computer Science student at Alamein International University in
            Alexandria, graduating in 2027. I treat every course as a reason to build
            something that works end to end, not just to hand in an assignment.
          </p>
        </Fade>

        <Fade className="col-span-12 md:col-span-3 md:col-start-4 text-muted leading-relaxed space-y-4" delay={0.1}>
          <p>
            That habit produced real work: a forward-chaining medical diagnosis system
            with MYCIN certainty factors, a transport optimiser for Greater Cairo built on
            Dijkstra, A* and dynamic programming, and a fraud-detection pipeline
            benchmarking four classifiers.
          </p>
        </Fade>
        <Fade className="col-span-12 md:col-span-3 text-muted leading-relaxed space-y-4" delay={0.18}>
          <p>
            Alongside university I completed ITI’s six-month AI/ML programme, refined
            training data for Outlier AI, and help run workshops at IEEE.
          </p>
          <p>
            I’m trying to get genuinely good at the unglamorous parts of ML engineering:
            data quality, evaluation, and shipping something reliable.
          </p>
        </Fade>
      </div>

      {/* Facts */}
      <div className="mt-20 md:mt-28 grid grid-cols-2 md:grid-cols-4 rule">
        {FACTS.map((f, i) => (
          <Fade
            key={f.label}
            delay={i * 0.06}
            className={`py-6 md:py-8 pr-4 border-b border-line md:border-b-0 ${
              i % 2 === 1 ? "pl-4 border-l border-line" : ""
            } ${i > 0 ? "md:pl-5 md:border-l md:border-line" : ""}`}
          >
            <p className="text-[clamp(2.6rem,5vw,4.5rem)] leading-none tracking-tightest font-medium">
              {f.value}
            </p>
            <p className="mt-3 text-sm text-muted max-w-[14rem]">{f.label}</p>
          </Fade>
        ))}
      </div>

      {/* Principles */}
      <div className="mt-20 md:mt-28 grid grid-cols-12 gap-x-5">
        <p className="col-span-12 md:col-span-3 label pb-6">How I work</p>
        <ol className="col-span-12 md:col-span-9 rule">
          {PRINCIPLES.map((p, i) => (
            <Fade as="li" key={p.title} delay={i * 0.06} className="grid grid-cols-9 gap-x-5 gap-y-2 border-b border-line py-6">
              <span className="col-span-1 font-mono text-xs text-muted pt-2">0{i + 1}</span>
              <h3 className="col-span-8 md:col-span-3 text-2xl tracking-[-0.02em]">{p.title}</h3>
              <p className="col-span-8 col-start-2 md:col-start-auto md:col-span-5 text-muted leading-relaxed">
                {p.text}
              </p>
            </Fade>
          ))}
        </ol>
      </div>

      {/* Toolkit */}
      <div className="mt-20 md:mt-28 grid grid-cols-12 gap-x-5">
        <p className="col-span-12 md:col-span-3 label pb-6">Toolkit</p>
        <div className="col-span-12 md:col-span-9 grid grid-cols-2 lg:grid-cols-5 gap-x-5 gap-y-10 rule pt-6">
          {SKILLS.map((group, i) => (
            <Fade key={group.category} delay={i * 0.05}>
              <p className="label text-ink mb-4">{group.category}</p>
              <ul className="space-y-1.5 text-[15px]">
                {group.items.map((s) => (
                  <li key={s.name} className="flex items-center gap-2">
                    {s.name}
                    {s.level === "Expert" && (
                      <span className="h-1.5 w-1.5 rounded-full bg-signal" title="Primary tool" aria-label="primary tool" />
                    )}
                  </li>
                ))}
              </ul>
            </Fade>
          ))}
        </div>
        <p className="col-span-12 md:col-span-9 md:col-start-4 mt-8 label flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden /> Daily drivers
        </p>
      </div>
    </section>
  );
}
