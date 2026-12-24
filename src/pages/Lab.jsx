import { Title } from "../components/Reveal";
import Attention from "../sections/Attention";
import Reel from "../sections/Reel";
import { usePrefs } from "../lib/prefs";

const fire = (name) => () => window.dispatchEvent(new Event(name));

/* The extras that used to sit between a visitor and the projects. */
export default function Lab() {
  const { t } = usePrefs();
  return (
    <>
      <section data-field="dust" className="shell pt-40">
        <Title as="h1" top={t("lab.top")} bottom={t("lab.bottom")} />
        <p className="mt-6 max-w-[40rem] font-display text-[17px] text-ink/75">{t("lab.sub")}</p>
        <div className="mt-8 flex flex-wrap gap-4">
          <button type="button" onClick={fire("ym:terminal")} className="btn-ghost">
            {t("lab.terminal")}
          </button>
          <button type="button" onClick={fire("ym:train")} className="btn-ghost">
            {t("lab.game")}
          </button>
        </div>
      </section>
      <Attention />
      <Reel />
    </>
  );
}
