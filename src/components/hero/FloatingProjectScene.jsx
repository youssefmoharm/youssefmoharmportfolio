import { motion, useTransform } from "framer-motion";
import CentralPortrait from "./CentralPortrait";
import ProjectRing from "./ProjectRing";

/*
 * One 3D space holding the portrait and the ring of project cards, so a card
 * really passes in front of the face and then behind the head. The mouse turns
 * the whole space a few degrees. Scrolling moves the camera in and widens the
 * ring.
 */
export default function FloatingProjectScene({ arrive, play, mx, my, scroll, away, portrait }) {
  const rotateY = useTransform(mx, [-0.5, 0.5], [7, -7]);
  const rotateX = useTransform([my, scroll], ([m, s]) => m * -5.5 + s * 9);
  const z = useTransform(scroll, [0, 1], [0, 210]);
  // the light behind the head goes the other way, which sets the head off from it
  const haloX = useTransform(mx, [-0.5, 0.5], [46, -46]);
  const haloY = useTransform(my, [-0.5, 0.5], [30, -30]);
  return (
    <div className="hero-scene" dir="ltr">
      <motion.div className="hero-world" style={{ rotateX, rotateY, z, "--spread": scroll }}>
        <motion.div className="hero-halo" aria-hidden style={{ x: haloX, y: haloY, z: -70 }} />
        <CentralPortrait ref={portrait} play={arrive} away={away} mx={mx} my={my} />
        <ProjectRing play={play} away={away} />
      </motion.div>
    </div>
  );
}
