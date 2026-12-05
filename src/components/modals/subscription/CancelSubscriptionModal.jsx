import { AlertTriangle, Loader2, X } from 'lucide-react';
import { useBodyScrollLock } from '@/shared/hooks/useBodyScrollLock';

const CancelSubscriptionModal = ({ open, isTrial, saving, onClose, onConfirm }) => {
  useBodyScrollLock(open);

  if (!open) return null;

  const title = isTrial ? 'End your free trial?' : 'Cancel your subscription?';
  const confirmLabel = isTrial ? 'End trial' : 'Cancel subscription';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onClick={saving ? undefined : onClose}
      role="presentation"
    >
      <div
        className="flex w-full max-w-[440px] flex-col overflow-hidden rounded-xl bg-white shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-subscription-title"
        aria-describedby="cancel-subscription-desc"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E4E7EC] px-5 py-4">
          <div className="flex min-w-0 items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertTriangle className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2
                id="cancel-subscription-title"
                className="text-[17px] font-bold leading-snug text-deep-blue sm:text-[18px]"
              >
                {title}
              </h2>
              <p className="mt-1 text-[13px] text-[#64748B]">
                {isTrial ? 'This cannot be undone.' : 'You can subscribe again anytime.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F9FAFB] disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div id="cancel-subscription-desc" className="space-y-3 px-5 py-5">
          {isTrial ? (
            <>
              <p className="text-[14px] leading-relaxed text-[#475467]">
                Ending the trial will remove access to premium features right away,
                including the feed, messaging, marketplace, and recruitment tools.
              </p>
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-[13px] leading-relaxed text-amber-900">
                You can start a paid plan from the Subscription page whenever you’re ready.
              </p>
            </>
          ) : (
            <>
              <p className="text-[14px] leading-relaxed text-[#475467]">
                Your membership stays active until the end of the current billing period.
                You won’t be charged again after that.
              </p>
              <p className="rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] px-3 py-2.5 text-[13px] leading-relaxed text-[#475467]">
                You’ll keep full access until your renewal date, then the plan ends
                automatically.
              </p>
            </>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-[#E4E7EC] px-5 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#E4E7EC] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#344054] transition-colors hover:bg-[#F9FAFB] disabled:opacity-50"
          >
            Keep my plan
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={saving}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
            {saving ? 'Cancelling…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CancelSubscriptionModal;
