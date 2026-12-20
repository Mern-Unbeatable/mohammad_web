import { useT } from '@/i18n';
import LoadingCard from './LoadingCard';

const ListingFormLoading = () => {
  const t = useT();
  return <LoadingCard label={t('dash.conversation.loadingListing')} />;
};

export default ListingFormLoading;
