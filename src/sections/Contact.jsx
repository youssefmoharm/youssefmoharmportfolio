import { useState } from "react";
import { Line, Fade } from "../components/Reveal";
import LocalTime from "../components/LocalTime";
import { SOCIAL_LINKS } from "../data/portfolioData";

const EMAIL = "youssefmoharm74@gmail.com";

export default function Contact() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section id="contact" className="bg-ink text-paper">
      <div className="shell pt-28 md:pt-40 pb-10">
        <div className="grid grid-cols-12 gap-5 label !text-paper/55 pb-10">
          <span className="col-span-6 md:col-span-3">
            <span className="text-paper">(06)</span> Contact
          </span>
          <span className="col-span-6 md:col-span-9 md:text-right">Replies usually within a day or two</span>
        </div>

        <h2 className="text-[clamp(3.4rem,11vw,11rem)] leading-[0.86] tracking-tightest font-medium">
          <Line>Have a role</Line>
          <Line delay={0.1}>
            <span className="font-serif italic font-normal">in mind?</span>
          </Line>
        </h2>

        <Fade className="mt-14 md:mt-20 grid grid-cols-12 gap-x-5 gap-y-8 items-end">
          <div className="col-span-12 md:col-span-8">
            <a
              href={`mailto:${EMAIL}`}
              className="group inline-flex items-baseline gap-3 text-[clamp(1.4rem,3.6vw,3.2rem)] tracking-[-0.03em] break-all"
            >
              <span className="link-u">{EMAIL}</span>
              <span className="text-[#B8601C] transition-transform duration-500 ease-out group-hover:translate-x-1 group-hover:-translate-y-1">
                ↗
              </span>
            </a>
            <div className="mt-4">
              <button
                type="button"
                onClick={copy}
                className="font-mono text-[11px] uppercase tracking-[0.08em] text-paper/55 hover:text-paper transition-colors"
                aria-live="polite"
              >
                {copied ? "Copied to clipboard" : "Copy address"}
              </button>
            </div>
          </div>
          <ul className="col-span-12 md:col-span-4 border-t border-paper/15">
            {SOCIAL_LINKS.filter((s) => s.label !== "Email").map((s) => (
              <li key={s.label} className="border-b border-paper/15">
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex justify-between py-3 text-lg"
                >
                  {s.label}
                  <span className="text-paper/50 group-hover:text-signal transition-colors">↗</span>
                </a>
              </li>
            ))}
            <li className="border-b border-paper/15">
              <a href="/Youssef-Moharm-resume.pdf" download="Youssef-Moharm-Resume.pdf" className="group flex justify-between py-3 text-lg">
                Download résumé
                <span className="text-paper/50 group-hover:text-signal transition-colors">↓</span>
              </a>
            </li>
          </ul>
        </Fade>

        <footer className="mt-28 md:mt-40 grid grid-cols-12 gap-5 border-t border-paper/15 pt-5 font-mono text-[11px] uppercase tracking-[0.08em] text-paper/55">
          <span className="col-span-6 md:col-span-3">© {new Date().getFullYear()} Youssef Moharm</span>
          <span className="col-span-6 md:col-span-3 text-right md:text-left">
            Alexandria — <LocalTime />
          </span>
          <span className="hidden md:block md:col-span-3">Designed & built by hand</span>
          <a href="#top" className="col-span-12 md:col-span-3 md:text-right hover:text-paper transition-colors">
            Back to top ↑
          </a>
        </footer>
      </div>
    </section>
  );
}
