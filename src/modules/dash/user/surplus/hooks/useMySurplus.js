import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router';
import { toast } from 'react-hot-toast';
import {
  fetchListings,
  removeListing,
  updateListing,
  clearSurplusError,
} from '@/features/dash/user/surplus';
import { buildMineQuery } from '../utils/surplusQueries';
import { editSurplusPath } from '../constant/constants';
import { useListingsState } from './useListingsState';
import { useLocalSurplusFilters } from './useLocalSurplusFilters';

export const useMySurplus = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const filters = useLocalSurplusFilters();
  const { debouncedQuery, kind, pricingType, status } = filters;
  const { cards, listingsLoading, deleting } = useListingsState();
  const [pendingDelete, setPendingDelete] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    dispatch(clearSurplusError());
    dispatch(
      fetchListings(
        buildMineQuery({
          query: debouncedQuery,
          kind,
          pricingType,
          status: status || undefined,
        }),
      ),
    );
  }, [dispatch, debouncedQuery, kind, pricingType, status]);

  const editListing = (id) => {
    if (!id) return;
    navigate(editSurplusPath(id));
  };

  const requestDelete = (id) => {
    if (deleting || updatingId) return;
    const listing = cards.find((item) => item.id === id);
    if (!listing) return;
    setPendingDelete(listing);
  };

  const cancelDelete = () => {
    if (deleting) return;
    setPendingDelete(null);
  };

  const confirmDelete = async () => {
    if (!pendingDelete?.id || deleting) return;

    const result = await dispatch(removeListing(pendingDelete.id));
    if (removeListing.fulfilled.match(result)) {
      toast.success('Listing removed');
      setPendingDelete(null);
      return;
    }
    toast.error(result.payload || 'Failed to remove listing');
  };

  const markFulfilled = async (id) => {
    if (!id || updatingId || deleting) return;
    setUpdatingId(id);
    const result = await dispatch(updateListing({ listingId: id, payload: { status: 'FULFILLED' } }));
    setUpdatingId(null);
    if (updateListing.fulfilled.match(result)) {
      toast.success('Marked as fulfilled');
      dispatch(
        fetchListings(
          buildMineQuery({
            query: debouncedQuery,
            kind,
            pricingType,
            status: status || undefined,
          }),
        ),
      );
      return;
    }
    const message =
      typeof result.payload === 'string'
        ? result.payload
        : result.payload?.message || 'Failed to update listing';
    toast.error(message);
  };

  const retry = () => {
    dispatch(
      fetchListings(
        buildMineQuery({
          query: debouncedQuery,
          kind,
          pricingType,
          status: status || undefined,
        }),
      ),
    );
  };

  return {
    ...filters,
    cards,
    loading: listingsLoading,
    deleting,
    updatingId,
    editListing,
    markFulfilled,
    pendingDelete,
    requestDelete,
    cancelDelete,
    confirmDelete,
    retry,
  };
};
