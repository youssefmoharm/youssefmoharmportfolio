import { useEffect, useRef, useState } from "react";
import { useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import FloatingProjectScene from "../components/hero/FloatingProjectScene";
import Opening from "../components/hero/Opening";
import HeroWords from "../components/hero/HeroWords";
import StoryScene from "../components/hero/StoryScene";
import StoryWords from "../components/hero/StoryWords";
import { STORY } from "../data/story";
import { glass, loadSwing, swing } from "../lib/cameraSwing";
import { SPRING } from "../lib/heroMotion";
import { useIntroAt } from "../lib/intro";
import { pick, usePrefs } from "../lib/prefs";
import { sweep, tiny } from "../lib/skinDots";
import "./hero.css";

/*
 * The opening. One screen stays pinned while you scroll through four scenes:
 * the portrait with the projects circling it (scene 0), then the phone with one
 * project per step (scenes 1 to 3). A sweep of dots carries one into the next, and
 * the way in to the phone also swings the camera round the person.
 *
 * `scene` is where the scroll is; `view` is what the pictures show, and follows
 * once the dots have covered the old ones. Its part is "swing" while the camera
 * moves, "landed" when the phone is there without its cards, and "rest".
 */
export default function CinematicHero({ go }) {
  const { t, lang } = usePrefs();
  const reduce = useReducedMotion();
  const title = useIntroAt("title");
  const cast = useIntroAt("cast");
  const play = useIntroAt("done");
  const ref = useRef(null);
  const stage = useRef(null);
  const canvas = useRef(null);
  const portrait = useRef(null);
  const shoulder = useRef(null);
  const hand = useRef(null);
  const film = useRef(null);
  const move = useRef(null);
  const [scene, setScene] = useState(0);
  const [view, setView] = useState({ step: 0, part: "rest" });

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

  // one move at a time: the way in from the portrait plays to its end and lands on
  // whichever step the scroll has reached; anything else starts again from here
  const goal = useRef(0);
  const run = useRef(null);
  useEffect(() => {
    goal.current = scene;
    if (run.current?.entering && scene > 0) return;
    run.current?.stop();
    run.current = null;
    if (scene === view.step && view.part === "rest") return;

    const stops = [];
    run.current = { entering: scene > 0 && view.step === 0, stop: () => stops.forEach((f) => f()) };
    const dots = (kind, pictures, swap) => stops.push(sweep(canvas.current, stage.current, kind, reduce ? [] : pictures, swap));
    const phone = () => [{ imgs: [shoulder.current] }, { imgs: [...hand.current.querySelectorAll("img")], covers: true }];
    const rest = () => {
      if (run.current) run.current.entering = false;
      setView({ step: goal.current, part: "rest" });
    };
    if (reduce || !run.current.entering) {
      dots(scene > 0 ? "story" : "portrait", scene > 0 ? phone() : [{ imgs: [portrait.current], covers: true }], rest);
      return;
    }
    move.current?.wake().catch(() => {}); // unpacked while the dots cover the portrait
    dots("enter", [{ imgs: [portrait.current], covers: true }], () => {
      const land = () => {
        setView({ step: goal.current, part: "landed" });
        dots("story", phone(), rest);
      };
      if (!move.current?.ready) return land();
      const imgs = [...hand.current.querySelectorAll("img")];
      const on = {
        portrait: portrait.current,
        shoulder: shoulder.current,
        hand: imgs.at(-1),
        screen: imgs[goal.current - 1],
        // the store's own pictures of people would crowd the face
        cards: [...stage.current.querySelectorAll(".hero-screen img")].filter((img) => !img.src.includes("nerve")),
      };
      // a picture that did not arrive cannot be drawn, so the dots do it alone
      if (![on.shoulder, on.hand, on.screen].every((img) => img?.complete && img.naturalWidth)) return land();
      setView({ step: 0, part: "swing" });
      const clear = swing(film.current, stage.current, move.current.pictures, on, () => {
        land();
        // the page's own pictures are in place one frame later
        requestAnimationFrame(() => requestAnimationFrame(clear));
      });
      stops.push(clear);
    });
  }, [scene, reduce]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => run.current?.stop(), []);

  // the pictures of the camera move, once the entrance has played; they are not
  // loaded for people who asked for less motion or less data
  useEffect(() => {
    if (!play || reduce || navigator.connection?.saveData) return undefined;
    const id = setTimeout(() => (move.current = loadSwing()), 1800);
    return () => clearTimeout(id);
  }, [play, reduce]);

  // the small copies the sweeps and the move are drawn from, one at a time, so that
  // scrolling never has to wait for them
  useEffect(() => {
    if (!play || reduce) return undefined;
    let id = setTimeout(() => {
      const jobs = [
        ...[portrait.current, shoulder.current, ...hand.current.querySelectorAll("img")].map((img) => [tiny, img]),
        ...[...stage.current.querySelectorAll(".hero-screen img")].map((img) => [glass, img]),
      ];
      const next = () => {
        const [make, img] = jobs.shift() ?? [];
        if (!make) return;
        if (img?.complete && img.naturalWidth) make(img);
        id = setTimeout(next, 30);
      };
      next();
    }, 1500);
    return () => clearTimeout(id);
  }, [play, reduce]);

  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-away", !e.isIntersecting));
    io.observe(el);
    // the film ends on a portrait that stands straight, so the mouse waits for it
    if (reduce || !play || !matchMedia("(pointer: fine)").matches) return () => io.disconnect();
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
  }, [px, py, reduce, play]);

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
        data-shown={view.part === "swing" ? "swing" : view.step}
        data-part={view.part}
        data-film={title ? undefined : ""}
        className="hero"
        style={{ "--scenes": STORY.length }}
      >
        <div ref={stage} className="hero-stage">
          <h1 className="sr-only">{t("hero.h1")}</h1>
          <div aria-hidden className="hero-room" />
          <FloatingProjectScene arrive={cast} play={cast} mx={mx} my={my} scroll={reduce ? still : zoom} away={scene > 0} portrait={portrait} />
          <Opening />
          <StoryScene step={view.step - 1} cards={view.step > 0 && view.part === "rest"} mx={mx} my={my} shoulder={shoulder} hand={hand} />
          <canvas ref={film} aria-hidden className="hero-swing" />
          <canvas ref={canvas} aria-hidden className="hero-dots" />
          <div aria-hidden className="hero-shade" />
          <HeroWords go={go} play={title} away={scene > 0} />
          <StoryWords step={view.step > 0 && view.part === "rest" ? scene - 1 : -1} at={at} toScene={toScene} />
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
