import { CheckCircle2, Clock3, Megaphone, TimerOff } from "lucide-react";
import CreateAdModal from "@/components/modals/supplier/CreateAdModal";
import StatCard from "@/components/data-display/StatCard/StatCard";
import PanelPage from "@/components/layout/PanelPage";
import PanelPageHeader from "@/components/layout/PanelPageHeader";
import { panelPrimaryBtn } from "@/components/layout/panelPageTheme";
import { useT } from "@/i18n";
import AdsTable from "../components/list/AdsTable";
import ErrorBanner from "../components/common/ErrorBanner";
import { useSupplierAds } from "../hooks/useSupplierAds";

const SupplierAdsView = () => {
  const t = useT();
  const ads = useSupplierAds();
  const { summary } = ads;

  const stats = [
    {
      id: "total",
      icon: Megaphone,
      tone: "blue",
      label: t("supplier.ads.total"),
      value: summary.total ?? 0,
    },
    {
      id: "active",
      icon: CheckCircle2,
      tone: "green",
      label: t("supplier.ads.active"),
      value: summary.active ?? 0,
    },
    {
      id: "pending",
      icon: Clock3,
      tone: "orange",
      label: t("supplier.ads.pending"),
      value: summary.pending ?? 0,
    },
    {
      id: "expired",
      icon: TimerOff,
      tone: "pink",
      label: t("supplier.ads.expired"),
      value: summary.expired ?? 0,
    },
  ];

  return (
    <PanelPage>
      <PanelPageHeader
        title={t("supplier.ads.title")}
        subtitle={t("supplier.ads.subtitle")}
        action={
          <button type="button" onClick={() => ads.openCreate(null)} className={panelPrimaryBtn}>
            {t("supplier.ads.create")}
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.id} {...stat} />
        ))}
      </div>

      {ads.error ? <ErrorBanner>{ads.error}</ErrorBanner> : null}

      <AdsTable
        rows={ads.rows}
        loading={ads.loading}
        search={ads.search}
        onSearchChange={ads.changeSearch}
        statusFilter={ads.statusFilter}
        onStatusChange={ads.changeStatus}
        rowActions={ads.rowActions}
        page={ads.page}
        total={ads.total}
        onPageChange={ads.changePage}
      />

      <CreateAdModal
        key={ads.createOpen ? ads.resubmitAdId || "new" : "closed"}
        open={ads.createOpen}
        editAdId={ads.resubmitAdId}
        initialAd={ads.resubmitAd}
        onClose={ads.closeCreate}
        onCreated={ads.handleCreated}
      />
    </PanelPage>
  );
};

export default SupplierAdsView;
