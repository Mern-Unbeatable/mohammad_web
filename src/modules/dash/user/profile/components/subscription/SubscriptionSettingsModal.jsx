import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { CreditCard, FileText, Loader2, Settings, X } from 'lucide-react';
import { PaymentHistoryCard } from '@/components/payments';
import SegmentedTabs from '@/components/common/SegmentedTabs/SegmentedTabs';
import { useBodyScrollLock } from '@/shared/hooks/useBodyScrollLock';
import { SUBSCRIPTION_PATH } from '../../constant/constants';

const TAB = { BILLING: 'billing', ACTIONS: 'actions', MANAGE: 'manage' };

const TABS = [
  { id: TAB.BILLING, label: 'Billing' },
  { id: TAB.ACTIONS, label: 'Actions' },
  { id: TAB.MANAGE, label: 'Manage' },
];

const outlineButton =
  'inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#E4E7EC] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#475467] transition-colors hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto';

/** One titled option inside a tab: what it does, then its button. */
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

/** Billing tab: invoices and receipts. */
const BillingTab = () => (
  <PaymentHistoryCard
    id="profile-billing-history"
    className="rounded-none border-0 shadow-none"
    hideHeader
    emptyMessage="No payments yet. Your first invoice will show up here after you subscribe."
  />
);

/** Actions tab: change plan, then cancel / resume (or renew once the membership ended). */
const ActionsTab = ({ actions }) => {
  const { renewLabel, canResume, cancelScheduled, canCancel, saving, onCancel, onResume } = actions;

  return (
    <div className="space-y-3 p-5">
      {renewLabel ? (
        <Option
          title={renewLabel}
          description="Your membership is not active. Pick a plan to get your access back."
        >
          <Link
            to={SUBSCRIPTION_PATH}
            className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#066BB0] sm:w-auto"
          >
            {renewLabel}
          </Link>
        </Option>
      ) : (
        <>
          <Option
            title="Change plan"
            description="Switch between Basic, Standard and Premium, monthly or yearly."
          >
            <Link to={SUBSCRIPTION_PATH} className={outlineButton}>
              View plans
            </Link>
          </Option>

          {canResume ? (
            <Option
              title="Resume subscription"
              description="Your cancellation is scheduled. Resume to keep your plan and keep being billed."
            >
              <button
                type="button"
                onClick={onResume}
                disabled={saving}
                className="inline-flex w-full items-center justify-center rounded-lg border border-primary px-4 py-2.5 text-[13px] font-semibold text-primary transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                Resume subscription
              </button>
            </Option>
          ) : (
            <Option
              title="Cancel subscription"
              description={
                cancelScheduled
                  ? 'Your cancellation is already scheduled. You keep access until the end of the period.'
                  : 'You keep access until the end of the period you already paid for.'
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
                {cancelScheduled ? 'Cancellation scheduled' : 'Cancel Subscription'}
              </button>
            </Option>
          )}
        </>
      )}
    </div>
  );
};

/** Manage tab: the saved card and invoices live in Stripe's billing portal. */
const ManageTab = ({ manage }) => {
  const { canManageBilling, opening, busy, onOpenPortal } = manage;

  if (!canManageBilling) {
    return (
      <p className="p-5 text-[13px] text-[#64748B]">
        Payment method and invoice settings are available once you have a paid subscription.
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
      {opening ? 'Opening billing portal…' : label}
    </button>
  );

  return (
    <div className="space-y-3 p-5">
      <Option
        icon={CreditCard}
        title="Payment method"
        description="Use your existing card, or replace it with a new one. Changes apply to your next renewal."
      >
        {portalButton('Manage card')}
      </Option>
      <Option
        icon={FileText}
        title="Invoices and billing details"
        description="Download invoices and update your billing name, address or VAT number."
      >
        {portalButton('Open billing portal')}
      </Option>
      <p className="px-1 text-[12px] text-[#98A2B3]">
        You&apos;ll be taken to Stripe&apos;s secure billing portal. Card details are never stored on our servers.
      </p>
    </div>
  );
};

const Dialog = ({ onClose, initialTab, tabs, actions, manage }) => {
  const [tab, setTab] = useState(initialTab);
  useBodyScrollLock(true);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5"
        role="dialog"
        aria-modal="true"
        aria-labelledby="subscription-settings-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative flex items-start gap-3 border-b border-slate-100 px-6 pb-4 pt-6">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 ring-8 ring-slate-50">
            <Settings className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1 pr-6">
            <h2
              id="subscription-settings-title"
              className="text-lg font-semibold leading-snug tracking-tight text-slate-900"
            >
              Subscription settings
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your billing history, plan actions and payment method.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close subscription settings"
            className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {tabs.length > 1 ? (
          <div className="border-b border-slate-100 px-6 py-3">
            <SegmentedTabs tabs={tabs} activeTab={tab} onTabChange={setTab} ariaLabel="Subscription settings" />
          </div>
        ) : null}

        <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50/50" role="tabpanel" aria-label={tab}>
          {tab === TAB.ACTIONS ? <ActionsTab actions={actions} /> : null}
          {tab === TAB.MANAGE ? <ManageTab manage={manage} /> : null}
          {tab === TAB.BILLING ? <BillingTab /> : null}
        </div>

        <div className="flex shrink-0 justify-end border-t border-slate-100 bg-slate-50/50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Gear-button dialog of the subscription card. Billing shows the payment history; Actions and
 * Manage only appear for the signed-in member (`manageable`), not in the read-only admin view.
 */
const SubscriptionSettingsModal = ({
  open,
  onClose,
  manageable = true,
  initialTab = TAB.BILLING,
  actions,
  manage,
}) => {
  if (!open) return null;
  const tabs = manageable ? TABS : TABS.filter((item) => item.id === TAB.BILLING);
  return (
    <Dialog
      onClose={onClose}
      initialTab={manageable ? initialTab : TAB.BILLING}
      tabs={tabs}
      actions={actions}
      manage={manage}
    />
  );
};

export { TAB as SETTINGS_TAB };
export default SubscriptionSettingsModal;
