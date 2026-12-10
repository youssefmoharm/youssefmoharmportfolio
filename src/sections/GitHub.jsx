import { useEffect, useState } from "react";
import { Fade, Title } from "../components/Reveal";
import { Arrow } from "../components/Header";
import { usePrefs } from "../lib/prefs";

const USER = "youssefmoharm";
const API = "https://api.github.com";
const DAYS = 91;

async function getJSON(url) {
  const r = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
  if (!r.ok) throw new Error(`${r.status}`);
  return r.json();
}

async function load() {
  const key = "gh-cache-v1";
  try {
    const hit = JSON.parse(sessionStorage.getItem(key) || "null");
    if (hit && Date.now() - hit.at < 30 * 60 * 1000) return hit.data;
  } catch {
    /* ignore */
  }
  const [user, repos] = await Promise.all([
    getJSON(`${API}/users/${USER}`),
    getJSON(`${API}/users/${USER}/repos?per_page=100&sort=updated`),
  ]);
  const events = [];
  for (let page = 1; page <= 3; page++) {
    const batch = await getJSON(`${API}/users/${USER}/events/public?per_page=100&page=${page}`).catch(() => []);
    events.push(...batch);
    if (batch.length < 100) break;
  }
  const own = repos.filter((r) => !r.fork);
  const data = {
    followers: user.followers,
    publicRepos: user.public_repos,
    stars: own.reduce((a, r) => a + r.stargazers_count, 0),
    recent: own
      .filter((r) => r.name.toLowerCase() !== `${USER}.github.io`)
      .slice(0, 6)
      .map((r) => ({ name: r.name, url: r.html_url, desc: r.description, lang: r.language, stars: r.stargazers_count, pushed: r.pushed_at })),
    days: events.map((e) => e.created_at.slice(0, 10)),
  };
  try {
    sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data }));
  } catch {
    /* ignore */
  }
  return data;
}

function Heatmap({ days }) {
  const { t } = usePrefs();
  const counts = {};
  days.forEach((d) => (counts[d] = (counts[d] || 0) + 1));
  const today = new Date();
  const cells = [];
  for (let i = DAYS - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const k = d.toISOString().slice(0, 10);
    cells.push({ k, n: counts[k] || 0 });
  }
  const shade = (n) => (n === 0 ? "bg-ink/[0.07]" : n < 2 ? "bg-cyan/30" : n < 4 ? "bg-cyan/55" : n < 8 ? "bg-cyan/80" : "bg-cyan");
  return (
    <div>
      <div className="grid grid-flow-col grid-rows-7 gap-[5px]" dir="ltr" role="img" aria-label={t("gh.events")}>
        {cells.map((c) => (
          <span key={c.k} title={`${c.k}: ${c.n}`} className={`h-3 w-3 rounded-[3px] ${shade(c.n)}`} />
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2 text-[11px] text-ink/45">
        {t("gh.less")}
        {[0, 1, 3, 6, 9].map((n) => (
          <span key={n} className={`h-2.5 w-2.5 rounded-[3px] ${shade(n)}`} />
        ))}
        {t("gh.more")}
      </div>
    </div>
  );
}

export default function GitHub() {
  const { t, lang } = usePrefs();
  const [state, setState] = useState({ status: "loading" });

  useEffect(() => {
    let live = true;
    load()
      .then((data) => live && setState({ status: "ok", data }))
      .catch(() => live && setState({ status: "error" }));
    return () => {
      live = false;
    };
  }, []);

  const fmt = (iso) => new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
  const d = state.data;

  return (
    <section id="github" data-field="net" data-field-x="0.25" data-field-scale="0.55" className="relative py-28 md:py-36">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Title top={t("gh.top")} bottom={t("gh.bottom")} />
            <Fade delay={0.1}>
              <p className="mt-6 font-display text-[17px] text-ink/75">{t("gh.sub")}</p>
            </Fade>
          </div>
          <a href={`https://github.com/${USER}`} target="_blank" rel="noopener noreferrer" className="btn-ghost group">
            {t("gh.profile")} <Arrow className="h-3.5 w-3.5" />
          </a>
        </div>

        {state.status === "loading" && <p className="mt-12 text-ink/50">{t("gh.loading")}</p>}
        {state.status === "error" && <p className="mt-12 text-ink/50">{t("gh.error")}</p>}
        {state.status === "ok" && (
          <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
            <Fade className="glass glow-edge rounded-3xl p-7">
              <dl className="grid grid-cols-3 gap-4">
                {[
                  [d.publicRepos, "gh.repos"],
                  [d.stars, "gh.stars"],
                  [d.followers, "gh.followers"],
                ].map(([v, k]) => (
                  <div key={k}>
                    <dd className="font-display text-[clamp(1.8rem,3vw,2.6rem)] font-bold leading-none text-ink">{v}</dd>
                    <dt className="mt-2 text-[12.5px] leading-snug text-ink/55">{t(k)}</dt>
                  </div>
                ))}
              </dl>
              <div className="mt-9 border-t border-ink/10 pt-6">
                <p className="mb-4 font-display text-[13px] text-ink/70">
                  {t("gh.activity")} · {d.days.length} {t("gh.events").toLowerCase()}
                </p>
                <Heatmap days={d.days} />
              </div>
            </Fade>
            <Fade delay={0.1}>
              <p className="eyebrow mb-4">{t("gh.recent")}</p>
              <ul className="grid gap-3 sm:grid-cols-2">
                {d.recent.map((r) => (
                  <li key={r.name}>
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass group flex h-full flex-col rounded-2xl p-5 transition hover:border-cyan/40"
                    >
                      <span dir="ltr" className="truncate text-start font-mono text-[13.5px] text-ink group-hover:text-cyan">
                        {r.name}
                      </span>
                      {r.desc && <span className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-ink/55">{r.desc}</span>}
                      <span className="mt-auto flex flex-wrap gap-x-4 pt-4 text-[12px] text-ink/45">
                        {r.lang && <span>{r.lang}</span>}
                        {r.stars > 0 && <span>★ {r.stars}</span>}
                        <span>{t("gh.updated", { date: fmt(r.pushed) })}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </Fade>
          </div>
        )}
      </div>
    </section>
  );
}
