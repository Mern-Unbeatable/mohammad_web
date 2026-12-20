import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useDispatch } from "react-redux";
import { ArrowLeft, Check, Link2, Loader2, Repeat2, Send, X } from "lucide-react";
import { toast } from "react-hot-toast";
import { recordPostShare } from "@/features/dash/user/feed";
import { messagesApi } from "@/features/messages";
import { RecipientPicker } from "@/modules/messages";
import { MAX_POST_LENGTH } from "@/modules/dash/user/feed/constants";
import { useBodyScrollLock } from "@/shared/hooks/useBodyScrollLock";
import Avatar from "@/components/ui/Avatar";
import { useT } from "@/i18n";

const MAX_SHARE_NOTE = 1000;

/** Keep chosen people even when a later search replaces the result list. */
export const resolveSelectedRecipients = (recipients, selectedIds, remembered) => {
  const known = [...(remembered || []), ...(recipients || [])];
  return (selectedIds || [])
    .map((id) => known.find((person) => person.id === id))
    .filter(Boolean);
};

export const shareSendLabel = (people) => {
  if (people.length === 1) return `Send to ${people[0].name.split(" ")[0]}`;
  if (people.length > 1) return `Send to ${people.length} people`;
  return "Send";
};

export const buildShareMessage = (note, postUrl) => {
  const text = (note || "").trim();
  const link = `Shared a post with you: ${postUrl}`;
  return text ? `${text}\n\n${link}` : link;
};

