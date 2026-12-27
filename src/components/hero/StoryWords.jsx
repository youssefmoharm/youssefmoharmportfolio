import { motion, useTransform } from "framer-motion";
import { PROJECTS } from "../../data/portfolioData";
import { STORY } from "../../data/story";
import { pick, usePrefs } from "../../lib/prefs";
import { Link } from "../../lib/router";
import { Arrow } from "../Header";
import Kinetic from "./Kinetic";

const two = (i) => `0${i + 1}`;

/* The words of the phone scene, with the three steps beside them. The current
   step fills up as you scroll through it. */
export default function StoryWords({ step, at, toScene }) {
  const { t, lang } = usePrefs();
  const fill = useTransform(at, (v) => Math.min(1, Math.max(0, v - step - 0.5)));
  const off = step < 0;
  const story = STORY[Math.max(step, 0)];
  const Open = story.to ? Link : "a";
  const where = story.to ? { to: story.to } : { href: PROJECTS.find((p) => p.id === story.id).demo, target: "_blank", rel: "noopener noreferrer" };
  return (
    <div className="story-words" data-on={off ? undefined : ""} inert={off || undefined}>
      <ol className="story-steps" aria-label={t("story.steps")}>
        {STORY.map((s, i) => (
          <li key={s.id}>
            <button type="button" onClick={() => toScene(i + 1)} aria-current={i === step ? "step" : undefined} aria-label={`${t("story.step")} ${i + 1}: ${pick(s.title, lang)}`}>
              {i === step && <motion.i style={{ scaleX: fill }} />}
              <span dir="auto">{i === step ? `${t("story.step")} ${two(i)}` : two(i)}</span>
            </button>
          </li>
        ))}
      </ol>
      <div key={story.id} className="story-text" dir={lang === "ar" ? "rtl" : "ltr"}>
        <h2 aria-label={pick(story.title, lang)}>
          <Kinetic text={pick(story.title, lang)} play={!off} lang={lang} />
        </h2>
        <p>{pick(story.text, lang)}</p>
        <Open {...where} className="hero-pill hero-pill-small">
          {t(story.to ? "story.open" : "work.live")}
          <span>
            <Arrow className="h-3 w-3" />
          </span>
        </Open>
      </div>
    </div>
  );
}
