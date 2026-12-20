import { useT } from '@/i18n';
import LoadingCard from './LoadingCard';

/** Spinner card while the edit-profile form loads. */
const ProfileSetupLoading = () => {
  const t = useT();
  return <LoadingCard label={t('dash.sidebar.profileLoading')} />;
};

export default ProfileSetupLoading;
