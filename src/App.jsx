import { Suspense, useCallback, useEffect, useRef } from "react";
import Lenis from "lenis";
import { Analytics } from "@vercel/analytics/react";
import Header from "./components/Header";
import Cursor from "./components/Cursor";
import Intro from "./components/Intro";
import SkipIntro from "./components/SkipIntro";
import PageCurtain from "./components/PageCurtain";
import Testimonials from "./sections/Testimonials";
import { sound } from "./lib/sound";
import CinematicHero from "./sections/CinematicHero";
import World from "./sections/World";
import Reel from "./sections/Reel";
import Work from "./sections/Work";
import About from "./sections/About";
import Experience from "./sections/Experience";
import Notes from "./sections/Notes";
import Certificates from "./sections/Certificates";
import Seam from "./components/Seam";
import Contact from "./sections/Contact";
import { usePrefs } from "./lib/prefs";
import { currentLang, currentPath, matchRoute, navigate, usePath } from "./lib/router";
import { useMeta } from "./lib/meta";
import { localize } from "./lib/site";
import { part, retryImages } from "./lib/retry";
import Guard from "./components/Guard";

const ParticleField = part(() => import("./components/ParticleField"));
const Chat = part(() => import("./components/Chat"));
const Terminal = part(() => import("./components/Terminal"));
const TrainGame = part(() => import("./components/TrainGame"));
const CaseStudy = part(() => import("./pages/CaseStudy"));
const NotesIndex = part(() => import("./pages/NotesIndex"));
const NotePage = part(() => import("./pages/NotePage"));
const NotFound = part(() => import("./pages/NotFound"));
const Now = part(() => import("./pages/Now"));
const Lab = part(() => import("./pages/Lab"));
const Uses = part(() => import("./pages/Uses"));

/* In place of a page whose files did not arrive. */
function Unloaded() {
  const { t } = usePrefs();
  return (
    <section className="grid min-h-[100svh] place-items-center px-6 text-center">
      <div>
        <p className="font-display text-xl text-ink/80">{t("page.failed")}</p>
        <button type="button" onClick={() => window.location.reload()} className="btn-grad mt-10">
          {t("page.reload")}
        </button>
      </div>
    </section>
  );
}

function Home({ go }) {
  return (
    <>
      <CinematicHero go={go} />
      <Reel />
      <Seam />
      <Work />
      <Seam />
      <World />
      <Seam />
      <About />
      <Seam />
      <Experience />
      <Testimonials />
      <Seam />
      <Notes />
      <Seam />
      <Certificates />
    </>
  );
}

export default function App() {
  const { t } = usePrefs();
  const lenis = useRef(null);
  const pending = useRef(null);
  const path = usePath();
  const route = matchRoute(path);
  useMeta();

  useEffect(retryImages, []);

  useEffect(() => {
    const onClick = (e) => e.target.closest?.("a, button") && sound.click();
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const l = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.current = l;
    let raf = 0;
    const loop = (time) => {
      l.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      l.destroy();
      lenis.current = null;
    };
  }, []);

  const scrollToEl = useCallback((id, smooth = true) => {
    const el = id === "home" ? document.body : document.getElementById(id);
    if (!el) return false;
    // after a route change Lenis still has the last page's height and would stop short
    if (!smooth) lenis.current?.resize();
    if (lenis.current) lenis.current.scrollTo(id === "home" ? 0 : el, { offset: -20, duration: smooth ? 1.4 : 0, immediate: !smooth });
    else if (id === "home") window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
    else el.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
    return true;
  }, []);

  // Header and in-page links call go(id): scroll on the homepage, or open the homepage first.
  const go = useCallback(
    (id, smooth = true) => {
      if (id === "notes") return navigate("/notes");
      // the contact section closes every page, so it never needs the homepage
      if ((id === "contact" || id === "write") && matchRoute(currentPath()).name !== "home") return scrollToEl(id, smooth);
      if (matchRoute(currentPath()).name === "home") {
        scrollToEl(id, smooth);
        window.history.replaceState(null, "", localize(id === "home" ? "/" : `/#${id}`, currentLang()));
      } else {
        pending.current = id;
        navigate(id === "home" ? "/" : `/#${id}`);
      }
    },
    [scrollToEl]
  );

  // On every route change: jump to a requested section, or to the top.
  useEffect(() => {
    const target = pending.current || (route.name === "home" && window.location.hash.slice(1)) || null;
    pending.current = null;
    let tries = 0;
    const attempt = () => {
      if (target && scrollToEl(target, false)) return;
      if (target && tries++ < 20) return requestAnimationFrame(attempt);
      if (!target) {
        if (lenis.current) lenis.current.scrollTo(0, { immediate: true });
        else window.scrollTo(0, 0);
      }
    };
    requestAnimationFrame(attempt);
  }, [path]); // eslint-disable-line react-hooks/exhaustive-deps

  let page;
  if (route.name === "home") page = <Home go={go} />;
  else if (route.name === "case") page = <CaseStudy id={route.id} />;
  else if (route.name === "notes") page = <NotesIndex />;
  else if (route.name === "note") page = <NotePage slug={route.id} />;
  else if (route.name === "now") page = <Now />;
  else if (route.name === "uses") page = <Uses />;
  else if (route.name === "lab") page = <Lab />;
  else page = <NotFound />;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-night"
      >
        {t("skip")}
      </a>
      <Guard>
        <Suspense fallback={null}>
          <ParticleField key={route.name + (route.id || "")} />
        </Suspense>
      </Guard>
      <Cursor />
      <Header go={go} isHome={route.name === "home"} />
      <main id="main" className="relative z-10 overflow-x-clip">
        <Guard key={path} fallback={<Unloaded />}>
          <Suspense fallback={<div className="min-h-[100svh]" />}>{page}</Suspense>
        </Guard>
        <Contact go={go} />
      </main>
      <PageCurtain path={path} />
      <Intro />
      <SkipIntro />
      {[Chat, Terminal, TrainGame].map((Extra, i) => (
        <Guard key={i}>
          <Suspense fallback={null}>
            <Extra />
          </Suspense>
        </Guard>
      ))}
      <Analytics />
    </>
  );
}
