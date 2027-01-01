import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  fetchGeneralPosts,
  removeGeneralPost,
  replaceListCategory,
  setListCategory,
  setListPage,
  toGeneralPostModel,
} from "@/features/dash/admin/general";
import { buildPostsQuery } from "../utils/generalPosts";

/** General post list: category filter, paging and the delete flow. */
export const useAdminGeneral = () => {
  const dispatch = useDispatch();
  const { posts, postsMeta, postsQuery, postsLoading, deleting, error, category, page } =
    useSelector((state) => state.adminGeneral);

  const [pendingDelete, setPendingDelete] = useState(null);
  const queryKey = JSON.stringify(buildPostsQuery({ page, category }));

  useEffect(() => {
    dispatch(fetchGeneralPosts(buildPostsQuery({ page, category })));
  }, [dispatch, page, category]);

  const items = useMemo(() => (posts || []).map(toGeneralPostModel).filter(Boolean), [posts]);

  const changeCategory = (next) => {
    dispatch(setListCategory(next));
  };

  const replaceCategory = (from, to) => {
    dispatch(replaceListCategory({ from, to }));
  };

  const requestDelete = (postId) => {
    if (deleting) return;
    const post = items.find((item) => item.id === postId);
    if (post) setPendingDelete(post);
  };

  const cancelDelete = () => {
    if (!deleting) setPendingDelete(null);
  };

  const confirmDelete = async () => {
    if (!pendingDelete?.id || deleting) return;
    const result = await dispatch(removeGeneralPost(pendingDelete.id));
    if (removeGeneralPost.fulfilled.match(result)) {
      toast.success("Post deleted");
      setPendingDelete(null);
      return;
    }
    toast.error(result.payload || "Failed to delete post");
  };

  return {
    items,
    loading: postsLoading && postsQuery !== queryKey,
    error,
    category,
    changeCategory,
    replaceCategory,
    page: page || postsMeta?.page || 1,
    totalPages: postsMeta?.totalPages || 1,
    changePage: (next) => dispatch(setListPage(next)),
    deleting,
    pendingDelete,
    requestDelete,
    cancelDelete,
    confirmDelete,
  };
};
