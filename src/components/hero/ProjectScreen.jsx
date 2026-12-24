/* What is on one screen: the image, the glass over it, and the caption that
   shows on hover, on keyboard focus and always on touch screens. */
export default function ProjectScreen({ screen, lang }) {
  return (
    <span className="hero-screen">
      <img
        src={`/hero/screens/${screen.image}`}
        alt=""
        width="880"
        height={Math.round(880 / screen.ratio)}
        loading={screen.key ? "eager" : "lazy"}
        decoding="async"
        draggable="false"
      />
      <span className="hero-glass" />
      <span className="hero-caption" dir={lang === "ar" ? "rtl" : "ltr"}>
        <strong>{screen.name[lang]}</strong>
        <span>{screen.kind[lang]}</span>
      </span>
    </span>
  );
}
