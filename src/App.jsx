import { lazy, Suspense, useCallback, useEffect, useRef } from "react";
import Lenis from "lenis";
import { Analytics } from "@vercel/analytics/react";
import Header from "./components/Header";
import Cursor from "./components/Cursor";
const ParticleField = lazy(() => import("./components/ParticleField"));
import Chat from "./components/Chat";
import Intro from "./components/Intro";
import PageCurtain from "./components/PageCurtain";
import Marquee from "./sections/Marquee";
import Attention from "./sections/Attention";
import Testimonials from "./sections/Testimonials";
import Terminal from "./components/Terminal";
import TrainGame from "./components/TrainGame";
import { sound } from "./lib/sound";
import Hero from "./sections/Hero";
import Statement from "./sections/Statement";
import Reel from "./sections/Reel";
import Showcase from "./sections/Showcase";
import Work from "./sections/Work";
import About from "./sections/About";
import Experience from "./sections/Experience";
import GitHub from "./sections/GitHub";
import Notes from "./sections/Notes";
import Certificates from "./sections/Certificates";
import Contact from "./sections/Contact";
import { usePrefs } from "./lib/prefs";
import { matchRoute, navigate, usePath } from "./lib/router";
import { useMeta } from "./lib/meta";

const CaseStudy = lazy(() => import("./pages/CaseStudy"));
const NotesIndex = lazy(() => import("./pages/NotesIndex"));
const NotePage = lazy(() => import("./pages/NotePage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Now = lazy(() => import("./pages/Now"));
const Uses = lazy(() => import("./pages/Uses"));

function Home({ go }) {
  const { t } = usePrefs();
  useMeta({ title: "Youssef Moharm · AI Engineer", description: t("hero.body"), path: "/" });
  return (
    <>
      <Hero go={go} />
      <Marquee />
      <Statement />
      <Reel />
      <Showcase />
      <Attention />
      <Work />
      <About />
      <Experience />
      <Testimonials />
      <GitHub />
      <Notes />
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
    if (lenis.current) lenis.current.scrollTo(id === "home" ? 0 : el, { offset: -20, duration: smooth ? 1.4 : 0, immediate: !smooth });
    else if (id === "home") window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
    else el.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
    return true;
  }, []);

  // Header and in-page links call go(id): scroll on the homepage, or open the homepage first.
  const go = useCallback(
    (id) => {
      if (id === "notes") return navigate("/notes");
      if (matchRoute(window.location.pathname).name === "home") {
        scrollToEl(id);
        window.history.replaceState(null, "", id === "home" ? "/" : `/#${id}`);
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
  else page = <NotFound />;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-night"
      >
        {t("skip")}
      </a>
      <Suspense fallback={null}>
        <ParticleField key={route.name + (route.id || "")} />
      </Suspense>
      <Cursor />
      <Header go={go} isHome={route.name === "home"} />
      <main id="main" className="relative z-10 overflow-x-clip">
        <Suspense fallback={<div className="min-h-[100svh]" />}>{page}</Suspense>
        <Contact go={go} />
      </main>
      <Chat />
      <PageCurtain path={path} />
      <Intro />
      <Terminal />
      <TrainGame />
      <Analytics />
    </>
  );
}
