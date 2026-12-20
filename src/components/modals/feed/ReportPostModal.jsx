import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useBodyScrollLock } from "@/shared/hooks/useBodyScrollLock";
import { useDispatch, useSelector } from "react-redux";
import {
  Ban,
  Check,
  EyeOff,
  HeartCrack,
  ImageOff,
  Lock,
  Megaphone,
  MessageCircleWarning,
  MessageSquareWarning,
  Shield,
  ShieldAlert,
  Skull,
  Swords,
  TriangleAlert,
  UserX,
  X,
} from "lucide-react";
import { toast } from "react-hot-toast";
import Avatar from "@/components/ui/Avatar";
import { reportReasons } from "@/modules/dash/user/data/dashboard";
import { createReport } from "@/features/dash/user/reports";
import { useT } from "@/i18n";

const MAX_REPORT_DETAIL = 2000;

const REASON_TO_API = {
  Harassment: "HARASSMENT",
  "Fraud or scam": "FRAUD_OR_SCAM",
  Spam: "SPAM",
  Misinformation: "MISINFORMATION",
  "Hateful speech": "HATEFUL_SPEECH",
  "Threats or violence": "THREATS_OR_VIOLENCE",
  "Self-harm": "SELF_HARM",
  "Dangerous or extremist organizations": "EXTREMIST_ORGANIZATIONS",
  "Graphic content": "GRAPHIC_CONTENT",
  "Sexual content": "SEXUAL_CONTENT",
  "Fake account": "FAKE_ACCOUNT",
  "Child exploitation": "CHILD_EXPLOITATION",
  "Restricted goods and services": "RESTRICTED_GOODS",
  "Nonconsensual intimate imagery": "NONCONSENSUAL_IMAGERY",
};

const REASON_ICONS = {
  Harassment: MessageCircleWarning,
  "Fraud or scam": ShieldAlert,
  Spam: Megaphone,
  Misinformation: TriangleAlert,
  "Hateful speech": MessageSquareWarning,
  "Threats or violence": Swords,
  "Self-harm": HeartCrack,
  "Dangerous or extremist organizations": Skull,
  "Graphic content": EyeOff,
  "Sexual content": Lock,
  "Fake account": UserX,
  "Child exploitation": Shield,
  "Restricted goods and services": Ban,
  "Nonconsensual intimate imagery": ImageOff,
};

const REPORT_COPY = {
  POST: { title: "post", noun: "post" },
  GENERAL_POST: { title: "post", noun: "post" },
  COMMENT: { title: "comment", noun: "comment" },
  USER: { title: "member", noun: "profile" },
  LISTING: { title: "listing", noun: "listing" },
  SURPLUS_LISTING: { title: "listing", noun: "listing" },
  JOB: { title: "job", noun: "job" },
};

const resolveTargetType = (post) => {
  if (post?.targetType) return post.targetType;
  if (post?.reportTargetType) return post.reportTargetType;
  if (post?.kind === "user" || post?.entityType === "user") return "USER";
  if (post?.type === "document" || post?.type === "news") return "GENERAL_POST";
  return "POST";
};

const isUuid = (value) =>
  typeof value === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );

const known = (value) => (value && value !== "—" ? value : "");

/** Person being reported: a post author, or a profile when the target is a member. */
const reportedPerson = (post, memberLabel = "Member") => {
  const author = post?.author;
  if (author?.name || author?.id) {
    return {
      name: author.name || memberLabel,
      avatar: author.avatar || null,
      initials: author.initials,
      detail: [author.subtitle, author.meta].filter(Boolean).join(" · "),
    };
  }

  const name = post?.name || "member";
  return {
    name,
    avatar: post?.avatar || null,
    initials: post?.initials,
    detail: [known(post?.title), known(post?.company), known(post?.country)]
      .filter(Boolean)
      .join(" · "),
  };
};

