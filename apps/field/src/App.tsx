import { LanguageSwitch, SyncBadge, type LanguageOption } from "@sahayak/ui";

import { useReports } from "./db/reports";
import { useStorageStatus } from "./db/useStorageStatus";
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
  const storage = useStorageStatus();
  const reports = useReports();
  const waiting = reports?.filter((report) => report.status === "queued").length ?? 0;

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col gap-6 p-4">
      <header className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-field-title">{t("appTitle")}</h1>
          {/* Shown only when something is waiting; "Saved on phone" is true because it is already in IndexedDB. */}
          {waiting > 0 ? <SyncBadge state="queued" label={t("savedOnPhoneCount", { count: waiting })} /> : null}
        </div>
        <LanguageSwitch
          options={LANGUAGE_OPTIONS}
          value={language}
          onChange={setLanguage}
          aria-label={t("languageLabel")}
        />
      </header>
      <RecordScreen reports={reports} storage={storage} />
    </main>
  );
}
