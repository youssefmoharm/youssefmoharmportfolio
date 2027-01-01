import { motion, useTransform } from "framer-motion";
import CentralPortrait from "./CentralPortrait";
import ProjectRing from "./ProjectRing";

/*
 * One 3D space holding the portrait and the ring of project cards, so a card
 * really passes beside the face and then behind the head. The mouse turns
 * the whole space a few degrees. Scrolling moves the camera in and widens the
 * ring.
 */
export default function FloatingProjectScene({ play, mx, my, scroll, away, portrait }) {
  const rotateY = useTransform(mx, [-0.5, 0.5], [5.5, -5.5]);
  const rotateX = useTransform([my, scroll], ([m, s]) => m * -4.5 + s * 9);
  const z = useTransform(scroll, [0, 1], [0, 210]);
  const spread = useTransform(scroll, [0, 1], [1, 1.35]);
  const lightLeft = useTransform(mx, [-0.5, 0, 0.5], [0.95, 0.34, 0.05]);
  const lightRight = useTransform(mx, [-0.5, 0, 0.5], [0.05, 0.26, 0.9]);
  return (
    <div className="hero-scene" dir="ltr">
      <motion.div className="hero-world" style={{ rotateX, rotateY, z }}>
        <div className="hero-halo" aria-hidden />
        <CentralPortrait ref={portrait} play={play} away={away} lightLeft={lightLeft} lightRight={lightRight} />
        <ProjectRing play={play} away={away} spread={spread} />
      </motion.div>
    </div>
  );
}
