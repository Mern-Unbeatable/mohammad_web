import { useState } from "react";
import Skeleton from "@/components/loader/common/Skeleton";
import ConfirmModal from "@/components/modals/common/ConfirmModal";
import { useCommentManagement } from "../../hooks/useCommentManagement";
import { useReplyComposer } from "../../hooks/useReplyComposer";
import { selectPreview } from "../../utils/commentTree";
import { useT } from "@/i18n";
import CommentComposer from "./CommentComposer";
import CommentThread from "./CommentThread";

const CommentRowSkeleton = () => (
  <div className="flex gap-3" aria-hidden>
    <Skeleton className="h-9 w-9 shrink-0" rounded="full" tone="muted" />
    <div className="min-w-0 flex-1">
      <div className="rounded-lg bg-[#F3F4F6] px-3 py-2.5">
        <Skeleton className="h-3 w-24" tone="muted" />
        <Skeleton className="mt-2 h-2.5 w-16" tone="muted" />
        <Skeleton className="mt-2.5 h-3 w-3/4" tone="muted" />
      </div>
      <div className="mt-1.5 flex gap-3 px-1">
        <Skeleton className="h-2.5 w-8" tone="muted" />
        <Skeleton className="h-2.5 w-10" tone="muted" />
      </div>
    </div>
  </div>
);

const deleteDescription = (t, comment) =>
  comment?.replies?.length
    ? t("dash.feed.deleteThreadBody")
    : t("dash.feed.deleteCommentBody");

/**
 * Comment section of a post. With `previewLimit` it shows only the first
 * comments plus a "See more comments" button that calls `onShowAll`.
 */
const PostComments = ({
  comments,
  currentUser,
  onAddComment,
  onLikeComment,
  onEditComment,
  onDeleteComment,
  likingCommentId,
  previewLimit,
  onShowAll,
  emptyText,
  loading = false,
  commentCount = 0,
}) => {
  const t = useT();
  const [addedHere, setAddedHere] = useState(0);
  const reply = useReplyComposer(comments, onAddComment);
  const { manage, deletion } = useCommentManagement({
    onEditComment,
    onDeleteComment,
    onEditStart: reply.cancel,
    onDeleted: reply.closeIfInvolves,
  });

  const handleAddComment = async (text) => {
    const ok = await onAddComment(text);
    if (ok !== false) setAddedHere((count) => count + 1);
    return ok;
  };

  const visibleComments = selectPreview(comments, previewLimit, addedHere);
  const hasMore = visibleComments.length < comments.length;
  const showSkeleton = loading && comments.length === 0;
  const skeletonCount = Math.min(Math.max(commentCount, 1), previewLimit || 3);

  return (
    <div
      className="border-t border-[#E4E7EC] p-3 sm:p-4"
      aria-busy={showSkeleton || undefined}
    >
      <CommentComposer currentUser={currentUser} onSubmit={handleAddComment} />

      {showSkeleton ? (
        <div className="space-y-4" role="status" aria-label={t("dash.feed.loadingComments")}>
          {Array.from({ length: skeletonCount }, (_, index) => (
            <CommentRowSkeleton key={index} />
          ))}
        </div>
      ) : (
        <>
          {comments.length === 0 && emptyText ? (
            <p className="py-6 text-center text-[13px] text-[#64748B]">{emptyText}</p>
          ) : null}

          <div className="space-y-4">
            {visibleComments.map((comment) => (
              <CommentThread
                key={comment.id}
                comment={comment}
                currentUser={currentUser}
                likingCommentId={likingCommentId}
                onLike={onLikeComment}
                reply={reply}
                manage={manage}
              />
            ))}
          </div>

          {hasMore && onShowAll ? (
            <button
              type="button"
              onClick={onShowAll}
              aria-haspopup="dialog"
              className="mt-4 w-full rounded-lg border border-[#E4E7EC] py-2 text-[13px] font-semibold text-primary transition-colors hover:bg-[#F9FAFB]"
            >
              {t("dash.feed.seeMoreComments")}
            </button>
          ) : null}
        </>
      )}

      <ConfirmModal
        open={Boolean(deletion.comment)}
        title={t("dash.feed.deleteCommentTitle")}
        description={deleteDescription(t, deletion.comment)}
        confirmLabel={t("dash.common.delete")}
        cancelLabel={t("dash.common.cancel")}
        confirming={deletion.deleting}
        onClose={deletion.close}
        onConfirm={deletion.confirm}
      />
    </div>
  );
};

export default PostComments;
