import { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { toSurplusCardModel } from '@/features/dash/user/surplus';

/** Surplus list state with listings mapped to card models; toasts store errors. */
export const useListingsState = () => {
  const { listings, listingsMeta, listingsLoading, listingsError, deleting, error } =
    useSelector((state) => state.userSurplus);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  const cards = useMemo(
    () => (listings || []).map(toSurplusCardModel).filter(Boolean),
    [listings],
  );

  return { cards, listingsMeta, listingsLoading, listingsError, deleting };
};
