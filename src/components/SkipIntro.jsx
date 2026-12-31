import { useEffect } from "react";
import { introTo, useIntroAt } from "../lib/intro";
import { usePrefs } from "../lib/prefs";

const KEYS = ["Escape", "PageDown", "ArrowDown", "End"];

/* Leaves the opening at any point of it. Scrolling, or a key that would scroll,
   does the same. */
export default function SkipIntro() {
  const { t } = usePrefs();
  const done = useIntroAt("done");
  const late = useIntroAt("title");
  useEffect(() => {
    if (done) return undefined;
    const skip = () => introTo("done");
    const key = (e) => KEYS.includes(e.key) && skip();
    window.addEventListener("wheel", skip, { passive: true });
    window.addEventListener("touchmove", skip, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
      window.removeEventListener("keydown", key);
    };
  }, [done]);
  if (done) return null;
  // once the name is there the film is as good as over, and phones need the corner for links
  const leaving = late ? "pointer-events-none opacity-0" : "";
  return (
    <button
      type="button"
      onClick={() => introTo("done")}
      inert={late || undefined}
      className={`fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] end-[max(1.25rem,2.4vw)] z-[130] rounded-full border border-white/20 bg-[#0b0b0c]/85 px-5 py-2.5 font-display text-[13px] text-white/80 transition duration-300 hover:border-white/50 hover:text-white ${leaving}`}
    >
      {t("intro.skip")}
    </button>
  );
}
