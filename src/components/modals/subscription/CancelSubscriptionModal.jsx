import { useEffect, useState } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import { useBodyScrollLock } from '@/shared/hooks/useBodyScrollLock';
import { useT } from '@/i18n';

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
  const t = useT();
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
      ? t('dash.profile.confirmEndTitle')
      : t('dash.profile.endFreeTitle')
    : t('dash.profile.cancelTitle');

  const confirmLabel = isTrial
    ? onConfirmStep
      ? t('dash.profile.confirmEnd')
      : t('dash.profile.endFree')
    : t('dash.profile.cancel');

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
              {isTrial ? t('dash.profile.cannotUndo') : t('dash.profile.cancelAnytime')}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={saving}
            className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 disabled:opacity-40"
            aria-label={t('dash.common.close')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div id="cancel-subscription-desc" className="space-y-4 px-6 py-6">
          {isTrial ? (
            onConfirmStep ? (
              <>
                <p className="text-sm leading-relaxed text-slate-600">
                  {t('dash.profile.confirmEndBody')}
                </p>
                <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden />
                  <p className="text-[13px] leading-relaxed text-red-900">
                    {t('dash.profile.confirmEndHint')}
                  </p>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm leading-relaxed text-slate-600">
                  {t('dash.profile.endFreeBody')}
                </p>
                <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden />
                  <p className="text-[13px] leading-relaxed text-amber-900">
                    {t('dash.profile.endFreeHint')}
                  </p>
                </div>
              </>
            )
          ) : pastDue ? (
            <>
              <p className="text-sm leading-relaxed text-slate-600">
                {t('dash.profile.pastDueBody')}
              </p>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-[13px] leading-relaxed text-slate-600">
                  {t('dash.profile.pastDueHint')}
                </p>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm leading-relaxed text-slate-600">
                {accessUntil
                  ? t('dash.profile.cancelUntil', { date: accessUntil })
                  : t('dash.profile.cancelUntilPeriod')}
              </p>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-[13px] leading-relaxed text-slate-600">
                  {t('dash.profile.cancelKeepUntil', {
                    date: accessUntil || t('dash.profile.renewalDateFallback'),
                  })}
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
            {t('dash.profile.keepPlan')}
          </button>
          <button
            type="button"
            onClick={handlePrimary}
            disabled={saving}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
            {saving ? t('dash.profile.cancelling') : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CancelSubscriptionModal;
