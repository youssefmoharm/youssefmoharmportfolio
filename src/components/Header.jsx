import { useEffect, useState, useSyncExternalStore } from "react";
import { setSound, soundOn, subscribeSound } from "../lib/sound";
import { Link, currentPath } from "../lib/router";
import { localize } from "../lib/site";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import Logo from "./Logo";
import ContactMenu from "./ContactMenu";
import { SOCIAL_LINKS } from "../data/portfolioData";
import { usePrefs } from "../lib/prefs";

const NAV = ["home", "work", "about", "experience", "notes", "certificates"];

const CHIP = "inline-flex h-10 items-center justify-center rounded-full border border-ink/10 bg-ink/[0.05] transition-colors hover:border-ink/35";

const EASE = [0.22, 1, 0.36, 1];

function Arrow({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 16 16" className={`${className} mirror`} fill="none" aria-hidden>
      <path d="M3 13 L13 3 M5 3 H13 V11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
export { Arrow };

function ThemeIcon({ theme }) {
  return theme === "dark" ? (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" strokeLinecap="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" strokeLinejoin="round" />
    </svg>
  );
}

export default function Header({ go, isHome }) {
  const { t, theme, toggleTheme, toggleLang, lang } = usePrefs();
  const snd = useSyncExternalStore(subscribeSound, soundOn, () => false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  // the homepage hero is dark in both themes, so the bar over it is too
  const [overHero, setOverHero] = useState(isHome);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const hero = isHome && document.getElementById("home");
      setOverHero(Boolean(hero) && hero.getBoundingClientRect().bottom > 72);
      const mid = window.innerHeight * 0.4;
      let cur = isHome ? "home" : "";
      if (isHome)
        for (const id of [...NAV, "contact"]) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= mid) cur = id;
        }
      else if (currentPath().startsWith("/notes")) cur = "notes";
      else if (currentPath().startsWith("/work")) cur = "work";
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // the menu opens out of its button, which sits at the start of the bar
  const corner = lang === "ar" ? "92%" : "8%";
  const jump = (e, id) => {
    e.preventDefault();
    setOpen(false);
    go(id);
  };

  return (
    <>
      {/* thin scroll rail on the left edge; the opening has its own marks */}
      <div
        aria-hidden
        className={`pointer-events-none fixed start-3 top-0 z-40 hidden h-screen w-px bg-ink/[0.06] transition-opacity duration-500 lg:block ${overHero ? "opacity-0" : ""}`}
      >
        <motion.div style={{ scaleY: progress }} className="h-full w-full origin-top bg-gradient-to-b from-accent-soft via-accent-deep to-accent" />
      </div>

      <header data-theme={overHero && !open ? "dark" : undefined} className={`fixed inset-x-0 top-0 ${open ? "z-[70]" : "z-50"}`}>
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 border-b border-ink/10 bg-night transition-opacity duration-300 ${
            scrolled && !open && !overHero ? "opacity-100" : "opacity-0"
          }`}
        />
        <div className="relative flex h-[72px] items-center justify-between gap-1.5 px-[clamp(20px,2.4vw,46px)] font-display text-[15px] tracking-[-0.02em] text-ink rtl:tracking-normal">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <a href={localize("/", lang)} onClick={(e) => jump(e, "home")} className={`${CHIP} w-[52px]`} aria-label={t("nav.top")}>
              <Logo className="h-[18px] w-auto" />
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? t("menu.close") : t("menu.open")}
              className={`${CHIP} gap-2.5 px-3 sm:px-3.5`}
            >
              <span aria-hidden className="grid w-3.5 gap-[5px]">
                <span className={`block h-px bg-ink transition-transform duration-500 ${open ? "translate-y-[3px] rotate-45" : ""}`} />
                <span className={`block h-px bg-ink transition-transform duration-500 ${open ? "-translate-y-[3px] -rotate-45" : ""}`} />
              </span>
              <span className="max-[374px]:hidden">{t("menu.word")}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <p className="me-3 hidden items-center gap-2.5 text-ink/60 lg:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-ok" />
              {t("hero.open")}
            </p>
            <button type="button" onClick={toggleLang} aria-label={t("lang.label")} lang={lang === "en" ? "ar" : "en"} className={`${CHIP} min-w-10 px-3 text-[13px]`}>
              {lang === "en" ? "ع" : "EN"}
            </button>
            <button type="button" onClick={toggleTheme} aria-label={theme === "dark" ? t("theme.toLight") : t("theme.toDark")} className={`${CHIP} w-10 max-sm:hidden`}>
              <ThemeIcon theme={theme} />
            </button>
            <a
              href="/Youssef-Moharm-resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("reach.cv")}
              className={`${CHIP} px-3 sm:px-4`}
            >
              {t("reach.cvShort")}
            </a>
            <ContactMenu onOpen={() => setOpen(false)} onWrite={() => go("write", false)} />
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t("menu.label")}
            className="fixed inset-0 z-[60] overflow-y-auto bg-night backdrop-blur-xl"
            initial={{ clipPath: `circle(0% at ${corner} 5%)` }}
            animate={{ clipPath: `circle(150% at ${corner} 5%)` }}
            exit={{ clipPath: `circle(0% at ${corner} 5%)` }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div className="shell flex min-h-full flex-col justify-between pb-10 pt-32">
              <ul className="space-y-1">
                {[...NAV, "contact"].map((id, i) => (
                  <motion.li
                    key={id}
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, ease: EASE, delay: 0.15 + i * 0.06 }}
                  >
                    <a
                      href={localize(id === "notes" ? "/notes" : `/#${id}`, lang)}
                      onClick={(e) => jump(e, id)}
                      aria-current={id === active ? "true" : undefined}
                      className="group flex items-baseline gap-5 font-display text-[clamp(2.4rem,7vw,5.5rem)] font-bold uppercase leading-[1.08] text-ink/90 transition-colors hover:text-ink aria-[current]:text-accent"
                    >
                      <span className="font-mono text-xs font-normal text-accent">0{i + 1}</span>
                      <span className="transition-transform duration-500 ease-out group-hover:translate-x-3 rtl:group-hover:-translate-x-3">
                        {t(`nav.${id}`)}
                      </span>
                    </a>
                  </motion.li>
                ))}
              </ul>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.8 }}
                className="mt-16 flex flex-wrap items-end justify-between gap-6 border-t border-ink/10 pt-6"
              >
                <ul className="flex flex-wrap gap-x-8 gap-y-3 font-display text-ink/70">
                  {SOCIAL_LINKS.map((s) => (
                    <li key={s.label}>
                      <a href={s.href} target={s.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="hover:text-ink">
                        {s.label} ↗
                      </a>
                    </li>
                  ))}
                  <li>
                    <Link to="/now" onClick={() => setOpen(false)} className="hover:text-ink">
                      {t("now.title")}
                    </Link>
                  </li>
                  <li>
                    <Link to="/uses" onClick={() => setOpen(false)} className="hover:text-ink">
                      {t("uses.title")}
                    </Link>
                  </li>
                  <li>
                    <Link to="/lab" onClick={() => setOpen(false)} className="hover:text-ink">
                      {t("lab.title")}
                    </Link>
                  </li>
                  <li>
                    <button type="button" onClick={() => (setOpen(false), window.dispatchEvent(new Event("ym:terminal")))} className="font-mono hover:text-ink">
                      &gt;_ terminal
                    </button>
                  </li>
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
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
