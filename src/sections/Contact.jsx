import { useState } from "react";
import { Fade, Words } from "../components/Reveal";
import { Arrow } from "../components/Header";
import { SOCIAL_LINKS } from "../data/portfolioData";
import { usePrefs } from "../lib/prefs";
import SiteLinks from "../components/SiteLinks";

const EMAIL = "youssefmoharm74@gmail.com";
const EMPTY = { name: "", email: "", company: "", message: "", website: "" };
const TOPICS = ["full", "intern", "freelance", "other"];

export default function Contact({ go }) {
  const { t } = usePrefs();
  const [topic, setTopic] = useState(TOPICS[0]);
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const mailto = () => {
    const subject = `${t(`topic.${topic}`)} · ${form.name}${form.company ? ` (${form.company})` : ""}`;
    const body = `${form.message}

${form.name}
${form.email}${form.company ? `
${form.company}` : ""}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, topic }),
      });
      if (!r.ok) throw new Error(r.status);
      setStatus("sent");
      setForm(EMPTY);
    } catch {
      setStatus("mail");
      mailto();
    }
  };

  return (
    <section id="contact" data-field="wave" data-field-y="0.1" className="relative pb-10 pt-16 md:pt-20">
      <div className="shell">
        <Fade className="glass glow-edge rounded-[2rem] p-7 md:p-14">
          <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
            <div>
              <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.15] text-ink">
                <Words key={t("contact.a")} text={t("contact.a")} />
                <br />
                <Words key={t("contact.b")} text={t("contact.b")} wordClass="grad-text" delay={0.2} />
              </h2>
              <p className="mt-6 max-w-md font-display text-[17px] leading-relaxed text-ink/80">
                {t("contact.body")}
              </p>
              <span className="mt-10 block h-[2px] w-14 rounded bg-gradient-to-r from-accent-deep to-accent" aria-hidden />
              <a href={`mailto:${EMAIL}`} dir="ltr" className="mt-8 block break-all text-start font-display text-[clamp(1.1rem,1.9vw,1.6rem)] text-accent hover:text-ink">
                {EMAIL}
              </a>
              <ul className="mt-6 flex flex-wrap gap-x-7 gap-y-3 font-display text-[15px]">
                {SOCIAL_LINKS.filter((s) => s.label !== "Email").map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 text-ink/80 hover:text-ink">
                      <span className="u-line pb-0.5">{s.label}</span> <Arrow className="h-3 w-3" />
                    </a>
                  </li>
                ))}
                <li>
                  <a href="/Youssef-Moharm-resume.pdf" download="Youssef-Moharm-Resume.pdf" className="group inline-flex items-center gap-2 text-ink/80 hover:text-ink">
                    <span className="u-line pb-0.5">{t("resumePdf")}</span> ↓
                  </a>
                </li>
              </ul>
            </div>

            <form id="write" onSubmit={submit} className="scroll-mt-24 space-y-8">
              <p className="eyebrow">{t("contact.write")}</p>
              <div className="grid gap-8 sm:grid-cols-2">
                <label className="block">
                  <span className="sr-only">{t("contact.name")}</span>
                  <input className="field" placeholder={t("contact.name")} value={form.name} onChange={set("name")} autoComplete="name" required />
                </label>
                <label className="block">
                  <span className="sr-only">{t("contact.email")}</span>
                  <input className="field" type="email" placeholder={t("contact.email")} value={form.email} onChange={set("email")} autoComplete="email" required />
                </label>
                <label className="block sm:col-span-2">
                  <span className="sr-only">{t("contact.company")}</span>
                  <input className="field" placeholder={t("contact.company")} value={form.company} onChange={set("company")} autoComplete="organization" />
                </label>
              </div>
              {/* bots fill every field; people never see this one */}
              <input className="hidden" name="website" tabIndex={-1} autoComplete="off" aria-hidden value={form.website} onChange={set("website")} />
              <fieldset>
                <legend className="mb-4 font-sans text-[15px] text-ink">{t("contact.about")}</legend>
                <div className="flex flex-wrap gap-2.5">
                  {TOPICS.map((x) => (
                    <button
                      key={x}
                      type="button"
                      onClick={() => setTopic(x)}
                      aria-pressed={topic === x}
                      className={`rounded-full border px-5 py-2 font-display text-[13.5px] transition-all duration-300 ${
                        topic === x ? "border-accent bg-accent/10 text-ink" : "border-ink/25 text-ink/75 hover:border-ink/60"
                      }`}
                    >
                      {t(`topic.${x}`)}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="block">
                <span className="sr-only">{t("contact.message")}</span>
                <textarea className="field min-h-[120px] resize-y" placeholder={t("contact.message")} value={form.message} onChange={set("message")} required />
              </label>
              <div>
                <button type="submit" disabled={status === "sending"} className="btn-grad w-full justify-center disabled:opacity-60">
                  {status === "sending" ? t("contact.sending") : t("contact.send")} <Arrow className="h-4 w-4" />
                </button>
                <p role="status" className="mt-3 text-center text-[13px] text-ink/70">
                  {t(status === "sent" ? "contact.sent" : status === "mail" ? "contact.mail" : "contact.note")}
                </p>
              </div>
            </form>
          </div>
        </Fade>

        <footer className="mt-16">
          <SiteLinks />
          <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 font-display text-[13px] text-ink/45">
            <span>© {new Date().getFullYear()} Youssef Moharm</span>
            <a
              href="#home"
              onClick={(e) => (e.preventDefault(), go("home"))}
              className="hover:text-ink"
            >
              {t("footer.top")}
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
