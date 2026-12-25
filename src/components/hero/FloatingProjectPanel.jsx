import { motion, useReducedMotion } from "framer-motion";
import { Link } from "../../lib/router";
import { usePrefs } from "../../lib/prefs";
import { AT, EASE } from "../../lib/heroMotion";
import ProjectScreen from "./ProjectScreen";

/* Each place in the data becomes a set of CSS variables; hero.css picks the set
   that fits the screen, so resizing never re-renders React. */
const place = (prefix, p) =>
  p
    ? {
        [`--${prefix}x`]: p.x,
        [`--${prefix}y`]: p.y,
        [`--${prefix}z`]: `${p.z}px`,
        [`--${prefix}w`]: p.w,
        [`--${prefix}rx`]: `${p.rx}deg`,
        [`--${prefix}ry`]: `${p.ry}deg`,
        [`--${prefix}rz`]: `${p.rz}deg`,
        [`--${prefix}far`]: Math.min(1, Math.max(0, -p.z / 640)).toFixed(3),
      }
    : null;

export default function FloatingProjectPanel({ screen, index, play }) {
  const { lang } = usePrefs();
  const reduce = useReducedMotion();
  const { desk, tab, phone } = screen;
  const side = Math.sign(desk.x) || 1;
  // every screen flies in from its own side, the near ones from closer to the viewer
  const from = {
    opacity: 0,
    x: side * (220 + Math.abs(desk.x) * 5),
    y: desk.y * 7,
    z: desk.z > 0 ? 420 : -420,
    rotateY: -side * 38,
  };
  const label = `${screen.name[lang]}, ${screen.kind[lang]}`;
  const link = {
    className: "hero-link",
    "aria-label": label,
    draggable: false,
    ...(screen.echo && { tabIndex: -1, "aria-hidden": true }),
  };
  const face = <ProjectScreen screen={screen} lang={lang} />;
  return (
    <li
      className="hero-panel"
      data-side={desk.x < 0 ? "left" : "right"}
      data-glass={screen.glass ? "" : undefined}
      data-tab={tab ? "" : undefined}
      data-phone={phone ? "" : undefined}
      style={{
        ...place("d", desk),
        ...place("t", tab),
        ...place("p", phone),
        "--ratio": screen.ratio,
        "--float": `${9 + ((index * 5) % 7)}s`,
        "--phase": `${-((index * 37) % 11)}s`,
        "--lift": `${6 + ((index * 3) % 5)}px`,
      }}
    >
      <motion.div
        className="hero-3d"
        initial={reduce ? false : from}
        animate={play ? { opacity: 1, x: 0, y: 0, z: 0, rotateY: 0 } : undefined}
        transition={{ duration: 1.5, ease: EASE, delay: AT.screens + index * AT.stagger, opacity: { duration: 0.7, delay: AT.screens + index * AT.stagger } }}
      >
        <div className="hero-3d hero-float">
          {screen.to ? (
            <Link to={screen.to} {...link}>
              {face}
            </Link>
          ) : (
            <a href={screen.href} target="_blank" rel="noopener noreferrer" {...link}>
              {face}
            </a>
          )}
        </div>
      </motion.div>
    </li>
  );
}
