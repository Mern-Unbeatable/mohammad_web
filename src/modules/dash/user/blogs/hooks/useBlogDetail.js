import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import {
  fetchBlogBySlug,
  fetchLatestBlogs,
  clearBlogsError,
  toBlogDetailModel,
} from '@/features/dash/user/blogs';
import { popularPosts } from '../utils/blogCards';
import { POPULAR_POSTS_LIMIT } from '../constant/constants';

export const useBlogDetail = () => {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const { selectedBlog, selectedSlug, selectedBlogLoading, latestBlogs, error } =
    useSelector((state) => state.userBlogs);
  /** Slug whose fetch was rejected; any other slug is not (yet) known to be missing. */
  const [missingSlug, setMissingSlug] = useState(null);

  // Layout effect so loading is true before the first paint (no empty flash).
  useLayoutEffect(() => {
    if (!slug) return undefined;

    setMissingSlug(null);
    dispatch(clearBlogsError());

    const request = dispatch(fetchBlogBySlug(slug));
    request.then((result) => {
      if (fetchBlogBySlug.rejected.match(result)) setMissingSlug(slug);
    });

    dispatch(fetchLatestBlogs({ pageSize: POPULAR_POSTS_LIMIT }));
    return undefined;
  }, [dispatch, slug]);

  const cached =
    selectedBlog && (selectedSlug === slug || selectedBlog.slug === slug)
      ? selectedBlog
      : null;
  const detail = useMemo(() => toBlogDetailModel(cached), [cached]);
  const posts = useMemo(() => popularPosts(latestBlogs, slug), [latestBlogs, slug]);
  const notFound = Boolean(slug) && missingSlug === slug;
  // Keep showing a cached article while the same slug revalidates; skeleton only when empty.
  const loading = Boolean(slug) && !detail && !notFound;

  useEffect(() => {
    if (error && !selectedBlogLoading && !detail && !notFound) toast.error(error);
  }, [error, selectedBlogLoading, detail, notFound]);

  return {
    notFound,
    loading,
    detail,
    popularPosts: posts,
  };
};
