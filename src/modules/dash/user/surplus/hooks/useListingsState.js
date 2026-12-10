import { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { toSurplusCardModel } from '@/features/dash/user/surplus';

/**
 * Surplus list state mapped to card models.
 * @param {'browse' | 'mine'} scope
 */
export const useListingsState = (scope = 'browse') => {
  const slice = useSelector((state) => state.userSurplus);
  const {
    browseListings,
    browseMeta,
    browseLoading,
    browseError,
    mineListings,
    mineMeta,
    mineLoading,
    mineLoaded,
    mineError,
    deleting,
    error,
  } = slice;

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  const listings = scope === 'mine' ? mineListings : browseListings;
  const listingsMeta = scope === 'mine' ? mineMeta : browseMeta;
  const listingsLoading = scope === 'mine' ? mineLoading : browseLoading;
  const listingsError = scope === 'mine' ? mineError : browseError;

  const cards = useMemo(
    () => (listings || []).map(toSurplusCardModel).filter(Boolean),
    [listings],
  );

  return {
    cards,
    listingsMeta,
    listingsLoading,
    listingsError,
    deleting,
    mineLoaded: Boolean(mineLoaded),
  };
};
