import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router';
import { toast } from 'react-hot-toast';
import {
  fetchListings,
  removeListing,
  updateListing,
  clearSurplusError,
} from '@/features/dash/user/surplus';
import { usePageParam } from '@/shared/hooks/usePageParam';
import { buildMineQuery } from '../utils/surplusQueries';
import { editSurplusPath } from '../constant/constants';
import { useListingsState } from './useListingsState';
import { useLocalSurplusFilters } from './useLocalSurplusFilters';

export const useMySurplus = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const filters = useLocalSurplusFilters();
  const { debouncedQuery, kind, pricingType, status } = filters;
  const { cards, listingsMeta, listingsLoading, deleting } = useListingsState();
  const [page, setPage] = usePageParam();
  const [pendingDelete, setPendingDelete] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const filterKey = `${debouncedQuery}|${kind}|${pricingType}|${status}`;
  const prevFilterKey = useRef(filterKey);

  useEffect(() => {
    if (prevFilterKey.current === filterKey) return;
    prevFilterKey.current = filterKey;
    if (page !== 1) setPage(1, { replace: true });
  }, [filterKey, page, setPage]);

  const loadListings = useCallback(() => {
    dispatch(clearSurplusError());
    dispatch(
      fetchListings(
        buildMineQuery({
          page,
          query: debouncedQuery,
          kind,
          pricingType,
          status: status || undefined,
        }),
      ),
    );
  }, [dispatch, page, debouncedQuery, kind, pricingType, status]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const totalPages = Math.max(1, listingsMeta?.totalPages || 1);
  const pageOutOfRange =
    !listingsLoading &&
    Number(listingsMeta?.page) === page &&
    page > totalPages;

  useEffect(() => {
    if (pageOutOfRange) setPage(totalPages, { replace: true });
  }, [pageOutOfRange, totalPages, setPage]);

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
      toast.success('Moved to trash');
      setPendingDelete(null);
      loadListings();
      return;
    }
    toast.error(result.payload || 'Failed to remove listing');
  };

  const markFulfilled = async (id) => {
    if (!id || updatingId || deleting) return;
    setUpdatingId(id);
    const result = await dispatch(
      updateListing({ listingId: id, payload: { status: 'FULFILLED' } }),
    );
    setUpdatingId(null);
    if (updateListing.fulfilled.match(result)) {
      toast.success('Marked as fulfilled');
      loadListings();
      return;
    }
    const message =
      typeof result.payload === 'string'
        ? result.payload
        : result.payload?.message || 'Failed to update listing';
    toast.error(message);
  };

  const changePage = (next) => {
    if (next === page) return;
    setPage(next);
  };

  return {
    ...filters,
    cards,
    // Skeleton only on first load; keep table rows visible while refetching.
    loading: (listingsLoading && cards.length === 0) || pageOutOfRange,
    refreshing: listingsLoading && cards.length > 0,
    deleting,
    updatingId,
    page,
    totalPages,
    changePage,
    editListing,
    markFulfilled,
    pendingDelete,
    requestDelete,
    cancelDelete,
    confirmDelete,
    retry: loadListings,
  };
};
