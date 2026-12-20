import { useT } from "@/i18n";

/** Title row for the "Public Job Posts" / "My Job Posts" / "My Applications" sections. */
const JobsSectionHeader = ({
  title,
  description,
  count,
  itemName = "job post",
  children,
}) => {
  const t = useT();
  const countLabel =
    itemName === "application"
      ? t(count === 1 ? "dash.recruitment.applications_one" : "dash.recruitment.applications_other", { count })
      : t(count === 1 ? "dash.recruitment.jobPosts_one" : "dash.recruitment.jobPosts_other", { count });
  return (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0">
      <h2 className="flex items-baseline gap-1.5 text-sm sm:text-base font-bold text-deep-blue">
        {title}
        {typeof count === "number" ? (
          <span
            className=" font-semibold text-pink-light"
            aria-label={countLabel}
          >
            ({count})
          </span>
        ) : null}
      </h2>
      <p className="mt-1 text-xs sm:text-sm text-[#64748B]">{description}</p>
    </div>
    {children}
  </div>
  );
};

export default JobsSectionHeader;
