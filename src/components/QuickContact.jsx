import { SOCIAL_LINKS } from "../data/portfolioData";
import { usePrefs } from "../lib/prefs";

const CV = "/Youssef-Moharm-resume.pdf";
const href = (label) => SOCIAL_LINKS.find((s) => s.label === label)?.href;

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const ICONS = {
  cv: "M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14",
  linkedin: "M7 10v7M7 7v.01M11 17v-4a2.5 2.5 0 015 0v4M11 10v7M4 4h16v16H4z",
  email: "M4 6h16v12H4zM4 7l8 6 8-6",
  github: "M9 19c-4 1.5-4-2-6-2.5m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 00-1.3-3.2 4.2 4.2 0 00-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 00-6 0C6.8 2.3 5.8 2.6 5.8 2.6a4.2 4.2 0 00-.1 3.2A4.6 4.6 0 004.4 9c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21",
};

/*
 * The four ways to reach me, as one row of pills. Used at the top of the page
 * (hero) and at the very bottom (footer) so a recruiter never has to hunt.
 */
export default function QuickContact({ className = "", compact = false }) {
  const { t } = usePrefs();
  const size = compact ? "px-3.5 py-1.5 text-[13px]" : "px-4 py-2 text-[14px]";
  const pill = (cv) =>
    `inline-flex items-center gap-2 rounded-full border font-display transition hover:border-accent/60 hover:text-ink ${size} ${
      cv ? "border-accent/50 bg-accent/5 text-accent" : "border-ink/15 text-ink/80"
    }`;
  const items = [
    { k: "cv", label: t("downloadCv"), href: CV, extra: { download: "Youssef-Moharm-CV.pdf" } },
    { k: "linkedin", label: "LinkedIn", href: href("LinkedIn"), extra: { target: "_blank", rel: "noopener noreferrer" } },
    { k: "email", label: t("quick.email"), href: href("Email") },
    { k: "github", label: "GitHub", href: href("GitHub"), extra: { target: "_blank", rel: "noopener noreferrer" } },
  ];
  return (
    <ul aria-label={t("quick.label")} className={`flex flex-wrap gap-2.5 ${className}`}>
      {items.map((i) => (
        <li key={i.k}>
          <a href={i.href} {...i.extra} className={pill(i.k === "cv")}>
            <Icon d={ICONS[i.k]} />
            {i.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
