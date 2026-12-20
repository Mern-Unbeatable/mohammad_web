import { MessageCircle, Share2, User } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { getReaction } from "@/modules/dash/user/data/reactions";
import { ACTION_BUTTON_CLASS } from "./actionButtonClass";
import { useT } from "@/i18n";
import ReactionButton from "./ReactionButton";

const countLabel = (t, count, one, other) =>
  t(count === 1 ? one : other, { count: count.toLocaleString() });

/** Reaction emojis and counts. Share count always sits on the right. */
export const PostStats = ({
  stats,
  reactionCounts,
  reactors,
  onCommentsClick,
  onReactionsClick,
}) => {
  const t = useT();
  const reactions = stats?.reactions ?? 0;
  const comments = stats?.comments ?? 0;
  const shares = stats?.shares ?? 0;
  if (!reactions && !comments) {
    return (
      <div className="flex items-center justify-end px-3 pb-2.5 text-[12px] text-[#64748B] sm:px-4">
        <span>{countLabel(t, shares, "dash.feed.shares_one", "dash.feed.shares_other")}</span>
      </div>
    );
  }

  const topReactions = reactionCounts
    ? Object.entries(reactionCounts)
        .filter(([, count]) => count > 0)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([id]) => getReaction(id))
        .filter(Boolean)
    : [];

  const ReactionsSummary = onReactionsClick ? "button" : "span";

  return (
    <div className="flex items-center justify-between gap-3 px-3 pb-2.5 text-[12px] text-[#64748B] sm:px-4">
      {reactions > 0 ? (
        <ReactionsSummary
          {...(onReactionsClick
            ? {
                type: "button",
                onClick: onReactionsClick,
                "aria-haspopup": "dialog",
                className:
                  "group inline-flex h-5 min-w-0 items-center gap-1.5 rounded-sm hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
              }
            : { className: "inline-flex h-5 min-w-0 items-center gap-1.5" })}
        >
          {topReactions.length ? (
            <span className="inline-flex h-5 items-center" aria-hidden>
              {topReactions.map((reaction, index) => (
                <span
                  key={reaction.id}
                  className={`relative flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[13px] leading-none  ${
                    index ? "-ml-0.5" : ""
                  }`}
                  style={{ zIndex: topReactions.length - index }}
                >
                  {reaction.emoji}
                </span>
              ))}
            </span>
          ) : null}
          <span className="truncate leading-none group-hover:underline">
            {countLabel(t, reactions, "dash.feed.reacts_one", "dash.feed.reacts_other")}
          </span>
          <span className="flex h-4 items-center -space-x-1" aria-hidden>
            {reactors?.length
              ? reactors.slice(0, 3).map((person) => (
                  <Avatar
                    key={person.id}
                    src={person.avatar}
                    alt={person.name || ""}
                    initials={person.initials}
                    size="xs"
                    className="ring-[1.5px] ring-white"
                  />
                ))
              : Array.from({ length: Math.min(reactions, 3) }, (_, i) => (
                  <span
                    key={i}
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E8F3FB] ring-[1.5px] ring-white"
                  >
                    <User className="h-2.5 w-2.5 text-primary" strokeWidth={2.5} />
                  </span>
                ))}
          </span>
        </ReactionsSummary>
      ) : (
        <span />
      )}

      <span className="flex shrink-0 items-center gap-2">
        {comments > 0 ? (
          onCommentsClick ? (
            <button
              type="button"
              onClick={onCommentsClick}
              className="rounded-sm hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              {countLabel(t, comments, "dash.feed.comments_one", "dash.feed.comments_other")}
            </button>
          ) : (
            <span>{countLabel(t, comments, "dash.feed.comments_one", "dash.feed.comments_other")}</span>
          )
        ) : null}
        {comments > 0 ? (
          <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-[#98A2B3]" />
        ) : null}
        <span>{countLabel(t, shares, "dash.feed.shares_one", "dash.feed.shares_other")}</span>
      </span>
    </div>
  );
};

export const PostActions = ({ reactionId, onReact, commentsOpen, onToggleComments, onShare, shared }) => {
  const t = useT();
  return (
  <div className="mx-2 grid grid-cols-3 gap-1 border-t border-[#EEF2F6] py-1 sm:mx-3">
    <ReactionButton reactionId={reactionId} onReact={onReact} />

    <button
      type="button"
      onClick={onToggleComments}
      aria-expanded={commentsOpen}
      className={`${ACTION_BUTTON_CLASS} ${commentsOpen ? "bg-secondary text-primary" : "text-[#475467]"}`}
    >
      <MessageCircle className="h-4 w-4 shrink-0" />
      {t("dash.feed.comment")}
    </button>

    <button
      type="button"
      onClick={onShare}
      className={`${ACTION_BUTTON_CLASS} ${shared ? "text-primary" : "text-[#475467]"}`}
    >
      <Share2 className="h-4 w-4 shrink-0" />
      {shared ? t("dash.feed.sharedBtn") : t("dash.feed.share")}
    </button>
  </div>
  );
};
