import { useCallback, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { PHOTO, photoFile, ROBOT, robotFile } from "../../data/heroScreens";
import { usePrefs } from "../../lib/prefs";
import HoverReveal from "./HoverReveal";
import PhotoLight from "./PhotoLight";

/* The person in the middle of the scene; the mouse or a finger opens the photo onto
   the android behind it. The files, and how to replace them, are described at PHOTO
   and ROBOT in src/data/heroScreens.js. */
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
          sizes={PHOTO.sizes}
          srcSet={PHOTO.srcSet}
          src={PHOTO.src}
          width="1432"
          height="1790"
          alt={t("hero.portrait")}
          fetchPriority="high"
          draggable="false"
        />
        {lit && <PhotoLight mx={mx} my={my} onLive={onLive} />}
      </div>
      {!reduce && <HoverReveal inside={files.robot} outside={files.photo} relief={ROBOT.shape} off={away || !play} />}
    </div>
  );
}
