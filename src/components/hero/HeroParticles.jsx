import { useEffect, useRef } from "react";

const COUNT = 46;

/* A little dust in the light. Wide screens with a mouse only; it stops when the
   hero leaves the screen or the tab is hidden. */
export default function HeroParticles({ mx, my }) {
  const ref = useRef(null);
  useEffect(() => {
    const ok = matchMedia("(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    if (!ok.matches || !ctx) return undefined;
    let w = 0;
    let h = 0;
    const size = () => {
      const r = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * r;
      canvas.height = h * r;
      ctx.setTransform(r, 0, 0, r, 0, 0);
    };
    size();
    const dust = Array.from({ length: COUNT }, (_, i) => {
      const depth = 0.25 + Math.random() * 0.75;
      return { x: Math.random(), y: Math.random(), depth, r: 0.4 + depth * 1.1, p: Math.random() * 6.3, warm: i % 5 === 0 };
    });
    let raf = 0;
    let last = 0;
    const draw = (now) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const d of dust) {
        d.y -= dt * 0.012 * d.depth;
        if (d.y < -0.02) d.y = 1.02;
        const x = d.x * w + Math.sin(now * 0.0002 + d.p) * 14 - mx.get() * 60 * d.depth;
        const y = d.y * h - my.get() * 40 * d.depth;
        ctx.globalAlpha = (0.16 + 0.3 * d.depth) * (0.6 + 0.4 * Math.sin(now * 0.0009 + d.p));
        ctx.fillStyle = d.warm ? "#D8C3A7" : "#84A9DA";
        ctx.beginPath();
        ctx.arc(x, y, d.r, 0, 6.3);
        ctx.fill();
      }
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    window.addEventListener("resize", size);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", size);
    };
  }, [mx, my]);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block" />;
}
