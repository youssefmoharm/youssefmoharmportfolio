import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import LocalTime from "./LocalTime";

const LINKS = [
  { label: "Method", href: "#method" },
  { label: "Work", href: "#work" },
  { label: "Background", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  // Tuck the header away while reading down, bring it back on any upward scroll.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 240 && y > last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {/* difference blend keeps the header legible over paper and ink sections */}
      <header
        className={`fixed inset-x-0 top-0 z-50 mix-blend-difference text-white transition-transform duration-500 ease-out ${
          hidden ? "-translate-y-full" : ""
        }`}
      >
        <div className="shell flex items-center justify-between py-4 md:py-5 text-[13px]">
          <a href="#top" className="leading-tight">
            <span className="font-medium tracking-tight">Youssef Moharm</span>
            <span className="hidden sm:inline opacity-60"> — AI engineer</span>
          </a>

          <nav className="hidden md:flex items-center gap-7">
            {LINKS.map((l) => (
              <a key={l.href} href={l.href} className="link-u">
                {l.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:block font-mono text-[11px] uppercase tracking-[0.08em]">
            Alexandria <LocalTime />
          </div>

          <button
            type="button"
            className="md:hidden font-mono text-[11px] uppercase tracking-[0.08em]"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            Menu
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-[70] bg-ink text-paper flex flex-col"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="shell flex items-center justify-between py-4 text-[13px]">
              <span className="font-medium">Youssef Moharm</span>
              <button
                type="button"
                className="font-mono text-[11px] uppercase tracking-[0.08em]"
                onClick={() => setOpen(false)}
              >
                Close
              </button>
            </div>
            <nav className="shell mt-auto pb-10 flex flex-col">
              {LINKS.map((l, i) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline justify-between border-t border-white/15 py-3 text-[2.6rem] leading-none tracking-tightest"
                >
                  {l.label}
                  <span className="font-mono text-[11px] text-white/50">0{i + 1}</span>
                </a>
              ))}
              <div className="border-t border-white/15 pt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-white/50">
                Alexandria, EG — <LocalTime />
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
