import { motion, useReducedMotion } from "framer-motion";
import { PORTRAIT } from "../../data/heroScreens";
import { usePrefs } from "../../lib/prefs";
import { AT, EASE } from "../../lib/heroMotion";

/*
 * The person in the middle of the scene.
 *
 * To change the photo, replace these files in public/hero (transparent
 * background, 1120 × 1409, head near the top, body fading out at the bottom):
 *   portrait.webp      full size
 *   portrait-sm.webp   640 px wide, for phones
 *   light-left.webp, light-right.webp   the edge light that follows the mouse;
 *                      delete the two <motion.img> lines below to do without.
 */
export default function CentralPortrait({ play, lightLeft, lightRight }) {
  const { t } = usePrefs();
  const reduce = useReducedMotion();
  return (
    <div className="hero-portrait">
      <motion.div
        className="relative h-full w-full"
        initial={reduce ? false : { opacity: 0, scale: 1.07, y: 26 }}
        animate={play ? { opacity: 1, scale: 1, y: 0 } : undefined}
        transition={{ duration: 1.5, ease: EASE, delay: AT.portrait }}
      >
        <img
          sizes={PORTRAIT.sizes}
          srcSet={PORTRAIT.srcSet}
          src={PORTRAIT.src}
          width="1120"
          height="1409"
          alt={t("hero.portrait")}
          fetchPriority="high"
          draggable="false"
        />
        <motion.img src="/hero/light-left.webp" alt="" draggable="false" className="mix-blend-screen" style={{ opacity: lightLeft }} />
        <motion.img src="/hero/light-right.webp" alt="" draggable="false" className="mix-blend-screen" style={{ opacity: lightRight }} />
      </motion.div>
    </div>
  );
}
