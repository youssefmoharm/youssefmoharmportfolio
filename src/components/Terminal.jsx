import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PROJECTS, SKILLS, EXPERIENCE, SOCIAL_LINKS, CERTIFICATIONS } from "../data/portfolioData";
import { caseById } from "../data/cases";
import { NOW, USES } from "../data/now";
import { navigate } from "../lib/router";
import { usePrefs } from "../lib/prefs";
import { sound } from "../lib/sound";

/* A keyboard-first way through the site. Open with the header button or the
   ` key; type `help`. */

const PROMPT = "guest@moharm:~$";
const COMMANDS = ["help", "about", "projects", "open", "skills", "experience", "certs", "now", "uses", "contact", "github", "cv", "theme", "lang", "train", "clear", "exit"];

const WELCOME = [
  { t: "out", s: "moharm-os 2.0 · type `help` to begin" },
  { t: "out", s: "" },
];

const pad = (s, n) => (s + " ".repeat(n)).slice(0, n);

function run(raw, ctx) {
  const [cmd, ...args] = raw.trim().split(/\s+/);
  const arg = args.join(" ");
  switch ((cmd || "").toLowerCase()) {
    case "":
      return [];
    case "help":
      return [
        "Available commands:",
        "  about              who I am",
        "  projects           list projects",
        "  open <id>          open a project's case study or repo",
        "  skills             stack by area",
        "  experience         work and training",
        "  certs              certificates",
        "  now / uses         what I'm on, what I use",
        "  contact / github / cv",
        "  theme / lang       toggle dark-light / English-Arabic",
        "  train              a small game about gradient descent",
        "  clear / exit",
        "Tab completes, ↑ ↓ walk history.",
      ];
    case "about":
    case "whoami":
      return [
        "Youssef Moharm, AI engineer, Alexandria, Egypt.",
        "I design and build machine learning systems — from data pipelines and model",
        "training to deployable, production-minded interfaces. Classical ML, deep",
        "learning, applied NLP and graph algorithms, shipped so they actually work.",
        "Computer Science student at AIU (expected 2027) · ITI AI & ML trainee · open to AI / ML roles.",
      ];
    case "projects":
    case "ls":
      return [
        "ID                        PROJECT",
        ...PROJECTS.map((p) => `${pad(p.id, 26)}${p.title}`),
        "",
        "Try: open text-to-sql-platform",
      ];
    case "open":
    case "cat": {
      const p = PROJECTS.find((x) => x.id === arg);
      if (!p) return [`open: no project called "${arg}". Type \`projects\` for ids.`];
      if (caseById(p.id)) {
        ctx.close();
        navigate(`/work/${p.id}`);
        return [`opening case study: ${p.title}`];
      }
      const url = p.demo || p.github;
      if (url) window.open(url, "_blank", "noopener");
      return [`${p.title}`, `  ${p.description}`, url ? `  → ${url}` : ""];
    }
    case "skills":
      return SKILLS.flatMap((g) => [`${g.category}`, `  ${g.items.map((i) => i.name).join(" · ")}`]);
    case "experience":
      return EXPERIENCE.flatMap((e) => [`${pad(e.period, 22)}${e.title} — ${e.org}`]);
    case "certs":
      return CERTIFICATIONS.map((c) => `${pad(c.date || "", 6)}${c.title} (${c.issuer})`);
    case "now":
      return [`Updated ${NOW.updated}`, ...NOW.items.map((i) => `  • ${i.en}`)];
    case "uses":
      return USES.flatMap((g) => [g.group.en, `  ${g.items.join(" · ")}`]);
    case "contact":
    case "email":
      return SOCIAL_LINKS.map((s) => `${pad(s.label, 10)}${s.href.replace("mailto:", "")}`);
    case "github":
      window.open("https://github.com/youssefmoharm", "_blank", "noopener");
      return ["opening github.com/youssefmoharm"];
    case "cv":
    case "resume":
      window.open("/Youssef-Moharm-resume.pdf", "_blank", "noopener");
      return ["opening CV (PDF)"];
    case "theme":
      ctx.toggleTheme();
      return ["theme toggled"];
    case "lang":
      ctx.toggleLang();
      return ["language toggled"];
    case "train":
      ctx.close();
      window.dispatchEvent(new Event("ym:train"));
      return ["starting training run…"];
    case "sudo":
      return ["nice try. this incident will be reported to the gradient police."];
    case "rm":
      return ["rm: refusing to delete a portfolio that is still looking for a job."];
    case "clear":
      return null;
    case "exit":
    case "quit":
      ctx.close();
      return [];
    default:
      return [`command not found: ${cmd}. Type \`help\`.`];
  }
}

