import { Button, LanguageSwitch, SyncBadge, type LanguageOption } from "@sahayak/ui";

import { useI18n } from "./i18n/I18nProvider";
import { LANGUAGE_NAMES, LANGUAGES, type Language } from "./i18n/messages";

const LANGUAGE_OPTIONS: readonly LanguageOption<Language>[] = LANGUAGES.map((language) => ({
  value: language,
  label: LANGUAGE_NAMES[language],
  lang: language,
}));

// Step 2.1 gallery: every Button variant and SyncBadge state, in the selected language, to eyeball
// against design-system/. Replaced by the real record screen in step 2.3.
export function App() {
  const { language, setLanguage, t } = useI18n();

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col gap-8 p-4">
      <header className="flex flex-col gap-3">
        <h1 className="text-field-title">{t("appTitle")}</h1>
        <LanguageSwitch
          options={LANGUAGE_OPTIONS}
          value={language}
          onChange={setLanguage}
          aria-label={t("languageLabel")}
        />
      </header>

      <section aria-labelledby="actions" className="flex flex-col gap-3">
        <h2 id="actions" className="text-field-body font-semibold">
          {t("actionsHeading")}
        </h2>
        <div className="flex flex-wrap gap-3">
          {/* The only saffron primary on this page: one per view. */}
          <Button size="lg" variant="primary">
            {t("sendReport")}
          </Button>
          <Button size="lg">{t("addPhoto")}</Button>
          <Button size="lg" variant="ghost">
            {t("cancel")}
          </Button>
          <Button size="lg" variant="danger">
            {t("removePhoto")}
          </Button>
          <Button size="lg" disabled>
            {t("notAvailable")}
          </Button>
        </div>
      </section>

      <section aria-labelledby="status" className="flex flex-col items-start gap-3">
        <h2 id="status" className="text-field-body font-semibold">
          {t("statusHeading")}
        </h2>
        <SyncBadge state="queued" label={t("savedOnPhone")} />
        <SyncBadge state="sending" label={t("sendingProgress", { current: 1, total: 3 })} />
        <SyncBadge state="sent" label={t("sent")} time="18:53" />
        <SyncBadge state="failed" label={t("couldntSend")} onRetry={() => undefined} />
      </section>
    </main>
  );
}
