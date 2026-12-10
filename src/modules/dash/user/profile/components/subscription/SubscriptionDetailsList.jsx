import {
  BadgeCheck,
  CalendarClock,
  CalendarDays,
  CreditCard,
  Hourglass,
  RefreshCw,
  Tag,
  Wallet,
} from 'lucide-react';
import { subscriptionStatusClass } from '../../utils/subscription';

/** Row `icon` keys from `subscriptionRows` → Lucide icons. */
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

const StatusPill = ({ statusKey, children }) => (
  <span
    className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${subscriptionStatusClass(statusKey)}`}
  >
    {children}
  </span>
);

/** Label / value rows for the subscription card. */
const SubscriptionDetailsList = ({ rows, statusKey }) => (
  <dl className="divide-y divide-[#E4E7EC] px-5 sm:px-6">
    {rows.map(({ icon, label, value, isStatus }) => {
      const Icon = ROW_ICONS[icon] || Tag;
      return (
        <div key={label} className="flex items-center justify-between gap-4 py-3.5">
          <dt className="flex min-w-0 items-center gap-2 text-[13px] text-[#64748B]">
            <Icon className="h-3.5 w-3.5 shrink-0 text-[#98A2B3]" aria-hidden />
            <span>{label}</span>
          </dt>
          <dd className="text-right text-[13px] font-semibold text-deep-blue">
            {isStatus ? <StatusPill statusKey={statusKey}>{value}</StatusPill> : value || '—'}
          </dd>
        </div>
      );
    })}
  </dl>
);

export default SubscriptionDetailsList;
