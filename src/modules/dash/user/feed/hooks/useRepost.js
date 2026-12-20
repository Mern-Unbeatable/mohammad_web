import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { repostPost, undoRepost } from "@/features/dash/user/feed";
import { uiText } from "@/i18n";

/**
 * Repost / undo-repost for a post, plus why reposting is unavailable
 * (deleted original, or the viewer's own post).
 */
export function useRepost(post, viewerId) {
  const dispatch = useDispatch();
  const reposting = useSelector((state) => state.userFeed.repostingId === post.id);

  const originalAuthorId = post.isRepost ? post.sharedPost?.author?.id : post.author?.id;
  let unavailableReason = null;
  if (post.isRepost && !post.sharedPost) {
    unavailableReason = uiText("dash.feed.originalGone");
  } else if (viewerId && originalAuthorId === viewerId) {
    unavailableReason = uiText("dash.feed.ownRepost");
  }

  const repost = async (caption) => {
    const result = await dispatch(repostPost({ postId: post.id, content: caption }));
    if (repostPost.fulfilled.match(result)) {
      toast.success(uiText("dash.feed.reposted"));
      return true;
    }
    toast.error(result.payload || uiText("dash.feed.repostFailed"));
    return false;
  };

  const undo = async () => {
    const result = await dispatch(undoRepost({ postId: post.id }));
    if (undoRepost.fulfilled.match(result)) {
      toast.success(uiText("dash.feed.repostRemoved"));
      return true;
    }
    toast.error(result.payload || uiText("dash.feed.undoRepostFailed"));
    return false;
  };

  return { reposting, unavailableReason, repost, undo };
}
