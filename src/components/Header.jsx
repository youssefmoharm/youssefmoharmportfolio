import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import Logo from "./Logo";
import { SOCIAL_LINKS } from "../data/portfolioData";

const NAV = [
  { id: "home", label: "Home" },
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "certificates", label: "Certificates" },
];

const EASE = [0.22, 1, 0.36, 1];

function Arrow({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden>
      <path d="M3 13 L13 3 M5 3 H13 V11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
export { Arrow };

export default function Header({ scrollTo }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const mid = window.innerHeight * 0.4;
      let cur = "home";
      for (const n of [...NAV, { id: "contact" }]) {
        const el = document.getElementById(n.id);
        if (el && el.getBoundingClientRect().top <= mid) cur = n.id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    scrollTo(`#${id}`);
  };

  return (
    <>
      {/* thin scroll rail on the left edge */}
      <div aria-hidden className="pointer-events-none fixed left-6 top-0 z-40 hidden h-screen w-px bg-white/[0.06] md:left-[60px] lg:block">
        <motion.div style={{ scaleY: progress }} className="h-full w-full origin-top bg-gradient-to-b from-violet via-azure to-cyan" />
      </div>

      <header className={`fixed inset-x-0 top-0 ${open ? "z-[70]" : "z-50"}`}>
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 top-0 h-[110px] bg-gradient-to-b from-night via-night/80 to-transparent transition-opacity duration-500 lg:hidden ${
            scrolled ? "opacity-100" : "opacity-0"
          }`}
        />
        <div className="relative mx-auto flex h-[88px] max-w-[1440px] items-center justify-between px-6 md:px-14">
          <a href="#home" onClick={(e) => go(e, "home")} className="text-white" aria-label="Youssef Moharm, back to top">
            <Logo className="h-8 w-auto md:h-9" />
          </a>

          <nav
            aria-label="Sections"
            className={`absolute left-1/2 hidden -translate-x-1/2 rounded-full px-3 py-2 transition-all duration-500 lg:block ${
              scrolled ? "glass shadow-[0_10px_40px_-15px_rgba(0,0,0,0.6)]" : "border border-transparent"
            }`}
          >
            <ul className="flex items-center">
              {NAV.map((n) => (
                <li key={n.id}>
                  <a
                    href={`#${n.id}`}
                    onClick={(e) => go(e, n.id)}
                    aria-current={active === n.id ? "true" : undefined}
                    className={`relative block px-5 py-2 font-display text-[15px] transition-colors duration-300 ${
                      active === n.id ? "text-white" : "text-white/55 hover:text-white"
                    }`}
                  >
                    {n.label}
                    {active === n.id && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute inset-x-5 -bottom-0.5 h-[2px] rounded bg-gradient-to-r from-azure to-cyan"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-8 md:gap-12">
            <a
              href="#contact"
              onClick={(e) => go(e, "contact")}
              className="group hidden items-center gap-3 font-display text-[16px] text-white sm:inline-flex"
            >
              <span className="u-line pb-0.5">Contact</span>
              <Arrow className="h-5 w-5 transition-transform duration-500 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="group relative z-[70] flex h-10 w-12 flex-col items-end justify-center gap-[9px]"
            >
              <span
                className={`block h-[2px] rounded bg-white transition-all duration-500 ease-out ${
                  open ? "w-9 translate-y-[5.5px] rotate-45" : "w-12 group-hover:w-9"
                }`}
              />
              <span
                className={`block h-[2px] rounded bg-white transition-all duration-500 ease-out ${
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
            aria-label="Site menu"
            className="fixed inset-0 z-[60] overflow-y-auto bg-night/95 backdrop-blur-xl"
            initial={{ clipPath: "circle(0% at 95% 5%)" }}
            animate={{ clipPath: "circle(150% at 95% 5%)" }}
            exit={{ clipPath: "circle(0% at 95% 5%)" }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div className="shell flex min-h-full flex-col justify-between pb-10 pt-32">
              <ul className="space-y-1">
                {[...NAV, { id: "contact", label: "Contact" }].map((n, i) => (
                  <motion.li
                    key={n.id}
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, ease: EASE, delay: 0.15 + i * 0.06 }}
                  >
                    <a
                      href={`#${n.id}`}
                      onClick={(e) => go(e, n.id)}
                      className="group flex items-baseline gap-5 font-display text-[clamp(2.4rem,7vw,5.5rem)] font-bold uppercase leading-[1.08] text-white/90 transition-colors hover:text-white"
                    >
                      <span className="font-mono text-xs font-normal text-cyan">0{i + 1}</span>
                      <span className="transition-transform duration-500 ease-out group-hover:translate-x-3">
                        {n.label}
                      </span>
                    </a>
                  </motion.li>
                ))}
              </ul>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.8 }}
                className="mt-16 flex flex-wrap items-end justify-between gap-6 border-t border-white/10 pt-6"
              >
                <ul className="flex flex-wrap gap-x-8 gap-y-3 font-display text-white/70">
                  {SOCIAL_LINKS.map((s) => (
                    <li key={s.label}>
                      <a href={s.href} target={s.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="hover:text-white">
                        {s.label} ↗
                      </a>
                    </li>
                  ))}
                  <li>
                    <a href="/Youssef-Moharm-resume.pdf" target="_blank" rel="noopener noreferrer" className="hover:text-white">
                      Résumé ↗
                    </a>
                  </li>
                </ul>
                <p className="font-display text-sm text-white/45">Alexandria, Egypt</p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
