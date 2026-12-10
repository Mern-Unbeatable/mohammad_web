import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router';
import { fetchListings, clearSurplusError } from '@/features/dash/user/surplus';
import { usePageParam } from '@/shared/hooks/usePageParam';
import { SEARCH_PARAM } from '@/shared/utils/urlFilters';
import {
  EXPIRING_SOON_PARAM,
  KIND_PARAM,
  PRICING_PARAM,
  surplusFilters,
} from '../utils/surplusUrlFilters';
import { buildListingsQuery } from '../utils/surplusQueries';
import { SEARCH_DEBOUNCE_MS } from '../constant/constants';
import { useListingsState } from './useListingsState';

/** Browse page: kind, pricing, expiringSoon, search and page live in the URL. */
export const useSurplusListings = () => {
  const dispatch = useDispatch();
  const { cards, listingsMeta, listingsLoading, listingsError } =
    useListingsState('browse');

  const [searchParams, setSearchParams] = useSearchParams();
  const {
    [KIND_PARAM]: kind,
    [PRICING_PARAM]: pricingType,
    [EXPIRING_SOON_PARAM]: expiringSoon,
    [SEARCH_PARAM]: search,
  } = surplusFilters.read(searchParams);
  const [page, setPage] = usePageParam();

  const [query, setQuery] = useState(search);
  const [syncedSearch, setSyncedSearch] = useState(search);
  if (search !== syncedSearch) {
    setSyncedSearch(search);
    setQuery(search);
  }

  const updateFilters = useCallback(
    (changes, { replace = false } = {}) => {
      setSearchParams((prev) => surplusFilters.apply(prev, changes), { replace });
    },
    [setSearchParams],
  );

  useEffect(() => {
    const next = surplusFilters.normalize(searchParams);
    if (next) setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const nextSearch = query.trim() ? query : '';
      if (nextSearch === search) return;
      updateFilters({ [SEARCH_PARAM]: nextSearch }, { replace: true });
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query, search, updateFilters]);

  const loadListings = useCallback(() => {
    dispatch(clearSurplusError());
    dispatch(
      fetchListings(
        buildListingsQuery({
          page,
          query: search,
          kind,
          pricingType,
          expiringSoon: Boolean(expiringSoon),
        }),
      ),
    );
  }, [dispatch, page, search, kind, pricingType, expiringSoon]);

  useLayoutEffect(() => {
    loadListings();
  }, [loadListings]);

  const totalPages = Math.max(1, listingsMeta?.totalPages || 1);
  const pageOutOfRange =
    !listingsLoading &&
    !listingsError &&
    Number(listingsMeta?.page) === page &&
    page > totalPages;

  useEffect(() => {
    if (pageOutOfRange) setPage(totalPages, { replace: true });
  }, [pageOutOfRange, totalPages, setPage]);

  const changeKind = (next) => {
    if (next === kind) return;
    updateFilters({ [KIND_PARAM]: next });
  };

  const changePricingType = (next) => {
    if (next === pricingType) return;
    updateFilters({ [PRICING_PARAM]: next });
  };

  const toggleExpiringSoon = () => {
    updateFilters({ [EXPIRING_SOON_PARAM]: expiringSoon ? '' : '1' });
  };

  const changePage = (next) => {
    if (next === page) return;
    setPage(next);
  };

  return {
    query,
    setQuery,
    kind,
    changeKind,
    pricingType,
    changePricingType,
    expiringSoon: Boolean(expiringSoon),
    toggleExpiringSoon,
    page,
    totalPages,
    changePage,
    cards,
    loading: listingsLoading || pageOutOfRange,
    error: listingsError,
    retry: loadListings,
  };
};
