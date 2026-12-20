import { memo, useCallback, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import Card from "@/components/ui/Card";
import { fetchPostDetails } from "@/features/dash/user/feed";
import { toProfilePageUser } from "@/features/dash/user/profile";
import { COMMENT_PREVIEW_LIMIT } from "../../constants";
import { feedPostDomId } from "../../hooks/useSharedFeedPost";
import { usePostCommentActions } from "../../hooks/usePostCommentActions";
import { usePostEngagement } from "../../hooks/usePostEngagement";
import { useRepost } from "../../hooks/useRepost";
import { visibleReactors } from "../../utils/reactions";
import { useT } from "@/i18n";
import FullCommentsModal from "@/components/modals/feed/FullCommentsModal";
import PostComments from "../comments/PostComments";
import SharePostModal from "@/components/modals/feed/SharePostModal";
import FeedPostBody from "./FeedPostBody";
import FeedPostHeader from "./FeedPostHeader";
import { PostActions, PostStats } from "./PostActionsBar";
import ReactionsModal from "./ReactionsModal";

const FeedPost = ({
  post,
  highlighted = false,
  onReport,
  onEdit,
  onDelete,
  authorPresence = "unknown",
}) => {
  const t = useT();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.userProfile);
  const likingCommentId = useSelector((state) => state.userFeed.likingCommentId);
  const viewer = useMemo(() => toProfilePageUser(user), [user]);
  const isOwner = Boolean(viewer?.id && post.author?.id && viewer.id === post.author.id);

  const engagement = usePostEngagement(post);
  const commentActions = usePostCommentActions(post.id, engagement);
  const repost = useRepost(post, viewer?.id);

  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const commentsLoadRef = useRef(false);
  const [fullCommentsOpen, setFullCommentsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [reactionsOpen, setReactionsOpen] = useState(false);
  const closeFullComments = useCallback(() => setFullCommentsOpen(false), []);
  const closeReactions = useCallback(() => setReactionsOpen(false), []);
  const openReactions = useCallback(() => setReactionsOpen(true), []);

  // List payload omits comment bodies for speed; load them when the thread opens.
  const ensureCommentsLoaded = useCallback(() => {
    const loaded = Array.isArray(post.comments) ? post.comments.length : 0;
    const total = post.stats?.comments ?? 0;
    if (loaded > 0 || total === 0 || commentsLoadRef.current) return;

    commentsLoadRef.current = true;
    setCommentsLoading(true);
    dispatch(fetchPostDetails(post.id)).then((result) => {
      commentsLoadRef.current = false;
      setCommentsLoading(false);
      if (fetchPostDetails.rejected.match(result)) {
        toast.error(result.payload || t("dash.feed.commentsError"));
      }
    });
  }, [dispatch, post.comments, post.id, post.stats?.comments, t]);

  const { stats, reactionId, reactionCounts } = engagement;
  const reactors = useMemo(
    () => visibleReactors(post.recentReactors, viewer, Boolean(reactionId)),
    [post.recentReactors, viewer, reactionId],
  );
  const statsBar = (
    <PostStats
      stats={stats}
      reactionId={reactionId}
      reactionCounts={reactionCounts}
      reactors={reactors}
      onReactionsClick={openReactions}
    />
  );
  const commentProps = {
    comments: engagement.comments,
    currentUser: viewer,
    onAddComment: commentActions.add,
    onLikeComment: commentActions.like,
    onEditComment: commentActions.edit,
    onDeleteComment: commentActions.remove,
    likingCommentId,
    loading: commentsLoading,
    commentCount: stats?.comments ?? 0,
  };

  return (
    <>
      <Card
        id={feedPostDomId(post.id)}
        className={
          highlighted
            ? "scroll-mt-20 border-primary/10 ring-2 ring-primary/15"
            : "scroll-mt-20"
        }
        aria-current={highlighted ? "true" : undefined}
      >
        {highlighted ? (
          <p className="border-b border-primary/15 bg-secondary px-4 py-1.5 text-[12px] font-semibold text-primary">
            {t("dash.feed.sharedPost")}
          </p>
        ) : null}
        <FeedPostHeader
          post={post}
          authorPresence={authorPresence}
          onReport={onReport}
          onEdit={onEdit}
          onDelete={onDelete}
          isOwner={isOwner}
        />
        <FeedPostBody post={post} />
        <PostStats
          stats={stats}
          reactionId={reactionId}
          reactionCounts={reactionCounts}
          reactors={reactors}
          onCommentsClick={() => {
            ensureCommentsLoaded();
            setCommentsOpen(true);
          }}
          onReactionsClick={openReactions}
        />
        <PostActions
          reactionId={reactionId}
          onReact={engagement.react}
          commentsOpen={commentsOpen}
          onToggleComments={() =>
            setCommentsOpen((open) => {
              if (!open) ensureCommentsLoaded();
              return !open;
            })
          }
          onShare={() => setShareOpen(true)}
          shared={post.sharedByMe}
        />
        {commentsOpen && (
          <PostComments
            {...commentProps}
            previewLimit={COMMENT_PREVIEW_LIMIT}
            onShowAll={() => {
              ensureCommentsLoaded();
              setFullCommentsOpen(true);
            }}
          />
        )}
      </Card>

      <FullCommentsModal
        open={fullCommentsOpen}
        title={t("dash.feed.postBy", { name: post.author.name })}
        onClose={closeFullComments}
      >
        <FeedPostHeader post={post} authorPresence={authorPresence} showActions={false} />
        <FeedPostBody post={post} />
        {statsBar}
        <PostComments {...commentProps} emptyText={t("dash.feed.commentsEmpty")} />
      </FullCommentsModal>

      {reactionsOpen ? (
        <ReactionsModal
          postId={post.id}
          total={stats?.reactions ?? 0}
          reactionCounts={reactionCounts}
          viewerId={viewer?.id}
          onClose={closeReactions}
        />
      ) : null}

      {shareOpen ? (
        <SharePostModal
          open
          post={post}
          onClose={() => setShareOpen(false)}
          shared={post.sharedByMe}
          reposting={repost.reposting}
          repostUnavailableReason={repost.unavailableReason}
          onRepost={repost.repost}
          onUndoRepost={repost.undo}
        />
      ) : null}
    </>
  );
};

export default memo(FeedPost);
