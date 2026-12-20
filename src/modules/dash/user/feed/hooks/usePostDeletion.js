import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { removePost } from "@/features/dash/user/feed";
import { uiText } from "@/i18n";

/** Ask-then-delete flow for a post; `pendingDelete` drives the confirm modal. */
export function usePostDeletion() {
  const dispatch = useDispatch();
  const deleting = useSelector((state) => state.userFeed.deleting);
  const [pendingDelete, setPendingDelete] = useState(null);

  const cancelDelete = () => {
    if (!deleting) setPendingDelete(null);
  };

  const confirmDelete = async () => {
    if (!pendingDelete?.id || deleting) return;
    const result = await dispatch(removePost(pendingDelete.id));
    if (removePost.fulfilled.match(result)) {
      toast.success(uiText("dash.feed.deleted"));
      setPendingDelete(null);
      return;
    }
    toast.error(result.payload || uiText("dash.feed.deleteFailed"));
  };

  return {
    pendingDelete,
    deleting,
    requestDelete: deleting ? undefined : setPendingDelete,
    cancelDelete,
    confirmDelete,
  };
}
