import { Newspaper, Store } from "lucide-react";
import { AdminSettingsSkeleton } from "@/components/loader";
import PanelPage from "@/components/layout/PanelPage";
import PanelPageHeader from "@/components/layout/PanelPageHeader";
import SegmentedTabs from "@/components/common/SegmentedTabs/SegmentedTabs";
import SettingsLoadError from "../components/common/SettingsLoadError";
import MembershipSection from "../components/membership/MembershipSection";
import SponsoredSection from "../components/sections/SponsoredSection";
import CategorySection from "../components/sections/CategorySection";
import { useAdminSettings } from "../hooks/useAdminSettings";
import { useSettingsForm } from "../hooks/useSettingsForm";
import { useMembershipPlans } from "../hooks/useMembershipPlans";
import { useSettingsTab } from "../hooks/useSettingsTab";
import { PAGE_SUBTITLE, PAGE_TITLE, SETTINGS_TAB, SETTINGS_TABS } from "../constant/constants";

const PAGE_HEADER = <PanelPageHeader title={PAGE_TITLE} subtitle={PAGE_SUBTITLE} />;

/** Orange dot on a tab whose section has edits that are not saved yet. */
const withUnsavedDot = (tab, unsaved) =>
  unsaved
    ? {
        ...tab,
        label: (
          <>
            {tab.label}
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#F79009]" aria-hidden />
            <span className="sr-only">(unsaved changes)</span>
          </>
        ),
      }
    : tab;

/** Form state is seeded from `settings` once; the parent remounts it per load via `key`. */
const SettingsEditor = ({ settings }) => {
  const form = useSettingsForm(settings);
  const plans = useMembershipPlans();
  const { tab, setTab } = useSettingsTab();

  // Form state lives here, above the tabs, so edits survive switching between them.
  const unsaved = {
    [SETTINGS_TAB.SPONSORED]: form.sponsored.dirty,
    [SETTINGS_TAB.CATEGORIES]: form.marketplace.dirty || form.general.dirty,
  };
  const tabs = SETTINGS_TABS.map((item) => withUnsavedDot(item, unsaved[item.id]));

  return (
    <PanelPage width="wide">
      {PAGE_HEADER}

      <SegmentedTabs
        tabs={tabs}
        activeTab={tab}
        onTabChange={setTab}
        ariaLabel="Settings sections"
      />

      <div role="tabpanel" aria-label={tab} className="space-y-4">
        {tab === SETTINGS_TAB.SPONSORED ? (
          <SponsoredSection sponsored={form.sponsored} />
        ) : tab === SETTINGS_TAB.CATEGORIES ? (
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
            <CategorySection
              id="marketplace"
              title="Marketplace categories"
              subtitle="How listings in the marketplace are grouped."
              icon={Store}
              iconClass="bg-secondary text-primary"
              list={form.marketplace}
            />
            <CategorySection
              id="general"
              title="General categories"
              subtitle="Topics members can pick for posts and discussions."
              icon={Newspaper}
              iconClass="bg-[#F4EBFF] text-[#7F56D9]"
              list={form.general}
            />
          </div>
        ) : (
          <MembershipSection plans={plans} />
        )}
      </div>
    </PanelPage>
  );
};

const AdminSettingsView = () => {
  const { status, error, reload, settings, formKey } = useAdminSettings();

  if (status === "ready") return <SettingsEditor key={formKey} settings={settings} />;

  return (
    <PanelPage width="wide">
      {PAGE_HEADER}
      {status === "error" ? (
        <SettingsLoadError message={error} onRetry={reload} />
      ) : (
        <AdminSettingsSkeleton />
      )}
    </PanelPage>
  );
};

export default AdminSettingsView;
