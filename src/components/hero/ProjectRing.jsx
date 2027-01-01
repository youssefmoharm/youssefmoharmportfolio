import { useRef } from "react";
import { motion } from "framer-motion";
import { HERO_PROJECTS, HERO_RING } from "../../data/heroScreens";
import { usePrefs } from "../../lib/prefs";
import { pixelate } from "../../lib/pixelTrail";
import ProjectCard from "./ProjectCard";

const SIDE = 0.17; // of a lap past the front, where a card is clear of the face
const seen = new Set();
const CARDS = HERO_RING.flatMap((row, r) =>
  row.map(([id, image], i) => {
    const repeat = seen.has(id); // keyboards and screen readers get each project once
    seen.add(id);
    return {
      image,
      repeat,
      project: HERO_PROJECTS[id],
      level: r ? 1 : -1,
      turn: (i + r / 2) / row.length,
    };
  }),
);

/*
 * The ring of project cards turning around the person. The turning is plain CSS
 * (hero.css), so it runs off the main thread. It slows down under the mouse, so
 * a card is easy to click, and stops while a card has keyboard focus.
 */
export default function ProjectRing({ play, away, spread }) {
  const { t } = usePrefs();
  const ref = useRef(null);
  const turning = () =>
    (ref.current?.getAnimations({ subtree: true }) ?? []).filter((a) =>
      a.animationName?.startsWith("ring-"),
    );
  const speed = (rate) => turning().forEach((a) => a.updatePlaybackRate(rate));

  const focus = (e) => {
    const card = e.target.closest(".hero-link");
    if (!card?.matches(":focus-visible")) return;
    // bring the focused card beside the face, then hold still
    turning().forEach((a) => {
      a.currentTime =
        ((SIDE + 1 - Number(card.dataset.turn)) % 1) *
        a.effect.getComputedTiming().duration;
      a.updatePlaybackRate(0);
    });
  };
  const over = (e) => {
    if (e.pointerType !== "mouse") return;
    const card = e.target.closest(".hero-link");
    if (card) pixelate(card, e.nativeEvent.offsetX, e.nativeEvent.offsetY);
  };

  return (
    <div className="hero-3d hero-tilt" inert={away || undefined}>
      {/* widened as one piece, so scrolling moves one layer and not every card */}
      <motion.div className="hero-3d" style={{ scale: spread, scaleZ: spread }}>
        <ul
          ref={ref}
          className="hero-3d hero-ring"
          aria-label={t("hero.screens")}
          onPointerMove={over}
          onPointerOver={(e) => e.pointerType === "mouse" && speed(0.25)}
          onPointerLeave={() => speed(1)}
          onFocus={focus}
          onBlur={() => speed(1)}
        >
          {CARDS.map((c, i) => (
            <ProjectCard key={c.image} card={c} index={i} play={play} />
          ))}
        </ul>
      </motion.div>
    </div>
  );
}