const ReportPostModal = ({ open, post, onClose }) => {
  const t = useT();
  const dispatch = useDispatch();
  const dialogRef = useRef(null);
  const { submitting } = useSelector((state) => state.userReports);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");

  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    setReason("");
    setDetails("");
    dialogRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => {
      if (event.key !== "Escape" || event.defaultPrevented || submitting) return;
      const dialogs = document.querySelectorAll('[aria-modal="true"]');
      if (dialogs[dialogs.length - 1] !== dialogRef.current) return;
      onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose, submitting]);

  if (!open) return null;

  const targetType = resolveTargetType(post);
  const copy = REPORT_COPY[targetType] || REPORT_COPY.POST;
  const person = reportedPerson(post, t("dash.common.member"));
  const noun = t(`dash.report.nouns.${copy.noun}`);
  const snippet =
    post?.content || post?.body || post?.text || post?.targetSnippet || "";

  const handleClose = () => {
    if (submitting) return;
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const reasonApi = REASON_TO_API[reason];
    if (!reasonApi) {
      toast.error(t("dash.report.needReason"));
      return;
    }

    const payload = {
      targetType,
      reason: reasonApi,
    };
    if (isUuid(post?.id) && payload.targetType !== "USER")
      payload.targetId = post.id;
    if (isUuid(post?.author?.id)) payload.reportedUserId = post.author.id;
    else if (isUuid(post?.userId)) payload.reportedUserId = post.userId;
    if (snippet) payload.targetSnippet = String(snippet).slice(0, 1000);
    if (details.trim()) payload.reasonDetail = details.trim();

    const result = await dispatch(createReport(payload));
    if (createReport.fulfilled.match(result)) {
      toast.success(t("dash.report.submitted"));
      onClose();
      return;
    }
    toast.error(result.payload || t("dash.report.failed"));
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 sm:items-center sm:p-4"
      onClick={handleClose}
      role="presentation"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="flex max-h-[92dvh] w-full max-w-[520px] flex-col rounded-t-2xl bg-white shadow-xl outline-none sm:max-h-[90dvh] sm:rounded-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-post-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E4E7EC] px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h2
              id="report-post-title"
              className="text-[17px] font-bold text-deep-blue sm:text-[18px]"
            >
              {t(`dash.report.${copy.title}`)}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            className="shrink-0 rounded-md p-1.5 text-[#64748B] hover:bg-[#F9FAFB] disabled:opacity-50"
            aria-label={t("dash.common.close")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
            {post ? (
              <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#E4E7EC] bg-[#F9FAFB] px-3 py-2.5">
                <Avatar
                  src={person.avatar}
                  alt={person.name}
                  initials={person.initials}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold text-deep-blue">
                    {person.name}
                  </p>
                  {person.detail ? (
                    <p className="truncate text-[12px] text-[#64748B]">{person.detail}</p>
                  ) : null}
                  {snippet ? (
                    <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-[#475467]">
                      {snippet}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}
            <p
              id="report-reason-label"
              className="text-[14px] font-semibold text-deep-blue"
            >
              {t("dash.report.why", { noun })}
            </p>
            <p className="mt-1 mb-3 text-[12px] text-[#64748B]">
              {t("dash.report.hint")}
            </p>

            <div
              role="radiogroup"
              aria-labelledby="report-reason-label"
              className="mb-4 grid max-h-[220px] grid-cols-1 gap-1.5 overflow-y-auto sm:max-h-none sm:grid-cols-2"
            >
              {reportReasons.map((item) => {
                const selected = reason === item;
                const Icon = REASON_ICONS[item];
                return (
                  <button
                    key={item}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setReason(item)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-[13px] ${
                      selected
                        ? "border-primary bg-secondary font-medium text-deep-blue"
                        : "border-[#E4E7EC] text-[#344054] hover:bg-[#F9FAFB]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      {Icon ? (
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            selected ? "text-primary" : "text-[#64748B]"
                          }`}
                          aria-hidden
                        />
                      ) : null}
                      <span className="min-w-0">{t(`dash.report.reasons.${REASON_TO_API[item]}`)}</span>
                    </span>
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        selected
                          ? "border-primary bg-primary text-white"
                          : "border-[#D0D5DD]"
                      }`}
                    >
                      {selected ? <Check className="h-3 w-3" /> : null}
                    </span>
                  </button>
                );
              })}
            </div>

            <label
              htmlFor="report-details"
              className="mb-1.5 block text-[13px] font-semibold text-deep-blue"
            >
              {t("dash.report.details")}{" "}
              <span className="font-normal text-[#64748B]">{t("dash.report.optional")}</span>
            </label>
            <textarea
              id="report-details"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              maxLength={MAX_REPORT_DETAIL}
              rows={3}
              disabled={submitting}
              placeholder={t("dash.report.title", { noun })}
              className="w-full resize-none rounded-lg border border-[#E4E7EC] px-3 py-2.5 text-[14px] text-deep-blue outline-none placeholder:text-[#98A2B3] focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:bg-[#F9FAFB]"
            />
            <p className="mt-1 text-right text-[12px] text-[#98A2B3]">
              {details.length}/{MAX_REPORT_DETAIL}
            </p>
          </div>

          <div className="flex shrink-0 gap-3 border-t border-[#E4E7EC] px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-5 sm:pb-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={submitting}
              className="flex-1 rounded-md border border-[#E4E7EC] py-2.5 text-[14px] font-semibold text-[#475467] hover:bg-[#F9FAFB] disabled:opacity-60"
            >
              {t("dash.common.cancel")}
            </button>
            <button
              type="submit"
              disabled={!reason || submitting}
              className="flex-1 rounded-md bg-primary py-2.5 text-[14px] font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-[#E4E7EC] disabled:text-[#98A2B3] disabled:opacity-100"
            >
              {submitting ? t("dash.report.submitting") : reason ? t("dash.report.submit") : t("dash.report.select")}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};

export default ReportPostModal;
