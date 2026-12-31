import { useCallback, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { photoFile, ROBOT, robotFile } from "../../data/heroScreens";
import { usePrefs } from "../../lib/prefs";
import AndroidLight from "./AndroidLight";
import HoverReveal from "./HoverReveal";

/* The person in the middle of the scene, as an android; the mouse or a finger
   opens it onto the photo. The files, and how to replace them, are described at
   ROBOT and PHOTO in src/data/heroScreens.js. */
export default function CentralPortrait({ ref, play, away, mx, my }) {
  const { t } = usePrefs();
  const reduce = useReducedMotion();
  const [files] = useState(() => ({ robot: robotFile(), photo: photoFile() }));
  // a finger has no place to light it from until it touches, so phones keep the plain picture
  const [lit] = useState(() => !reduce && typeof window !== "undefined" && matchMedia("(pointer: fine)").matches);
  const [live, setLive] = useState(false);
  const onLive = useCallback(() => setLive(true), []);
  return (
    <div className="hero-portrait">
      <div className="hero-photo" data-ready={play ? "" : undefined} data-live={live ? "" : undefined}>
        <img
          ref={ref}
          sizes={ROBOT.sizes}
          srcSet={ROBOT.srcSet}
          src={ROBOT.src}
          width="1432"
          height="1790"
          alt={t("hero.portrait")}
          fetchPriority="high"
          draggable="false"
        />
        {lit && <AndroidLight mx={mx} my={my} onLive={onLive} />}
      </div>
      {!reduce && <HoverReveal inside={files.photo} outside={files.robot} off={away || !play} />}
    </div>
  );
}
