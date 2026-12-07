import PanelPage from "@/components/layout/PanelPage";
import PanelPageHeader from "@/components/layout/PanelPageHeader";
import SegmentedTabs from "@/components/common/SegmentedTabs/SegmentedTabs";
import { PAGE_SUBTITLE, PAGE_TITLE, PROFILE_TAB, PROFILE_TABS } from "../../constant/constants";
import ProfileSummary from "./ProfileSummary";
import AccountInfoSection from "./AccountInfoSection";
import PasswordSection from "./PasswordSection";

/** Orange dot on the Account tab while the name has edits that are not saved yet. */
const accountTabs = (unsaved) =>
  PROFILE_TABS.map((tab) =>
    unsaved && tab.id === PROFILE_TAB.ACCOUNT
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
      : tab,
  );

/** Header, profile summary, then the Account or Security tab. */
const AdminAccountForm = ({
  profileValues,
  passwordValues,
  onProfileChange,
  onPasswordChange,
  onUpdateProfile,
  onChangePassword,
  onResetProfile,
  onAvatarChange,
  avatarUploading = false,
  profileDirty = false,
  savingProfile = false,
  savingPassword = false,
  passwordChecks = [],
  passwordMismatch = false,
  tab = PROFILE_TAB.ACCOUNT,
  onTabChange,
  title = PAGE_TITLE,
  subtitle = PAGE_SUBTITLE,
}) => (
  <PanelPage width="small">
    <PanelPageHeader title={title} subtitle={subtitle} />

    <ProfileSummary
      values={profileValues}
      onAvatarChange={onAvatarChange}
      uploading={avatarUploading}
    />

    <SegmentedTabs
      tabs={accountTabs(profileDirty)}
      activeTab={tab}
      onTabChange={onTabChange}
      ariaLabel="Profile sections"
    />

    <div role="tabpanel" aria-label={tab}>
      {tab === PROFILE_TAB.SECURITY ? (
        <PasswordSection
          values={passwordValues}
          onChange={onPasswordChange}
          onSubmit={onChangePassword}
          checks={passwordChecks}
          mismatch={passwordMismatch}
          saving={savingPassword}
        />
      ) : (
        <AccountInfoSection
          values={profileValues}
          onChange={onProfileChange}
          onSubmit={onUpdateProfile}
          onReset={onResetProfile}
          dirty={profileDirty}
          saving={savingProfile}
        />
      )}
    </div>
  </PanelPage>
);

export default AdminAccountForm;
