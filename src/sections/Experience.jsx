import SectionHead from "../components/SectionHead";
import { Fade } from "../components/Reveal";
import { EXPERIENCE } from "../data/portfolioData";

const TYPE = { work: "Work", training: "Training", community: "Community", education: "Education" };

export default function Experience() {
  return (
    <section id="experience" className="shell pt-28 md:pt-44">
      <SectionHead
        index="03"
        label="Experience"
        title={
          <>
            Where I’ve <span className="font-serif italic font-normal">learned</span> by doing.
          </>
        }
      />

      <ol className="rule">
        {EXPERIENCE.map((e, i) => (
          <Fade
            as="li"
            key={e.title}
            delay={i * 0.05}
            className="grid grid-cols-12 gap-x-5 gap-y-4 border-b border-line py-8 md:py-10"
          >
            <div className="col-span-12 md:col-span-3 flex md:flex-col justify-between md:justify-start gap-2">
              <span className="font-mono text-xs tabular-nums">{e.period}</span>
              <span className="label">{TYPE[e.type] ?? e.type}</span>
            </div>
            <div className="col-span-12 md:col-span-4">
              <h3 className="text-[clamp(1.4rem,2.2vw,2rem)] leading-[1.1] tracking-[-0.025em]">{e.title}</h3>
              <p className="mt-2 text-muted">
                {e.org} <span className="opacity-60">· {e.location}</span>
              </p>
            </div>
            <div className="col-span-12 md:col-span-5">
              <p className="leading-relaxed">{e.description}</p>
              <ul className="mt-4 space-y-2 text-sm text-muted">
                {e.points.map((pt) => (
                  <li key={pt} className="flex gap-3">
                    <span className="text-signal" aria-hidden>—</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Fade>
        ))}
      </ol>
    </section>
  );
}
