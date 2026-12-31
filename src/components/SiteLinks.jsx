import { useSyncExternalStore } from "react";
import { SOCIAL_LINKS } from "../data/portfolioData";
import { Link, currentPath } from "../lib/router";
import { setSound, soundOn, subscribeSound } from "../lib/sound";
import { usePrefs } from "../lib/prefs";

const PAGES = ["now", "uses", "lab"];

/*
 * The row of links and switches at the foot of the menu and of every page.
 * onLeave runs before a link moves away from what is on screen, so the menu can close.
 */
export default function SiteLinks({ onLeave, className = "" }) {
  const { t, theme, toggleTheme } = usePrefs();
  const snd = useSyncExternalStore(subscribeSound, soundOn, () => false);

  // from the foot of a page, the link to that same page goes back to its top
  const open = (path) => {
    onLeave?.();
    if (currentPath() === path) window.scrollTo(0, 0);
  };

  return (
    <div className={`flex flex-wrap items-end justify-between gap-6 border-t border-ink/10 pt-6 ${className}`}>
      <ul className="flex flex-wrap gap-x-8 gap-y-3 font-display text-ink/70">
        {SOCIAL_LINKS.map((s) => (
          <li key={s.label}>
            <a href={s.href} target={s.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="hover:text-ink">
              {s.label} ↗
            </a>
          </li>
        ))}
        {PAGES.map((p) => (
          <li key={p}>
            <Link to={`/${p}`} onClick={() => open(`/${p}`)} className="hover:text-ink">
              {t(`${p}.title`)}
            </Link>
          </li>
        ))}
        <li>
          <button type="button" dir="ltr" onClick={() => (onLeave?.(), window.dispatchEvent(new Event("ym:terminal")))} className="font-mono hover:text-ink">
            &gt;_ terminal
          </button>
        </li>
        {/* the top bar has no room for this one on a phone */}
        <li className="sm:hidden">
          <button type="button" onClick={toggleTheme} className="hover:text-ink">
            {theme === "dark" ? t("theme.toLight") : t("theme.toDark")}
          </button>
        </li>
        <li>
          <button type="button" onClick={() => setSound(!snd)} className="hover:text-ink">
            {snd ? t("ui.soundOff") : t("ui.soundOn")}
          </button>
        </li>
        <li>
          <a href="/Youssef-Moharm-resume.pdf" target="_blank" rel="noopener noreferrer" className="hover:text-ink">
            {t("resume")} ↗
          </a>
        </li>
      </ul>
      <p className="font-display text-sm text-ink/45">{t("city")}</p>
    </div>
  );
}
