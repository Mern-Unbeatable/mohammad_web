import SegmentedTabs from "@/components/common/SegmentedTabs/SegmentedTabs";
import { CardSkeleton } from "@/components/loader";
import { MY_APPLICATION_FILTERS } from "@/features/recruitment/jobStatus";
import JobsSectionHeader from "../jobs/JobsSectionHeader";
import { jobCount } from "../../utils/jobsSection";
import ApplicationRow from "./ApplicationRow";
import { knownLabel, useT } from "@/i18n";

/** "My Applications" section: header with Applied / Cancelled tabs and the rows. */
const MyApplicationsSection = ({
  items,
  total,
  loading,
  filter,
  onFilterChange,
  withdrawing,
  onWithdraw,
  jobHref,
}) => {
  const t = useT();
  const tabs = MY_APPLICATION_FILTERS.map((tab) => ({
    ...tab,
    label: knownLabel(t, "dash.recruitment.applicationTabs", tab.id),
  }));

  return (
  <section className="mt-10">
    <div className="mb-4">
      <JobsSectionHeader
        title={t("dash.recruitment.applicationsTitle")}
        description={t("dash.recruitment.applicationsHint")}
        count={jobCount(loading, total)}
        itemName="application"
      >
        <SegmentedTabs
          tabs={tabs}
          activeTab={filter}
          onTabChange={onFilterChange}
          standalone
          ariaLabel={t("dash.recruitment.filterApplications")}
          className="shrink-0 self-end border border-[#E4E7EC] sm:self-auto"
        />
      </JobsSectionHeader>
    </div>

    {loading ? (
      <CardSkeleton variant="application" count={3} className="space-y-3" />
    ) : items.length ? (
      <div className="space-y-3">
        {items.map((app) => (
          <ApplicationRow
            key={app.id}
            app={app}
            withdrawing={withdrawing}
            onWithdraw={onWithdraw}
            jobHref={jobHref}
          />
        ))}
      </div>
    ) : (
      <div className="rounded-xl border border-dashed border-[#D0D5DD] bg-white px-6 py-10 text-center">
        <p className="text-[14px] text-[#64748B]">
          {filter === "cancelled"
            ? t("dash.recruitment.noCancelled")
            : t("dash.recruitment.noApplied")}
        </p>
      </div>
    )}
  </section>
  );
}
export default MyApplicationsSection;
