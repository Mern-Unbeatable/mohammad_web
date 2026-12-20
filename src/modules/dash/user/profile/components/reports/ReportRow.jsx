import { knownLabel, useLocale, useT } from "@/i18n";
import { formatDate } from "@/shared/utils/dates/date";

/** One submitted report: reason · target type, snippet, date and status. */
const ReportRow = ({ report }) => {
  const t = useT();
  const { dateLocale } = useLocale();
  const reportedDate = report.raw?.createdAt
    ? formatDate(report.raw.createdAt, { locale: dateLocale, fallback: report.reportedDate })
    : report.reportedDate;

  return (
  <li className="px-5 py-3.5 sm:px-6">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-deep-blue">
          {knownLabel(t, "dash.profile.reportReasons", report.reason)}
          <span className="font-normal text-[#64748B]">
            {" "}
            · {knownLabel(t, "dash.profile.reportTargets", report.targetType)}
          </span>
        </p>
        {report.targetSnippet ? (
          <p className="mt-1 line-clamp-2 text-[12px] text-[#64748B]">{report.targetSnippet}</p>
        ) : null}
        <p className="mt-1 text-[11px] text-[#98A2B3]">{reportedDate}</p>
      </div>
      <span className="shrink-0 rounded-full bg-[#F3F4F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#475467]">
        {knownLabel(t, "dash.profile.reportStatuses", report.status)}
      </span>
    </div>
  </li>
  );
};

export default ReportRow;
