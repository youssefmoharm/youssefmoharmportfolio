import { motion, useReducedMotion } from "framer-motion";
import { Link } from "../../lib/router";
import { usePrefs } from "../../lib/prefs";
import { AT, EASE } from "../../lib/heroMotion";
import ProjectScreen from "./ProjectScreen";

/* One card on the ring. `turn` is its place on the circle (0 to 1, 0 is in front
   of the face) and `level` is the upper (-1) or lower (1) row. */
export default function ProjectCard({ card, index, play }) {
  const { lang } = usePrefs();
  const reduce = useReducedMotion();
  const { project, image, turn, level, repeat } = card;
  const link = {
    className: "hero-link",
    "aria-label": `${project.name[lang]}, ${project.kind[lang]}`,
    draggable: false,
    "data-turn": turn,
    ...(repeat && { tabIndex: -1 }),
  };
  const face = <ProjectScreen project={project} image={image} lang={lang} />;
  return (
    <li className="hero-card" data-front={turn < 0.12 || turn > 0.88 ? "" : undefined} aria-hidden={repeat || undefined} style={{ "--turn": turn, "--level": level }}>
      <motion.div
        className="hero-3d"
        initial={reduce ? false : { opacity: 0, z: 260, y: level * 60 }}
        animate={play ? { opacity: 1, z: 0, y: 0 } : undefined}
        transition={{ duration: 1.5, ease: EASE, delay: AT.screens + index * AT.stagger }}
      >
        {project.to ? (
          <Link to={project.to} {...link}>
            {face}
          </Link>
        ) : (
          <a href={project.href} target="_blank" rel="noopener noreferrer" {...link}>
            {face}
          </a>
        )}
      </motion.div>
    </li>
  );
}
