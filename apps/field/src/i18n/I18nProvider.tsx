import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { interpolate, type MessageValues } from "./interpolate";
import { CATALOGUES, LANGUAGES, type Language, type MessageKey } from "./messages";

const STORAGE_KEY = "sahayak.language";
const DEFAULT_LANGUAGE: Language = "en";

interface I18n {
  language: Language;
  setLanguage: (language: Language) => void;
  /** Look up a message in the current language: t("sendingProgress", { current: 1, total: 3 }). */
  t: (key: MessageKey, values?: MessageValues) => string;
}

const I18nContext = createContext<I18n | null>(null);

function isLanguage(value: unknown): value is Language {
  return LANGUAGES.some((language) => language === value);
}

// localStorage can throw (private windows, blocked site data), so the app must work without it.
function readStoredLanguage(): Language {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return isLanguage(stored) ? stored : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

function storeLanguage(language: Language): void {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Not saving the choice is fine: the worker just picks again next time.
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readStoredLanguage);

  // Keep <html lang> in step with the UI: screen readers pick the right voice and the browser picks the
  // right font for Kannada and Devanagari.
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    storeLanguage(next);
  }, []);

  const value = useMemo<I18n>(
    () => ({
      language,
      setLanguage,
      t: (key, values) => interpolate(CATALOGUES[language][key], values),
    }),
    [language, setLanguage],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used inside <I18nProvider>");
  }
  return context;
}
