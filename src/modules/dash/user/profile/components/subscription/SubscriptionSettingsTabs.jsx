import { Link } from 'react-router';
import { ArrowLeftRight, CreditCard, FileText, Loader2, RefreshCw, RotateCcw, XCircle } from 'lucide-react';
import { PaymentHistoryCard } from '@/components/payments';
import { SUBSCRIPTION_PATH } from '../../constant/constants';
import { useT } from '@/i18n';
import { profileRenewLabel } from '../../utils/profileDisplay';

const outlineButton =
  'inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#E4E7EC] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#475467] transition-colors hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto';

/** One titled option: what it does, then its button. */
const Option = ({ icon: Icon, title, description, children }) => (
  <section className="flex flex-col gap-3 rounded-xl border border-[#E4E7EC] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
    <div className="flex min-w-0 items-start gap-3">
      {Icon ? (
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
          <Icon className="h-4 w-4" aria-hidden />
        </span>
      ) : null}
      <div className="min-w-0">
        <h3 className="text-[14px] font-semibold text-deep-blue">{title}</h3>
        <p className="mt-0.5 text-[13px] leading-snug text-[#64748B]">{description}</p>
      </div>
    </div>
    <div className="shrink-0">{children}</div>
  </section>
);

/** Invoices and receipts. */
export const BillingTab = () => {
  const t = useT();
  return (
  <PaymentHistoryCard
    id="profile-billing-history"
    className="rounded-none border-0 shadow-none"
    hideHeader
    emptyMessage={t('dash.profile.noPayments')}
  />
  );
};

/** Change plan, then cancel / resume (or renew once the membership ended). */
export const ActionsTab = ({ actions }) => {
  const t = useT();
  const { renewLabel, canResume, cancelScheduled, canCancel, saving, onCancel, onResume } = actions;
  const renewText = profileRenewLabel(t, renewLabel);

  return (
    <div className="space-y-3 p-5">
      {renewLabel ? (
        <Option
          icon={RefreshCw}
          title={renewText}
          description={t('dash.profile.renewHint')}
        >
          <Link
            to={SUBSCRIPTION_PATH}
            className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#066BB0] sm:w-auto"
          >
            {renewText}
          </Link>
        </Option>
      ) : (
        <>
          <Option
            icon={ArrowLeftRight}
            title={t('dash.profile.changePlan')}
            description={t('dash.profile.changePlanHint')}
          >
            <Link to={SUBSCRIPTION_PATH} className={outlineButton}>
              {t('dash.profile.viewPlansShort')}
            </Link>
          </Option>

          {canResume ? (
            <Option
              icon={RotateCcw}
              title={t('dash.profile.resume')}
              description={t('dash.profile.resumeHint')}
            >
              <button
                type="button"
                onClick={onResume}
                disabled={saving}
                className="inline-flex w-full items-center justify-center rounded-lg border border-primary px-4 py-2.5 text-[13px] font-semibold text-primary transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {t('dash.profile.resume')}
              </button>
            </Option>
          ) : (
            <Option
              icon={XCircle}
              title={t('dash.profile.cancel')}
              description={
                cancelScheduled
                  ? t('dash.profile.cancelScheduledHint')
                  : t('dash.profile.cancelHint')
              }
            >
              <button
                type="button"
                onClick={onCancel}
                disabled={!canCancel || saving}
                className={`inline-flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-[13px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto ${
                  cancelScheduled
                    ? 'border border-[#E4E7EC] text-[#64748B] hover:bg-[#F9FAFB]'
                    : 'border border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
                }`}
              >
                {cancelScheduled ? t('dash.profile.cancelScheduled') : t('dash.profile.cancelPaid')}
              </button>
            </Option>
          )}
        </>
      )}
    </div>
  );
};

/** The saved card and invoices live in Stripe's billing portal. */
export const ManageTab = ({ manage }) => {
  const t = useT();
  const { canManageBilling, opening, busy, onOpenPortal } = manage;

  if (!canManageBilling) {
    return (
      <p className="p-5 text-[13px] text-[#64748B]">
        {t('dash.profile.noPaidManage')}
      </p>
    );
  }

  const portalButton = (label) => (
    <button
      type="button"
      onClick={onOpenPortal}
      disabled={busy}
      aria-busy={opening || undefined}
      className={outlineButton}
    >
      {opening ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      {opening ? t('dash.profile.openingPortal') : label}
    </button>
  );

  return (
    <div className="space-y-3 p-5">
      <Option
        icon={CreditCard}
        title={t('dash.profile.paymentMethod')}
        description={t('dash.profile.manageCardHint')}
      >
        {portalButton(t('dash.profile.manageCard'))}
      </Option>
      <Option
        icon={FileText}
        title={t('dash.profile.invoices')}
        description={t('dash.profile.invoicesHint')}
      >
        {portalButton(t('dash.profile.openPortal'))}
      </Option>
      <p className="px-1 text-[12px] text-[#98A2B3]">
        {t('dash.profile.portalNote')}
      </p>
    </div>
  );
};
