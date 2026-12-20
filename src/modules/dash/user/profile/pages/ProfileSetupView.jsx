import BackLink from "@/components/layout/BackLink";
import DashboardPage from "@/components/layout/DashboardPage";
import ProfileSetupForm from "../components/setup/ProfileSetupForm";
import ProfileSetupLoading from "@/components/loader/spinners/ProfileSetupLoading";
import { PROFILE_PATH } from "../constant/constants";
import { useProfileSetup } from "../hooks/useProfileSetup";
import { useT } from "@/i18n";

const ProfileSetupView = () => {
  const t = useT();
  const setup = useProfileSetup();

  return (
    <DashboardPage width="narrow" spacing="relaxed">
      <BackLink to={PROFILE_PATH} className="self-start mb-4">
        {t("dash.profile.back")}
      </BackLink>
      {setup.loading ? (
        <ProfileSetupLoading />
      ) : (
        <ProfileSetupForm
          values={setup.form}
          onChange={setup.setField}
          onSubmit={setup.submit}
          onUploadAvatar={setup.uploadAvatar}
          onUploadCover={setup.uploadCover}
          uploading={setup.uploading}
          countries={setup.countries}
          submitLabel={setup.saving ? t("dash.profile.saving") : undefined}
          submitDisabled={setup.saving || setup.uploading}
        />
      )}
    </DashboardPage>
  );
};

export default ProfileSetupView;
