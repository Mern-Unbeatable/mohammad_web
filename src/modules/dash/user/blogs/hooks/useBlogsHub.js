import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import {
  fetchBlogs,
  fetchLatestBlogs,
  clearBlogsError,
  setHubQuery,
  setHubPage,
} from '@/features/dash/user/blogs';
import { buildBlogsQuery, buildLatestBlogsQuery } from '../utils/blogQueries';
import { toBlogCards } from '../utils/blogCards';
import { SEARCH_DEBOUNCE_MS } from '../constant/constants';

/** Blogs hub: Redux-backed list + search so data survives route changes. */
export const useBlogsHub = () => {
  const dispatch = useDispatch();
  const {
    blogs,
    blogsMeta,
    latestBlogs,
    blogsLoading,
    latestLoading,
    error,
    hubQuery,
    hubPage,
  } = useSelector((state) => state.userBlogs);

  const [debouncedQuery, setDebouncedQuery] = useState(hubQuery);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (hubQuery === debouncedQuery) return;
      setDebouncedQuery(hubQuery);
      dispatch(setHubPage(1));
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [hubQuery, debouncedQuery, dispatch]);

  useEffect(() => {
    dispatch(clearBlogsError());
    dispatch(fetchLatestBlogs(buildLatestBlogsQuery(debouncedQuery)));
    dispatch(fetchBlogs(buildBlogsQuery({ page: hubPage, query: debouncedQuery })));
  }, [dispatch, hubPage, debouncedQuery]);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  const latestItems = useMemo(() => toBlogCards(latestBlogs), [latestBlogs]);
  const archiveItems = useMemo(() => toBlogCards(blogs), [blogs]);

  return {
    query: hubQuery,
    setQuery: (value) => dispatch(setHubQuery(value)),
    latestItems,
    latestLoading: latestLoading && !latestItems.length,
    archiveItems,
    archiveLoading: blogsLoading && !archiveItems.length,
    page: hubPage,
    totalPages: Math.max(1, blogsMeta?.totalPages || 1),
    changePage: (next) => {
      if (next === hubPage) return;
      dispatch(setHubPage(next));
    },
  };
};
