import { useEffect, useState } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import { useBodyScrollLock } from '@/shared/hooks/useBodyScrollLock';

/**
 * Cancellation confirmation. A trial ends immediately (two-step confirm); a
 * paid plan is cancelled at period end — `accessUntil` (display date) names
 * the paid-through date when known. `pastDue` explains that access is already
 * paused while a payment is outstanding.
 */
const CancelSubscriptionModal = ({
  open,
  isTrial,
  saving,
  accessUntil = null,
  pastDue = false,
  onClose,
  onConfirm,
}) => {
  const [step, setStep] = useState('review');
  useBodyScrollLock(open);

  useEffect(() => {
    if (open) setStep('review');
  }, [open]);

  if (!open) return null;

  const needsDoubleConfirm = Boolean(isTrial);
  const onConfirmStep = needsDoubleConfirm && step === 'confirm';

  const title = isTrial
    ? onConfirmStep
      ? 'Confirm ending your free year'
      : 'End your free year?'
    : 'Cancel your subscription?';

  const confirmLabel = isTrial
    ? onConfirmStep
      ? 'Yes, end free access'
      : 'End free year'
    : 'Cancel subscription';

  const handlePrimary = () => {
    if (needsDoubleConfirm && step === 'review') {
      setStep('confirm');
      return;
    }
    onConfirm?.();
  };

  const handleClose = () => {
    if (saving) return;
    setStep('review');
    onClose?.();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={saving ? undefined : handleClose}
      role="presentation"
    >
      <div
        className="flex w-full max-w-[440px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-subscription-title"
        aria-describedby="cancel-subscription-desc"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative flex items-start gap-3 border-b border-slate-100 px-6 pb-5 pt-6">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 ring-8 ring-red-50/50">
            <AlertTriangle className="h-5 w-5 text-red-600" aria-hidden />
          </span>
          <div className="min-w-0 flex-1 pr-6">
            <h2
              id="cancel-subscription-title"
              className="text-lg font-semibold leading-snug tracking-tight text-slate-900"
            >
              {title}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {isTrial ? 'This cannot be undone.' : 'You can subscribe again anytime.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={saving}
            className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 disabled:opacity-40"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div id="cancel-subscription-desc" className="space-y-4 px-6 py-6">
          {isTrial ? (
            onConfirmStep ? (
              <>
                <p className="text-sm leading-relaxed text-slate-600">
                  Please confirm once more. Ending free access removes premium features immediately
                  and cannot be reversed from this screen.
                </p>
                <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden />
                  <p className="text-[13px] leading-relaxed text-red-900">
                    Tap <span className="font-semibold">Yes, end free access</span> only if you’re
                    sure you want to stop the free year now.
                  </p>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm leading-relaxed text-slate-600">
                  Ending the free year will remove access to premium features right away,
                  including the feed, messaging, marketplace, and recruitment tools.
                </p>
                <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden />
                  <p className="text-[13px] leading-relaxed text-amber-900">
                    You can start a paid plan from the Subscription page whenever you’re ready.
                  </p>
                </div>
              </>
            )
          ) : pastDue ? (
            <>
              <p className="text-sm leading-relaxed text-slate-600">
                Your last payment is still outstanding, so premium access is paused. Cancelling
                stops your subscription from renewing.
              </p>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-[13px] leading-relaxed text-slate-600">
                  You can subscribe again from the Subscription page whenever you’re ready.
                </p>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm leading-relaxed text-slate-600">
                {accessUntil ? (
                  <>
                    Your membership stays active until{' '}
                    <span className="font-semibold text-slate-900">{accessUntil}</span>.
                  </>
                ) : (
                  'Your membership stays active until the end of the current billing period.'
                )}{' '}
                You won’t be charged again after that.
              </p>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-[13px] leading-relaxed text-slate-600">
                  You’ll keep full access until {accessUntil || 'your renewal date'}, then the plan
                  ends automatically.
                </p>
              </div>
            </>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/50 px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleClose}
            disabled={saving}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 disabled:opacity-50"
          >
            Keep my plan
          </button>
          <button
            type="button"
            onClick={handlePrimary}
            disabled={saving}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:opacity-60"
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
