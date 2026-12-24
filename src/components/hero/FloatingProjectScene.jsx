import { motion, useTransform } from "framer-motion";
import { HERO_SCREENS } from "../../data/heroScreens";
import { usePrefs } from "../../lib/prefs";
import CentralPortrait from "./CentralPortrait";
import FloatingProjectPanel from "./FloatingProjectPanel";

/*
 * One 3D space holding the portrait and every screen, so a screen really passes
 * in front of or behind the person. The mouse turns the whole space a few
 * degrees; depth does the rest. Scrolling moves the camera in and lets the
 * screens drift apart.
 */
export default function FloatingProjectScene({ play, mx, my, scroll }) {
  const { t } = usePrefs();
  const rotateY = useTransform(mx, [-0.5, 0.5], [5.5, -5.5]);
  const rotateX = useTransform([my, scroll], ([m, s]) => m * -4.5 + s * 9);
  const z = useTransform(scroll, [0, 1], [0, 210]);
  const lightLeft = useTransform(mx, [-0.5, 0, 0.5], [0.95, 0.34, 0.05]);
  const lightRight = useTransform(mx, [-0.5, 0, 0.5], [0.05, 0.26, 0.9]);
  return (
    <div className="hero-scene" dir="ltr">
      <motion.div className="hero-world" style={{ rotateX, rotateY, z, "--spread": scroll }}>
        <div className="hero-halo" aria-hidden />
        <CentralPortrait play={play} lightLeft={lightLeft} lightRight={lightRight} />
        <ul className="hero-3d" aria-label={t("hero.screens")}>
          {HERO_SCREENS.map((s, i) => (
            <FloatingProjectPanel key={s.id} screen={s} index={i} play={play} />
          ))}
        </ul>
      </motion.div>
    </div>
  );
}
