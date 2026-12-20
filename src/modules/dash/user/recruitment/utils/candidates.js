import { formatPostedAgo } from "@/features/dash/user/recruitment/recruitmentMappers";

import { formatDate, toDate } from "@/shared/utils/dates/date";

const DAY_MS = 86_400_000;

const capitalize = (text) =>
  text ? text.charAt(0).toUpperCase() + text.slice(1) : "";

/** Applied today · Applied 3 days ago · a short date. English when `t` is omitted. */
export const formatAppliedAgo = (dateValue, { t, locale } = {}) => {
  const applied = toDate(dateValue);
  if (!applied) return "";
  const days = Math.floor((Date.now() - applied.getTime()) / DAY_MS);
  if (days <= 0) return t ? t("dash.recruitment.appliedToday") : "Applied today";
  if (days === 1) return t ? t("dash.recruitment.appliedDay") : "Applied 1 day ago";
  if (days < 7) {
    return t ? t("dash.recruitment.appliedDays", { count: days }) : `Applied ${days} days ago`;
  }
  const weeks = Math.floor(days / 7);
  if (weeks === 1) return t ? t("dash.recruitment.appliedWeek") : "Applied 1 week ago";
  if (weeks < 5) {
    return t ? t("dash.recruitment.appliedWeeks", { count: weeks }) : `Applied ${weeks} weeks ago`;
  }
  return formatDate(applied, { format: "short", locale });
};

/** Short applied label for the candidate row: Today · 1 day ago · a date. */
export const formatAppliedShort = (dateValue, { t, locale } = {}) => {
  const applied = toDate(dateValue);
  if (!applied) return "";
  const days = Math.floor((Date.now() - applied.getTime()) / DAY_MS);
  if (days <= 0) return t ? t("dash.recruitment.shortToday") : "Today";
  if (days === 1) return t ? t("dash.recruitment.shortDay") : "1 day ago";
  if (days < 7) return t ? t("dash.recruitment.shortDays", { count: days }) : `${days} days ago`;
  const weeks = Math.floor(days / 7);
  if (weeks === 1) return t ? t("dash.recruitment.shortWeek") : "1 week ago";
  if (weeks < 5) return t ? t("dash.recruitment.shortWeeks", { count: weeks }) : `${weeks} weeks ago`;
  return formatDate(applied, { format: "short", locale });
};

/** `profilePath(applicantId)` builds the "View full profile" link. */
export const toCandidateModel = (
  app,
  profilePath = (id) => `/contacts/${id}`,
) => {
  const applicant = app.applicant || {};
  const appliedAt = app.appliedAt || app.createdAt;
  const appliedLabel = formatAppliedAgo(appliedAt);
  const ago = formatPostedAgo(appliedAt).replace(/^Posted /, "");
  return {
    ...app,
    applicant,
    name:
      applicant.name ||
      [applicant.firstName, applicant.lastName].filter(Boolean).join(" ") ||
      applicant.email ||
      "Applicant",
    status: app.status || "APPLIED",
    appliedLabel,
    appliedAgo: capitalize(ago),
    profileHref: applicant.id ? profilePath(applicant.id) : null,
  };
};

const STATUS_PILL_COLORS = {
  APPLIED: "bg-secondary text-primary",
  REVIEWED: "bg-[#FFFAEB] text-[#B54708]",
  ACCEPTED: "bg-[#ECFDF3] text-[#067647]",
  REJECTED: "bg-[#FEF3F2] text-[#D92D20]",
  CANCELLED: "bg-[#F2F4F7] text-[#475467]",
};

/** Pill classes for a job application status. */
export const applicationStatusClass = (status) =>
  `inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
    STATUS_PILL_COLORS[status] || STATUS_PILL_COLORS.APPLIED
  }`;

const appliedTime = (app) =>
  new Date(app.appliedAt || app.createdAt).getTime() || 0;

/** First applicant at the top. */
export const sortByFirstApplied = (rows) =>
  [...rows].sort((a, b) => appliedTime(a) - appliedTime(b));
