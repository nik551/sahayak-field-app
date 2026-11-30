import { useI18n } from "../../i18n/I18nProvider";
import { formatClock } from "../../i18n/format";
import type { StoredReport } from "../../db/types";
import { useObjectUrl } from "../../hooks/useObjectUrl";

/**
 * The newest saved report with a play button, read back from the phone's database. Because it comes from
 * storage and not from memory, seeing it after a reload proves the report really was kept.
 */
export function LatestReport({ report }: { report: StoredReport }) {
  const { t } = useI18n();
  const audioUrl = useObjectUrl(report.audio);
  const photoUrl = useObjectUrl(report.photo);
  const { location } = report;

  return (
    <section aria-labelledby="latest-report" className="flex flex-col gap-2">
      <h2 id="latest-report" className="text-field-body font-semibold">
        {t("latestReport")} <span className="sh-mono text-muted">{formatClock(report.createdAt)}</span>
      </h2>
      {audioUrl ? <audio controls src={audioUrl} className="w-full" /> : null}
      {photoUrl ? (
        <img src={photoUrl} alt={t("photoAlt")} className="h-24 w-24 rounded-md border border-line object-cover" />
      ) : null}
      <p>
        <span className="text-muted">{t("locationLabel")}: </span>
        {report.locationStatus === "pending" ? (
          t("locating")
        ) : location ? (
          <span className="sh-mono">
            {location.lat.toFixed(5)}, {location.lon.toFixed(5)} (±{Math.round(location.accuracyM)} m)
          </span>
        ) : (
          t("locationUnavailable")
        )}
      </p>
    </section>
  );
}
