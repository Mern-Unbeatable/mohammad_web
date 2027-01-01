import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { toast } from "react-hot-toast";
import {
  fetchBlogsList,
  removeBlogPost,
  setListPage,
  toBlogCardModel,
} from "@/features/dash/admin/blogs";
import { BLOGS_PAGE_SIZE, NEW_BLOG_PATH } from "../constant/constants";

/** Blog list: paging, edit (via the editor with route state) and the delete flow. */
export const useAdminBlogs = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { blogs, blogsMeta, blogsQuery, blogsLoading, deleting, error, page } = useSelector(
    (state) => state.adminBlogs,
  );

  const [pendingDelete, setPendingDelete] = useState(null);
  const queryKey = JSON.stringify({ page, pageSize: BLOGS_PAGE_SIZE });

  useEffect(() => {
    dispatch(fetchBlogsList({ page, pageSize: BLOGS_PAGE_SIZE }));
  }, [dispatch, page]);

  const items = useMemo(() => (blogs || []).map(toBlogCardModel).filter(Boolean), [blogs]);

  const editBlog = (id) => {
    const article = items.find((entry) => entry.id === id);
    navigate(NEW_BLOG_PATH, { state: { article } });
  };

  const requestDelete = (id) => {
    if (deleting) return;
    const article = items.find((item) => item.id === id);
    if (article) setPendingDelete(article);
  };

  const cancelDelete = () => {
    if (!deleting) setPendingDelete(null);
  };

  const confirmDelete = async () => {
    if (!pendingDelete?.id || deleting) return;
    const result = await dispatch(removeBlogPost(pendingDelete.id));
    if (removeBlogPost.fulfilled.match(result)) {
      toast.success("Blog deleted");
      setPendingDelete(null);
      return;
    }
    toast.error(result.payload || "Failed to delete blog");
  };

  return {
    items,
    loading: blogsLoading && blogsQuery !== queryKey,
    error,
    page: page || blogsMeta?.page || 1,
    totalPages: blogsMeta?.totalPages || 1,
    changePage: (next) => dispatch(setListPage(next)),
    deleting,
    editBlog,
    pendingDelete,
    requestDelete,
    cancelDelete,
    confirmDelete,
  };
};
