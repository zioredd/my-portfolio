/* eslint-disable react-refresh/only-export-components -- the hooks belong with their provider */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const LangContext = createContext({ lang: "en", setLang: () => {} });

const initial = () => {
  try {
    return localStorage.getItem("lang") === "am" ? "am" : "en";
  } catch {
    return "en";
  }
};

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(initial);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next) => {
    setLangState(next);
    try {
      localStorage.setItem("lang", next);
    } catch {
      // Private browsing: the choice just won't persist.
    }
  }, []);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

// Pick the current language out of a `{ en, am }` object. Copy lives next to
// the component that shows it, so a missing translation is easy to spot.
export const useCopy = (copy) => {
  const { lang } = useLang();
  return copy[lang] ?? copy.en;
};

export const useT = () => {
  const { lang } = useLang();
  return useCallback((v) => (v && typeof v === "object" ? v[lang] ?? v.en : v), [lang]);
};
