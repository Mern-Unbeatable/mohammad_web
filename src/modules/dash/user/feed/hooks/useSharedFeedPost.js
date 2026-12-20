import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { fetchPostDetails } from "@/features/dash/user/feed";
import { uiText } from "@/i18n";

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const feedPostDomId = (postId) => `feed-post-${postId}`;

/**
 * `/feed?post=<id>`: keep that post on screen after the first feed page
 * settles. Missing from the page? Fetch it — the slice prepends it.
 */
export function useSharedFeedPost(postId, { posts, loading }) {
  const dispatch = useDispatch();
  const postsRequestId = useSelector((state) => state.userFeed.postsRequestId);
  const id = UUID.test(postId || "") ? postId : null;
  const [failedId, setFailedId] = useState(null);

  const settled = Boolean(postsRequestId) && !loading;
  const found = Boolean(id) && posts.some((post) => post.id === id);

  useEffect(() => {
    if (!id || !settled || found || failedId === id) return undefined;
    let cancelled = false;
    dispatch(fetchPostDetails(id)).then((result) => {
      if (cancelled) return;
      if (fetchPostDetails.rejected.match(result) && !result.meta.condition) {
        setFailedId(id);
        toast.error(result.payload || uiText("dash.feed.unavailable"));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [dispatch, id, settled, found, failedId]);

  useEffect(() => {
    if (!found) return undefined;
    const frame = requestAnimationFrame(() => {
      document.getElementById(feedPostDomId(id))?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [found, id]);

  return found ? id : null;
}
