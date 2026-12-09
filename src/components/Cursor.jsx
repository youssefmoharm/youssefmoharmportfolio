import { useEffect, useRef } from "react";

/** A small trailing ring that swells over anything clickable. Mouse only. */
export default function Cursor() {
  const ring = useRef(null);
  const dot = useRef(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");
    const p = { x: -100, y: -100 };
    const q = { x: -100, y: -100 };
    let big = false;
    let raf = 0;

    const move = (e) => {
      p.x = e.clientX;
      p.y = e.clientY;
      const hit = e.target.closest?.("a, button, [role='button'], input, textarea, select, label");
      if (!!hit !== big) {
        big = !!hit;
        ring.current?.classList.toggle("is-big", big);
      }
    };
    const loop = () => {
      q.x += (p.x - q.x) * 0.18;
      q.y += (p.y - q.y) * 0.18;
      if (ring.current) ring.current.style.transform = `translate3d(${q.x}px, ${q.y}px, 0)`;
      if (dot.current) dot.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[100] hidden [@media(pointer:fine)]:block">
      <div ref={ring} className="cursor-ring absolute -left-[14px] -top-[14px] h-7 w-7 rounded-full border-[1.5px] border-cyan/90 transition-[width,height,left,top,background-color,border-color] duration-300 ease-out" />
      <div ref={dot} className="absolute -left-[2px] -top-[2px] h-1 w-1 rounded-full bg-cyan" />
    </div>
  );
}
