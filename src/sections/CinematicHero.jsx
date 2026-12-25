import { useEffect, useRef, useState } from "react";
import { useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import FloatingProjectScene from "../components/hero/FloatingProjectScene";
import HeroWords from "../components/hero/HeroWords";
import StoryScene from "../components/hero/StoryScene";
import StoryWords from "../components/hero/StoryWords";
import { STORY } from "../data/story";
import { SPRING } from "../lib/heroMotion";
import { useIntroDone } from "../lib/intro";
import { pick, usePrefs } from "../lib/prefs";
import { sweep } from "../lib/skinDots";
import "./hero.css";

/*
 * The opening. One screen stays pinned while you scroll through four scenes:
 * the portrait with the projects circling it (scene 0), then the phone with one
 * project per step (scenes 1 to 3). A sweep of dots carries one into the next.
 *
 * `scene` is where the scroll is; `shown` is what the pictures show. `shown`
 * follows once the dots have covered the old picture.
 */
export default function CinematicHero({ go }) {
  const { t, lang } = usePrefs();
  const reduce = useReducedMotion();
  const play = useIntroDone();
  const ref = useRef(null);
  const stage = useRef(null);
  const canvas = useRef(null);
  const portrait = useRef(null);
  const shoulder = useRef(null);
  const hand = useRef(null);
  const [scene, setScene] = useState(0);
  const [shown, setShown] = useState(0);

  // mouse and scroll run on motion values, so neither re-renders anything
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const mx = useSpring(px, SPRING);
  const my = useSpring(py, SPRING);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const at = useTransform(scrollYProgress, (p) => p * STORY.length); // in scenes
  useMotionValueEvent(at, "change", (v) => setScene(Math.round(v)));
  const still = useMotionValue(0);
  const zoom = useTransform(at, [0, 0.6], [0, 0.6], { clamp: true });

  useEffect(() => {
    if (scene === shown) return undefined;
    const story = scene > 0 && shown > 0;
    let pictures = story ? [{ imgs: [shoulder.current] }, { imgs: [...hand.current.querySelectorAll("img")], covers: true }] : [{ imgs: [portrait.current], covers: true }];
    if (reduce) pictures = []; // nothing to sweep over: the change is instant
    return sweep(canvas.current, stage.current, story ? "story" : "portrait", pictures, () => setShown(scene));
    // a sweep must outlive the change of `shown` that it causes itself
  }, [scene, reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-away", !e.isIntersecting));
    io.observe(el);
    if (reduce || !matchMedia("(pointer: fine)").matches) return () => io.disconnect();
    const move = (e) => {
      px.set(e.clientX / window.innerWidth - 0.5);
      py.set(e.clientY / window.innerHeight - 0.5);
    };
    const leave = () => (px.set(0), py.set(0));
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    return () => {
      io.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [px, py, reduce]);

  const toScene = (i) => {
    const el = ref.current;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const room = el.offsetHeight - stage.current.offsetHeight;
    window.scrollTo({ top: top + (room * i) / STORY.length, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <>
      <section
        id="home"
        ref={ref}
        data-theme="dark"
        data-field="dust"
        data-field-cover
        data-scene={scene}
        data-shown={shown}
        className="hero"
        style={{ "--scenes": STORY.length }}
      >
        <div ref={stage} className="hero-stage">
          <h1 className="sr-only">{t("hero.h1")}</h1>
          <div aria-hidden className="hero-room" />
          <FloatingProjectScene play={play} mx={mx} my={my} scroll={reduce ? still : zoom} away={scene > 0} portrait={portrait} />
          <StoryScene step={shown - 1} mx={mx} my={my} shoulder={shoulder} hand={hand} />
          <canvas ref={canvas} aria-hidden className="hero-dots" />
          <div aria-hidden className="hero-shade" />
          <HeroWords go={go} play={play} away={scene > 0} />
          <StoryWords step={shown ? scene - 1 : -1} at={at} toScene={toScene} />
          <nav className="hero-ticks" aria-label={t("story.scenes")}>
            {[{ id: "home", title: t("intro.name") }, ...STORY].map((s, i) => (
              <button key={s.id} type="button" onClick={() => toScene(i)} aria-label={pick(s.title, lang)} aria-current={i === scene ? "true" : undefined} />
            ))}
          </nav>
        </div>
      </section>
      {/* from the dark scene into the page, whichever theme it has */}
      <div aria-hidden className="hero-end" />
    </>
  );
}
