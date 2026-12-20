import { Settings } from "lucide-react";
import DashboardPage from "@/components/layout/DashboardPage";
import SegmentedTabs from "@/components/common/SegmentedTabs/SegmentedTabs";
import { SETTINGS_TAB } from "../constant/constants";
import { useChangePassword } from "../hooks/useChangePassword";
import { useSettingsPage } from "../hooks/useSettingsPage";
import AccountSection from "../components/account/AccountSection";
import PasswordSection from "../components/security/PasswordSection";
import SubscriptionSection from "../components/subscription/SubscriptionSection";

/** `/settings`: account details, password and subscription in one place. */
const SettingsView = () => {
  const page = useSettingsPage();
  const password = useChangePassword();
  const { profileUser } = page;

  return (
    <DashboardPage width="narrow">
      <h1 className="flex items-center gap-2 text-[28px] font-bold leading-tight text-deep-blue sm:text-[32px]">
        <Settings className="h-6 w-6 shrink-0 text-primary sm:h-7 sm:w-7" aria-hidden="true" />
        Settings
      </h1>
      <p className="mt-2 text-[15px] text-[#64748B]">
        Manage your account, password and subscription.
      </p>

      <div className="mt-5">
        <SegmentedTabs
          tabs={page.tabs}
          activeTab={page.tab}
          onTabChange={page.setTab}
          ariaLabel="Settings sections"
        />
      </div>

      <div className="mt-5" role="tabpanel" aria-label={page.tab}>
        {page.loading && !profileUser ? (
          <p className="py-10 text-center text-[14px] text-[#64748B]">Loading settings…</p>
        ) : !profileUser ? (
          <p className="py-10 text-center text-[14px] text-[#64748B]">Unable to load your account.</p>
        ) : page.tab === SETTINGS_TAB.SECURITY ? (
          <PasswordSection password={password} />
        ) : page.tab === SETTINGS_TAB.SUBSCRIPTION ? (
          <SubscriptionSection user={profileUser} />
        ) : (
          <AccountSection user={profileUser} />
        )}
      </div>
    </DashboardPage>
  );
};

export default SettingsView;
