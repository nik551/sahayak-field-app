import { LanguageSwitch, type LanguageOption } from "@sahayak/ui";

import { RecordScreen } from "./features/record/RecordScreen";
import { useI18n } from "./i18n/I18nProvider";
import { LANGUAGE_NAMES, LANGUAGES, type Language } from "./i18n/messages";

const LANGUAGE_OPTIONS: readonly LanguageOption<Language>[] = LANGUAGES.map((language) => ({
  value: language,
  label: LANGUAGE_NAMES[language],
  lang: language,
}));

export function App() {
  const { language, setLanguage, t } = useI18n();

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col gap-6 p-4">
      <header className="flex flex-col gap-3">
        <h1 className="text-field-title">{t("appTitle")}</h1>
        <LanguageSwitch
          options={LANGUAGE_OPTIONS}
          value={language}
          onChange={setLanguage}
          aria-label={t("languageLabel")}
        />
      </header>
      <RecordScreen />
    </main>
  );
}
