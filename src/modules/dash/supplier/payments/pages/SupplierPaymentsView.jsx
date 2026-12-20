import { useMemo } from "react";
import { CreditCard, Megaphone, Wallet } from "lucide-react";
import DataTable from "@/components/data-display/DataTable/DataTable";
import StatCard from "@/components/data-display/StatCard/StatCard";
import PanelPage from "@/components/layout/PanelPage";
import PanelPageHeader from "@/components/layout/PanelPageHeader";
import { formatMoney } from "@/features/payments";
import { useLocale, useT } from "@/i18n";
import { getPaymentColumns } from "../components/paymentColumns";
import { useSupplierPayments } from "../hooks/useSupplierPayments";
import { KIND_FILTER_OPTIONS, STATUS_FILTER_OPTIONS } from "../constant/constants";

/** Supplier billing: advertising-fee payments with Stripe invoices. */
const SupplierPaymentsView = () => {
  const t = useT();
  const { dateLocale } = useLocale();
  const payments = useSupplierPayments();
  const { openingKey, open } = payments.invoice;

  const columns = useMemo(
    () => getPaymentColumns({ openingKey, onOpen: open, t, dateLocale }),
    [openingKey, open, t, dateLocale],
  );

  const summary = payments.summary;
  const stats = [
    {
      id: "collected",
      icon: Wallet,
      tone: "green",
      label: t("supplier.payments.collected", { count: summary?.paidCount ?? 0 }),
      value: formatMoney(summary?.paidTotal ?? 0, summary?.currency),
    },
    {
      id: "ads",
      icon: Megaphone,
      tone: "pink",
      label: t("supplier.payments.ads"),
      value: formatMoney(summary?.advertisementTotal ?? 0, summary?.currency),
    },
    {
      id: "membership",
      icon: CreditCard,
      tone: "blue",
      label: t("supplier.payments.memberships"),
      value: formatMoney(summary?.subscriptionTotal ?? 0, summary?.currency),
    },
  ];

  return (
    <PanelPage>
      <PanelPageHeader
        title={t("supplier.payments.title")}
        subtitle={t("supplier.payments.subtitle")}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <StatCard key={stat.id} {...stat} />
        ))}
      </div>

      {payments.error ? (
        <p className="rounded-lg border border-[#FEE4E2] bg-[#FFFBFA] px-4 py-3 text-[13px] text-[#B42318]">
          {payments.error}
        </p>
      ) : null}

      <DataTable
        compact
        showSearch
        searchValue={payments.search}
        onSearchChange={payments.changeSearch}
        searchPlaceholder={t("supplier.payments.search")}
        showFilters
        filterLabel=""
        filters={[
          {
            id: "kind",
            value: payments.kind,
            options: KIND_FILTER_OPTIONS.map((option) => ({
              ...option,
              label: t(`supplier.payments.kinds.${option.value}`),
            })),
            onChange: payments.changeKind,
          },
          {
            id: "status",
            value: payments.status,
            options: STATUS_FILTER_OPTIONS.map((option) => ({
              ...option,
              label: t(`supplier.payments.statuses.${option.value}`),
            })),
            onChange: payments.changeStatus,
          },
        ]}
        columns={columns}
        data={payments.rows}
        loading={payments.loading}
        emptyMessage={t("supplier.payments.empty")}
        showPagination
        pagination={{
          ...payments.pagination,
          summaryLabel: t("supplier.table.showing", {
            from:
              payments.pagination.total === 0
                ? 0
                : (payments.pagination.page - 1) * payments.pagination.pageSize + 1,
            to: Math.min(
              payments.pagination.page * payments.pagination.pageSize,
              payments.pagination.total,
            ),
            total: payments.pagination.total,
          }),
          previousLabel: t("supplier.table.previous"),
          nextLabel: t("supplier.table.next"),
        }}
        tableMinWidth="1040px"
      />
    </PanelPage>
  );
};

export default SupplierPaymentsView;
