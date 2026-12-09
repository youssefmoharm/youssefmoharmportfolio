import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { STRINGS } from "../i18n/strings";

const Ctx = createContext(null);

const read = (k, fallback) => {
  try {
    return localStorage.getItem(k) || fallback;
  } catch {
    return fallback;
  }
};

export function PrefsProvider({ children }) {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "dark");
  const [lang, setLang] = useState(() => (read("lang", "en") === "ar" ? "ar" : "en"));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      /* private mode */
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#f3f5fb" : "#030817");
  }, [theme]);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === "ar" ? "rtl" : "ltr";
    try {
      localStorage.setItem("lang", lang);
    } catch {
      /* private mode */
    }
  }, [lang]);

  const t = useCallback(
    (key, vars) => {
      let s = STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, v);
      return s;
    },
    [lang]
  );

  const value = useMemo(
    () => ({
      theme,
      lang,
      dir: lang === "ar" ? "rtl" : "ltr",
      t,
      toggleTheme: () => setTheme((x) => (x === "dark" ? "light" : "dark")),
      toggleLang: () => setLang((x) => (x === "en" ? "ar" : "en")),
    }),
    [theme, lang, t]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const usePrefs = () => useContext(Ctx);

/** Pick the right language from a { en, ar } pair, or return a plain value as is. */
// eslint-disable-next-line react-refresh/only-export-components
export function pick(v, lang) {
  if (v && typeof v === "object" && !Array.isArray(v) && ("en" in v || "ar" in v)) return v[lang] ?? v.en;
  return v;
}
