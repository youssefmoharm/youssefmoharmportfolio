import { usePrefs } from "../lib/prefs";
import { Link } from "../lib/router";

export default function NotFound() {
  const { t } = usePrefs();
  return (
    <section data-field="ring" className="grid min-h-[100svh] place-items-center px-6 text-center">
      <div>
        <h1 className="font-display text-[6rem] font-extrabold leading-none grad-text">404</h1>
        <p className="mt-4 font-display text-xl text-ink/80">{t("case.missing")}</p>
        <Link to="/" className="btn-grad mt-10">
          {t("case.home")}
        </Link>
      </div>
    </section>
  );
}
