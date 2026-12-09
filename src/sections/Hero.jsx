import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Line, Fade } from "../components/Reveal";
import profileImg from "../assets/profile.jpg";

const LINKS = [
  { label: "Résumé", meta: "PDF", href: "/Youssef-Moharm-resume.pdf", external: true },
  { label: "GitHub", meta: "@youssefmoharm", href: "https://github.com/youssefmoharm", external: true },
  { label: "LinkedIn", meta: "in/youssefmoharm", href: "https://www.linkedin.com/in/youssefmoharm", external: true },
  { label: "Email", meta: "Write me", href: "#contact" },
];

export default function Hero() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const imgY = useTransform(scrollY, [0, 900], ["0%", reduce ? "0%" : "12%"]);

  return (
    <section id="top" className="relative pt-24 md:pt-28">
      <div className="shell">
        {/* Meta row */}
        <Fade className="grid grid-cols-12 gap-5 label pb-6 md:pb-10">
          <p className="col-span-6 md:col-span-3">
            <span className="text-ink">AI Engineer</span>
            <br />
            Portfolio — 2026
          </p>
          <p className="col-span-6 md:col-span-3">
            Based in
            <br />
            <span className="text-ink">Alexandria, Egypt</span>
          </p>
          <p className="hidden md:block md:col-span-3">
            Currently
            <br />
            <span className="text-ink">CS at AIU, class of ’27</span>
          </p>
          <p className="hidden md:flex md:col-span-3 md:justify-end items-start gap-2">
            <span className="mt-[3px] inline-block h-2 w-2 rounded-full bg-signal" aria-hidden />
            <span>
              <span className="text-ink">Open to roles</span>
              <br />
              Full-time & internships
            </span>
          </p>
        </Fade>

        {/* Name */}
        <h1 className="sr-only">Youssef Moharm — AI and Machine Learning Engineer</h1>
        <div
          aria-hidden
          className="font-medium tracking-tightest leading-[0.82] text-[clamp(4.2rem,17.2vw,16.5rem)] select-none"
        >
          <Line delay={0.1}>Youssef</Line>
          <Line delay={0.22} className="text-right">
            <span className="font-serif italic font-normal tracking-[-0.03em] mr-[0.06em]">M</span>oharm
          </Line>
        </div>

        {/* Lower grid */}
        <div className="grid grid-cols-12 gap-x-5 gap-y-10 pt-10 md:pt-14 pb-20 md:pb-28">
          <Fade delay={0.35} className="col-span-12 sm:col-span-6 md:col-span-3 order-2 md:order-1">
            <figure>
              <div className="relative aspect-[4/5] overflow-hidden bg-paper-2">
                <motion.img
                  src={profileImg}
                  alt="Portrait of Youssef Moharm in Alexandria"
                  style={{ y: imgY, scale: 1.75, transformOrigin: "50% 28%" }}
                  className="absolute inset-0 h-[115%] w-full object-cover object-[50%_28%] grayscale-[25%] brightness-[0.92] contrast-[1.05] transition-[filter] duration-700 hover:grayscale-0"
                  loading="eager"
                />
              </div>
              <figcaption className="label mt-3 flex justify-between">
                <span>Fig. 01</span>
                <span>Alexandria, EG</span>
              </figcaption>
            </figure>
          </Fade>

          <Fade delay={0.45} className="col-span-12 md:col-span-5 md:col-start-5 order-1 md:order-2">
            <p className="text-[clamp(1.35rem,2.3vw,2.05rem)] leading-[1.18] tracking-[-0.02em]">
              I build AI systems where a model’s output is{" "}
              <em className="font-serif text-[1.08em]">checked before it reaches anyone</em>: language
              models over real databases, NLP pipelines, and classical ML that holds up outside the
              notebook.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#method"
                className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm text-paper transition-colors hover:bg-signal"
              >
                See how I build
                <span className="transition-transform duration-500 ease-out group-hover:translate-y-0.5">↓</span>
              </a>
              <a
                href="#work"
                className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm transition-colors hover:border-ink"
              >
                Selected work
              </a>
            </div>
          </Fade>

          <Fade delay={0.55} className="col-span-12 sm:col-span-6 md:col-span-3 order-3 md:col-start-10 self-end">
            <ul className="rule">
              {LINKS.map((l) => (
                <li key={l.label} className="border-b border-line">
                  <a
                    href={l.href}
                    target={l.external ? "_blank" : undefined}
                    rel={l.external ? "noopener noreferrer" : undefined}
                    className="group flex items-baseline justify-between py-3"
                  >
                    <span className="text-lg tracking-tight">{l.label}</span>
                    <span className="label transition-colors group-hover:text-signal">
                      {l.meta}{" "}
                      <span className="inline-block transition-transform duration-500 ease-out group-hover:translate-x-1 group-hover:-translate-y-0.5">
                        ↗
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Fade>
        </div>
      </div>
    </section>
  );
}
