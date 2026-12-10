import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router';
import { toast } from 'react-hot-toast';
import {
  fetchMineListingsCache,
  removeListing,
  updateListing,
  clearSurplusError,
  invalidateMineListings,
} from '@/features/dash/user/surplus';
import { usePageParam } from '@/shared/hooks/usePageParam';
import { editSurplusPath, LISTINGS_PAGE_SIZE } from '../constant/constants';
import { filterMineListings } from '../utils/filterMineListings';
import { useListingsState } from './useListingsState';
import { useLocalSurplusFilters } from './useLocalSurplusFilters';

export const useMySurplus = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const filters = useLocalSurplusFilters();
  const { debouncedQuery, kind, pricingType, status } = filters;
  const { cards, listingsLoading, deleting, mineLoaded } = useListingsState('mine');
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

  const loadListings = useCallback(
    ({ force = false } = {}) => {
      if (!force && mineLoaded) return;
      dispatch(clearSurplusError());
      if (force) dispatch(invalidateMineListings());
      dispatch(fetchMineListingsCache());
    },
    [dispatch, mineLoaded],
  );

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const filteredCards = useMemo(
    () =>
      filterMineListings(cards, {
        query: debouncedQuery,
        kind,
        pricingType,
        status,
      }),
    [cards, debouncedQuery, kind, pricingType, status],
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCards.length / LISTINGS_PAGE_SIZE),
  );
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const pageCards = useMemo(() => {
    const start = (safePage - 1) * LISTINGS_PAGE_SIZE;
    return filteredCards.slice(start, start + LISTINGS_PAGE_SIZE);
  }, [filteredCards, safePage]);

  useEffect(() => {
    if (page !== safePage) setPage(safePage, { replace: true });
  }, [page, safePage, setPage]);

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

  const refreshMine = useCallback(() => {
    loadListings({ force: true });
  }, [loadListings]);

  return {
    ...filters,
    cards: pageCards,
    loading: listingsLoading && !mineLoaded,
    deleting,
    updatingId,
    page: safePage,
    totalPages,
    changePage,
    editListing,
    markFulfilled,
    pendingDelete,
    requestDelete,
    cancelDelete,
    confirmDelete,
    /** Soft reopen — cache already updated by remove/update/create. */
    retry: refreshMine,
  };
};
