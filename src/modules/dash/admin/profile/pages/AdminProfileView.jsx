import { AdminAccountFormSkeleton } from "@/components/loader";
import PanelPage from "@/components/layout/PanelPage";
import AdminAccountForm from "../components/form/AdminAccountForm";
import { useAdminProfile } from "../hooks/useAdminProfile";
import { useProfileTab } from "../hooks/useProfileTab";

const AdminProfileView = () => {
  const profile = useAdminProfile();
  const { tab, setTab } = useProfileTab();

  if (profile.loading) {
    return (
      <PanelPage width="small">
        <AdminAccountFormSkeleton />
      </PanelPage>
    );
  }

  return (
    <AdminAccountForm
      profileValues={profile.form}
      passwordValues={profile.passwords}
      onProfileChange={profile.changeProfileField}
      onPasswordChange={profile.changePasswordField}
      onUpdateProfile={profile.updateProfile}
      onChangePassword={profile.changePassword}
      onResetProfile={profile.resetProfile}
      onAvatarChange={profile.changeAvatar}
      avatarUploading={profile.uploadingAvatar}
      profileDirty={profile.dirty}
      savingProfile={profile.savingProfile}
      savingPassword={profile.savingPassword}
      passwordChecks={profile.passwordChecks}
      passwordMismatch={profile.passwordMismatch}
      tab={tab}
      onTabChange={setTab}
    />
  );
};

export default AdminProfileView;
