import { Title } from "../components/Reveal";
import { NOTES } from "../data/notes";
import { NoteCard } from "../sections/Notes";
import { usePrefs } from "../lib/prefs";

export default function NotesIndex() {
  const { t } = usePrefs();
  return (
    <section data-field="helix" data-field-x="0.3" data-field-scale="0.7" className="relative min-h-[100svh] pb-24 pt-40">
      <div className="shell">
        <Title as="h1" top={t("notes.top")} bottom={t("notes.bottom")} />
        <p className="mt-6 font-display text-[17px] text-ink/75">{t("notes.sub")}</p>
        <ul className="mt-14 grid gap-6 md:grid-cols-2">
          {NOTES.map((n, i) => (
            <NoteCard key={n.slug} n={n} i={i} as="h2" />
          ))}
        </ul>
      </div>
    </section>
  );
}
