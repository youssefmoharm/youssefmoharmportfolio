import { AnimatePresence, motion, useReducedMotion, useTransform } from "framer-motion";
import { STORY, STORY_PHOTOS } from "../../data/story";
import { EASE } from "../../lib/heroMotion";
import { pick, usePrefs } from "../../lib/prefs";

const PLACES = ["top", "low", "side"];

/* The pictures of the phone scene: the shoulder at the left edge, the hand with
   the phone, the project on its screen and three glass cards around it.
   `step` is the project showing, or -1 while the hero is; the cards come last,
   when `cards` says so. */
export default function StoryScene({ step, cards, mx, my, shoulder, hand }) {
  const { lang } = usePrefs();
  const reduce = useReducedMotion();
  const near = useTransform(mx, [-0.5, 0.5], [16, -16]);
  const far = useTransform(mx, [-0.5, 0.5], [-10, 10]);
  const nearY = useTransform(my, [-0.5, 0.5], [10, -10]);
  const story = STORY[Math.max(step, 0)];
  return (
    <div className="story" data-on={step >= 0 ? "" : undefined} aria-hidden dir="ltr">
      <motion.div className="story-shoulder" style={{ x: far }}>
        <img ref={shoulder} src={STORY_PHOTOS.shoulder} alt="" draggable="false" />
      </motion.div>
      <motion.div className="story-hand" style={{ x: near, y: nearY }}>
        <div ref={hand} className="story-swing">
          {STORY.map((s, i) => (
            <img key={s.id} src={s.screen} alt="" draggable="false" style={{ visibility: i === Math.max(step, 0) ? "visible" : "hidden" }} />
          ))}
          <img src={STORY_PHOTOS.hand} alt="" draggable="false" />
          <AnimatePresence>
            {cards &&
              story.cards.map(([label, main, last], i) => (
                <motion.div
                  key={story.id + i}
                  className={`story-card story-card-${PLACES[i]}`}
                  initial={reduce ? false : { opacity: 0, scale: 0.8, y: 30 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.8, ease: EASE, delay: reduce ? 0 : 0.35 + i * 0.12 }}
                >
                  <div dir="auto">{pick(label, lang)}</div>
                  <strong dir="auto">{pick(main, lang)}</strong>
                  <em dir="auto">{pick(last, lang)}</em>
                </motion.div>
              ))}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
