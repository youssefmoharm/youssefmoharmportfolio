import { useCallback, useEffect, useRef } from "react";
import Lenis from "lenis";
import Header from "./components/Header";
import Cursor from "./components/Cursor";
import ParticleField from "./components/ParticleField";
import Hero from "./sections/Hero";
import Statement from "./sections/Statement";
import Showcase from "./sections/Showcase";
import Work from "./sections/Work";
import About from "./sections/About";
import Experience from "./sections/Experience";
import Certificates from "./sections/Certificates";
import Contact from "./sections/Contact";

export default function App() {
  const lenis = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const l = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.current = l;
    let raf = 0;
    const loop = (t) => {
      l.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      l.destroy();
      lenis.current = null;
    };
  }, []);

  const scrollTo = useCallback((sel) => {
    const el = document.querySelector(sel);
    if (!el) return;
    if (lenis.current) lenis.current.scrollTo(el, { offset: sel === "#home" ? 0 : -20, duration: 1.4 });
    else el.scrollIntoView({ behavior: "smooth" });
    history.replaceState(null, "", sel);
  }, []);

  return (
    <>
      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-night"
      >
        Skip to content
      </a>
      <ParticleField />
      <Cursor />
      <Header scrollTo={scrollTo} />
      <main className="relative z-10 overflow-x-clip">
        <Hero scrollTo={scrollTo} />
        <Statement />
        <Showcase />
        <Work />
        <About />
        <Experience />
        <Certificates />
        <Contact scrollTo={scrollTo} />
      </main>
    </>
  );
}
