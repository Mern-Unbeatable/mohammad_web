import { useEffect } from "react";
import { Link } from "react-router";
import { Download, FileText, Mail, MapPin, Phone, X } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { useBodyScrollLock } from "@/shared/hooks/useBodyScrollLock";
import { applicationStatusClass, formatAppliedAgo } from "@/modules/dash/user/recruitment/utils/candidates";
import { knownLabel, useLocale, useT } from "@/i18n";

const InfoCell = ({ icon, label, children }) => (
  <div className="flex min-w-0 items-start gap-3 rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] p-3">
    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F3FB] text-primary">
      {icon}
    </span>
    <div className="min-w-0">
      <p className="text-[12px] text-[#98A2B3]">{label}</p>
      <div className="text-[14px] font-medium text-deep-blue [overflow-wrap:anywhere]">
        {children}
      </div>
    </div>
  </div>
);

/** Applicant profile + cover letter for a job owner. */
const ApplicantDetailsModal = ({ application, onClose }) => {
  const t = useT();
  const { dateLocale } = useLocale();
  const open = Boolean(application);

  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const { applicant = {}, name, status, appliedLabel, profileHref } = application;
  const headline = [applicant.title, applicant.company].filter(Boolean).join(" · ");
  const location = applicant.location || applicant.country;
  const hasContact = Boolean(applicant.email || applicant.phone || location);

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="flex h-[min(70dvh,640px)] w-full max-w-[700px] flex-col rounded-xl bg-white shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="applicant-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[#E4E7EC] px-4 py-3.5 sm:px-6 sm:py-4">
          <h2 className="text-[17px] font-bold text-deep-blue sm:text-[18px]">
            {t("dash.recruitment.applicantDetails")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F9FAFB]"
            aria-label={t("dash.common.close")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <Avatar src={applicant.avatar} alt={name} size="lg" />
              <div className="min-w-0 flex-1">
                <p
                  id="applicant-modal-title"
                  className="text-[17px] font-bold text-deep-blue [overflow-wrap:anywhere]"
                >
                  {name}
                </p>
                {headline ? (
                  <p className="mt-0.5 text-[13px] text-[#64748B] [overflow-wrap:anywhere]">
                    {headline}
                  </p>
                ) : null}
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className={applicationStatusClass(status)}>
                    {knownLabel(t, "dash.recruitment.statuses", status)}
                  </span>
                  <span className="text-[12px] text-[#98A2B3]">
                    {application.appliedAt || application.createdAt
                      ? formatAppliedAgo(application.appliedAt || application.createdAt, {
                          t,
                          locale: dateLocale,
                        })
                      : appliedLabel}
                  </span>
                </div>
              </div>
            </div>

            {application.cv?.url ? (
              <a
                href={application.cv.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#E4E7EC] bg-white px-3.5 py-2.5 text-[13px] font-semibold text-deep-blue transition-colors hover:border-primary hover:bg-[#F9FAFB]"
              >
                <FileText className="h-4 w-4 text-primary" />
                {application.cv.name || t("dash.recruitment.resume")}
                <Download className="h-4 w-4 text-[#64748B]" />
              </a>
            ) : null}
          </div>

          {hasContact ? (
            <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#E4E7EC] pt-5 sm:grid-cols-3">
              {applicant.email ? (
                <InfoCell icon={<Mail className="h-4 w-4" />} label={t("dash.common.email")}>
                  <a href={`mailto:${applicant.email}`} className="hover:text-primary hover:underline text-xs">
                    {applicant.email}
                  </a>
                </InfoCell>
              ) : null}
              {applicant.phone ? (
                <InfoCell icon={<Phone className="h-4 w-4" />} label={t("dash.common.phone")}>
                  <a href={`tel:${applicant.phone}`} className="hover:text-primary hover:underline text-xs">
                    {applicant.phone}
                  </a>
                </InfoCell>
              ) : null}
              {location ? (
                <InfoCell icon={<MapPin className="h-4 w-4" />} label={t("dash.common.location")}>
                  <p className="text-xs">{location}</p>
                </InfoCell>
              ) : null}
            </div>
          ) : null}

          <section className="mt-5 border-t border-[#E4E7EC] pt-5">
            <h3 className="text-[14px] font-bold text-deep-blue">{t("dash.recruitment.coverLetterTitle")}</h3>
            {application.coverLetter ? (
              <p className="mt-2 whitespace-pre-wrap rounded-lg bg-[#F9FAFB] px-3.5 py-3 text-[13px] leading-relaxed text-[#475467] [overflow-wrap:anywhere]">
                {application.coverLetter}
              </p>
            ) : (
              <p className="mt-2 text-[13px] text-[#98A2B3]">
                {t("dash.recruitment.noCoverLetter")}
              </p>
            )}
          </section>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-[#E4E7EC] px-4 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E4E7EC] px-4 py-2.5 text-[13px] font-semibold text-[#475467] transition-colors hover:bg-[#F9FAFB]"
          >
            {t("dash.common.close")}
          </button>
          {profileHref ? (
            <Link
              to={profileHref}
              className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#066BB0]"
            >
              {t("dash.recruitment.viewFullProfile")}
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default ApplicantDetailsModal;
