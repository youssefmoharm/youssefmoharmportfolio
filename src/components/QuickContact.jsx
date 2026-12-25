import { SOCIAL_LINKS } from "../data/portfolioData";
import { usePrefs } from "../lib/prefs";
import Icon from "./Icon";

const CV = "/Youssef-Moharm-resume.pdf";
const href = (label) => SOCIAL_LINKS.find((s) => s.label === label)?.href;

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
            <Icon name={i.k === "cv" ? "download" : i.k} />
            {i.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
