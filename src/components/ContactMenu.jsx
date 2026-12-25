import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SOCIAL_LINKS } from "../data/portfolioData";
import { usePrefs } from "../lib/prefs";
import Icon from "./Icon";

const href = (label) => SOCIAL_LINKS.find((s) => s.label === label).href;
const EMAIL = href("Email").replace("mailto:", "");
const ROW = "flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-start transition-colors hover:bg-ink/[0.07]";
const OUT = { target: "_blank", rel: "noopener noreferrer" };

/*
 * The Contact button in the top bar. It opens every way to reach me right under
 * the button, so nobody has to scroll through the opening to find them.
 */
export default function ContactMenu({ onOpen, onWrite }) {
  const { t } = usePrefs();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const box = useRef(null);
  const button = useRef(null);

  useEffect(() => {
    if (!open) return;
    const away = (e) => !box.current.contains(e.target) && setOpen(false);
    const key = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("focusin", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  const toggle = () => {
    if (!open) onOpen();
    setOpen(!open);
  };
  const copy = () => navigator.clipboard?.writeText(EMAIL).then(() => setCopied(true), () => {});
  const close = () => setOpen(false);

  return (
    <div ref={box} className="relative sm:ms-1">
      <button
        ref={button}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="contact-menu"
        className="inline-flex h-10 items-center rounded-full bg-ink px-3.5 text-night transition-opacity hover:opacity-85 sm:px-4"
      >
        {t("nav.contact")}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id="contact-menu"
            initial={reduce ? false : { opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="absolute end-0 top-[calc(100%+10px)] w-[min(360px,calc(100vw-40px))] origin-top-right rounded-3xl border border-ink/10 bg-night/95 p-2 text-ink shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl rtl:origin-top-left"
          >
            <p className="px-3 pb-2 pt-2.5 text-[13px] text-ink/60">{t("reach.direct")}</p>
            <ul>
              <li className="flex items-center">
                <a href={`mailto:${EMAIL}`} onClick={close} className={`${ROW} min-w-0 flex-1 pe-1`}>
                  <Icon name="email" className="h-[18px] w-[18px] text-accent" />
                  <span dir="ltr" className="truncate text-[14px] max-sm:text-[13.5px]">{EMAIL}</span>
                </a>
                <button type="button" onClick={copy} aria-label={t("reach.copy")} className="grid h-12 w-11 shrink-0 place-items-center rounded-xl text-ink/60 transition-colors hover:bg-ink/[0.07] hover:text-ink">
                  <Icon name={copied ? "check" : "copy"} />
                </button>
              </li>
              {["LinkedIn", "GitHub"].map((label) => (
                <li key={label}>
                  <a href={href(label)} {...OUT} onClick={close} className={ROW}>
                    <Icon name={label.toLowerCase()} className="h-[18px] w-[18px] text-accent" />
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <a href="/Youssef-Moharm-resume.pdf" {...OUT} onClick={close} className={ROW}>
                  <Icon name="cv" className="h-[18px] w-[18px] text-accent" />
                  {t("reach.cv")}
                </a>
              </li>
            </ul>
            <button
              type="button"
              onClick={() => (close(), onWrite())}
              className="mt-1 flex min-h-12 w-full items-center justify-center gap-2.5 rounded-2xl bg-accent px-4 text-on-accent transition-opacity hover:opacity-90"
            >
              <Icon name="write" />
              {t("reach.write")}
            </button>
            <p role="status" className="sr-only">{copied ? t("reach.copied") : ""}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
