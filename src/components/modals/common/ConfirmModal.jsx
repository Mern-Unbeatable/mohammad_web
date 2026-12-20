import { useEffect } from "react";
import { useBodyScrollLock } from "@/shared/hooks/useBodyScrollLock";
import { Loader2, Trash2, TriangleAlert, X } from "lucide-react";
import { useT } from "@/i18n";

const TONES = {
  danger: {
    badge: "bg-[#FEE4E2] ring-[#FEF3F2]",
    icon: "text-[#CC1016]",
    button: "bg-[#CC1016] hover:bg-[#B30E13]",
  },
  primary: {
    badge: "bg-[#E0F2FE] ring-[#F0F9FF]",
    icon: "text-primary",
    button: "bg-primary hover:bg-[#066BB0]",
  },
};

/**
 * Reusable confirm dialog — same shell pattern as CancelSubscriptionModal.
 * Pass `icon={null}` / `confirmIcon={null}` to hide the warning or button icon.
 * `tone="primary"` styles a non-destructive confirmation.
 */
const ConfirmModal = ({
  open,
  title,
  description,
  icon: Icon = TriangleAlert,
  confirmIcon: ConfirmIcon = Trash2,
  confirmLabel = "Delete",
  confirmingLabel = "Deleting…",
  cancelLabel = "Cancel",
  confirming = false,
  tone = "danger",
  onClose,
  onConfirm,
}) => {
  const t = useT();
  const toneClasses = TONES[tone] || TONES.danger;
  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !confirming) onClose?.();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, confirming, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[210] flex items-center justify-center bg-black/80 p-4"
      onClick={confirming ? undefined : onClose}
      role="presentation"
    >
      <div
        className="flex w-full max-w-[440px] flex-col rounded-xl bg-white shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[#E4E7EC] px-4 py-3.5 sm:px-5 sm:py-4">
          <h2
            id="confirm-modal-title"
            className="text-[17px] font-bold text-deep-blue sm:text-[18px]"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={confirming}
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F9FAFB] disabled:opacity-50"
            aria-label={t("dash.common.close")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-start gap-4 px-4 py-5 sm:px-5">
          {Icon ? (
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ring-8 ${toneClasses.badge}`}
              aria-hidden="true"
            >
              <Icon className={`h-5 w-5 ${toneClasses.icon}`} />
            </div>
          ) : null}
          <div className="min-w-0 flex-1 self-center">
            {typeof description === "string" ? (
              <p className="text-[14px] leading-relaxed text-[#64748B]">
                {description}
              </p>
            ) : (
              description
            )}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-[#E4E7EC] px-4 py-4 sm:flex-row sm:justify-end sm:px-5">
          <button
            type="button"
            onClick={onClose}
            disabled={confirming}
            className="rounded-lg border border-[#E4E7EC] px-4 py-2.5 text-[13px] font-semibold text-[#475467] transition-colors hover:bg-[#F9FAFB] disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={confirming}
            className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[13px] font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${toneClasses.button}`}
          >
            {confirming ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : ConfirmIcon ? (
              <ConfirmIcon className="h-4 w-4" aria-hidden="true" />
            ) : null}
            {confirming ? confirmingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
