import { Fade, Title, Divider } from "../components/Reveal";
import { usePrefs } from "../lib/prefs";

export default function Statement() {
  const { t } = usePrefs();
  return (
    <section data-field="cradle" data-field-y="0.2" data-field-scale="1.05" className="relative">
      <div className="shell flex min-h-[100svh] flex-col items-center pt-28 text-center md:pt-36">
        <Title top={t("stmt.top")} bottom={t("stmt.bottom")} align="center" />
        <Fade delay={0.2} className="mt-8 max-w-[44rem]">
          <p className="font-display text-[clamp(1.1rem,1.7vw,1.45rem)] leading-[1.75] text-ink/90">
            {t("stmt.body")}
          </p>
        </Fade>
        <Divider className="mt-10" />
      </div>
    </section>
  );
}
