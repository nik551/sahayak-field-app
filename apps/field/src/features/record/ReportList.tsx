import { Outbox, type OutboxItem } from "@sahayak/ui";

import type { StoredReport } from "../../db/types";
import { useI18n } from "../../i18n/I18nProvider";
import { formatClock } from "../../i18n/format";
import { formatDuration } from "./recording";

/** Everything saved on the phone, newest first, so a worker can see nothing was lost. */
export function ReportList({ reports }: { reports: readonly StoredReport[] | undefined }) {
  const { t } = useI18n();

  const items: OutboxItem[] = (reports ?? []).map((report) => ({
    id: report.id,
    status: report.status,
    title: t("reportTitle", { time: formatClock(report.createdAt) }),
    statusLabel: t("savedOnPhone"), // only queued reports exist until sending is built (step 2.6)
    meta: `${formatDuration(report.durationMs)} · ${Math.max(1, Math.round(report.audio.size / 1024))} KB`,
  }));

  return (
    <section aria-labelledby="on-this-phone" aria-busy={reports === undefined} className="flex flex-col gap-2">
      <h2 id="on-this-phone" className="text-field-body font-semibold">
        {t("onThisPhone")}
      </h2>
      {reports === undefined ? null : items.length === 0 ? (
        <p className="text-muted">{t("noReportsYet")}</p>
      ) : (
        <Outbox items={items} aria-label={t("onThisPhone")} />
      )}
    </section>
  );
}
