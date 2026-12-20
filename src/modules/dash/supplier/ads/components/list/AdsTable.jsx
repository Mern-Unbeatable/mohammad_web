import DataTable from "@/components/data-display/DataTable/DataTable";
import StatusBadge from "@/components/data-display/DataTable/StatusBadge";
import { knownLabel, useT } from "@/i18n";
import AdCell from "./AdCell";
import { ADS_PAGE_SIZE, STATUS_FILTER_OPTIONS } from "../../constant/constants";

const STATUS_FILTER_KEYS = {
  all: "supplier.ads.allStatus",
  active: "supplier.ads.statuses.Active",
  pending_payment: "supplier.ads.statuses.Pending payment",
  pending: "supplier.ads.statuses.Pending",
  expired: "supplier.ads.statuses.Expired",
  rejected: "supplier.ads.statuses.Rejected",
  cancelled: "supplier.ads.statuses.Cancelled",
};

/** Search, status filter, ads table with row actions, and pagination. */
const AdsTable = ({
  rows,
  loading,
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  rowActions,
  page,
  total,
  onPageChange,
}) => {
  const t = useT();
  const columns = [
    { key: "title", header: t("supplier.ads.title"), render: (_, row) => <AdCell row={row} /> },
    { key: "views", header: t("supplier.ads.views") },
    { key: "clicks", header: t("supplier.ads.clicks") },
    {
      key: "duration",
      header: t("supplier.ads.duration"),
      className: "font-semibold",
      render: (value, row) => {
        const days = row.raw?.durationDays ?? Number.parseInt(value, 10);
        return Number.isFinite(days) && days > 0 ? t("supplier.ads.days", { count: days }) : value;
      },
    },
    { key: "uploadDate", header: t("supplier.dashboard.columns.uploadDate") },
    {
      key: "status",
      header: t("supplier.ads.status"),
      render: (value) => (
        <StatusBadge status={value} label={knownLabel(t, "supplier.ads.statuses", value)} />
      ),
    },
  ];

  return (
    <DataTable
      compact
      showSearch
      searchValue={search}
      onSearchChange={onSearchChange}
      searchPlaceholder={t("supplier.ads.search")}
      showFilters
      filterLabel={t("supplier.ads.sortBy")}
      filters={[
        {
          id: "status",
          value: statusFilter,
          options: STATUS_FILTER_OPTIONS.map((option) => ({
            ...option,
            label: t(STATUS_FILTER_KEYS[option.value] || "supplier.ads.allStatus"),
          })),
          onChange: onStatusChange,
        },
      ]}
      columns={columns}
      data={rows}
      loading={loading}
      showActions
      getActions={rowActions}
      actionHeader={t("supplier.ads.action")}
      emptyMessage={t("supplier.ads.empty")}
      showPagination
      pagination={{
        page,
        pageSize: ADS_PAGE_SIZE,
        total,
        onPageChange,
        summaryLabel: t("supplier.table.showing", {
          from: total === 0 ? 0 : (page - 1) * ADS_PAGE_SIZE + 1,
          to: Math.min(page * ADS_PAGE_SIZE, total),
          total,
        }),
        previousLabel: t("supplier.table.previous"),
        nextLabel: t("supplier.table.next"),
      }}
      tableMinWidth="1000px"
    />
  );
};

export default AdsTable;
