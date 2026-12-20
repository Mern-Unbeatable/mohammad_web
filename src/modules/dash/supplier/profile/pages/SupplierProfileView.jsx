import { ProfileSetupForm } from "@/modules/dash/user/profile";
import { ProfileSetupFormSkeleton } from "@/components/loader";
import PanelPage from "@/components/layout/PanelPage";
import { useT } from "@/i18n";
import { useSupplierProfile } from "../hooks/useSupplierProfile";

const SupplierProfileView = () => {
  const t = useT();
  const profile = useSupplierProfile();

  return (
    <PanelPage width="narrow">
      {profile.loading ? (
        <ProfileSetupFormSkeleton />
      ) : (
        <ProfileSetupForm
          values={profile.form}
          onChange={profile.setField}
          onSubmit={profile.submit}
          onUploadAvatar={profile.uploadAvatar}
          onUploadCover={profile.uploadCover}
          uploading={profile.uploading}
          countries={profile.countries}
          title={t("supplier.profile.title")}
          subtitle={t("supplier.profile.subtitle")}
          submitLabel={profile.saving ? t("supplier.profile.saving") : t("supplier.profile.save")}
          submitDisabled={profile.saving || profile.uploading}
        />
      )}
    </PanelPage>
  );
};

export default SupplierProfileView;
