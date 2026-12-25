/* One glass card: the project's name over its screenshot. The canvas is for the
   squares the screenshot breaks into under the mouse (src/lib/pixelTrail.js). */
export default function ProjectScreen({ project, image, lang }) {
  return (
    <span className="hero-screen">
      <span className="hero-label" dir={lang === "ar" ? "rtl" : "ltr"}>
        <strong>{project.name[lang]}</strong>
        <span>{project.kind[lang]}</span>
      </span>
      <span className="hero-shot">
        <img src={`/hero/screens/${image}.webp`} alt="" decoding="async" draggable="false" />
        <canvas aria-hidden />
      </span>
    </span>
  );
}
