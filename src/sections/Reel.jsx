import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { usePrefs } from "../lib/prefs";

/*
 * Showreel: a glowing video card pinned in the middle of the screen that grows
 * from a small card to nearly full width as you scroll. It waits on a poster
 * with a big play button, then plays once with its voice-over and returns to the
 * poster. The words live in public/reel/captions-*.vtt; they are drawn here, not
 * by the browser, so they stay clear of the control bar.
 */
// Decided once per visit: turning a phone must not swap the file, which would
// stop the video and send it back to the start.
const onPhone = () =>
  window.innerWidth < 768 ||
  (window.matchMedia("(pointer: coarse)").matches && Math.min(window.innerWidth, window.innerHeight) < 768);

// The files have been replaced under the same name before, and phones keep pieces
// of the old one. Raise the number whenever a video file changes.
const VERSION = 5;
const fileFor = (phone) => `/reel/reel-${phone ? 720 : 1080}.mp4?v=${VERSION}`;

// How long a tapped video may show nothing before the page fetches it itself.
const PATIENCE = 6000;

const isFullscreen = (v) => Boolean(document.fullscreenElement || v.webkitDisplayingFullscreen);

export default function Reel() {
  const { t, lang } = usePrefs();
  const wrap = useRef(null);
  const card = useRef(null);
  const video = useRef(null);
  const track = useRef(null);
  const turning = useRef(false);
  const wanted = useRef(false); // the visitor asked for it and hasn't stopped it
  const rescue = useRef({ state: "idle", url: "", timer: 0 });
  const reduce = useReducedMotion();
  const [phone] = useState(onPhone);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [prog, setProg] = useState(0);
  const [muted, setMuted] = useState(false);
  const [captions, setCaptions] = useState(true);
  const [line, setLine] = useState("");
  const [small, setSmall] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);

  useEffect(() => {
    let width = window.innerWidth;
    let frame = 0;
    const onResize = () => {
      setSmall(window.innerWidth < 768);
      const turned = phone && window.innerWidth !== width;
      width = window.innerWidth;
      const v = video.current;
      if (!turned || !v || v.paused || isFullscreen(v)) return;
      // the page gets a new height when a phone turns: stay on the video, and
      // don't take the jump for the visitor scrolling away
      turning.current = true;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        card.current?.scrollIntoView({ block: "center", behavior: "instant" });
        frame = requestAnimationFrame(() => (frame = requestAnimationFrame(() => (turning.current = false))));
      });
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, [phone]);

  // leaving the page: drop the timer and the copy held in memory
  useEffect(() => {
    const r = rescue.current;
    return () => {
      clearTimeout(r.timer);
      if (r.url) URL.revokeObjectURL(r.url);
      r.url = "";
      r.state = "idle";
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start end", "end end"] });
  const scale = useTransform(scrollYProgress, [0.15, 0.75], small || reduce ? [1, 1] : [0.52, 1]);
  const y = useTransform(scrollYProgress, [0.15, 0.75], small || reduce ? [0, 0] : [60, 0]);
  const glow = useTransform(scrollYProgress, [0.2, 0.75], [0.25, 0.8]);

  // pause when it scrolls out of view
  useEffect(() => {
    const v = video.current;
    if (!v) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting || turning.current || isFullscreen(v)) return;
      wanted.current = false; // a copy that arrives later must not start off screen
      if (!v.paused) v.pause();
    }, { threshold: 0.15 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  // read the caption track ourselves; iPhone full screen shows it natively
  useEffect(() => {
    const v = video.current;
    const tt = track.current?.track;
    if (!v || !tt) return undefined;
    const onCue = () => setLine(tt.activeCues?.[0]?.text ?? "");
    const hide = () => { tt.mode = captions ? "hidden" : "disabled"; };
    const native = () => { if (captions) tt.mode = "showing"; };
    hide();
    onCue();
    tt.addEventListener("cuechange", onCue);
    v.addEventListener("webkitbeginfullscreen", native);
    v.addEventListener("webkitendfullscreen", hide);
    return () => {
      tt.removeEventListener("cuechange", onCue);
      v.removeEventListener("webkitbeginfullscreen", native);
      v.removeEventListener("webkitendfullscreen", hide);
    };
  }, [captions, lang]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) play(v);
    else {
      wanted.current = false;
      v.pause();
    }
  };

  const play = async (v) => {
    wanted.current = true;
    setFailed(false);
    setStarted(true);
    setWaiting(v.readyState < 3);
    const r = rescue.current;
    if (r.state === "loading") return; // starts as soon as the copy arrives
    if (v.error) {
      if (r.state === "idle") return fetchCopy(v);
      v.load(); // a file that failed needs a fresh request
    }
    clearTimeout(r.timer);
    if (r.state === "idle" && v.readyState < 3) {
      r.timer = setTimeout(() => wanted.current && v.readyState < 3 && fetchCopy(v), PATIENCE);
    }
    try {
      await v.play();
    } catch (err) {
      if (err.name === "AbortError") return; // paused again before it began
      if (err.name !== "NotAllowedError") return broken(v);
      if (v.muted) return rest();
      // some phones refuse sound (battery or data saving): play it silent
      v.muted = true;
      setMuted(true);
      v.play().catch((e) => {
        if (e.name === "AbortError") return;
        if (e.name === "NotAllowedError") rest();
        else broken(v);
      });
    }
  };

  // An iPhone loads video through a separate system player, which can be refused
  // or hang while the page itself loads fine. So the page downloads the file and
  // hands it over from memory. The first request keeps its chance meanwhile.
  const fetchCopy = async (v) => {
    const r = rescue.current;
    if (r.state !== "idle") return;
    r.state = "loading";
    try {
      const res = await fetch(fileFor(phone), { cache: "reload" });
      if (!res.ok || !res.headers.get("content-type")?.startsWith("video/")) throw new Error(`video: ${res.status}`);
      const blob = await res.blob();
      if (video.current !== v) return;
      if (!v.error && v.readyState >= 3) {
        r.state = "idle"; // it came through on its own after all
        return;
      }
      r.url = URL.createObjectURL(blob);
      r.state = "ready";
      v.src = r.url;
      if (wanted.current) play(v);
    } catch {
      r.state = "idle";
      if (video.current === v && wanted.current && (v.error || v.readyState < 3)) fail();
    }
  };

  const broken = (v) => {
    if (rescue.current.state === "ready") fail();
    else fetchCopy(v);
  };

  // back to the poster, waiting for another tap
  const rest = () => {
    wanted.current = false;
    clearTimeout(rescue.current.timer);
    setWaiting(false);
    setStarted(false);
  };

  // the same, with a line saying what happened
  const fail = () => {
    rest();
    setFailed(true);
  };

  const seek = (e) => {
    const v = video.current;
    if (!v || !v.duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    let k = (e.clientX - r.left) / r.width;
    if (document.documentElement.dir === "rtl") k = 1 - k;
    v.currentTime = Math.min(Math.max(k, 0), 1) * v.duration;
    setProg(k);
  };

  // the whole card goes full screen, so the captions and controls go with it
  const full = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (card.current?.requestFullscreen) card.current.requestFullscreen().catch(() => {});
    else video.current?.webkitEnterFullscreen?.();
  };

  const ended = () => {
    wanted.current = false;
    setStarted(false);
    setProg(0);
    setLine("");
    video.current?.load(); // back to the poster
  };

  const showLine = started && captions && line;

  return (
    <section ref={wrap} id="reel" data-field="dust" aria-label={t("reel.label")} className="relative md:h-[190vh]">
      <div className="flex items-center justify-center px-[4vw] py-16 md:sticky md:top-0 md:h-[100svh] md:py-0">
        <motion.div style={{ scale, y }} className="relative w-full max-w-[1320px] origin-center md:[@media(max-height:600px)]:max-w-[calc((100svh-9rem)*16/9)] will-change-transform">
          {/* rim light behind the card */}
          <motion.div
            aria-hidden
            style={{ opacity: glow }}
            className="pointer-events-none absolute -inset-6 rounded-[44px] bg-[radial-gradient(ellipse_at_center,rgb(var(--accent)/0.35),rgb(var(--accent-deep)/0.18)_45%,transparent_70%)] blur-2xl"
          />
          <div ref={card} className="group relative aspect-video overflow-hidden rounded-[22px] bg-night shadow-[0_0_0_1px_rgb(var(--accent)/0.28),0_0_50px_rgb(var(--accent)/0.28),0_40px_100px_rgba(0,0,0,0.55)] md:rounded-[30px] [&:fullscreen]:rounded-none">
            <video
              ref={video}
              className="absolute inset-0 h-full w-full object-contain"
              poster={phone ? "/reel/poster-720.webp" : "/reel/poster.webp"}
              src={fileFor(phone)}
              muted={muted}
              playsInline
              preload="metadata"
              aria-label={t("reel.alt")}
              onPlay={() => setPlaying(true)}
              onWaiting={() => setWaiting(true)}
              onPlaying={() => setWaiting(false)}
              onPause={() => {
                setPlaying(false);
                setWaiting(false);
              }}
              onTimeUpdate={(e) => setProg(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
              onError={(e) => broken(e.currentTarget)}
              onEnded={ended}
              onClick={toggle}
            >
              <track key={lang} ref={track} kind="captions" srcLang={lang} label={t("reel.captions")} src={`/reel/captions-${lang}.vtt`} />
            </video>

            {/* poster overlay with the big play button */}
            <button
              type="button"
              onClick={toggle}
              aria-label={t("reel.play")}
              className={`absolute inset-0 grid place-items-center transition-opacity duration-500 ${
                started ? "pointer-events-none opacity-0" : "opacity-100"
              }`}
            >
              <span className="relative grid h-20 w-20 place-items-center rounded-full border border-white/30 bg-black/45 backdrop-blur-md transition-transform duration-300 group-hover:scale-110 md:h-28 md:w-28">
                <span className="absolute inset-0 animate-ping rounded-full border border-accent/30 [animation-duration:2.4s]" />
                <svg viewBox="0 0 24 24" className="ms-1 h-7 w-7 fill-white md:h-9 md:w-9" aria-hidden>
                  <polygon points="6,3 20,12 6,21" />
                </svg>
              </span>
            </button>

            {waiting && started && (
              <span role="status" aria-label={t("reel.loading")} className="pointer-events-none absolute inset-0 m-auto h-12 w-12 animate-spin rounded-full border-2 border-white/25 border-t-white" />
            )}

            {failed && (
              <p role="alert" className="pointer-events-none absolute inset-x-4 bottom-4 mx-auto w-fit rounded-lg bg-black/75 px-4 py-2 text-center text-sm text-white">
                {t("reel.failed")}{" "}
                <a href={fileFor(phone)} target="_blank" rel="noopener" className="pointer-events-auto underline underline-offset-4">
                  {t("reel.direct")}
                </a>
              </p>
            )}

            {/* label */}
            <div className="pointer-events-none absolute start-3 top-3 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 font-display text-[10px] uppercase tracking-[0.3em] md:text-[11px] text-white/90 backdrop-blur-md rtl:tracking-normal md:start-7 md:top-7">
              <span className={`h-1.5 w-1.5 rounded-full ${playing ? "bg-accent" : "bg-white/60"}`} />
              {t("reel.label")}
            </div>

            {/* caption, on the picture from tablet up */}
            {showLine && (
              <p
                dir="auto"
                className={`pointer-events-none absolute inset-x-0 bottom-4 mx-auto hidden w-fit max-w-[80%] rounded-lg bg-black/70 px-4 py-2 text-center text-lg leading-snug text-white transition-transform duration-300 md:block lg:text-xl ${
                  playing ? "group-has-[[data-bar]:focus-within]:-translate-y-20 group-hover:-translate-y-20" : "-translate-y-20"
                }`}
              >
                {line}
              </p>
            )}

            {/* control bar */}
            <div
              data-bar
              className={`absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-xl bg-black/60 px-2 py-1.5 md:gap-4 md:rounded-2xl md:px-3 md:py-2.5 backdrop-blur-md transition-all duration-500 md:inset-x-7 md:bottom-7 ${
                !started
                  ? "pointer-events-none translate-y-3 opacity-0"
                  : playing
                    ? "opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100"
                    : "opacity-100"
              }`}
            >
              <button
                type="button"
                onClick={toggle}
                aria-label={playing ? t("reel.pause") : t("reel.resume")}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 md:h-10 md:w-10 transition hover:bg-white/20"
              >
                {playing ? (
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white" aria-hidden>
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="ms-0.5 h-4 w-4 fill-white" aria-hidden>
                    <polygon points="6,3 20,12 6,21" />
                  </svg>
                )}
              </button>
              <div
                role="slider"
                tabIndex={0}
                aria-label={t("reel.seek")}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(prog * 100)}
                onClick={seek}
                onKeyDown={(e) => {
                  const v = video.current;
                  if (!v || !v.duration) return;
                  if (e.key === "ArrowRight") v.currentTime = Math.min(v.duration, v.currentTime + 2);
                  if (e.key === "ArrowLeft") v.currentTime = Math.max(0, v.currentTime - 2);
                }}
                className="relative h-6 flex-1 cursor-pointer"
              >
                <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-white/15" />
                <div
                  className="absolute start-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-gradient-to-r from-accent-soft via-accent-deep to-accent"
                  style={{ width: `${prog * 100}%` }}
                />
              </div>
              <button
                type="button"
                onClick={() => setMuted(!muted)}
                aria-label={muted ? t("reel.unmute") : t("reel.mute")}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 md:h-10 md:w-10 transition hover:bg-white/20"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-white" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M4 9v6h4l5 4V5L8 9z" className="fill-white" />
                  <path d={muted ? "M17 9.5l5 5M22 9.5l-5 5" : "M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"} />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setCaptions(!captions)}
                aria-label={t("reel.captions")}
                aria-pressed={captions}
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-display text-[11px] font-semibold transition md:h-10 md:w-10 md:text-xs ${
                  captions ? "bg-white text-black" : "bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                CC
              </button>
              <button
                type="button"
                onClick={full}
                aria-label={t("reel.full")}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 md:h-10 md:w-10 transition hover:bg-white/20"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-white" fill="none" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                </svg>
              </button>
            </div>
          </div>
          {/* on phones the picture is too small to write on */}
          <p dir="auto" className="relative mt-3 min-h-[3rem] text-center text-base leading-snug text-ink md:hidden">{showLine ? line : ""}</p>
        </motion.div>
      </div>
    </section>
  );
}
