import { useEffect, useState, useSyncExternalStore } from "react";
import { setSound, soundOn, subscribeSound } from "../lib/sound";
import { Link } from "../lib/router";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import Logo from "./Logo";
import { SOCIAL_LINKS } from "../data/portfolioData";
import { usePrefs } from "../lib/prefs";

const NAV = ["home", "work", "about", "experience", "notes", "certificates"];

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

function SoundIcon({ on }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
      {on ? (
        <path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 7v10" />
      ) : (
        <path d="M3 12h18" />
      )}
    </svg>
  );
}

const ICON_BTN =
  "grid h-10 w-10 place-items-center rounded-full border border-ink/15 text-ink/80 transition hover:border-ink/40 hover:text-ink";

export default function Header({ go, isHome }) {
  const { t, theme, toggleTheme, toggleLang, lang } = usePrefs();
  const snd = useSyncExternalStore(subscribeSound, soundOn, () => false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const mid = window.innerHeight * 0.4;
      let cur = isHome ? "home" : "";
      if (isHome)
        for (const id of [...NAV, "contact"]) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= mid) cur = id;
        }
      else if (window.location.pathname.startsWith("/notes")) cur = "notes";
      else if (window.location.pathname.startsWith("/work")) cur = "work";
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

  const jump = (e, id) => {
    e.preventDefault();
    setOpen(false);
    go(id);
  };

  return (
    <>
      {/* thin scroll rail on the left edge */}
      <div aria-hidden className="pointer-events-none fixed start-6 top-0 z-40 hidden h-screen w-px bg-ink/[0.06] md:start-[60px] lg:block">
        <motion.div style={{ scaleY: progress }} className="h-full w-full origin-top bg-gradient-to-b from-violet via-azure to-cyan" />
      </div>

      {/* bottom-start dock: terminal mode and sound */}
      <div className="fixed bottom-6 start-5 z-50 flex flex-col gap-2 md:start-[38px]">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("ym:terminal"))}
            aria-label={t("ui.terminal")}
            title={`${t("ui.terminal")} ( \` )`}
            className={`${ICON_BTN} glass font-mono text-[12px]`}
          >
            &gt;_
          </button>
          <button
            type="button"
            onClick={() => setSound(!snd)}
            aria-label={snd ? t("ui.soundOff") : t("ui.soundOn")}
            aria-pressed={snd}
            className={`${ICON_BTN} glass`}
          >
            <SoundIcon on={snd} />
          </button>
      </div>

      <header className={`fixed inset-x-0 top-0 ${open ? "z-[70]" : "z-50"}`}>
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 top-0 h-[110px] bg-gradient-to-b from-night via-night/80 to-transparent transition-opacity duration-500 xl:hidden ${
            scrolled ? "opacity-100" : "opacity-0"
          }`}
        />
        <div className="relative mx-auto flex h-[88px] max-w-[1440px] items-center justify-between px-6 md:px-14">
          <a href="#home" onClick={(e) => jump(e, "home")} className="text-ink" aria-label={t("nav.top")}>
            <Logo className="h-8 w-auto md:h-9" />
          </a>

          <nav
            aria-label={t("nav.sections")}
            className={`absolute left-1/2 hidden -translate-x-1/2 rounded-full px-3 py-2 transition-all duration-500 xl:block ${
              scrolled ? "glass shadow-[0_10px_40px_-15px_rgba(0,0,0,0.6)]" : "border border-transparent"
            }`}
          >
            <ul className="flex items-center">
              {NAV.map((id) => (
                <li key={id}>
                  <a
                    href={id === "notes" ? "/notes" : `/#${id}`}
                    onClick={(e) => jump(e, id)}
                    aria-current={active === id ? "true" : undefined}
                    className={`relative block px-4 py-2 font-display text-[15px] transition-colors duration-300 xl:px-5 ${
                      active === id ? "text-ink" : "text-ink/55 hover:text-ink"
                    }`}
                  >
                    {t(`nav.${id}`)}
                    {active === id && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute inset-x-4 -bottom-0.5 xl:inset-x-5 h-[2px] rounded bg-gradient-to-r from-azure to-cyan"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-3 md:gap-5">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={t("lang.label")}
              lang={lang === "en" ? "ar" : "en"}
              className="grid h-10 min-w-10 place-items-center rounded-full border border-ink/15 px-3 font-display text-[13px] text-ink/80 transition hover:border-ink/40 hover:text-ink"
            >
              {lang === "en" ? "ع" : "EN"}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? t("theme.toLight") : t("theme.toDark")}
              className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 text-ink/80 transition hover:border-ink/40 hover:text-ink"
            >
              <ThemeIcon theme={theme} />
            </button>
            <a
              href="/#contact"
              onClick={(e) => jump(e, "contact")}
              className="group ms-3 hidden items-center gap-3 font-display text-[16px] text-ink sm:inline-flex md:ms-5"
            >
              <span className="u-line pb-0.5">{t("nav.contact")}</span>
              <Arrow className="h-5 w-5 transition-transform duration-500 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? t("menu.close") : t("menu.open")}
              className="group relative z-[70] ms-2 flex h-10 w-12 flex-col items-end justify-center gap-[9px] md:ms-4"
            >
              <span
                className={`block h-[2px] rounded bg-ink transition-all duration-500 ease-out ${
                  open ? "w-9 translate-y-[5.5px] rotate-45" : "w-12 group-hover:w-9"
                }`}
              />
              <span
                className={`block h-[2px] rounded bg-ink transition-all duration-500 ease-out ${
                  open ? "w-9 -translate-y-[5.5px] -rotate-45" : "w-9 group-hover:w-12"
                }`}
              />
            </button>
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
            className="fixed inset-0 z-[60] overflow-y-auto bg-night/95 backdrop-blur-xl"
            initial={{ clipPath: "circle(0% at 95% 5%)" }}
            animate={{ clipPath: "circle(150% at 95% 5%)" }}
            exit={{ clipPath: "circle(0% at 95% 5%)" }}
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
                      href={id === "notes" ? "/notes" : `/#${id}`}
                      onClick={(e) => jump(e, id)}
                      className="group flex items-baseline gap-5 font-display text-[clamp(2.4rem,7vw,5.5rem)] font-bold uppercase leading-[1.08] text-ink/90 transition-colors hover:text-ink"
                    >
                      <span className="font-mono text-xs font-normal text-cyan">0{i + 1}</span>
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
                    <button type="button" onClick={() => (setOpen(false), window.dispatchEvent(new Event("ym:terminal")))} className="font-mono hover:text-ink">
                      &gt;_ terminal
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
