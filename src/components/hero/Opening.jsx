import { useEffect, useRef, useState } from "react";
import { photoFile, ROBOT } from "../../data/heroScreens";
import { loadPicture, steadyRatio } from "../../lib/glPicture";
import { introTo, useIntroAt } from "../../lib/intro";
import { CUES, LENGTH, plateWall } from "../../lib/plateWall";

const WAIT = 1500; // ms to wait for the pictures before giving up
const FADE = 0.5; // seconds at the end in which the page's own portrait takes over

/* The opening film, over the first screen: see src/lib/plateWall.js. It is there
   only until it has played or somebody skips it, and never for people who have
   seen it. */
export default function Opening() {
  const started = useIntroAt("film");
  const done = useIntroAt("done");
  const [gone, setGone] = useState(done);
  const ref = useRef(null);
  const getting = useRef(null);

  // everything slow happens here, while the curtain still covers the page
  useEffect(() => {
    if (gone) return undefined;
    let alive = true;
    let film = null;
    getting.current = Promise.all([loadPicture(photoFile()), loadPicture(ROBOT.shape)]).then(([person, shape]) => {
      if (!alive) return null;
      const portrait = ref.current.parentElement.querySelector(".hero-portrait");
      film = plateWall(ref.current, portrait, { person, shape });
      film?.draw(1.5); // the first frame with everything in it is the slow one
      film?.draw(0);
      return film;
    });
    getting.current.catch(() => {}); // told below, once it is time to play
    return () => {
      alive = false;
      film?.free();
    };
  }, [gone]);

  useEffect(() => {
    if (!started || done) return undefined;
    let raf = 0;
    let alive = true;
    const end = () => alive && introTo("done");
    const late = setTimeout(end, WAIT);
    const canvas = ref.current;
    getting.current
      .then((film) => {
        clearTimeout(late);
        if (!alive) return;
        if (!film) return end();
        const ratio = steadyRatio(matchMedia("(pointer: coarse)").matches ? 1.5 : 1.75, 0.8);
        let time = 0;
        let last = 0;
        const frame = (now) => {
          const gap = last ? now - last : 0;
          last = now;
          time += Math.min(0.05, gap / 1000); // a slow frame delays the film instead of cutting it
          film.fit(ratio(gap));
          film.draw(time);
          canvas.style.opacity = Math.min(1, (LENGTH - time) / FADE);
          if (time > CUES.title) introTo("title");
          if (time > CUES.cast) introTo("cast");
          if (time < LENGTH) raf = requestAnimationFrame(frame);
          else end();
        };
        raf = requestAnimationFrame(frame);
      })
      .catch(end);
    window.addEventListener("resize", end); // its plates were cut for the old size
    return () => {
      alive = false;
      clearTimeout(late);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", end);
    };
  }, [started, done]);

  // skipped or finished: whatever is left of it fades
  useEffect(() => {
    if (!done || gone) return undefined;
    ref.current.style.transition = "opacity 400ms";
    ref.current.style.opacity = 0;
    const id = setTimeout(() => setGone(true), 420);
    return () => clearTimeout(id);
  }, [done, gone]);

  return gone ? null : <canvas ref={ref} aria-hidden className="hero-film" />;
}
