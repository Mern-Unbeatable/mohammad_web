import { useState } from 'react';
import {
  BadgeCheck,
  CalendarClock,
  CalendarDays,
  CreditCard,
  Crown,
  Hourglass,
  RefreshCw,
  Settings,
  Tag,
  Wallet,
} from 'lucide-react';
import Card from '@/components/ui/Card';
import {
  BillingHistoryModal,
  CancelSubscriptionModal,
} from '@/modules/dash/user/subscription';
import { useCancelSubscription } from '../../hooks/useCancelSubscription';
import {
  canCancelSubscription,
  subscriptionRows,
  subscriptionStatusClass,
  subscriptionStatusKey,
  withSubscriptionDefaults,
} from '../../utils/subscription';

const ROW_ICONS = {
  plan: Tag,
  status: BadgeCheck,
  start: CalendarDays,
  trial: Hourglass,
  renewal: RefreshCw,
  access: CalendarClock,
  amount: Wallet,
  cycle: CalendarClock,
  next: CalendarDays,
  method: CreditCard,
};

/** `manageable` shows the cancel action, which acts on the signed-in account. */
const SubscriptionDetailsCard = ({ subscription, manageable = true, accent = false }) => {
  const details = withSubscriptionDefaults(subscription);
  const statusKey = subscriptionStatusKey(details);
  const canCancel = canCancelSubscription(details);
  const cancel = useCancelSubscription({ canCancel, isTrial: statusKey === 'TRIAL' });
  const [billingOpen, setBillingOpen] = useState(false);

  return (
    <Card className="h-full overflow-hidden">
      <div
        className={`flex items-center justify-between gap-3 border-b px-5 py-4 sm:px-6 ${
          accent ? 'border-primary bg-primary' : 'border-[#E4E7EC]'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <Crown
            className={`h-4 w-4 shrink-0 ${accent ? 'text-white' : 'text-[#E67E22]'}`}
            aria-hidden
          />
          <h2 className={`text-[16px] font-bold ${accent ? 'text-white' : 'text-deep-blue'}`}>
            Subscription Details
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setBillingOpen(true)}
          aria-label="Open billing history"
          title="Billing history"
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors ${
            accent
              ? 'text-white/90 hover:bg-white/15'
              : 'text-[#64748B] hover:bg-[#F2F4F7] hover:text-deep-blue'
          }`}
        >
          <Settings className="h-4 w-4" aria-hidden />
        </button>
      </div>

      <dl className="divide-y divide-[#E4E7EC] px-5 sm:px-6">
        {subscriptionRows(details).map(({ icon, label, value, isStatus }) => {
          const Icon = ROW_ICONS[icon] || Tag;
          return (
            <div key={label} className="flex items-center justify-between gap-4 py-3.5">
              <dt className="flex min-w-0 items-center gap-2 text-[13px] text-[#64748B]">
                <Icon className="h-3.5 w-3.5 shrink-0 text-[#98A2B3]" aria-hidden />
                <span>{label}</span>
              </dt>
              <dd className="text-right text-[13px] font-semibold text-deep-blue">
                {isStatus ? (
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${subscriptionStatusClass(statusKey)}`}
                  >
                    {value}
                  </span>
                ) : (
                  value || '—'
                )}
              </dd>
            </div>
          );
        })}
      </dl>

      {manageable ? (
        <div className="border-t border-[#E4E7EC] px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={cancel.open}
            disabled={!canCancel || cancel.saving}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[13px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              details.cancelAtPeriodEnd
                ? 'border border-[#E4E7EC] text-[#64748B] hover:bg-[#F9FAFB]'
                : 'border border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
            }`}
          >
            {details.cancelAtPeriodEnd ? 'Cancellation scheduled' : 'Cancel Subscription'}
          </button>
        </div>
      ) : null}

      <CancelSubscriptionModal
        open={manageable && cancel.confirmOpen}
        isTrial={statusKey === 'TRIAL'}
        saving={cancel.saving}
        onClose={cancel.close}
        onConfirm={cancel.confirm}
      />

      <BillingHistoryModal open={billingOpen} onClose={() => setBillingOpen(false)} />
    </Card>
  );
};

export default SubscriptionDetailsCard;
