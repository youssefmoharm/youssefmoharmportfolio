import { useCallback, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { PORTRAIT, robotFile } from "../../data/heroScreens";
import { usePrefs } from "../../lib/prefs";
import PortraitReveal from "./PortraitReveal";
import RobotReveal from "./RobotReveal";

/* The person in the middle of the scene. The photo's files, and how to switch
   or replace it, are described at PORTRAIT in src/data/heroScreens.js. */
export default function CentralPortrait({ ref, play, away, lightLeft, lightRight }) {
  const { t } = usePrefs();
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(reduce);
  const [robot] = useState(robotFile);
  const done = useCallback(() => setReady(true), []);
  return (
    <div className="hero-portrait">
      {!ready && <PortraitReveal front={PORTRAIT.front} turned={PORTRAIT.small} robot={robot} play={play} onDone={done} />}
      <div className="hero-photo" data-ready={ready ? "" : undefined}>
        <img
          ref={ref}
          sizes={PORTRAIT.sizes}
          srcSet={PORTRAIT.srcSet}
          src={PORTRAIT.src}
          width="1432"
          height="1792"
          alt={t("hero.portrait")}
          fetchPriority="high"
          draggable="false"
        />
        <motion.img src={PORTRAIT.lightLeft} alt="" draggable="false" className="mix-blend-screen" style={{ opacity: lightLeft }} />
        <motion.img src={PORTRAIT.lightRight} alt="" draggable="false" className="mix-blend-screen" style={{ opacity: lightRight }} />
      </div>
      {!reduce && <RobotReveal robot={robot} photo={PORTRAIT.small} off={away || !ready} />}
    </div>
  );
}
