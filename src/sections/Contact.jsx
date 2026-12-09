import { useState } from "react";
import { Fade, Words } from "../components/Reveal";
import { Arrow } from "../components/Header";
import { SOCIAL_LINKS } from "../data/portfolioData";

const EMAIL = "youssefmoharm74@gmail.com";
const TOPICS = ["Full-time role", "Internship", "Freelance project", "Something else"];

export default function Contact({ scrollTo }) {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [form, setForm] = useState({ name: "", email: "", company: "", message: "" });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const subject = `${topic} · ${form.name || "Hello"}${form.company ? ` (${form.company})` : ""}`;
    const body = `${form.message}\n\n${form.name}${form.email ? `\n${form.email}` : ""}${form.company ? `\n${form.company}` : ""}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section id="contact" data-field="wave" data-field-y="0.1" className="relative pb-10 pt-20 md:pt-28">
      <div className="shell">
        <Fade className="glass glow-edge rounded-[2rem] p-7 md:p-14">
          <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
            <div>
              <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.15] text-white">
                <Words text="Have a role in mind?" />
                <br />
                <Words text="Let’s talk about it!" wordClass="grad-text" delay={0.2} />
              </h2>
              <p className="mt-6 max-w-md font-display text-[17px] leading-relaxed text-white/80">
                Tell me about the team and the problem. I reply within a day or two.
              </p>
              <span className="mt-10 block h-[2px] w-14 rounded bg-gradient-to-r from-azure to-cyan" aria-hidden />
              <a href={`mailto:${EMAIL}`} className="mt-8 block break-all font-display text-[clamp(1.1rem,1.9vw,1.6rem)] text-cyan hover:text-white">
                {EMAIL}
              </a>
              <ul className="mt-6 flex flex-wrap gap-x-7 gap-y-3 font-display text-[15px]">
                {SOCIAL_LINKS.filter((s) => s.label !== "Email").map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 text-white/80 hover:text-white">
                      <span className="u-line pb-0.5">{s.label}</span> <Arrow className="h-3 w-3" />
                    </a>
                  </li>
                ))}
                <li>
                  <a href="/Youssef-Moharm-resume.pdf" download="Youssef-Moharm-Resume.pdf" className="group inline-flex items-center gap-2 text-white/80 hover:text-white">
                    <span className="u-line pb-0.5">Résumé (PDF)</span> ↓
                  </a>
                </li>
              </ul>
            </div>

            <form onSubmit={submit} className="space-y-8">
              <p className="eyebrow">Write to me</p>
              <div className="grid gap-8 sm:grid-cols-2">
                <label className="block">
                  <span className="sr-only">Name</span>
                  <input className="field" placeholder="Name" value={form.name} onChange={set("name")} autoComplete="name" required />
                </label>
                <label className="block">
                  <span className="sr-only">Email address</span>
                  <input className="field" type="email" placeholder="Email address" value={form.email} onChange={set("email")} autoComplete="email" />
                </label>
                <label className="block sm:col-span-2">
                  <span className="sr-only">Company or team</span>
                  <input className="field" placeholder="Company or team" value={form.company} onChange={set("company")} autoComplete="organization" />
                </label>
              </div>
              <fieldset>
                <legend className="mb-4 font-sans text-[15px] text-white">What is it about?</legend>
                <div className="flex flex-wrap gap-2.5">
                  {TOPICS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTopic(t)}
                      aria-pressed={topic === t}
                      className={`rounded-full border px-5 py-2 font-display text-[13.5px] transition-all duration-300 ${
                        topic === t ? "border-cyan bg-cyan/10 text-white" : "border-white/25 text-white/75 hover:border-white/60"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="block">
                <span className="sr-only">Message</span>
                <textarea className="field min-h-[120px] resize-y" placeholder="Tell me about the role or project." value={form.message} onChange={set("message")} required />
              </label>
              <div>
                <button type="submit" className="btn-grad w-full justify-center">
                  Send <Arrow className="h-4 w-4" />
                </button>
                <p className="mt-3 text-center text-[12px] text-white/40">Opens your email app with the message filled in.</p>
              </div>
            </form>
          </div>
        </Fade>

        <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 font-display text-[13px] text-white/45">
          <span>© {new Date().getFullYear()} Youssef Moharm</span>
          <a
            href="#home"
            onClick={(e) => (e.preventDefault(), scrollTo("#home"))}
            className="hover:text-white"
          >
            Back to top ↑
          </a>
        </footer>
      </div>
    </section>
  );
}
