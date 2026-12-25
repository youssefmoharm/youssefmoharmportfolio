import { useCallback, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { PORTRAIT } from "../../data/heroScreens";
import { usePrefs } from "../../lib/prefs";
import PortraitReveal from "./PortraitReveal";

/*
 * The person in the middle of the scene.
 *
 * To change the photo, replace these files in public/hero (transparent
 * background, 1432 × 1792, head near the top, body fading out at the bottom):
 *   portrait.webp         the pose that stays, full size
 *   portrait-sm.webp      the same, 760 px wide
 *   portrait-front.webp   the front-facing pose the entrance starts from,
 *                         560 px wide, body in the same place
 *   light-left.webp, light-right.webp   the edge light that follows the mouse;
 *                         delete the two <motion.img> lines below to do without.
 */
export default function CentralPortrait({ play, lightLeft, lightRight }) {
  const { t } = usePrefs();
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(reduce);
  const done = useCallback(() => setReady(true), []);
  return (
    <div className="hero-portrait">
      {!ready && <PortraitReveal front={PORTRAIT.front} turned={PORTRAIT.small} play={play} onDone={done} />}
      <div className="hero-photo" data-ready={ready ? "" : undefined}>
        <img
          sizes={PORTRAIT.sizes}
          srcSet={PORTRAIT.srcSet}
          src={PORTRAIT.src}
          width="1432"
          height="1792"
          alt={t("hero.portrait")}
          fetchPriority="high"
          draggable="false"
        />
        <motion.img src="/hero/light-left.webp" alt="" draggable="false" className="mix-blend-screen" style={{ opacity: lightLeft }} />
        <motion.img src="/hero/light-right.webp" alt="" draggable="false" className="mix-blend-screen" style={{ opacity: lightRight }} />
      </div>
    </div>
  );
}
