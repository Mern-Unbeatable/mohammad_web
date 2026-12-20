import { formatDate, toDate } from "@/shared/utils/dates/date";

const DAY_MS = 86_400_000;

/** Posted today · Posted 3 days ago · Posted 2 weeks ago · Oct 20, 2026 */
export function formatPostedAgo(dateValue, { t, locale } = {}) {
  const posted = toDate(dateValue);
  if (!posted) return "";

  const days = Math.floor((Date.now() - posted.getTime()) / DAY_MS);
  if (days <= 0) return t ? t("dash.recruitment.postedToday") : "Posted today";
  if (days === 1) return t ? t("dash.recruitment.postedDay") : "Posted 1 day ago";
  if (days < 7) return t ? t("dash.recruitment.postedDays", { count: days }) : `Posted ${days} days ago`;
  const weeks = Math.floor(days / 7);
  if (weeks === 1) return t ? t("dash.recruitment.postedWeek") : "Posted 1 week ago";
  if (weeks < 5) return t ? t("dash.recruitment.postedWeeks", { count: weeks }) : `Posted ${weeks} weeks ago`;
  return formatDate(posted, { format: "short", locale });
}
