import DataTable from "@/components/data-display/DataTable/DataTable";
import StatusBadge from "@/components/data-display/DataTable/StatusBadge";
import Card from "@/components/ui/Card";
import { AdCell, ADS_PATH } from "@/modules/dash/supplier/ads";
import { knownLabel, useT } from "@/i18n";
import SectionHeader from "../common/SectionHeader";
import EmptyState from "../common/EmptyState";

/** Latest ads table with a link to the full ads page. */
const RecentAdsCard = ({ ads, loading, rowActions }) => {
  const t = useT();
  const columns = [
    { key: "title", header: t("supplier.dashboard.columns.ad"), render: (_, row) => <AdCell row={row} /> },
    {
      key: "status",
      header: t("supplier.dashboard.columns.status"),
      render: (value) => (
        <StatusBadge status={value} label={knownLabel(t, "supplier.ads.statuses", value)} />
      ),
    },
    { key: "views", header: t("supplier.dashboard.columns.views") },
    { key: "clicks", header: t("supplier.dashboard.columns.clicks") },
    {
      key: "duration",
      header: t("supplier.dashboard.columns.duration"),
      render: (value, row) => {
        const days = row.raw?.durationDays ?? Number.parseInt(value, 10);
        return Number.isFinite(days) && days > 0 ? t("supplier.ads.days", { count: days }) : value;
      },
    },
    { key: "uploadDate", header: t("supplier.dashboard.columns.uploadDate") },
  ];

  const actions = (row) =>
    rowActions(row).map((action) =>
      action.id === "details" ? { ...action, label: t("supplier.dashboard.seeDetails") } : action,
    );

  return (
    <Card className="overflow-hidden p-4 sm:p-5">
      <SectionHeader
        title={t("supplier.dashboard.recentAds")}
        subtitle={t("supplier.dashboard.recentAdsSubtitle")}
        viewAllTo={ADS_PATH}
        className="mb-4"
      />

      {loading || ads.length ? (
        <DataTable
          showCard={false}
          columns={columns}
          data={loading ? [] : ads}
          loading={loading}
          showActions
          getActions={actions}
          actionHeader={t("supplier.ads.action")}
          emptyMessage={t("supplier.ads.empty")}
          tableMinWidth="900px"
        />
      ) : (
        <EmptyState message={t("supplier.dashboard.emptyAds")} />
      )}
    </Card>
  );
};

export default RecentAdsCard;