export default function Terminal() {
  const { toggleTheme, toggleLang } = usePrefs();
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState(WELCOME);
  const [value, setValue] = useState("");
  const hist = useRef([]);
  const hi = useRef(0);
  const input = useRef(null);
  const end = useRef(null);

  useEffect(() => {
    const toggle = () => setOpen((v) => !v);
    const onKey = (e) => {
      const typing = /input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable;
      if (e.key === "`" && !typing) {
        e.preventDefault();
        toggle();
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("ym:terminal", toggle);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("ym:terminal", toggle);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    sound.open();
    document.documentElement.style.overflow = "hidden";
    setTimeout(() => input.current?.focus(), 50);
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [lines]);

  const submit = (e) => {
    e.preventDefault();
    const cmd = value;
    setValue("");
    if (cmd.trim()) hist.current.push(cmd);
    hi.current = hist.current.length;
    const out = run(cmd, { close: () => setOpen(false), toggleTheme, toggleLang });
    if (out === null) return setLines([]);
    setLines((l) => [...l, { t: "in", s: cmd }, ...out.map((s) => ({ t: "out", s }))]);
  };

  const onKeyDown = (e) => {
    sound.key();
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const h = hist.current;
      hi.current = Math.max(0, Math.min(h.length, hi.current + (e.key === "ArrowUp" ? -1 : 1)));
      setValue(h[hi.current] || "");
    } else if (e.key === "Tab") {
      e.preventDefault();
      const [c, a = ""] = value.split(/\s+/);
      if (value.includes(" ") && c === "open") {
        const m = PROJECTS.map((p) => p.id).filter((id) => id.startsWith(a));
        if (m.length === 1) setValue(`open ${m[0]}`);
      } else {
        const m = COMMANDS.filter((x) => x.startsWith(c));
        if (m.length === 1) setValue(m[0] + " ");
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Terminal"
          dir="ltr"
          className="fixed inset-0 z-[115] flex items-center justify-center bg-black/60 p-3 backdrop-blur-md md:p-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <motion.div
            initial={{ y: 40, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 30, scale: 0.97, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-[min(78vh,720px)] w-full max-w-[920px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#05070f]/95 font-mono text-[13.5px] leading-relaxed text-[#cfe3ff] shadow-[0_40px_120px_-20px_rgba(34,199,232,0.35)]"
            onClick={() => input.current?.focus()}
          >
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
              <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
              <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
              <span className="h-3 w-3 rounded-full bg-[#28c840]" />
              <span className="ms-3 text-[12px] text-white/40">moharm — zsh</span>
              <button type="button" onClick={() => setOpen(false)} className="ms-auto rounded px-2 text-white/50 hover:text-white" aria-label="Close terminal">
                esc
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4" data-lenis-prevent>
              {lines.map((l, i) =>
                l.t === "in" ? (
                  <p key={i} className="whitespace-pre-wrap">
                    <span className="text-[#22d3ee]">{PROMPT}</span> {l.s}
                  </p>
                ) : (
                  <p key={i} className="min-h-[1.4em] whitespace-pre-wrap text-[#cfe3ff]/80">
                    {l.s}
                  </p>
                )
              )}
              <form onSubmit={submit} className="flex items-center gap-2">
                <label htmlFor="term-in" className="shrink-0 text-[#22d3ee]">
                  {PROMPT}
                </label>
                <input
                  id="term-in"
                  ref={input}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  onKeyDown={onKeyDown}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  className="min-w-0 flex-1 bg-transparent text-white caret-[#22d3ee] outline-none"
                />
              </form>
              <div ref={end} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