const SharePostModal = ({
  open,
  post,
  onClose,
  shared = false,
  reposting = false,
  repostUnavailableReason = null,
  onRepost,
  onUndoRepost,
}) => {
  const t = useT();
  const dispatch = useDispatch();
  const dialogRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [sentTo, setSentTo] = useState(null);
  const [recipients, setRecipients] = useState([]);
  const [recipientsLoading, setRecipientsLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedPeople, setSelectedPeople] = useState([]);
  const [deliveredIds, setDeliveredIds] = useState([]);
  const [writing, setWriting] = useState(false);
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [composing, setComposing] = useState(false);
  const [caption, setCaption] = useState("");
  const latestSearch = useRef(0);
  const closeTimer = useRef(null);
  const messaging = writing && !composing;

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const closeAfter = (ms) => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(onClose, ms);
  };

  useBodyScrollLock(open);

  const leaveMessage = useCallback(() => {
    setWriting(false);
  }, []);

  useEffect(() => {
    if (!open || !messaging) return undefined;
    const frame = requestAnimationFrame(() => {
      document.getElementById("share-note")?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [open, messaging]);

  useEffect(() => {
    if (!open) return undefined;
    setCopied(false);
    setSentTo(null);
    dialogRef.current?.focus();

    const handleKey = (event) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const dialogs = document.querySelectorAll('[aria-modal="true"]');
      if (dialogs[dialogs.length - 1] !== dialogRef.current) return;
      if (sending || reposting) return;
      if (writing && !composing) {
        leaveMessage();
        return;
      }
      onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose, sending, reposting, writing, composing, leaveMessage]);

  const loadRecipients = useCallback(async (search) => {
    const requestId = ++latestSearch.current;
    setRecipientsLoading(true);
    try {
      const data = await messagesApi.getRecipients({ search });
      if (requestId === latestSearch.current) setRecipients(data);
    } catch (error) {
      if (requestId === latestSearch.current) {
        setRecipients([]);
        toast.error(
          messagesApi.getApiErrorMessage(error, t("dash.share.loadFailed")),
        );
      }
    } finally {
      if (requestId === latestSearch.current) setRecipientsLoading(false);
    }
  }, [t]);

  if (!open || !post) return null;

  const postUrl = `${window.location.origin}/feed?post=${post.id}`;
  const chosenPeople = resolveSelectedRecipients(
    recipients,
    selectedIds,
    selectedPeople,
  );
  const busy = sending || reposting;
  const preview = post.isRepost && post.sharedPost ? post.sharedPost : post;
  const repostBlocked = !shared && Boolean(repostUnavailableReason);
  const repostOpen = composing && !shared && !repostUnavailableReason;

  const bumpShareCount = () => {
    dispatch(recordPostShare(post.id));
  };

  const handleSelect = (ids) => {
    setSelectedIds(ids);
    setSelectedPeople(resolveSelectedRecipients(recipients, ids, selectedPeople));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(postUrl);
    } catch {
      toast.error(t("dash.share.copyFailed"));
      return;
    }
    bumpShareCount();
    setCopied(true);
  };

  const handleRepostOption = async () => {
    if (busy) return;
    if (shared) {
      if (await onUndoRepost?.()) onClose();
      return;
    }
    setComposing((prev) => !prev);
  };

  const handleSubmitRepost = async () => {
    if (busy) return;
    if (await onRepost?.(caption.trim())) onClose();
  };

  const handleSend = async () => {
    const pending = chosenPeople.filter(
      (person) => !deliveredIds.includes(person.id),
    );
    if (!pending.length || sending) return;
    setSending(true);
    const message = (() => {
      const text = (note || "").trim();
      const link = t("dash.share.sharedMessage", { url: postUrl });
      return text ? `${text}\n\n${link}` : link;
    })();
    const sentIds = [...deliveredIds];
    const failed = [];
    for (const person of pending) {
      try {
        await messagesApi.startDirect({
          participantId: person.id,
          message,
        });
        sentIds.push(person.id);
        bumpShareCount();
      } catch (error) {
        failed.push(person.name);
        if (pending.length === 1) {
          toast.error(
            messagesApi.getApiErrorMessage(error, t("dash.share.sendFailed")),
          );
        }
      }
    }
    setDeliveredIds(sentIds);
    if (!failed.length) {
      setSentTo(
        chosenPeople.length === 1
          ? chosenPeople[0].name
          : t("dash.share.people_other", { count: chosenPeople.length }),
      );
      closeAfter(1400);
    } else if (pending.length > 1) {
      toast.error(t("dash.share.sendPartial", { names: failed.join(", ") }));
    }
    setSending(false);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 sm:items-center sm:p-4"
      onClick={busy ? undefined : onClose}
      role="presentation"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`flex w-full max-w-[520px] flex-col rounded-t-2xl bg-white shadow-xl outline-none sm:rounded-xl ${
          messaging
            ? "max-h-[92dvh] sm:max-h-[90dvh]"
            : "h-[92dvh] sm:h-[min(720px,90dvh)]"
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-post-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E4E7EC] px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-start gap-2">
            {messaging ? (
              <button
                type="button"
                onClick={leaveMessage}
                disabled={busy || Boolean(sentTo)}
                className="mt-0.5 shrink-0 rounded-md p-1 text-[#64748B] hover:bg-[#F9FAFB] disabled:opacity-50"
                aria-label={t("dash.share.backConnections")}
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            ) : null}
            <div className="min-w-0">
              <h2
                id="share-post-title"
                className="text-[17px] font-bold text-deep-blue sm:text-[18px]"
              >
                {messaging
                  ? chosenPeople.length === 1
                    ? t("dash.share.sendOne", { name: chosenPeople[0].name })
                    : t("dash.share.sendMany", { count: chosenPeople.length })
                  : t("dash.share.title")}
              </h2>
              <p className="truncate text-[13px] text-[#64748B]">
                <span className="font-semibold text-deep-blue">
                  {preview.author.name}
                </span>
                {preview.author.subtitle ? ` · ${preview.author.subtitle}` : null}
              </p>
              {preview.content ? (
                <p className="truncate text-[12px] text-[#98A2B3]">{preview.content}</p>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="shrink-0 rounded-md p-1.5 text-[#64748B] hover:bg-[#F9FAFB] disabled:opacity-50"
            aria-label={t("dash.common.close")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col px-4 pt-3 sm:px-5">
          {sentTo && (
            <div className="mb-3 flex items-center gap-2 rounded-lg bg-secondary px-3 py-2.5 text-[13px] font-medium text-primary">
              <Check className="h-4 w-4" />
              {t("dash.share.sentTo", { name: sentTo })}
            </div>
          )}

          {messaging ? (
            <div className="flex min-h-0 flex-1 flex-col">
              <ul className="mb-3 max-h-[168px] space-y-1 overflow-y-auto">
                {chosenPeople.map((person) => (
                  <li
                    key={person.id}
                    className="flex items-center gap-3 rounded-lg bg-[#F9FAFB] px-3 py-2"
                  >
                    <Avatar
                      src={person.avatar}
                      alt={person.name}
                      initials={person.initials}
                      size="sm"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-medium text-deep-blue">
                        {person.name}
                      </span>
                      {person.subtitle ? (
                        <span className="block truncate text-[12px] text-[#64748B]">
                          {person.subtitle}
                        </span>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
              <label htmlFor="share-note" className="mb-1.5 text-[13px] font-semibold text-deep-blue">
                {t("dash.share.message")}
              </label>
              <textarea
                id="share-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={MAX_SHARE_NOTE}
                rows={4}
                disabled={busy || Boolean(sentTo)}
                placeholder={t("dash.share.messagePlaceholder")}
                className="w-full resize-none rounded-lg border border-[#E4E7EC] px-3 py-2 text-[14px] text-deep-blue outline-none placeholder:text-[#98A2B3] focus:border-primary disabled:bg-[#F9FAFB]"
              />
              <p className="mt-2 text-[12px] text-[#64748B]">
                {t("dash.share.linkIncluded")}
              </p>
            </div>
          ) : (
            <>
              <div className="mb-3 grid shrink-0 grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleRepostOption}
                  disabled={busy || repostBlocked}
                  aria-expanded={!shared ? composing : undefined}
                  className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                    composing && !shared
                      ? "border-primary bg-secondary"
                      : "border-[#E4E7EC] hover:bg-[#F9FAFB]"
                  }`}
                >
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6] text-primary">
                    {reposting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Repeat2 className="h-4 w-4" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold text-deep-blue">
                      {shared ? t("dash.share.undo") : t("dash.share.repost")}
                    </span>
                    <span className="mt-0.5 block text-[12px] leading-snug text-[#64748B]">
                      {repostBlocked
                        ? repostUnavailableReason
                        : shared
                          ? t("dash.share.removeFeed")
                          : t("dash.share.onFeed")}
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={busy}
                  className="flex items-start gap-2.5 rounded-xl border border-[#E4E7EC] px-3 py-2.5 text-left transition-colors hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6] text-[#475467]">
                    {copied ? (
                      <Check className="h-4 w-4 text-green-primary" />
                    ) : (
                      <Link2 className="h-4 w-4" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold text-deep-blue">
                      {copied ? t("dash.share.copied") : t("dash.share.copy")}
                    </span>
                    <span className="mt-0.5 block text-[12px] leading-snug text-[#64748B]">
                      {copied ? t("dash.share.pasteHint") : t("dash.share.copyHint")}
                    </span>
                  </span>
                </button>
              </div>

              {repostOpen ? (
                <div className="mb-3 shrink-0 rounded-xl border border-[#E4E7EC] p-3">
                  <label htmlFor="repost-caption" className="sr-only">
                    {t("dash.share.captionLabel")}
                  </label>
                  <textarea
                    id="repost-caption"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    maxLength={MAX_POST_LENGTH}
                    rows={2}
                    disabled={reposting}
                    placeholder={t("dash.share.caption")}
                    className="w-full resize-none rounded-md border border-[#E4E7EC] px-3 py-2 text-[14px] text-deep-blue outline-none placeholder:text-[#98A2B3] focus:border-primary disabled:bg-[#F9FAFB]"
                  />
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <span className="text-[12px] text-[#98A2B3]">
                      {caption.length}/{MAX_POST_LENGTH}
                    </span>
                    <button
                      type="button"
                      onClick={handleSubmitRepost}
                      disabled={busy}
                      className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-[13px] font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {reposting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Repeat2 className="h-4 w-4" />
                      )}
                      {reposting ? t("dash.share.reposting") : t("dash.share.repostNow")}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex min-h-0 flex-1 flex-col">
                  <div className="mb-2 shrink-0">
                    <p className="text-[13px] font-semibold text-deep-blue">
                      {t("dash.share.sendTo")}
                    </p>
                    <p className="text-[12px] text-[#64748B]">
                      {t("dash.share.sendHint")}
                    </p>
                  </div>
                  <RecipientPicker
                    className="flex min-h-0 flex-1 flex-col"
                    searchClassName="mb-1"
                    listClassName="min-h-0 flex-1 space-y-0.5 overflow-y-auto"
                    recipients={recipients}
                    loading={recipientsLoading}
                    selected={selectedIds}
                    onChange={handleSelect}
                    onSearch={loadRecipients}
                    multiple
                    emptyText={t("dash.share.searchEmpty")}
                    searchPlaceholder={t("dash.share.searchPeople")}
                    emptyMatchText={t("dash.share.noMatch")}
                  />
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex shrink-0 gap-3 border-t border-[#E4E7EC] px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-5 sm:pb-4">
          <button
            type="button"
            onClick={messaging ? leaveMessage : onClose}
            disabled={busy}
            className="flex-1 rounded-md border border-[#E4E7EC] py-2.5 text-[14px] font-semibold text-[#475467] hover:bg-[#F9FAFB] disabled:opacity-60"
          >
            {messaging ? t("dash.share.back") : repostOpen ? t("dash.common.close") : t("dash.common.cancel")}
          </button>
          {messaging ? (
            <button
              type="button"
              onClick={handleSend}
              disabled={!chosenPeople.length || sending || Boolean(sentTo)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-primary py-2.5 text-[14px] font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {sending
                ? t("dash.share.sending")
                : chosenPeople.length === 1
                  ? t("dash.share.sendOne", { name: chosenPeople[0].name.split(" ")[0] })
                  : chosenPeople.length > 1
                    ? t("dash.share.sendMany", { count: chosenPeople.length })
                    : t("dash.share.send")}
            </button>
          ) : repostOpen ? null : (
            <button
              type="button"
              onClick={() => setWriting(true)}
              disabled={!chosenPeople.length || busy}
              className="inline-flex flex-1 items-center justify-center rounded-md bg-primary py-2.5 text-[14px] font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:bg-[#E4E7EC] disabled:text-[#98A2B3]"
            >
              {chosenPeople.length > 1
                ? t("dash.share.nextCount", { count: chosenPeople.length })
                : t("dash.share.next")}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default SharePostModal;
